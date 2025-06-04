import { orderRepository } from "@/lib/repository/order.repo";
import { foodRepository } from "@/lib/repository/food.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";

const formatOrders = (orders) => {
  return orders.map(order => ({
    orderId: order.id.toString(),
    groups: order.groups.map(group =>
      group.items.map(item => ({
        foodName: item.foodName,
        quantity: item.quantity,
        price: item.price,
        foodId: item.foodCloudId,
        amount: item.amount
      }))
    ),
    payments: order.payments.map((payment: { amount: string | number; paymentMethod: string; }) => ({
      amount: payment.amount,
      paymentMethod: payment.paymentMethod.charAt(0).toUpperCase() + payment.paymentMethod.slice(1)
    })),
    subTotal: order.subTotal,
    specialOrder: order.specialOrder > 0 ? true : false,
    serviceFee: order.serviceFee,
    total: order.total,
    datetime: order.createdAt,
    isDeleted: order.isDeleted ? true : false
  }));
};



export const orderService = {
  createOrder: async (orderData: {
    orderId: string;
    groups: [
      [
        {
          foodName: string;
          quantity: number;
          price: number;
          foodId: string;
          amount: number;
        }
      ]
    ];
    paymentMethod: string;
    total: number;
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
      throw new CustomError(error.message, error.code || 500);
    }
  },

  createBatchOrders: async (orders) => {
    try {
      // Get all unique foodCloudIds f  or validation
      const uniqueFoodIds = new Set(
        orders.flatMap((order: { groups: any[]; }) =>
          order.groups.flatMap(group =>
            group.items.map(item => item.foodId)
          )
        )
      );

      // Validate foods exist
      const existingFoods = await foodRepository.findManyByFilter({
        desktopId: { $in: Array.from(uniqueFoodIds) },
      });

      const existingFoodIds = new Set(
        existingFoods.map(food => food.desktopId)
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
      const formattedOrders = formatOrders(orders);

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
        error,
        orders,
        { level: 'error' },
        `(Webhook Error): ${error.message}`
      )
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        "Failed to process batch orders",
        error.code || 500
      );
    }
  },

  getAllOrders: async (page: number = 1, limit: number = 100) => {
    try {
      const orders = await orderRepository.FindManyByFilter({}, page, limit);
      return orders;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getAllOrdersByDate: async (
    date: string,
    page: number = 1,
    limit: number = 100,
    specialOrder: boolean = false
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
          specialOrder
        },
        page,
        limit
      );
      return orders;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getOrdersSummary: async (date: string, specialOrder: boolean = false) => {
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
            specialOrder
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
      throw new CustomError(error.message, error.code || 500);
    }
  },

  searchOrders: async (
    query: string,
    page: number = 1,
    limit: number = 100,
    specialOrder: boolean = false
  ) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { orderId: { $regex: searchRegex }, specialOrder },
          { "groupDetails.foodname": { $regex: searchRegex }, specialOrder },
        ],
      };

      const orders = await orderRepository.FindManyByFilter(
        filter,
        page,
        limit
      );
      return orders;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getFoodOrderStats: async (date: string, specialOrder: boolean = false) => {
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
            specialOrder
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
      throw new CustomError(error.message, error.code || 500);
    }
  },

  generateFoodStatsCsv: async (startDate: string, endDate: string, specialOrder: boolean = false) => {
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
            specialOrder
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
          const food = await foodRepository.findOneByFilter({ name: stat.name });
          return {
            ...stat,
            categoryId: food?.category._id || 'Uncategorized',
            categoryName: food?.category?.name || 'Uncategorized'
          };
        })
      );


      // Group by category
      const groupedByCategory = enhancedStats.reduce((acc, stat) => {
        const category = stat.categoryName;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(stat);
        return acc;
      }, {});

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
      throw new CustomError(error.message, error.code || 500);
    }
  },

  generateOrdersCsv: async (startDate: string, endDate: string, specialOrder: boolean = false) => {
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
        specialOrder
      });

      const csvHeaders = "Order ID,Date,Total Items, Payment Method,Sub Total,Service Fee,Total,Deleted\n";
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
          order.isDeleted
        ].join(',');
        csvContent += row + '\n';
      });

      return csvContent;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  generatePaymentMethodsCsv: async (startDate: string, endDate: string, specialOrder: boolean = false) => {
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
            specialOrder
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
      throw new CustomError(error.message, error.code || 500);
    }
  }


};
