import { describe, expect, it } from "vitest";
import { biodrumInstallation, biodrumCapacityRange, biodrumVariants, company } from "@/content/site";
import { dedupeImages, imageKey } from "@/lib/assets";
import { estimateKld, modelName, nearestModule } from "@/lib/capacity";

describe("BIODRUM product page updates", () => {
  it("shows the 5–10,000 KLD range and on-terrace installation", () => {
    expect(biodrumCapacityRange).toBe("5–10,000 KLD");
    expect(biodrumInstallation).toBe("Above ground, underground or on terrace");
  });

  it("names every standard module PESPLBIO-<KLD>", () => {
    expect(biodrumVariants.map((v) => modelName(v.kld))).toEqual([
      "PESPLBIO-1",
      "PESPLBIO-5",
      "PESPLBIO-10",
      "PESPLBIO-25",
      "PESPLBIO-50",
      "PESPLBIO-75",
      "PESPLBIO-100",
      "PESPLBIO-200",
      "PESPLBIO-500",
    ]);
  });

  it("default estimator inputs give 24.3 KLD and the 25 KLD module", () => {
    const kld = estimateKld(200, 135, 0.9);
    expect(kld.toFixed(1)).toBe("24.3");
    expect(nearestModule(kld, biodrumVariants.map((v) => v.kld))).toBe(25);
  });

  it("removes images that are the same file under different names", () => {
    const urls = [
      "/images/biodrum-rooftop-install.jpg",
      "/images/biodrum-ground-install.jpg",
      "/images/biodrum-open-site.jpg",
      "/images/biodrum-rooftop-install.jpg",
    ];
    const unique = dedupeImages(urls, (u) => u);
    expect(new Set(unique.map(imageKey)).size).toBe(unique.length);
    expect(unique).toContain("/images/biodrum-open-site.jpg");
    expect(unique.length).toBeLessThan(urls.length);
  });

  it("points the map at the Phadatre Enviro Solutions location", () => {
    expect(company.mapLink).toBe("https://maps.app.goo.gl/B2zNQo6z1APodvQg6");
    expect(company.mapQuery).toContain("Phadatre Enviro Solutions Pvt Ltd");
  });
});
