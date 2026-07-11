"use client";
import { useEffect, useState } from "react";
import EmptyState from "@/components/product/EmptyState";

import { apiClient } from "@/lib/api/client";
import ProductTable from "@/components/product/ProductTable";
import LoadingState from "@/components/LoadingState";
import Category from "@/types/Category";
import Food from "@/types/Food";
import BranchSelect, { useBranches } from "@/components/BranchSelect";

function Products() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filteredFoods, setFilteredFoods] = useState<Food[]>([]);
  const [branch, setBranch] = useState("");
  const branches = useBranches();

  const handleProductAdded = (newProduct: Food) => {
    setFoods((prev) => [...prev, newProduct]);
  };

  const handleCategoryAdded = (newCategory: Category) => {
    setCategories((prev) => [...prev, newCategory]);
  };

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.food.get();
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
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    let filtered = foods;
    if (branch) {
      filtered = filtered.filter((food) => (food.branchId ?? "main") === branch);
    }
    if (selectedCategory !== "all") {
      filtered = filtered.filter((food) => food.category._id === selectedCategory);
    }
    setFilteredFoods(filtered);
  }, [selectedCategory, foods, branch]);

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
                    <div className="flex items-center">
                      <h1 className="text-xl font-bold text-secondary">
                        Categories:{" "}
                      </h1>
                      <BranchSelect branches={branches} value={branch} onChange={setBranch} />
                    </div>
                    <div className="flex items-start mt-3 flex-wrap gap-3">
                      <div
                        className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-xs border border-[#DCDCDC] rounded-md font-bold ${selectedCategory === "all"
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
                            className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-xs border border-[#DCDCDC] rounded-md ${selectedCategory === category._id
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
                </div>
                <ProductTable
                  foods={filteredFoods}
                />
              </div>
            </>
          ) : (
            <EmptyState
              onProductAdded={handleProductAdded}
              onCategoryAdded={handleCategoryAdded}
            />
          )}
        </>
      )}
    </>
  );
}

export default Products;
