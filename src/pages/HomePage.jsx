import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  Building2,
  MapPin,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import {
  localizeCountry,
  localizeSellerBio,
  localizeSellerName,
} from '../utils/localize';
import CategoryIcon from '../components/CategoryIcon';
import EquipmentCard from '../components/EquipmentCard';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    countryCode,
    setCountryCode,
    activeCountry,
    language,
    t,
    listings,
    countryFilteredListings,
    sellers,
  } = useMarketplace();

  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [activeTab, setActiveTab] = useState('ALL'); // ALL | RENT | SALE

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedType) params.set('type', selectedType);
    navigate(`/equipment?${params.toString()}`);
  };

  const featuredListings = countryFilteredListings.filter((item) => item.is_featured);

  const filteredByTab = countryFilteredListings.filter((item) => {
    if (activeTab === 'RENT') {
      return item.listing_type === 'RENT' || item.listing_type === 'BOTH';
    }
    if (activeTab === 'SALE') {
      return item.listing_type === 'SALE' || item.listing_type === 'BOTH';
    }
    return true;
  });

  // Count how many listings exist per category (across selected country)
  const getCategoryCount = (catName) =>
    countryFilteredListings.filter(
      (l) => l.category.toLowerCase() === catName.toLowerCase()
    ).length;

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: "url('/images/equipment/excavator.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/85 to-slate-950 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full mb-5">
              <span>{activeCountry.flag}</span>
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
              {t.heroTitle}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Search Bar Card */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 bg-white text-slate-900 p-3 sm:p-4 rounded-2xl shadow-2xl border border-slate-200 max-w-5xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              {/* Keyword */}
              <div className="lg:col-span-5 relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-11 pr-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Category */}
              <div className="lg:col-span-3">
                <select
                  aria-label="Equipment category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">{t.allCategories}</option>
                  {EQUIPMENT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {language === 'fr' ? cat.nameFr : cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rent vs Sale */}
              <div className="lg:col-span-2">
                <select
                  aria-label="Transaction type"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">{t.allTypes}</option>
                  <option value="RENT">{t.forRent}</option>
                  <option value="SALE">{t.forSale}</option>
                </select>
              </div>

              {/* Submit */}
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full h-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm py-3 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>{t.searchBtn}</span>
                </button>
              </div>
            </div>

            {/* Quick City Filter Chips */}
            {activeCountry.cities && activeCountry.cities.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
                <span className="text-slate-400 font-semibold shrink-0 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  {language === 'fr' ? 'Villes :' : 'Popular hubs:'}
                </span>
                {activeCountry.cities.slice(0, 6).map((city) => (
                  <Link
                    key={city}
                    to={`/equipment?city=${encodeURIComponent(city)}`}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 font-semibold shrink-0 transition"
                  >
                    {city}
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* Trust Metrics Strip */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl text-xs sm:text-sm">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
              <div className="text-amber-400 font-extrabold text-lg sm:text-xl">
                11
              </div>
              <div className="text-slate-300 font-medium">
                {language === 'fr' ? 'Catégories BTP & Agricole' : 'Machinery Categories'}
              </div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
              <div className="text-amber-400 font-extrabold text-lg sm:text-xl">
                {listings.length}+
              </div>
              <div className="text-slate-300 font-medium">
                {language === 'fr' ? 'Engins Vérifiés Actifs' : 'Verified Fleet Units'}
              </div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
              <div className="text-amber-400 font-extrabold text-lg sm:text-xl">
                5 EAC
              </div>
              <div className="text-slate-300 font-medium">
                BI • RW • UG • KE • TZ
              </div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
              <div className="text-green-400 font-extrabold text-lg sm:text-xl">
                1-Tap
              </div>
              <div className="text-slate-300 font-medium">
                {language === 'fr' ? 'WhatsApp Sans Compte' : 'Direct WhatsApp Leads'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 11 OFFICIAL EQUIPMENT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.categoriesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t.categoriesSubtitle}
            </p>
          </div>
          <Link
            to="/equipment"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-600 hover:text-amber-700 shrink-0"
          >
            <span>{t.viewAllCategories}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {EQUIPMENT_CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat.name);
            return (
              <Link
                key={cat.id}
                to={`/equipment?category=${encodeURIComponent(cat.name)}`}
                className="group bg-white hover:bg-amber-50/40 border border-slate-200 hover:border-amber-400 rounded-2xl p-4 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                    <CategoryIcon name={cat.icon} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {count}
                  </span>
                </div>

                <div className="mt-3.5">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-amber-700 leading-snug">
                    {language === 'fr' ? cat.nameFr : cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {language === 'fr' ? cat.shortDescFr : cat.shortDesc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED MACHINERY SECTION */}
      {featuredListings.length > 0 && (
        <section className="bg-slate-900/5 border-y border-slate-200/80 py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-1 rounded-md mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {language === 'fr' ? 'Sélection Prioritaire' : 'Priority Placement'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {t.featuredTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  {t.featuredSubtitle}
                </p>
              </div>
              <Link
                to="/pricing"
                className="text-xs sm:text-sm font-bold text-slate-700 hover:text-amber-600 underline underline-offset-4"
              >
                {language === 'fr'
                  ? 'Mettre votre machine en vedette →'
                  : 'Feature your machine here →'}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredListings.slice(0, 4).map((listing) => (
                <EquipmentCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. LATEST VERIFIED LISTINGS (WITH RENT / SALE FILTER TABS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.latestTitle}{' '}
              <span className="text-amber-600">
                ({activeCountry.flag} {language === 'fr' ? activeCountry.nameFr : activeCountry.name})
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t.latestSubtitle}
            </p>
          </div>

          {/* Instant Filter Pills */}
          <div className="inline-flex bg-slate-200/80 p-1 rounded-xl self-start sm:self-auto">
            {[
              { id: 'ALL', label: t.allTypes },
              { id: 'RENT', label: t.forRent },
              { id: 'SALE', label: t.forSale },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredByTab.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-slate-600 font-medium mb-4">{t.noResults}</p>
            {countryCode !== 'ALL' && (
              <button
                type="button"
                onClick={() => setCountryCode('ALL')}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                🌍 {t.showAllEastAfrica}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredByTab.map((listing) => (
              <EquipmentCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
        {/* Contractor Reverse-Lead Strip */}
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-950 text-base sm:text-lg">
              {language === 'fr'
                ? 'Vous cherchez un engin précis ou plusieurs camions pour un chantier ?'
                : 'Need a specific machine or multi-truck fleet for an upcoming project?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              {language === 'fr'
                ? 'Envoyez votre besoin en 60 secondes — notre bureau de sourcing mobilise des propriétaires vérifiés.'
                : 'Post your requirement in 60 seconds — our sourcing desk connects you with verified owners.'}
            </p>
          </div>
          <Link
            to="/request"
            className="bg-slate-950 hover:bg-slate-800 text-amber-400 font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl shrink-0 transition"
          >
            {language === 'fr'
              ? 'Demander un Engin →'
              : 'Request Machinery →'}
          </Link>
        </div>
      </section>
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {language === 'fr'
                  ? 'Concessionnaires & Gestionnaires de Flotte Vérifiés'
                  : 'Verified Equipment Dealers & Fleet Operators'}
              </h2>
              <p className="text-sm text-slate-600">
                {language === 'fr'
                  ? 'Entreprises vérifiées au Burundi et dans la région EAC'
                  : 'Inspected fleet partners across Burundi and the East African Community'}
              </p>
            </div>
            <Link
              to="/dealers"
              className="text-sm font-bold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1"
            >
              <span>
                {language === 'fr' ? 'Voir tous les partenaires' : 'View Dealer Directory'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sellers.slice(0, 3).map((seller) => (
              <Link
                key={seller.seller_id}
                to={`/dealers/${seller.slug}`}
                className="flex items-start gap-3.5 p-4 rounded-2xl border border-slate-200 hover:border-amber-400 bg-slate-50/60 hover:bg-white transition"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 text-sm truncate">
                      {localizeSellerName(seller.name, language)}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {seller.city}, {localizeCountry(seller.country, language)} •{' '}
                    {seller.plan_tier === 'ENTERPRISE'
                      ? language === 'fr'
                        ? 'Concessionnaire Officiel'
                        : 'Official Dealer'
                      : seller.plan_tier}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    {localizeSellerBio(seller, language)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS + SELLER ONBOARDING CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center mb-8">
            {t.howItWorksTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">{t.step1Title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t.step1Desc}</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="w-11 h-11 rounded-xl bg-green-100 text-green-800 flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">{t.step2Title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t.step2Desc}</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">{t.step3Title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t.step3Desc}</p>
            </div>
          </div>
        </div>

        {/* Seller CTA Banner */}
        <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-10 lg:p-12 border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              {t.sellerBannerTitle}
            </h2>
            <p className="text-slate-300 mt-2 text-sm sm:text-base leading-relaxed">
              {t.sellerBannerDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/sell"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm px-6 py-3.5 rounded-xl transition shadow-sm"
            >
              {t.sellerBannerPrimary}
            </Link>
            <Link
              to="/pricing"
              className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-sm px-5 py-3.5 rounded-xl transition"
            >
              {t.sellerBannerSecondary}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
