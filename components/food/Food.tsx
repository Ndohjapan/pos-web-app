"use client";

import { IoIosCash } from "react-icons/io";
import React, { useEffect, useState } from "react";
import { FiPackage } from "react-icons/fi";
import FoodTable from "@/components/food/FoodTable";
import { apiClient } from "@/lib/api/client";

const ITEM_PER_PAGE = 1000;

const cards = [
  {
    title: "Total Orders",
    icon: <FiPackage className="text-primary-700 " />,
  },
  {
    title: "Total Sales",
    icon: <IoIosCash className="text-primary-700" />,
  },
];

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

function Food() {
  const [foodStats, setFoodStats] = useState([]);
  const [order, setOrder] = useState(null);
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

  const fetchMoreOrders = async (page: number) => {
    try {
      const response = await apiClient.order.byDate(
        currentDate,
        page,
        ITEM_PER_PAGE
      );
      setFoodStats(response.data);
    } catch (error) {
      console.error("Error fetching more orders:", error);
    }
  };

  const searchForOrders = async (query: string) => {
    try {

      if (query.trim() === "") {
        fetchMoreOrders(1);
        return;
      }
      const response = await apiClient.order.search(query.trim(), 1, 100);
      setFoodStats(response.data);
    } catch (error) {
      console.error("Error searching for orders:", error);
    }
  };

  
  const filteredFoodStat = foodStats.filter(
    (food) =>
      // Search filter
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
