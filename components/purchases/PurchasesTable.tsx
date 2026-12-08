'use client'

import { HiTrash } from "react-icons/hi2";
import { useState } from "react";
import { apiClient } from "@/lib/api/client";
import { PurchasesData } from "@/types/Purchases";
import { Branch } from "@/components/BranchSelect";

const PAYMENT_METHODS = ["Cash", "Transfer", "Card", "Others"];

export default function PurchasesTable({ purchases, branches, onDeletePurchase, onUpdatePurchase }: { purchases: PurchasesData[], branches: Branch[], onDeletePurchase: (expenseId: string) => void, onUpdatePurchase: (updatedPurchase: PurchasesData) => void }) {
  const [modifiedRows, setModifiedRows] = useState<Record<string, Partial<PurchasesData> & { isModified?: boolean }>>({});
  const [isUpdating, setIsUpdating] = useState<Record<string, boolean>>({});

  const handleChange = (purchaseId: string, field: keyof PurchasesData, value: any) => {
    const originalPurchase = purchases.find((purchase) => purchase._id === purchaseId);

    setModifiedRows((prev) => {
      const updatedRow = {
        ...prev[purchaseId],
        [field]: value,
      };

      if (field === "quantity" || field === "unitPrice") {
        const newQuantity = field === "quantity" ? Number(value) : Number(updatedRow.quantity ?? originalPurchase?.quantity);
        const newUnitPrice = field === "unitPrice" ? Number(value) : Number(updatedRow.unitPrice ?? originalPurchase?.unitPrice);
        updatedRow.totalAmount = newQuantity * newUnitPrice;
      }

      const isUnmodified =
        (field === "quantity" && Number(value) === originalPurchase?.quantity) ||
        (field === "unitPrice" && Number(value) === originalPurchase?.unitPrice) ||
        (field === "totalAmount" && Number(value) === originalPurchase?.totalAmount) ||
        (field === "dateCreated" && value === originalPurchase?.dateCreated) ||
        (field === "name" && value === originalPurchase?.name) ||
        (field === "branchId" && value === originalPurchase?.branchId) ||
        (field === "paymentMethod" && value === originalPurchase?.paymentMethod);

      if (
        isUnmodified &&
        !Object.keys(updatedRow).some(
          (key) =>
            key !== field &&
            key !== "isModified" &&
            originalPurchase &&
            key in originalPurchase &&
            updatedRow[key as keyof PurchasesData] !== originalPurchase[key as keyof PurchasesData])
      ) {
        const { [purchaseId]: _, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [purchaseId]: {
          ...updatedRow,
          isModified: true,
        },
      };
    });
  };

  const handleDeletePurchase = async (purchaseId: string) => {
    const isConfirmed = window.confirm(
      "Are you sure you want to delete this purchase?"
    );
    if (isConfirmed) {
      try {
        await apiClient.purchases.delete(purchaseId);
        onDeletePurchase(purchaseId);
      } catch (error) {
        console.error("Failed to delete purchase:", error);
      }
    }
  };

  const handleUpdatePurchase = async (purchaseId: string) => {
    setIsUpdating((prev) => ({ ...prev, [purchaseId]: true }));

    try {
      const modifiedPurchase = {
        ...purchases.find((purchase) => purchase._id === purchaseId),
        ...(modifiedRows?.[purchaseId] || {}),
        quantity: Number(modifiedRows?.[purchaseId]?.quantity ?? purchases.find((e) => e._id === purchaseId)?.quantity),
        unitPrice: Number(modifiedRows?.[purchaseId]?.unitPrice ?? purchases.find((e) => e._id === purchaseId)?.unitPrice),
        totalAmount: Number(modifiedRows?.[purchaseId]?.totalAmount ?? purchases.find((e) => e._id === purchaseId)?.totalAmount),
      } as PurchasesData;

      await apiClient.purchases.update(purchaseId, modifiedPurchase);
      onUpdatePurchase(modifiedPurchase);

      setModifiedRows((prev) => {
        if (!prev) return {};
        const { [purchaseId]: _, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      console.error("Failed to update purchase:", error);
    } finally {
      setIsUpdating((prev) => ({ ...prev, [purchaseId]: false }));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  };

  return (
    <>
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50 border-b shadow-sm">
                  <tr>
                    <th
                      scope="col"
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                    >
                      Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Store
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Quantity
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Unit Price(₦)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Total Amount(₦)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Payment Method
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Date Created
                    </th>
                    <th
                      scope="col"
                      className="relative py-3.5 pl-3 pr-4 sm:pr-6"
                    >
                      <span className="sr-only">Edit</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white py-4">
                  {purchases.map((purchase) => (
                    <tr key={purchase._id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <input
                          type="text"
                          className="w-40 p-1 border rounded"
                          value={modifiedRows[purchase._id]?.name ?? purchase.name}
                          onChange={(e) => handleChange(purchase._id, "name", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <select
                          value={modifiedRows[purchase._id]?.branchId ?? purchase.branchId ?? ""}
                          onChange={(e) => handleChange(purchase._id, "branchId", e.target.value)}
                          className="w-32 p-1 border rounded"
                        >
                          <option value="" disabled>Select store</option>
                          {branches.map((branch) => (
                            <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="number"
                          className="w-20 p-1 border rounded"
                          value={modifiedRows[purchase._id]?.quantity ?? purchase.quantity}
                          onChange={(e) => handleChange(purchase._id, "quantity", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="number"
                          className="w-20 p-1 border rounded"
                          value={modifiedRows[purchase._id]?.unitPrice ?? purchase.unitPrice}
                          onChange={(e) => handleChange(purchase._id, "unitPrice", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="number"
                          className="w-20 p-1 border rounded"
                          value={modifiedRows[purchase._id]?.totalAmount ?? purchase.totalAmount}
                          onChange={(e) => handleChange(purchase._id, "totalAmount", e.target.value)}
                          disabled
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <select
                          value={modifiedRows[purchase._id]?.paymentMethod ?? purchase.paymentMethod}
                          onChange={(e) => handleChange(purchase._id, "paymentMethod", e.target.value)}
                          className="w-20 p-1 border rounded"
                        >
                          {PAYMENT_METHODS.map((method) => (
                            <option key={method} value={method}>{method}</option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="datetime-local"
                          className="w-40 p-1 border rounded"
                          value={formatDate(modifiedRows[purchase._id]?.dateCreated ?? purchase.dateCreated)}
                          onChange={(e) => handleChange(purchase._id, "dateCreated", e.target.value)}
                        />
                      </td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <div className="w-full flex items-center space-x-3">
                          <button
                            onClick={() => {
                              handleDeletePurchase(purchase._id);
                            }}
                            className="border border-secondary rounded-md py-1 px-2"
                          >
                            <HiTrash className="w-5 h-5 text-red-500" />
                          </button>
                          <button
                            className={`px-10 py-2 text-sm font-bold rounded-md ${modifiedRows[purchase._id]?.isModified
                              ? "bg-primary-700 text-white"
                              : "bg-[#EEEEEE] text-gray-400 cursor-not-allowed"
                              }`}
                            disabled={
                              !modifiedRows[purchase._id]?.isModified ||
                              isUpdating[purchase._id]
                            }
                            onClick={() => handleUpdatePurchase(purchase._id)}
                          >
                            {isUpdating[purchase._id] ? "Updating..." : "Update"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}