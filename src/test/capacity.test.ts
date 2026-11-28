import { describe, expect, it } from "vitest";
import { estimateKld, nearestModule } from "@/lib/capacity";

describe("capacity estimator", () => {
  it("200 users at 135 L/day is 27 KLD", () => {
    expect(estimateKld(200, 135, 1)).toBe(27);
  });
  it("27 KLD maps to the 50 KLD standard module", () => {
    expect(nearestModule(27, [5, 10, 25, 50, 75, 100, 200, 500])).toBe(50);
  });
  it("above 500 KLD needs custom engineering", () => {
    expect(nearestModule(600, [5, 10, 25, 50, 75, 100, 200, 500])).toBeNull();
  });
});
