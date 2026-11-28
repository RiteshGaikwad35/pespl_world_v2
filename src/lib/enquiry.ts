import type { EnquiryInput } from "./enquiry-schema";

export type EnquiryResult = { ok: true; reference: string } | { ok: false; error: string };

/** Posts an enquiry to the Vercel Function at /api/enquiry. */
export async function submitEnquiry(data: EnquiryInput): Promise<EnquiryResult> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = (await res.json().catch(() => null)) as EnquiryResult | null;
    if (json && typeof json === "object" && "ok" in json) return json;
    return { ok: false, error: "Something went wrong. Please try again or call us." };
  } catch {
    return { ok: false, error: "Network error. Please check your connection or call us." };
  }
}
