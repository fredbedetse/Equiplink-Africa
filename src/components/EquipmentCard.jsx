import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  MessageCircle,
  Phone,
  Clock,
  Calendar,
  Award,
  BadgeCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { buildListingWhatsAppUrl, formatListingPrice } from '../utils/whatsapp';
import {
  localizeCategory,
  localizeCountry,
  localizeHoursOrKm,
  localizeListingTitle,
  localizeSellerName,
} from '../utils/localize';

export default function EquipmentCard({ listing }) {
  const { language, displayCurrency, t } = useMarketplace();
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
  const localizedCategory = localizeCategory(listing.category, language);
  const localizedCountry = localizeCountry(listing.country, language);
  const localizedHours = localizeHoursOrKm(listing.hours_or_km, language);
  const localizedSeller = localizeSellerName(listing.seller_name, language);

  const typeBadge = () => {
    if (listing.listing_type === 'SALE') {
      return {
        label: t.forSale,
        classes: 'bg-blue-600 text-white',
      };
    }
    if (listing.listing_type === 'BOTH') {
      return {
        label: t.rentOrBuy,
        classes: 'bg-purple-600 text-white',
      };
    }
    return {
      label: t.forRent,
      classes: 'bg-slate-900 text-amber-400 border border-amber-400/40',
    };
  };

  const sellerBadge = () => {
    if (listing.seller_tier === 'ENTERPRISE') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
          <Award className="w-3 h-3 text-amber-600" />
          {language === 'fr' ? 'Plan Enterprise' : 'Enterprise Plan'}
        </span>
      );
    }
    if (listing.seller_tier === 'PRO' || listing.seller_tier === 'STARTER') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
          <BadgeCheck className="w-3 h-3 text-emerald-600" />
          {language === 'fr' ? 'Plan Vendeur' : 'Seller Plan'}
        </span>
      );
    }
    return null;
  };

  const badgeInfo = typeBadge();

  return (
    <article
      className={`group bg-white rounded-2xl overflow-hidden transition-all duration-200 flex flex-col ${
        listing.is_featured
          ? 'border-2 border-amber-400 shadow-md hover:shadow-xl'
          : 'border border-slate-200 shadow-sm hover:shadow-lg hover:border-slate-300'
      }`}
    >
      {/* Image & Top Badges */}
      <Link
        to={`/equipment/${listing.id}`}
        className="relative block aspect-[4/3] bg-slate-100 overflow-hidden"
      >
        <img
          src={listing.main_image_url}
          alt={localizedTitle}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`text-xs font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-lg shadow-sm ${badgeInfo.classes}`}
          >
            {badgeInfo.label}
          </span>
          {listing.is_featured && (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 shadow-sm">
              <Sparkles className="w-3 h-3" />
              {language === 'fr' ? 'En Vedette' : 'Featured'}
            </span>
          )}
        </div>

        <div className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur-xs text-white text-xs font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {[listing.city_region, localizedCountry].filter(Boolean).join(', ')}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
              {localizedCategory}
            </span>
            {sellerBadge()}
          </div>

          <Link to={`/equipment/${listing.id}`}>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition line-clamp-2 leading-snug">
              {localizedTitle}
            </h3>
          </Link>

          {/* Quick Spec Pills */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {listing.year ? (
              <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                <Calendar className="w-3 h-3 text-slate-500" />
                {listing.year}
              </span>
            ) : null}
            {localizedHours ? (
              <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                <Clock className="w-3 h-3 text-slate-500" />
                {localizedHours}
              </span>
            ) : null}
            {listing.operator_included === 'Yes' && (
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">
                <UserCheck className="w-3 h-3 text-amber-600" />
                {t.operatorIncluded}
              </span>
            )}
          </div>
        </div>

        {/* Price + Direct Contact Actions */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-lg font-extrabold text-slate-950 leading-tight">
                {priceDisplay}
              </div>
              {originalPriceDisplay && (
                <div className="text-[11px] font-medium text-slate-400 mt-0.5">
                  ({originalPriceDisplay})
                </div>
              )}
            </div>
            {listing.negotiable && (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                {t.negotiable}
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-4 inline-flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm py-2.5 px-3 rounded-xl shadow-xs transition"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t.whatsappCta}</span>
            </a>
            <a
              href={`tel:${listing.phone_number}`}
              aria-label={`${t.callCta} ${localizedSeller}`}
              title={`${t.callCta}: ${listing.phone_number}`}
              className="col-span-1 inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 rounded-xl transition"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
