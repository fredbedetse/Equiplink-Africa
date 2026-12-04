import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, MessageCircle, MapPin } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import { buildAdminWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  const { language, t } = useMarketplace();
  const supportWhatsAppUrl = buildAdminWhatsAppUrl(
    language === 'fr'
      ? 'Bonjour l’équipe EquipLink Africa, j’aimerais des informations sur votre marketplace.'
      : 'Hello EquipLink Africa team, I have a question about listing or renting equipment.'
  );

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16">
      {/* Anti-Fraud Safety Banner */}
      <div className="bg-amber-500/10 border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-amber-200">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
          <p>
            <strong className="text-amber-400">{t.safetyNoticeTitle}</strong>{' '}
            {t.safetyNoticeText}{' '}
            <Link
              to="/safety"
              className="font-bold text-amber-300 underline hover:text-white ml-1"
            >
              {language === 'fr' ? 'Guide de sécurité →' : 'Read Safety Guide →'}
            </Link>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Col 1: Brand & Mission */}
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-black">
              EL
            </div>
            <span className="text-lg font-extrabold text-white">
              EquipLink <span className="text-amber-400">Africa</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-4">
            {language === 'fr'
              ? 'Plateforme de location et vente d’équipements de construction, camions, groupes électrogènes et pièces détachées au Burundi et en Afrique de l’Est.'
              : 'Construction equipment rental and sales marketplace connecting contractors, fleet owners, and dealers across Burundi and East Africa.'}
          </p>
          <a
            href={supportWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-lg transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {language === 'fr' ? 'Support WhatsApp Direct' : 'WhatsApp Support Desk'}
            </span>
          </a>
        </div>

        {/* Col 2: Core Categories */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            {language === 'fr' ? 'Catégories Populaires' : 'Top Categories'}
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            {EQUIPMENT_CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/equipment?category=${encodeURIComponent(cat.name)}`}
                  className="hover:text-amber-400 transition"
                >
                  {language === 'fr' ? cat.nameFr : cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Marketplace & Sellers */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            {language === 'fr' ? 'Espace Vendeurs & Pro' : 'Sellers & Fleet Owners'}
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link to="/sell" className="hover:text-amber-400 transition">
                {language === 'fr'
                  ? 'Publier une Annonce Gratuite'
                  : 'Post Free Equipment Listing'}
              </Link>
            </li>
            <li>
              <Link to="/pricing" className="hover:text-amber-400 transition">
                {language === 'fr'
                  ? 'Plans Abonnement (10$ – 49$/mois)'
                  : 'Subscription Plans ($10 – $49/mo)'}
              </Link>
            </li>
            <li>
              <Link to="/dealers" className="hover:text-amber-400 transition">
                {language === 'fr'
                  ? 'Annuaire Concessionnaires Vérifiés'
                  : 'Verified Equipment Dealers'}
              </Link>
            </li>
            <li>
              <Link to="/equipment" className="hover:text-amber-400 transition">
                {language === 'fr' ? 'Parcourir Tout le Parc' : 'Browse All Machinery'}
              </Link>
            </li>
            <li>
              <Link to="/request" className="hover:text-amber-400 transition">
                {language === 'fr'
                  ? 'Demander un Engin (Sourcing Chantier)'
                  : 'Request Specific Machinery'}
              </Link>
            </li>
            <li>
              <Link to="/safety" className="hover:text-amber-400 transition">
                {language === 'fr'
                  ? 'Sécurité & Conditions d’Utilisation'
                  : 'Safety Guide & Terms of Use'}
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Regional Coverage */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            {language === 'fr' ? 'Couverture Afrique de l’Est' : 'East African Markets'}
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex items-center gap-2 text-amber-300 font-medium">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>🇧🇮 Burundi (Bujumbura, Gitega, Ngozi)</span>
            </li>
            <li>🇷🇼 Rwanda (Kigali, Musanze, Rubavu)</li>
            <li>
              🇺🇬 {language === 'fr' ? 'Ouganda' : 'Uganda'} (Kampala, Jinja, Mbarara)
            </li>
            <li>🇰🇪 Kenya (Nairobi, Mombasa, Kisumu)</li>
            <li>
              🇹🇿 {language === 'fr' ? 'Tanzanie' : 'Tanzania'} (Dar es Salaam, Arusha, Mwanza)
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500 px-4">
        © {new Date().getFullYear()} EquipLink Africa.{' '}
        {language === 'fr'
          ? 'Conçu pour les entreprises BTP, propriétaires d’engins et concessionnaires d’Afrique de l’Est.'
          : 'Built for East Africa’s Builders, Fleet Owners & Contractors.'}
      </div>
    </footer>
  );
}
