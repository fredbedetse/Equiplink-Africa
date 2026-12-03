import React from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Sparkles,
  MessageCircle,
  Megaphone,
  Smartphone,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SUBSCRIPTION_PLANS } from '../data/countries';
import {
  buildAdminWhatsAppUrl,
  convertAmount,
  formatCurrencyAmount,
  SUPPORTED_CURRENCIES,
} from '../utils/whatsapp';
import { localizePlanBadge } from '../utils/localize';

export default function PricingPage() {
  const { displayCurrency, setDisplayCurrency, language } = useMarketplace();

  const renderPrimaryPlanPrice = (usd) => {
    if (!usd) {
      return displayCurrency === 'USD' ? '$0' : `0 ${displayCurrency}`;
    }
    const converted = convertAmount(usd, 'USD', displayCurrency);
    return formatCurrencyAmount(converted, displayCurrency);
  };

  const formatSecondaryHint = (usd) => {
    if (!usd) return language === 'fr' ? 'Gratuit à vie' : 'Free forever';
    if (displayCurrency === 'USD') {
      const inBif = convertAmount(usd, 'USD', 'BIF');
      return `≈ ${new Intl.NumberFormat('en-US').format(inBif)} BIF / ${
        language === 'fr' ? 'mois' : 'mo'
      }`;
    }
    return `$${usd} USD / ${language === 'fr' ? 'mois' : 'mo'}`;
  };

  const getPlanWhatsAppUrl = (plan) => {
    const msg =
      language === 'fr'
        ? `Bonjour EquipLink Africa, je souhaite activer l'abonnement *${plan.nameFr} (${plan.priceUsd}$/mois)* pour mon entreprise d'équipements.`
        : `Hello EquipLink Africa Billing, I would like to activate the *${plan.name} ($${plan.priceUsd}/month)* plan for my equipment fleet.`;
    return buildAdminWhatsAppUrl(msg);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* 1. HERO HEADER */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>
            {language === 'fr'
              ? 'Zéro Commission sur Vos Locations & Ventes'
              : 'Zero Commission on Your Rentals & Sales'}
          </span>
        </span>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
          {language === 'fr'
            ? 'Des Tarifs Simples pour Rentabiliser Vos Machines'
            : 'Simple Plans That Keep Your Machinery Working'}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          {language === 'fr'
            ? 'Commencez gratuitement avec 2 machines, ou passez aux plans Vérifiés pour recevoir plus d’appels et de messages WhatsApp de chantiers sérieux.'
            : 'Start free with up to 2 machines, or upgrade for Verified Dealer badges, priority category ranking, and Featured Homepage placement.'}
        </p>

        {/* Currency Switcher Pill on Pricing Page */}
        <div className="pt-2 flex items-center justify-center gap-2">
          <span className="text-xs font-bold text-slate-500">
            {language === 'fr' ? 'Afficher les tarifs en :' : 'Show prices in:'}
          </span>
          <div className="inline-flex items-center bg-slate-200 p-1 rounded-xl gap-1">
            {['BIF', 'USD'].map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setDisplayCurrency(curr)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  displayCurrency === curr
                    ? 'bg-slate-950 text-amber-400 shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {curr === 'USD' ? 'USD ($)' : 'BIF (FBu)'}
              </button>
            ))}
            <select
              aria-label="Other EAC Currency"
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 px-2 py-1 focus:outline-none cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. 4 SUBSCRIPTION TIER CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isPopular = Boolean(plan.popular);
          const isFree = plan.priceUsd === 0;
          const featuresList =
            language === 'fr' ? plan.featuresFr : plan.features;

          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition ${
                isPopular
                  ? 'bg-slate-950 text-white border-2 border-amber-400 shadow-2xl xl:-translate-y-2'
                  : 'bg-white text-slate-900 border border-slate-200 shadow-xs hover:shadow-md'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow-xs whitespace-nowrap">
                  {language === 'fr' ? 'Le Plus Populaire' : 'Most Popular'}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold">
                    {language === 'fr' ? plan.nameFr : plan.name}
                  </h2>
                  {plan.badge && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isPopular
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {localizePlanBadge(plan.badge, language)}
                    </span>
                  )}
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-black">
                      {renderPrimaryPlanPrice(plan.priceUsd)}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        isPopular ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      / {language === 'fr' ? 'mois' : 'month'}
                    </span>
                  </div>
                  <div
                    className={`text-xs font-semibold mt-1 ${
                      isPopular ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {formatSecondaryHint(plan.priceUsd)}
                  </div>
                </div>

                <ul className="mt-6 pt-6 border-t border-slate-200/20 space-y-3 text-sm">
                  {featuresList.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isPopular ? 'text-amber-400' : 'text-emerald-600'
                        }`}
                      />
                      <span
                        className={
                          isPopular ? 'text-slate-200' : 'text-slate-700'
                        }
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {isFree ? (
                  <Link
                    to="/sell"
                    className="w-full inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-900 font-extrabold text-sm py-3.5 px-4 rounded-xl transition"
                  >
                    {language === 'fr'
                      ? 'Publier Gratuitement'
                      : 'Start Free Listing'}
                  </Link>
                ) : (
                  <a
                    href={getPlanWhatsAppUrl(plan)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 font-extrabold text-sm py-3.5 px-4 rounded-xl transition ${
                      isPopular
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md'
                        : 'bg-slate-950 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {language === 'fr'
                        ? `Activer ${plan.nameFr}`
                        : `Activate ${plan.name}`}
                    </span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. FEATURED EQUIPMENT & DEALER ADVERTISING ADD-ONS */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs">
        <div className="flex items-center gap-2.5 mb-2">
          <Megaphone className="w-5 h-5 text-amber-600" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
            {language === 'fr'
              ? 'Publicité & Visibilité Accélérée'
              : 'Featured & Dealer Advertising'}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {language === 'fr'
            ? 'Boostez une Machine Urgente ou Votre Marque Concessionnaire'
            : 'Boost Urgent Machinery or Promote Your Dealership'}
        </h2>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Featured Equipment Boost */}
          <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {language === 'fr'
                    ? 'Boost Machine « En Vedette »'
                    : 'Featured Equipment Boost'}
                </h3>
                <span className="text-lg font-black text-amber-800">
                  {displayCurrency === 'USD'
                    ? '$7'
                    : formatCurrencyAmount(
                        convertAmount(7, 'USD', displayCurrency),
                        displayCurrency
                      )}{' '}
                  / {language === 'fr' ? 'sem.' : 'week'}
                </span>
              </div>
              <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                {language === 'fr'
                  ? 'Épinglez votre pelle, camion benne ou groupe électrogène tout en haut de sa catégorie et sur la page d’accueil avec une bordure Or haute visibilité.'
                  : 'Pin your excavator, dump truck, or generator to the Homepage Featured showcase and top of category search results with a high-contrast gold border.'}
              </p>
            </div>

            <a
              href={buildAdminWhatsAppUrl(
                language === 'fr'
                  ? 'Bonjour EquipLink Africa, je souhaite booster une machine « En Vedette » (7$/semaine).'
                  : 'Hello EquipLink Africa, I want to boost a listing with Featured Equipment Advertising ($7/week).'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm py-3 px-5 rounded-xl self-start transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {language === 'fr'
                  ? 'Booster une Annonce sur WhatsApp'
                  : 'Boost a Machine via WhatsApp'}
              </span>
            </a>
          </div>

          {/* Dealer Banner Advertising */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {language === 'fr'
                    ? 'Bannière Concessionnaire & Pièces OEM'
                    : 'Dealer & Spare Parts Banner Ad'}
                </h3>
                <span className="text-lg font-black text-slate-900">
                  {displayCurrency === 'USD'
                    ? '$35'
                    : formatCurrencyAmount(
                        convertAmount(35, 'USD', displayCurrency),
                        displayCurrency
                      )}{' '}
                  / {language === 'fr' ? 'mois' : 'mo'}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {language === 'fr'
                  ? 'Idéal pour les importateurs d’engins, vendeurs de pneus génie civil, lubrifiants, batteries et pièces détachées souhaitant toucher les entreprises BTP.'
                  : 'Ideal for heavy machinery importers, OTR tire suppliers, hydraulic service workshops, and spare parts distributors targeting active contractors.'}
              </p>
            </div>

            <a
              href={buildAdminWhatsAppUrl(
                language === 'fr'
                  ? 'Bonjour EquipLink Africa, je souhaite réserver une Bannière Publicitaire Concessionnaire (35$/mois).'
                  : 'Hello EquipLink Africa, I want to book a Dealer Banner Advertisement ($35/month).'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm py-3 px-5 rounded-xl self-start transition"
            >
              <MessageCircle className="w-4 h-4 text-amber-400" />
              <span>
                {language === 'fr'
                  ? 'Réserver un Espace Publicitaire'
                  : 'Reserve Dealer Ad Slot'}
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* 4. LOCAL MOBILE MONEY & BANK ACTIVATION WORKFLOW */}
      <section className="bg-slate-950 text-white rounded-3xl p-6 sm:p-10 border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Smartphone className="w-4 h-4" />
              <span>
                {language === 'fr'
                  ? 'Paiement Local Sans Carte Bancaire Complexe'
                  : 'Easy Local Mobile Money & Bank Activation'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {language === 'fr'
                ? 'Activez Votre Abonnement en 5 Minutes par Mobile Money'
                : 'Activate Your Plan in Minutes Using Local Mobile Money'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {language === 'fr'
                ? 'Pas besoin de carte Visa internationale. Cliquez sur le plan choisi, recevez nos coordonnées officielles sur WhatsApp, et votre badge Vérifié est activé dès réception.'
                : 'No international credit card required. Tap your chosen plan to open WhatsApp with our team, pay via local Mobile Money or bank transfer, and get verified immediately.'}
            </p>
          </div>

          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs sm:text-sm">
            <div className="font-extrabold text-amber-400 uppercase tracking-wider text-xs">
              {language === 'fr'
                ? 'Moyens de Paiement Acceptés'
                : 'Supported Regional Payment Methods'}
            </div>
            <div className="space-y-2 text-slate-200">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span>🇧🇮 Burundi</span>
                <span className="font-bold">Lumicash • Ecocash • BANCOBU / CRDB</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span>
                  🇷🇼 Rwanda & 🇺🇬 {language === 'fr' ? 'Ouganda' : 'Uganda'}
                </span>
                <span className="font-bold">MTN MoMo • Airtel Money • KCB</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span>
                  🇰🇪 Kenya & 🇹🇿 {language === 'fr' ? 'Tanzanie' : 'Tanzania'}
                </span>
                <span className="font-bold">M-Pesa • Tigo Pesa • Equity / KCB</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SELLER FAQ */}
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-center gap-2 text-slate-900">
          <HelpCircle className="w-5 h-5 text-amber-500" />
          <h2 className="text-2xl font-extrabold text-center">
            {language === 'fr' ? 'Questions Fréquentes' : 'Frequently Asked Questions'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              {language === 'fr'
                ? 'EquipLink prend-il une commission sur la location ?'
                : 'Does EquipLink take a commission on rentals or sales?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              {language === 'fr'
                ? 'Non, 0% de commission. Les clients vous contactent en direct sur votre WhatsApp et vous négociez librement vos contrats.'
                : 'No — 0% commission. Contractors contact your WhatsApp or phone number directly, and you keep 100% of every rental or sale.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              {language === 'fr'
                ? 'Comment obtenir le badge Vendeur Vérifié ?'
                : 'How do I earn the Verified Seller or Official Dealer badge?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              {language === 'fr'
                ? 'Avec tout plan dès 10$/mois après vérification rapide de votre numéro WhatsApp et d’une photo réelle de vos machines ou registre NIF/RC.'
                : 'Included on Starter ($10), Pro ($25), and Enterprise ($49) plans once our team confirms your active WhatsApp line and yard/NIF details.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
