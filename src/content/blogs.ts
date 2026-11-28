import { image } from "@/lib/assets";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  published_at: string;
  read_minutes: number;
  cover_image: string | null;
  body: string;
};

export const bundledBlogPosts: BlogPost[] = [
  {
    slug: "what-is-a-sewage-treatment-plant-and-how-does-it-work",
    title: "What is a sewage treatment plant and how does it work?",
    excerpt:
      "A plain-language walk through the four stages of sewage treatment, from screening at the inlet to disinfection before reuse.",
    category: "Basics",
    author: "PESPL Team",
    published_at: "2026-11-20",
    read_minutes: 5,
    cover_image: image("biodrum-open-site.jpg"),
    body: `A sewage treatment plant (STP) cleans the used water from toilets, kitchens and bathrooms so that it can be reused for non-drinking purposes or discharged safely. Every STP, whatever its size, follows the same basic logic: remove the big things first, let the heavy solids settle, let microorganisms digest what is dissolved, and finally polish and disinfect the water.

## 1. Preliminary treatment
Screens, grit chambers and an oil and grease trap remove plastic bags, rags, sticks, sand and gravel. Taking these out at the start protects pumps and prevents blocked pipes further down the line.

## 2. Primary treatment
Wastewater slows down in a settling tank. Heavier particles sink as primary sludge while grease and oil float and are skimmed off. The partly clarified water moves on to biological treatment.

## 3. Secondary (biological) treatment
Microorganisms feed on the organic pollutants and break them down naturally. This is the heart of the plant, and the technology used here (activated sludge, MBBR, SBR and others) is what mainly decides how much space, power and operator attention the plant needs.

## 4. Tertiary treatment
When higher quality water is needed, filtration through sand, carbon or membranes is followed by disinfection such as chlorination, UV or ozone. This prepares the water for flushing, gardening, cooling or other non-drinking reuse.

## What to remember
- Good screening at the inlet keeps the rest of the plant healthy.
- The biological stage does most of the cleaning work.
- Final quality depends on the stages you add after it and on the discharge or reuse norms that apply to your site.

If you are planning a plant for a housing society, hospital, hotel or industry, our team can walk you through the options during a site visit.`,
  },
  {
    slug: "mbbr-technology-explained",
    title: "MBBR technology explained in simple terms",
    excerpt:
      "What a Moving Bed Biofilm Reactor is, why it is popular for compact plants, and how BIODRUM builds on the idea.",
    category: "Technology",
    author: "PESPL Team",
    published_at: "2026-11-18",
    read_minutes: 4,
    cover_image: image("biodrum-module.png"),
    body: `MBBR stands for Moving Bed Biofilm Reactor. Instead of relying only on microorganisms floating in the water, an MBBR gives them a home: thousands of small plastic carriers that keep moving inside the tank. A thin film of microorganisms grows on the surface of every carrier, and that film digests the pollutants in the sewage.

## Why carriers help
- Microorganisms stay in the reactor instead of washing out, so the biological stage can be more compact.
- The carriers keep moving, which keeps the film healthy and the water well mixed.
- The system copes well with changes in the inflow compared with some conventional processes.

## Where BIODRUM fits in
BIODRUM is PESPL's patented MBBR sewage treatment system built as compact modules. It combines biological treatment with settling in one module and uses an advanced activated sludge process, unlike a conventional MBBR. Solids settle inside the sludge chamber and are removed after some days as secondary sludge.

## Typical uses
- Housing societies and residential communities
- Commercial complexes, hotels and schools
- Hospitals and institutions
- Industrial facilities and municipal projects

## Questions to ask any supplier
- How much floor area will the plant need for my daily flow?
- What does the plant need from an operator every day?
- Can it be installed above ground, underground or on a terrace if space is tight?

Ask us for a proposal and we will answer these for your site.`,
  },
  {
    slug: "how-to-choose-the-right-stp-capacity",
    title: "How to choose the right STP capacity for your building",
    excerpt:
      "A simple formula and a worked example to estimate your daily sewage flow in KLD and pick the nearest standard module.",
    category: "Sizing",
    author: "PESPL Team",
    published_at: "2026-11-15",
    read_minutes: 4,
    cover_image: image("biodrum-stacked-modules.jpg"),
    body: `Capacity of a sewage treatment plant is measured in KLD, which means kilolitres (1,000 litres) per day. Getting it roughly right at the start avoids both an undersized plant that overflows and an oversized one that costs more than it should.

## The formula
Estimated KLD = number of users × litres per person per day × design factor ÷ 1000

## A worked example
A residential society with 200 users, using 135 litres per person per day, and a design factor of 0.9:

- 200 × 135 × 0.9 = 24,300 litres per day
- That is 24.3 KLD
- The nearest standard module is 25 KLD, which is PESPLBIO-25

## Things that change the number
- Type of building: offices, hospitals, hotels and homes use water differently.
- Future occupancy: if more floors or tenants are planned, size for them.
- Water-saving fixtures and the share of flushing water that returns to the sewer.
- Local pollution control norms for discharge or reuse.

## Standard modules
PESPL's BIODRUM modules are available as PESPLBIO-1, PESPLBIO-5, PESPLBIO-10, PESPLBIO-25, PESPLBIO-50, PESPLBIO-75, PESPLBIO-100, PESPLBIO-200 and PESPLBIO-500, and capacities up to 10,000 KLD can be custom engineered.

You can try the estimator on the BIODRUM product page, and our team will confirm the final capacity after a site survey.`,
  },
  {
    slug: "stp-etp-wtp-what-is-the-difference",
    title: "STP, ETP and WTP: what is the difference?",
    excerpt:
      "Three abbreviations that are often mixed up. Here is what each plant treats and who typically needs it.",
    category: "Basics",
    author: "PESPL Team",
    published_at: "2026-11-12",
    read_minutes: 3,
    cover_image: image("inlet-vs-treated-water.jpg"),
    body: `Water professionals use three abbreviations all the time, and they are easy to confuse.

## STP: Sewage Treatment Plant
Treats domestic wastewater from toilets, bathrooms and kitchens. Housing societies, offices, hospitals, hotels, schools and municipalities use STPs. The treated water is typically reused for flushing, gardening or cooling, or discharged as per norms.

## ETP: Effluent Treatment Plant
Treats industrial wastewater. Factories produce effluent that can contain organic load, solids, oils or heavy metals, so an ETP combines physical, chemical and biological steps depending on the process. The design depends on the industry and on what is in the effluent.

## WTP: Water Treatment Plant
Prepares raw or process water for use. This includes filtration, clarification, ultrafiltration and reverse osmosis, often to protect equipment or to meet a quality requirement for drinking or process water.

## Which one do I need?
- Wastewater from a building: STP
- Wastewater from a factory: ETP
- Water that must be cleaned before use: WTP

Many sites need more than one. If you are not sure, send us the details of your site and we will suggest what fits.`,
  },
  {
    slug: "where-can-a-compact-stp-be-installed",
    title: "Where can a compact STP be installed?",
    excerpt:
      "Space is the biggest constraint in most projects. Here are the installation options for a modular sewage treatment plant.",
    category: "Installation",
    author: "PESPL Team",
    published_at: "2026-11-10",
    read_minutes: 3,
    cover_image: image("biodrum-rooftop-install.jpg"),
    body: `Conventional sewage treatment plants need several large tanks and a lot of civil work. Compact modular plants are built in a factory and placed on site, which opens up more options.

## Above ground
Modules are placed on a prepared base next to the building. This is the quickest option when open space is available and keeps the plant easy to access.

## Underground
When surface space is valuable, the plant can sit below a parking area, garden or driveway.

## On terrace
For tight sites, BIODRUM modules can also be installed on a terrace, which turns unused roof space into the treatment area.

## Basement and upgrades
Modules can also be placed in a basement, and BIODRUM can be used to upgrade an existing conventional STP.

## Planning checklist
- Daily flow in KLD and expected growth
- Available area, height and access for lifting equipment
- Load capacity if the plant is going on a terrace
- Where the treated water will be reused or discharged

Share your site details with us and we will recommend the layout that suits it.`,
  },
];
