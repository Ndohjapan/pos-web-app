import { foodRepository } from "@/lib/repository/food.repo";
import { categoryRepository } from "@/lib/repository/category.repo";
import CustomError from "../utils/customError";

export const foodService = {
  createFood: async (foodData: {
    name: string;
    category: { name: string; _id: string };
    quantity: number;
    price: number;
    image: string;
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

      foodData.category.name = categoryExists.name;

      const food = await foodRepository.create(foodData);
      return food;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getAllFood: async () => {
    try {
      const foods = await foodRepository.findAll();
      return foods;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },


};
