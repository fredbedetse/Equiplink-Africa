import { localizeCategory, localizeCondition, localizeCountry } from './localize.js';

// Preserve every field needed to review a listing when Sheets is not configured.
export function formatSubmissionMessage(form, language = 'en') {
  const fr = language === 'fr';
  const types = fr ? { RENT: 'Location', SALE: 'Vente', BOTH: 'Location ou vente' } : { RENT: 'Rent', SALE: 'Sale', BOTH: 'Rent or sale' };
  const units = fr ? { per_hour: 'par heure', per_day: 'par jour', per_week: 'par semaine', per_month: 'par mois', outright: 'prix de vente' } : { per_hour: 'per hour', per_day: 'per day', per_week: 'per week', per_month: 'per month', outright: 'sale price' };
  const operator = fr ? { Yes: 'Oui', No: 'Non', Optional: 'En option' } : { Yes: 'Yes', No: 'No', Optional: 'Optional' };
  const missing = fr ? 'Non renseigné' : 'Not provided';
  const price = Number(form.price_amount) > 0 ? `${form.price_amount} ${form.currency} (${units[form.price_unit] || form.price_unit})` : (fr ? 'Prix sur demande' : 'Price on request');
  return [
    fr ? 'NOUVELLE ANNONCE EQUIPLINK AFRICA :' : 'NEW EQUIPLINK LISTING SUBMISSION:',
    `• ${fr ? 'Machine' : 'Machine'}: ${form.title || missing}`,
    `• ${fr ? 'Catégorie' : 'Category'}: ${localizeCategory(form.category, language)}`,
    `• ${fr ? 'Offre' : 'Type'}: ${types[form.listing_type] || form.listing_type}`,
    `• ${fr ? 'Prix' : 'Price'}: ${price}`,
    `• ${fr ? 'Négociable' : 'Negotiable'}: ${form.negotiable ? (fr ? 'Oui' : 'Yes') : (fr ? 'Non' : 'No')}`,
    `• ${fr ? 'Localisation' : 'Location'}: ${form.city_region}, ${localizeCountry(form.country, language)}`,
    `• ${fr ? 'Marque / Modèle / Année' : 'Brand / Model / Year'}: ${form.brand || missing} / ${form.model || missing} / ${form.year || missing}`,
    `• ${fr ? 'État' : 'Condition'}: ${localizeCondition(form.condition, language)}`,
    `• ${fr ? 'Heures / Km' : 'Hours / Km'}: ${form.hours_or_km || missing}`,
    `• ${fr ? 'Opérateur' : 'Operator'}: ${operator[form.operator_included] || form.operator_included}`,
    `• Description: ${form.description || missing}`,
    `• ${fr ? 'Vendeur' : 'Seller'}: ${form.seller_name || missing}`,
    `• WhatsApp: ${form.whatsapp_number || missing}`,
    `• ${fr ? 'Téléphone' : 'Phone'}: ${form.phone_number || missing}`,
    `• Plan: ${form.seller_tier || 'FREE'}`,
    fr ? "J'envoie les photos de la machine ci-dessous." : 'Attaching machine photos below.',
  ].join('\n');
}
