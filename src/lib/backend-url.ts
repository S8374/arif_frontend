/**
 * Resolves the upstream backend API base URL for server-side requests and proxy routes.
 * Checks `BACKEND_URL` first, then Vercel's `API_URL`, falling back to local dev on port 3030.
 */
export function getBackendBaseUrl(): string {
  const raw =
    process.env.BACKEND_URL?.trim() ||
    process.env.API_URL?.trim() ||
    "http://127.0.0.1:3030";
  return raw.replace(/\/+$/, "");
}
