import { matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { routes } from "@/routes";

const leaf = (path: string) => matchRoutes(routes, path)?.at(-1)?.route.path;

describe("App routing", () => {
  it.each([
    ["/", "/"],
    ["/about", "/about"],
    ["/products", "/products"],
    ["/products/biodrum-mbbr-stp", "/products/:slug"],
    ["/request-quotation", "/request-quotation"],
    ["/terms-and-conditions", "/terms-and-conditions"],
  ])("matches %s", (url, expected) => {
    expect(leaf(url)).toBe(expected);
  });

  it("falls back to the 404 route for unknown paths", () => {
    expect(leaf("/definitely-not-a-page")).toBe("*");
  });
});
