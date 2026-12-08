import { connectToDB } from "@/lib/db/connection";
import { Expenses } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";
import { getErrorMessage } from "@/lib/utils/errors";

export interface Expense {
  name: string;
  amount: number;
  description: string;
  branchId: string;
  branchName?: string;
  paymentMethod: string;
  dateCreated: string;
}

export const expenseRepository = {
  create: async ({
    name,
    amount,
    description,
    branchId,
    branchName,
    paymentMethod,
    dateCreated,
  }: Expense): Promise<InstanceType<typeof Expenses> | null> => {
    try {
      await connectToDB();
      const expense = await Expenses.create({
        name,
        amount,
        description,
        branchId,
        branchName,
        paymentMethod,
        dateCreated,
      });
      return expense;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  createMany: async (
    expenses: Expense[]
  ): Promise<InstanceType<typeof Expenses>[] | null> => {
    try {
      await connectToDB();
      const createdExpenses = await Expenses.insertMany(expenses);
      return createdExpenses;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findAll: async (): Promise<InstanceType<typeof Expenses>[]> => {
    await connectToDB();
    const expenses = await Expenses.find({ isDeleted: false }).sort({ name: 1 });
    return expenses;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Expenses> | null> => {
    try {
      await connectToDB();
      const expense = await Expenses.findOne({
        ...filter,
        isDeleted: false,
      });
      return expense;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findManyByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Expenses> | null> => {
    try {
      await connectToDB();
      const expenses = await Expenses.find({
        ...filter,
        isDeleted: false,
      }).sort({ dateCreated: -1 });
      return expenses;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  updateOneByFilter: async (
    filter: object,
    updateData: object = {},
    increamentData: object = {},
    appendData: object = {}
  ): Promise<InstanceType<typeof Expenses> | null> => {
    await connectToDB();
    const expense = await Expenses.findOneAndUpdate(
      { ...filter, isDeleted: false },
      { $set: updateData, $inc: increamentData, $push: appendData },
      { new: true }
    );
    return expense;
  },

  deleteOneById: async (
    _id: string
  ): Promise<InstanceType<typeof Expenses> | null> => {
    await connectToDB();
    const expense = await Expenses.findOneAndUpdate(
      { _id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    return expense;
  },

  aggregate: async (pipeline: any[]) => {
    try {
      await connectToDB();
      pipeline.unshift({ $match: { isDeleted: false } });
      const result = await Expenses.aggregate(pipeline);
      return result;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  }
};
