import { z } from "zod";

export const ENQUIRY_TYPES = [
  "Product quotation",
  "General enquiry",
  "Site inspection",
  "Government tender",
  "Service / AMC request",
] as const;

const opt = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const enquirySchema = z.object({
  customer_name: z.string().trim().min(2, "Enter your name").max(100),
  organization_name: opt(150),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number"),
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
  website: z.string().max(0).optional().or(z.string()),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
