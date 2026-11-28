import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/enquiry-schema";

const valid = {
  customer_name: "Asha Patil",
  email: "asha@example.com",
  phone: "+91 98765 43210",
  enquiry_type: "Product quotation",
};

describe("enquiry schema", () => {
  it("accepts a minimal valid enquiry", () => {
    expect(enquirySchema.safeParse(valid).success).toBe(true);
  });
  it("rejects a bad email and phone", () => {
    const r = enquirySchema.safeParse({ ...valid, email: "nope", phone: "abc" });
    expect(r.success).toBe(false);
  });
  it("treats an empty capacity as missing", () => {
    const r = enquirySchema.safeParse({ ...valid, required_capacity: "" });
    expect(r.success && r.data.required_capacity).toBeUndefined();
  });
});
