import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  MapPinned,
  Wrench,
  TrendingDown,
  Quote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CtaBand, Eyebrow, Section, useSettings } from "@/components/site/SiteLayout";
import { Bar, CountUp, LogoMarquee, Reveal } from "@/components/site/Motion";
import { img } from "@/content/site";
import { associationLogos, clientLogos, official, webImg } from "@/content/official";
import { useHomeData } from "@/lib/queries";
import { useSeo } from "@/lib/seo";

const whyIcons = [Award, MapPinned, Wrench, TrendingDown];

function Home() {
  useSeo({
    title: "BIODRUM® MBBR STP — Compact Sewage Treatment",
    description:
      "PESPL: world's most compact and advanced sewage treatment technology. ISO 9001:2015 certified water and wastewater solutions across India.",
  });
  const { social } = useSettings();
  const { categories, products } = useHomeData();
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <img
          src={img.rooftop}
          alt="BIODRUM STP installed on a building terrace"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/85 to-deep/30" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-24 md:py-32 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-deep-foreground/25 bg-deep-foreground/5 px-4 py-1.5 text-sm font-semibold text-accent backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> {official.heroTag}
            </p>
            <h1
              className="animate-rise mt-6 text-4xl font-extrabold leading-[1.05] md:text-6xl"
              style={{ animationDelay: "120ms" }}
            >
              World's Most <span className="text-shimmer">Compact and Advanced</span> Technology for
              the Sewage Treatment System
            </h1>
            <div
              className="animate-rise mt-9 flex flex-wrap gap-3"
              style={{ animationDelay: "260ms" }}
            >
              <Link
                to="/request-quotation"
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground shadow-lg shadow-accent/30 transition hover:-translate-y-0.5"
              >
                Get a Free Consultation{" "}
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>
              <Link
                to="/products/biodrum-mbbr-stp"
                className="rounded-full border border-deep-foreground/40 px-7 py-3.5 font-semibold transition hover:bg-deep-foreground/10"
              >
                Explore Biodrum®
              </Link>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute inset-6 rounded-3xl bg-accent/30 blur-2xl" />
            <img
              src={webImg.bioDrumPhoto}
              alt="BIODRUM® STP modules on site"
              fetchPriority="high"
              className="relative animate-float rounded-3xl border border-deep-foreground/20 object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* INTRO */}
      <Section>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal dir="left">
            <div className="relative">
              <img
                src={img.stacked}
                alt="Stacked BIODRUM modules"
                loading="lazy"
                className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl"
              />
              <div className="absolute -bottom-6 -right-4 rounded-2xl bg-primary p-6 text-primary-foreground shadow-xl md:-right-8">
                <p className="font-display text-4xl font-extrabold">
                  <CountUp to={10} suffix="+" />
                </p>
                <p className="text-sm opacity-85">Years of track record</p>
              </div>
            </div>
          </Reveal>
          <Reveal dir="right">
            <Eyebrow>About PESPL</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">{official.introTitle}</h2>
            {official.intro.map((p) => (
              <p key={p.slice(0, 20)} className="mt-4 text-muted-foreground">
                {p}
              </p>
            ))}
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-primary"
            >
              More about us <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </Section>

      {/* WHY US */}
      <section className="bg-secondary">
        <Section>
          <Reveal className="text-center">
            <Eyebrow>Why Us</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">{official.tagline}</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {official.whyUs.map((w, i) => {
              const Icon = whyIcons[i] ?? Award;
              return (
                <Reveal key={w.t} delay={i * 120}>
                  <div className="group h-full rounded-2xl border bg-card p-7 transition duration-300 hover:-translate-y-2 hover:border-accent hover:shadow-xl">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent transition group-hover:scale-110 group-hover:bg-accent group-hover:text-accent-foreground">
                      <Icon />
                    </span>
                    <p className="mt-5 text-lg font-bold">{w.t}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{w.d}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Section>
      </section>

      {/* ADVANTAGES */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-sky/20 blur-3xl" />
        <Section className="relative">
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.2fr]">
            <Reveal dir="left">
              <Eyebrow>BIODRUM® Advantages</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold md:text-5xl">
                Smarter treatment. Smaller footprint.
              </h2>
              <img
                src={img.render}
                alt="BIODRUM STP render"
                loading="lazy"
                className="mt-8 w-full rounded-2xl object-cover shadow-2xl"
              />
              <Link
                to="/products/biodrum-mbbr-stp"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-accent"
              >
                Know More <ArrowRight size={18} />
              </Link>
            </Reveal>
            <div className="space-y-5">
              {official.advantages.map((a, i) => (
                <Reveal key={a.label} delay={i * 100} dir="right">
                  <div className="rounded-2xl border border-deep-foreground/15 bg-deep-foreground/5 p-5 backdrop-blur transition hover:bg-deep-foreground/10">
                    <div className="mb-3 flex items-end justify-between gap-4">
                      <p className="font-semibold">{a.label}</p>
                      <p className="font-display text-3xl font-extrabold text-accent">
                        <CountUp to={a.value} suffix="%" />
                      </p>
                    </div>
                    <Bar value={a.value} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      </section>

      {/* TECH COMPARISON */}
      <Section>
        <Reveal className="text-center">
          <Eyebrow>Tech Comparison</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            BIODRUM® MBBR vs Conventional MBBR
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Fewer stages, fewer tanks and no settling or sludge handling — the BIODRUM® process
            simplifies the entire treatment train.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {[
            {
              t: "BIODRUM® MBBR",
              src: webImg.bioDrumDiagram,
              pts: [
                "3 stages: EQT → FFT → TWT",
                "Compact modular tanks",
                "No secondary settling tank",
              ],
              hi: true,
            },
            {
              t: "Conventional MBBR",
              src: webImg.conventionalDiagram,
              pts: [
                "6 stages incl. aeration & settling",
                "Large civil tank footprint",
                "Sludge handling required",
              ],
              hi: false,
            },
          ].map((c, i) => (
            <Reveal key={c.t} delay={i * 150} dir={i ? "right" : "left"}>
              <div
                className={`h-full overflow-hidden rounded-3xl border bg-card shadow-sm transition hover:shadow-xl ${c.hi ? "ring-2 ring-accent" : ""}`}
              >
                <div
                  className={`flex items-center justify-between px-6 py-4 ${c.hi ? "bg-accent text-accent-foreground" : "bg-muted"}`}
                >
                  <p className="font-display text-xl font-bold">{c.t}</p>
                  {c.hi && (
                    <span className="rounded-full bg-accent-foreground/15 px-3 py-1 text-xs font-semibold">
                      Recommended
                    </span>
                  )}
                </div>
                <img
                  src={c.src}
                  alt={`${c.t} process diagram`}
                  className="w-full bg-card p-4"
                  loading="lazy"
                />
                <ul className="space-y-2 px-6 pb-6">
                  {c.pts.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm">
                      <CheckCircle2
                        size={16}
                        className={c.hi ? "text-accent" : "text-muted-foreground"}
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* INDUSTRIES */}
      <section className="bg-secondary">
        <Section>
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <Reveal>
              <Eyebrow>Industries We Serve</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Customized solutions at every scale
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="text-muted-foreground">{official.industriesIntro}</p>
            </Reveal>
          </div>
          <IndustryGrid />
        </Section>
      </section>

      {/* PRODUCT RANGE */}
      <Section>
        <Reveal>
          <Eyebrow>Our Product</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            {categories.map((c) => c.code).join(" · ")}
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 120}>
              <Link
                to={`/products?category=${encodeURIComponent(c.code)}`}
                className="group block h-full rounded-2xl border bg-card p-8 transition hover:-translate-y-2 hover:border-primary hover:shadow-xl"
              >
                <p className="font-display text-5xl font-extrabold text-primary">{c.code}</p>
                <p className="mt-2 font-semibold">{c.name}</p>
                <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
                  {products
                    .filter((p) => p.category_id === c.id)
                    .map((p) => (
                      <li key={p.id}>{p.name}</li>
                    ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary transition-all group-hover:gap-2">
                  Browse <ArrowRight size={16} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* PROCESS */}
      <section className="bg-deep text-deep-foreground">
        <Section>
          <Reveal className="text-center">
            <Eyebrow>Our Working Process In 3 Clear Steps</Eyebrow>
            <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-bold md:text-4xl">
              {official.processIntro}
            </h2>
          </Reveal>
          <Steps />
        </Section>
      </section>

      {/* VIDEO */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.4fr]">
          <Reveal dir="left">
            <Eyebrow>See it working</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">BIODRUM® product video</h2>
            <p className="mt-4 text-muted-foreground">
              Watch how the compact, plug-and-play BIODRUM® system treats sewage on site.
            </p>
            <a
              href={`https://youtu.be/${social.youtube_id}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-primary"
            >
              Watch on YouTube <ArrowRight size={18} />
            </a>
          </Reveal>
          <Reveal dir="right">
            <div className="aspect-video w-full overflow-hidden rounded-3xl bg-muted shadow-2xl">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${social.youtube_id}`}
                title="BIODRUM MBBR STP video"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* SUCCESS STORIES */}
      <section className="bg-secondary">
        <Section>
          <Testimonials />
        </Section>
      </section>

      {/* TRUSTED BY */}
      <Section>
        <Reveal className="text-center">
          <Eyebrow>Trusted By</Eyebrow>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold md:text-4xl">
            {official.trustedBy}
          </h2>
        </Reveal>
        <div className="mt-12">
          <LogoMarquee items={clientLogos} direction="left" />
        </div>
      </Section>

      {/* BUSINESS ASSOCIATION */}
      <section className="bg-secondary">
        <Section>
          <Reveal className="text-center">
            <Eyebrow>Our Business Association</Eyebrow>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              {official.association}
            </p>
          </Reveal>
          <div className="mt-12">
            <LogoMarquee items={associationLogos} direction="right" />
          </div>
        </Section>
      </section>

      <CtaBand />
    </>
  );
}

function IndustryGrid() {
  return (
    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {official.industries.map((ind, i) => (
        <Reveal key={ind.name} delay={i * 110} dir="zoom">
          <div className="group relative aspect-[3/4] overflow-hidden rounded-2xl shadow-lg">
            <img
              src={ind.image}
              alt={ind.name}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/40 to-transparent transition group-hover:via-deep/60" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-deep-foreground transition duration-500 group-hover:-translate-y-2">
              <span className="mb-3 block h-1 w-10 rounded-full bg-accent transition-all duration-500 group-hover:w-20" />
              <p className="font-display text-xl font-bold">{ind.name}</p>
              <p className="text-sm opacity-80">{ind.sub}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function Steps() {
  const [active, setActive] = useState(0);
  const s = official.steps[active] ?? official.steps[0]!;
  return (
    <div className="mt-12">
      <div className="flex flex-wrap justify-center gap-3">
        {official.steps.map((st, i) => (
          <button
            key={st.short}
            onClick={() => setActive(i)}
            className={`rounded-full px-6 py-3 text-sm font-semibold transition ${i === active ? "bg-accent text-accent-foreground shadow-lg shadow-accent/30" : "border border-deep-foreground/25 hover:bg-deep-foreground/10"}`}
          >
            Step {i + 1} · {st.short}
          </button>
        ))}
      </div>
      <div key={active} className="mt-10 grid animate-rise items-center gap-10 lg:grid-cols-2">
        <img
          src={s.image}
          alt={s.title}
          loading="lazy"
          className="w-full rounded-3xl object-cover shadow-2xl"
        />
        <div>
          <p className="font-display text-6xl font-extrabold text-accent/40">0{active + 1}</p>
          <h3 className="mt-2 text-2xl font-bold md:text-3xl">{s.title}</h3>
          {s.body.map((p) => (
            <p key={p.slice(0, 20)} className="mt-4 opacity-80">
              {p}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Testimonials() {
  const list = official.testimonials;
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length]);
  const t = list[i] ?? list[0]!;
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.5fr]">
      <Reveal dir="left">
        <div className="relative mx-auto max-w-sm">
          <div className="absolute inset-8 rounded-full bg-accent/25 blur-3xl" />
          <img
            src={webImg.testimonial}
            alt="PESPL customer"
            className="relative mx-auto max-h-[460px] object-contain"
            loading="lazy"
          />
        </div>
      </Reveal>
      <Reveal dir="right">
        <Eyebrow>Our Success Stories</Eyebrow>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">What our clients say</h2>
        <div key={i} className="mt-8 animate-rise rounded-3xl border bg-card p-8 shadow-xl">
          <Quote className="text-accent" size={36} />
          <p className="mt-4 text-lg leading-relaxed">{t.q}</p>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {t.n[0]}
            </span>
            <div>
              <p className="font-bold">{t.n}</p>
              <p className="text-sm text-muted-foreground">{t.r}</p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-4">
          <button
            aria-label="Previous"
            onClick={() => setI((i - 1 + list.length) % list.length)}
            className="rounded-full border p-2 transition hover:bg-card"
          >
            <ChevronLeft />
          </button>
          <div className="flex gap-2">
            {list.map((_, k) => (
              <button
                key={k}
                aria-label={`Story ${k + 1}`}
                onClick={() => setI(k)}
                className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-accent" : "w-2 bg-border"}`}
              />
            ))}
          </div>
          <button
            aria-label="Next"
            onClick={() => setI((i + 1) % list.length)}
            className="rounded-full border p-2 transition hover:bg-card"
          >
            <ChevronRight />
          </button>
        </div>
      </Reveal>
    </div>
  );
}

export default Home;
