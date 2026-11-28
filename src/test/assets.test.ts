import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fixAssets, resolveAsset } from "@/lib/assets";
import { img } from "@/content/site";
import { associationLogos, clientLogos, official, webImg } from "@/content/official";

describe("legacy Lovable asset URLs", () => {
  it("maps a known asset id to its file in /public", () => {
    const url =
      "/__l5e/assets-v1/491cdca6-d222-4f95-83bd-0069d5e272e9/biodrum-product-catalogue.pdf";
    expect(resolveAsset(url)).toBe("/docs/biodrum-product-catalogue.pdf");
  });

  it("falls back to the filename for unknown ids", () => {
    const url = "/__l5e/assets-v1/00000000-0000-0000-0000-000000000000/new-photo.jpg";
    expect(resolveAsset(url)).toBe("/images/new-photo.jpg");
  });

  it("leaves other URLs untouched", () => {
    expect(resolveAsset("https://cdn.example.com/a.jpg")).toBe("https://cdn.example.com/a.jpg");
  });

  it("repairs URLs nested in query results", () => {
    const out = fixAssets({
      main_image:
        "/__l5e/assets-v1/64bd1e1a-14f3-4d58-ae27-c3194958308c/biodrum-rooftop-install.jpg",
      n: 1,
      list: [null],
    });
    expect(out.main_image).toBe("/images/biodrum-rooftop-install.jpg");
    expect(out.n).toBe(1);
  });

  it("has local files for every image used by the website", () => {
    const paths = [
      ...Object.values(img),
      ...Object.values(webImg),
      ...clientLogos.map((item) => item.src),
      ...associationLogos.map((item) => item.src),
      ...official.industries.map((item) => item.image),
      ...official.steps.map((item) => item.image),
    ];
    const missing = paths.filter((url) => !existsSync(resolve(process.cwd(), "public", url.slice(1))));

    expect(missing).toEqual([]);
  });
});
