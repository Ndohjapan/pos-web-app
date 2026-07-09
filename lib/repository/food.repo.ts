import { connectToDB } from "@/lib/db/connection";
import { Food } from "@/lib/models/index";
import type { FoodDocument } from "@/lib/models/food.model";
import CustomError from "@/lib/utils/customError";
import { getErrorMessage } from "@/lib/utils/errors";

export const foodRepository = {
  create: async ({
    name,
    desktopId,
    branchId,
    category,
    quantity,
    price,
    image,
    inStock,
  }: {
    name: string;
    desktopId?: string;
    branchId?: string;
    category: { name: string; _id: string };
    quantity: number;
    price: number;
    image: string;
    inStock?: boolean;
  }): Promise<FoodDocument | null> => {
    try {
      await connectToDB();
      const food = await Food.findOneAndUpdate(
        { desktopId, branchId: branchId ?? 'main' },
        { name, category, quantity, price, image, inStock },
        { new: true, upsert: true }
      );
      return food;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findAll: async (): Promise<FoodDocument[]> => {
    await connectToDB();
    const foods = await Food.find({ isDeleted: false }).sort({ name: 1 });
    return foods;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<FoodDocument | null> => {
    try {
      await connectToDB();
      const category = await Food.findOne({
        ...filter,
        isDeleted: false,
      });
      return category;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  findManyByFilter: async (
    filter: object
  ): Promise<FoodDocument[]> => {
    try {
      await connectToDB();
      const foods = await Food.find({
        ...filter,
        isDeleted: false,
      });
      return foods;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 500);
    }
  },

  updateOneByFilter: async (
    filter: object,
    updateData: object = {},
    increamentData: object = {},
    appendData: object = {}
  ): Promise<FoodDocument | null> => {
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
  ): Promise<FoodDocument | null> => {
    await connectToDB();
    const food = await Food.findOneAndUpdate(
      { _id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    return food;
  },
};
