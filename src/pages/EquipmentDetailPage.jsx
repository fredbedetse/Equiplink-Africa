import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Check,
  ShieldAlert,
  Flag,
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  Tag,
  UserCheck,
  CheckCircle2,
  Sparkles,
  Wrench,
  Trash2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  buildAdminWhatsAppUrl,
  buildListingWhatsAppUrl,
  formatListingPrice,
} from '../utils/whatsapp';
import {
  localizeAvailability,
  localizeCategory,
  localizeCondition,
  localizeCountry,
  localizeHoursOrKm,
  localizeListingDescription,
  localizeListingTitle,
  localizeSellerBio,
  localizeSellerName,
} from '../utils/localize';
import EquipmentCard from '../components/EquipmentCard';

export default function EquipmentDetailPage() {
  const { id } = useParams();
  const {
    listings,
    sellers,
    loading,
    language,
    displayCurrency,
    setDisplayCurrency,
    t,
  } = useMarketplace();

  const listing = listings.find((item) => item.id === id);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(true);

  if (!listing && loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center" role="status">
        {language === 'fr' ? 'Chargement de l’annonce…' : 'Loading listing…'}
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {language === 'fr' ? 'Annonce introuvable' : 'Equipment Listing Not Found'}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          {language === 'fr'
            ? 'Cette machine a peut-être déjà été louée, vendue ou retirée.'
            : 'This machine may have already been rented out, sold, or removed.'}
        </p>
        <Link
          to="/equipment"
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.navBrowse}</span>
        </Link>
      </div>
    );
  }

  const gallery =
    listing.gallery_list && listing.gallery_list.length > 0
      ? listing.gallery_list
      : [listing.main_image_url];

  const safeIdx = activeImageIdx < gallery.length ? activeImageIdx : 0;
  const whatsappUrl = buildListingWhatsAppUrl(listing, language, displayCurrency);
  const priceDisplay = formatListingPrice(listing, language, displayCurrency);
  const originalPriceDisplay =
    Number(listing.price_amount) > 0 &&
    displayCurrency &&
    listing.currency &&
    displayCurrency !== listing.currency
      ? formatListingPrice(listing, language, listing.currency)
      : null;

  const localizedTitle = localizeListingTitle(listing, language);
  const localizedDesc = localizeListingDescription(listing, language);
  const localizedCat = localizeCategory(listing.category, language);
  const localizedCountry = localizeCountry(listing.country, language);
  const localizedSeller = localizeSellerName(listing.seller_name, language);

  const sellerProfile = sellers.find((s) => s.seller_id === listing.seller_id);

  const reportUrl = buildAdminWhatsAppUrl(
    language === 'fr'
      ? `Signalement Sécurité EquipLink : Je souhaite signaler un problème concernant l'annonce Réf ${listing.id} (${localizedTitle}).`
      : `EquipLink Safety Report: I would like to report an issue with listing Ref ${listing.id} (${localizedTitle}).`
  );

  const ownerDeleteUrl = buildAdminWhatsAppUrl(
    language === 'fr'
      ? `Demande Propriétaire EquipLink : Je suis le propriétaire de l'annonce Réf ${listing.id} (${localizedTitle}). Merci de SUPPRIMER / RETIRER cette annonce (message envoyé depuis mon numéro WhatsApp vendeur enregistré).`
      : `EquipLink Owner Request: I am the owner of listing Ref ${listing.id} (${localizedTitle}). Please permanently DELETE / REMOVE this listing (sent from my registered seller WhatsApp number).`
  );

  // Similar equipment (same category first, else same country, excluding current)
  const similarListings = listings
    .filter(
      (item) =>
        item.id !== listing.id &&
        (item.category === listing.category || item.country === listing.country)
    )
    .slice(0, 3);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${localizedTitle} | EquipLink Africa`,
          text: `${localizedTitle} (${priceDisplay}) — ${[listing.city_region, localizedCountry].filter(Boolean).join(', ')}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const specs = [
    {
      label: language === 'fr' ? 'Référence ID' : 'Listing ID',
      value: listing.id,
      icon: Tag,
    },
    {
      label: language === 'fr' ? 'Marque' : 'Brand / Make',
      value: listing.brand || '—',
      icon: Wrench,
    },
    {
      label: language === 'fr' ? 'Modèle' : 'Model',
      value: listing.model || '—',
      icon: Wrench,
    },
    {
      label: language === 'fr' ? 'Année' : 'Year',
      value: listing.year || '—',
      icon: Calendar,
    },
    {
      label: language === 'fr' ? 'Heures / Km' : 'Hours / Mileage',
      value: localizeHoursOrKm(listing.hours_or_km, language) || '—',
      icon: Clock,
    },
    {
      label: language === 'fr' ? 'État' : 'Condition',
      value: localizeCondition(listing.condition, language) || '—',
      icon: CheckCircle2,
    },
    {
      label: language === 'fr' ? 'Opérateur / Chauffeur' : 'Operator Included',
      value:
        listing.operator_included === 'Yes'
          ? t.operatorIncluded
          : listing.operator_included === 'Optional'
          ? t.operatorOptional
          : t.noOperator,
      icon: UserCheck,
    },
    {
      label: language === 'fr' ? 'Localisation' : 'Yard Location',
      value: `${[listing.city_region, localizedCountry].filter(Boolean).join(', ')}`,
      icon: MapPin,
    },
  ];

  return (
    <div className="pb-24 md:pb-8">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
          <nav className="flex items-center gap-1.5 text-slate-500 truncate">
            <Link to="/" className="hover:text-amber-600 font-medium">
              {t.navHome}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <Link to="/equipment" className="hover:text-amber-600 font-medium">
              {t.navBrowse}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <Link
              to={`/equipment?category=${encodeURIComponent(listing.category)}`}
              className="hover:text-amber-600 font-medium truncate"
            >
              {localizedCat}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
            <span className="text-slate-900 font-bold hidden sm:inline">
              {listing.id}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs shrink-0 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span className="text-green-700">
                  {language === 'fr' ? 'Lien copié !' : 'Link Copied!'}
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Partager' : 'Share'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN (7 cols): Photo Gallery, Specs, Description & Safety */}
          <div className="lg:col-span-7 space-y-6">
            {/* Photo Gallery Card */}
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
              <div className="relative aspect-[4/3] bg-slate-900">
                <img
                  src={gallery[safeIdx]}
                  alt={`${localizedTitle} - photo ${safeIdx + 1}`}
                  className="w-full h-full object-cover"
                />

                {/* Overlay Badges */}
                <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                  <span className="bg-slate-950/90 text-amber-400 border border-amber-400/40 text-xs font-extrabold uppercase tracking-wide px-3 py-1 rounded-lg">
                    {listing.listing_type === 'SALE'
                      ? t.forSale
                      : listing.listing_type === 'BOTH'
                      ? t.rentOrBuy
                      : t.forRent}
                  </span>
                  {listing.is_featured && (
                    <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wide px-3 py-1 rounded-lg shadow-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                      {language === 'fr' ? 'En Vedette' : 'Featured'}
                    </span>
                  )}
                </div>

                {/* Prev / Next Controls if multiple images */}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setActiveImageIdx(
                          (safeIdx - 1 + gallery.length) % gallery.length
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() =>
                        setActiveImageIdx((safeIdx + 1) % gallery.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails Strip */}
              {gallery.length > 1 && (
                <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2.5 overflow-x-auto">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                        idx === safeIdx
                          ? 'border-amber-500 ring-2 ring-amber-400/40'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Technical Specifications Grid */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-4">
                {language === 'fr'
                  ? 'Caractéristiques Techniques'
                  : 'Technical Specifications'}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {specs.map((spec) => {
                  const SpecIcon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <SpecIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{spec.label}</span>
                      </div>
                      <div className="mt-1 text-sm font-extrabold text-slate-900 break-words">
                        {spec.value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detailed Description */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-3">
                {language === 'fr'
                  ? 'Description & Conditions de Mobilisation'
                  : 'Equipment Details & Mobilization Terms'}
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {localizedDesc}
              </p>
            </div>

            {/* Anti-Fraud Buyer Safety Checklist Accordion */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-3xl p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setSafetyOpen(!safetyOpen)}
                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    {language === 'fr'
                      ? 'Liste de Contrôle Sécurité avant Location ou Achat'
                      : 'Safe Equipment Inspection & Rental Checklist'}
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-800 underline shrink-0">
                  {safetyOpen
                    ? language === 'fr'
                      ? 'Masquer'
                      : 'Hide'
                    : language === 'fr'
                    ? 'Afficher'
                    : 'View'}
                </span>
              </button>

              {safetyOpen && (
                <ul className="mt-3.5 space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                  <li>
                    {language === 'fr'
                      ? 'N’envoyez jamais d’avance (Lumicash, Ecocash, M-Pesa, MTN MoMo) pour réserver ou transporter un engin sans visite préalable.'
                      : 'Never send advance Mobile Money deposits (Lumicash, Ecocash, MoMo, M-Pesa) for fuel or low-bed transport before physical inspection.'}
                  </li>
                  <li>
                    {language === 'fr'
                      ? 'Inspectez la machine au dépôt (numéro de châssis/série, pompe hydraulique, heures moteur) et vérifiez les documents du propriétaire.'
                      : 'Inspect the machine at the yard (serial plate, hydraulic pressure, engine hours) and verify ownership/registration paperwork.'}
                  </li>
                  <li>
                    {language === 'fr'
                      ? 'Signez un contrat de location ou de vente clair précisant le carburant, l’opérateur, la maintenance et la durée.'
                      : 'Sign a clear written hire or sale agreement specifying fuel responsibility, operator hours, breakdown support, and mobilization.'}
                  </li>
                </ul>
              )}

              <div className="mt-4 pt-3 border-t border-amber-200/80 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  {language === 'fr'
                    ? 'Un doute sur cette annonce ?'
                    : 'Notice wrong info or suspicious activity?'}
                </span>
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-red-700 hover:underline"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>
                    {language === 'fr'
                      ? 'Signaler cette annonce'
                      : 'Report Listing'}
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Sticky Pricing & Seller Trust Card */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Primary Pricing & Action Card */}
            <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-md space-y-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {localizeAvailability(listing.availability, language)}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {language === 'fr' ? 'Réf :' : 'Ref:'} {listing.id}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {localizedTitle}
                </h1>

                <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-2">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-medium">
                    {[listing.city_region, localizedCountry].filter(Boolean).join(', ')}
                  </span>
                </div>
              </div>

              {/* Price Box with Instant BIF / USD Switcher */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {listing.listing_type === 'SALE'
                      ? language === 'fr'
                        ? 'Prix de Vente'
                        : 'Sale Price'
                      : language === 'fr'
                      ? 'Tarif de Location'
                      : 'Rental Rate'}
                  </div>

                  {/* Quick BIF / USD Toggle */}
                  <div className="inline-flex items-center bg-slate-200/90 p-0.5 rounded-lg text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setDisplayCurrency('BIF')}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                        displayCurrency === 'BIF'
                          ? 'bg-slate-900 text-amber-400'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      BIF
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisplayCurrency('USD')}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                        displayCurrency === 'USD'
                          ? 'bg-slate-900 text-amber-400'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      USD $
                    </button>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-slate-950">
                      {priceDisplay}
                    </div>
                    {originalPriceDisplay && (
                      <div className="text-xs font-semibold text-slate-500 mt-0.5">
                        {language === 'fr' ? 'Tarif publié :' : 'Listed at:'}{' '}
                        {originalPriceDisplay}
                      </div>
                    )}
                  </div>

                  {listing.negotiable && (
                    <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg shrink-0">
                      {t.negotiable}
                    </span>
                  )}
                </div>
              </div>

              {/* Primary Conversion Buttons */}
              <div className="space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 bg-green-600 hover:bg-green-700 text-white font-extrabold text-base py-4 px-6 rounded-2xl shadow-sm transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{t.whatsappCta}</span>
                </a>

                <a
                  href={`tel:${listing.phone_number}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 px-6 rounded-2xl transition"
                >
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span>
                    {t.callCta}: {listing.phone_number}
                  </span>
                </a>
              </div>

              <p className="text-[11px] text-center text-slate-500">
                {language === 'fr'
                  ? 'Message WhatsApp pré-rempli avec la référence exacte de la machine.'
                  : 'Opens WhatsApp pre-filled with this machine’s exact reference ID.'}
              </p>
            </div>

            {/* Seller Trust Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-extrabold text-slate-900 text-base">
                      {localizedSeller}
                    </h2>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {listing.seller_tier === 'ENTERPRISE' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        {language === 'fr'
                          ? 'Plan Enterprise'
                          : 'Enterprise Plan'}
                      </span>
                    )}
                    {(listing.seller_tier === 'PRO' ||
                      listing.seller_tier === 'STARTER') && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {language === 'fr' ? 'Plan Vendeur' : 'Seller Plan'}
                      </span>
                    )}
                    {sellerProfile?.verified_nif && (
                      <span className="text-xs font-semibold text-slate-500">
                        {language === 'fr'
                          ? '• NIF / RC Vérifié'
                          : '• NIF / RC Verified'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {sellerProfile && (
                <div className="text-xs sm:text-sm text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                  {sellerProfile.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{sellerProfile.address}</span>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 leading-relaxed pt-1">
                    {localizeSellerBio(sellerProfile, language)}
                  </p>
                </div>
              )}

              <Link
                to={
                  sellerProfile?.slug
                    ? `/dealers/${sellerProfile.slug}`
                    : `/equipment?seller=${encodeURIComponent(listing.seller_id)}`
                }
                className="block w-full text-center py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 hover:text-amber-950 font-bold text-xs sm:text-sm transition"
              >
                {language === 'fr'
                  ? 'Ouvrir la boutique de ce vendeur →'
                  : 'Open Seller Fleet Storefront →'}
              </Link>

              {/* Verified Owner Removal / Status Update Control */}
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-1">
                <a
                  href={ownerDeleteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-600 py-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {language === 'fr'
                      ? 'Propriétaire ? Marquer loué/vendu ou supprimer l’annonce'
                      : 'Are you the owner? Mark rented/sold or delete listing'}
                  </span>
                </a>
                <p className="text-[11px] text-center text-slate-400">
                  {language === 'fr'
                    ? 'Notre équipe vérifiera le numéro WhatsApp enregistré avant toute modification.'
                    : 'Our team will verify the registered WhatsApp number before making changes.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Machinery Section */}
        {similarListings.length > 0 && (
          <section className="mt-14 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {language === 'fr'
                  ? 'Équipements Similaires Disponibles'
                  : 'Similar Equipment'}
              </h2>
              <Link
                to={`/equipment?category=${encodeURIComponent(listing.category)}`}
                className="text-sm font-bold text-amber-600 hover:underline"
              >
                {language === 'fr' ? 'Voir plus →' : 'See more →'}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarListings.map((sim) => (
                <EquipmentCard key={sim.id} listing={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* THUMB-ZONE STICKY MOBILE BOTTOM ACTION BAR */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-slate-500 truncate">
              {listing.city_region || localizedCountry}
            </div>
            <div className="text-base font-black text-slate-950 truncate">
              {priceDisplay}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`tel:${listing.phone_number}`}
              aria-label="Call Owner"
              className="p-3 rounded-xl bg-slate-900 text-amber-400 font-bold"
            >
              <Phone className="w-5 h-5" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-green-600 text-white font-extrabold text-sm py-3 px-4 rounded-xl shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
