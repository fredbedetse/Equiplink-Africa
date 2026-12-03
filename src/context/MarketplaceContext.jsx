import React, { createContext, useContext, useEffect, useState } from 'react';
import { COUNTRIES } from '../data/countries';
import { UI_TEXT } from '../data/translations';
import { fetchApprovedListings, fetchVerifiedSellers } from '../services/api';

const MarketplaceContext = createContext(null);

export function MarketplaceProvider({ children }) {
  // Default launch market: Burundi ('BI')
  const [countryCode, setCountryCodeState] = useState('BI');
  // Global Display Currency ('BIF' | 'USD' | 'RWF' | 'UGX' | 'KES' | 'TZS')
  const [displayCurrency, setDisplayCurrency] = useState('BIF');
  // Default language: English ('en') with one-tap toggle to French ('fr')
  const [language, setLanguage] = useState('en');
  const [listings, setListings] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const setCountryCode = (nextCode) => {
    setCountryCodeState(nextCode);
    const matched = COUNTRIES.find((c) => c.code === nextCode);
    if (matched && matched.currency) {
      setDisplayCurrency(matched.currency);
    }
  };

  useEffect(() => {
    let mounted = true;
    async function loadInitialData() {
      setLoading(true);
      const [loadedListings, loadedSellers] = await Promise.all([
        fetchApprovedListings(),
        fetchVerifiedSellers(),
      ]);
      if (mounted) {
        setListings(loadedListings);
        setSellers(loadedSellers);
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

  // Filter listings by selected country (or return all when 'ALL' East Africa is chosen)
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
