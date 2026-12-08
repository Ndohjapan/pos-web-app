import { expenseRepository } from "@/lib/repository/expenses.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";
import { getBranchName } from "@/lib/constants/branches";
import { periodRange } from "@/lib/utils/period";

export interface Expense {
  name: string;
  amount: number;
  description: string;
  branchId: string;
  branchName?: string;
  paymentMethod: string;
  dateCreated: string;
}

function CleanImmutableFields(updateData: Record<string, unknown>) {
  delete updateData.isDeleted;
  return updateData;
}

export const expensesService = {
  createExpenses: async (expenses: Expense[]) => {
    try {
      const result = await expenseRepository.createMany(
        expenses.map((expense) => ({
          ...expense,
          branchName: getBranchName(expense.branchId),
        }))
      );
      return result;
    } catch (error) {
      rollbar.log(
        getErrorMessage(error),
        { level: "error" },
        `(Webhook Error): ${getErrorMessage(error)}`
      );
      throw toCustomError(error);
    }
  },

  getAllExpensesByDate: async (date: string, branchId?: string) => {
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
        ...(branchId ? { branchId } : {}),
      });
      return expenses;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getExpensesSummary: async (date: string, branchId?: string) => {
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
            ...(branchId ? { branchId } : {}),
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
      throw toCustomError(error);
    }
  },

  /** Amount spent + number of expenses for one month ("YYYY-MM") or all time ("all"). */
  getExpensesTotals: async (period: string, branchId?: string) => {
    try {
      const range = periodRange(period);

      const pipeline = [
        {
          $match: {
            ...(range ? { dateCreated: range } : {}),
            ...(branchId ? { branchId } : {}),
          },
        },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amount" },
            totalCount: { $sum: 1 },
          },
        },
      ];
      const result = await expenseRepository.aggregate(pipeline);

      return result[0] ?? { totalAmount: 0, totalCount: 0 };
    } catch (error) {
      throw toCustomError(error);
    }
  },

  searchExpenses: async (query: string, branchId?: string) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { name: { $regex: searchRegex } },
          { description: { $regex: searchRegex } },
        ],
        ...(branchId ? { branchId } : {}),
      };

      const expenses = await expenseRepository.findManyByFilter(filter);
      return expenses;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  updateExpense: async (
    _id: string,
    updateData: {
      amount?: number;
      description?: string;
      branchId?: string;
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
        branchId?: string;
        paymentMethod?: string;
        dateCreated: string;
      };

      // Keep the stored store name in step if the store was changed.
      const branchFields = updateData.branchId
        ? { branchName: getBranchName(updateData.branchId) }
        : {};

      const expense = await expenseRepository.updateOneByFilter(
        { _id },
        { ...updateData, ...branchFields }
      );

      return expense;
    } catch (error) {
      throw toCustomError(error);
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
      throw toCustomError(error);
    }
  },

  generateExpensesCsv: async (startDate: string, endDate: string, branchId?: string) => {
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const expenses = await expenseRepository.findManyByFilter({
        dateCreated: {
          $gte: startDateTime,
          $lte: endDateTime,
        },
        ...(branchId ? { branchId } : {}),
      });

      const csvHeaders = "Name,Amount,Description,Store,Payment Method,Date\n";
      let csvContent = csvHeaders;

      expenses.forEach((expense: { dateCreated: string; name: string; amount?: number; description?: string; branchId?: string; paymentMethod: string; quantity?: number; unitPrice?: number; totalAmount?: number }) => {
        const datetime = new Date(expense.dateCreated).toLocaleString("en-US", {
          month: "numeric",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).replace(/,/g, '')

        const row = [
          expense.name,
          expense.amount,
          expense.description,
          getBranchName(expense.branchId),
          expense.paymentMethod,
          `"${datetime}"`,
        ].join(',');
        csvContent += row + '\n';
      });

      return csvContent;
    } catch (error) {
      throw toCustomError(error);
    }
  },
};
