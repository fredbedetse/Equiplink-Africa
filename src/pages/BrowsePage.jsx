import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  MapPin,
  UserCheck,
  Building2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import {
  localizeCategory,
  localizeCondition,
  localizeCountry,
  localizeListingTitle,
  localizeSellerName,
} from '../utils/localize';
import CategoryIcon from '../components/CategoryIcon';
import EquipmentCard from '../components/EquipmentCard';
import { FX_RATES_PER_USD } from '../utils/whatsapp';

/**
 * Approximate FX helper solely for consistent Low->High / High->Low sorting
 * across mixed USD and local East African currency listings.
 */
function toComparableUsd(listing) {
  const amount = Number(listing.price_amount || 0);
  const rate = FX_RATES_PER_USD[listing.currency] || 1;
  return amount / rate;
}

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const {
    countryCode,
    setCountryCode,
    activeCountry,
    language,
    t,
    countryFilteredListings,
    sellers,
  } = useMarketplace();

  // Read current filter values from URL query params
  const q = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedType = searchParams.get('type') || ''; // '' | 'RENT' | 'SALE'
  const selectedCity = searchParams.get('city') || '';
  const selectedCondition = searchParams.get('condition') || '';
  const operatorOnly = searchParams.get('operator') === 'yes';
  const selectedSellerId = searchParams.get('seller') || '';
  const sortBy = searchParams.get('sort') || 'featured'; // featured | newest | price_asc | price_desc

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  // Available cities from either active country config or current listings
  const availableCities = useMemo(() => {
    const citySet = new Set(activeCountry.cities || []);
    countryFilteredListings.forEach((item) => {
      if (item.city_region) citySet.add(item.city_region);
    });
    return Array.from(citySet).sort();
  }, [activeCountry, countryFilteredListings]);

  const activeSeller = useMemo(
    () => sellers.find((s) => s.seller_id === selectedSellerId),
    [sellers, selectedSellerId]
  );

  // Apply all filters & sorting
  const filteredListings = useMemo(() => {
    const query = q.trim().toLowerCase();

    const matched = countryFilteredListings.filter((item) => {
      if (
        selectedCategory &&
        item.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedType === 'RENT' &&
        item.listing_type !== 'RENT' &&
        item.listing_type !== 'BOTH'
      ) {
        return false;
      }

      if (
        selectedType === 'SALE' &&
        item.listing_type !== 'SALE' &&
        item.listing_type !== 'BOTH'
      ) {
        return false;
      }

      if (
        selectedCity &&
        item.city_region.toLowerCase() !== selectedCity.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedCondition &&
        item.condition.toLowerCase() !== selectedCondition.toLowerCase()
      ) {
        return false;
      }

      if (operatorOnly && item.operator_included !== 'Yes') {
        return false;
      }

      if (selectedSellerId && item.seller_id !== selectedSellerId) {
        return false;
      }

      if (query) {
        const searchable = [
          item.id,
          item.title,
          item.title_fr,
          localizeListingTitle(item, 'fr'),
          item.category,
          localizeCategory(item.category, 'fr'),
          item.brand,
          item.model,
          item.city_region,
          item.country,
          localizeCountry(item.country, 'fr'),
          item.seller_name,
          item.description,
          item.description_fr,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(query)) return false;
      }

      return true;
    });

    // Sort results
    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return String(b.created_at).localeCompare(String(a.created_at));
      }
      if (sortBy === 'price_asc' || sortBy === 'price_desc') {
        const priceA = toComparableUsd(a);
        const priceB = toComparableUsd(b);
        // Price-on-request listings must not appear as free equipment.
        if (priceA <= 0 || priceB <= 0) {
          return priceA <= 0 && priceB <= 0 ? 0 : priceA <= 0 ? 1 : -1;
        }
        return sortBy === 'price_asc' ? priceA - priceB : priceB - priceA;
      }
      // Default: 'featured' first, then newest
      if (a.is_featured !== b.is_featured) {
        return a.is_featured ? -1 : 1;
      }
      return String(b.created_at).localeCompare(String(a.created_at));
    });
  }, [
    countryFilteredListings,
    q,
    selectedCategory,
    selectedType,
    selectedCity,
    selectedCondition,
    operatorOnly,
    selectedSellerId,
    sortBy,
  ]);

  const activeFilterCount = [
    q,
    selectedCategory,
    selectedType,
    selectedCity,
    selectedCondition,
    operatorOnly ? 'yes' : '',
    selectedSellerId,
  ].filter(Boolean).length;

  const getCategoryCount = (catName) =>
    countryFilteredListings.filter(
      (item) => item.category.toLowerCase() === catName.toLowerCase()
    ).length;

  const filterControls = (
    <div className="space-y-6">
      {/* 1. Transaction Type */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
          {language === 'fr' ? 'Type de Transaction' : 'Transaction Type'}
        </h3>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { value: '', label: language === 'fr' ? 'Tous' : 'All' },
            { value: 'RENT', label: t.forRent },
            { value: 'SALE', label: t.forSale },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateParam('type', opt.value)}
              className={`py-2 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedType === opt.value
                  ? 'bg-slate-900 text-amber-400 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Equipment Category */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            {language === 'fr' ? 'Catégorie d’Engin' : 'Equipment Category'}
          </h3>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => updateParam('category', '')}
              className="text-xs font-bold text-amber-600 hover:underline cursor-pointer"
            >
              {language === 'fr' ? 'Tout voir' : 'Reset'}
            </button>
          )}
        </div>

        <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
          {EQUIPMENT_CATEGORIES.map((cat) => {
            const isSelected =
              selectedCategory.toLowerCase() === cat.name.toLowerCase();
            const count = getCategoryCount(cat.name);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateParam('category', isSelected ? '' : cat.name)
                }
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <CategoryIcon
                    name={cat.icon}
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-slate-950' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">
                    {language === 'fr' ? cat.nameFr : cat.name}
                  </span>
                </span>
                <span
                  className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                    isSelected
                      ? 'bg-slate-950/15 text-slate-950'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. City / Region */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          {language === 'fr' ? 'Ville / Province' : 'City / Hub'}
        </h3>
        <select
          aria-label="Filter by city"
          value={selectedCity}
          onChange={(e) => updateParam('city', e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">
            {language === 'fr'
              ? `Toutes les villes (${activeCountry.nameFr})`
              : `All Cities (${activeCountry.name})`}
          </option>
          {availableCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* 4. Condition */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          {language === 'fr' ? 'État de la Machine' : 'Machine Condition'}
        </h3>
        <select
          aria-label="Filter by condition"
          value={selectedCondition}
          onChange={(e) => updateParam('condition', e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">
            {language === 'fr' ? 'Tous les états' : 'Any Condition'}
          </option>
          <option value="New">{language === 'fr' ? 'Neuf' : 'New'}</option>
          <option value="Used - Excellent">
            {language === 'fr' ? 'Occasion - Excellent' : 'Used - Excellent'}
          </option>
          <option value="Used - Good">
            {language === 'fr' ? 'Occasion - Bon état' : 'Used - Good'}
          </option>
        </select>
      </div>

      {/* 5. Operator Included Toggle */}
      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 cursor-pointer">
        <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
          <UserCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{t.operatorIncluded}</span>
        </span>
        <input
          type="checkbox"
          checked={operatorOnly}
          onChange={(e) =>
            updateParam('operator', e.target.checked ? 'yes' : '')
          }
          className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
        />
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>
            {language === 'fr'
              ? 'Réinitialiser tous les filtres'
              : 'Reset All Filters'}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page Header & Search Bar */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 sm:p-7 mb-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-1">
              <span>{activeCountry.flag}</span>
              <span>
                {language === 'fr' ? activeCountry.nameFr : activeCountry.name}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {(selectedCategory && localizeCategory(selectedCategory, language)) ||
                (language === 'fr'
                  ? 'Catalogue Engins & Pièces BTP'
                  : 'Browse Construction Equipment')}
            </h1>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs font-semibold text-slate-400">
              {language === 'fr' ? 'Trier par :' : 'Sort by:'}
            </span>
            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="featured">
                {language === 'fr' ? 'En Vedette d’abord' : 'Featured First'}
              </option>
              <option value="newest">
                {language === 'fr' ? 'Plus récents' : 'Newest Listed'}
              </option>
              <option value="price_asc">
                {language === 'fr' ? 'Prix : Croissant' : 'Price: Low to High'}
              </option>
              <option value="price_desc">
                {language === 'fr' ? 'Prix : Décroissant' : 'Price: High to Low'}
              </option>
            </select>
          </div>
        </div>

        {/* Instant Keyword Search + Mobile Filter Trigger */}
        <div className="flex gap-2.5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-11 pr-9 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => updateParam('q', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm px-4 py-3 rounded-xl shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{language === 'fr' ? 'Filtres' : 'Filters'}</span>
            {activeFilterCount > 0 && (
              <span className="bg-slate-950 text-amber-400 text-[11px] font-black px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Filter Panel */}
      {mobileFiltersOpen && (
        <div className="lg:hidden bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-lg">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <h2 className="font-extrabold text-slate-900 text-base">
              {language === 'fr' ? 'Filtrer les Machines' : 'Filter Equipment'}
            </h2>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {filterControls}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="mt-5 w-full bg-slate-950 text-amber-400 font-bold text-sm py-3 rounded-xl"
          >
            {language === 'fr'
              ? `Voir les ${filteredListings.length} résultats`
              : `Show ${filteredListings.length} Results`}
          </button>
        </div>
      )}

      {/* Main Layout: Desktop Sidebar + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 sticky top-28 shadow-xs">
          {filterControls}
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-5">
          {/* Seller Filter Banner (if filtering by specific fleet owner) */}
          {activeSeller && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-amber-800">
                    {language === 'fr' ? 'Flotte du Vendeur' : 'Showing Fleet From'}
                  </div>
                  <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                    {localizeSellerName(activeSeller.name, language)} ({activeSeller.city},{' '}
                    {localizeCountry(activeSeller.country, language)})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateParam('seller', '')}
                className="text-xs font-bold text-slate-700 hover:text-slate-950 underline cursor-pointer shrink-0"
              >
                {language === 'fr' ? 'Voir tous les vendeurs' : 'Show all sellers'}
              </button>
            </div>
          )}

          {/* Active Filter Pills Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-600">
              <strong className="text-slate-950 font-extrabold">
                {filteredListings.length}
              </strong>{' '}
              {language === 'fr'
                ? 'équipement(s) vérifié(s) disponible(s)'
                : 'verified machine(s) available'}
            </div>

            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1 bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full">
                    {localizeCategory(selectedCategory, language)}
                    <button
                      type="button"
                      onClick={() => updateParam('category', '')}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {selectedType && (
                  <span className="inline-flex items-center gap-1 bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full">
                    {selectedType === 'RENT' ? t.forRent : t.forSale}
                    <button
                      type="button"
                      onClick={() => updateParam('type', '')}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {selectedCity && (
                  <span className="inline-flex items-center gap-1 bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full">
                    <MapPin className="w-3 h-3" />
                    {selectedCity}
                    <button
                      type="button"
                      onClick={() => updateParam('city', '')}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {selectedCondition && (
                  <span className="inline-flex items-center gap-1 bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full">
                    {localizeCondition(selectedCondition, language)}
                    <button
                      type="button"
                      onClick={() => updateParam('condition', '')}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Cards Grid or Empty State */}
          {filteredListings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-10 sm:p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {t.noResults}
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {language === 'fr'
                  ? 'Essayez d’élargir vos critères ou d’afficher les équipements disponibles dans toute l’Afrique de l’Est.'
                  : 'Try clearing one of your active filters, or switch to All East Africa to view cross-border fleet units.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    {language === 'fr' ? 'Effacer les filtres' : 'Clear All Filters'}
                  </button>
                )}
                {countryCode !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setCountryCode('ALL')}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    🌍 {t.showAllEastAfrica}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <EquipmentCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}

          {/* Bottom Sourcing & Seller CTA */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-8">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                {language === 'fr'
                  ? 'Vous cherchez un engin spécifique non listé ?'
                  : 'Need a specific machine or multi-truck contract?'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {language === 'fr'
                  ? 'Envoyez une demande de sourcing gratuite ou publiez votre propre machine.'
                  : 'Submit a free contractor sourcing request, or list your own idle machine free.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/request"
                className="bg-green-600 hover:bg-green-500 text-white font-extrabold text-xs sm:text-sm px-4 py-3 rounded-xl transition"
              >
                {t.navRequest}
              </Link>
              <Link
                to="/sell"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm px-4 py-3 rounded-xl transition"
              >
                {t.navListFree}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
