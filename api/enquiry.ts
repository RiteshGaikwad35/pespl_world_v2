import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

/**
 * POST /api/enquiry — validates an enquiry and stores it in Supabase using the service-role key
 * (the `enquiries` table has no public insert policy by design).
 *
 * Needs these Vercel environment variables (server only, never VITE_-prefixed):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *
 * NOTE: the schema is kept in this file (not imported from /src) so the Vercel Function bundle is
 * self-contained. Keep it in sync with src/lib/enquiry-schema.ts.
 */
const ENQUIRY_TYPES = [
  "Product quotation",
  "General enquiry",
  "Site inspection",
  "Government tender",
  "Service / AMC request",
] as const;
const opt = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

const schema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  organization_name: opt(150),
  email: z.string().trim().email().max(255),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/),
  customer_type: opt(60),
  enquiry_type: z.enum(ENQUIRY_TYPES),
  product_slug: opt(120),
  product_category: opt(10),
  required_capacity: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().min(0).max(1_000_000).optional(),
  ),
  project_location: opt(150),
  project_description: opt(3000),
  tender_reference: opt(120),
  submission_deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  website: z.string().optional(), // honeypot
});

type Result = { ok: true; reference: string } | { ok: false; error: string };
const send = (res: VercelResponse, status: number, body: Result) => res.status(status).json(body);

/** Reject cross-site browser posts: Origin (when present) must match this deployment's host. */
function sameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser clients (curl, server-to-server)
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, error: "Method not allowed" });
  }
  if (!sameOrigin(req)) return send(res, 403, { ok: false, error: "Forbidden" });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return send(res, 400, { ok: false, error: "Please check the form and try again." });
  const data = parsed.data;

  // Honeypot: bots fill the hidden field. Pretend success so they don't retry.
  if (data.website) return send(res, 200, { ok: true, reference: "PESPL-ENQ-RECEIVED" });

  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) {
    console.error("[enquiry] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return send(res, 500, {
      ok: false,
      error: "Enquiries are temporarily unavailable. Please call us.",
    });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // New-style opaque keys must go in `apikey` only, not as a Bearer token.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (serviceKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${serviceKey}`)
          headers.delete("Authorization");
        headers.set("apikey", serviceKey);
        return fetch(input, { ...init, headers });
      },
    },
  });

  try {
    // Basic rate limit: max 5 enquiries per email per hour.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email)
      .gte("created_at", since);
    if ((count ?? 0) >= 5)
      return send(res, 429, {
        ok: false,
        error: "Too many enquiries from this email. Please call us instead.",
      });

    let productId: string | null = null;
    if (data.product_slug) {
      const { data: p } = await supabase
        .from("products")
        .select("id")
        .eq("slug", data.product_slug)
        .eq("publication_status", "published")
        .maybeSingle();
      productId = (p as { id: string } | null)?.id ?? null;
    }

    const { data: row, error } = await supabase
      .from("enquiries")
      .insert({
        customer_name: data.customer_name,
        organization_name: data.organization_name || null,
        email: data.email,
        phone: data.phone,
        customer_type: data.customer_type || null,
        enquiry_type: data.enquiry_type,
        product_id: productId,
        product_category: data.product_category || null,
        required_capacity: data.required_capacity ?? null,
        project_location: data.project_location || null,
        project_description: data.project_description || null,
        tender_reference: data.tender_reference || null,
        submission_deadline: data.submission_deadline || null,
        lead_source: "website",
      })
      .select("id, reference")
      .single();

    if (error || !row) {
      console.error("[enquiry] insert failed", error);
      return send(res, 500, {
        ok: false,
        error: "We couldn't save your enquiry. Please try again or call us.",
      });
    }
    await supabase
      .from("enquiry_activities")
      .insert({ enquiry_id: row.id, activity_type: "created", note: "Submitted via website" });
    return send(res, 200, { ok: true, reference: row.reference });
  } catch (err) {
    console.error("[enquiry] unexpected error", err);
    return send(res, 500, {
      ok: false,
      error: "Something went wrong. Please try again or call us.",
    });
  }
}
