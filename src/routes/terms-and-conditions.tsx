import { Download } from "lucide-react";
import { CtaBand, PageHero, Pending, Section, useSettings } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";

function TermsAndConditionsPage() {
  useSeo({ title: "Terms and Conditions", description: "Terms of use for the PESPL website." });
  const { company: c } = useSettings();
  const company = { ...c, legalName: c.legal_name };
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms and conditions" />
      <Section className="max-w-3xl space-y-4 text-muted-foreground">
        <p>
          Content on this website is for general information. Technical figures, capacities and
          estimates are indicative; final specifications are confirmed in a project-specific
          proposal.
        </p>
        <p>Product names, photographs and documents are the property of {company.legalName}.</p>
      </Section>
    </>
  );
}

export default TermsAndConditionsPage;
