import { connectToDB } from "@/lib/db/connection";
import { Food } from "@/lib/models/index";
import CustomError from "@/lib/utils/customError";

export const foodRepository = {
  create: async ({
    name,
    desktopId,
    category,
    quantity,
    price,
    image,
    inStock,
  }: {
    name: string;
    desktopId: string;
    category: { name: string; _id: string };
    quantity: number;
    price: number;
    image: string;
    inStock: boolean;
  }): Promise<InstanceType<typeof Food> | null> => {
    try {
      await connectToDB();
      const food = await Food.findOneAndUpdate(
        { desktopId },
        { name, category, quantity, price, image, inStock },
        { new: true, upsert: true }
      );
      return food;
    } catch (error) {
      throw new CustomError(error.message, 500);
    }
  },

  findAll: async (): Promise<InstanceType<typeof Food>[]> => {
    await connectToDB();
    const foods = await Food.find({ isDeleted: false }).sort({ name: 1 });
    return foods;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Food> | null> => {
    try {
      await connectToDB();
      const category = await Food.findOne({
        ...filter,
        isDeleted: false,
      });
      return category;
    } catch (error) {
      throw new CustomError(error.message, 500);
    }
  },

  findManyByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Food> | null> => {
    try {
      await connectToDB();
      const foods = await Food.find({
        ...filter,
        isDeleted: false,
      });
      return foods;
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
