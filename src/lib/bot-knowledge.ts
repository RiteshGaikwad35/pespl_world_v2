import {
  biodrumCapacityRange,
  biodrumInstallation,
  biodrumMaxKld,
  biodrumVariants,
  company,
} from "@/content/site";
import { estimateKld, modelName, nearestModule } from "@/lib/capacity";

export type BotLink = { label: string; to: string };
export type BotReply = { text: string; links?: BotLink[] };

export const botSuggestions = [
  "Estimate my STP capacity",
  "Show BIODRUM models",
  "How does the process work?",
  "Where can it be installed?",
  "Contact PESPL",
];

export const botGreeting =
  "Hello! I am the PESPL assistant. Ask me about BIODRUM STP models, capacity sizing, the treatment process, installation or how to reach our team.";

const quotationLink: BotLink = { label: "Request a quotation", to: "/request-quotation" };
const productLink: BotLink = { label: "BIODRUM product page", to: "/products/biodrum-mbbr-stp" };
const contactLink: BotLink = { label: "Contact page", to: "/contact" };

const toNumber = (value: string) => Number(value.replace(/,/g, ""));
const fmt = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const has = (text: string, pattern: RegExp) => pattern.test(text);

function moduleLine(kld: number): string {
  const module = biodrumVariants.find((item) => item.kld === kld);
  return module
    ? `${modelName(module.kld)} (${module.kld} KLD, module size ${module.dims} ft)`
    : modelName(kld);
}

function sizingReply(users: number, lpcd: number): BotReply {
  const kld = estimateKld(users, lpcd, 0.9);
  const next = nearestModule(
    kld,
    biodrumVariants.map((item) => item.kld),
  );
  const head = `For ${fmt(users)} users at ${lpcd} litres per person per day with a design factor of 0.9, the estimate is ${kld.toFixed(1)} KLD.`;
  if (next) {
    return {
      text: `${head} The nearest standard module is ${moduleLine(next)}. This is indicative only; the final capacity is confirmed after a site survey.`,
      links: [productLink, quotationLink],
    };
  }
  if (kld <= biodrumMaxKld) {
    return {
      text: `${head} That is above the standard modules, so it would be a custom-engineered configuration. Our team can size it for you.`,
      links: [quotationLink],
    };
  }
  return {
    text: `${head} That is above ${fmt(biodrumMaxKld)} KLD, so please contact our team for a custom design.`,
    links: [contactLink],
  };
}

function kldReply(kld: number): BotReply {
  const next = nearestModule(
    kld,
    biodrumVariants.map((item) => item.kld),
  );
  if (next) {
    return {
      text: `For ${fmt(kld)} KLD the nearest standard BIODRUM module is ${moduleLine(next)}.`,
      links: [productLink, quotationLink],
    };
  }
  if (kld <= biodrumMaxKld) {
    return {
      text: `${fmt(kld)} KLD is above our standard modules (up to 500 KLD). BIODRUM capacities up to ${fmt(biodrumMaxKld)} KLD are custom-engineered, so please share your requirement with our team.`,
      links: [quotationLink],
    };
  }
  return {
    text: `${fmt(kld)} KLD is above the ${fmt(biodrumMaxKld)} KLD range we list. Please contact our team to discuss it.`,
    links: [contactLink],
  };
}

export function answerLocal(input: string): BotReply {
  const q = input.toLowerCase().trim();
  if (!q) return { text: botGreeting };

  const usersMatch = /(\d[\d,]*)\s*(users|people|persons|residents|occupants|members|employees|students|staff)/.exec(q);
  const lpcdMatch = /(\d{2,3})\s*(lpcd|litres|liters|l\/p)/.exec(q);
  if (usersMatch) {
    const lpcd = lpcdMatch ? toNumber(lpcdMatch[1] ?? "135") : 135;
    return sizingReply(toNumber(usersMatch[1] ?? "0"), lpcd);
  }

  const kldMatch = /(\d[\d,]*)\s*kld/.exec(q);
  if (kldMatch) return kldReply(toNumber(kldMatch[1] ?? "0"));

  if (has(q, /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/)) return { text: botGreeting };

  if (has(q, /estimate|calculate|sizing|how (big|much capacity)|which capacity|capacity do i need|choose.*capacity/)) {
    return {
      text: "Tell me the number of users, for example '200 users', and optionally the litres per person per day, for example '200 users at 135 lpcd'. I use users × litres per person per day × design factor 0.9 ÷ 1000 to estimate KLD and pick the nearest module.",
      links: [productLink],
    };
  }

  if (has(q, /price|cost|rate|budget|quotation|quote|how much/)) {
    return {
      text: "Pricing depends on capacity, site conditions and scope, so we prepare a proposal for each project. Share your requirement and our team will respond with a quotation.",
      links: [quotationLink, contactLink],
    };
  }

  if (has(q, /contact|phone|call|email|mail|address|location|where are you|office|reach|whatsapp|map/)) {
    return {
      text: `${company.mapName}, ${company.address} Phone: ${company.phones.join(" / ")}. Email: ${company.emails.join(" / ")}.`,
      links: [contactLink, { label: "Open in Google Maps", to: company.mapLink }],
    };
  }

  if (has(q, /model|module|pespl ?bio|dimension|size list|sizes|variants/)) {
    return {
      text: `Standard BIODRUM models: ${biodrumVariants.map((item) => modelName(item.kld)).join(", ")}. Capacities up to ${fmt(biodrumMaxKld)} KLD can be custom-engineered, and module size and capacity can be customised to your space.`,
      links: [productLink],
    };
  }

  if (has(q, /range|minimum|maximum|largest|biggest|smallest/)) {
    return {
      text: `BIODRUM STP capacity range is ${biodrumCapacityRange}. Standard modules run from ${modelName(1)} to ${modelName(500)}, and larger capacities are custom-engineered.`,
      links: [productLink],
    };
  }

  if (has(q, /install|terrace|roof|underground|basement|above ground|space|area|footprint/)) {
    return {
      text: `BIODRUM can be installed: ${biodrumInstallation.toLowerCase()}. It is built as compact modules that can be customised to the space available on site, and it can also be used to upgrade existing conventional STPs.`,
      links: [productLink, { label: "Installation guide", to: "/blogs/where-can-a-compact-stp-be-installed" }],
    };
  }

  if (has(q, /process|how does|how it works|stages|treatment steps|secondary|primary|tertiary|preliminary|sludge/)) {
    return {
      text: "Sewage treatment runs in four stages. Preliminary: screens, grit chamber and oil and grease trap. Primary: sedimentation so solids settle as primary sludge. Secondary: biological treatment, where BIODRUM uses an advanced activated sludge process unlike conventional MBBR, and remaining solids settle inside the sludge chamber and are removed after some days as secondary sludge. Tertiary: optional filtration and disinfection for reuse.",
      links: [{ label: "Process on the product page", to: "/products/biodrum-mbbr-stp#process" }],
    };
  }

  if (has(q, /mbbr|biodrum|what is|technology/)) {
    return {
      text: "BIODRUM is PESPL's patented MBBR sewage treatment system, built as compact modules that combine biological treatment with settling. It suits housing communities, commercial complexes, hospitals, schools, industries and municipalities.",
      links: [productLink, { label: "MBBR explained", to: "/blogs/mbbr-technology-explained" }],
    };
  }

  if (has(q, /etp|effluent|wtp|water treatment|filtration|filter|clarif|ultra|\buf\b|\bro\b|reverse osmosis|products|what do you (make|offer)/)) {
    return {
      text: "PESPL offers sewage treatment plants (BIODRUM MBBR STP), industrial effluent treatment systems (ETP), and water treatment systems including filtration, clarification, ultrafiltration and reverse osmosis.",
      links: [{ label: "All products", to: "/products" }],
    };
  }

  if (has(q, /service|amc|maintenance|commission|support|after.?sales/)) {
    return {
      text: "Our team handles equipment supply, civil coordination, installation, commissioning and on-site training, and offers after-sales support including Annual Maintenance Contracts.",
      links: [{ label: "Services", to: "/services" }, { label: "Service enquiry", to: "/service-enquiry" }],
    };
  }

  if (has(q, /inspection|site visit|survey/)) {
    return {
      text: "You can request a site inspection and our team will visit to assess the site and recommend a layout and capacity.",
      links: [{ label: "Request site inspection", to: "/request-site-inspection" }],
    };
  }

  if (has(q, /blog|article|learn|guide|read/)) {
    return {
      text: "We publish practical guides on STP basics, MBBR technology, sizing and installation.",
      links: [{ label: "Read our blogs", to: "/blogs" }],
    };
  }

  if (has(q, /about|company|who are you|pespl|phadatare|phadatre/)) {
    return {
      text: "PESPL (Phadatare Enviro Solutions Pvt. Ltd.) designs and manufactures water and wastewater treatment systems for residential, commercial and industrial clients across India.",
      links: [{ label: "About PESPL", to: "/about" }],
    };
  }

  return {
    text: "I am not sure about that one. I can help with BIODRUM models, capacity sizing, the treatment process and installation. For anything else, our team will be happy to help directly.",
    links: [contactLink, quotationLink],
  };
}
