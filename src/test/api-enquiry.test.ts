import type { VercelRequest, VercelResponse } from "@vercel/node";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Fake Supabase admin client for the Vercel Function.
const state = {
  recentCount: 0,
  insertError: null as unknown,
  inserted: [] as Record<string, unknown>[],
};
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) => {
      const b: Record<string, unknown> = {
        select: () => b,
        eq: () => b,
        gte: () => Promise.resolve({ count: state.recentCount }),
        maybeSingle: () => Promise.resolve({ data: { id: "prod-1" } }),
        single: () =>
          Promise.resolve(
            state.insertError
              ? { data: null, error: state.insertError }
              : { data: { id: "enq-1", reference: "PESPL-ENQ-10001" }, error: null },
          ),
        insert: (row: Record<string, unknown>) => {
          state.inserted.push({ table, ...row });
          return table === "enquiries" ? b : Promise.resolve({ error: null });
        },
      };
      return b;
    },
  }),
}));

import handler from "../../api/enquiry";

const valid = {
  customer_name: "Asha Patil",
  email: "asha@example.com",
  phone: "+91 98765 43210",
  enquiry_type: "Product quotation",
  product_slug: "biodrum-mbbr-stp",
};

function call(init: { method?: string; body?: unknown; headers?: Record<string, string> }) {
  const out = { status: 0, body: undefined as unknown, headers: {} as Record<string, string> };
  const res = {
    status(code: number) {
      out.status = code;
      return res;
    },
    json(b: unknown) {
      out.body = b;
      return res;
    },
    setHeader(k: string, v: string) {
      out.headers[k] = v;
      return res;
    },
  } as unknown as VercelResponse;
  const req = {
    method: init.method ?? "POST",
    body: init.body,
    headers: { host: "site.example.com", ...init.headers },
  } as unknown as VercelRequest;
  return handler(req, res).then(() => out);
}

beforeEach(() => {
  state.recentCount = 0;
  state.insertError = null;
  state.inserted = [];
  process.env["SUPABASE_URL"] = "https://x.supabase.co";
  process.env["SUPABASE_SERVICE_ROLE_KEY"] = "service-key";
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/enquiry", () => {
  it("rejects non-POST", async () => {
    const r = await call({ method: "GET" });
    expect(r.status).toBe(405);
    expect(r.headers["Allow"]).toBe("POST");
  });

  it("rejects cross-site browser requests", async () => {
    const r = await call({ body: valid, headers: { origin: "https://evil.example.org" } });
    expect(r.status).toBe(403);
  });

  it("accepts same-site requests", async () => {
    const r = await call({ body: valid, headers: { origin: "https://site.example.com" } });
    expect(r.status).toBe(200);
  });

  it("rejects invalid input", async () => {
    const r = await call({ body: { ...valid, email: "nope" } });
    expect(r.status).toBe(400);
  });

  it("silently accepts honeypot submissions without saving", async () => {
    const r = await call({ body: { ...valid, website: "http://spam" } });
    expect(r.status).toBe(200);
    expect(state.inserted).toHaveLength(0);
  });

  it("saves a valid enquiry and returns the reference", async () => {
    const r = await call({ body: valid });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true, reference: "PESPL-ENQ-10001" });
    expect(state.inserted.map((i) => i["table"])).toEqual(["enquiries", "enquiry_activities"]);
    expect(state.inserted[0]).toMatchObject({ product_id: "prod-1", lead_source: "website" });
  });

  it("rate-limits after 5 enquiries per hour from one email", async () => {
    state.recentCount = 5;
    const r = await call({ body: valid });
    expect(r.status).toBe(429);
  });

  it("returns a friendly 500 when the database insert fails", async () => {
    state.insertError = { message: "boom" };
    const r = await call({ body: valid });
    expect(r.status).toBe(500);
  });

  it("returns 500 if the service-role key is not configured", async () => {
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
    const r = await call({ body: valid });
    expect(r.status).toBe(500);
  });
});
