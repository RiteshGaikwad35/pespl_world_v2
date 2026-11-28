import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

if (!url || !key) {
  // Fail loudly in development; the UI error boundary shows a friendly page in production.
  console.error(
    "[Supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.",
  );
}

// New-style Supabase keys (sb_publishable_…) are opaque strings, not JWTs, so they must be
// sent in the `apikey` header only — never as a Bearer token.
const isOpaqueKey = (v: string) => v.startsWith("sb_publishable_") || v.startsWith("sb_secret_");

const supabaseFetch: typeof fetch = (input, init) => {
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) new Headers(init.headers).forEach((v, k) => headers.set(k, v));
  if (key && isOpaqueKey(key) && headers.get("Authorization") === `Bearer ${key}`) {
    headers.delete("Authorization");
  }
  if (key) headers.set("apikey", key);
  return fetch(input, { ...init, headers });
};

export const supabase = createClient<Database>(url ?? "http://localhost", key ?? "missing-key", {
  global: { fetch: supabaseFetch },
  auth: { persistSession: true, autoRefreshToken: true },
});
