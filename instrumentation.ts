/**
 * Next.js calls register() once when the server process starts. We use it to
 * apply any pending database migrations automatically (see lib/migrations), so
 * deploying new code that needs a data change "just works" — no manual step.
 * Guarded to the Node.js runtime because the migrations use Mongo/Mongoose.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { runMigrations } = await import("./lib/migrations/runner");
    await runMigrations();
  }
}
