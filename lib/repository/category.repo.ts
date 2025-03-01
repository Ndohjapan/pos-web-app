import { connectToDB } from "@/lib/db/connection";
import { Category } from "@/lib/models/index";

export const categoryRepository = {
  create: async (categoryData: {
    name: string;
    desktopId: string;
  }): Promise<InstanceType<typeof Category> | null> => {
    await connectToDB();
    const category = Category.findOneAndUpdate(
      { desktopId: categoryData.desktopId },
      { $set: { name: categoryData.name, desktopId: categoryData.desktopId } },
      { new: true, upsert: true }
    );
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
