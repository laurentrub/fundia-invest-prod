import { Resend } from "resend";
import { COUNTRIES, isValidLocalPhone } from "../src/lib/campaignCountries.js";

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
const fromName = process.env.RESEND_FROM_NAME || "Fundia Invest";
const leadInbox = process.env.PROJECT_LEAD_EMAIL || "contact@fundia-invest.com";

const PROJECT_TYPES = {
  infrastructure: "Infrastructures et transports",
  energy: "Énergie et transition climatique",
  agriculture: "Agriculture et transformation locale",
};

const AMOUNT_RANGES = {
  "under-50m": "Moins de 50 millions FCFA",
  "50m-500m": "50 à 500 millions FCFA",
  "500m-5b": "500 millions à 5 milliards FCFA",
  "over-5b": "Plus de 5 milliards FCFA",
};

const STAGES = {
  idea: "Idée / étude",
  launch: "En cours de lancement",
  active: "Déjà en activité",
};

// Adresse email stricte : pas d'espace, de chevrons, de virgule ni de retour à la ligne
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,24}$/;
// Noms : lettres (accents compris), espaces, apostrophes, tirets et points
const NAME_RE = /^[\p{L}][\p{L}\p{M}' .-]{1,99}$/u;
const URL_RE = /(https?:\/\/|www\.)\S+/gi;
const HTML_TAG_RE = /<\s*\/?\s*[a-z][^>]*>/i;
const UTM_RE = /^[\w.\-]{1,100}$/;

// Un humain met au moins quelques secondes à parcourir les 4 étapes
const MIN_FILL_MS = 4000;
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

// Mémoire par instance : complète la règle de pare-feu Vercel, ne la remplace pas
const hitsByIp = new Map();
const recentEmails = new Map();

// Lecture dans une liste fermée : ignore les propriétés héritées (__proto__, constructor…)
const pick = (list, key) => (typeof key === "string" && Object.hasOwn(list, key) ? list[key] : undefined);

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Retire les caractères de contrôle (dont \r et \n) d'un champ sur une ligne
const singleLine = (value, max) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

// Texte multiligne : on garde les retours à la ligne, on retire les autres caractères de contrôle
const multiLine = (value, max) =>
  typeof value === "string" ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim().slice(0, max) : "";

const isRateLimited = (ip, now) => {
  const hits = (hitsByIp.get(ip) || []).filter((time) => now - time < RATE_LIMIT.windowMs);
  hits.push(now);
  hitsByIp.set(ip, hits);
  if (hitsByIp.size > 5000) hitsByIp.clear();
  return hits.length > RATE_LIMIT.max;
};

const isDuplicate = (email, now) => {
  const last = recentEmails.get(email.toLowerCase());
  return Boolean(last && now - last < DUPLICATE_WINDOW_MS);
};

// Mémorisé seulement après un envoi réussi, pour qu'un visiteur puisse réessayer après une erreur
const rememberEmail = (email, now) => {
  if (recentEmails.size > 5000) recentEmails.clear();
  recentEmails.set(email.toLowerCase(), now);
};

// N'accepte que les envois faits depuis le site lui-même
const isSameOrigin = (req) => {
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};

// Réponse identique à un succès : le robot ne sait pas qu'il a été écarté
const silentlyIgnore = (res, reason) => {
  console.warn("project-lead ignored:", reason);
  return res.status(200).json({ ok: true });
};

export default async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  if (!String(req.headers["content-type"] || "").startsWith("application/json")) {
    return res.status(415).json({ error: "Unsupported Media Type" });
  }

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const now = Date.now();
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (isRateLimited(ip, now)) {
    return res.status(429).json({ error: "Too Many Requests" });
  }

  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};

  // Champ piège invisible : un humain le laisse vide, un robot le remplit
  if (body.website) return silentlyIgnore(res, "honeypot");

  // Formulaire rempli trop vite pour un humain
  const elapsedMs = Number(body.elapsedMs);
  if (!Number.isFinite(elapsedMs) || elapsedMs < MIN_FILL_MS) return silentlyIgnore(res, "too fast");

  // Les valeurs à choix sont vérifiées contre les listes : rien d'autre n'est accepté
  const projectType = pick(PROJECT_TYPES, body.projectType);
  const amountRange = pick(AMOUNT_RANGES, body.amountRange);
  const stage = pick(STAGES, body.projectStage);
  const country = pick(COUNTRIES, body.country);

  const lastName = singleLine(body.lastName, 100);
  const firstName = singleLine(body.firstName, 100);
  const email = singleLine(body.email, 200);
  const localPhone = singleLine(body.phone, 30);
  const message = multiLine(body.message, 1000);
  const utm = ["utm_source", "utm_medium", "utm_campaign"]
    .map((key) => singleLine(body[key], 100))
    .filter((value) => UTM_RE.test(value))
    .join(" / ");

  if (
    !projectType || !amountRange || !stage || !country ||
    !NAME_RE.test(lastName) || !NAME_RE.test(firstName) ||
    !EMAIL_RE.test(email) || !isValidLocalPhone(localPhone) ||
    body.consent !== true
  ) {
    return res.status(400).json({ error: "Invalid submission" });
  }

  // Description du projet obligatoire ; signes typiques de spam : balises HTML ou liens en nombre
  if (message.length < 50 || HTML_TAG_RE.test(message) || (message.match(URL_RE) || []).length > 2) {
    return res.status(400).json({ error: "Invalid submission" });
  }

  if (isDuplicate(email, now)) return silentlyIgnore(res, "duplicate");

  const fullName = `${firstName} ${lastName}`;
  const phone = `${country.dial} ${localPhone}`;

  const rows = [
    ["Projet", projectType],
    ["Montant recherché", amountRange],
    ["Avancement", stage],
    ["Nom", lastName],
    ["Prénom", firstName],
    ["Pays", country.name],
    ["Email", email],
    ["Téléphone", phone],
    ["Message", message],
    ["Source", utm || "Direct"],
  ];

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;color:#1e293b">
      <h2 style="color:#0b2a6b">Nouveau porteur de projet</h2>
      <table style="border-collapse:collapse;width:100%">
        ${rows
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;font-weight:bold;white-space:nowrap;vertical-align:top">${label}</td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:pre-wrap">${escapeHtml(value)}</td>
          </tr>`
          )
          .join("")}
      </table>
      <p style="color:#64748b;font-size:13px;margin-top:16px">
        Reçu via la page /porteurs-de-projet. Répondez directement à cet email pour écrire au porteur de projet.
      </p>
    </div>`;

  const text = rows.map(([label, value]) => `${label} : ${value}`).join("\n");

  try {
    const result = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: [leadInbox],
      replyTo: email,
      subject: `Nouveau porteur de projet — ${fullName}, ${country.name} (${amountRange})`,
      html,
      text,
    });

    if (result.error) {
      console.error("project-lead email error:", result.error);
      return res.status(502).json({ error: "Email could not be sent" });
    }

    rememberEmail(email, now);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("project-lead error:", e);
    return res.status(500).json({ error: "Server error" });
  }
};
