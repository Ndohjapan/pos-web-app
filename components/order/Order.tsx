"use client";

import { IoIosCash } from "react-icons/io";
import React, { useEffect, useState } from "react";
import { FiPackage } from "react-icons/fi";
import OrderTable from "@/components/order/OrderTable";
import OrderDetails from "./OrderDetails";
import OrderTotals from "./OrderTotals";
import { motion } from "framer-motion";
import { apiClient } from "@/lib/api/client";
import DownloadReportModal from "../DownloadReportModal";
import { CloudOrder, PaginatedDocs } from "@/types/Order";

const ITEM_PER_PAGE = 10;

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

const OrderSkeleton = () => (
  <div className="grid grid-cols-2 gap-3">
    {[...Array(2)].map((_, index) => (
      <div
        key={index}
        className="bg-gray-200 animate-pulse rounded-md p-3 h-20"
      ></div>
    ))}
  </div>
);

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

function Order() {
  const [orders, setOrders] = useState<PaginatedDocs<CloudOrder> | null>(null);
  const [summary, setSummary] = useState<{ totalOrders: number; totalAmount: number } | null>(null);
  const [order, setOrder] = useState<CloudOrder | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [branch, setBranch] = useState("");
  const [branches, setBranches] = useState<{ branchId: string; branchName: string }[]>([]);

  useEffect(() => {
    apiClient.branches
      .list()
      .then((response) => setBranches(response.data ?? []))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setOrdersLoading(true);
        const response = await apiClient.order.byDate(
          currentDate,
          1,
          ITEM_PER_PAGE,
          false,
          branch
        );
        setOrders(response.data);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [currentDate, branch]);

  useEffect(() => {
    const fetchOrderSummary = async () => {
      try {
        setSummaryLoading(true);
        const response = await apiClient.order.summary(currentDate, false, branch);
        setSummary(response.data);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setSummaryLoading(false);
      }
    };

    fetchOrderSummary();
  }, [currentDate, branch]);

  const fetchMoreOrders = async (page: number) => {
    try {
      const response = await apiClient.order.byDate(
        currentDate,
        page,
        ITEM_PER_PAGE,
        false,
        branch
      );
      setOrders(response.data);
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
      const response = await apiClient.order.search(query.trim(), 1, 100, false, branch);
      setOrders(response.data);
    } catch (error) {
      console.error("Error searching for orders:", error);
    }
  };

  const branchLabel =
    branches.find((b) => b.branchId === branch)?.branchName ?? "All branches";
  const dayLabel = (() => {
    if (!currentDate) return "no date selected";
    const [year, month, day] = currentDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  })();

  const handleDownloadReport = async (startDate: string, endDate: string) => {
    try {
      console.log("Downloading report...");
      setIsDownloading(true);
      await apiClient.order.downloadCsv(startDate, endDate);
      await apiClient.order.downloadPaymentMethodCsv(startDate, endDate);
    } catch (error) {
      console.error("Error downloading report:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="md:grid md:grid-cols-12 w-full 2xl:max-w-[1500px] py-1 px-8  mt-7">
      {/* Orders Table Section (70%) */}
      <div className="md:col-span-9 pr-4">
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
            {branches.length > 1 && (
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="ml-3 px-4 py-2 rounded-sm border border-[#DCDCDC] bg-[#F0F1F2] text-[#6B7280] text-xs"
              >
                <option value="">All branches</option>
                {branches.map((b) => (
                  <option key={b.branchId} value={b.branchId}>
                    {b.branchName}
                  </option>
                ))}
              </select>
            )}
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
              {isDownloading ? "Downloading..." : "Download Order Report"}
            </button>
          </div>
        </div>

        {/* Sales overview: all-time / this month / any month */}
        <section className="mt-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">
            Sales overview
            <span className="font-normal text-secondary"> · {branchLabel}</span>
          </h2>
          <OrderTotals branch={branch} />
        </section>

        {/* Selected day */}
        <section className="mt-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">
            Selected day
            <span className="font-normal text-secondary"> · {dayLabel}</span>
          </h2>
          {summaryLoading ? (
            <OrderSkeleton />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#F6F6F6] rounded-md p-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs text-secondary">{cards[0].title}</h3>
                  {cards[0].icon}
                </div>
                <h1 className="font-bold text-gray-700 text-3xl">
                  {summary ? summary.totalOrders : 0}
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
            placeholder="Search orders..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="col-span-9 md:col-span-10 w-full px-4 py-2 rounded-md border border-[#DCDCDC] bg-[#F5F5F5DD] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          />

          <button
            onClick={() => searchForOrders(searchTerm)}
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
            <OrderTableSkeleton />
          </>
        ) : (
          orders && (
            <OrderTable
              onSelectOrder={setOrder}
              orders={orders}
              fetchMoreOrders={fetchMoreOrders}
            />
          )
        )}
      </div>

      {/* Order Details Section (30%) */}
      <div className="hidden md:block md:col-span-3 bg-white border-l border-[#DCDCDC]  pl-4">
        {order ? (
          <>
            <OrderDetails order={order} />
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-secondary mb-4 border-b border-[7474746B]">
              Order Details
            </h2>
            <div className="h-full flex flex-col items-center justify-center">
              <p className="text-sm text-gray-600">
                Select an order to see the details here
              </p>
            </div>
          </>
        )}
      </div>

      <div className="md:hidden">
        {order && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 100 }}
            className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-300 shadow-lg p-5 rounded-t-2xl max-h-[80vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              onClick={() => setOrder(null)}
              className="absolute top-3 right-4 text-gray-600 text-lg"
            >
              ✖
            </button>

            {/* Order Details */}
            <OrderDetails order={order} />
          </motion.div>
        )}
      </div>

      <DownloadReportModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
        }}
        onDownload={handleDownloadReport}
      />
    </div>
  );
}

export default Order;
