// GA4 / GTM event helper. IDs are configured in site_settings.analytics; no personal data is ever sent.
type Params = Record<string, string | number>;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", event, params);
  else if (window.dataLayer) window.dataLayer.push({ event, ...params });
}

export function trackPageView(path: string, title: string) {
  track("page_view", {
    page_path: path,
    page_title: title,
    page_location: typeof window === "undefined" ? path : window.location.href,
  });
}

export function analyticsScripts(ga4?: string, gtm?: string) {
  const scripts: { src?: string; async?: boolean; children?: string }[] = [];
  if (ga4 && /^G-[A-Z0-9]+$/.test(ga4)) {
    scripts.push({ src: `https://www.googletagmanager.com/gtag/js?id=${ga4}`, async: true });
    scripts.push({
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4}',{send_page_view:false});`,
    });
  } else if (gtm && /^GTM-[A-Z0-9]+$/.test(gtm)) {
    scripts.push({
      children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`,
    });
  }
  return scripts;
}
