import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitEnquiry } from "@/lib/enquiry";
import { ENQUIRY_TYPES, enquirySchema, type EnquiryInput } from "@/lib/enquiry-schema";
import { track } from "@/lib/analytics";

type ProductOpt = { slug: string; name: string };

export function EnquiryForm({
  defaultType = "Product quotation",
  defaultProduct = "",
  products = [],
}: {
  defaultType?: (typeof ENQUIRY_TYPES)[number];
  defaultProduct?: string;
  products?: ProductOpt[];
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [type, setType] = useState<string>(defaultType);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFailure(null);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const r = enquirySchema.safeParse(data);
    if (!r.success) {
      const errs: Record<string, string> = {};
      r.error.issues.forEach((i) => (errs[String(i.path[0])] ??= i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const res = await submitEnquiry(data as unknown as EnquiryInput);
      if (res.ok) {
        setRef(res.reference);
        track("generate_lead", {
          enquiry_type: data["enquiry_type"] ?? "",
          product: data["product_slug"] || "none",
        });
      } else setFailure(res.error);
    } finally {
      setBusy(false);
    }
  }

  if (ref)
    return (
      <div className="border bg-card p-8" role="status">
        <CheckCircle2 className="text-accent" size={40} />
        <h3 className="mt-4 text-2xl font-bold">Thank you — enquiry received</h3>
        <p className="mt-2 text-muted-foreground">Your reference number is</p>
        <p className="mt-1 font-display text-3xl font-extrabold text-primary">{ref}</p>
        <p className="mt-4 text-sm text-muted-foreground">
          Our team will contact you shortly. Please quote this reference in any follow-up.
        </p>
      </div>
    );

  const field =
    "mt-1 w-full border border-input bg-background px-3 py-2.5 text-sm focus:border-ring focus:outline-none";
  const err = (k: string) =>
    errors[k] && <span className="mt-1 block text-xs text-destructive">{errors[k]}</span>;

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-4 border bg-card p-6 md:grid-cols-2 md:p-8"
      noValidate
    >
      {/* Honeypot: real users never see or fill this */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <label className="text-sm font-medium">
        Name *<input name="customer_name" className={field} />
        {err("customer_name")}
      </label>
      <label className="text-sm font-medium">
        Organisation
        <input name="organization_name" className={field} />
      </label>
      <label className="text-sm font-medium">
        Email *<input name="email" type="email" className={field} />
        {err("email")}
      </label>
      <label className="text-sm font-medium">
        Phone *<input name="phone" type="tel" className={field} />
        {err("phone")}
      </label>
      <label className="text-sm font-medium">
        Enquiry type
        <select
          name="enquiry_type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={field}
        >
          {ENQUIRY_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Customer type
        <select name="customer_type" className={field}>
          <option value="">Select</option>
          {[
            "Residential society",
            "Commercial",
            "Industrial",
            "Municipal / Government",
            "Institution",
            "Hospital",
            "Hotel",
            "Consultant / Contractor",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {products.length > 0 && (
        <label className="text-sm font-medium">
          Product
          <select name="product_slug" defaultValue={defaultProduct} className={field}>
            <option value="">Not sure yet</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="text-sm font-medium">
        Required capacity (KLD)
        <input name="required_capacity" type="number" min={0} className={field} />
        {err("required_capacity")}
      </label>
      <label className="text-sm font-medium">
        Project location
        <input name="project_location" className={field} />
      </label>
      {type === "Government tender" && (
        <>
          <label className="text-sm font-medium">
            Tender reference
            <input name="tender_reference" className={field} />
          </label>
          <label className="text-sm font-medium">
            Submission deadline
            <input name="submission_deadline" type="date" className={field} />
          </label>
        </>
      )}
      <label className="text-sm font-medium md:col-span-2">
        Project details
        <textarea name="project_description" rows={4} className={field} />
      </label>
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {busy ? "Sending…" : "Send enquiry"}
        </button>
        {failure && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {failure}
          </p>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          We use your details only to respond to this enquiry.
        </p>
      </div>
    </form>
  );
}
