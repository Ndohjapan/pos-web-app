import CustomError from "@/lib/utils/customError";

/**
 * Guards the desktop-facing ingest endpoints (batch order upload, food sync).
 * These used to be completely open. Now, if INGEST_API_KEY is configured, every
 * write must present a matching x-api-key header. If the env var is NOT set, the
 * check is skipped — so this can be deployed before the key is distributed to
 * the desktop machines, then enforced by simply setting the env var.
 */
export function validateIngestKey(request: Request): void {
  const expected = process.env.INGEST_API_KEY;
  if (!expected) return; // not configured yet — allow (backward compatible)

  const provided = request.headers.get("x-api-key");
  if (provided !== expected) {
    throw new CustomError("Invalid or missing API key", 401);
  }
}
