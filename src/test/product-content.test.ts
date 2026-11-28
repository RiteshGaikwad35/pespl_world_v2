import { describe, expect, it } from "vitest";
import { biodrumBenefits, biodrumVariants } from "@/content/site";

describe("official BIODRUM product information", () => {
  it("includes the seven published product benefits", () => {
    expect(biodrumBenefits).toEqual([
      "Up to 60% area saving",
      "Up to 60% civil cost saving",
      "Up to 70% operational cost saving",
      "Up to 70% electricity bill saving",
      "No sludge generation",
      "User friendly and easy to handle — so no skilled operator required",
      "Up to 60% STP project time saving",
    ]);
  });

  it("shows every published standard module capacity and size", () => {
    expect(biodrumVariants).toEqual([
      { kld: 1, dims: "2 × 2 × 2" },
      { kld: 5, dims: "2 × 4 × 2" },
      { kld: 10, dims: "2 × 4 × 4" },
      { kld: 25, dims: "4 × 4 × 4" },
      { kld: 50, dims: "4 × 8 × 4" },
      { kld: 75, dims: "4 × 8 × 6" },
      { kld: 100, dims: "6 × 8 × 6" },
      { kld: 200, dims: "8 × 8 × 8" },
      { kld: 500, dims: "8 × 14 × 12" },
    ]);
  });
});