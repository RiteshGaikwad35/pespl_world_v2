import { PageHero, Section } from "@/components/site/SiteLayout";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { useProducts } from "@/lib/queries";
import { useSettings } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";

function ServiceEnquiryPage() {
  useSeo({
    title: "Service & AMC Enquiry",
    description: "Request operation, maintenance, AMC or upgradation service from PESPL.",
  });
  const products = useProducts().products.map((p) => ({ slug: p.slug, name: p.name }));
  const { company: c } = useSettings();
  const company = { ...c };
  return (
    <>
      <PageHero eyebrow="Service" title="Service and AMC enquiry" />
      <Section className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <EnquiryForm products={products} defaultType="Service / AMC request" />
        <div className="border bg-card p-6 text-sm text-muted-foreground">
          Prefer to call?{" "}
          <a
            href={`tel:+91${company.phones[0]}`}
            className="block text-lg font-semibold text-primary"
          >
            +91 {company.phones[0]}
          </a>
        </div>
      </Section>
    </>
  );
}

export default ServiceEnquiryPage;
