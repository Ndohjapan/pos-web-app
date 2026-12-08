// Month / day helpers shared by the server (date ranges) and the dashboard
// (labels). Everything is local time, matching the day filters in the services.

/** Local-time "YYYY-MM" (toISOString would shift the month near midnight in UTC+ zones). */
export const toMonthKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** "2026-12" → "December 2026" */
export const formatMonth = (monthKey: string): string => {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

/** "2026-12-08" → "Tue, Dec 8, 2026" */
export const formatDayLabel = (day: string): string => {
  if (!day) return "no date selected";
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Date range for a totals period: `null` for "all" (no date filter), otherwise
 * the [start of month, start of next month) range for "YYYY-MM".
 */
export const periodRange = (period: string): { $gte: Date; $lt: Date } | null => {
  if (period === "all") return null;
  const [year, month] = period.split("-").map(Number);
  return { $gte: new Date(year, month - 1, 1), $lt: new Date(year, month, 1) };
};
