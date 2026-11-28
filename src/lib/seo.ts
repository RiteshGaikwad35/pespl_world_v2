import { useEffect } from "react";

type SeoOptions = { title: string; description: string; noindex?: boolean };

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Sets the document title and meta tags for the current page (client-side SEO). */
export function useSeo({ title, description, noindex = false }: SeoOptions) {
  useEffect(() => {
    const full = `${title} | PESPL`;
    document.title = full;
    setMeta("name", "description", description);
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", "website");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "robots", noindex ? "noindex" : "index, follow");
  }, [title, description, noindex]);
}
