import { purchaseRepository } from "@/lib/repository/purchases.repo";
import CustomError from "../utils/customError";
import { rollbar } from "../db/logging";
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";
import { getBranchName } from "@/lib/constants/branches";
import { periodRange } from "@/lib/utils/period";

export interface Purchase {
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  branchId: string;
  branchName?: string;
  paymentMethod: string;
  dateCreated: string;
}

function CleanImmutableFields(updateData: Record<string, unknown>) {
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


      const result = await purchaseRepository.createMany(
        purchases.map((purchase) => ({
          ...purchase,
          branchName: getBranchName(purchase.branchId),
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

  getAllPurchasesByDate: async (date: string, branchId?: string) => {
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
        ...(branchId ? { branchId } : {}),
      });
      return purchases;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  getPurchasesSummary: async (date: string, branchId?: string) => {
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
            totalAmount: { $sum: "$totalAmount" },
            totalPurchases: { $sum: 1 },
          },
        },
      ];
      const purchases = await purchaseRepository.aggregate(pipeline);

      return purchases[0];
    } catch (error) {
      throw toCustomError(error);
    }
  },

  /** Amount spent + number of purchases for one month ("YYYY-MM") or all time ("all"). */
  getPurchasesTotals: async (period: string, branchId?: string) => {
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
            totalAmount: { $sum: "$totalAmount" },
            totalCount: { $sum: 1 },
          },
        },
      ];
      const result = await purchaseRepository.aggregate(pipeline);

      return result[0] ?? { totalAmount: 0, totalCount: 0 };
    } catch (error) {
      throw toCustomError(error);
    }
  },

  searchPurchases: async (query: string, branchId?: string) => {
    try {
      const searchRegex = new RegExp(query, "gi");

      const filter = {
        $or: [
          { name: { $regex: searchRegex } },
        ],
        ...(branchId ? { branchId } : {}),
      };

      const purchases = await purchaseRepository.findManyByFilter(filter);
      return purchases;
    } catch (error) {
      throw toCustomError(error);
    }
  },

  updatePurchase: async (
    _id: string,
    updateData: {
      name?: string;
      quantity?: number;
      unitPrice?: number;
      totalAmount?: number;
      branchId?: string;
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
        branchId?: string;
        paymentMethod?: string;
        dateCreated: string;
      };

      // Keep the stored store name in step if the store was changed.
      const branchFields = updateData.branchId
        ? { branchName: getBranchName(updateData.branchId) }
        : {};

      const expense = await purchaseRepository.updateOneByFilter(
        { _id },
        { ...updateData, ...branchFields }
      );

      return expense;
    } catch (error) {
      throw toCustomError(error);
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
      throw toCustomError(error);
    }
  },

  generatePurchasesCsv: async (startDate: string, endDate: string, branchId?: string) => {
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const purchases = await purchaseRepository.findManyByFilter({
        dateCreated: {
          $gte: startDateTime,
          $lte: endDateTime,
        },
        ...(branchId ? { branchId } : {}),
      });

      const csvHeaders = "Name,Quantity, Unit Price, Total Amount,Store,Payment Method,Date\n";
      let csvContent = csvHeaders;

      purchases.forEach((purchase: { dateCreated: string; name: string; amount?: number; description?: string; branchId?: string; paymentMethod: string; quantity?: number; unitPrice?: number; totalAmount?: number }) => {
        const datetime = new Date(purchase.dateCreated).toLocaleString("en-US", {
          month: "numeric",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).replace(/,/g, '')

        const row = [
          purchase.name,
          purchase.quantity,
          purchase.unitPrice,
          purchase.totalAmount,
          getBranchName(purchase.branchId),
          purchase.paymentMethod,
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
