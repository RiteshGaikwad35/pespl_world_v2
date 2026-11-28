import { Flag, Globe, ShieldCheck, Cog, Trophy } from "lucide-react";
import { PageHero, Section, Eyebrow } from "@/components/site/SiteLayout";
import { Reveal } from "@/components/site/Motion";
import { img, services, docs } from "@/content/site";
import { official } from "@/content/official";
import { useSeo } from "@/lib/seo";

const journeyIcons = [Flag, Globe, ShieldCheck, Cog, Trophy];

function AboutPage() {
  useSeo({
    title: "About PESPL",
    description:
      "About PESPL — Phadatare Enviro Solutions, a Pune-based water and wastewater treatment engineering and manufacturing company.",
  });
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Delivering Sustainable Solutions for over a decade"
        image={img.stacked}
      />
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">{official.introTitle}</h2>
            {official.intro.map((p) => (
              <p key={p.slice(0, 20)} className="mt-4 text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
          <img
            src={img.tower}
            alt="PESPL installation"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
          />
        </div>
      </Section>
      <section className="overflow-hidden bg-secondary">
        <Section>
          <div className="mb-12 max-w-2xl">
            <Eyebrow>PESPL</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Our Journey</h2>
          </div>
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute bottom-8 left-6 top-5 w-px bg-border md:left-1/2"
            />
            {official.journey.map((milestone, index) => {
              const Icon = journeyIcons[index] ?? Flag;
              return (
                <Reveal
                  key={milestone.year}
                  delay={index * 60}
                  dir={index % 2 ? "right" : "left"}
                  className="relative mb-10 grid gap-6 pl-16 last:mb-0 md:grid-cols-2 md:gap-20 md:pl-0"
                >
                  <span className="absolute left-0 top-1 flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-background text-primary md:left-1/2 md:-translate-x-1/2">
                    <Icon size={21} />
                  </span>
                  <div className={index % 2 ? "md:col-start-2" : "md:text-right"}>
                    <p className="text-lg font-bold text-primary">{milestone.year}</p>
                    <h3 className="mt-2 text-xl font-bold md:text-2xl">{milestone.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{milestone.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Section>
      </section>
      <section className="bg-secondary">
        <Section>
          <h2 className="text-3xl font-bold">What we do</h2>
          <div className="mt-8 grid gap-px bg-border md:grid-cols-4">
            {services.slice(0, 8).map((s) => (
              <div key={s} className="bg-card p-5 font-medium transition hover:bg-accent/10">
                {s}
              </div>
            ))}
          </div>
          <a
            href={docs.brochure}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block bg-primary px-5 py-3 font-semibold text-primary-foreground"
          >
            Download company profile (PDF)
          </a>
        </Section>
      </section>
    </>
  );
}

export default AboutPage;
