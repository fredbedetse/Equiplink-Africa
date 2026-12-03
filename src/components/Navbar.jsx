import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  PlusCircle,
  Globe,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { useMarketplace } from '../context/MarketplaceContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    countryCode,
    setCountryCode,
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
      {/* Top Regional Trust & Localization Strip */}
      <div className="bg-slate-900 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">
              {language === 'fr'
                ? ' Zéro commission acheteur • Contact WhatsApp direct vérifié'
                : 'Zero buyer commission • Direct verified WhatsApp contact'}
            </span>
            <span className="sm:hidden">
              {language === 'fr' ? 'Engins BTP Vérifiés' : 'Verified Machinery'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Country Switcher */}
            <label className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md px-2 py-0.5 cursor-pointer">
              <MapPin className="w-3 h-3 text-amber-400" />
              <select
                aria-label="Select country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.flag} {language === 'fr' ? c.nameFr : c.name}
                  </option>
                ))}
              </select>
            </label>

            {/* EN / FR Language Switcher */}
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md p-0.5">
              <Globe className="w-3 h-3 text-slate-400 ml-1.5 mr-1 hidden sm:inline" />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition ${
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
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition ${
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
              Burundi • EAC Machinery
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
