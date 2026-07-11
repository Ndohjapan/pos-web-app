import { connectToDB } from "@/lib/db/connection";
import { Category } from "@/lib/models/index";

export const categoryRepository = {
  create: async (categoryData: {
    name: string;
    desktopId: string;
    branchId?: string;
  }): Promise<InstanceType<typeof Category> | null> => {
    await connectToDB();
    const branchId = categoryData.branchId ?? 'main';
    // Upsert scoped to (branchId, desktopId) so each branch keeps its own
    // categories even when they share the same desktop category id.
    const category = await Category.findOneAndUpdate(
      { branchId, desktopId: categoryData.desktopId },
      { $set: { name: categoryData.name, desktopId: categoryData.desktopId, branchId } },
      { new: true, upsert: true }
    );
    return category;
  },

  findAll: async (
    filter: object = {}
  ): Promise<InstanceType<typeof Category>[]> => {
    await connectToDB();
    const categories = await Category.find(filter).sort({ name: 1 });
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
