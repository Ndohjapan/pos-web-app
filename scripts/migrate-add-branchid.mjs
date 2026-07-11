/**
 * One-time production migration for multi-branch.
 *
 * Old (pre-multi-branch) cloud data has no branchId. The new desktop backup
 * scopes everything by branch and looks foods up by { desktopId, branchId }, so
 * until old data is stamped with a branchId, order backups FAIL ("food does not
 * exist"). This script:
 *   1. drops the stale GLOBAL unique indexes (so branch-scoped rows can coexist)
 *   2. backfills branchId (+ branchName on orders) on every doc that is missing it
 *
 * Safe to run repeatedly — it only touches docs that still lack a branchId, so
 * re-running does nothing. Run it once per environment before/at deploy.
 *
 * Usage:
 *   MONGODB_URI="mongodb+srv://…/dbname" node scripts/migrate-add-branchid.mjs [branchId] [branchName]
 *   defaults: branchId=restaurant  branchName=Restaurant   (the existing store)
 */
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(
    '✗ Set MONGODB_URI, e.g.  MONGODB_URI="mongodb+srv://…/db" node scripts/migrate-add-branchid.mjs',
  );
  process.exit(1);
}

const branchId = process.argv[2] || "restaurant";
const branchName = process.argv[3] || "Restaurant";

// Everything we added that old data can be missing, per collection.
const PLAN = [
  { coll: "orders", set: { branchId, branchName }, dropIndexes: ["orderId_1"] },
  { coll: "foods", set: { branchId }, dropIndexes: ["desktopId_1"] },
  {
    coll: "categories",
    set: { branchId },
    dropIndexes: ["name_1", "desktopId_1"],
  },
];

const MISSING = {
  $or: [{ branchId: { $exists: false } }, { branchId: null }, { branchId: "" }],
};

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(); // db name comes from the URI
  console.log(`Connected to "${db.databaseName}"`);
  console.log(
    `Backfilling missing branchId → "${branchId}" / "${branchName}"\n`,
  );

  for (const { coll, set, dropIndexes } of PLAN) {
    const c = db.collection(coll);

    // 1. drop stale global unique indexes (ignore if already gone / absent)
    for (const idx of dropIndexes) {
      try {
        await c.dropIndex(idx);
        console.log(`  dropped index ${coll}.${idx}`);
      } catch {
        /* index not present — fine */
      }
    }

    // 2. backfill only the docs still missing a branchId (idempotent)
    const before = await c.countDocuments(MISSING);
    const res = await c.updateMany(MISSING, { $set: set });
    console.log(
      `  ${coll}: backfilled ${res.modifiedCount} of ${before} missing\n`,
    );
  }

  console.log("=== VERIFY (should all be 0 missing) ===");
  for (const { coll } of PLAN) {
    const total = await db.collection(coll).countDocuments();
    const missing = await db.collection(coll).countDocuments(MISSING);
    console.log(`  ${coll}: total=${total}  still-missing-branchId=${missing}`);
  }

  console.log(
    "\n✓ Done. Restart the app so Mongoose rebuilds the { branchId, … } indexes.",
  );
} catch (err) {
  console.error("✗ Migration failed:", err?.message || err);
  process.exitCode = 1;
} finally {
  await client.close();
}
