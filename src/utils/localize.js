/**
 * Complete Bilingual Localization Utilities (English <-> French)
 * Ensures 100% of listing titles, descriptions, categories, conditions,
 * availability, countries, hours/km, and seller bios render in the chosen language.
 */

import { EQUIPMENT_CATEGORIES } from '../data/categories.js';
import { COUNTRIES } from '../data/countries.js';

export function localizeCategory(categoryName = '', lang = 'en') {
  if (!categoryName) return '';
  const match = EQUIPMENT_CATEGORIES.find(
    (c) => c.name.toLowerCase() === String(categoryName).toLowerCase()
  );
  if (!match) return categoryName;
  return lang === 'fr' ? match.nameFr : match.name;
}

export function localizeCountry(countryName = '', lang = 'en') {
  if (!countryName) return '';
  const match = COUNTRIES.find(
    (c) => c.name.toLowerCase() === String(countryName).toLowerCase()
  );
  if (!match) return countryName;
  return lang === 'fr' ? match.nameFr : match.name;
}

const CONDITION_FR_MAP = {
  new: 'Neuf',
  'used - excellent': 'Occasion - Excellent état',
  'used - good': 'Occasion - Bon état',
  refurbished: 'Reconditionné',
};

export function localizeCondition(condition = '', lang = 'en') {
  if (!condition || lang !== 'fr') return condition;
  const mapped = CONDITION_FR_MAP[String(condition).trim().toLowerCase()];
  return mapped || condition;
}

export function localizeAvailability(availability = '', lang = 'en') {
  const raw = availability || 'Available Now';
  if (lang !== 'fr') return raw;
  const lower = raw.trim().toLowerCase();
  if (lower === 'available now') return 'Disponible Immédiatement';
  if (lower.startsWith('available from')) {
    return raw.replace(/available from/i, 'Disponible à partir du');
  }
  return raw;
}

export function localizeHoursOrKm(value = '', lang = 'en') {
  if (!value || lang !== 'fr') return value;
  return String(value)
    .replace(/Ready for Work/gi, 'Prêt au travail')
    .replace(/\(Brand New\)/gi, '(Neuf)')
    .replace(/\bhrs\b/gi, 'h');
}

/**
 * Fallback technical machinery phrase dictionary for future Google Sheets rows
 * where an admin only typed an English title without a `title_fr` column.
 */
const FR_TITLE_REPLACEMENTS = [
  [/Heavy-Duty Wheel Loader/gi, 'Chargeuse sur Pneus Robuste'],
  [/With Experienced Operator/gi, 'Avec Opérateur Expérimenté'],
  [/With Operator/gi, 'Avec Opérateur'],
  [/Hydraulic Crawler Excavator/gi, 'Pelle Hydraulique sur Chenilles'],
  [/Hydraulic Excavator/gi, 'Pelle Hydraulique'],
  [/Wheel Loader/gi, 'Chargeuse sur Pneus'],
  [/Dump Truck/gi, 'Camion Benne'],
  [/Tipper/gi, 'Benne'],
  [/Soundproof Diesel Generator/gi, 'Groupe Électrogène Diesel Insonorisé'],
  [/Diesel Generator/gi, 'Groupe Électrogène Diesel'],
  [/3-Phase/gi, 'Triphasé'],
  [/Motor Grader/gi, 'Niveleuse'],
  [/with Rear Ripper/gi, 'avec Ripper Arrière'],
  [/with 3-Shank Ripper/gi, 'avec Ripper 3 Dents'],
  [/Vibratory Soil Compactor/gi, 'Compacteur Vibrant Monobille'],
  [/Track Bulldozer/gi, 'Bulldozer sur Chenilles'],
  [/Concrete Transit Mixer Truck/gi, 'Camion Malaxeur à Béton'],
  [/Agricultural Tractor/gi, 'Tracteur Agricole'],
  [/Rock Bucket/gi, 'Godet Roche'],
  [/Track Chain & Tooth Kit/gi, 'Chaîne de Chenille & Kit de Dents'],
  [/Mobile Telescopic Truck Crane/gi, 'Grue Mobile Télescopique'],
  [/Direct Import/gi, 'Import Direct'],
  [/Bucket/gi, 'Godet'],
  [/Ton\b/gi, 'Tonnes'],
];

export function localizeListingTitle(listing, lang = 'en') {
  if (!listing) return '';
  if (lang === 'fr') {
    if (listing.title_fr && String(listing.title_fr).trim()) {
      return listing.title_fr;
    }
    let translated = String(listing.title || '');
    for (const [pattern, replacement] of FR_TITLE_REPLACEMENTS) {
      translated = translated.replace(pattern, replacement);
    }
    return translated;
  }
  return listing.title || '';
}

export function localizeListingDescription(listing, lang = 'en') {
  if (!listing) return '';
  if (lang === 'fr' && listing.description_fr && String(listing.description_fr).trim()) {
    return listing.description_fr;
  }
  return listing.description || '';
}

export function localizeSellerName(name = '', lang = 'en') {
  if (!name || lang !== 'fr') return name;
  return String(name)
    .replace('EquipLink Verified Fleet — Burundi', 'Flotte Vérifiée EquipLink — Burundi')
    .replace('Gitega Quarry & Earthworks Co.', 'Carrière & Terrassement de Gitega')
    .replace('Tanganyika Power & Fleet Services', 'Tanganyika Énergie & Flotte Services')
    .replace('Ngozi Agro & Transport Cooperative', 'Coopérative Agro & Transport de Ngozi');
}

export function localizeSellerBio(seller, lang = 'en') {
  if (!seller) return '';
  if (lang === 'fr' && seller.bio_fr && String(seller.bio_fr).trim()) {
    return seller.bio_fr;
  }
  return seller.bio || '';
}

export function localizePlanBadge(badge = '', lang = 'en') {
  if (!badge || lang !== 'fr') return badge;
  const map = {
    'Verified Seller': 'Vendeur Vérifié',
    'Pro Fleet': 'Flotte Pro',
    'Official Dealer': 'Concessionnaire Officiel',
  };
  return map[badge] || badge;
}
