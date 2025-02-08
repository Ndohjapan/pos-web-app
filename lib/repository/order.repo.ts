import { connectToDB } from "@/lib/db/connection";
import { Order } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";

export const orderRepository = {
  create: async ({
    orderId,
    groups,
    paymentMethod,
    total,
  }: {
    orderId: string;
    groups: [[{ foodName: string; quantity: number; price: number; foodId: string; amount: number; }]];
    paymentMethod: string;
    total: number;
  }): Promise<InstanceType<typeof Order> | null> => {
    try {
      await connectToDB();
      const order = await Order.create({ orderId, groups, paymentMethod, total });
      return order;
    } catch (error) {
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
      });
      return order;
    } catch (error) {
      throw new CustomError(error.message, 500);
    }
  },

  FindManyByFilter: async (
    filter = {},
    page = 1,
    limit = 100,
  ) => {
    const options = {
      page,
      limit,
      sort: { updatedAt: -1 },
    };

    try {
      const orders = await Order.paginate(
        filter,
        options,
      );
      return orders;
    } catch (error) {
      throw new CustomError(error.message, 500);

    }
  },


  updateOneByFilter: async (
    filter: object,
    updateData: object = {},
    increamentData: object = {},
    appendData: object = {}
  ): Promise<InstanceType<typeof Food> | null> => {
    await connectToDB();
    const food = await Food.findOneAndUpdate(
      { ...filter, isDeleted: false },
      { $set: updateData, $inc: increamentData, $push: appendData },
      { new: true }
    );
    return food;
  },

  deleteOneById: async (
    _id: string
  ): Promise<InstanceType<typeof Food> | null> => {
    await connectToDB();
    const food = await Food.findOneAndUpdate(
      { _id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    return food;
  },
};
