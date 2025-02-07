import { connectToDB } from "@/lib/db/connection";
import { Category } from "@/lib/models/index";

export const categoryRepository = {
  create: async (
    name: string
  ): Promise<InstanceType<typeof Category> | null> => {
    await connectToDB();
    const category = Category.create({ name });
    return category;
  },

  findAll: async (): Promise<InstanceType<typeof Category>[]> => {
    await connectToDB();
    const categories = Category.find({}).sort({ name: 1 });
    return categories;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Category> | null> => {
    await connectToDB();
    const category = await Category.findOne(filter);
    return category;
  },
};
