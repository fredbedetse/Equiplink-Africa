import React, { createContext, useContext, useEffect, useState } from 'react';
import { COUNTRIES } from '../data/countries';
import { UI_TEXT } from '../data/translations';
import { fetchApprovedListings, fetchVerifiedSellers } from '../services/api';

const MarketplaceContext = createContext(null);

const STORAGE_KEYS = {
  lang: 'equiplink_lang_v1',
  country: 'equiplink_country_v1',
  currency: 'equiplink_currency_v1',
};

function detectInitialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // Ignore storage access errors
  }

  // Auto-detect French for Francophone Burundi / Rwanda phone browsers
  if (typeof navigator !== 'undefined') {
    const browserLang = String(
      navigator.language || (navigator.languages && navigator.languages[0]) || ''
    ).toLowerCase();
    if (browserLang.startsWith('fr')) {
      return 'fr';
    }
  }
  return 'en';
}

function detectInitialCountry() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.country);
    if (saved && COUNTRIES.some((c) => c.code === saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'BI';
}

function detectInitialCurrency() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.currency);
    if (saved) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'BIF';
}

export function MarketplaceProvider({ children }) {
  const [countryCode, setCountryCodeState] = useState(detectInitialCountry);
  const [displayCurrency, setDisplayCurrencyState] = useState(detectInitialCurrency);
  const [language, setLanguageState] = useState(detectInitialLanguage);
  const [listings, setListings] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState(false);

  const setLanguage = (nextLang) => {
    setLanguageState(nextLang);
    try {
      localStorage.setItem(STORAGE_KEYS.lang, nextLang);
    } catch {
      // Ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
  };

  const setDisplayCurrency = (nextCurr) => {
    setDisplayCurrencyState(nextCurr);
    try {
      localStorage.setItem(STORAGE_KEYS.currency, nextCurr);
    } catch {
      // Ignore
    }
  };

  const setCountryCode = (nextCode) => {
    setCountryCodeState(nextCode);
    try {
      localStorage.setItem(STORAGE_KEYS.country, nextCode);
    } catch {
      // Ignore
    }
    const matched = COUNTRIES.find((c) => c.code === nextCode);
    if (matched && matched.currency) {
      setDisplayCurrency(matched.currency);
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  useEffect(() => {
    let mounted = true;
    async function loadInitialData() {
      setLoading(true);
      const [loadedListings, loadedSellers] = await Promise.allSettled([
        fetchApprovedListings(),
        fetchVerifiedSellers(),
      ]);
      if (mounted) {
        const currentSellers = loadedSellers.status === 'fulfilled' ? loadedSellers.value : [];
        const currentListings = loadedListings.status === 'fulfilled' ? loadedListings.value : [];
        const sellerById = new Map(currentSellers.map((seller) => [seller.seller_id, seller]));
        setListings(currentListings.map((listing) => ({
          ...listing,
          seller_tier: sellerById.get(listing.seller_id)?.plan_tier || 'FREE',
        })));
        setSellers(currentSellers);
        setDataError(loadedListings.status === 'rejected' || loadedSellers.status === 'rejected');
        setLoading(false);
      }
    }
    loadInitialData();
    return () => {
      mounted = false;
    };
  }, []);

  const activeCountry =
    COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[1];

  const t = UI_TEXT[language] || UI_TEXT.en;

  const countryFilteredListings =
    countryCode === 'ALL'
      ? listings
      : listings.filter(
          (item) =>
            item.country.toLowerCase() === activeCountry.name.toLowerCase()
        );

  return (
    <MarketplaceContext.Provider
      value={{
        countryCode,
        setCountryCode,
        activeCountry,
        displayCurrency,
        setDisplayCurrency,
        language,
        setLanguage,
        t,
        listings,
        countryFilteredListings,
        sellers,
        loading,
        dataError,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
