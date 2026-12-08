import React, { useEffect, useState } from 'react';
import { IoIosAdd } from 'react-icons/io';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { AiFillCaretDown, AiFillCaretRight } from "react-icons/ai";
import { PurchaseEntry, PurchasesData } from '@/types/Purchases';
import toast from 'react-hot-toast';
import { apiClient } from '@/lib/api/client';
import { Branch } from '@/components/BranchSelect';

const PAYMENT_METHODS = ['Cash', 'Transfer', 'Card', 'Others'];

interface AddPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchasesAdded: (purchases: PurchasesData[]) => void;
  branches: Branch[];
  /** Store pre-selected for new entries (the store currently being viewed, if any). */
  defaultBranchId: string;
}

const blankPurchase = (branchId: string): PurchaseEntry => ({
  name: '',
  quantity: 0,
  unitPrice: 0,
  totalAmount: 0,
  branchId,
  dateCreated: new Date().toISOString().slice(0, 16),
  paymentMethod: 'Cash'
});

const AddPurchaseModal: React.FC<AddPurchaseModalProps> = ({ isOpen, onClose, onPurchasesAdded, branches, defaultBranchId }) => {
  const [purchases, setPurchases] = useState<PurchaseEntry[]>([blankPurchase(defaultBranchId)]);
  const [openPurchases, setOpenPurchases] = useState<Set<number>>(new Set([0]));
  const [isLoading, setIsLoading] = useState(false)

  // Start every opening with a fresh entry for the store being viewed.
  useEffect(() => {
    if (isOpen) {
      setPurchases([blankPurchase(defaultBranchId)]);
      setOpenPurchases(new Set([0]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);


  const togglePurchase = (index: number) => {
    setOpenPurchases(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const calculateUnitPrice = (quantity: number, totalAmount: number) => {
    return quantity > 0 ? totalAmount / quantity : 0;
  };

  const calculateTotalAmount = (quantity: number, unitPrice: number) => {
    return quantity * unitPrice;
  };

  const updatePurchase = (index: number, field: keyof PurchaseEntry, value: string | number) => {
    const updatedPurchases = [...purchases];
    const currentPurchase = { ...updatedPurchases[index] };

    if (field === 'quantity') {
      currentPurchase.quantity = Number(value);
      currentPurchase.totalAmount = calculateTotalAmount(Number(value), currentPurchase.unitPrice);
    } else if (field === 'unitPrice') {
      currentPurchase.unitPrice = Number(value);
      currentPurchase.totalAmount = calculateTotalAmount(currentPurchase.quantity, Number(value));
    } else if (field === 'totalAmount') {
      currentPurchase.totalAmount = Number(value);
      currentPurchase.unitPrice = calculateUnitPrice(currentPurchase.quantity, Number(value));
    } else {
      currentPurchase[field] = value as string;
    }

    updatedPurchases[index] = currentPurchase;
    setPurchases(updatedPurchases);
  };

  const addNewPurchase = () => {
    const newIndex = purchases.length;
    // Carry over the previous entry's store — a batch is usually for one store.
    const lastBranchId = purchases[purchases.length - 1]?.branchId ?? defaultBranchId;
    setPurchases([...purchases, blankPurchase(lastBranchId)]);
    setOpenPurchases(prev => new Set(prev).add(newIndex));
  };

  const removePurchase = (index: number) => {
    setPurchases(purchases.filter((_, i) => i !== index));
    setOpenPurchases(prev => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  };

  const totalAmount = purchases.reduce((sum, purchase) => sum + (purchase.totalAmount || 0), 0);

  if (!isOpen) return null;

  const handleCreatePurchases = async (purchases: PurchaseEntry[]) => {
    const isValid = purchases.every(purchase =>
      purchase.name.trim() !== '' &&
      purchase.quantity >= 0 &&
      purchase.unitPrice >= 0 &&
      purchase.totalAmount >= 0 &&
      purchase.branchId &&
      purchase.paymentMethod &&
      purchase.dateCreated
    );

    if (!isValid) {
      toast.error('Please fill in all required fields (Name, Quantity, Unit Price, Total Amount, Store, Payment Method, and Date)');
      return;
    }


    try {
      setIsLoading(true);
      const response = await apiClient.purchases.create(
        purchases
      );

      setPurchases([blankPurchase(defaultBranchId)]);
      onPurchasesAdded(response.data);
      onClose();
    } catch (error) {
      console.error("Error creating purchases:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Add Purchases</h2>

        {purchases.map((purchase, index) => (
          <div key={index} className="mb-3 border rounded-lg overflow-hidden">
            <div
              onClick={() => togglePurchase(index)}
              className="flex justify-between items-center p-4 bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                {openPurchases.has(index) ? <AiFillCaretDown /> : <AiFillCaretRight />}
                <span className="font-medium">
                  {purchase.name || `Purchase #${index + 1}`}
                  {purchase.totalAmount ? ` - ₦${purchase.totalAmount.toLocaleString()}` : ''}
                </span>
              </div>
              {purchases.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removePurchase(index);
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <RiDeleteBin6Line size={20} />
                </button>
              )}
            </div>

            {openPurchases.has(index) && (
              <div className="p-4 border-t">
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                      <input
                        type="text"
                        value={purchase.name}
                        onChange={(e) => updatePurchase(index, 'name', e.target.value)}
                        className="w-full p-2 border rounded-md"
                        placeholder="Item name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                      <select
                        value={purchase.paymentMethod}
                        onChange={(e) => updatePurchase(index, 'paymentMethod', e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method} value={method}>{method}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Store</label>
                    <select
                      value={purchase.branchId}
                      onChange={(e) => updatePurchase(index, 'branchId', e.target.value)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="" disabled>Select store</option>
                      {branches.map((branch) => (
                        <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={purchase.quantity}
                        onChange={(e) => updatePurchase(index, 'quantity', Number(e.target.value))}
                        className="w-full p-2 border rounded-md"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price</label>
                      <input
                        type="number"
                        value={purchase.unitPrice}
                        onChange={(e) => updatePurchase(index, 'unitPrice', Number(e.target.value))}
                        className="w-full p-2 border rounded-md"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                      <input
                        type="number"
                        value={purchase.totalAmount}
                        onChange={(e) => updatePurchase(index, 'totalAmount', Number(e.target.value))}
                        className="w-full p-2 border rounded-md"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date Created</label>
                      <input
                        type="datetime-local"
                        value={purchase.dateCreated}
                        onChange={(e) => updatePurchase(index, 'dateCreated', e.target.value)}
                        className="w-full p-2 border rounded-md"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={addNewPurchase}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4"
        >
          <IoIosAdd size={20} />
          <span>Add Another Purchase</span>
        </button>

        <div className="border-t pt-4 mt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold">Total Amount:</span>
            <span className="text-xl font-bold">₦{totalAmount.toLocaleString()}</span>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setPurchases([blankPurchase(defaultBranchId)])
                onClose();
              }}
              className="px-4 py-2 text-gray-600 hover:text-gray-700 border rounded-md"
            >
              Cancel
            </button>
            <button
              onClick={() => handleCreatePurchases(purchases)}
              disabled={isLoading}
              className="group relative flex justify-center p-3 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-700 hover:bg-primary-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Create Purchases'}

            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPurchaseModal;