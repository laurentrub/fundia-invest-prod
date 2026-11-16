// Pays proposés sur la page /porteurs-de-projet, avec leur indicatif téléphonique.
// Partagé entre la page (src/pages/ProjectLeadCampaign.tsx) et la fonction api/project-lead.js.

export const COUNTRY_GROUPS = [
  {
    key: "uemoa",
    countries: [
      { code: "BJ", name: "Bénin", dial: "+229" },
      { code: "BF", name: "Burkina Faso", dial: "+226" },
      { code: "CI", name: "Côte d'Ivoire", dial: "+225" },
      { code: "GW", name: "Guinée-Bissau", dial: "+245" },
      { code: "ML", name: "Mali", dial: "+223" },
      { code: "NE", name: "Niger", dial: "+227" },
      { code: "SN", name: "Sénégal", dial: "+221" },
      { code: "TG", name: "Togo", dial: "+228" },
    ],
  },
  {
    key: "cemac",
    countries: [
      { code: "CM", name: "Cameroun", dial: "+237" },
      { code: "CF", name: "Centrafrique", dial: "+236" },
      { code: "CG", name: "Congo", dial: "+242" },
      { code: "GA", name: "Gabon", dial: "+241" },
      { code: "GQ", name: "Guinée équatoriale", dial: "+240" },
      { code: "TD", name: "Tchad", dial: "+235" },
    ],
  },
  {
    key: "africa",
    countries: [
      { code: "CD", name: "RD Congo", dial: "+243" },
      { code: "GH", name: "Ghana", dial: "+233" },
      { code: "GN", name: "Guinée", dial: "+224" },
      { code: "MA", name: "Maroc", dial: "+212" },
      { code: "MR", name: "Mauritanie", dial: "+222" },
      { code: "NG", name: "Nigeria", dial: "+234" },
    ],
  },
  {
    key: "diaspora",
    countries: [
      { code: "BE", name: "Belgique", dial: "+32" },
      { code: "CA", name: "Canada", dial: "+1" },
      { code: "FR", name: "France", dial: "+33" },
      { code: "CH", name: "Suisse", dial: "+41" },
    ],
  },
];

export const COUNTRIES = Object.fromEntries(
  COUNTRY_GROUPS.flatMap((group) => group.countries.map((country) => [country.code, country]))
);

// Numéro local : chiffres, espaces, points ou tirets, 6 à 14 chiffres au total
export const isValidLocalPhone = (value) =>
  /^[\d\s.-]+$/.test(value) && value.replace(/\D/g, "").length >= 6 && value.replace(/\D/g, "").length <= 14;
