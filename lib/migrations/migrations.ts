import type { Db } from "mongodb";

export interface Migration {
  id: string;
  description: string;
  up: (db: Db) => Promise<void>;
}

// Matches docs written before a field existed.
const MISSING_BRANCH = {
  $or: [{ branchId: { $exists: false } }, { branchId: null }, { branchId: "" }],
};

/**
 * Ordered list of DB migrations. Each runs exactly once (tracked in the
 * `_migrations` collection) and MUST be idempotent — safe to re-run — so a retry
 * or a duplicate run can never corrupt data. Add new migrations to the end.
 */
export const MIGRATIONS: Migration[] = [
  {
    id: "001-add-branchid",
    description:
      "Backfill branchId (+ branchName on orders) on pre-multi-branch data and drop the stale global unique indexes, so branch-scoped desktop backups work.",
    async up(db: Db): Promise<void> {
      // The single legacy store is the restaurant; override via env if needed.
      const branchId = process.env.LEGACY_BRANCH_ID || "restaurant";
      const branchName = process.env.LEGACY_BRANCH_NAME || "Restaurant";

      const plan: Array<{
        coll: string;
        set: Record<string, string>;
        drop: string[];
      }> = [
        { coll: "orders", set: { branchId, branchName }, drop: ["orderId_1"] },
        { coll: "foods", set: { branchId }, drop: ["desktopId_1"] },
        {
          coll: "categories",
          set: { branchId },
          drop: ["name_1", "desktopId_1"],
        },
      ];

      for (const { coll, set, drop } of plan) {
        const c = db.collection(coll);
        // Drop stale global unique indexes so branch-scoped rows can coexist.
        for (const idx of drop) {
          try {
            await c.dropIndex(idx);
          } catch {
            // index already gone / never existed — fine
          }
        }
        // Only touches docs still missing a branchId → idempotent.
        await c.updateMany(MISSING_BRANCH, { $set: set });
      }
    },
  },
  {
    id: "002-add-branchid-expenses-purchases",
    description:
      "Backfill branchId/branchName (Restaurant) on expenses and purchases recorded before they were split by store.",
    async up(db: Db): Promise<void> {
      // Everything recorded before the split belongs to the restaurant.
      const branchId = "restaurant";
      const branchName = "Restaurant";
      for (const coll of ["expenses", "purchases"]) {
        // Only touches docs still missing a branchId → idempotent.
        await db
          .collection(coll)
          .updateMany(MISSING_BRANCH, { $set: { branchId, branchName } });
      }
    },
  },
];
