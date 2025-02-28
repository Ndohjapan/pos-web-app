import { connectToDB } from "@/lib/db/connection";
import { Order } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";
import Rollbar from 'rollbar'

const rollbar = new Rollbar({
  accessToken: '27bcd0e99bbd40a4a4f915e38b6f96ee',
  environment: process.env.NODE_ENV || 'development',
  captureUncaught: true,
  captureUnhandledRejections: true
})


export const orderRepository = {
  create: async ({
    orderId,
    groups,
    total,
    datetime,
    isDeleted,
    payments
  }: {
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
    total: number;
    datetime: Date;
    isDeleted: boolean;
    payments: [
      {
        amount: number;
        paymentMethod: string;
      }
    ]
  }): Promise<InstanceType<typeof Order> | null> => {
    try {
      await connectToDB();
      const order = await Order.findOneAndUpdate(
        { orderId },
        { $set: { groups, total, datetime, isDeleted, payments } },
        { upsert: true, new: true }
      );
      return order;
    } catch (error) {
      rollbar.error(error)
      throw new CustomError(error.message, 500);
    }
  },

  bulkInsert: async (
    orders: Array<{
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
    }>
  ) => {
    try {
      await connectToDB();
      const ordersCreated = await Order.insertMany(orders);
      return ordersCreated;
    } catch (error) {
      rollbar.error(error)
      throw new CustomError(error.message, 500);
    }
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Order> | null> => {
    try {
      await connectToDB();
      const order = await Order.findOne({
        ...filter,
        isDeleted: false,
      });
      return order;
    } catch (error) {
      throw new CustomError(error.message, 500);
    }
  },

  FindManyByFilter: async (filter = {}, page = 1, limit = 100) => {
    const options = {
      page,
      limit,
      sort: { datetime: -1 },
    };

    filter = { ...filter, isDeleted: false };

    try {
      const orders = await Order.paginate(filter, options);
      return orders;
    } catch (error) {
      console.log(error);
      throw new CustomError(error.message, 500);
    }
  },

  FindManyByFilterWithDeleted: async (filter = {}, page = 1, limit = 100) => {
    const options = {
      page,
      limit,
      sort: { datetime: -1 },
    };

    try {
      const orders = await Order.paginate(filter, options);
      return orders;
    } catch (error) {
      console.log(error);
      throw new CustomError(error.message, 500);
    }
  },

  aggregate: async (pipeline: any[]) => {
    try {
      await connectToDB();
      pipeline.unshift({ $match: { isDeleted: false } });
      const result = await Order.aggregate(pipeline);
      return result;
    } catch (error) {
      throw new CustomError(error.message, 500);
    }
  }

};
