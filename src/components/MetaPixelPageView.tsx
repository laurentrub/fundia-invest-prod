import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { isMetaPixelLoaded } from "@/lib/cookieConsent";

/**
 * Le site est une SPA : le pixel n'envoie un PageView qu'à son chargement.
 * On en envoie un à chaque changement de route ensuite — uniquement si le
 * visiteur a accepté les cookies (pixel chargé).
 */
export const MetaPixelPageView = () => {
  const { pathname } = useLocation();
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false; // compté au chargement du pixel
      return;
    }
    if (isMetaPixelLoaded()) window.fbq?.("track", "PageView");
  }, [pathname]);

  return null;
};
