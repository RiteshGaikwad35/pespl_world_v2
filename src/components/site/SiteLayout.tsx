import { Link, NavLink } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { Menu, X, Phone, Mail, MapPin, Facebook, Linkedin } from "lucide-react";
import { img, company as contactDetails } from "@/content/site";
import { useSiteSettings } from "@/lib/queries";
import { track } from "@/lib/analytics";
import { Reveal } from "./Motion";

export function useSettings() {
  const settings = useSiteSettings();
  return {
    ...settings,
    company: {
      ...settings.company,
      address: contactDetails.address,
      phones: contactDetails.phones,
      emails: contactDetails.emails,
    },
  };
}

const nav = [
  { to: "/about", label: "About" },
  { to: "/products", label: "Products" },
  { to: "/technologies", label: "Technologies" },
  { to: "/services", label: "Services" },
  { to: "/industries", label: "Industries" },
  { to: "/gallery", label: "Gallery" },
  { to: "/blogs", label: "Blogs" },
  { to: "/contact", label: "Contact" },
] as const;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium hover:text-primary ${isActive ? "text-primary" : "text-foreground/80"}`;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 py-3">
        <Link to="/" className="flex items-center" aria-label="PESPL home">
          <img src={img.logo} alt="PESPL logo" className="h-10 w-auto" />
        </Link>
        <nav className="hidden items-center gap-6 lg:flex">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={navLinkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/request-quotation"
            className="hidden bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90 sm:inline-block"
          >
            Request quotation
          </Link>
          <button className="p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t px-5 py-3 lg:hidden">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-2.5 font-medium"
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/request-quotation"
            onClick={() => setOpen(false)}
            className="mt-2 block bg-accent px-4 py-3 text-center font-semibold text-accent-foreground"
          >
            Request quotation
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { company: c, social } = useSettings();
  const company = {
    ...c,
    legalName: c.legal_name,
    facebook: social.facebook,
    linkedin: social.linkedin,
  };
  return (
    <footer className="bg-deep text-deep-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-bold">PESPL</p>
          <p className="mt-1 text-sm opacity-80">{company.legalName}</p>
          <p className="mt-4 max-w-md text-sm opacity-80">
            Delivering innovative water and wastewater treatment solutions across India with decades
            of expertise, ISO 9001:2015 certified, and committed to sustainable, reliable, and
            efficient service.
            <a
              href={`https://wa.me/${c.whatsapp}`}
              onClick={() => track("click_whatsapp")}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block font-semibold text-accent"
            >
              WhatsApp us
            </a>
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href={company.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="border border-deep-foreground/30 p-2 hover:bg-deep-foreground/10"
            >
              <Facebook size={18} />
            </a>
            <a
              href={company.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="border border-deep-foreground/30 p-2 hover:bg-deep-foreground/10"
            >
              <Linkedin size={18} />
            </a>
          </div>
          <img
            src={img.footerCertification}
            alt="ISO 9001 certified and patented technology"
            width={273}
            height={120}
            loading="lazy"
            className="mt-6 h-auto w-[273px] max-w-full"
          />
        </div>
        <div className="space-y-2 text-sm">
          <p className="mb-3 font-semibold">Explore</p>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="block opacity-80 hover:opacity-100">
              {n.label}
            </Link>
          ))}
        </div>
        <div className="space-y-3 text-sm">
          <p className="mb-3 font-semibold">Contact Us</p>
          <p className="flex gap-2 opacity-80">
            <MapPin size={16} className="mt-0.5 shrink-0" />
            {company.address}
          </p>
          {company.phones.map((p) => (
            <a
              key={p}
              href={`tel:+91${p}`}
              onClick={() => track("click_phone")}
              className="flex gap-2 opacity-80 hover:opacity-100"
            >
              <Phone size={16} />
              +91 {p}
            </a>
          ))}
          {company.emails.map((email) => (
            <a
              key={email}
              href={`mailto:${email}`}
              className="flex items-center gap-2 break-all opacity-80 hover:opacity-100"
            >
              <Mail size={16} className="shrink-0" />
              {email}
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-deep-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-5 text-xs opacity-70">
          <span>
            © {new Date().getFullYear()} {company.legalName}
          </span>
          <span className="flex gap-4">
            <Link to="/privacy-policy">Privacy policy</Link>
            <Link to="/terms-and-conditions">Terms and conditions</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  image,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-deep text-deep-foreground">
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-30"
        />
      )}
      <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-28">
        <p className="animate-rise text-sm font-semibold uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
        <h1
          style={{ animationDelay: "120ms" }}
          className="animate-rise mt-4 max-w-3xl text-4xl font-bold md:text-6xl"
        >
          {title}
        </h1>
        {intro && (
          <p
            style={{ animationDelay: "240ms" }}
            className="animate-rise mt-5 max-w-2xl text-lg opacity-85"
          >
            {intro}
          </p>
        )}
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className="relative mx-auto max-w-7xl px-5 py-16 md:py-24">
      <Reveal className={className}>{children}</Reveal>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">{children}</p>;
}

export function CtaBand() {
  return null;
}

export function Pending({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 border-l-2 border-accent bg-muted px-3 py-2 text-xs text-muted-foreground">
      {children}
    </p>
  );
}
