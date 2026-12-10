import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Le code de base du pixel Meta (index.html) n'envoie un PageView qu'au
 * chargement initial. Comme le site est une SPA, on en envoie un à chaque
 * changement de route ensuite.
 */
export const MetaPixelPageView = () => {
  const { pathname } = useLocation();
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false; // déjà compté par index.html
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  return null;
};
