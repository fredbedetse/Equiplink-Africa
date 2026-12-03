/**
 * WhatsApp Click-to-Chat & Price Formatting Utilities
 * Every WhatsApp link pre-fills the exact Machine ID & Title so sellers see
 * unmistakably that the customer came from EquipLink Africa.
 */

const DEFAULT_ADMIN_WHATSAPP =
  import.meta.env.VITE_ADMIN_WHATSAPP_NUMBER || '25779000111';

/**
 * Strips '+' and spaces so wa.me receives a clean international digits string
 */
export function sanitizeWhatsAppNumber(rawNumber = '') {
  return String(rawNumber).replace(/[^\d]/g, '');
}

/**
 * Generates direct Buyer -> Seller WhatsApp inquiry link
 */
export function buildListingWhatsAppUrl(listing, lang = 'en') {
  const phone = sanitizeWhatsAppNumber(listing.whatsapp_number || DEFAULT_ADMIN_WHATSAPP);
  const priceLabel = formatListingPrice(listing, lang);

  const message =
    lang === 'fr'
      ? `Bonjour ${listing.seller_name}, j'ai vu votre annonce "${listing.title}" (Réf: ${listing.id} • ${priceLabel}) à ${listing.city_region}, ${listing.country} sur *EquipLink Africa*. Est-ce toujours disponible ?`
      : `Hello ${listing.seller_name}, I saw your "${listing.title}" (Ref: ${listing.id} • ${priceLabel}) in ${listing.city_region}, ${listing.country} on *EquipLink Africa*. Is it currently available?`;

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
 * Formats equipment rental or sale prices cleanly for East African currencies
 */
export function formatListingPrice(listing, lang = 'en') {
  const amount = Number(listing.price_amount || 0);
  if (!amount || amount <= 0) {
    return lang === 'fr' ? 'Prix sur demande' : 'Price on Request';
  }

  const formattedNumber = new Intl.NumberFormat('en-US').format(amount);
  const currency = listing.currency || 'USD';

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

  if (currency === 'USD') {
    return `$${formattedNumber} ${unitLabel}`.trim();
  }
  return `${formattedNumber} ${currency} ${unitLabel}`.trim();
}
