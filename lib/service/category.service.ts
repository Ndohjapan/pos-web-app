import { categoryRepository } from '@/lib/repository/category.repo';
import CustomError from '../utils/customError';
import { rollbar } from '../db/logging';
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export const categoryService = {
  createCategory: async (name: string, desktopId: string, branchId: string = 'main') => {
    try {
      const nameExists = await categoryRepository.findOneByFilter({ name, branchId });

      if (nameExists) {
        throw new CustomError('Category already exists', 409);
      }

      const category = await categoryRepository.create({ name, desktopId, branchId });
      return category;
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        { name, desktopId, branchId },
        { level: 'error' },
        `(Webhook Error): ${getErrorMessage(error)}`
      )
      throw toCustomError(error);
    }
  },

  getAllCategories: async () => {
    try {
      const categories = await categoryRepository.findAll();
      return categories;
    } catch (error) {
      throw toCustomError(error);
    }
  }
};
