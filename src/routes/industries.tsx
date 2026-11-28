import { CtaBand, PageHero, Section } from "@/components/site/SiteLayout";
import { Reveal } from "@/components/site/Motion";
import { official } from "@/content/official";
import { img } from "@/content/site";
import { useSeo } from "@/lib/seo";

function IndustriesPage() {
  useSeo({
    title: "Industries We Serve",
    description:
      "PESPL water and wastewater treatment for municipal corporations, hospitals, schools, residential societies, commercial and industrial sites.",
  });
  return (
    <>
      <PageHero
        eyebrow="Industries We Serve"
        title="Customized solutions at every scale"
        intro={official.industriesIntro}
        image={img.ground}
      />
      <Section>
        <div className="space-y-20">
          {official.industries.map((ind, i) => (
            <div
              key={ind.name}
              className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}
            >
              <Reveal dir={i % 2 ? "right" : "left"}>
                <div className="group overflow-hidden rounded-3xl shadow-xl">
                  <img
                    src={ind.image}
                    alt={ind.name}
                    className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
              </Reveal>
              <Reveal dir={i % 2 ? "left" : "right"} delay={150}>
                <p className="font-display text-6xl font-extrabold text-accent/30">0{i + 1}</p>
                <h2 className="mt-2 text-3xl font-bold md:text-4xl">{ind.name}</h2>
                <p className="mt-2 text-lg font-semibold text-primary">{ind.sub}</p>
                <span className="mt-5 block h-1 w-16 rounded-full bg-accent" />
              </Reveal>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export default IndustriesPage;
