import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  getConsent,
  loadMetaPixel,
  setConsent,
  OPEN_PREFERENCES_EVENT,
  type ConsentChoice,
} from "@/lib/cookieConsent";

export const CookieConsentBanner = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const existing = getConsent();
    if (existing === "accepted") loadMetaPixel();
    if (existing === null) setOpen(true);

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_PREFERENCES_EVENT, reopen);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, reopen);
  }, []);

  const choose = (choice: ConsentChoice) => {
    setConsent(choice);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("cookies.title")}
      className="fixed inset-x-0 bottom-0 z-[100] p-4 sm:p-6"
    >
      <div className="mx-auto max-w-3xl rounded-lg border bg-background p-5 shadow-2xl">
        <h2 className="mb-2 text-base font-semibold text-foreground">{t("cookies.title")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("cookies.text")}{" "}
          <Link to="/privacy" className="underline hover:text-foreground">
            {t("cookies.learnMore")}
          </Link>
        </p>
        {/* CNIL : refuser doit être aussi simple qu'accepter */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => choose("refused")}>
            {t("cookies.refuse")}
          </Button>
          <Button variant="outline" onClick={() => choose("accepted")}>
            {t("cookies.accept")}
          </Button>
        </div>
      </div>
    </div>
  );
};
