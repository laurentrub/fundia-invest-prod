import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { COUNTRIES, COUNTRY_GROUPS, isValidLocalPhone } from "@/lib/campaignCountries.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Handshake,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { trackMetaEvent } from "@/lib/cookieConsent";

type Choice = { value: string; icon?: LucideIcon };

const PROJECT_TYPES: Choice[] = [
  { value: "infrastructure", icon: Truck },
  { value: "energy", icon: Zap },
  { value: "agriculture", icon: Sprout },
];

// Montants en francs CFA
const AMOUNT_RANGES: Choice[] = [
  { value: "under-50m" },
  { value: "50m-500m" },
  { value: "500m-5b" },
  { value: "over-5b" },
];

const STAGES: Choice[] = [
  { value: "idea", icon: Search },
  { value: "launch", icon: Rocket },
  { value: "active", icon: Building2 },
];

const CHOICE_STEPS = [
  { field: "projectType", options: PROJECT_TYPES, key: "projectType" },
  { field: "amountRange", options: AMOUNT_RANGES, key: "amount" },
  { field: "projectStage", options: STAGES, key: "stage" },
] as const;

const TOTAL_STEPS = CHOICE_STEPS.length + 1;

type Answers = {
  projectType: string;
  amountRange: string;
  projectStage: string;
  lastName: string;
  firstName: string;
  country: string;
  email: string;
  emailConfirm: string;
  phone: string;
  phoneConfirm: string;
  message: string;
};

const EMPTY_ANSWERS: Answers = {
  projectType: "",
  amountRange: "",
  projectStage: "",
  lastName: "",
  firstName: "",
  country: "",
  email: "",
  emailConfirm: "",
  phone: "",
  phoneConfirm: "",
  message: "",
};

// Mêmes règles que api/project-lead.js
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,24}$/;
const NAME_RE = /^[\p{L}][\p{L}\p{M}' .-]{1,99}$/u;
const URL_RE = /(https?:\/\/|www\.)\S+/gi;
const HTML_TAG_RE = /<\s*\/?\s*[a-z][^>]*>/i;
const MIN_MESSAGE_LENGTH = 50;

// Le champ de confirmation doit être ressaisi : on bloque le copier-coller
const blockPaste = (e: React.ClipboardEvent) => e.preventDefault();

const ProjectLeadCampaign = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Answers, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  // Sert à écarter les robots qui remplissent le formulaire instantanément
  const [startedAt] = useState(() => Date.now());

  const digitsOnly = (value: string) => value.replace(/\D/g, "");

  const contactSchema = z
    .object({
      lastName: z.string().trim().min(2, t("campaign.form.errors.lastName")).regex(NAME_RE, t("campaign.form.errors.name")),
      firstName: z.string().trim().min(2, t("campaign.form.errors.firstName")).regex(NAME_RE, t("campaign.form.errors.name")),
      country: z.string().refine((code) => Object.prototype.hasOwnProperty.call(COUNTRIES, code), t("campaign.form.errors.country")),
      email: z.string().trim().regex(EMAIL_RE, t("campaign.form.errors.email")),
      emailConfirm: z.string().trim(),
      phone: z.string().trim().refine(isValidLocalPhone, t("campaign.form.errors.phone")),
      phoneConfirm: z.string().trim(),
      message: z
        .string()
        .trim()
        .min(MIN_MESSAGE_LENGTH, t("campaign.form.errors.messageRequired", { count: MIN_MESSAGE_LENGTH }))
        .max(1000, t("campaign.form.errors.message"))
        .refine((m) => !HTML_TAG_RE.test(m) && (m.match(URL_RE) || []).length <= 2, t("campaign.form.errors.messageSpam")),
    })
    .refine((d) => d.email.toLowerCase() === d.emailConfirm.toLowerCase(), {
      path: ["emailConfirm"],
      message: t("campaign.form.errors.emailMismatch"),
    })
    .refine((d) => digitsOnly(d.phone) === digitsOnly(d.phoneConfirm), {
      path: ["phoneConfirm"],
      message: t("campaign.form.errors.phoneMismatch"),
    });

  const selectedCountry = COUNTRIES[answers.country];

  const scrollToForm = () => {
    document.getElementById("formulaire")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const choose = (field: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    // Petite pause pour que la sélection soit visible avant de passer à la carte suivante
    window.setTimeout(() => setStep((s) => Math.min(s + 1, TOTAL_STEPS)), 180);
  };

  const updateField = (field: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = contactSchema.safeParse(answers);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof Answers, string>> = {};
      parsed.error.errors.forEach((err) => {
        const field = err.path[0] as keyof Answers;
        if (field && !fieldErrors[field]) fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!consent) {
      toast({ variant: "destructive", title: t("campaign.form.errors.consent") });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/project-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectType: answers.projectType,
          amountRange: answers.amountRange,
          projectStage: answers.projectStage,
          lastName: parsed.data.lastName,
          firstName: parsed.data.firstName,
          country: parsed.data.country,
          email: parsed.data.email,
          phone: parsed.data.phone,
          message: parsed.data.message,
          consent: true,
          website: honeypot,
          elapsedMs: Date.now() - startedAt,
          utm_source: searchParams.get("utm_source"),
          utm_medium: searchParams.get("utm_medium"),
          utm_campaign: searchParams.get("utm_campaign"),
        }),
      });
      if (response.status === 429) {
        toast({ variant: "destructive", title: t("common.error"), description: t("campaign.form.errors.tooMany") });
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      trackMetaEvent("Lead", { content_name: "porteurs-de-projet" });
      setSubmitted(true);
      scrollToForm();
    } catch (error) {
      console.error("Error submitting project lead:", error);
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("campaign.form.errors.submit"),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const benefits = [
    { icon: Users, key: "network" },
    { icon: Clock, key: "fast" },
    { icon: Handshake, key: "free" },
    { icon: ShieldCheck, key: "support" },
  ];

  const howSteps = ["present", "call", "match"];
  const faqItems = ["cost", "commitment", "eligible", "delay"];
  const currentChoice = CHOICE_STEPS[step - 1];

  return (
    <div className="min-h-screen bg-background">
      {/* Bandeau minimal : pas de menu, pour garder le visiteur sur le formulaire */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-hero rounded-lg">
              <span className="text-lg font-bold text-primary-foreground">FI</span>
            </div>
            <span className="text-xl font-bold text-foreground">Fundia Invest</span>
          </div>
          {!submitted && (
            <Button size="sm" onClick={scrollToForm} className="hidden sm:inline-flex">
              {t("campaign.hero.cta")}
            </Button>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4 text-accent" />
              {t("campaign.hero.badge")}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              {t("campaign.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/85 mb-8 max-w-xl">
              {t("campaign.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" variant="secondary" onClick={scrollToForm} className="bg-gradient-accent text-accent-foreground hover:opacity-90 border-0">
                {t("campaign.hero.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/80">
              {["free", "time", "noAccount"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  {t(`campaign.hero.reassurance.${item}`)}
                </li>
              ))}
            </ul>
          </div>

          {/* Formulaire à cartes */}
          <div id="formulaire" className="scroll-mt-24">
            <Card className="p-6 md:p-8 shadow-xl text-foreground">
              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-success/15 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="h-9 w-9 text-success" />
                  </div>
                  <h2 className="text-2xl font-bold mb-3">
                    {t("campaign.form.success.title", { name: answers.firstName.trim() })}
                  </h2>
                  <p className="text-muted-foreground">{t("campaign.form.success.desc")}</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3 text-sm text-muted-foreground">
                    <span>{t("campaign.form.stepOf", { step, total: TOTAL_STEPS })}</span>
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep((s) => s - 1)}
                        className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        {t("campaign.form.back")}
                      </button>
                    )}
                  </div>
                  <Progress value={(step / TOTAL_STEPS) * 100} className="h-1.5 mb-6" />

                  {currentChoice ? (
                    <div key={currentChoice.field} className="animate-in fade-in slide-in-from-right-4 duration-300">
                      <h2 className="text-xl md:text-2xl font-bold mb-5">
                        {t(`campaign.form.${currentChoice.key}.question`)}
                      </h2>
                      <div
                        role="radiogroup"
                        className={cn(
                          "grid gap-3",
                          currentChoice.options.length === 3 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                        )}
                      >
                        {currentChoice.options.map(({ value, icon: Icon }) => {
                          const selected = answers[currentChoice.field] === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => choose(currentChoice.field, value)}
                              className={cn(
                                "flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all hover:border-accent hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                selected ? "border-accent bg-accent/10" : "border-border bg-card"
                              )}
                            >
                              {Icon && <Icon className={cn("h-6 w-6 shrink-0", selected ? "text-accent" : "text-primary")} />}
                              <span className="block font-semibold text-sm md:text-base">
                                {t(`campaign.form.${currentChoice.key}.options.${value}`)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                      <h2 className="text-xl md:text-2xl font-bold mb-1">{t("campaign.form.contact.question")}</h2>
                      <p className="text-sm text-muted-foreground mb-2">{t("campaign.form.contact.hint")}</p>

                      {/* Champ piège anti-robot, invisible pour les visiteurs */}
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        className="hidden"
                      />

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="lead-last-name">{t("campaign.form.contact.lastName")} *</Label>
                          <Input
                            id="lead-last-name"
                            autoComplete="family-name"
                            value={answers.lastName}
                            onChange={(e) => updateField("lastName", e.target.value)}
                            className="mt-1"
                          />
                          {errors.lastName && <p className="text-sm text-destructive mt-1">{errors.lastName}</p>}
                        </div>
                        <div>
                          <Label htmlFor="lead-first-name">{t("campaign.form.contact.firstName")} *</Label>
                          <Input
                            id="lead-first-name"
                            autoComplete="given-name"
                            value={answers.firstName}
                            onChange={(e) => updateField("firstName", e.target.value)}
                            className="mt-1"
                          />
                          {errors.firstName && <p className="text-sm text-destructive mt-1">{errors.firstName}</p>}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="lead-country">{t("campaign.form.contact.country")} *</Label>
                        <Select value={answers.country} onValueChange={(value) => updateField("country", value)}>
                          <SelectTrigger id="lead-country" className="mt-1">
                            <SelectValue placeholder={t("campaign.form.contact.countryPlaceholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            {COUNTRY_GROUPS.map((group) => (
                              <SelectGroup key={group.key}>
                                <SelectLabel>{t(`campaign.form.contact.countryGroups.${group.key}`)}</SelectLabel>
                                {group.countries.map((country) => (
                                  <SelectItem key={country.code} value={country.code}>
                                    {country.name} ({country.dial})
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.country && <p className="text-sm text-destructive mt-1">{errors.country}</p>}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="lead-email">{t("campaign.form.contact.email")} *</Label>
                          <Input
                            id="lead-email"
                            type="email"
                            autoComplete="email"
                            value={answers.email}
                            onChange={(e) => updateField("email", e.target.value)}
                            className="mt-1"
                          />
                          {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
                        </div>
                        <div>
                          <Label htmlFor="lead-email-confirm">{t("campaign.form.contact.emailConfirm")} *</Label>
                          <Input
                            id="lead-email-confirm"
                            type="email"
                            autoComplete="off"
                            onPaste={blockPaste}
                            value={answers.emailConfirm}
                            onChange={(e) => updateField("emailConfirm", e.target.value)}
                            className="mt-1"
                          />
                          {errors.emailConfirm && <p className="text-sm text-destructive mt-1">{errors.emailConfirm}</p>}
                        </div>
                      </div>

                      {selectedCountry && (
                        <div className="grid sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                          <div>
                            <Label htmlFor="lead-phone">{t("campaign.form.contact.phone")} *</Label>
                            <div className="mt-1 flex">
                              <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
                                {selectedCountry.dial}
                              </span>
                              <Input
                                id="lead-phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel-national"
                                value={answers.phone}
                                onChange={(e) => updateField("phone", e.target.value)}
                                className="rounded-l-none"
                              />
                            </div>
                            {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
                          </div>
                          <div>
                            <Label htmlFor="lead-phone-confirm">{t("campaign.form.contact.phoneConfirm")} *</Label>
                            <div className="mt-1 flex">
                              <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
                                {selectedCountry.dial}
                              </span>
                              <Input
                                id="lead-phone-confirm"
                                type="tel"
                                inputMode="tel"
                                autoComplete="off"
                                onPaste={blockPaste}
                                value={answers.phoneConfirm}
                                onChange={(e) => updateField("phoneConfirm", e.target.value)}
                                className="rounded-l-none"
                              />
                            </div>
                            {errors.phoneConfirm && <p className="text-sm text-destructive mt-1">{errors.phoneConfirm}</p>}
                          </div>
                        </div>
                      )}

                      <div>
                        <Label htmlFor="lead-message">{t("campaign.form.contact.message")} *</Label>
                        <Textarea
                          id="lead-message"
                          rows={3}
                          maxLength={1000}
                          placeholder={t("campaign.form.contact.messagePlaceholder")}
                          value={answers.message}
                          onChange={(e) => updateField("message", e.target.value)}
                          className="mt-1"
                        />
                        {errors.message && <p className="text-sm text-destructive mt-1">{errors.message}</p>}
                      </div>

                      <div className="flex items-start gap-2">
                        <Checkbox
                          id="lead-consent"
                          checked={consent}
                          onCheckedChange={(checked) => setConsent(checked === true)}
                          className="mt-1"
                        />
                        <Label htmlFor="lead-consent" className="text-sm font-normal leading-snug text-muted-foreground">
                          {t("campaign.form.contact.consentPrefix")}{" "}
                          <Link to="/privacy" target="_blank" className="text-primary hover:underline">
                            {t("campaign.form.contact.consentLink")}
                          </Link>
                          . *
                        </Label>
                      </div>

                      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? t("campaign.form.sending") : t("campaign.form.submit")}
                      </Button>

                      <p className="text-xs text-muted-foreground italic">{t("apply.step4.creditWarning")}</p>
                    </form>
                  )}
                </>
              )}
            </Card>
          </div>
        </div>
      </section>

      {/* Bénéfices */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("campaign.benefits.title")}</h2>
            <p className="text-lg text-muted-foreground">{t("campaign.benefits.subtitle")}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map(({ icon: Icon, key }) => (
              <Card key={key} className="p-6 bg-gradient-card">
                <div className="w-12 h-12 bg-gradient-accent rounded-lg flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-accent-foreground" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{t(`campaign.benefits.items.${key}.title`)}</h3>
                <p className="text-muted-foreground text-sm">{t(`campaign.benefits.items.${key}.desc`)}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-16 md:py-20 bg-muted/40">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-center mb-12">{t("campaign.how.title")}</h2>
          <ol className="grid md:grid-cols-3 gap-8">
            {howSteps.map((key, index) => (
              <li key={key} className="text-center">
                <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground text-xl font-bold flex items-center justify-center mx-auto mb-4">
                  {index + 1}
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{t(`campaign.how.steps.${key}.title`)}</h3>
                <p className="text-muted-foreground">{t(`campaign.how.steps.${key}.desc`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-center mb-10">{t("campaign.faq.title")}</h2>
          <div className="space-y-4">
            {faqItems.map((key) => (
              <Card key={key} className="p-6">
                <h3 className="font-bold text-foreground mb-2">{t(`campaign.faq.items.${key}.q`)}</h3>
                <p className="text-muted-foreground">{t(`campaign.faq.items.${key}.a`)}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-16 bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("campaign.finalCta.title")}</h2>
          <p className="text-lg text-primary-foreground/85 mb-8">{t("campaign.finalCta.subtitle")}</p>
          <Button size="lg" onClick={scrollToForm} className="bg-gradient-accent text-accent-foreground hover:opacity-90">
            {t("campaign.hero.cta")}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Pied de page minimal : mentions obligatoires uniquement */}
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
          <div className="flex gap-4">
            <Link to="/mentions-legales" target="_blank" className="hover:text-foreground">{t("campaign.footer.legal")}</Link>
            <Link to="/privacy" target="_blank" className="hover:text-foreground">{t("campaign.footer.privacy")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProjectLeadCampaign;
