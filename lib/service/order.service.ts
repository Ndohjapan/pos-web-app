import { orderRepository } from "@/lib/repository/order.repo";
import { foodRepository } from "@/lib/repository/food.repo";
import CustomError from "../utils/customError";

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
    paymentMethod: order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1),
    total: order.total,
    datetime: order.createdAt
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
      // Get all orderIds from the incoming batch
      const orderIds = orders.map(order => order.id.toString());

      // Find existing orders
      const existingOrders = await orderRepository.FindManyByFilter({
        orderId: { $in: orderIds },
      }, 1, 10000000);

      const existingOrderIds = new Set(
        existingOrders.docs.map(order => order.orderId)
      );

      // Filter out duplicates
      const newOrders = orders.filter(
        order => !existingOrderIds.has(order.id.toString())
      );

      if (newOrders.length === 0) {
        return { totalInsert: 0 };
      }

      // Get all unique foodCloudIds f  or validation
      const uniqueFoodIds = new Set(
        newOrders.flatMap(order =>
          order.groups.flatMap(group =>
            group.items.map(item => item.foodCloudId)
          )
        )
      );

      // Validate foods exist
      const existingFoods = await foodRepository.findManyByFilter({
        _id: { $in: Array.from(uniqueFoodIds) },
      });

      const existingFoodIds = new Set(
        existingFoods.map(food => food._id.toString())
      );

      // Validate all foods exist
      for (const order of newOrders) {
        for (const group of order.groups) {
          for (const item of group.items) {
            if (!existingFoodIds.has(item.foodCloudId)) {
              throw new CustomError(
                `Order ${order.id}: Food with ID ${item.foodCloudId} does not exist`,
                404
              );
            }
          }
        }
      }

      // Format orders to match database schema
      const formattedOrders = formatOrders(newOrders);

      // Bulk insert formatted orders
      const createdOrders = await orderRepository.bulkInsert(formattedOrders);

      return { totalInsert: createdOrders.length };
    } catch (error) {
      console.log(error);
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
    limit: number = 100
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
        },
        page,
        limit
      );
      return orders;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getOrdersSummary: async (date: string) => {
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
    limit: number = 100
  ) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { orderId: { $regex: searchRegex } },
          { "groupDetails.foodname": { $regex: searchRegex } },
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

  getFoodOrderStats: async (date: string) => {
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
  }

};
