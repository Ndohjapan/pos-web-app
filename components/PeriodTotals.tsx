"use client";

import React, { useEffect, useState } from "react";
import { IoIosCash } from "react-icons/io";
import { FiCalendar, FiTrendingUp } from "react-icons/fi";
import { apiClient } from "@/lib/api/client";
import { formatMonth, toMonthKey } from "@/lib/utils/period";

export type TotalsKind = "orders" | "specialOrders" | "expenses" | "purchases";

interface Totals {
  totalAmount: number;
  totalCount: number;
}

// What differs between the pages that show these cards.
const KINDS: Record<
  TotalsKind,
  {
    heading: string;
    allTimeLabel: string;
    allTimeSublabel: string;
    singular: string;
    plural: string;
    load: (period: string, branch: string) => Promise<{ data: Totals }>;
  }
> = {
  orders: {
    heading: "Sales overview",
    allTimeLabel: "All-time sales",
    allTimeSublabel: "Since the first order",
    singular: "order",
    plural: "orders",
    load: (period, branch) => apiClient.order.totals(period, false, branch),
  },
  specialOrders: {
    heading: "Sales overview",
    allTimeLabel: "All-time sales",
    allTimeSublabel: "Since the first special order",
    singular: "order",
    plural: "orders",
    load: (period, branch) => apiClient.order.totals(period, true, branch),
  },
  expenses: {
    heading: "Expenses overview",
    allTimeLabel: "All-time expenses",
    allTimeSublabel: "Since the first expense",
    singular: "expense",
    plural: "expenses",
    load: (period, branch) => apiClient.expenses.totals(period, branch),
  },
  purchases: {
    heading: "Purchases overview",
    allTimeLabel: "All-time purchases",
    allTimeSublabel: "Since the first purchase",
    singular: "purchase",
    plural: "purchases",
    load: (period, branch) => apiClient.purchases.totals(period, branch),
  },
};

// Fetches the total for "all" or a "YYYY-MM" month; null period = nothing to load.
function useTotals(kind: TotalsKind, period: string | null, branch: string, refreshKey: number) {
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
    KINDS[kind]
      .load(period, branch)
      .then((response) => {
        if (!stale) setTotals(response.data);
      })
      .catch((error) => {
        console.error("Error fetching totals:", error);
        if (!stale) setTotals(null);
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });
    return () => {
      stale = true;
    };
  }, [kind, period, branch, refreshKey]);

  return { totals, loading };
}

function TotalCard({
  label,
  sublabel,
  icon,
  totals,
  loading,
  noun,
  highlight = false,
  action,
}: {
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  totals: Totals | null;
  loading: boolean;
  noun: { singular: string; plural: string };
  highlight?: boolean;
  action?: React.ReactNode;
}) {
  const count = totals?.totalCount ?? 0;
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
            {totals ? `${count.toLocaleString()} ${count === 1 ? noun.singular : noun.plural}` : " "}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * All-time, current-month and pick-a-month cards, shared by Orders Analytics,
 * Special Orders, Expenses and Purchases. Follows the page's branch filter
 * ("" = all branches). Bump `refreshKey` to refetch after the data changes.
 */
export default function PeriodTotals({
  kind,
  branch,
  branchLabel,
  refreshKey = 0,
}: {
  kind: TotalsKind;
  branch: string;
  branchLabel: string;
  refreshKey?: number;
}) {
  const config = KINDS[kind];
  const now = new Date();
  const currentMonth = toMonthKey(now);
  // Default the picker to last month so it doesn't just repeat the "this month" card.
  const [selectedMonth, setSelectedMonth] = useState(
    toMonthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1))
  );

  const allTime = useTotals(kind, "all", branch, refreshKey);
  const thisMonth = useTotals(kind, currentMonth, branch, refreshKey);
  const picked = useTotals(kind, selectedMonth || null, branch, refreshKey);

  return (
    <section className="mt-5">
      <h2 className="text-sm font-semibold text-gray-700 mb-2">
        {config.heading}
        <span className="font-normal text-secondary"> · {branchLabel}</span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <TotalCard
          highlight
          label={config.allTimeLabel}
          sublabel={config.allTimeSublabel}
          icon={<IoIosCash size={18} />}
          noun={config}
          totals={allTime.totals}
          loading={allTime.loading}
        />
        <TotalCard
          label="This month"
          sublabel={formatMonth(currentMonth)}
          icon={<FiTrendingUp size={16} />}
          noun={config}
          totals={thisMonth.totals}
          loading={thisMonth.loading}
        />
        <TotalCard
          label="Selected month"
          icon={<FiCalendar size={16} />}
          noun={config}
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
    </section>
  );
}
