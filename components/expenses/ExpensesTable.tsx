'use client'

import { HiTrash } from "react-icons/hi2";
import { useState } from "react";
import { ExpensesData } from "@/types/Expenses";
import { apiClient } from "@/lib/api/client";
import { Branch } from "@/components/BranchSelect";

const PAYMENT_METHODS = ["Cash", "Transfer", "Card", "Others"];

export default function ExpensesTable({ expenses, branches, onDeleteExpense, onUpdateExpense }: { expenses: ExpensesData[], branches: Branch[], onDeleteExpense: (expenseId: string) => void, onUpdateExpense: (updatedExpense: ExpensesData) => void }) {
  const [modifiedRows, setModifiedRows] = useState<Record<string, Partial<ExpensesData> & { isModified?: boolean }>>({});
  const [isUpdating, setIsUpdating] = useState<Record<string, boolean>>({});

  const handleChange = (expenseId: string, field: keyof ExpensesData, value: any) => {
    const originalExpense = expenses.find((expense) => expense._id === expenseId);

    setModifiedRows((prev) => {
      const updatedRow = {
        ...prev[expenseId],
        [field]: value,
      };

      const isUnmodified =
        (field === "amount" && Number(value) === originalExpense?.amount) ||
        (field === "dateCreated" && value === originalExpense?.dateCreated) ||
        (field === "description" && value === originalExpense?.description) ||
        (field === "name" && value === originalExpense?.name) ||
        (field === "branchId" && value === originalExpense?.branchId) ||
        (field === "paymentMethod" && value === originalExpense?.paymentMethod);

      if (
        isUnmodified &&
        !Object.keys(updatedRow).some(
          (key) =>
            key !== field &&
            key !== "isModified" &&
            originalExpense &&
            key in originalExpense &&
            updatedRow[key as keyof ExpensesData] !== originalExpense[key as keyof ExpensesData])
      ) {
        const { [expenseId]: _, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [expenseId]: {
          ...updatedRow,
          isModified: true,
        },
      };
    });
  };

  const handleDeleteExpense = async (expenseId: string) => {
    const isConfirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );
    if (isConfirmed) {
      try {
        await apiClient.expenses.delete(expenseId);
        onDeleteExpense(expenseId);
      } catch (error) {
        console.error("Failed to delete expense:", error);
      }
    }
  };

  const handleUpdateExpense = async (expenseId: string) => {
    setIsUpdating((prev) => ({ ...prev, [expenseId]: true }));

    try {
      const modifiedExpense = {
        ...expenses.find((expense) => expense._id === expenseId),
        ...(modifiedRows?.[expenseId] || {}),
        amount: Number(modifiedRows?.[expenseId]?.amount ?? expenses.find((e) => e._id === expenseId)?.amount),
      } as ExpensesData;

      await apiClient.expenses.update(expenseId, modifiedExpense);
      onUpdateExpense(modifiedExpense);

      setModifiedRows((prev) => {
        if (!prev) return {};
        const { [expenseId]: _, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      console.error("Failed to update expense:", error);
    } finally {
      setIsUpdating((prev) => ({ ...prev, [expenseId]: false }));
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
                      Amount(₦)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Description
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
                  {expenses.map((expense) => (
                    <tr key={expense._id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <input
                          type="text"
                          className="w-40 p-1 border rounded"
                          value={modifiedRows[expense._id]?.name ?? expense.name}
                          onChange={(e) => handleChange(expense._id, "name", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <select
                          value={modifiedRows[expense._id]?.branchId ?? expense.branchId ?? ""}
                          onChange={(e) => handleChange(expense._id, "branchId", e.target.value)}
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
                          value={modifiedRows[expense._id]?.amount ?? expense.amount}
                          onChange={(e) => handleChange(expense._id, "amount", e.target.value)}
                        />
                      </td>
                      <td className=" px-3 py-4 text-sm text-gray-500">
                        <textarea
                          className="w-40 p-1 border rounded resize-y min-h-[40px]"
                          value={modifiedRows[expense._id]?.description ?? expense.description}
                          onChange={(e) => handleChange(expense._id, "description", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <select
                          value={modifiedRows[expense._id]?.paymentMethod ?? expense.paymentMethod}
                          onChange={(e) => handleChange(expense._id, "paymentMethod", e.target.value)}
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
                          value={formatDate(modifiedRows[expense._id]?.dateCreated ?? expense.dateCreated)}
                          onChange={(e) => handleChange(expense._id, "dateCreated", e.target.value)}
                        />
                      </td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <div className="w-full flex items-center space-x-3">
                          <button
                            onClick={() => {
                              handleDeleteExpense(expense._id);
                            }}
                            className="border border-secondary rounded-md py-1 px-2"
                          >
                            <HiTrash className="w-5 h-5 text-red-500" />
                          </button>
                          <button
                            className={`px-10 py-2 text-sm font-bold rounded-md ${modifiedRows[expense._id]?.isModified
                              ? "bg-primary-700 text-white"
                              : "bg-[#EEEEEE] text-gray-400 cursor-not-allowed"
                              }`}
                            disabled={
                              !modifiedRows[expense._id]?.isModified ||
                              isUpdating[expense._id]
                            }
                            onClick={() => handleUpdateExpense(expense._id)}
                          >
                            {isUpdating[expense._id] ? "Updating..." : "Update"}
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