import { PageHero, Section } from "@/components/site/SiteLayout";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { useProducts } from "@/lib/queries";
import { useSettings } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";
import { company as contactDetails } from "@/content/site";
import { MapPin, Mail, Phone, ArrowUpRight } from "lucide-react";

function ContactPage() {
  useSeo({
    title: "Contact PESPL",
    description:
      "Contact PESPL in Pune for STP, ETP and WTP enquiries — phone, email, WhatsApp and location.",
  });
  const products = useProducts().products.map((p) => ({ slug: p.slug, name: p.name }));
  const { company: c } = useSettings();
  const company = { ...c };
  return (
    <>
      <PageHero eyebrow="PESPL" title="Contact Us" />
      <Section className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <EnquiryForm products={products} defaultType="General enquiry" />
        <div className="space-y-5">
          <div className="border-l-2 border-accent pl-6 text-sm">
            <h2 className="text-2xl font-bold">Contact Us</h2>
            <p className="mt-5 flex gap-3 text-muted-foreground">
              <MapPin size={18} className="shrink-0 text-primary" />
              {company.address}
            </p>
            <div className="mt-5 space-y-3">
              {company.emails.map((e) => (
                <a
                  key={e}
                  href={`mailto:${e}`}
                  className="flex items-center gap-3 break-all text-primary"
                >
                  <Mail size={18} className="shrink-0" />
                  {e}
                </a>
              ))}
            </div>
            <div className="mt-5 space-y-3">
              {company.phones.map((p) => (
                <a key={p} href={`tel:+91${p}`} className="flex items-center gap-3 text-primary">
                  <Phone size={18} className="shrink-0" />
                  {p}
                </a>
              ))}
            </div>
            <a
              href={`https://wa.me/${company.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block bg-accent px-4 py-2 font-semibold text-accent-foreground"
            >
              WhatsApp us
            </a>
          </div>
          <div className="pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Find us in Pune</h3>
                <p className="text-sm text-muted-foreground">{contactDetails.mapName}</p>
              </div>
              <a
                href={contactDetails.mapLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-sm font-semibold text-primary"
              >
                Get directions <ArrowUpRight size={16} />
              </a>
            </div>
            <iframe
              title={`${contactDetails.mapName} location in Bopgaon, Pune`}
              className="h-80 w-full border"
              loading="lazy"
              allow="fullscreen"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(contactDetails.mapQuery)}&output=embed`}
            />
          </div>
        </div>
      </Section>
    </>
  );
}

export default ContactPage;
