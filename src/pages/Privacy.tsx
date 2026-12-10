import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { openCookiePreferences } from "@/lib/cookieConsent";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="py-16 bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Politique de Confidentialité</h1>
          <p className="text-xl max-w-2xl mx-auto text-primary-foreground/90">
            Comment nous collectons, utilisons et protégeons vos données personnelles
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="p-8 mb-6">
            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-bold text-foreground mb-4">1. Introduction</h2>
              <p className="text-foreground leading-relaxed mb-4">
                Le site <strong>fundia-invest.com</strong> est la propriété de <strong>HEDGE FUNDS INVESTMENT MANAGEMENT LIMITED</strong> (numéro d'entreprise 03591241, FRN 449528), dont le siège social est situé C/O WAYSTONE MANAGEMENT (UK) LIMITED, 3rd Floor, Central Square, 29 Wellington Street, Leeds, LS1 4DL, Royaume-Uni.
              </p>
              <p className="text-foreground leading-relaxed mb-6">
                HEDGE FUNDS INVESTMENT MANAGEMENT LIMITED ("nous", "notre" ou "nos") s'engage à protéger et à respecter votre vie privée.
                Cette politique de confidentialité explique comment nous collectons, utilisons, partageons et
                protégeons vos informations personnelles lorsque vous utilisez notre site web et nos services.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">2. Informations que nous collectons</h2>
              <p className="text-foreground leading-relaxed mb-3">
                Nous collectons plusieurs types d'informations pour vous fournir et améliorer nos services :
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-6">
                <li><strong>Informations d'identification :</strong> Nom, prénom, date de naissance, adresse email, numéro de téléphone, adresse postale</li>
                <li><strong>Informations financières :</strong> Revenus, situation professionnelle, informations bancaires, historique de crédit</li>
                <li><strong>Données de navigation :</strong> Adresse IP, type de navigateur, pages visitées, durée des visites</li>
                <li><strong>Documents justificatifs :</strong> Pièce d'identité, justificatifs de revenus, relevés bancaires</li>
              </ul>

              <h2 className="text-2xl font-bold text-foreground mb-4">3. Comment nous utilisons vos informations</h2>
              <p className="text-foreground leading-relaxed mb-3">
                Nous utilisons les informations collectées pour :
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-6">
                <li>Traiter vos demandes de crédit et évaluer votre éligibilité</li>
                <li>Vous mettre en relation avec nos partenaires financiers</li>
                <li>Communiquer avec vous concernant votre demande</li>
                <li>Améliorer nos services et votre expérience utilisateur</li>
                <li>Respecter nos obligations légales et réglementaires</li>
                <li>Prévenir la fraude et assurer la sécurité de notre plateforme</li>
              </ul>

              <h2 className="text-2xl font-bold text-foreground mb-4">4. Partage de vos informations</h2>
              <p className="text-foreground leading-relaxed mb-3">
                Nous pouvons partager vos informations avec :
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-6">
                <li><strong>Partenaires financiers :</strong> Lorsque vous acceptez une offre de crédit, nous partageons vos informations avec l'établissement prêteur</li>
                <li><strong>Prestataires de services :</strong> Pour l'hébergement, l'analyse de données, la vérification d'identité et la prévention de la fraude</li>
                <li><strong>Meta Platforms Ireland Limited :</strong> Uniquement si vous avez accepté les cookies de mesure publicitaire (voir section 7)</li>
                <li><strong>Autorités légales :</strong> Si requis par la loi ou pour protéger nos droits</li>
              </ul>
              <p className="text-foreground leading-relaxed mb-6">
                Nous ne vendons jamais vos données personnelles à des tiers.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">5. Sécurité de vos données</h2>
              <p className="text-foreground leading-relaxed mb-6">
                Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour 
                protéger vos informations personnelles contre tout accès non autorisé, modification, divulgation 
                ou destruction. Cela inclut le cryptage SSL 256 bits, des pare-feu, des contrôles d'accès stricts 
                et une surveillance continue de nos systèmes.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">6. Vos droits (RGPD)</h2>
              <p className="text-foreground leading-relaxed mb-3">
                Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez des droits suivants :
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-6">
                <li><strong>Droit d'accès :</strong> Obtenir une copie de vos données personnelles</li>
                <li><strong>Droit de rectification :</strong> Corriger des données inexactes ou incomplètes</li>
                <li><strong>Droit à l'effacement :</strong> Demander la suppression de vos données</li>
                <li><strong>Droit à la limitation :</strong> Restreindre le traitement de vos données</li>
                <li><strong>Droit à la portabilité :</strong> Recevoir vos données dans un format structuré</li>
                <li><strong>Droit d'opposition :</strong> Vous opposer au traitement de vos données</li>
                <li><strong>Droit de retrait du consentement :</strong> Retirer votre consentement à tout moment</li>
              </ul>
              <p className="text-foreground leading-relaxed mb-6">
                Pour exercer ces droits, contactez-nous via ce <a href="/contact" className="text-primary hover:underline font-medium">formulaire</a>.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">7. Cookies et technologies similaires</h2>
              <p className="text-foreground leading-relaxed mb-4">
                Lors de votre visite, des informations peuvent être lues ou enregistrées sur votre appareil
                (cookies, stockage local du navigateur). Nous distinguons deux catégories.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3">7.1 Traceurs strictement nécessaires (sans consentement)</h3>
              <p className="text-foreground leading-relaxed mb-3">
                Ces traceurs sont indispensables au fonctionnement du site et ne peuvent pas être désactivés :
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-6">
                <li><strong>Session de connexion :</strong> maintient votre connexion à votre espace client (jusqu'à la déconnexion)</li>
                <li><strong>Langue :</strong> mémorise la langue d'affichage choisie</li>
                <li><strong>Choix en matière de cookies :</strong> mémorise votre acceptation ou votre refus pendant 6 mois</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3">7.2 Mesure publicitaire — pixel Meta (avec votre consentement)</h3>
              <p className="text-foreground leading-relaxed mb-3">
                Uniquement si vous cliquez sur « Tout accepter », nous chargeons le pixel Meta, un outil fourni par
                <strong> Meta Platforms Ireland Limited</strong> (Facebook, Instagram). Il nous permet de mesurer
                l'efficacité de nos publicités diffusées sur ces réseaux, par exemple de savoir combien de visiteurs
                arrivent sur notre site après avoir vu une annonce.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-foreground mb-4">
                <li><strong>Données transmises à Meta :</strong> pages consultées, adresse IP, informations techniques sur votre navigateur et votre appareil, identifiants de cookies (notamment <code>_fbp</code>)</li>
                <li><strong>Durée de vie du cookie :</strong> 90 jours au maximum</li>
                <li><strong>Base légale :</strong> votre consentement (article 6.1.a du RGPD)</li>
                <li><strong>Responsabilité :</strong> pour la collecte et la transmission de ces données, nous agissons en tant que responsables conjoints avec Meta ; Meta est seul responsable de l'utilisation qu'il en fait ensuite, décrite dans sa <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">politique de confidentialité</a></li>
              </ul>
              <p className="text-foreground leading-relaxed mb-4">
                Si vous refusez, le pixel Meta n'est jamais chargé et aucune donnée n'est transmise à Meta.
                Le site fonctionne exactement de la même manière, que vous acceptiez ou refusiez.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3">7.3 Modifier votre choix</h3>
              <p className="text-foreground leading-relaxed mb-6">
                Vous pouvez changer d'avis à tout moment en cliquant sur{" "}
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="text-primary hover:underline font-medium"
                >
                  Gestion des cookies
                </button>{" "}
                (lien également présent en bas de chaque page). Votre choix est conservé 6 mois, après quoi il vous
                sera demandé à nouveau. Vous pouvez aussi supprimer les cookies depuis les réglages de votre navigateur.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">8. Conservation des données</h2>
              <p className="text-foreground leading-relaxed mb-6">
                Nous conservons vos données personnelles aussi longtemps que nécessaire pour fournir nos services 
                et respecter nos obligations légales. Les données des demandes de crédit sont généralement conservées 
                pendant 5 ans conformément aux exigences réglementaires.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">9. Transferts internationaux</h2>
              <p className="text-foreground leading-relaxed mb-6">
                Vos données sont principalement stockées et traitées au sein de l'Union Européenne. Si nous devons 
                transférer vos données en dehors de l'UE, nous nous assurons que des garanties appropriées sont en 
                place conformément au RGPD.
              </p>
              <p className="text-foreground leading-relaxed mb-6">
                Les données collectées par le pixel Meta, si vous l'avez accepté, peuvent être transférées aux
                États-Unis vers Meta Platforms, Inc. Ce transfert est encadré par le cadre de protection des données
                UE–États-Unis (Data Privacy Framework), auquel Meta Platforms, Inc. a adhéré, et par les clauses
                contractuelles types de la Commission européenne.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">10. Modifications de cette politique</h2>
              <p className="text-foreground leading-relaxed mb-6">
                Nous pouvons mettre à jour cette politique de confidentialité périodiquement. Nous vous informerons 
                de tout changement significatif par email ou via une notification sur notre site. Nous vous encourageons 
                à consulter régulièrement cette page pour rester informé.
              </p>

              <h2 className="text-2xl font-bold text-foreground mb-4">11. Contact</h2>
              <p className="text-foreground leading-relaxed mb-6">
                Pour toute question concernant cette politique de confidentialité ou le traitement de vos données personnelles, contactez-nous via ce <a href="/contact" className="text-primary hover:underline font-medium">formulaire</a>.
              </p>
              <p className="text-foreground leading-relaxed">
                Vous avez également le droit de déposer une plainte auprès de l'autorité de contrôle compétente. Au Royaume-Uni, il s'agit de l'<strong>Information Commissioner's Office (ICO)</strong> — ico.org.uk.
              </p>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Privacy;
