import { Download } from "lucide-react";
import { CtaBand, PageHero, Pending, Section } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";

function TechnologiesPage() {
  useSeo({
    title: "Treatment Technologies — MBBR, SBR, MBR",
    description:
      "Compare BIODRUM MBBR, conventional MBBR, SBR and MBR sewage treatment technologies.",
  });
  return (
    <>
      <PageHero eyebrow="Technologies" title="Treatment technologies explained" />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            [
              "BIODRUM MBBR",
              "Supplied by PESPL",
              "PESPL's compact modular MBBR system combining biological treatment and settling in factory-built modules.",
            ],
            [
              "Conventional MBBR",
              "General technology",
              "Moving bed biofilm reactor: biofilm grows on media carriers kept in suspension in aerated tanks, followed by settling and filtration.",
            ],
            [
              "SBR",
              "General technology — offering pending confirmation",
              "Sequencing batch reactor: fill, react, settle and decant happen in sequence within the same tank.",
            ],
            [
              "MBR",
              "General technology — offering pending confirmation",
              "Membrane bioreactor: biological treatment followed by membrane separation in place of a secondary clarifier.",
            ],
          ].map(([t, tag, d]) => (
            <div key={t} className="border bg-card p-7">
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${tag === "Supplied by PESPL" ? "text-accent" : "text-muted-foreground"}`}
              >
                {tag}
              </p>
              <h2 className="mt-2 text-2xl font-bold">{t}</h2>
              <p className="mt-3 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-16 text-3xl font-bold">Comparison</h2>
        <div className="mt-6 overflow-x-auto border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-primary text-primary-foreground">
              <tr>
                <th className="p-4"></th>
                <th className="p-4">MBBR</th>
                <th className="p-4">SBR</th>
                <th className="p-4">MBR</th>
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Principle",
                  "Attached biofilm on moving media",
                  "Activated sludge in timed batches",
                  "Activated sludge + membrane filtration",
                ],
                [
                  "Configuration",
                  "Continuous flow, media reactor + settler",
                  "Single tank, cyclic operation",
                  "Bioreactor with submerged/external membranes",
                ],
                ["Footprint", "Compact", "Compact (single tank)", "Very compact"],
                [
                  "Operation",
                  "Simple, robust to load changes",
                  "Requires cycle control/automation",
                  "Requires membrane cleaning and monitoring",
                ],
                [
                  "Suitability",
                  "Residential, commercial, municipal, upgrades",
                  "Variable flows, small–medium plants",
                  "High-quality reuse, space-constrained sites",
                ],
              ].map((r) => (
                <tr key={r[0]} className="border-t">
                  {r.map((c, i) => (
                    <td key={i} className={`p-4 ${i === 0 ? "font-semibold" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          General qualitative comparison; performance depends on each project's design.
        </p>
      </Section>
      <CtaBand />
    </>
  );
}

export default TechnologiesPage;
