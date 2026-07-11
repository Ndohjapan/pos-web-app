import { foodRepository } from "@/lib/repository/food.repo";
import { categoryRepository } from "@/lib/repository/category.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

function CleanImmutableFields(updateData: Record<string, unknown>) {
  delete updateData.name;
  delete updateData.category;
  delete updateData.image;
  return updateData;
}

export const foodService = {
  createFood: async (foodData: {
    name: string;
    desktopId?: string;
    category: { name: string; _id: string };
    quantity: number;
    price: number;
    image: string;
    inStock?: boolean;
  }) => {
    try {
      const nameExists = await foodRepository.findOneByFilter({
        name: foodData.name,
      });

      if (nameExists) {
        throw new CustomError("Food already exists", 409);
      }

      const categoryExists = await categoryRepository.findOneByFilter({
        _id: foodData.category._id
      })

      if (!categoryExists) {
        throw new CustomError("Category is invalid", 400);
      }

      foodData.category.name = String(categoryExists.name);

      const food = await foodRepository.create(foodData);
      return food;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getAllFood: async () => {
    try {
      const foods = await foodRepository.findAll();
      return foods;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  updateFood: async (id: string, updateData: { inStock?: boolean, price?: number, quantity?: number }) => {
    try {
      const food = await foodRepository.findOneByFilter({ _id: id });

      if (!food) {
        throw new CustomError("Food not found", 404);
      }

      updateData = CleanImmutableFields(updateData) as { inStock?: boolean, price?: number, quantity?: number };

      const update = await foodRepository.updateOneByFilter({ _id: id }, updateData);

      return update;

    } catch (error) {
      throw toCustomError(error);
    }
  },

  deleteFood: async (id: string) => {
    try {

      const foodExists = await foodRepository.findOneByFilter({ _id: id });

      if (!foodExists) {
        throw new CustomError("Food not found", 404);
      }

      const food = await foodRepository.deleteOneById(id);
      return food;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  bulkCreateFood: async (foodDataArray: Array<{
    id: number | string;
    name: string;
    price: number;
    quantity: number;
    inStock: number;
    image: string;
    isDeleted: number;
    categoryId: number;
    createdAt: string;
    updatedAt: string;
    category: string;
  }>, branch?: { branchId: string; branchName: string }) => {
    try {
      for (const foodData of foodDataArray) {
        // Upsert category — scoped to the branch so the restaurant and walk-in
        // store don't overwrite each other's categories that share a desktop id.
        const category = await categoryRepository.create({
          name: foodData.category,
          desktopId: `${foodData.categoryId}`,
          branchId: branch?.branchId ?? 'main'
        });

        // Format food data
        const formattedFoodData = {
          desktopId: `${foodData.id}`,
          branchId: branch?.branchId ?? 'main',
          name: foodData.name,
          price: foodData.price,
          quantity: foodData.quantity,
          inStock: foodData.inStock ? true : false,
          image: foodData.image,
          isDeleted: Boolean(foodData.isDeleted),
          category: {
            name: category.name,
            _id: category._id
          },
          createdAt: foodData.createdAt,
          updatedAt: foodData.updatedAt
        };

        // Upsert food
        await foodRepository.create(formattedFoodData);
      }
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        { foodDataArray },
        { level: 'error' },
        `(Webhook Error): ${getErrorMessage(error)}`
      )
      throw toCustomError(error);
    }
  }

};
