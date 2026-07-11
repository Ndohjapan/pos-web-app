import mongoose from "mongoose";
import { connectToDB } from "@/lib/db/connection";
import { MIGRATIONS } from "./migrations";

// Guards against running more than once within a single process.
let hasRun = false;

/**
 * Applies any pending migrations, recorded in the `_migrations` collection so
 * each runs exactly once (and every migration is idempotent as a backstop).
 * Invoked on server startup from instrumentation.ts. A failing migration is
 * logged but never crashes the app — it simply retries on the next boot.
 */
export async function runMigrations(): Promise<void> {
  if (hasRun) return;
  hasRun = true;

  try {
    await connectToDB();
    const db = mongoose.connection.db;
    if (!db) {
      console.warn("[migrations] no database handle available; skipping");
      return;
    }

    const ledger = db.collection<{
      _id: string;
      status?: string;
      description?: string;
      appliedAt?: Date;
    }>("_migrations");
    for (const migration of MIGRATIONS) {
      const done = await ledger.findOne({ _id: migration.id, status: "done" });
      if (done) continue;

      try {
        await migration.up(db);
        await ledger.updateOne(
          { _id: migration.id },
          {
            $set: {
              status: "done",
              description: migration.description,
              appliedAt: new Date(),
            },
          },
          { upsert: true },
        );
        console.log(`[migrations] applied ${migration.id}`);
      } catch (err) {
        console.error(`[migrations] FAILED ${migration.id}:`, err);
        // Leave it un-applied so it retries on the next boot.
      }
    }
  } catch (err) {
    console.error("[migrations] runner error:", err);
  }
}
