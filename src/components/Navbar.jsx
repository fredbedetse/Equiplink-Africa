import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  PlusCircle,
  Globe,
  ShieldCheck,
  MapPin,
  Coins,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { SUPPORTED_CURRENCIES } from '../utils/whatsapp';
import { useMarketplace } from '../context/MarketplaceContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    countryCode,
    setCountryCode,
    displayCurrency,
    setDisplayCurrency,
    language,
    setLanguage,
    t,
  } = useMarketplace();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors px-2.5 py-1.5 rounded-lg ${
      isActive
        ? 'text-amber-400 bg-slate-800/90'
        : 'text-slate-200 hover:text-amber-400 hover:bg-slate-800/50'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-slate-950 text-white border-b border-slate-800 shadow-md">
      {/* Top Regional, Currency & Language Strip */}
      <div className="bg-slate-900 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-2 text-xs">
          <div className="hidden md:flex items-center gap-2 text-slate-300 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {language === 'fr'
                ? 'Zéro commission acheteur • Contact WhatsApp direct vérifié'
                : 'Zero buyer commission • Direct verified WhatsApp contact'}
            </span>
          </div>

          <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-1.5 sm:gap-2.5">
            {/* Country Switcher */}
            <label className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md px-2 py-1 cursor-pointer">
              <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
              <select
                aria-label="Select country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer max-w-28 sm:max-w-none"
              >
                {COUNTRIES.map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    className="bg-slate-900 text-white"
                  >
                    {c.flag} {language === 'fr' ? c.nameFr : c.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Instant BIF / USD Toggle + Full EAC Currency Selector */}
              <div className="flex items-center bg-slate-800 border border-amber-500/40 rounded-md p-0.5">
                <button
                  type="button"
                  onClick={() => setDisplayCurrency('BIF')}
                  className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition cursor-pointer ${
                    displayCurrency === 'BIF'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  BIF
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayCurrency('USD')}
                  className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition cursor-pointer ${
                    displayCurrency === 'USD'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  USD $
                </button>
                <select
                  aria-label="More East African currencies"
                  value={displayCurrency}
                  onChange={(e) => setDisplayCurrency(e.target.value)}
                  className="hidden sm:inline-block bg-transparent text-[11px] font-bold text-amber-300 pl-1 pr-0.5 focus:outline-none cursor-pointer"
                >
                  {SUPPORTED_CURRENCIES.map((curr) => (
                    <option
                      key={curr.code}
                      value={curr.code}
                      className="bg-slate-900 text-white"
                    >
                      {curr.code}
                    </option>
                  ))}
                </select>
              </div>

              {/* EN / FR Language Switcher */}
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md p-0.5">
                <Globe className="w-3 h-3 text-slate-400 ml-1.5 mr-1 hidden sm:inline" />
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                    language === 'en'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('fr')}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                    language === 'fr'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  FR
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-sm group-hover:bg-amber-400 transition">
            EL
          </div>
          <div className="leading-tight">
            <div className="text-lg font-extrabold tracking-tight text-white">
              EquipLink <span className="text-amber-400">Africa</span>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              {language === 'fr' ? 'Burundi • Engins BTP EAC' : 'Burundi • EAC Machinery'}
            </div>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <NavLink to="/" end className={navLinkClass}>
            {t.navHome}
          </NavLink>
          <NavLink to="/equipment" className={navLinkClass}>
            {t.navBrowse}
          </NavLink>
          <NavLink to="/dealers" className={navLinkClass}>
            {t.navDealers}
          </NavLink>
          <NavLink to="/request" className={navLinkClass}>
            {t.navRequest}
          </NavLink>
          <NavLink to="/pricing" className={navLinkClass}>
            {t.navPricing}
          </NavLink>
        </nav>

        {/* Primary Seller CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2">
          <Link
            to="/sell"
            className="hidden sm:inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.navListFree}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-white"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800 px-4 pt-3 pb-5 space-y-2">
          {/* Mobile Currency Selector Row */}
          <div className="flex items-center justify-between bg-slate-800/80 rounded-xl px-3 py-2.5 mb-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Coins className="w-4 h-4 text-amber-400" />
              {language === 'fr' ? 'Devise affichée :' : 'Display Currency:'}
            </span>
            <select
              aria-label="Select currency"
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value)}
              className="bg-slate-950 border border-amber-500/50 text-amber-400 text-xs font-extrabold rounded-lg px-2.5 py-1.5"
            >
              {SUPPORTED_CURRENCIES.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.label}
                </option>
              ))}
            </select>
          </div>

          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800"
          >
            {t.navHome}
          </NavLink>
          <NavLink
            to="/equipment"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800"
          >
            {t.navBrowse}
          </NavLink>
          <NavLink
            to="/dealers"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800"
          >
            {t.navDealers}
          </NavLink>
          <NavLink
            to="/request"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800"
          >
            {t.navRequest}
          </NavLink>
          <NavLink
            to="/pricing"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800"
          >
            {t.navPricing}
          </NavLink>
          <Link
            to="/sell"
            onClick={() => setMobileOpen(false)}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-bold text-sm px-4 py-3 rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.navListFree}</span>
          </Link>
        </div>
      )}
    </header>
  );
}
