import React, { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import AddCategoryModal from "@/components/product/AddCategoryModal";
import SelectCategoryDropDown from "@/components/product/SelectCAtegoryDropDown"

const AddProductModal = ({ isOpen, onClose }) => {
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [categories, setCategories] = useState([
    "Main",
    "Swallow",
    "Drinks",
    "Protein",
  ]);
  const [categorySearch, setCategorySearch] = useState("");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);



  const handleImageChange = (e) => {
    const file = e.target.files[0];
    const maxSize = 0.5 * 1024 * 1024;

    if (file && file.size > maxSize) {
      toast.error("File size exceeds the maximum limit of 500KB.");
      return;
    }

    setImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreview(null);
  };

  const handleSubmit = () => {
    console.log({ productName, category, price, quantity, image });
    onClose();
  };

  const handleAddCategory = (newCategory: string) => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      toast.success("Category added successfully");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl p-6 w-full md:min-w-[540px] max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">New Product</h2>
          <button onClick={onClose}>✖</button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-medium text-xs text-secondary">
                Food Name
              </label>
              <input
                type="text"
                placeholder="Food Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="text-xs rounded-lg w-full px-3 py-3 border"
              />
            </div>

            <div className="space-y-2 relative">
              <label className="font-medium text-xs text-secondary">
                Category
              </label>
              <SelectCategoryDropDown
                categories={categories}
                onSelect={setCategory}
                onAddNew={() => setIsCategoryModalOpen(true)}
              />
            </div>

            <div className="space-y-2">
              <label className="font-medium text-xs text-secondary">
                Price (₦)
              </label>
              <input
                type="number"
                placeholder="Price (₦)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="text-xs rounded-lg w-full px-3 py-3 border"
              />
            </div>

            <div className="space-y-2">
              <label className="font-medium text-xs text-secondary">
                Quantity
              </label>
              <input
                type="number"
                placeholder="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="text-xs rounded-lg w-full px-3 py-3 border"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <label className="bg-gray-200 py-2 px-4 rounded cursor-pointer flex flex-col">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              Add Image
              <span className="text-xs">(Max size: 500KB)</span>
            </label>
            {preview && (
              <div className="relative">
                <Image
                  src={preview}
                  alt="Preview"
                  width={100}
                  height={100}
                  className="rounded"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full text-xs"
                >
                  ✖
                </button>
              </div>
            )}
          </div>

          <button
            className="bg-primary-700 w-full text-white px-4 py-4 rounded-lg font-bold text-sm"
            onClick={handleSubmit}
          >
            Save Product
          </button>
        </div>
      </div>

      <AddCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
      />
    </div>
  );
};

export default AddProductModal;
