import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  MessageCircle,
  CheckCircle2,
  Camera,
  ShieldCheck,
  Sparkles,
  Send,
  Trash2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import { COUNTRIES } from '../data/countries';
import { submitEquipmentListing } from '../services/api';
import {
  buildAdminWhatsAppUrl,
  convertAmount,
  formatCurrencyAmount,
} from '../utils/whatsapp';

const REAL_COUNTRIES = COUNTRIES.filter((c) => c.code !== 'ALL');

export default function SellEquipmentPage() {
  const { language } = useMarketplace();

  const [form, setForm] = useState({
    title: '',
    category: 'Excavators',
    listing_type: 'RENT',
    price_amount: '',
    currency: 'USD',
    price_unit: 'per_day',
    negotiable: true,
    country: 'Burundi',
    city_region: 'Bujumbura',
    brand: '',
    model: '',
    year: '2020',
    condition: 'Used - Good',
    hours_or_km: '',
    operator_included: 'Yes',
    description: '',
    main_image_url: '',
    seller_name: '',
    whatsapp_number: '+257',
    phone_number: '+257',
    seller_tier: 'FREE',
    website_honeypot: '', // Anti-bot trap (must stay empty)
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedCountryObj =
    REAL_COUNTRIES.find((c) => c.name === form.country) || REAL_COUNTRIES[0];

  const handleCountryChange = (newCountryName) => {
    const found =
      REAL_COUNTRIES.find((c) => c.name === newCountryName) || REAL_COUNTRIES[0];
    setForm((prev) => ({
      ...prev,
      country: found.name,
      city_region: found.cities[0] || '',
      whatsapp_number:
        prev.whatsapp_number.length <= 5 ? found.phonePrefix : prev.whatsapp_number,
      phone_number:
        prev.phone_number.length <= 5 ? found.phonePrefix : prev.phone_number,
    }));
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const result = await submitEquipmentListing(form);
      setSubmittedResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg(
        language === 'fr'
          ? 'Une erreur réseau est survenue. Vous pouvez envoyer votre annonce directement par WhatsApp ci-dessous.'
          : 'A network error occurred. You can send your listing directly via WhatsApp instead.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Pre-filled WhatsApp summary so sellers can also send camera-roll photos in 1 tap
  const structuredWhatsAppSummary = buildAdminWhatsAppUrl(
    language === 'fr'
      ? `NOUVELLE ANNONCE EQUIPLINK AFRICA :\n` +
        `• Machine : ${form.title || 'Équipement'}\n` +
        `• Catégorie : ${form.category}\n` +
        `• Type : ${form.listing_type} (${form.price_amount || 'Sur demande'} ${form.currency} ${form.price_unit})\n` +
        `• Localisation : ${form.city_region}, ${form.country}\n` +
        `• Marque/Modèle/Année : ${form.brand} ${form.model} (${form.year})\n` +
        `• Heures/Km : ${form.hours_or_km || 'N/A'} | Opérateur : ${form.operator_included}\n` +
        `• Vendeur : ${form.seller_name} (${form.whatsapp_number})\n` +
        `• Plan : ${form.seller_tier}\n` +
        `(J'envoie les photos de la machine ci-dessous)`
      : `NEW EQUIPLINK LISTING SUBMISSION:\n` +
        `• Machine: ${form.title || 'Equipment'}\n` +
        `• Category: ${form.category}\n` +
        `• Type: ${form.listing_type} (${form.price_amount || 'POA'} ${form.currency} ${form.price_unit})\n` +
        `• Location: ${form.city_region}, ${form.country}\n` +
        `• Brand/Model/Year: ${form.brand} ${form.model} (${form.year})\n` +
        `• Hours/Km: ${form.hours_or_km || 'N/A'} | Operator: ${form.operator_included}\n` +
        `• Seller: ${form.seller_name} (${form.whatsapp_number})\n` +
        `• Plan: ${form.seller_tier}\n` +
        `(Attaching machine photos below)`
  );

  const quickConciergeWhatsAppUrl = buildAdminWhatsAppUrl(
    language === 'fr'
      ? `Bonjour EquipLink Africa, je souhaite publier un engin sur la marketplace. Voici les détails et les photos de ma machine :`
      : `Hello EquipLink Africa, I want to list my construction machine/truck on the marketplace. Sending details and photos now:`
  );

  if (submittedResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border-2 border-emerald-300 rounded-3xl p-7 sm:p-10 shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <span className="inline-block text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full">
            {language === 'fr'
              ? 'Statut : EN ATTENTE DE VÉRIFICATION'
              : 'Status: PENDING VERIFICATION'}
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {language === 'fr'
              ? 'Fiche prête ! Dernière étape : Envoyez vos photos sur WhatsApp'
              : 'Listing Details Ready! Final Step: Attach Photos on WhatsApp'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            {submittedResult.mode === 'google_sheets'
              ? language === 'fr'
                ? 'Vos informations ont été transmises à notre file de vérification Google Sheets. Cliquez ci-dessous pour envoyer 3 à 5 photos claires de votre machine sur WhatsApp.'
                : 'Your machine details have been queued in our Google Sheets verification log! Tap below to send 3–5 real photos from your phone on WhatsApp for fast approval.'
              : language === 'fr'
              ? 'Cliquez sur le bouton vert ci-dessous pour transmettre votre fiche pré-remplie et joindre 3 à 5 photos de votre machine directement depuis votre téléphone.'
              : 'Tap the green button below to send your pre-filled machine sheet and attach 3–5 real photos straight from your phone gallery for rapid approval.'}
          </p>

          {/* Easy Step-by-Step WhatsApp Photo Guide */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 sm:p-5 text-left max-w-xl mx-auto space-y-2 text-xs sm:text-sm text-slate-800">
            <div className="font-extrabold text-emerald-950 flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {language === 'fr'
                  ? 'Comment joindre vos photos en 15 secondes :'
                  : 'How to attach your photos in 15 seconds:'}
              </span>
            </div>
            <ol className="list-decimal pl-5 space-y-1 text-slate-700">
              <li>
                {language === 'fr'
                  ? 'Appuyez sur le bouton vert WhatsApp ci-dessous.'
                  : 'Tap the green WhatsApp button below.'}
              </li>
              <li>
                {language === 'fr'
                  ? 'Envoyez le message pré-rempli avec les détails de votre machine.'
                  : 'Send the pre-filled message with your machine details.'}
              </li>
              <li>
                {language === 'fr'
                  ? 'Appuyez sur l’icône 📷 / 📎 dans WhatsApp pour sélectionner 3 à 5 photos depuis votre téléphone.'
                  : 'Tap the 📷 Camera / 📎 Gallery icon inside WhatsApp to send 3–5 photos from your phone.'}
              </li>
            </ol>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={structuredWhatsAppSummary}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-extrabold text-base py-4 px-7 rounded-2xl shadow-md transition"
            >
              <MessageCircle className="w-5 h-5" />
              <span>
                {language === 'fr'
                  ? 'Envoyer Fiche + Photos sur WhatsApp'
                  : 'Send Listing + Photos on WhatsApp'}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setSubmittedResult(null)}
              className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm py-4 px-6 rounded-2xl transition cursor-pointer"
            >
              {language === 'fr'
                ? 'Publier une autre machine'
                : 'Submit Another Machine'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full mb-3">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>
            {language === 'fr'
              ? 'Jusqu’à 2 Machines Gratuites • 0% Commission'
              : 'Up to 2 Machines Free • 0% Commission'}
          </span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
          {language === 'fr'
            ? 'Publiez Votre Équipement ou Pièce Détachée'
            : 'List Your Construction Equipment or Spare Parts'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2">
          {language === 'fr'
            ? 'Remplissez le formulaire rapide ci-dessous ou envoyez directement vos photos à notre équipe sur WhatsApp.'
            : 'Fill out the quick form below or send your machine photos directly to our team via WhatsApp Concierge.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN (8 cols): Structured Seller Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-7"
        >
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-sm font-semibold p-4 rounded-2xl">
              {errorMsg}
            </div>
          )}

          {/* Hidden Honeypot Field for Bot Protection */}
          <input
            type="text"
            name="website_honeypot"
            tabIndex={-1}
            autoComplete="off"
            value={form.website_honeypot}
            onChange={(e) => handleChange('website_honeypot', e.target.value)}
            className="hidden"
          />

          {/* Section 1: Equipment Basics */}
          <div className="space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              1.{' '}
              {language === 'fr'
                ? 'Informations sur la Machine'
                : 'Equipment Details'}
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Titre de l’annonce *' : 'Listing Title *'}
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder={
                  language === 'fr'
                    ? 'ex: Pelle Hydraulique CAT 320D (20T) ou Chargeuse Komatsu'
                    : 'e.g., CAT 320D Hydraulic Excavator (20 Ton) or Komatsu Wheel Loader'
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Catégorie *' : 'Category *'}
                </label>
                <select
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {EQUIPMENT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {language === 'fr' ? cat.nameFr : cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Offre *' : 'Listing Type *'}
                </label>
                <select
                  value={form.listing_type}
                  onChange={(e) => {
                    const val = e.target.value;
                    handleChange('listing_type', val);
                    if (val === 'SALE') handleChange('price_unit', 'outright');
                    if (val === 'RENT' && form.price_unit === 'outright') {
                      handleChange('price_unit', 'per_day');
                    }
                  }}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="RENT">
                    {language === 'fr' ? 'À Louer (Location)' : 'For Rent'}
                  </option>
                  <option value="SALE">
                    {language === 'fr' ? 'À Vendre (Vente)' : 'For Sale'}
                  </option>
                  <option value="BOTH">
                    {language === 'fr'
                      ? 'Location ou Vente'
                      : 'Available for Both Rent & Sale'}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Marque' : 'Brand / Make'}
                </label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                  placeholder="CAT, Komatsu, HOWO..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Modèle' : 'Model'}
                </label>
                <input
                  type="text"
                  value={form.model}
                  onChange={(e) => handleChange('model', e.target.value)}
                  placeholder="320D, LW500FN..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Année' : 'Year'}
                </label>
                <input
                  type="number"
                  min="1985"
                  max="2027"
                  value={form.year}
                  onChange={(e) => handleChange('year', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Heures / Km' : 'Hours / Km'}
                </label>
                <input
                  type="text"
                  value={form.hours_or_km}
                  onChange={(e) => handleChange('hours_or_km', e.target.value)}
                  placeholder={language === 'fr' ? 'ex: 4 200 h' : 'e.g., 4,200 hrs'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'État' : 'Condition'}
                </label>
                <select
                  value={form.condition}
                  onChange={(e) => handleChange('condition', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                >
                  <option value="New">{language === 'fr' ? 'Neuf' : 'New'}</option>
                  <option value="Used - Excellent">
                    {language === 'fr'
                      ? 'Occasion - Excellent état'
                      : 'Used - Excellent'}
                  </option>
                  <option value="Used - Good">
                    {language === 'fr' ? 'Occasion - Bon état' : 'Used - Good'}
                  </option>
                  <option value="Refurbished">
                    {language === 'fr' ? 'Reconditionné' : 'Refurbished'}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr'
                    ? 'Opérateur / Chauffeur inclus ?'
                    : 'Operator / Driver Included?'}
                </label>
                <select
                  value={form.operator_included}
                  onChange={(e) =>
                    handleChange('operator_included', e.target.value)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                >
                  <option value="Yes">
                    {language === 'fr'
                      ? 'Oui — Opérateur inclus'
                      : 'Yes — Operator Included'}
                  </option>
                  <option value="Optional">
                    {language === 'fr' ? 'En option' : 'Optional'}
                  </option>
                  <option value="No">
                    {language === 'fr'
                      ? 'Non (Location nue / Vente)'
                      : 'No (Dry Rate / Outright Sale)'}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Pricing & Location */}
          <div className="space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              2.{' '}
              {language === 'fr'
                ? 'Tarification & Localisation'
                : 'Pricing & Yard Location'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Montant du Prix *' : 'Price Amount *'}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.price_amount}
                  onChange={(e) => handleChange('price_amount', e.target.value)}
                  placeholder="e.g., 220 or 1200000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                />
                {Number(form.price_amount) > 0 && (
                  <p className="text-[11px] font-semibold text-amber-700 mt-1">
                    {form.currency === 'USD'
                      ? `≈ ${formatCurrencyAmount(
                          convertAmount(form.price_amount, 'USD', 'BIF'),
                          'BIF'
                        )}`
                      : `≈ ${formatCurrencyAmount(
                          convertAmount(form.price_amount, form.currency, 'USD'),
                          'USD'
                        )}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Devise (BIF / USD)' : 'Currency (BIF / USD)'}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleChange('currency', 'BIF')}
                    className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      form.currency === 'BIF'
                        ? 'bg-slate-950 text-amber-400 border-slate-950'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    BIF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange('currency', 'USD')}
                    className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      form.currency === 'USD'
                        ? 'bg-slate-950 text-amber-400 border-slate-950'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    USD $
                  </button>
                  <select
                    aria-label="Currency"
                    value={form.currency}
                    onChange={(e) => handleChange('currency', e.target.value)}
                    className="flex-1 px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  >
                    <option value="BIF">BIF</option>
                    <option value="USD">USD ($)</option>
                    <option value="RWF">RWF</option>
                    <option value="UGX">UGX</option>
                    <option value="KES">KES</option>
                    <option value="TZS">TZS</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Unité Tarifaire' : 'Rate Period'}
                </label>
                <select
                  value={form.price_unit}
                  onChange={(e) => handleChange('price_unit', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                >
                  <option value="per_hour">
                    {language === 'fr' ? 'Par Heure' : 'Per Hour'}
                  </option>
                  <option value="per_day">
                    {language === 'fr' ? 'Par Jour' : 'Per Day'}
                  </option>
                  <option value="per_week">
                    {language === 'fr' ? 'Par Semaine' : 'Per Week'}
                  </option>
                  <option value="per_month">
                    {language === 'fr' ? 'Par Mois' : 'Per Month'}
                  </option>
                  <option value="outright">
                    {language === 'fr'
                      ? 'Prix de Vente Direct'
                      : 'Outright Sale Price'}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Pays *' : 'Country *'}
                </label>
                <select
                  value={form.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                >
                  {REAL_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {language === 'fr' ? c.nameFr : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Ville / Province *' : 'City / Region *'}
                </label>
                <input
                  type="text"
                  required
                  list="eac-city-suggestions"
                  value={form.city_region}
                  onChange={(e) => handleChange('city_region', e.target.value)}
                  placeholder="Bujumbura, Gitega, Ngozi..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
                <datalist id="eac-city-suggestions">
                  {selectedCountryObj.cities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr'
                  ? 'Description & Conditions *'
                  : 'Machine Description & Terms *'}
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder={
                  language === 'fr'
                    ? 'Décrivez la taille du godet/équipements, état d’entretien, conditions de carburant et disponibilité...'
                    : 'Describe attachment/bucket size, maintenance status, fuel terms, and mobilization availability...'
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Zero-Friction WhatsApp Photo Box (Replaces confusing URL input) */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Camera className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="text-xs sm:text-sm font-extrabold text-emerald-950">
                  {language === 'fr'
                    ? 'Photos de la Machine — Aucun lien requis ici !'
                    : 'Equipment Photos — No upload or link needed here!'}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {language === 'fr'
                    ? 'Remplissez simplement cette fiche et cliquez sur Valider ci-dessous. À l’écran suivant, un seul clic ouvre WhatsApp pour envoyer 3 à 5 photos directement depuis l’appareil photo ou la galerie de votre téléphone.'
                    : 'Simply complete this form and tap Submit below. On the next screen, one tap opens WhatsApp so you can send 3–5 photos straight from your phone camera or gallery.'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Seller Contact & Plan */}
          <div className="space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              3.{' '}
              {language === 'fr'
                ? 'Vos Coordonnées Vendeur'
                : 'Owner / Dealer Contact Info'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr'
                    ? 'Nom Entreprise ou Propriétaire *'
                    : 'Company or Owner Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.seller_name}
                  onChange={(e) => handleChange('seller_name', e.target.value)}
                  placeholder="e.g., Grands Lacs SARL / Jean Ndayishimiye"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr' ? 'Plan Souhaité' : 'Listing Tier'}
                </label>
                <select
                  value={form.seller_tier}
                  onChange={(e) => handleChange('seller_tier', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                >
                  <option value="FREE">
                    {language === 'fr'
                      ? 'Vendeur Gratuit (0$ — jusqu’à 2 machines)'
                      : 'Free Seller ($0 — up to 2 machines)'}
                  </option>
                  <option value="STARTER">
                    {language === 'fr'
                      ? 'Starter (10$/mois — Badge Vérifié)'
                      : 'Starter ($10/mo — Verified Badge)'}
                  </option>
                  <option value="PRO">
                    {language === 'fr'
                      ? 'Professionnel (25$/mois — Boutique + Boost)'
                      : 'Professional ($25/mo — Storefront + Boost)'}
                  </option>
                  <option value="ENTERPRISE">
                    {language === 'fr'
                      ? 'Concessionnaire Entreprise (49$/mois — Illimité)'
                      : 'Enterprise Dealer ($49/mo — Unlimited)'}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr'
                    ? 'Numéro WhatsApp (avec indicatif) *'
                    : 'WhatsApp Number (with country code) *'}
                </label>
                <input
                  type="tel"
                  required
                  value={form.whatsapp_number}
                  onChange={(e) =>
                    handleChange('whatsapp_number', e.target.value)
                  }
                  placeholder="+257 79 000 000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  {language === 'fr'
                    ? 'Téléphone Appels Directs *'
                    : 'Direct Phone Call Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone_number}
                  onChange={(e) => handleChange('phone_number', e.target.value)}
                  placeholder="+257 79 000 000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold text-base py-4 px-6 rounded-2xl shadow-md transition cursor-pointer"
          >
            <Send className="w-5 h-5" />
            <span>
              {submitting
                ? language === 'fr'
                  ? 'Envoi en cours...'
                  : 'Submitting...'
                : language === 'fr'
                ? 'Soumettre Mon Annonce pour Vérification'
                : 'Submit Equipment Listing for Approval'}
            </span>
          </button>
        </form>

        {/* RIGHT COLUMN (4 cols): WhatsApp Concierge Option & Seller Guidelines */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Option B: Instant WhatsApp Concierge */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-lg space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-green-600/20 border border-green-500/40 text-green-400 flex items-center justify-center">
              <Camera className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold">
              {language === 'fr'
                ? 'Pressé ? Envoyez Vos Photos sur WhatsApp'
                : 'Short on Time? List via WhatsApp'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {language === 'fr'
                ? 'Vous êtes sur chantier ou au dépôt ? Envoyez simplement 3–5 photos claires, la ville et votre tarif sur notre WhatsApp — notre équipe crée l’annonce pour vous.'
                : 'On a job site or quarry? Send 3–5 clear photos, city, and rental/sale rate directly to our WhatsApp desk and our team will publish it for you.'}
            </p>
            <a
              href={quickConciergeWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-extrabold text-sm py-3.5 px-5 rounded-xl transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {language === 'fr'
                  ? 'Envoyer sur WhatsApp Direct'
                  : 'List via WhatsApp Concierge'}
              </span>
            </a>
          </div>

          {/* Photo & Verification Tips */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
              <ShieldCheck className="w-5 h-5 text-amber-500" />
              <span>
                {language === 'fr'
                  ? 'Critères de Validation Rapide'
                  : 'Fast Approval Guidelines'}
              </span>
            </div>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-2 list-disc pl-5">
              <li>
                {language === 'fr'
                  ? 'Photos réelles prises de jour (avant, profil, cabine/compteur d’heures).'
                  : 'Real daylight photos (front, side profile, cabin/hour-meter). No watermarked stock images.'}
              </li>
              <li>
                {language === 'fr'
                  ? 'Numéro WhatsApp actif en Afrique de l’Est (+257, +250, +256, +254, +255).'
                  : 'Active East African WhatsApp number (+257, +250, +256, +254, +255).'}
              </li>
              <li>
                {language === 'fr'
                  ? 'Tarif clair en BIF, USD ou devise locale.'
                  : 'Clear hourly/daily/monthly rate or sale price.'}
              </li>
            </ul>

            <div className="pt-3 border-t border-slate-100">
              <Link
                to="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-600 hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {language === 'fr'
                    ? 'Comparer les plans Starter (10$), Pro (25$) & Entreprise (49$) →'
                    : 'Compare Starter ($10), Pro ($25) & Enterprise ($49) plans →'}
                </span>
              </Link>
            </div>
          </div>

          {/* Manage or Delete Existing Listing Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs sm:text-sm">
              <Trash2 className="w-4 h-4 text-slate-500" />
              <span>
                {language === 'fr'
                  ? 'Modifier ou Supprimer une Annonce Existante ?'
                  : 'Need to Edit or Delete an Existing Listing?'}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'fr'
                ? 'Envoyez-nous la référence de votre machine depuis le numéro WhatsApp enregistré lors de la publication pour la modifier ou la supprimer définitivement.'
                : 'Message us from the WhatsApp number registered on your listing with the Reference ID to update pricing, mark rented/sold, or permanently delete it.'}
            </p>
            <a
              href={buildAdminWhatsAppUrl(
                language === 'fr'
                  ? 'Bonjour Admin EquipLink, je souhaite modifier ou supprimer définitivement mon annonce existante (Réf : EQ-...) :'
                  : 'Hello EquipLink Admin, I would like to edit or permanently delete my existing listing (Ref: EQ-...):'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 hover:text-red-600 underline"
            >
              <span>
                {language === 'fr'
                  ? 'Demander une suppression sur WhatsApp →'
                  : 'Request Listing Deletion via WhatsApp →'}
              </span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
