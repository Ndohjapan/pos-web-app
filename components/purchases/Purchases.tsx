"use client";

import { IoIosCash } from "react-icons/io";
import React, { useEffect, useState } from "react";
import { FiPackage } from "react-icons/fi";
import { apiClient } from "@/lib/api/client";
import DownloadReportModal from "../DownloadReportModal";
import AddPurchasesModal from "./modal/AddPurchaseModal";
import PurchasesTable from "./PurchasesTable";
import { PurchasesData } from "@/types/Purchases";
import BranchSelect, { useAvailableBranches } from "@/components/BranchSelect";
import PeriodTotals from "@/components/PeriodTotals";
import { formatDayLabel } from "@/lib/utils/period";

const cards = [
  {
    title: "Total Purchases",
    icon: <FiPackage className="text-primary-700 " />,
  },
  {
    title: "Total Amount",
    icon: <IoIosCash className="text-primary-700" />,
  },
];

const PurchasesSkeleton = () => (
  <div className="grid grid-cols-2 gap-3">
    {[...Array(2)].map((_, index) => (
      <div
        key={index}
        className="bg-gray-200 animate-pulse rounded-md p-3 h-20"
      ></div>
    ))}
  </div>
);

const PurchasesTableSkeleton = () => (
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

function Expenses() {
  const [purchases, setPurchases] = useState<PurchasesData[]>([]);
  const [summary, setSummary] = useState<{ totalPurchases: number; totalAmount: number } | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [searchTerm, setSearchTerm] = useState("");
  // "" means all stores
  const [branch, setBranch] = useState("");
  const branches = useAvailableBranches();
  // Bumped after add/edit/delete so the overview cards refetch.
  const [totalsRefresh, setTotalsRefresh] = useState(0);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        setOrdersLoading(true);
        const response = await apiClient.purchases.byDate(currentDate, branch);
        setPurchases(response.data);
      } catch (error) {
        console.error("Error fetching purchases:", error);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchPurchases();
  }, [currentDate, branch]);

  useEffect(() => {
    const fetchPurchasesSummary = async () => {
      try {
        setSummaryLoading(true);
        const response = await apiClient.purchases.summary(currentDate, branch);
        setSummary(response.data);
      } catch (error) {
        console.error("Error fetching purchases:", error);
      } finally {
        setSummaryLoading(false);
      }
    };

    fetchPurchasesSummary();
  }, [currentDate, branch]);

  const fetchPurchases = async () => {
    try {
      const response = await apiClient.purchases.byDate(currentDate, branch);
      setPurchases(response.data);
    } catch (error) {
      console.error("Error fetching more orders:", error);
    }
  };

  const fetchPurchasesSummary = async () => {
    try {
      setSummaryLoading(true);
      const response = await apiClient.purchases.summary(currentDate, branch);
      setSummary(response.data);
    } catch (error) {
      console.error("Error fetching purchases:", error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const searchForPurchases = async (query: string) => {
    try {
      if (query.trim() === "") {
        fetchPurchases();
        return;
      }
      const response = await apiClient.purchases.search(query.trim(), branch);
      setPurchases(response.data);
    } catch (error) {
      console.error("Error searching for orders:", error);
    }
  };

  const branchLabel =
    branches.find((b) => b.branchId === branch)?.branchName ?? "All branches";
  const dayLabel = formatDayLabel(currentDate);

  const handleDownloadReport = async (startDate: string, endDate: string, branchId: string) => {
    try {
      setIsDownloading(true);
      await apiClient.purchases.downloadReport(startDate, endDate, branchId);
    } catch (error) {
      console.error("Error downloading report:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  // Refetch rather than prepend: the new purchases may belong to another store
  // (or date) than the list currently on screen.
  const handlePurchasesAdded = () => {
    fetchPurchases()
    fetchPurchasesSummary()
    setTotalsRefresh((n) => n + 1)
  };

  const handlePurchasesDeleted = (deletedPurchaseId: string) => {
    setPurchases((prevExpenses) =>
      prevExpenses.filter((expense) => expense._id !== deletedPurchaseId)
    );
    fetchPurchasesSummary()
    setTotalsRefresh((n) => n + 1)
  };

  const handlePurchaseUpdated = (updatedExpense: PurchasesData) => {
    setPurchases((prevExpenses) =>
      prevExpenses
        .map((expense) =>
          expense._id === updatedExpense._id ? updatedExpense : expense
        )
        // Moved to another store while filtering by one → it no longer belongs here.
        .filter((expense) => !branch || expense.branchId === branch)
    );
    fetchPurchasesSummary()
    setTotalsRefresh((n) => n + 1)
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.trim() === "") {
      fetchPurchases();
    }
  };

  return (
    <div className="w-full 2xl:max-w-[1500px] py-1 px-8 mt-7">
      {/* Orders Table Section (70%) */}
      <div className="pr-4">
        <div className="sm:flex md:items-center md:justify-between flex-col space-y-2 md:space-y-0 md:flex-row">
          <div className="flex">
            <h1 className="text-xl font-bold text-secondary">Purchases: </h1>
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
              {isDownloading ? "Downloading..." : "Download Report"}
            </button>
            <button
              onClick={() => setAddModalOpen(true)}
              disabled={isDownloading}
              className={`min-w-[150px] flex justify-center p-2 border text-sm font-medium rounded-lg text-white
      ${isDownloading
                  ? "bg-primary-400 cursor-not-allowed"
                  : "bg-primary-700 hover:bg-primary-900 cursor-pointer"
                }`}
            >
              Add New Purchase
            </button>
          </div>
        </div>

        {/* Overview: all-time / this month / any month */}
        <PeriodTotals
          kind="purchases"
          branch={branch}
          branchLabel={branchLabel}
          refreshKey={totalsRefresh}
        />

        {/* Selected day */}
        <section className="mt-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">
            Selected day
            <span className="font-normal text-secondary"> · {dayLabel}</span>
          </h2>
          {summaryLoading ? (
            <PurchasesSkeleton />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#F6F6F6] rounded-md p-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs text-secondary">{cards[0].title}</h3>
                  {cards[0].icon}
                </div>
                <h1 className="font-bold text-gray-700 text-3xl">
                  {summary ? summary.totalPurchases : 0}
                </h1>
              </div>
              <div className="bg-[#F6F6F6] rounded-md p-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs text-secondary">{cards[1].title}</h3>
                  {cards[1].icon}
                </div>
                <h1 className="font-bold text-gray-700 text-3xl">
                  ₦{summary ? summary.totalAmount.toLocaleString() : 0}
                </h1>
              </div>
            </div>
          )}
        </section>

        {/* Search Bar */}
        <div className="grid grid-cols-12 gap-2 w-full mt-5">
          <input
            type="search"
            placeholder="Search purchases..."
            value={searchTerm}
            onChange={handleSearchInputChange}
            className="col-span-9 md:col-span-10 w-full px-4 py-2 rounded-md border border-[#DCDCDC] bg-[#F5F5F5DD] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          />

          <button
            onClick={() => searchForPurchases(searchTerm)}
            disabled={searchTerm.trim() === ""}
            type="button"
            className={`col-span-3 md:col-span-2 w-full flex items-center justify-center rounded-lg border border-transparent  px-4 py-2 text-sm font-bold text-white shadow-sm ${searchTerm.trim() === ""
              ? "bg-primary-500"
              : "bg-primary-700 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-2"
              }  sm:w-auto`}
          >
            Search
          </button>
        </div>

        {/* Order Table */}
        {ordersLoading ? (
          <>
            <PurchasesTableSkeleton />
          </>
        ) : (
          <>
            <PurchasesTable
              purchases={purchases}
              branches={branches}
              onDeletePurchase={handlePurchasesDeleted}
              onUpdatePurchase={handlePurchaseUpdated}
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
      <AddPurchasesModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onPurchasesAdded={handlePurchasesAdded}
        branches={branches}
        defaultBranchId={branch}
      />
    </div>
  );
}

export default Expenses;