"use client";
import { useEffect, useState } from "react";
import EmptyState from "@/components/product/EmptyState";

import { apiClient } from "@/lib/api/client";
import ProductTable from "@/components/product/ProductTable";
import LoadingState from "@/components/LoadingState";
import Category from "@/types/Category";
import AddProductModal from "@/components/product/AddProductModal";

function Products() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filteredFoods, setFilteredFoods] = useState([]);

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.food.get();
        console.log(response.data);
        setFoods(response.data);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFoods();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.category.get();
        setCategories(response.data);
        console.log(response.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory === "all") {
      setFilteredFoods(foods);
    } else {
      const filtered = foods.filter(
        (food) => food.category._id === selectedCategory
      );
      setFilteredFoods(filtered);
    }
  }, [selectedCategory, foods]);

  const handleProductAdded = (newProduct: object) => {
    setFoods((prevFoods) => [...prevFoods, newProduct]);
    setModalOpen(false);
  };

  const handleProductDeleted = (deletedFoodId: string) => {
    setFoods((prevFoods) =>
      prevFoods.filter((food) => food._id !== deletedFoodId)
    );
  };

  const handleProductUpdated = (updatedProduct: any) => {
    setFoods((prevFoods) =>
      prevFoods.map((food) =>
        food._id === updatedProduct._id ? updatedProduct : food
      )
    );
  };

  const handleCategoryAdded = (newCategory) => {
    setCategories((prevCategories) => [...prevCategories, newCategory]);
  };

  return (
    <>
      {isLoading ? (
        <>
          <LoadingState />
        </>
      ) : (
        <>
          {foods.length > 0 ? (
            <>
              <div className="w-full 2xl:max-w-[2000px] 2xl:m-auto py-1 px-8 md:px-24 mt-7">
                <div className="sm:flex sm:items-center">
                  <div className="sm:flex-auto">
                    <h1 className="text-xl font-bold text-secondary">
                      Categories:{" "}
                    </h1>
                    <div className="flex items-start mt-3 flex-wrap gap-3">
                      <div
                        className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-xs border border-[#DCDCDC] rounded-md font-bold ${
                          selectedCategory === "all"
                            ? "bg-primary-700 text-white"
                            : "bg-[#F5F5F5] text-secondary"
                        }`}
                        onClick={() => setSelectedCategory("all")}
                      >
                        <p>All</p>
                      </div>
                      {categories.length > 0 &&
                        categories.map((category) => (
                          <div
                            key={category._id}
                            className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-xs border border-[#DCDCDC] rounded-md ${
                              selectedCategory === category._id
                                ? "bg-primary-700 text-white"
                                : "bg-[#F5F5F5] text-secondary"
                            }`}
                            onClick={() => setSelectedCategory(category._id)}
                          >
                            <p>{category.name}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                      onClick={() => setModalOpen(true)}
                      type="button"
                      className="w-full inline-flex items-center justify-center rounded-lg border border-transparent bg-primary-700 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-2 sm:w-auto"
                    >
                      Add New Food Item
                    </button>
                  </div>
                </div>
                <ProductTable
                  foods={filteredFoods}
                  onDeleteFood={handleProductDeleted}
                  onUpdateFood={handleProductUpdated}
                />

                <AddProductModal
                  isOpen={modalOpen}
                  onClose={() => setModalOpen(false)}
                  onProductAdded={handleProductAdded}
                  onCategoryAdded={handleCategoryAdded}
                />
              </div>
            </>
          ) : (
            <EmptyState />
          )}
        </>
      )}
    </>
  );
}

export default Products;
