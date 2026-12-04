import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  MessageCircle,
  Clock,
  ShieldCheck,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import { COUNTRIES } from '../data/countries';
import { buildAdminWhatsAppUrl, isValidContactNumber } from '../utils/whatsapp';
import { localizeCategory, localizeCountry } from '../utils/localize';

const REAL_COUNTRIES = COUNTRIES.filter((c) => c.code !== 'ALL');

export default function RequestEquipmentPage() {
  const { language } = useMarketplace();
  const [phoneError, setPhoneError] = useState(false);

  const [req, setReq] = useState({
    category: 'Excavators',
    specs: '',
    quantity: '1',
    request_type: 'RENT',
    urgency: 'Immediate (Within 48h)',
    duration: '',
    operator_needed: 'Yes',
    country: 'Burundi',
    city_site: 'Bujumbura',
    notes: '',
    company_or_name: '',
    phone: '+257',
  });

  const selectedCountryObj =
    REAL_COUNTRIES.find((c) => c.name === req.country) || REAL_COUNTRIES[0];

  const handleChange = (field, val) => {
    setReq((prev) => ({ ...prev, [field]: val }));
  };

  const handleCountryChange = (newCountryName) => {
    const found =
      REAL_COUNTRIES.find((c) => c.name === newCountryName) || REAL_COUNTRIES[0];
    setReq((prev) => ({
      ...prev,
      country: found.name,
      city_site: found.cities[0] || '',
      phone: prev.phone.length <= 5 ? found.phonePrefix : prev.phone,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidContactNumber(req.phone)) { setPhoneError(true); return; }
    setPhoneError(false);
    const localizedCat = localizeCategory(req.category, language);
    const localizedCountry = localizeCountry(req.country, language);
    const urgencyFrMap = {
      'Immediate (Within 48h)': 'Urgent (Sous 48h)',
      'This Week': 'Cette semaine',
      'Within 2-4 Weeks': 'Sous 2 à 4 semaines',
    };
    const localizedUrgency =
      language === 'fr' ? urgencyFrMap[req.urgency] || req.urgency : req.urgency;

    const waMessage =
      language === 'fr'
        ? `DEMANDE D'ENGIN CHANTIER (EQUIPLINK AFRICA) :\n` +
          `• Catégorie : ${localizedCat} (Qté : ${req.quantity})\n` +
          `• Machine / Capacité souhaitée : ${req.specs || localizedCat}\n` +
          `• Besoin : ${req.request_type === 'SALE' ? 'Achat' : 'Location'}\n` +
          `• Lieu du chantier : ${req.city_site}, ${localizedCountry}\n` +
          `• Urgence / Début : ${localizedUrgency}\n` +
          `• Durée estimée : ${req.duration || 'À préciser'}\n` +
          `• Opérateur requis : ${req.operator_needed === 'Yes' ? 'Oui' : 'Non'}\n` +
          `• Client / Entreprise : ${req.company_or_name} (${req.phone})\n` +
          (req.notes ? `• Détails : ${req.notes}` : '')
        : `CONTRACTOR EQUIPMENT REQUEST (EQUIPLINK AFRICA):\n` +
          `• Category: ${req.category} (Qty: ${req.quantity})\n` +
          `• Machine / Capacity Needed: ${req.specs || req.category}\n` +
          `• Type: ${req.request_type === 'SALE' ? 'Purchase' : 'Rental'}\n` +
          `• Project Site: ${req.city_site}, ${req.country}\n` +
          `• Start / Urgency: ${req.urgency}\n` +
          `• Est. Duration: ${req.duration || 'TBD'}\n` +
          `• Operator Needed: ${req.operator_needed}\n` +
          `• Contractor / Client: ${req.company_or_name} (${req.phone})\n` +
          (req.notes ? `• Project Notes: ${req.notes}` : '');

    window.open(buildAdminWhatsAppUrl(waMessage), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full mb-3">
          <ClipboardList className="w-3.5 h-3.5" />
          <span>
            {language === 'fr'
              ? 'Service Sourcing Chantier Gratuit'
              : 'Free Contractor Sourcing Desk'}
          </span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
          {language === 'fr'
            ? 'Besoin d’un Engin Spécifique ou de Plusieurs Camions ?'
            : 'Need Specific Machinery or a Multi-Truck Fleet?'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
          {language === 'fr'
            ? 'Décrivez votre besoin de chantier en 60 secondes. Notre équipe mobilise immédiatement son réseau de propriétaires vérifiés au Burundi et en Afrique de l’Est.'
            : 'Tell us what your project site requires in 60 seconds. Our sourcing desk matches you with verified fleet owners across Burundi and East Africa.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form (8 cols) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr'
                  ? 'Catégorie d’Équipement *'
                  : 'Equipment Category *'}
              </label>
              <select
                value={req.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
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
                {language === 'fr' ? 'Quantité *' : 'Quantity Needed *'}
              </label>
              <input
                type="number"
                min="1"
                max="50"
                required
                value={req.quantity}
                onChange={(e) => handleChange('quantity', e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              {language === 'fr'
                ? 'Modèle, Tonnage ou Capacité Souhaitée *'
                : 'Desired Tonnage, Capacity or Model *'}
            </label>
            <input
              type="text"
              required
              value={req.specs}
              onChange={(e) => handleChange('specs', e.target.value)}
              placeholder={
                language === 'fr'
                  ? 'ex: Pelle 20T avec BRH, 3 Camions bennes 20m³, Groupe 200 kVA...'
                  : 'e.g., 20-Ton Excavator with breaker, 3x 20m³ Dump Trucks, 200 kVA Generator...'
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Location ou Achat' : 'Rent or Buy'}
              </label>
              <select
                value={req.request_type}
                onChange={(e) => handleChange('request_type', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              >
                <option value="RENT">
                  {language === 'fr' ? 'Location' : 'For Rent'}
                </option>
                <option value="SALE">
                  {language === 'fr' ? 'Achat' : 'To Purchase'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Début / Urgence' : 'Start Timeline'}
              </label>
              <select
                value={req.urgency}
                onChange={(e) => handleChange('urgency', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              >
                <option value="Immediate (Within 48h)">
                  {language === 'fr' ? 'Urgent (Sous 48h)' : 'Urgent (Within 48h)'}
                </option>
                <option value="This Week">
                  {language === 'fr' ? 'Cette semaine' : 'This Week'}
                </option>
                <option value="Within 2-4 Weeks">
                  {language === 'fr' ? 'Sous 2 à 4 semaines' : 'Within 2–4 Weeks'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Durée du Chantier' : 'Est. Duration'}
              </label>
              <input
                type="text"
                value={req.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder={
                  language === 'fr' ? 'ex: 15 jours, 3 mois' : 'e.g., 14 days, 3 months'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Pays *' : 'Country *'}
              </label>
              <select
                value={req.country}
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
                {language === 'fr' ? 'Ville / Site du Chantier *' : 'Project City / Site *'}
              </label>
              <input
                type="text"
                required
                list="req-cities"
                value={req.city_site}
                onChange={(e) => handleChange('city_site', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              />
              <datalist id="req-cities">
                {selectedCountryObj.cities.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr' ? 'Avec Opérateur ?' : 'Operator Required?'}
              </label>
              <select
                value={req.operator_needed}
                onChange={(e) => handleChange('operator_needed', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              >
                <option value="Yes">
                  {language === 'fr' ? 'Oui — Avec opérateur' : 'Yes — With Operator'}
                </option>
                <option value="No">
                  {language === 'fr' ? 'Non' : 'No'}
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr'
                  ? 'Votre Nom ou Entreprise BTP *'
                  : 'Your Name or Construction Company *'}
              </label>
              <input
                type="text"
                required
                value={req.company_or_name}
                onChange={(e) => handleChange('company_or_name', e.target.value)}
                placeholder={
                  language === 'fr'
                    ? 'ex: SOGEA / Ing. Patrick Nkurunziza'
                    : 'e.g., Horizon Construction SARL'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                {language === 'fr'
                  ? 'Votre WhatsApp / Téléphone *'
                  : 'Your WhatsApp / Phone *'}
              </label>
              <input
                type="tel"
                required
                value={req.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+257 79 000 000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              {language === 'fr'
                ? 'Précisions Supplémentaires (Optionnel)'
                : 'Additional Project Notes (Optional)'}
            </label>
            <textarea
              rows={2}
              value={req.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder={
                language === 'fr'
                  ? 'Nature des travaux (route, carrière, terrassement), budget cible...'
                  : 'Nature of work (road grading, quarry, excavation), target budget...'
              }
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>

          {phoneError && <p role="alert" className="text-red-800 text-sm font-semibold">
            {language === 'fr' ? 'Veuillez saisir un numéro complet avec indicatif international.' : 'Please enter a complete phone number with the international country code.'}
          </p>}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-extrabold text-base py-4 px-6 rounded-2xl shadow-md transition cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span>
              {language === 'fr'
                ? 'Envoyer Ma Demande sur WhatsApp Direct'
                : 'Send Equipment Request via WhatsApp'}
            </span>
          </button>
        </form>

        {/* Right Info Column (4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-slate-950 text-white rounded-3xl p-6 space-y-4 border border-slate-800">
            <h2 className="text-lg font-extrabold text-amber-400">
              {language === 'fr'
                ? 'Pourquoi Utiliser le Sourcing EquipLink ?'
                : 'Why Use EquipLink Sourcing?'}
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'fr'
                    ? 'Réponse rapide pour les urgences de chantier à Bujumbura, Gitega, Ngozi et dans la sous-région.'
                    : 'Fast response for urgent site mobilizations in Bujumbura, Gitega, Ngozi, and across the EAC.'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'fr'
                    ? 'Idéal pour les contrats multi-machines (ex: 1 pelle + 4 camions bennes + 1 compacteur).'
                    : 'Ideal for multi-machine packages (e.g., 1 excavator + 4 dump trucks + 1 compactor).'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'fr'
                    ? '0% de frais pour l’entrepreneur — mise en relation directe avec des propriétaires vérifiés.'
                    : '100% free for contractors — direct connection with verified machinery owners.'}
                </span>
              </li>
            </ul>

            <div className="pt-3 border-t border-slate-800">
              <Link
                to="/equipment"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
              >
                <span>
                  {language === 'fr'
                    ? 'Voir les machines déjà en ligne'
                    : 'Browse currently listed machines'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
