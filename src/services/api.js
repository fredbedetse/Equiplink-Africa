/**
 * EquipLink Africa — Data Service Layer (`api.js`)
 *
 * HOW THIS WORKS FOR BEGINNERS:
 * 1. Out of the box, while you build and test, this file serves `MOCK_LISTINGS` and `MOCK_SELLERS`.
 * 2. In Stage 5, when you paste your Google Sheet's "Publish to Web (CSV)" link into `.env`,
 *    this file automatically fetches your live Google Sheet rows, filters to `status = APPROVED`,
 *    enforces `featured_until` and `subscription_end_date` expiry dates automatically,
 *    and caches results for 5 minutes so page transitions are 0ms!
 * 3. Your React components never need to change when switching from sample data to live Google Sheets.
 */

import { MOCK_LISTINGS } from '../data/mockListings.js';
import { MOCK_SELLERS } from '../data/mockSellers.js';
import { EQUIPMENT_CATEGORIES } from '../data/categories.js';

const CACHE_KEY_LISTINGS = 'equiplink_listings_cache_v1';
const CACHE_KEY_SELLERS = 'equiplink_sellers_cache_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Lightweight RFC-4180 compliant CSV parser (handles commas & newlines inside quoted cells)
 */
export function parseCsvToObjects(csvText) {
  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let insideQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') i++;
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));

  return rows.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = cells[idx] ?? '';
    });
    return obj;
  });
}

function getDefaultCategoryImage(categoryName = '') {
  const match = EQUIPMENT_CATEGORIES.find(
    (c) => c.name.toLowerCase() === String(categoryName).toLowerCase()
  );
  return match ? match.image : '/images/equipment/excavator.jpg';
}

/**
 * Normalizes a raw listing row and enforces automated Featured expiry dates.
 */
export function normalizeListing(raw) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const rawFeatured =
    raw.is_featured === true ||
    String(raw.is_featured).toUpperCase() === 'TRUE' ||
    String(raw.is_featured).toUpperCase() === 'YES';

  const featuredUntil = raw.featured_until ? String(raw.featured_until).trim() : '';
  const isFeaturedActive =
    rawFeatured && (!featuredUntil || featuredUntil >= todayIso);

  const mainImage =
    raw.main_image_url && String(raw.main_image_url).trim()
      ? String(raw.main_image_url).trim()
      : getDefaultCategoryImage(raw.category);

  const parsedGallery = raw.gallery_urls
    ? String(raw.gallery_urls)
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean)
    : [];

  return {
    ...raw,
    status: String(raw.status || '').trim().toUpperCase(),
    id: String(raw.id || '').trim(),
    country: String(raw.country || '').trim(),
    category: String(raw.category || '').trim(),
    city_region: String(raw.city_region || '').trim(),
    condition: String(raw.condition || '').trim(),
    listing_type: String(raw.listing_type || 'RENT').toUpperCase(),
    price_amount: Number(raw.price_amount || 0),
    year: Number(raw.year || 0) || raw.year,
    negotiable:
      raw.negotiable === true ||
      String(raw.negotiable).toUpperCase() === 'TRUE' ||
      String(raw.negotiable).toUpperCase() === 'YES',
    is_featured: isFeaturedActive,
    main_image_url: mainImage,
    gallery_list: parsedGallery.length > 0 ? parsedGallery : [mainImage],
  };
}

/**
 * Normalizes a raw seller row and enforces automated Subscription expiry dates.
 */
export function normalizeSeller(raw) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const subEnd = raw.subscription_end_date
    ? String(raw.subscription_end_date).trim()
    : '';
  const rawTier = String(raw.plan_tier || 'FREE').toUpperCase();

  // Automatically revert paid tier to FREE if subscription_end_date has passed
  const activeTier =
    rawTier !== 'FREE' && subEnd && subEnd < todayIso ? 'FREE' : rawTier;

  const slug =
    raw.slug && String(raw.slug).trim()
      ? String(raw.slug).trim()
      : String(raw.name || raw.seller_id || 'dealer')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

  return {
    ...raw,
    country: String(raw.country || '').trim(),
    name: String(raw.name || '').trim(),
    slug,
    plan_tier: activeTier,
    verified_nif:
      raw.verified_nif === true ||
      String(raw.verified_nif).toUpperCase() === 'TRUE' ||
      String(raw.verified_nif).toUpperCase() === 'YES',
  };
}

function assertCsvColumns(csvText, required) {
  const headerLine = String(csvText).replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0];
  const headers = headerLine.split(',').map((header) => header.trim().replace(/^"|"$/g, '').toLowerCase().replace(/\s+/g, '_'));
  if (!required.every((column) => headers.includes(column))) {
    throw new Error('Invalid Google Sheet CSV headers');
  }
}

/**
 * Fetches approved listings (from Google Sheets CSV if configured, else built-in dataset)
 */
export async function fetchApprovedListings({ forceRefresh = false } = {}) {
  const sheetsUrl = import.meta.env?.VITE_GOOGLE_SHEETS_LISTINGS_CSV_URL;

  if (!sheetsUrl) {
    return MOCK_LISTINGS.map(normalizeListing).filter(
      (item) => item.status === 'APPROVED'
    );
  }

  if (!forceRefresh) {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY_LISTINGS);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.data)) {
          return parsed.data.map(normalizeListing).filter(
            (item) => item.status === 'APPROVED' && item.id && item.country
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const response = await fetch(sheetsUrl);
    if (!response.ok) throw new Error('Failed to fetch Google Sheet CSV');
    const csvText = await response.text();
    assertCsvColumns(csvText, ['id', 'status', 'country']);
    const parsedRows = parseCsvToObjects(csvText.replace(/^\uFEFF/, ''));
    const approved = parsedRows
      .map(normalizeListing)
      .filter((item) => item.status === 'APPROVED' && item.id && item.country);

    try {
      sessionStorage.setItem(
        CACHE_KEY_LISTINGS,
        JSON.stringify({ timestamp: Date.now(), data: approved })
      );
    } catch {
      // Ignore quota errors
    }

    return approved;
  } catch (err) {
    console.error('Could not load listings from Google Sheets:', err);
    throw new Error('Could not load listings from Google Sheets');
  }
}

export async function fetchVerifiedSellers({ forceRefresh = false } = {}) {
  const sellersUrl = import.meta.env?.VITE_GOOGLE_SHEETS_SELLERS_CSV_URL;
  if (!sellersUrl) {
    return MOCK_SELLERS.map(normalizeSeller);
  }

  if (!forceRefresh) {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY_SELLERS);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.data)) {
          return parsed.data.map(normalizeSeller).filter((seller) => seller.seller_id);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const response = await fetch(sellersUrl);
    if (!response.ok) throw new Error('Failed to fetch Google Sheet Sellers CSV');
    const csvText = await response.text();
    assertCsvColumns(csvText, ['seller_id', 'name']);
    const parsed = parseCsvToObjects(csvText.replace(/^\uFEFF/, '')).map(normalizeSeller).filter((seller) => seller.seller_id);

    if (parsed.length > 0) {
      try {
        sessionStorage.setItem(
          CACHE_KEY_SELLERS,
          JSON.stringify({ timestamp: Date.now(), data: parsed })
        );
      } catch {
        // Ignore quota errors
      }
      return parsed;
    }
    return [];
  } catch (err) {
    console.error('Could not load sellers from Google Sheets:', err);
    throw new Error('Could not load sellers from Google Sheets');
  }
}

/**
 * Submits a new seller equipment listing to the Google Apps Script `Submissions` queue.
 * If no Apps Script URL is configured yet, returns `{ mode: 'local_preview' }` so the UI
 * lets the seller send the structured listing + photos straight to Admin WhatsApp in 1 tap.
 */
export async function submitEquipmentListing(payload) {
  // Anti-bot honeypot check
  if (payload.website_honeypot) {
    return { ok: true, mode: 'honeypot_blocked' };
  }

  const scriptUrl = import.meta.env?.VITE_GOOGLE_APPS_SCRIPT_SUBMISSION_URL;
  if (!scriptUrl) {
    return { ok: true, mode: 'local_preview' };
  }

  const response = await fetch(scriptUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      ...payload,
      status: 'PENDING',
      created_at: new Date().toISOString().slice(0, 10),
    }),
  });

  if (!response.ok) {
    throw new Error('Submission webhook returned an error');
  }

  const result = await response.json();
  if (!result.ok) {
    throw new Error('Submission webhook did not accept the listing');
  }

  return { ok: true, mode: 'google_sheets' };
}
