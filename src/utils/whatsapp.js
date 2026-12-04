/**
 * WhatsApp Click-to-Chat, Multi-Currency FX & Price Formatting Utilities
 */

import {
  localizeCountry,
  localizeListingTitle,
  localizeSellerName,
} from './localize.js';

const DEFAULT_ADMIN_WHATSAPP =
  import.meta.env?.VITE_ADMIN_WHATSAPP_NUMBER || '25765631220';

export const FX_RATES_PER_USD = {
  USD: 1,
  BIF: 6000,
  RWF: 1350,
  UGX: 3700,
  KES: 130,
  TZS: 2600,
};

export const SUPPORTED_CURRENCIES = [
  { code: 'BIF', label: 'BIF (FBu)', short: 'BIF' },
  { code: 'USD', label: 'USD ($)', short: 'USD' },
  { code: 'RWF', label: 'RWF (FRw)', short: 'RWF' },
  { code: 'UGX', label: 'UGX (USh)', short: 'UGX' },
  { code: 'KES', label: 'KES (KSh)', short: 'KES' },
  { code: 'TZS', label: 'TZS (TSh)', short: 'TZS' },
];

/**
 * Converts an amount between any two supported currencies using FX_RATES_PER_USD
 */
export function convertAmount(amount, fromCurrency = 'USD', toCurrency = 'USD') {
  const numeric = Number(amount || 0);
  if (!numeric || numeric <= 0) return 0;
  if (!toCurrency || fromCurrency === toCurrency) return numeric;

  const fromRate = FX_RATES_PER_USD[fromCurrency] || 1;
  const toRate = FX_RATES_PER_USD[toCurrency] || 1;
  const inUsd = numeric / fromRate;
  const rawConverted = inUsd * toRate;

  // Do not round small values to zero or hide meaningful differences in prices.
  return toCurrency === 'USD'
    ? Math.round(rawConverted * 100) / 100
    : Math.round(rawConverted);
}

/**
 * Formats any numeric amount in a given currency code
 */
export function formatCurrencyAmount(amount, currency = 'USD') {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(amount);
  if (currency === 'USD') {
    return `$${formatted}`;
  }
  return `${formatted} ${currency}`;
}

/**
 * Strips '+' and spaces so wa.me receives a clean international digits string
 */
export function sanitizeWhatsAppNumber(rawNumber = '') {
  return String(rawNumber).replace(/[^\d]/g, '');
}

// Reject incomplete country prefixes and malformed phone numbers in forms.
export function isValidContactNumber(value) {
  const normalized = String(value || '').replace(/[\s().-]/g, '');
  return /^\+?[1-9]\d{7,14}$/.test(normalized);
}

/**
 * Generates direct Buyer -> Seller WhatsApp inquiry link
 */
export function buildListingWhatsAppUrl(listing, lang = 'en', displayCurrency) {
  const phone = sanitizeWhatsAppNumber(
    listing.whatsapp_number || DEFAULT_ADMIN_WHATSAPP
  );
  const priceLabel = formatListingPrice(listing, lang, displayCurrency);
  const localizedTitle = localizeListingTitle(listing, lang);
  const localizedSeller = localizeSellerName(listing.seller_name, lang);
  const localizedCountry = localizeCountry(listing.country, lang);
  const location = [listing.city_region, localizedCountry].filter(Boolean).join(', ');

  const message =
    lang === 'fr'
      ? `Bonjour ${localizedSeller}, j'ai vu votre annonce "${localizedTitle}" (Réf: ${listing.id} • ${priceLabel}) à ${location} sur *EquipLink Africa*. Est-ce toujours disponible ?`
      : `Hello ${localizedSeller}, I saw your "${localizedTitle}" (Ref: ${listing.id} • ${priceLabel}) in ${location} on *EquipLink Africa*. Is it currently available?`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates Seller -> Admin WhatsApp link for Subscription Upgrade or Concierge Listing
 */
export function buildAdminWhatsAppUrl(customMessage) {
  const phone = sanitizeWhatsAppNumber(DEFAULT_ADMIN_WHATSAPP);
  return `https://wa.me/${phone}?text=${encodeURIComponent(customMessage)}`;
}

/**
 * Formats equipment rental or sale prices cleanly in the user's chosen displayCurrency
 */
export function formatListingPrice(listing, lang = 'en', displayCurrency) {
  const rawAmount = Number(listing.price_amount || 0);
  if (!rawAmount || rawAmount <= 0) {
    return lang === 'fr' ? 'Prix sur demande' : 'Price on Request';
  }

  const sourceCurrency = listing.currency || 'USD';
  const activeCurrency = displayCurrency || sourceCurrency;
  const finalAmount = convertAmount(rawAmount, sourceCurrency, activeCurrency);

  const formattedNumber = new Intl.NumberFormat('en-US').format(finalAmount);

  const unitMap = {
    en: {
      per_hour: '/ hr',
      per_day: '/ day',
      per_week: '/ week',
      per_month: '/ month',
      outright: '',
    },
    fr: {
      per_hour: '/ heure',
      per_day: '/ jour',
      per_week: '/ sem.',
      per_month: '/ mois',
      outright: '',
    },
  };

  const unitLabel = (unitMap[lang] || unitMap.en)[listing.price_unit] || '';

  if (activeCurrency === 'USD') {
    return `$${formattedNumber} ${unitLabel}`.trim();
  }
  return `${formattedNumber} ${activeCurrency} ${unitLabel}`.trim();
}
