"use client";

import React, { useEffect, useState } from "react";
import FoodTable from "@/components/food/FoodTable";
import { apiClient } from "@/lib/api/client";


const OrderTableSkeleton = () => (
  <div className="w-full mt-5">
    <div className="bg-gray-200 animate-pulse h-12 rounded-t-md mb-2"></div>
    {[...Array(5)].map((_, index) => (
      <div
        key={index}
        className="bg-gray-200 animate-pulse h-16 mb-2 rounded-sm"
      ></div>
    ))}
  </div>
);

interface Food {
  "totalQuantity": number,
  "totalAmount": number,
  "_id": string,
  "name": string
}

function Food() {
  const [foodStats, setFoodStats] = useState<Food[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchFoodStats = async () => {
      try {
        setOrdersLoading(true);
        const response = await apiClient.order.foodStats(
          currentDate,
        );
        setFoodStats(response.data);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchFoodStats();
  }, [currentDate]);

  
  const filteredFoodStat = foodStats.filter(
    (food) =>
      food.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="w-full 2xl:max-w-[1500px] py-1 px-8 md:pl-24 mt-7">
      <div className="">
        <div className="sm:flex sm:items-center">
          <div className="flex">
            <h1 className="text-xl font-bold text-secondary">Orders: </h1>
            <input
              type="date"
              name="date"
              id="date"
              defaultValue={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="ml-3 px-7 py-2 rounded-sm border border-[#DCDCDC] bg-[#F0F1F2] text-[#6B7280] text-xs"
            />
          </div>
        </div>


        {/* Search Bar */}
        <div className="w-full mt-5">
          <input
            type="search"
            placeholder="Search orders..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-md border border-[#DCDCDC] bg-[#F5F5F5DD] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          />

        </div>

        {/* Order Table */}
        {ordersLoading ? (
          <>
            <OrderTableSkeleton />
          </>
        ) : (
          <>
            <FoodTable
              foods={filteredFoodStat}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default Food;
