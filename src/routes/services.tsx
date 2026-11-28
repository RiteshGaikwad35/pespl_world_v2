import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/site/SiteLayout";
import { Reveal } from "@/components/site/Motion";
import { img, services } from "@/content/site";
import { official } from "@/content/official";
import { useSeo } from "@/lib/seo";

const pics = [
  img.render,
  img.openSite,
  img.stacked,
  img.filters,
  img.siteInstall,
  img.rooftop,
  img.basement,
  img.tower,
];

function ServicesPage() {
  useSeo({
    title: "Services — Design, Installation, O&M",
    description:
      "PESPL services: engineering and design, turnkey projects, manufacturing, installation, commissioning, O&M, AMC and STP upgradation.",
  });
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="From design to long-term operation"
        intro="One-stop expert services: Design | Equipment | Chemicals | Service."
        image={img.siteInstall}
      />
      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s} delay={(i % 4) * 110}>
              <div className="group relative h-72 overflow-hidden rounded-2xl shadow-lg">
                <img
                  src={pics[i % pics.length] ?? img.render}
                  alt={s}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/50 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-deep-foreground transition duration-500 group-hover:-translate-y-2">
                  <span className="text-sm font-bold text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-1 text-xl font-bold">{s}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <section className="bg-secondary">
        <Section>
          <Reveal className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
              Our Working Process
            </p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">3 clear steps</h2>
          </Reveal>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {official.steps.map((st, i) => (
              <Reveal key={st.short} delay={i * 150}>
                <div className="h-full overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-2 hover:shadow-xl">
                  <img
                    src={st.image}
                    alt={st.title}
                    className="aspect-[16/10] w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-6">
                    <p className="text-sm font-bold text-accent">
                      Step {i + 1} · {st.short}
                    </p>
                    <h3 className="mt-2 text-xl font-bold">{st.title}</h3>
                    <p className="mt-3 text-sm text-muted-foreground">{st.body[0]}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/service-enquiry"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:-translate-y-0.5"
            >
              Request a service / AMC <ArrowRight size={18} />
            </Link>
          </div>
        </Section>
      </section>
      <CtaBand />
    </>
  );
}

export default ServicesPage;
