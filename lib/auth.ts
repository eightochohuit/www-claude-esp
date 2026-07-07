// Admin session helpers. The session cookie value is a SHA-256 digest derived
// from ADMIN_PASSWORD, so changing the password invalidates old sessions.
// Uses Web Crypto only, so it runs in both the proxy and route handlers.

export const ADMIN_COOKIE = "esp_admin_session";

export async function expectedSessionValue(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  const data = new TextEncoder().encode(`esp-admin-v1|${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
