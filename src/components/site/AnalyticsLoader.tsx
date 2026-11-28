import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { analyticsScripts, trackPageView } from "@/lib/analytics";
import { useSiteSettings } from "@/lib/queries";

const envGa4 = (import.meta.env["VITE_GA4_ID"] as string | undefined) ?? "";
const envGtm = (import.meta.env["VITE_GTM_ID"] as string | undefined) ?? "";

export function AnalyticsLoader() {
  const a = useSiteSettings().analytics;
  const ga4 = a.ga4_id || envGa4;
  const gtm = a.gtm_id || envGtm;
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!ga4 && !gtm) return;
    const added: HTMLScriptElement[] = [];
    for (const sc of analyticsScripts(ga4, gtm)) {
      const el = document.createElement("script");
      if (sc.src) {
        el.src = sc.src;
        el.async = true;
      } else el.text = sc.children ?? "";
      document.head.appendChild(el);
      added.push(el);
    }
    return () => added.forEach((el) => el.remove());
  }, [ga4, gtm]);

  useEffect(() => {
    if (!ga4 && !gtm) return;
    const timer = setTimeout(() => trackPageView(pathname + search, document.title), 150);
    return () => clearTimeout(timer);
  }, [pathname, search, ga4, gtm]);

  return null;
}
