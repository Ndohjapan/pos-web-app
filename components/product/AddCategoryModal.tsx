import React, { useState } from "react";
import toast from "react-hot-toast";

const AddCategoryModal = ({ isOpen, onClose, onAddCategory }) => {
  const [categoryName, setCategoryName] = useState("");

  const handleAddCategory = () => {
    if (!categoryName.trim()) {
      toast.error("Category name cannot be empty.");
      return;
    }

    onAddCategory(categoryName.trim());
    setCategoryName("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl p-6 w-full md:min-w-[400px] max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">New Category</h2>
          <button onClick={onClose}>✖</button>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <label htmlFor="categoryName" className="font-medium text-xs text-secondary">
              Category Name
            </label>
            <input
              id="categoryName"
              type="text"
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="appearance-none text-xs rounded-lg w-full px-3 py-3 border border-[#DCDCDC] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <button
            className="bg-primary-700 w-full text-white px-4 py-3 rounded-lg font-bold text-sm"
            onClick={handleAddCategory}
          >
            Add Category
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCategoryModal;
