import { connectToDB } from "@/lib/db/connection";
import { Purchases } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";
import { getErrorMessage } from "@/lib/utils/errors";

export interface Purchase {
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  branchId: string;
  branchName?: string;
  paymentMethod: string;
  dateCreated: string;
}

export const purchaseRepository = {
  create: async ({
    name,
    quantity,
    unitPrice,
    totalAmount,
    branchId,
    branchName,
    paymentMethod,
    dateCreated,
  }: Purchase): Promise<InstanceType<typeof Purchases> | null> => {
    try {
      await connectToDB();
      const purchase = await Purchases.create({
        name,
        quantity,
        unitPrice,
        totalAmount,
        branchId,
        branchName,
        paymentMethod,
        dateCreated,
      });
      return purchase;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  createMany: async (
    purchases: Purchase[]
  ): Promise<InstanceType<typeof Purchases>[] | null> => {
    try {
      await connectToDB();
      const createdPurchases = await Purchases.insertMany(purchases);
      return createdPurchases;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findAll: async (): Promise<InstanceType<typeof Purchases>[]> => {
    await connectToDB();
    const purchases = await Purchases.find({ isDeleted: false }).sort({ name: 1 });
    return purchases;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Purchases> | null> => {
    try {
      await connectToDB();
      const purchase = await Purchases.findOne({
        ...filter,
        isDeleted: false,
      });
      return purchase;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findManyByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Purchases> | null> => {
    try {
      await connectToDB();
      const purchases = await Purchases.find({
        ...filter,
        isDeleted: false,
      }).sort({ dateCreated: -1 });
      return purchases;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  updateOneByFilter: async (
    filter: object,
    updateData: object = {},
    increamentData: object = {},
    appendData: object = {}
  ): Promise<InstanceType<typeof Purchases> | null> => {
    await connectToDB();
    const purchase = await Purchases.findOneAndUpdate(
      { ...filter, isDeleted: false },
      { $set: updateData, $inc: increamentData, $push: appendData },
      { new: true }
    );
    return purchase;
  },

  deleteOneById: async (
    _id: string
  ): Promise<InstanceType<typeof Purchases> | null> => {
    await connectToDB();
    const purchase = await Purchases.findOneAndUpdate(
      { _id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    return purchase;
  },

  aggregate: async (pipeline: any[]) => {
    try {
      await connectToDB();
      pipeline.unshift({ $match: { isDeleted: false } });
      const result = await Purchases.aggregate(pipeline);
      return result;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  }
};
