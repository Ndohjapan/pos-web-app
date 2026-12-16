"use client";

import React, { useEffect, useState } from "react";
import FoodTable from "@/components/food/FoodTable";
import { apiClient } from "@/lib/api/client";
import DownloadReportModal from "../DownloadReportModal";
import BranchSelect, { useBranches } from "@/components/BranchSelect";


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

interface SpecialOrderFood {
  "totalQuantity": number,
  "totalAmount": number,
  "_id": string,
  "name": string
}

function SpecialOrderFood() {
  const [foodStats, setFoodStats] = useState<SpecialOrderFood[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [branch, setBranch] = useState("");
  const branches = useBranches();


  useEffect(() => {
    const fetchFoodStats = async () => {
      try {
        setOrdersLoading(true);
        const response = await apiClient.order.foodStats(
          currentDate, true, branch
        );
        setFoodStats(response.data);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchFoodStats();
  }, [currentDate, branch]);


  const filteredFoodStat = foodStats.filter(
    (food) =>
      food.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDownloadReport = async (startDate: string, endDate: string, branchId: string) => {
    try {
      setIsDownloading(true);
      await apiClient.order.downloadCsv(startDate, endDate, true, true, branchId);
    } catch (error) {
      console.error("Error downloading report:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full 2xl:max-w-[1500px] py-1 px-8 mt-7">
      <div className="">
        <div className="sm:flex md:items-center md:justify-between flex-col space-y-2 md:space-y-0 md:flex-row">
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
            <BranchSelect branches={branches} value={branch} onChange={setBranch} />
          </div>
          <div className="flex items-center justify-between space-x-3">
            <button
              onClick={() => setModalOpen(true)}
              disabled={isDownloading}
              className={`min-w-[150px] flex justify-center p-2 border text-sm font-medium rounded-lg text-white
      ${isDownloading
                  ? "bg-primary-400 cursor-not-allowed"
                  : "bg-primary-700 hover:bg-primary-900 cursor-pointer"
                }`}
            >
              {isDownloading ? "Downloading..." : "Download Food Report"}
            </button>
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

      <DownloadReportModal
        branches={branches}
        defaultBranchId={branch}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
        }}
        onDownload={handleDownloadReport}
      />

    </div>
  );
}

export default SpecialOrderFood;
