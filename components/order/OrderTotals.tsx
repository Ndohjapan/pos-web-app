"use client";

import React, { useEffect, useState } from "react";
import { IoIosCash } from "react-icons/io";
import { FiCalendar, FiTrendingUp } from "react-icons/fi";
import { apiClient } from "@/lib/api/client";

interface Totals {
  totalAmount: number;
  totalOrders: number;
}

// Local-time "YYYY-MM" (toISOString would shift the month near midnight in UTC+ zones).
const toMonthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const formatMonth = (monthKey: string) => {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

// Fetches the sales total for "all" or a "YYYY-MM" month; null period = nothing to load.
function useTotals(period: string | null, branch: string, isSpecialOrder: boolean) {
  const [totals, setTotals] = useState<Totals | null>(null);
  const [loading, setLoading] = useState(period !== null);

  useEffect(() => {
    if (period === null) {
      setTotals(null);
      setLoading(false);
      return;
    }
    // Ignore a response that arrives after the period/branch changed again.
    let stale = false;
    setLoading(true);
    apiClient.order
      .totals(period, isSpecialOrder, branch)
      .then((response) => {
        if (!stale) setTotals(response.data);
      })
      .catch((error) => {
        console.error("Error fetching order totals:", error);
        if (!stale) setTotals(null);
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });
    return () => {
      stale = true;
    };
  }, [period, branch, isSpecialOrder]);

  return { totals, loading };
}

function TotalCard({
  label,
  sublabel,
  icon,
  totals,
  loading,
  highlight = false,
  action,
}: {
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  totals: Totals | null;
  loading: boolean;
  highlight?: boolean;
  action?: React.ReactNode;
}) {
  const orders = totals?.totalOrders ?? 0;
  return (
    <div
      className={`rounded-md p-4 flex flex-col justify-between min-h-[120px] ${
        highlight ? "bg-primary-700 text-white" : "bg-[#F6F6F6] text-gray-700"
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <h3 className={`text-xs font-medium ${highlight ? "text-primary-100" : "text-secondary"}`}>
            {label}
          </h3>
          {sublabel && (
            <p className={`text-[11px] mt-0.5 ${highlight ? "text-primary-200" : "text-gray-400"}`}>
              {sublabel}
            </p>
          )}
        </div>
        <span className={highlight ? "text-primary-100" : "text-primary-700"}>{icon}</span>
      </div>

      {action && <div className="mt-2">{action}</div>}

      {loading ? (
        <div className={`mt-3 h-8 w-3/4 rounded animate-pulse ${highlight ? "bg-primary-500" : "bg-gray-200"}`} />
      ) : (
        <div className="mt-3">
          <h1 className="font-bold text-2xl lg:text-3xl truncate">
            {totals ? `₦${totals.totalAmount.toLocaleString()}` : "—"}
          </h1>
          <p className={`text-xs mt-0.5 ${highlight ? "text-primary-100" : "text-secondary"}`}>
            {totals ? `${orders.toLocaleString()} ${orders === 1 ? "order" : "orders"}` : " "}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * All-time, current-month and pick-a-month sales cards for Orders Analytics.
 * Follows the page's branch filter ("" = all branches).
 */
export default function OrderTotals({
  branch,
  isSpecialOrder = false,
}: {
  branch: string;
  isSpecialOrder?: boolean;
}) {
  const now = new Date();
  const currentMonth = toMonthKey(now);
  // Default the picker to last month so it doesn't just repeat the "this month" card.
  const [selectedMonth, setSelectedMonth] = useState(
    toMonthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1))
  );

  const allTime = useTotals("all", branch, isSpecialOrder);
  const thisMonth = useTotals(currentMonth, branch, isSpecialOrder);
  const picked = useTotals(selectedMonth || null, branch, isSpecialOrder);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <TotalCard
        highlight
        label="All-time sales"
        sublabel="Since the first order"
        icon={<IoIosCash size={18} />}
        totals={allTime.totals}
        loading={allTime.loading}
      />
      <TotalCard
        label="This month"
        sublabel={formatMonth(currentMonth)}
        icon={<FiTrendingUp size={16} />}
        totals={thisMonth.totals}
        loading={thisMonth.loading}
      />
      <TotalCard
        label="Selected month"
        icon={<FiCalendar size={16} />}
        totals={picked.totals}
        loading={picked.loading}
        action={
          <input
            type="month"
            aria-label="Select month"
            value={selectedMonth}
            max={currentMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full px-2 py-1 rounded-sm border border-[#DCDCDC] bg-white text-[#6B7280] text-xs"
          />
        }
      />
    </div>
  );
}
