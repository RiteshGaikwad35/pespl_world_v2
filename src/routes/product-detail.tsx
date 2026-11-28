import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, FileText, ShieldCheck, X } from "lucide-react";
import { CtaBand, Eyebrow, PageHero, Section, useSettings } from "@/components/site/SiteLayout";
import { ProcessFlow } from "@/components/site/ProcessFlow";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { useProduct, useProducts } from "@/lib/queries";
import { track } from "@/lib/analytics";
import { estimateKld, modelName, nearestModule } from "@/lib/capacity";
import { useSeo } from "@/lib/seo";
import {
  biodrumBenefits,
  biodrumCapacityRange,
  biodrumInstallation,
  biodrumMaxKld,
  biodrumSecondaryTreatment,
  biodrumVariants,
} from "@/content/site";
import { dedupeImages, webImage } from "@/lib/assets";

type Variant = {
  id: string;
  capacity_kld: number;
  dimension_width: number | null;
  dimension_length: number | null;
  dimension_height: number | null;
  dimension_unit: string;
  model_name: string | null;
  is_standard: boolean;
  availability_status: string;
  notes: string | null;
};

function Gallery({
  media,
}: {
  media: { id: string; url: string; alt: string; caption: string | null }[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  if (!media.length) return null;
  return (
    <>
      <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4">
        {media.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setOpen(i)}
            className={`group relative overflow-hidden bg-muted ${i === 0 ? "col-span-2 row-span-2" : ""}`}
          >
            <img
              src={m.url}
              alt={m.alt}
              loading={i > 3 ? "lazy" : undefined}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {m.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/80 to-transparent p-3 text-left text-xs font-medium text-deep-foreground opacity-0 transition-opacity group-hover:opacity-100">
                {m.caption}
              </span>
            )}
          </button>
        ))}
      </div>
      {open !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep/95 p-4"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal
        >
          <button className="absolute right-4 top-4 text-deep-foreground" aria-label="Close">
            <X size={28} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open - 1 + media.length) % media.length);
            }}
            className="absolute left-4 text-deep-foreground"
            aria-label="Previous"
          >
            <ChevronLeft size={36} />
          </button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full max-w-5xl">
            <img
              src={media[open]?.url}
              alt={media[open]?.alt}
              className="max-h-[80vh] w-auto object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-deep-foreground">
              {media[open]?.caption}
            </figcaption>
          </figure>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open + 1) % media.length);
            }}
            className="absolute right-4 text-deep-foreground"
            aria-label="Next"
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </>
  );
}

function Estimator({ variants }: { variants: Variant[] }) {
  const [users, setUsers] = useState(200);
  const [lpcd, setLpcd] = useState(135);
  const [factor, setFactor] = useState(0.9);
  const kld = estimateKld(users, lpcd, factor);
  const next = nearestModule(
    kld,
    variants.filter((v) => v.is_standard).map((v) => v.capacity_kld),
  );
  const f = "mt-1 w-full border border-input bg-background px-3 py-2";
  return (
    <div className="border bg-card p-6 md:p-8">
      <h3 className="text-2xl font-bold">STP capacity estimator</h3>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">
          Number of users
          <input
            type="number"
            min={0}
            value={users}
            onChange={(e) => setUsers(Math.max(0, +e.target.value))}
            className={f}
          />
        </label>
        <label className="text-sm font-medium">
          Litres / person / day
          <input
            type="number"
            min={0}
            value={lpcd}
            onChange={(e) => setLpcd(Math.max(0, +e.target.value))}
            className={f}
          />
        </label>
        <label className="text-sm font-medium">
          Design factor
          <input
            type="number"
            step={0.1}
            min={0.1}
            value={factor}
            onChange={(e) => setFactor(Math.max(0, +e.target.value))}
            className={f}
          />
        </label>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Users × litres per person per day × design factor ÷ 1000
      </p>
      <p className="mt-1 font-display text-4xl font-extrabold text-primary">{kld.toFixed(1)} KLD</p>
      <p className="mt-1 text-sm">
        {next ? (
          <>
            Nearest standard module: <strong>{next} KLD</strong>
          </>
        ) : kld > biodrumMaxKld ? (
          "Above 10,000 KLD — please contact PESPL for a custom design."
        ) : (
          "Above the standard modules — custom-engineered configuration."
        )}
      </p>
      {next && (
        <p className="mt-1 text-sm">
          Model name: <strong>{modelName(next)}</strong>
        </p>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Indicative only. Actual capacity depends on site survey, inlet characteristics and
        applicable pollution control norms.
      </p>
    </div>
  );
}

const dims = (v: Variant) =>
  v.dimension_width && v.dimension_length && v.dimension_height
    ? `${v.dimension_width} × ${v.dimension_length} × ${v.dimension_height}`
    : "Engineered per project";

function ProductNotFound() {
  useSeo({
    title: "Product unavailable",
    description: "This product could not be found.",
    noindex: true,
  });
  return (
    <Section>
      <h1 className="text-3xl font-bold">Product not found</h1>
      <Link to="/products" className="mt-4 inline-block text-primary">
        Back to products
      </Link>
    </Section>
  );
}

function ProductPage() {
  const { slug = "" } = useParams();
  const d = useProduct(slug);
  if (!d) return <ProductNotFound />;
  return <ProductView slug={slug} d={d} />;
}

function ProductView({ slug, d }: { slug: string; d: NonNullable<ReturnType<typeof useProduct>> }) {
  const all = useProducts().products;
  const { social } = useSettings();
  const { product: p, variants, media, claims, resources, credentials, projects } = d;
  useSeo({
    title: p.seo_title || p.name,
    description: p.seo_description || p.short_description || "",
  });
  const isBiodrum = slug === "biodrum-mbbr-stp";
  const standard = variants.filter((v) => v.is_standard);
  const custom = variants.filter((v) => !v.is_standard);
  const unit = standard[0]?.dimension_unit ?? "ft";
  const cat = (p as { categories?: { code: string } | null }).categories?.code;
  const estimatorVariants: Variant[] = isBiodrum
    ? biodrumVariants.map((module) => {
        const [width, length, height] = module.dims.split(" × ").map(Number);
        return {
          id: String(module.kld),
          capacity_kld: module.kld,
          dimension_width: width ?? null,
          dimension_length: length ?? null,
          dimension_height: height ?? null,
          dimension_unit: "ft",
          model_name: null,
          is_standard: true,
          availability_status: "available",
          notes: null,
        };
      })
    : variants;

  return (
    <>
      <PageHero
        eyebrow={`${cat ?? ""} · ${isBiodrum ? "Flagship product" : (p.technology_label ?? "")}`}
        title={p.name}
        {...(p.short_description ? { intro: p.short_description } : {})}
        {...((media[0]?.url ?? p.main_image) ? { image: (media[0]?.url ?? p.main_image)! } : {})}
      />

      <nav className="sticky top-[72px] z-30 hidden border-b bg-background/95 backdrop-blur md:block">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 py-3 text-sm font-medium">
          {[
            ["overview", "Overview"],
            ["gallery", "Gallery"],
            ["capacities", "Capacities"],
            ["process", "Process"],
            ...(isBiodrum
              ? [
                  ["comparison", "Comparison"],
                  ["video", "Video"],
                ]
              : []),
            ["documents", "Documents"],
            ["quote", "Request quotation"],
          ].map(([id, l]) => (
            <a
              key={id}
              href={`#${id}`}
              className="whitespace-nowrap text-muted-foreground hover:text-primary"
            >
              {l}
            </a>
          ))}
        </div>
      </nav>

      <Section className="scroll-mt-32">
        <div id="overview" className="grid scroll-mt-32 gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Eyebrow>Overview</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              {isBiodrum ? "BIODRUM Advanced Sewage Treatment Technology" : p.name}
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              {isBiodrum
                ? "As one of the leading Waste water treatment plant manufacturers, PESPL offers advanced and top- notch sewage treatment plants. Our patented BIODRUM — advanced MBBR sewage treatment system is suitable to treat sewage from Municipalities, Residential communities, Commercial complexes, Industrial facilities, Schools, Hospitals etc."
                : p.description}
            </p>
            {isBiodrum && (
              <p className="mt-4 text-muted-foreground">
                At Phadatre Enviro Solutions Pvt. Ltd. (PESPL), we offer a comprehensive range of
                water and wastewater treatment systems designed to meet the unique needs of
                residential, commercial, and industrial clients. Our solutions combine proven
                efficiency and ease of use to deliver long-term performance with minimal
                maintenance.
              </p>
            )}
            {claims.length > 0 && (
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {claims.map((c) => (
                  <li key={c.id} className="border-l-2 border-accent bg-secondary p-4">
                    <p className="font-semibold">{c.claim_text}</p>
                    {(c.comparison_basis || c.conditions) && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[c.comparison_basis, c.conditions].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <dl className="grid content-start gap-px self-start border bg-border text-sm">
            {[
              ["Category", cat],
              ["Technology", p.technology_label],
              [
                "Capacity range",
                isBiodrum
                  ? biodrumCapacityRange
                  : p.minimum_capacity
                    ? `${p.minimum_capacity}–${p.maximum_capacity} ${p.capacity_unit} (standard)`
                    : null,
              ],
              ["Installation", isBiodrum ? biodrumInstallation : p.installation_type],
              ["Construction", p.construction_material],
              ["Applications", p.application],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] bg-card p-4">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="text-muted-foreground">{v}</dd>
                </div>
              ))}
          </dl>
        </div>
      </Section>

      {isBiodrum && (
        <section className="bg-secondary">
          <Section>
            <Eyebrow>BIODRUM® Sewage Treatment Systems</Eyebrow>
            <h2 className="mt-3 max-w-3xl text-3xl font-bold md:text-4xl">
              The world’s most compact and cost-efficient STP solution
            </h2>
            <p className="mt-4 text-muted-foreground">
              Perfect for housing complexes, commercial buildings, hospitals, institutions, and
              more.
            </p>
            <ul className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {biodrumBenefits.map((benefit) => (
                <li key={benefit} className="border-l-2 border-accent pl-4 font-semibold">
                  {benefit}
                </li>
              ))}
            </ul>
          </Section>
        </section>
      )}

      {media.length > 0 && (
        <section id="gallery" className="scroll-mt-32 bg-secondary">
          <Section>
            <Eyebrow>Product gallery</Eyebrow>
            <h2 className="mb-8 mt-3 text-3xl font-bold">Installations and components</h2>
            <Gallery media={dedupeImages(media, (m) => m.url)} />
          </Section>
        </section>
      )}

      {(variants.length > 0 || isBiodrum) && (
        <Section>
          <div id="capacities" className="scroll-mt-32">
            <Eyebrow>Standard modules</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Capacities and dimensions</h2>
            <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
              <div className="overflow-x-auto border bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-primary text-primary-foreground">
                    <tr>
                      <th className="p-4">Model</th>
                      <th className="p-4">Capacity</th>
                      <th className="p-4">Module size (W × L × H, {unit})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isBiodrum
                      ? biodrumVariants.map((module) => (
                          <tr key={module.kld} className="border-t hover:bg-secondary">
                            <td className="p-4 font-semibold">{modelName(module.kld)}</td>
                            <td className="p-4 font-semibold">{module.kld} KLD</td>
                            <td className="p-4 font-mono">{module.dims}</td>
                          </tr>
                        ))
                      : standard.map((v) => (
                          <tr key={v.id} className="border-t hover:bg-secondary">
                            <td className="p-4 text-muted-foreground">{v.model_name}</td>
                            <td className="p-4 font-semibold">{v.capacity_kld} KLD</td>
                            <td className="p-4 font-mono">{dims(v)}</td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              <Estimator variants={estimatorVariants} />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Module capacity and size can be customised to client requirements and available space.
            </p>
            {custom.length > 0 && (
              <div className="mt-8 border-l-2 border-accent pl-5">
                <p className="font-semibold">Custom-engineered configurations</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {custom.map((v) => v.model_name || `${v.capacity_kld} KLD`).join(" · ")} —
                  designed per project.
                </p>
              </div>
            )}
          </div>
        </Section>
      )}

      <section id="process" className="scroll-mt-32 bg-deep text-deep-foreground">
        <Section>
          <Eyebrow>Treatment process</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            {isBiodrum ? "Sewage Treatment Process" : "From raw sewage to treated water"}
          </h2>
          {isBiodrum ? (
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <article className="border-t border-deep-foreground/30 pt-5">
                <h3 className="text-xl font-bold">
                  Preliminary Treatment (Screening, Grit, Oil &amp; Grease Removal)
                </h3>
                <p className="mt-3 text-sm leading-7 text-deep-foreground/80">
                  Screens, grit chambers, and an oil and grease trap remove large materials such as
                  plastic bags, sticks, rags, stones, sand, and gravel. Removing debris at the
                  beginning helps protect equipment and prevent blocked pipes.
                </p>
              </article>
              <article className="border-t border-deep-foreground/30 pt-5">
                <h3 className="text-xl font-bold">
                  Primary Treatment (Sedimentation: for river nalas and municipal drains)
                </h3>
                <p className="mt-3 text-sm leading-7 text-deep-foreground/80">
                  Wastewater slows in a settling tank so heavier particles settle as primary sludge;
                  lighter grease and oils float to the surface and are skimmed off. The remaining
                  partially clarified water proceeds to further treatment. Primary treatment
                  removes around 50–60% of suspended solids.
                </p>
              </article>
              <article className="border-t border-deep-foreground/30 pt-5">
                <h3 className="text-xl font-bold">Secondary Treatment (Biological Treatment)</h3>
                <p className="mt-3 text-sm leading-7 text-deep-foreground/80">
                  {biodrumSecondaryTreatment}
                </p>
              </article>
              <article className="border-t border-deep-foreground/30 pt-5">
                <h3 className="text-xl font-bold">
                  Tertiary Treatment (Advanced Filtration and Disinfection)
                </h3>
                <p className="mt-3 text-sm leading-7 text-deep-foreground/80">
                  When high-quality treated water is needed, optional tertiary treatment uses sand,
                  charcoal, or membrane filtration, followed by disinfection such as chlorination,
                  UV radiation, or ozonation. It prepares water for non-drinking reuse or safe
                  discharge.
                </p>
              </article>
            </div>
          ) : (
            <ProcessFlow dark />
          )}
        </Section>
      </section>

      {isBiodrum && (
        <>
          <Section>
            <Eyebrow>Applications</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Our systems are perfectly suited for</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { name: "Industrial Facilities", image: "industrial-facilities1.jpg" },
                { name: "Community Institutions", image: "hospitals.jpg" },
                { name: "Municipal Corporations", image: "municipal-corporations1.jpg" },
                { name: "Residential Communities", image: "residential-communitie01.jpg" },
                { name: "Commercial Establishments", image: "commercial-establishments1.jpg" },
              ].map((application) => (
                <article key={application.name}>
                  <img
                    src={webImage(application.image)}
                    alt={application.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <h3 className="mt-3 font-bold">{application.name}</h3>
                </article>
              ))}
            </div>
          </Section>
          <section className="bg-secondary">
            <Section>
              <Eyebrow>Committed to Sustainability</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Engineered to</h2>
              <ul className="mt-7 grid gap-4 sm:grid-cols-2">
                {[
                  "Reduce water pollution & protect the environment",
                  "Eliminate colloidal silica from the water, which can cause irreversible damage to RO systems",
                  "Lower energy consumption and carbon footprint",
                  "Meet and exceed EHS & pollution control norms",
                ].map((item) => (
                  <li key={item} className="border-l-2 border-accent pl-4 font-semibold">
                    {item}
                  </li>
                ))}
              </ul>
            </Section>
          </section>
        </>
      )}

      {isBiodrum && (
        <Section>
          <div id="comparison" className="scroll-mt-32">
            <Eyebrow>Process comparison</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Conventional MBBR vs BIODRUM MBBR
            </h2>
            <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
              <figure>
                <img
                  src={webImage("convtional01.png")}
                  alt="Conventional sewage treatment process comparison"
                  loading="lazy"
                  className="w-full"
                />
                <figcaption className="mt-3 font-semibold">Conventional MBBR</figcaption>
              </figure>
              <figure>
                <img
                  src={webImage("bio-drum001.png")}
                  alt="BIODRUM sewage treatment process comparison"
                  loading="lazy"
                  className="w-full"
                />
                <figcaption className="mt-3 font-semibold">BIODRUM MBBR</figcaption>
              </figure>
            </div>
          </div>
        </Section>
      )}

      {isBiodrum && (
        <section id="video" className="scroll-mt-32 bg-secondary">
          <Section className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="aspect-video bg-muted">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${social.youtube_id}`}
                title="BIODRUM demonstration video"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <div>
              <Eyebrow>Demonstration</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold">See BIODRUM in operation</h2>
              <a
                href={`https://youtu.be/${social.youtube_id}`}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-block font-semibold text-primary"
              >
                Watch on YouTube →
              </a>
            </div>
          </Section>
        </section>
      )}

      <Section>
        <div id="documents" className="grid scroll-mt-32 gap-10 lg:grid-cols-3">
          <div>
            <Eyebrow>Technical documents</Eyebrow>
            {resources.length ? (
              <ul className="mt-5 space-y-3">
                {resources.map((r) => (
                  <li key={r.id}>
                    <a
                      href={r.file_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track("file_download", { file: r.title })}
                      className="flex items-start gap-3 border bg-card p-4 hover:border-primary"
                    >
                      <Download size={18} className="mt-0.5 text-accent" />
                      <span>
                        <span className="block font-semibold">{r.title}</span>
                        <span className="text-xs text-muted-foreground">{r.description}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Brochures and datasheets are available on request.
              </p>
            )}
          </div>
          <div>
            <Eyebrow>Test reports & references</Eyebrow>
            {projects.length ? (
              <ul className="mt-5 space-y-3">
                {projects.slice(0, 4).map((pr) => (
                  <li key={pr.slug} className="flex gap-3 border bg-card p-4">
                    <FileText size={18} className="mt-0.5 shrink-0 text-accent" />
                    <span>
                      <span className="block font-semibold">{pr.title}</span>
                      <span className="text-xs text-muted-foreground">{pr.summary}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Project references and lab reports are shared during consultation.
              </p>
            )}
          </div>
          <div>
            <Eyebrow>Certificates</Eyebrow>
            {credentials.length ? (
              <ul className="mt-5 space-y-3">
                {credentials.map((c) => (
                  <li key={c.id} className="flex gap-3 border bg-card p-4">
                    <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" />
                    <span>
                      <span className="block font-semibold">{c.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {[
                          c.issuing_authority,
                          c.certificate_number,
                          c.expiry_date && `Valid to ${c.expiry_date}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Certificate details are available on request.
              </p>
            )}
          </div>
        </div>
      </Section>

      <section id="quote" className="scroll-mt-32 bg-secondary">
        <Section>
          <Eyebrow>Request quotation</Eyebrow>
          <h2 className="mb-8 mt-3 text-3xl font-bold md:text-4xl">Get a {p.name} proposal</h2>
          <EnquiryForm
            defaultProduct={p.slug}
            products={all.map((x) => ({ slug: x.slug, name: x.name }))}
          />
        </Section>
      </section>
      <CtaBand />
    </>
  );
}

export default ProductPage;
