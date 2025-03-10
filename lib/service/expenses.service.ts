import { expenseRepository } from "@/lib/repository/expenses.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";

export interface Expense {
  name: string;
  amount: number;
  description: string;
  paymentMethod: string;
  dateCreated: string;
}

function CleanImmutableFields(updateData: object) {
  delete updateData.isDeleted;
  return updateData;
}

export const expensesService = {
  createExpenses: async (expenses: Expense[]) => {
    try {
      const result = await expenseRepository.createMany(expenses);
      return result;
    } catch (error) {
      rollbar.log(
        error,
        { level: "error" },
        `(Webhook Error): ${error.message}`
      );
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getAllExpensesByDate: async (date: string) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const expenses = await expenseRepository.findManyByFilter({
        dateCreated: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });
      return expenses;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getExpensesSummary: async (date: string) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);


      const pipeline = [
        {
          $match: {
            dateCreated: {
              $gte: startOfDay,
              $lte: endOfDay,
            },
          },
        },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amount" },
            totalExpenses: { $sum: 1 },
          },
        },
      ];
      const expenses = await expenseRepository.aggregate(pipeline);

      return expenses[0];
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  searchExpenses: async (query: string) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { name: { $regex: searchRegex } },
          { description: { $regex: searchRegex } },
        ],
      };

      const expenses = await expenseRepository.findManyByFilter(filter);
      return expenses;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  updateExpense: async (
    _id: string,
    updateData: {
      amount?: number;
      description?: string;
      paymentMethod?: string;
      dateCreated: string;
    }
  ) => {
    try {
      const expenseExist = await expenseRepository.findOneByFilter({ _id });

      if (!expenseExist) {
        throw new CustomError("Expense not found", 404);
      }

      updateData = CleanImmutableFields(updateData) as {
        amount?: number;
        description?: string;
        paymentMethod?: string;
        dateCreated: string;
      };

      const expense = await expenseRepository.updateOneByFilter(
        { _id },
        updateData
      );

      return expense;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  deleteExpense: async (_id: string) => {
    try {
      const expenseExists = await expenseRepository.findOneByFilter({ _id });

      if (!expenseExists) {
        throw new CustomError("Expense not found", 404);
      }

      const expense = await expenseRepository.deleteOneById(_id);
      return expense;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },
};
