import { useState } from "react";
import { X } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/site/SiteLayout";
import { Reveal } from "@/components/site/Motion";
import { img } from "@/content/site";
import { webImg } from "@/content/official";
import { useSeo } from "@/lib/seo";
import { dedupeImages } from "@/lib/assets";

const photos = dedupeImages([
  img.rooftop,
  webImg.bioDrumPhoto,
  img.stacked,
  img.siteInstall,
  img.ground,
  img.openSite,
  img.filters,
  img.tower,
  img.basement,
  img.render,
], (src) => src);

function GalleryPage() {
  useSeo({
    title: "Gallery — BIODRUM® Installations",
    description:
      "Photo gallery of PESPL BIODRUM® MBBR sewage treatment plant installations across India.",
  });
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <PageHero eyebrow="Gallery" title="BIODRUM® on site" image={img.tower} />
      <Section>
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {photos.map((s, i) => (
            <Reveal key={s} delay={(i % 3) * 120} dir="zoom" className="mb-4 break-inside-avoid">
              <button
                onClick={() => setOpen(s)}
                className="group block w-full overflow-hidden rounded-2xl shadow-md"
              >
                <img
                  src={s}
                  alt={`BIODRUM installation ${i + 1}`}
                  className="w-full transition duration-700 group-hover:scale-110"
                  loading="lazy"
                />
              </button>
            </Reveal>
          ))}
        </div>
      </Section>
      {open && (
        <div
          className="fixed inset-0 z-50 flex animate-in fade-in items-center justify-center bg-deep/90 p-6"
          onClick={() => setOpen(null)}
        >
          <button aria-label="Close" className="absolute right-6 top-6 text-deep-foreground">
            <X size={32} />
          </button>
          <img
            src={open}
            alt=""
            className="max-h-full max-w-full animate-in zoom-in-90 rounded-xl"
          />
        </div>
      )}
      <CtaBand />
    </>
  );
}

export default GalleryPage;
