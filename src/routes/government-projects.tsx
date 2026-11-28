import { PageHero, Section } from "@/components/site/SiteLayout";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { useProducts } from "@/lib/queries";
import { useSettings } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";

function GovernmentProjectsPage() {
  useSeo({
    title: "Government & Municipal Projects",
    description:
      "PESPL for government, municipal and tender-based sewage and water treatment projects.",
  });
  const products = useProducts().products.map((p) => ({ slug: p.slug, name: p.name }));
  const { company: c } = useSettings();
  const company = { ...c };
  return (
    <>
      <PageHero eyebrow="Government" title="Government and municipal projects" />
      <Section className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <EnquiryForm products={products} defaultType="Government tender" />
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

export default GovernmentProjectsPage;
