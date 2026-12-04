import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Building2,
  MapPin,
  MessageCircle,
  Phone,
  Award,
  BadgeCheck,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { sanitizeWhatsAppNumber } from '../utils/whatsapp';
import {
  localizeCountry,
  localizeSellerBio,
  localizeSellerName,
} from '../utils/localize';
import EquipmentCard from '../components/EquipmentCard';

function TierBadge({ tier, language }) {
  if (tier === 'ENTERPRISE') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
        <Award className="w-3.5 h-3.5 text-amber-600" />
        {language === 'fr' ? 'Concessionnaire Officiel' : 'Official Dealer'}
      </span>
    );
  }
  if (tier === 'PRO') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200">
        <BadgeCheck className="w-3.5 h-3.5 text-blue-600" />
        {language === 'fr' ? 'Flotte Professionnelle' : 'Pro Fleet Partner'}
      </span>
    );
  }
  if (tier === 'STARTER') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
        {language === 'fr' ? 'Vendeur Vérifié' : 'Verified Seller'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
      {language === 'fr' ? 'Propriétaire Indépendant' : 'Independent Owner'}
    </span>
  );
}

export default function DealersPage() {
  const { slug } = useParams();
  const {
    countryCode,
    setCountryCode,
    activeCountry,
    language,
    listings,
    sellers,
    loading,
  } = useMarketplace();

  const [tierFilter, setTierFilter] = useState('ALL');

  // If `/dealers/:slug` is visited, render that individual Dealer Storefront!
  const selectedDealer = useMemo(
    () => (slug ? sellers.find((s) => s.slug === slug) : null),
    [sellers, slug]
  );

  if (slug) {
    if (!selectedDealer && loading) {
      return <div className="max-w-3xl mx-auto px-4 py-16 text-center" role="status">{language === 'fr' ? 'Chargement du partenaire…' : 'Loading dealer…'}</div>;
    }
    if (!selectedDealer) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {language === 'fr'
              ? 'Partenaire introuvable'
              : 'Dealer Storefront Not Found'}
          </h1>
          <Link
            to="/dealers"
            className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 font-bold text-sm px-5 py-3 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {language === 'fr'
                ? 'Retour aux concessionnaires'
                : 'Back to Verified Dealers'}
            </span>
          </Link>
        </div>
      );
    }

    const dealerListings = listings.filter(
      (item) => item.seller_id === selectedDealer.seller_id
    );
    const dealerWa = `https://wa.me/${sanitizeWhatsAppNumber(
      selectedDealer.whatsapp_number
    )}?text=${encodeURIComponent(
      language === 'fr'
        ? `Bonjour ${selectedDealer.name}, j'ai consulté votre vitrine officielle sur EquipLink Africa et je souhaite me renseigner sur votre flotte.`
        : `Hello ${selectedDealer.name}, I visited your official storefront on EquipLink Africa and would like to inquire about your equipment fleet.`
    )}`;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <Link
          to="/dealers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-amber-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {language === 'fr'
              ? 'Tous les concessionnaires vérifiés'
              : 'All Verified Dealers'}
          </span>
        </Link>

        {/* Dealer Hero Storefront Banner */}
        <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-black text-2xl shadow-md">
                <Building2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={selectedDealer.plan_tier} language={language} />
                  {selectedDealer.verified_nif && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {language === 'fr' ? 'NIF / RC Vérifié' : 'NIF / RC Verified'}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {localizeSellerName(selectedDealer.name, language)}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-400" />
                    {selectedDealer.address ||
                      `${selectedDealer.city}, ${localizeCountry(
                        selectedDealer.country,
                        language
                      )}`}
                  </span>
                  <span>
                    •{' '}
                    {language === 'fr'
                      ? `Membre depuis ${selectedDealer.member_since}`
                      : `Member since ${selectedDealer.member_since}`}
                  </span>
                </div>

                <p className="text-sm text-slate-300 max-w-2xl pt-1 leading-relaxed">
                  {localizeSellerBio(selectedDealer, language)}
                </p>
              </div>
            </div>

            {/* Direct Fleet Contact Box */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:min-w-60">
              <a
                href={dealerWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-extrabold text-sm py-3.5 px-5 rounded-xl transition shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'fr'
                    ? 'WhatsApp Service Commercial'
                    : 'WhatsApp Fleet Desk'}
                </span>
              </a>
              <a
                href={`tel:${selectedDealer.phone_number}`}
                className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-sm py-3 px-5 rounded-xl transition"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>{selectedDealer.phone_number}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Dealer Active Fleet Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {language === 'fr'
                ? `Machines Actives (${dealerListings.length})`
                : `Active Fleet & Inventory (${dealerListings.length})`}
            </h2>
          </div>

          {dealerListings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-600">
              {language === 'fr'
                ? 'Aucune annonce active publiée pour le moment. Contactez directement le concessionnaire sur WhatsApp.'
                : 'No active public listings at the moment. Contact the dealer directly via WhatsApp for yard availability.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {dealerListings.map((listing) => (
                <EquipmentCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // DIRECTORY VIEW (`/dealers`)
  const filteredDealers = sellers.filter((seller) => {
    const matchesCountry =
      countryCode === 'ALL' ||
      seller.country.toLowerCase() === activeCountry.name.toLowerCase();
    const matchesTier =
      tierFilter === 'ALL' || seller.plan_tier === tierFilter;
    return matchesCountry && matchesTier;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-lg">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-400/30 px-3 py-1 rounded-full mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {language === 'fr'
                ? 'Réseau Partenaires Vérifiés'
                : 'Verified Fleet & Dealer Network'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {language === 'fr'
              ? 'Concessionnaires, Loueurs & Propriétaires de Flottes'
              : 'Verified Equipment Dealers & Fleet Operators'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            {language === 'fr'
              ? 'Travaillez en direct avec des concessionnaires d’engins, carrières et sociétés de transport vérifiés au Burundi et en Afrique de l’Est.'
              : 'Connect directly with inspected machinery dealerships, quarry operators, and heavy transport fleets in Burundi and across East Africa.'}
          </p>
        </div>

        {/* Tier Filter Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: language === 'fr' ? 'Tous les Partenaires' : 'All Partners' },
              { id: 'ENTERPRISE', label: language === 'fr' ? 'Concessionnaires Officiels' : 'Official Dealers' },
              { id: 'PRO', label: language === 'fr' ? 'Flottes Pro' : 'Pro Fleets' },
              { id: 'STARTER', label: language === 'fr' ? 'Vendeurs Vérifiés' : 'Verified Sellers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTierFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  tierFilter === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {countryCode !== 'ALL' && (
            <button
              type="button"
              onClick={() => setCountryCode('ALL')}
              className="text-xs font-bold text-amber-400 hover:underline cursor-pointer"
            >
              🌍{' '}
              {language === 'fr'
                ? 'Voir les partenaires de toute l’Afrique de l’Est'
                : 'View all East African dealers'}
            </button>
          )}
        </div>
      </div>

      {/* Dealers Grid */}
      {filteredDealers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
          <p className="text-slate-600 font-medium">
            {language === 'fr'
              ? 'Aucun concessionnaire ne correspond à ce filtre dans ce pays.'
              : 'No dealers match this filter in the currently selected country.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setTierFilter('ALL');
              setCountryCode('ALL');
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            🌍 {language === 'fr' ? 'Voir toute la région EAC' : 'Show All East Africa'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDealers.map((seller) => {
            const count = listings.filter(
              (l) => l.seller_id === seller.seller_id
            ).length;
            const localizedDealerName = localizeSellerName(seller.name, language);
            const waUrl = `https://wa.me/${sanitizeWhatsAppNumber(
              seller.whatsapp_number
            )}?text=${encodeURIComponent(
              language === 'fr'
                ? `Bonjour ${localizedDealerName}, j'ai trouvé votre entreprise sur EquipLink Africa.`
                : `Hello ${localizedDealerName}, I found your company on EquipLink Africa.`
            )}`;

            return (
              <div
                key={seller.seller_id}
                className="bg-white border border-slate-200 hover:border-amber-400 rounded-3xl p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-13 h-13 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <Link
                          to={`/dealers/${seller.slug}`}
                          className="text-lg font-extrabold text-slate-900 hover:text-amber-600 transition"
                        >
                          {localizedDealerName}
                        </Link>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-500" />
                          <span>
                            {seller.city}, {localizeCountry(seller.country, language)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <TierBadge tier={seller.plan_tier} language={language} />
                    {seller.verified_nif && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {language === 'fr' ? 'NIF Vérifié' : 'NIF Verified'}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      <Truck className="w-3.5 h-3.5 text-slate-500" />
                      {count} {language === 'fr' ? 'machine(s)' : 'active unit(s)'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {localizeSellerBio(seller, language)}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/dealers/${seller.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900 hover:text-amber-600 transition"
                  >
                    <span>
                      {language === 'fr'
                        ? 'Ouvrir la boutique'
                        : 'Open Fleet Storefront'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${seller.phone_number}`}
                      aria-label={`Call ${seller.name}`}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Become a Verified Dealer CTA */}
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
            {language === 'fr'
              ? 'Obtenez Votre Vitrine Concessionnaire Vérifié sur EquipLink Africa'
              : 'Get Your Official Dealer Storefront on EquipLink Africa'}
          </h2>
          <p className="text-sm text-slate-700 mt-1.5">
            {language === 'fr'
              ? 'Présentez toute votre flotte d’engins, camions ou pièces détachées avec le badge Vérifié dès 25$/mois.'
              : 'Showcase your entire machinery fleet or spare parts warehouse with a Verified Badge starting from $25/month.'}
          </p>
        </div>
        <Link
          to="/pricing"
          className="bg-slate-950 hover:bg-slate-800 text-amber-400 font-extrabold text-sm px-6 py-3.5 rounded-xl shrink-0 transition"
        >
          {language === 'fr' ? 'Voir les Abonnements Pro →' : 'Compare Seller Plans →'}
        </Link>
      </div>
    </div>
  );
}
