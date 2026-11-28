import { describe, expect, it, vi } from "vitest";
import { getHomeData } from "@/lib/public-data";

vi.mock("@/integrations/supabase/client", () => {
  const neverResolvingBuilder = () => {
    const builder: Record<string, unknown> = {
      select: () => builder,
      order: () => builder,
      limit: () => builder,
      then: () => new Promise(() => undefined),
    };
    return builder;
  };
  return { supabase: { from: () => neverResolvingBuilder() } };
});

describe("public data loading", () => {
  it("shows bundled homepage products when the data service does not respond", async () => {
    const started = Date.now();
    const result = await getHomeData();

    expect(Date.now() - started).toBeLessThan(1500);
    expect(result.categories.map((category) => category.code)).toEqual(["STP", "ETP", "WTP"]);
    expect(result.products.some((product) => product.slug === "biodrum-mbbr-stp")).toBe(true);
  });
});