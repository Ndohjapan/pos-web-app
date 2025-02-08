import { connectToDB } from "@/lib/db/connection";
import { Food } from "@/lib/models/index";

export const foodRepository = {
  create: async ({
    name,
    category,
    quantity,
    price,
    image,
  }: {
    name: string;
    category: { name: string; _id: string };
    quantity: number;
    price: number;
    image: string;
  }): Promise<InstanceType<typeof Food> | null> => {
    await connectToDB();
    const food = Food.create({ name, category, quantity, price, image });
    return food;
  },

  findAll: async (): Promise<InstanceType<typeof Food>[]> => {
    await connectToDB();
    const foods = Food.find({ isDeleted: false }).sort({ name: 1 });
    return foods;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Food> | null> => {
    await connectToDB();
    const category = await Food.findOne({
      ...filter,
      isDeleted: false,
    });
    return category;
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

  deleteOneById: async (_id: string): Promise<InstanceType<typeof Food> | null> => {
    await connectToDB();
    const food = await Food.findOneAndUpdate(
      { _id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    return food;
  }
};
