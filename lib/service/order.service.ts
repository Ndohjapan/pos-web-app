import { orderRepository } from "@/lib/repository/order.repo";
import { foodRepository } from "@/lib/repository/food.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";
import { periodRange } from "@/lib/utils/period";
import { getBranchName } from "@/lib/constants/branches";

// Shape of an order as uploaded by the desktop app (SQLite rows + children)
export interface DesktopOrderItem {
  foodName: string;
  quantity: number;
  price: number;
  amount: number;
  foodId: number | string;
  foodCloudId?: string;
}

export interface DesktopOrderGroup {
  total: number;
  items: DesktopOrderItem[];
}

export interface DesktopPayment {
  paymentMethod: string;
  amount: number;
}

export interface BranchIdentity {
  branchId: string;
  branchName: string;
}

export interface DesktopOrder {
  id: number | string;
  orderNumber?: number;
  status?: string;
  discount?: number;
  cashierName?: string | null;
  total: number;
  subTotal: number;
  serviceFee: number;
  specialOrder: number | boolean;
  isDeleted: number | boolean;
  createdAt: string;
  groups: DesktopOrderGroup[];
  payments: DesktopPayment[];
}

const formatOrders = (
  orders: DesktopOrder[],
  foodIdByDesktopId: Map<string, string>,
  branch?: BranchIdentity
) => {
  return orders.map(order => ({
    orderId: order.id.toString(),
    groups: order.groups.map(group =>
      group.items.map(item => ({
        foodName: item.foodName,
        quantity: item.quantity,
        price: item.price,
        // resolve the desktop food id (or legacy cloud id) to the cloud food _id
        foodId: item.foodCloudId ?? foodIdByDesktopId.get(`${item.foodId}`) ?? `${item.foodId}`,
        amount: item.amount
      }))
    ),
    payments: order.payments.map((payment) => ({
      amount: payment.amount,
      paymentMethod: payment.paymentMethod.charAt(0).toUpperCase() + payment.paymentMethod.slice(1)
    })),
    subTotal: order.subTotal,
    branchId: branch?.branchId ?? 'main',
    branchName: branch?.branchName ?? '',
    orderNumber: order.orderNumber ?? 0,
    status: order.status === 'voided' ? 'voided' : 'completed',
    discount: order.discount ?? 0,
    cashierName: order.cashierName ?? '',
    specialOrder: Boolean(order.specialOrder),
    serviceFee: order.serviceFee,
    total: order.total,
    datetime: order.createdAt,
    isDeleted: order.isDeleted ? true : false
  }));
};



export const orderService = {
  createOrder: async (orderData: {
    orderId: string;
    groups: {
      foodName: string;
      quantity: number;
      price: number;
      foodId: string;
      amount: number;
    }[][];
    payments: { amount: number; paymentMethod: string }[];
    total: number;
    subTotal: number;
    serviceFee: number;
    specialOrder: boolean;
    isDeleted: boolean;
    datetime: Date;
  }) => {
    try {
      // Validate all food items in the order
      for (const group of orderData.groups) {
        for (const item of group) {
          const foodExists = await foodRepository.findOneByFilter({
            _id: item.foodId,
          });

          if (!foodExists) {
            throw new CustomError(
              `Food with ID ${item.foodId} does not exist`,
              404
            );
          }
        }
      }
      const order = await orderRepository.create(orderData);
      return order;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  createBatchOrders: async (orders: DesktopOrder[], branch?: BranchIdentity) => {
    try {
      // Get all unique foodCloudIds f  or validation
      const uniqueFoodIds = new Set(
        orders.flatMap((order) =>
          order.groups.flatMap(group =>
            group.items.map(item => item.foodId)
          )
        )
      );

      // Validate foods exist
      const existingFoods = await foodRepository.findManyByFilter({
        desktopId: { $in: Array.from(uniqueFoodIds) },
        ...(branch ? { branchId: branch.branchId } : {})
      });

      const existingFoodIds = new Set(
        existingFoods.map((food) => food.desktopId)
      );

      // Map desktop ids to the cloud food _id so order items keep a valid reference
      const foodIdByDesktopId = new Map<string, string>(
        existingFoods.map((food) => [`${food.desktopId}`, `${food._id}`])
      );

      // Validate all foods exist
      for (const order of orders) {
        for (const group of order.groups) {
          for (const item of group.items) {
            if (!existingFoodIds.has(`${item.foodId}`)) {
              throw new CustomError(
                `Order ${order.id}: Food with ID ${item.foodId} does not exist`,
                404
              );
            }
          }
        }
      }

      // Format orders to match database schema
      const formattedOrders = formatOrders(orders, foodIdByDesktopId, branch);

      const promises = []

      // Bulk insert formatted orders
      for (const order of formattedOrders) {
        promises.push(orderRepository.create(order));
      }

      // Wait for all promises to resolve
      await Promise.all(promises);

      return { totalInsert: 'all' };
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        orders,
        { level: 'error' },
        `(Webhook Error): ${getErrorMessage(error)}`
      )
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        "Failed to process batch orders",
        toCustomError(error).code
      );
    }
  },

  getAllOrders: async (page: number = 1, limit: number = 100) => {
    try {
      const orders = await orderRepository.FindManyByFilter({}, page, limit);
      return orders;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getAllOrdersByDate: async (
    date: string,
    page: number = 1,
    limit: number = 100,
    specialOrder: boolean = false,
    branchId?: string
  ) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const orders = await orderRepository.FindManyByFilter(
        {
          datetime: {
            $gte: startOfDay,
            $lte: endOfDay,
          },
          specialOrder,
          ...(branchId ? { branchId } : {})
        },
        page,
        limit
      );
      return orders;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getOrdersSummary: async (date: string, specialOrder: boolean = false, branchId?: string) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const pipeline = [
        {
          $match: {
            datetime: {
              $gte: startOfDay,
              $lte: endOfDay,
            },
            specialOrder,
            ...(branchId ? { branchId } : {})
          },
        },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$total" },
            totalOrders: { $sum: 1 },
          },
        },
      ];
      const orders = await orderRepository.aggregate(pipeline);

      return orders[0];
    } catch (error) {
      throw toCustomError(error);
    }
  },

  /**
   * Sales total + order count for one month ("YYYY-MM") or all time ("all").
   * Voided orders are excluded — they were never money made. Month bounds use
   * the same server-local time as the day filters above.
   */
  getOrdersTotals: async (
    period: string,
    specialOrder: boolean = false,
    branchId?: string
  ) => {
    try {
      const range = periodRange(period);

      const pipeline = [
        {
          $match: {
            ...(range ? { datetime: range } : {}),
            specialOrder,
            status: { $ne: "voided" },
            ...(branchId ? { branchId } : {})
          },
        },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$total" },
            totalCount: { $sum: 1 },
          },
        },
      ];
      const result = await orderRepository.aggregate(pipeline);

      return result[0] ?? { totalAmount: 0, totalCount: 0 };
    } catch (error) {
      throw toCustomError(error);
    }
  },

  searchOrders: async (
    query: string,
    page: number = 1,
    limit: number = 100,
    specialOrder: boolean = false,
    branchId?: string
  ) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const branchFilter = branchId ? { branchId } : {};
      const filter = {
        $or: [
          { orderId: { $regex: searchRegex }, specialOrder, ...branchFilter },
          { "groupDetails.foodname": { $regex: searchRegex }, specialOrder, ...branchFilter },
        ],
      };

      const orders = await orderRepository.FindManyByFilter(
        filter,
        page,
        limit
      );
      return orders;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getFoodOrderStats: async (date: string, specialOrder: boolean = false, branchId?: string) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);


      const pipeline = [
        {
          $match: {
            datetime: {
              $gte: startOfDay,
              $lte: endOfDay,
            },
            specialOrder,
            ...(branchId ? { branchId } : {})
          },
        },
        {
          $unwind: "$groups"
        },
        {
          $unwind: "$groups"
        },
        {
          $group: {
            _id: {
              foodId: "$groups.foodId",
              foodName: "$groups.foodName"
            },
            totalQuantity: { $sum: "$groups.quantity" },
            totalAmount: { $sum: "$groups.amount" }
          }
        },
        {
          $project: {
            // _id: 0,
            _id: "$_id.foodId",
            name: "$_id.foodName",
            totalQuantity: 1,
            totalAmount: 1
          }
        },
        {
          $sort: { totalAmount: -1 }
        }
      ];

      const stats = await orderRepository.aggregate(pipeline);
      return stats;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  generateFoodStatsCsv: async (startDate: string, endDate: string, specialOrder: boolean = false, branchId?: string) => {
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const pipeline = [
        {
          $match: {
            datetime: {
              $gte: startDateTime,
              $lte: endDateTime,
            },
            specialOrder,
            ...(branchId ? { branchId } : {})
          },
        },
        {
          $unwind: "$groups"
        },
        {
          $unwind: "$groups"
        },
        {
          $group: {
            _id: {
              foodId: "$groups.foodId",
              foodName: "$groups.foodName"
            },
            totalQuantity: { $sum: "$groups.quantity" },
            totalAmount: { $sum: "$groups.amount" }
          }
        },
        {
          $project: {
            // _id: 0,
            _id: "$_id.foodId",
            name: "$_id.foodName",
            totalQuantity: 1,
            totalAmount: 1
          }
        },
        {
          $sort: { totalAmount: -1 }
        }
      ];

      const stats = await orderRepository.aggregate(pipeline);


      // Get category information for each food
      const enhancedStats = await Promise.all(
        stats.map(async (stat) => {
          const food = await foodRepository.findOneByFilter({ name: stat.name, ...(branchId ? { branchId } : {}) });
          return {
            ...stat,
            categoryId: food?.category._id || 'Uncategorized',
            categoryName: food?.category?.name || 'Uncategorized'
          };
        })
      );


      // Group by category
      const groupedByCategory = enhancedStats.reduce(
        (acc: Record<string, typeof enhancedStats>, stat) => {
          const category = stat.categoryName;
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(stat);
          return acc;
        },
        {}
      );

      let csvContent = '';

      // Generate CSV with category sections
      Object.entries(groupedByCategory).forEach(([category, items], index) => {
        // Add category header
        csvContent += `${category}\n`;
        csvContent += "Name,Total Item,Amount\n";

        // Add items under category
        items.forEach((stat: any) => {
          const row = [
            stat.name,
            stat.totalQuantity,
            stat.totalAmount
          ].join(',');
          csvContent += row + '\n';
        });

        // Add separation between categories (except for the last category)
        if (index < Object.entries(groupedByCategory).length - 1) {
          csvContent += '\n\n\n\n';
        }
      });

      return csvContent;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  generateOrdersCsv: async (startDate: string, endDate: string, specialOrder: boolean = false, branchId?: string) => {
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const orders = await orderRepository.FindManyByFilterWithDeleted({
        datetime: {
          $gte: startDateTime,
          $lte: endDateTime,
        },
        specialOrder,
        ...(branchId ? { branchId } : {})
      });

      const csvHeaders = "Order ID,Date,Total Items, Payment Method,Sub Total,Service Fee,Total,Deleted,Store\n";
      let csvContent = csvHeaders;

      orders.docs.forEach(order => {
        let totalItems = 0;
        order.groups.forEach(group => {
          totalItems += group.length
        });

        const datetime = new Date(order.datetime).toLocaleString("en-US", {
          month: "numeric",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).replace(/,/g, '')

        const row = [
          order.orderId,
          `"${datetime}"`,
          totalItems,
          order.payments.map(p => p.paymentMethod).join('+'),
          order.subTotal,
          order.serviceFee,
          order.total,
          order.isDeleted,
          order.branchName || getBranchName(order.branchId)
        ].join(',');
        csvContent += row + '\n';
      });

      return csvContent;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  generatePaymentMethodsCsv: async (startDate: string, endDate: string, specialOrder: boolean = false, branchId?: string) => {
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const pipeline = [
        {
          $match: {
            datetime: {
              $gte: startDateTime,
              $lte: endDateTime,
            },
            specialOrder,
            ...(branchId ? { branchId } : {})
          },
        },
        {
          $unwind: "$payments"
        },
        {
          $group: {
            _id: "$payments.paymentMethod",
            totalAmount: { $sum: "$payments.amount" }
          }
        },
        {
          $sort: { totalAmount: -1 }
        }
      ];

      const stats = await orderRepository.aggregate(pipeline);

      const csvHeaders = "Payment Method,Total Amount\n";
      let csvContent = csvHeaders;

      stats.forEach(stat => {
        const row = [
          stat._id,
          stat.totalAmount
        ].join(',');
        csvContent += row + '\n';
      });

      return csvContent;
    } catch (error) {
      throw toCustomError(error);
    }
  }


};
