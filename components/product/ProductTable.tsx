import Image from "next/image";
import { HiTrash } from "react-icons/hi2";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api/client";

export default function ProductTable({ foods, onDeleteFood, onUpdateFood }) {
  const [modifiedRows, setModifiedRows] = useState({});
  const [isUpdating, setIsUpdating] = useState({});

  const [toggleStates, setToggleStates] = useState({});

  useEffect(() => {
    const results = {};
    for (let i = 0; i < foods.length; i++) {
      results[foods[i]._id] = foods[i].inStock;
    }
    setToggleStates(results);
  }, [foods]);

  const handleToggle = (foodId) => {
    const newValue = !toggleStates[foodId];
    setToggleStates((prev) => ({
      ...prev,
      [foodId]: newValue,
    }));

    handleChange(foodId, "inStock", newValue);
  };
  const handleChange = (foodId, field, value) => {
    // Find the original food item
    const originalFood = foods.find((food) => food._id === foodId);

    setModifiedRows((prev) => {
      const updatedRow = {
        ...prev[foodId],
        [field]: value,
      };

      // Check if all values match the original
      const isUnmodified =
        (field === "quantity" && Number(value) === originalFood.quantity) ||
        (field === "price" && Number(value) === originalFood.price) ||
        (field === "inStock" && value === originalFood.inStock);

      // If this field matches original and other fields are unmodified, remove the row
      if (
        isUnmodified &&
        !Object.keys(updatedRow).some(
          (key) =>
            key !== field &&
            key !== "isModified" &&
            updatedRow[key] !== originalFood[key]
        )
      ) {
        const { [foodId]: _, ...rest } = prev;
        return rest;
      }

      // Otherwise update the row with modified status
      return {
        ...prev,
        [foodId]: {
          ...updatedRow,
          isModified: true,
        },
      };
    });
  };

  const handleDeleteProduct = async (foodId) => {
    const isConfirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );
    if (isConfirmed) {
      await apiClient.food.delete(foodId);
      onDeleteFood(foodId);
    }
  };

  const handleUpdateProduct = async (foodId) => {
    setIsUpdating((prev) => ({ ...prev, [foodId]: true }));

    try {
      const modifiedFood = {
        ...foods.find((food) => food._id === foodId),
        ...modifiedRows[foodId],
        price: Number(modifiedRows[foodId]?.price ?? foods.find((f) => f._id === foodId).price),
        quantity: Number(modifiedRows[foodId]?.quantity ?? foods.find((f) => f._id === foodId).quantity),
      };

      await apiClient.food.update(foodId, modifiedFood);
      onUpdateFood(modifiedFood);

      setModifiedRows((prev) => {
        const { [foodId]: _, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      console.error("Failed to update product:", error);
    } finally {
      setIsUpdating((prev) => ({ ...prev, [foodId]: false }));
    }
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
                      Items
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
                      Price(₦)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      In stock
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
                  {foods.map((food) => (
                    <tr key={food._id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            <Image
                              className="h-10 w-10 rounded-full"
                              src={food.image}
                              alt=""
                              width={100}
                              height={100}
                            />
                          </div>
                          <div className="ml-4">
                            <p className="font-bold text-secondary">
                              {food.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="number"
                          className="w-20 p-1 border rounded"
                          value={modifiedRows[food._id]?.quantity ?? food.quantity}
                          onChange={(e) => handleChange(food._id, "quantity", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <input
                          type="number"
                          className="w-20 p-1 border rounded"
                          value={modifiedRows[food._id]?.price ?? food.price}
                          onChange={(e) => handleChange(food._id, "price", e.target.value)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={toggleStates[food._id]}
                            onChange={() => handleToggle(food._id)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <div className="w-full flex items-center space-x-3">
                          <button
                            onClick={() => {
                              handleDeleteProduct(food._id);
                            }}
                            className="border border-secondary rounded-md py-1 px-2"
                          >
                            <HiTrash className="w-5 h-5 text-red-500" />
                          </button>
                          <button
                            className={`px-10 py-2 text-sm font-bold rounded-md ${modifiedRows[food._id]?.isModified
                              ? "bg-primary-700 text-white"
                              : "bg-[#EEEEEE] text-gray-400 cursor-not-allowed"
                              }`}
                            disabled={
                              !modifiedRows[food._id]?.isModified ||
                              isUpdating[food._id]
                            }
                            onClick={() => handleUpdateProduct(food._id)}
                          >
                            {isUpdating[food._id] ? "Updating..." : "Update"}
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
