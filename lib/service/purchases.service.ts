import { purchaseRepository } from "@/lib/repository/purchases.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";

export interface Purchase {
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: string;
  dateCreated: string;
}

function CleanImmutableFields(updateData: object) {
  delete updateData.isDeleted;
  return updateData;
}

export const purchasesService = {
  createPurchases: async (purchases: Purchase[]) => {
    try {
      // Validate total amount for each purchase
      purchases.map(purchase => {
        const calculatedTotal = (purchase.quantity * purchase.unitPrice).toFixed(2);
        if (calculatedTotal !== purchase.totalAmount.toFixed(2)) {
          throw new CustomError(`Total amount does not match quantity and unit price for ${purchase.name}`, 400);
        }
        return purchase;
      });


      const result = await purchaseRepository.createMany(purchases);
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

  getAllPurchasesByDate: async (date: string) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const purchases = await purchaseRepository.findManyByFilter({
        dateCreated: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });
      return purchases;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  getPurchasesSummary: async (date: string) => {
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
            totalAmount: { $sum: "$totalAmount" },
            totalPurchases: { $sum: 1 },
          },
        },
      ];
      const purchases = await purchaseRepository.aggregate(pipeline);

      return purchases[0];
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  searchPurchases: async (query: string) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { name: { $regex: searchRegex } },
        ],
      };

      const purchases = await purchaseRepository.findManyByFilter(filter);
      return purchases;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  updatePurchase: async (
    _id: string,
    updateData: {
      name?: string;
      quantity?: number;
      unitPrice?: number;
      totalAmount?: number;
      paymentMethod?: string;
      dateCreated: string;
    }
  ) => {
    try {
      const purchaseExist = await purchaseRepository.findOneByFilter({ _id });

      if (!purchaseExist) {
        throw new CustomError("Purchase not found", 404);
      }

      const unitPrice = updateData.unitPrice || purchaseExist.unitPrice
      const totalAmount = updateData.totalAmount || purchaseExist.totalAmount
      const quantity = updateData.quantity || purchaseExist.quantity

      if (quantity * unitPrice != totalAmount) {
        throw new CustomError('Total amount does not match quantity and unit price', 409)
      }

      updateData.unitPrice = unitPrice;
      updateData.totalAmount = totalAmount;
      updateData.quantity = quantity;

      updateData = CleanImmutableFields(updateData) as {
        name?: string;
        quantity?: number;
        unitPrice?: number;
        totalAmount?: number;
        paymentMethod?: string;
        dateCreated: string;
      };

      const expense = await purchaseRepository.updateOneByFilter(
        { _id },
        updateData
      );

      return expense;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },

  deletePurchase: async (_id: string) => {
    try {
      const purchaseExists = await purchaseRepository.findOneByFilter({ _id });

      if (!purchaseExists) {
        throw new CustomError("Purchases not found", 404);
      }

      const expense = await purchaseRepository.deleteOneById(_id);
      return expense;
    } catch (error) {
      throw new CustomError(error.message, error.code || 500);
    }
  },
};
