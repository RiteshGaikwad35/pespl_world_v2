// Draft content extracted from PESPL's presentation, brochure and catalogue.
// Temporary source until the Supabase CMS (Phase 2) takes over; items marked
// `pendingApproval` must be confirmed by PESPL before being treated as final.
import { doc, image } from "@/lib/assets";

export const img = {
  logo: image("pespl-logo.jpg"),
  rooftop: image("biodrum-rooftop-install.jpg"),
  stacked: image("biodrum-stacked-modules.jpg"),
  siteInstall: image("biodrum-site-install.jpg"),
  ground: image("biodrum-ground-install.jpg"),
  openSite: image("biodrum-open-site.jpg"),
  filters: image("biodrum-filters-site.jpg"),
  tower: image("biodrum-tower-install.jpg"),
  water: image("inlet-vs-treated-water.jpg"),
  render: image("biodrum-stp-render.jpg"),
  basement: image("biodrum-basement-install.jpg"),
  footerCertification: image("pespl-certification-footer.png"),
};

export const docs = {
  brochure: doc("pespl-company-brochure.pdf"),
  catalogue: doc("biodrum-product-catalogue.pdf"),
};

export const company = {
  brand: "PESPL",
  // Fallback only; the editable value lives in site_settings.company.legal_name.
  legalName: "PHADATARE ENVIRO SOLUTIONS PRIVATE LIMITED",
  phones: ["7588580494", "7218736939"],
  emails: ["sales@pesplworld.com", "pesplglobal@gmail.com"],
  address: "Gat No. 150, A/p, Bopgaon, Tahsil-Purandar, Pune-412301.",
  youtubeId: "9P9IGAg_Wns",
  mapName: "Phadatre Enviro Solutions Pvt Ltd",
  mapQuery: "Phadatre Enviro Solutions Pvt Ltd, Gat No. 150, Bopgaon, Tahsil Purandar, Pune, Maharashtra 412301",
  mapLink: "https://maps.app.goo.gl/B2zNQo6z1APodvQg6",
  facebook: "https://www.facebook.com/share/1HFm5xsrBn/",
  linkedin: "https://www.linkedin.com/company/phadatare-enviro/",
};

export type Category = "STP" | "ETP" | "WTP";
export type Product = {
  slug: string;
  name: string;
  category: Category;
  technology: string;
  summary: string;
  image?: string;
  capacity?: string;
};

export const products: Product[] = [
  {
    slug: "biodrum-mbbr-stp",
    name: "BIODRUM MBBR STP",
    category: "STP",
    technology: "BIODRUM MBBR",
    summary:
      "Compact modular sewage treatment plant for residential, commercial, industrial and municipal sites.",
    image: img.rooftop,
    capacity: "Capacity range 5–10,000 KLD",
  },
  {
    slug: "industrial-effluent-treatment",
    name: "Industrial Effluent Treatment Systems",
    category: "ETP",
    technology: "Physical / chemical / biological",
    summary:
      "ETPs using preliminary, primary, secondary and tertiary treatment stages to remove heavy metals, organics and solids before discharge or reuse.",
  },
  {
    slug: "filtration-systems",
    name: "Filtration Systems",
    category: "WTP",
    technology: "Dual media / sand / carbon",
    summary: "Pressure filtration for suspended solids, turbidity and odour removal.",
    image: img.filters,
  },
  {
    slug: "clarification-systems",
    name: "Clarification Systems",
    category: "WTP",
    technology: "High rate solids contact clarifier",
    summary: "Flash mixing, flocculation and sedimentation combined in a single compact unit.",
  },
  {
    slug: "ultrafiltration-systems",
    name: "Ultra Filtration Systems",
    category: "WTP",
    technology: "UF membranes (0.01–0.025 micron)",
    summary:
      "Pressure-driven membrane separation, often used as RO pre-treatment to remove colloids, organics and silica.",
  },
  {
    slug: "reverse-osmosis-systems",
    name: "Reverse Osmosis Systems",
    category: "WTP",
    technology: "RO membranes",
    summary: "Membrane desalination and purification for process and drinking water.",
  },
];

export const biodrumVariants = [
  { kld: 1, dims: "2 × 2 × 2" },
  { kld: 5, dims: "2 × 4 × 2" },
  { kld: 10, dims: "2 × 4 × 4" },
  { kld: 25, dims: "4 × 4 × 4" },
  { kld: 50, dims: "4 × 8 × 4" },
  { kld: 75, dims: "4 × 8 × 6" },
  { kld: 100, dims: "6 × 8 × 6" },
  { kld: 200, dims: "8 × 8 × 8" },
  { kld: 500, dims: "8 × 14 × 12" },
];

export const biodrumCapacityRange = "5–10,000 KLD";
export const biodrumMaxKld = 10000;
export const biodrumInstallation = "Above ground, underground or on terrace";
export const biodrumSecondaryTreatment =
  "Microorganisms feed on organic pollutants and break them down naturally. The method includes an advanced activated sludge process, unlike conventional MBBR. Remaining solids settle inside the sludge chamber and are removed after some days as secondary sludge. This step removes 85–90% of organic matter and harmful pathogens.";

export const biodrumBenefits = [
  "Up to 60% area saving",
  "Up to 60% civil cost saving",
  "Up to 70% operational cost saving",
  "Up to 70% electricity bill saving",
  "No sludge generation",
  "User friendly and easy to handle — so no skilled operator required",
  "Up to 60% STP project time saving",
];

export const biodrumProcess = [
  "Raw sewage",
  "Pumping station",
  "Inlet chamber",
  "Screen & oil/grease chamber",
  "Grit chamber",
  "Collection tank",
  "BIODRUM MBBR",
  "Filter feed tank",
  "Dual media filter",
  "Disinfection",
];

export const services = [
  "Engineering and design",
  "Turnkey projects",
  "Manufacturing",
  "Equipment supply",
  "Installation and erection",
  "Commissioning",
  "Operation and maintenance / AMC",
  "STP upgradation",
];

export const industries = [
  "Residential societies",
  "Commercial establishments",
  "Industrial facilities",
  "Municipal corporations",
  "Government infrastructure",
  "Schools and educational institutions",
  "Hospitals and healthcare",
  "Hotels and resorts",
];

export const projects = [
  {
    title: "600 KLD STP layout — Panvel Municipal Corporation",
    type: "STP",
    note: "Layout and technical suitability documentation (incl. VJTI-related letter).",
  },
  {
    title: "300 KLD STP — Saswad, Maharashtra",
    type: "STP",
    note: "Treated-water lab test reference for this specific site.",
  },
  {
    title: "75 KLD ETP — WE TECH / V.P. Foods & Herbals",
    type: "ETP",
    note: "Work completion reference.",
  },
  { title: "STP work — Lodha Developers", type: "STP", note: "Client letter reference." },
];
