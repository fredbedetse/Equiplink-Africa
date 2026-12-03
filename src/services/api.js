/**
 * EquipLink Africa — Data Service Layer (`api.js`)
 *
 * HOW THIS WORKS FOR BEGINNERS:
 * 1. Right now, while you build and test, this file serves `MOCK_LISTINGS` and `MOCK_SELLERS`.
 * 2. In Stage 5, when you paste your Google Sheet's "Publish to Web (CSV)" link into `.env`,
 *    this file automatically fetches your live Google Sheet rows, filters to `status = APPROVED`,
 *    checks `featured_until` dates, and caches results for 5 minutes so pages load in 0ms!
 * 3. Your React components never need to know whether data came from Google Sheets or local data.
 */

import { MOCK_LISTINGS } from '../data/mockListings';
import { MOCK_SELLERS } from '../data/mockSellers';

const CACHE_KEY_LISTINGS = 'equiplink_listings_cache_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Lightweight RFC-4180 compliant CSV parser (handles commas inside quoted descriptions)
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

/**
 * Normalizes a raw row (from Google Sheets CSV or Mock data) and enforces
 * automated Featured/Subscription expiry rules.
 */
function normalizeListing(raw) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const rawFeatured =
    raw.is_featured === true ||
    String(raw.is_featured).toUpperCase() === 'TRUE' ||
    String(raw.is_featured).toUpperCase() === 'YES';

  const featuredUntil = raw.featured_until ? String(raw.featured_until).trim() : '';
  const isFeaturedActive =
    rawFeatured && (!featuredUntil || featuredUntil >= todayIso);

  return {
    ...raw,
    status: String(raw.status || 'APPROVED').toUpperCase(),
    listing_type: String(raw.listing_type || 'RENT').toUpperCase(),
    price_amount: Number(raw.price_amount || 0),
    year: Number(raw.year || 0) || raw.year,
    negotiable:
      raw.negotiable === true ||
      String(raw.negotiable).toUpperCase() === 'TRUE' ||
      String(raw.negotiable).toUpperCase() === 'YES',
    is_featured: isFeaturedActive,
    gallery_list: raw.gallery_urls
      ? String(raw.gallery_urls)
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean)
      : [raw.main_image_url].filter(Boolean),
  };
}

/**
 * Fetches approved listings (from Google Sheets CSV if configured, else built-in dataset)
 */
export async function fetchApprovedListings({ forceRefresh = false } = {}) {
  const sheetsUrl = import.meta.env.VITE_GOOGLE_SHEETS_LISTINGS_CSV_URL;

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
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  try {
    const response = await fetch(sheetsUrl);
    if (!response.ok) throw new Error('Failed to fetch Google Sheet CSV');
    const csvText = await response.text();
    const parsedRows = parseCsvToObjects(csvText);
    const approved = parsedRows
      .map(normalizeListing)
      .filter((item) => item.status === 'APPROVED');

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
    console.warn('Falling back to built-in listings:', err);
    return MOCK_LISTINGS.map(normalizeListing).filter(
      (item) => item.status === 'APPROVED'
    );
  }
}

export async function fetchVerifiedSellers() {
  return MOCK_SELLERS;
}
