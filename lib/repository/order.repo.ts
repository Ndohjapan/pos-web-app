import { connectToDB } from "@/lib/db/connection";
import { Order } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";
import { rollbar } from "../db/logging";
import { getErrorMessage } from "@/lib/utils/errors";



export const orderRepository = {
  create: async ({
    orderId,
    branchId,
    branchName,
    orderNumber,
    status,
    discount,
    cashierName,
    groups,
    total,
    subTotal,
    specialOrder,
    serviceFee,
    datetime,
    isDeleted,
    payments
  }: {
    branchId?: string;
    branchName?: string;
    orderNumber?: number;
    status?: string;
    discount?: number;
    cashierName?: string;
    orderId: string;
    groups: {
      foodName: string;
      quantity: number;
      price: number;
      foodId: string;
      amount: number;
    }[][];
    total: number;
    subTotal: number;
    serviceFee: number;
    specialOrder: boolean;
    datetime: Date | string;
    isDeleted: boolean;
    payments: { amount: number; paymentMethod: string }[]
  }): Promise<InstanceType<typeof Order> | null> => {
    try {
      await connectToDB();
      const order = await Order.findOneAndUpdate(
        { orderId, branchId: branchId ?? 'main' },
        {
          $set: {
            groups,
            total,
            subTotal,
            serviceFee,
            specialOrder,
            datetime,
            isDeleted,
            payments,
            branchName: branchName ?? '',
            orderNumber: orderNumber ?? 0,
            status: status ?? 'completed',
            discount: discount ?? 0,
            cashierName: cashierName ?? ''
          }
        },
        { upsert: true, new: true }
      );
      return order;
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        {
          orderId,
          groups,
          total,
          datetime,
          isDeleted,
          payments
        },
        { level: 'error' },
        `(Webhook Error): ${getErrorMessage(error)}`
      )
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  bulkInsert: async (
    orders: Array<{
      orderId: string;
      groups: {
      foodName: string;
      quantity: number;
      price: number;
      foodId: string;
      amount: number;
    }[][];
      paymentMethod: string;
      total: number;
      datetime: Date | string;
    }>
  ) => {
    try {
      await connectToDB();
      const ordersCreated = await Order.insertMany(orders);
      return ordersCreated;
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        { level: 'error' },
        `(Webhook Error): ${getErrorMessage(error)}`
      )
      throw new CustomError(getErrorMessage(error), 500);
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
      throw new CustomError(getErrorMessage(error), 500);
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
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  FindManyByFilterWithDeleted: async (filter = {}, page = 1, limit = 100000000000000000000) => {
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
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  aggregate: async (pipeline: any[]) => {
    try {
      await connectToDB();
      pipeline.unshift({ $match: { isDeleted: false } });
      const result = await Order.aggregate(pipeline);
      return result;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  }

};
