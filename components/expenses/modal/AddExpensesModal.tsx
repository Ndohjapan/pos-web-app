'use client'
import React, { useEffect, useState } from "react";
import { IoIosAdd } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import { AiFillCaretDown, AiFillCaretRight } from "react-icons/ai";
import { apiClient } from "@/lib/api/client";
import toast from "react-hot-toast";
import { ExpenseEntry, ExpensesData } from "@/types/Expenses";
import { Branch } from "@/components/BranchSelect";


const PAYMENT_METHODS = ["Cash", "Transfer", "Card", "Others"];

const blankExpense = (branchId: string): ExpenseEntry => ({
  name: "",
  amount: 0,
  description: "",
  branchId,
  paymentMethod: "Cash",
  dateCreated: new Date().toISOString().slice(0, 16),
});

const AddExpensesModal = ({
  isOpen,
  onClose,
  onExpensesAdded,
  branches,
  defaultBranchId,
}: {
  isOpen: boolean,
  onClose: () => void,
  onExpensesAdded: (expenses: ExpensesData[]) => void,
  branches: Branch[],
  /** Store pre-selected for new entries (the store currently being viewed, if any). */
  defaultBranchId: string,
}) => {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([blankExpense(defaultBranchId)]);
  const [openExpenses, setOpenExpenses] = useState<Set<number>>(new Set([0]));
  const [isLoading, setIsLoading] = useState(false)

  // Start every opening with a fresh entry for the store being viewed.
  useEffect(() => {
    if (isOpen) {
      setExpenses([blankExpense(defaultBranchId)]);
      setOpenExpenses(new Set([0]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);


  const toggleExpense = (index: number) => {
    setOpenExpenses((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleCreateExpense = async (expenses: ExpenseEntry[]) => {
    const isValid = expenses.every(expense =>
      expense.name.trim() !== '' &&
      expense.amount >= 0 &&
      expense.branchId &&
      expense.paymentMethod &&
      expense.dateCreated
    );

    if (!isValid) {
      toast.error('Please fill in all required fields (Name, Amount, Store, Payment Method, and Date)');
      return;
    }


    try {
      setIsLoading(true);
      const response = await apiClient.expenses.create(
        expenses
      );
      setExpenses([blankExpense(defaultBranchId)]);
      onExpensesAdded(response.data);
      onClose();
    } catch (error) {
      console.error("Error creating expenses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addNewExpense = () => {
    const newIndex = expenses.length;
    // Carry over the previous entry's store — a batch is usually for one store.
    const lastBranchId = expenses[expenses.length - 1]?.branchId ?? defaultBranchId;
    setExpenses([...expenses, blankExpense(lastBranchId)]);
    setOpenExpenses((prev) => new Set(prev).add(newIndex));
  };

  const removeExpense = (index: number) => {
    setExpenses(expenses.filter((_, i) => i !== index));
    setOpenExpenses((prev) => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  };

  const updateExpense = (
    index: number,
    field: keyof ExpenseEntry,
    value: string | number
  ) => {
    const updatedExpenses = [...expenses];
    updatedExpenses[index] = { ...updatedExpenses[index], [field]: value };
    setExpenses(updatedExpenses);
  };

  const totalAmount = expenses.reduce(
    (sum, expense) => sum + (expense.amount || 0),
    0
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Add Expenses</h2>

        {expenses.map((expense, index) => (
          <div key={index} className="mb-3 border rounded-lg overflow-hidden">
            <div
              onClick={() => toggleExpense(index)}
              className="flex justify-between items-center p-4 bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                {openExpenses.has(index) ? (
                  <AiFillCaretDown />
                ) : (
                  <AiFillCaretRight />
                )}
                <span className="font-medium">
                  {expense.name || `Expense #${index + 1}`}
                  {expense.amount
                    ? ` - ₦${expense.amount.toLocaleString()}`
                    : ""}
                </span>
              </div>
              {expenses.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeExpense(index);
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <RiDeleteBin6Line size={20} />
                </button>
              )}
            </div>

            {openExpenses.has(index) && (
              <div className="p-4 border-t">
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={expense.name}
                        onChange={(e) => updateExpense(index, 'name', e.target.value)}
                        required={true}
                        className="w-full p-2 border rounded-md"
                        placeholder="Expense name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                      <input
                        type="number"
                        value={expense.amount}
                        onChange={(e) => updateExpense(index, 'amount', Number(e.target.value))}
                        className="w-full p-2 border rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={expense.description}
                      onChange={(e) => updateExpense(index, 'description', e.target.value)}
                      className="w-full p-2 border rounded-md"
                      rows={3}
                      placeholder="Enter description"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Store</label>
                      <select
                        value={expense.branchId}
                        onChange={(e) => updateExpense(index, 'branchId', e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value="" disabled>Select store</option>
                        {branches.map((branch) => (
                          <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                      <select
                        value={expense.paymentMethod}
                        onChange={(e) => updateExpense(index, 'paymentMethod', e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method} value={method}>{method}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Created</label>
                    <input
                      type="datetime-local"
                      value={expense.dateCreated}
                      onChange={(e) => updateExpense(index, 'dateCreated', e.target.value)}
                      className="w-full p-2 border rounded-md"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={addNewExpense}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4"
        >
          <IoIosAdd size={20} />
          <span>Add Another Expense</span>
        </button>

        <div className="border-t pt-4 mt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold">Total Amount:</span>
            <span className="text-xl font-bold">
              ₦{totalAmount.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-700 border rounded-md"
            >
              Cancel
            </button>
            <button
              onClick={() => handleCreateExpense(expenses)}
              disabled={isLoading}
              className="group relative flex justify-center p-3 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-700 hover:bg-primary-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Create Expenses'}

            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddExpensesModal;