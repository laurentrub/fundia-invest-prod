/**
 * Consentement cookies (RGPD / recommandations CNIL).
 * Le pixel Meta n'est chargé qu'après acceptation explicite.
 * Le choix est conservé 6 mois, puis redemandé.
 */

export type ConsentChoice = "accepted" | "refused";

const STORAGE_KEY = "fundia-cookie-consent";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 182; // ~6 mois
const META_PIXEL_ID = "4697442647250031";
export const OPEN_PREFERENCES_EVENT = "fundia:open-cookie-preferences";

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
    _fbq?: unknown;
  }
}

export function getConsent(): ConsentChoice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { choice, at } = JSON.parse(raw) as { choice: ConsentChoice; at: number };
    if (Date.now() - at > MAX_AGE_MS) return null;
    return choice === "accepted" || choice === "refused" ? choice : null;
  } catch {
    return null;
  }
}

export function setConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    /* stockage indisponible : le choix vaut pour la session */
  }
  if (choice === "accepted") {
    loadMetaPixel();
  } else if (window.fbq) {
    // Pixel déjà chargé dans cette page : on révoque son consentement
    window.fbq("consent", "revoke");
  }
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
}

let pixelLoaded = false;

/** Code de base du pixel Meta, injecté seulement après consentement. */
export function loadMetaPixel() {
  if (pixelLoaded) {
    window.fbq?.("consent", "grant");
    return;
  }
  pixelLoaded = true;
  /* eslint-disable */
  // prettier-ignore
  (function(f: any,b: any,e: any,v: any,n?: any,t?: any,s?: any)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)})(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq!("init", META_PIXEL_ID);
  window.fbq!("track", "PageView");
}

export function isMetaPixelLoaded() {
  return pixelLoaded;
}

/**
 * Envoie un événement standard au pixel Meta (Lead, Contact…).
 * Ne fait rien si le visiteur n'a pas accepté les cookies.
 * Aucune donnée personnelle n'est transmise.
 */
export function trackMetaEvent(event: string, params?: Record<string, string | number>) {
  if (!pixelLoaded) return;
  window.fbq?.("track", event, params);
}
