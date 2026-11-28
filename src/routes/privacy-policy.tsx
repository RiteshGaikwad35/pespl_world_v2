import { Download } from "lucide-react";
import { CtaBand, PageHero, Pending, Section, useSettings } from "@/components/site/SiteLayout";
import { useSeo } from "@/lib/seo";

function PrivacyPolicyPage() {
  useSeo({
    title: "Privacy Policy",
    description: "How PESPL handles information submitted through this website.",
  });
  const { company: c } = useSettings();
  const company = { ...c, legalName: c.legal_name };
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" />
      <Section className="max-w-3xl space-y-4 text-muted-foreground">
        <p>
          Information you share through our enquiry forms (name, organisation, contact details and
          project details) is used only to respond to your enquiry and provide quotations or
          services.
        </p>
        <p>
          We do not sell your information. Analytics, if enabled, never receive your name, phone
          number, email or enquiry contents.
        </p>
        <p>
          This website can use Google Analytics, a free Google service, to understand which pages
          are visited. It records page views and general interactions such as opening the chat
          assistant or reading an article. Please do not type personal details into the chat
          assistant; messages may be processed by an AI service to produce answers.
        </p>
        <p>To access or delete your information, contact {company.emails[0]}.</p>
      </Section>
    </>
  );
}

export default PrivacyPolicyPage;
