import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scroll to top on navigation, or to the #anchor when the URL has one. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    // Content may still be streaming in (Suspense), so retry briefly.
    let tries = 0;
    const timer = window.setInterval(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView();
        window.clearInterval(timer);
      } else if (++tries > 20) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);

  return null;
}
