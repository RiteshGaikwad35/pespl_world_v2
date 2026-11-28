// Official PESPL content taken from https://pesplworld.com/ (approved by PESPL for public use).
import { webImage } from "@/lib/assets";

const range = (from: number, to: number, skip: number[] = []) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => !skip.includes(n));

export const clientLogos = range(1, 13, [9]).map((n, i) => ({
  src: webImage(`clients-logo${n}.jpg`),
  alt: `Client logo ${i + 1}`,
}));

export const associationLogos = range(1, 11).map((n, i) => ({
  src: webImage(`associate-logo${n}.png`),
  alt: `Business association ${i + 1}`,
}));

export const webImg = {
  bioDrumDiagram: webImage("bio-drum001.png"),
  conventionalDiagram: webImage("convtional01.png"),
  bioDrumPhoto: webImage("bio-drum-image3.jpg"),
  testimonial: webImage("testimonials-image01.png"),
  isoPatent: webImage("iso-and-petented.png"),
};

const industryImg = {
  municipal: webImage("municipal-corporations1.jpg"),
  hospitals: webImage("hospitals.jpg"),
  residential: webImage("residential-communitie01.jpg"),
  commercial: webImage("commercial-establishments1.jpg"),
  industrial: webImage("industrial-facilities1.jpg"),
};

const stepImg = {
  step1: webImage("understanding-your-needs-customizing-your-solution.png"),
  step2: webImage("high-quality-execution-with-proven-technologies.png"),
  step3: webImage("ongoing-support-for-long-term-performance.png"),
};

export const official = {
  journey: [
    {
      year: "Beginning",
      title: "Humble Beginnings",
      body: "Founded in Pune, we started with a clear mission: to transform wastewater treatment through sustainable, efficient, and innovative solutions.",
    },
    {
      year: "2014",
      title: "First Pan-India STP Project",
      body: "Achieved a major milestone by executing our first pan-India Sewage Treatment Plant (STP) project, marking our emergence as a national player.",
    },
    {
      year: "2015",
      title: "ISO 9001:2015 Certification",
      body: "Our quality commitment was formally recognized with ISO certification, reinforcing our dedication to excellence and compliance.",
    },
    {
      year: "2020",
      title: "Launch of Patented BIODRUM® STP",
      body: "Introduced our patented BIODRUM® STP — an ultra-compact, energy-efficient, and maintenance-friendly solution that redefined sewage treatment standards.",
    },
    {
      year: "2025",
      title: "1000+ Projects Completed",
      body: "Celebrated a key milestone with over 1000 projects successfully delivered, serving clients across residential, commercial, and industrial sectors nationwide.",
    },
  ],
  heroTitle: "World's Most Compact and Advanced Technology for the Sewage Treatment System",
  heroTag: "Lowest Operating Cost | Patented Technology STP",
  introTitle: "Innovative Water & Wastewater Treatment Solutions for a Sustainable Future",
  intro: [
    "PESPL is the leading water and wastewater treatment solution provider. With over a decade of track record, we serve customers pan-India across a multitude of sectors where water, operating cost, and area are of primary importance. Our innovative solutions are carefully designed to deliver significant environmental, social, and economic sustainability. We have sewage treatment manufacturing facilities, technical centers, and our office & channel partners’ offices across pan-India to ensure we meet your needs, whatever they may be.",
    "Residential, commercial, and industrial water users are constantly striving to increase water efficiency while at the same time improving profitability, product quality, productivity, and environmental performance. PESPL combines leadership, years of experience, and local expertise to deliver the results you need. We provide one-stop expert services, equipment, and chemicals, thereby saving your time and ensuring you get long-term, reliable solutions and support.",
    "Phadatare Enviro Solutions Pvt. Ltd. (PESPL) is ISO 9001:2015 certified and operates with its registered office in the Pune region. It has a team of dedicated sales force members located in major cities across the country.",
  ],
  tagline: "Delivering Sustainable Solutions for over a decade",
  whyUs: [
    {
      t: "ISO 9001:2015 Certified Company",
      d: "Quality-managed processes from design to delivery.",
    },
    { t: "Pan-India Presence", d: "Sales and service teams in major cities across the country." },
    { t: "One-Stop Expert Services", d: "Design | Equipment | Chemicals | Service" },
    { t: "Proven Savings", d: "Up to 70% lower operational cost with our BIODRUM® STPs." },
  ],
  advantages: [
    { label: "Less Space, Tanks & Civil Work Required", value: 50 },
    { label: "Flexible Installation", value: 100 },
    { label: "Lower Cost & Minimal Power Consumption", value: 75 },
    { label: "Biological, No Chemicals, No Sludge", value: 100 },
    { label: "Odor-Free, No Noise, Shock Load Compatible", value: 90 },
  ],
  industriesIntro:
    "At PESPL, we provide customized water and wastewater treatment solutions across a wide range of industries. Whether you’re managing a residential township, a bustling mall, or a high-load industrial plant, our systems are designed for efficiency, reliability, and sustainability ensuring clean water and environmental compliance at every scale.",
  industries: [
    { name: "Municipal Corporations", sub: "Civic Water Management", image: industryImg.municipal },
    {
      name: "Community Institutions",
      sub: "Hospitals, Schools & more",
      image: industryImg.hospitals,
    },
    { name: "Residential", sub: "Societies, Apartments", image: industryImg.residential },
    { name: "Commercial", sub: "Offices, Malls", image: industryImg.commercial },
    { name: "Industrial", sub: "Factories, Processing Units", image: industryImg.industrial },
  ],
  processIntro:
    "At PESPL, our process is designed to be seamless, transparent and focused on delivering measurable results every step of the way.",
  steps: [
    {
      short: "Assess & Design",
      title: "Understanding your needs, customizing your solution",
      image: stepImg.step1,
      body: [
        "We start with a comprehensive site assessment and a deep dive into your water or wastewater challenges. This includes analyzing site conditions, load requirements, compliance obligations, space constraints, and operational goals.",
        "Our expert engineering team then creates a tailor-made solution whether it’s for a residential complex, commercial building, or industrial facility ensuring that the design maximizes performance while minimizing cost, footprint, and energy consumption.",
      ],
    },
    {
      short: "Build & Implement",
      title: "High-quality execution with proven technologies",
      image: stepImg.step2,
      body: [
        "Once the design is approved, we move into production and implementation. Our in-house manufacturing capabilities and patented technologies like BIODRUM® STP allow us to deliver compact, robust, and plug-and-play systems quickly and efficiently.",
        "Our team manages the entire setup from equipment supply and civil coordination to installation, commissioning, and on-site training. Every system is tested to ensure performance meets or exceeds expectations.",
      ],
    },
    {
      short: "Maintain & Optimize",
      title: "Ongoing support for long-term performance",
      image: stepImg.step3,
      body: [
        "Our commitment doesn’t end at installation. We offer comprehensive after-sales service, including Annual Maintenance Contracts (AMC), technical support, troubleshooting, and system upgrades.",
        "Through regular monitoring, performance audits, and preventive maintenance, we ensure your system stays efficient, compliant, and cost-effective over time.",
      ],
    },
  ],
  testimonials: [
    {
      q: "Working with Mr. Phadtare and the PESPL team was an absolute pleasure. Their in-depth technical knowledge and practical solutions helped us overcome complex challenges. They genuinely simplified things for us. Highly recommend!",
      n: "Rohan",
      r: "CEO",
    },
    {
      q: "The professionalism and dedication shown by Mr. Phadtare's team at PESPL are truly commendable. They delivered exactly what was promised, on time and with meticulous attention to detail. A partner you can truly rely on.",
      n: "Priya",
      r: "M.D.",
    },
    {
      q: "What stands out about PESPL is their excellent customer service. Mr. Phadtare and his team were always approachable, clear in their communication, and made sure all our queries were addressed promptly. A fantastic experience from start to finish.",
      n: "Amit",
      r: "V.P.",
    },
    {
      q: "PESPL, led by Mr. Phadtare, brought exceptional efficiency to our project. They managed to accelerate timelines without compromising quality. Their execution was flawless, and we were thrilled with the results.",
      n: "Sneha",
      r: "Director",
    },
    {
      q: "We trusted Mr. Phadtare and his PESPL team completely, and they exceeded our expectations. The value they added to our project through their insights and hard work was immense. Looking forward to future collaborations.",
      n: "Kunal",
      r: "CEO",
    },
  ],
  trustedBy:
    "Our solutions are already adopted by leading residential, commercial, and industrial clients across India.",
  association:
    "We forge strategic business associations, creating mutually beneficial partnerships that enhance our capabilities and deliver superior value to our stakeholders.",
  footer:
    "Delivering innovative water and wastewater treatment solutions across India with decades of expertise, ISO 9001:2015 certified, and committed to sustainable, reliable, and efficient service.",
};
