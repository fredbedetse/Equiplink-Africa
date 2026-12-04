import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  FileCheck2,
  Award,
  BadgeCheck,
  MessageCircle,
  Flag,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { buildAdminWhatsAppUrl } from '../utils/whatsapp';

export default function SafetyPage() {
  const { language } = useMarketplace();

  const reportFraudUrl = buildAdminWhatsAppUrl(
    language === 'fr'
      ? 'Bonjour Sécurité EquipLink Africa, je souhaite signaler une annonce suspecte ou poser une question de vérification :'
      : 'Hello EquipLink Africa Safety Team, I want to report a suspicious listing or ask a verification question:'
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Hero */}
      <div className="bg-slate-950 text-white rounded-3xl p-7 sm:p-10 border border-slate-800 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-400/30 px-3 py-1 rounded-full">
          <ShieldCheck className="w-4 h-4" />
          <span>
            {language === 'fr'
              ? 'Confiance, Inspection & Anti-Fraude'
              : 'Trust, Inspection & Fraud Prevention'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          {language === 'fr'
            ? 'Guide de Sécurité pour Louer ou Acheter un Engin en Afrique de l’Est'
            : 'How to Rent or Buy Heavy Machinery Safely Across East Africa'}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          {language === 'fr'
            ? 'Les équipements de construction représentent des montants importants. Suivez ces règles d’or avant tout contrat ou paiement.'
            : 'Heavy machinery involves high-value contracts. Follow these golden inspection and payment rules on every rental or purchase.'}
        </p>
      </div>

      {/* Golden Rule Warning Box */}
      <div className="bg-red-50 border-2 border-red-200 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
        <ShieldAlert className="w-8 h-8 text-red-600 shrink-0 mt-0.5" />
        <div className="space-y-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-red-950">
            {language === 'fr'
              ? 'Règle d’Or n°1 : Zéro Avance Mobile Money Avant Inspection Physique'
              : 'Golden Rule #1: Zero Advance Mobile Money Before Physical Inspection'}
          </h2>
          <p className="text-sm text-red-900/90 leading-relaxed">
            {language === 'fr'
              ? 'N’envoyez jamais d’acompte de réservation, de frais de carburant, de porte-char ou de dédouanement par Lumicash, Ecocash, MTN MoMo ou M-Pesa à une personne que vous n’avez pas rencontrée devant la machine au dépôt.'
              : 'Never send reservation deposits, fuel money, low-bed transport fees, or customs clearance charges via Lumicash, Ecocash, MTN MoMo, or M-Pesa before physically inspecting the machine at the yard.'}
          </p>
        </div>
      </div>

      {/* 3-Step Physical Inspection & Contract Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">
            {language === 'fr'
              ? '1. Inspection Mécanique sur Parc'
              : '1. On-Site Yard Inspection'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {language === 'fr'
              ? 'Démarrez le moteur à froid, testez la pression hydraulique sous charge, vérifiez la plaque constructeur (numéro de série/châssis) et l’usure des chenilles ou pneus.'
              : 'Test cold-start engine behavior, hydraulic pump pressure under load, chassis/serial plate numbers, and undercarriage or OTR tire wear.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">
            {language === 'fr'
              ? '2. Vérification des Documents'
              : '2. Ownership & Customs Papers'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {language === 'fr'
              ? 'Pour un achat ou une location longue durée, vérifiez la carte rose / immatriculation OBR, le NIF/RC de la société et l’identité du signataire.'
              : 'Verify original registration cards, customs duty clearance (OBR / RRA / URA / KRA / TRA), company NIF/RC certificate, and signatory ID.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">
            {language === 'fr'
              ? '3. Contrat Écrit Clair'
              : '3. Written Rental / Sale Contract'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {language === 'fr'
              ? 'Précisez par écrit : heures minimales par jour, prise en charge du carburant, logement/repas opérateur, transport porte-char et maintenance.'
              : 'Document minimum daily hours, fuel supply, operator allowances, low-bed mobilization/demobilization, and breakdown replacement terms.'}
          </p>
        </div>
      </div>

      {/* Understanding Seller Badges */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900">
          {language === 'fr'
            ? 'Comprendre les Badges Vendeurs EquipLink Africa'
            : 'Understanding EquipLink Seller Verification Badges'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-extrabold text-amber-950">
              <Award className="w-4 h-4 text-amber-600" />
              <span>
                {language === 'fr'
                  ? 'Concessionnaire Officiel (Enterprise)'
                  : 'Official Dealer (Enterprise)'}
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {language === 'fr'
                ? 'Entreprise établie disposant d’un dépôt physique vérifié, registre de commerce/NIF confirmé et flotte active.'
                : 'Established machinery dealership or major plant-hire company with confirmed physical depot, business registration (NIF/RC), and active fleet.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-extrabold text-emerald-950">
              <BadgeCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {language === 'fr'
                  ? 'Vendeur Vérifié / Flotte Pro'
                  : 'Verified Seller / Pro Fleet'}
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {language === 'fr'
                ? 'Propriétaire d’engins abonné ayant confirmé sa ligne WhatsApp active et fourni des photos réelles vérifiées par l’administrateur.'
                : 'Subscribed fleet owner whose active WhatsApp line and real equipment photographs have been reviewed by EquipLink Admin.'}
            </p>
          </div>
        </div>
      </div>

      {/* Support & Fraud Reporting Contact Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-extrabold">
            {language === 'fr'
              ? 'Signaler une Annonce ou Contacter l’Équipe EquipLink'
              : 'Report a Suspicious Listing or Contact EquipLink Support'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {language === 'fr'
              ? 'Notre équipe retire toute annonce frauduleuse ou indisponible en quelques minutes.'
              : 'Our admin team investigates and removes inaccurate or suspicious listings rapidly.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={reportFraudUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-extrabold text-sm px-5 py-3.5 rounded-xl transition"
          >
            <Flag className="w-4 h-4" />
            <span>
              {language === 'fr'
                ? 'WhatsApp Sécurité & Support'
                : 'WhatsApp Safety Desk'}
            </span>
          </a>
          <Link
            to="/equipment"
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-sm px-5 py-3.5 rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'fr' ? 'Catalogue' : 'Browse Catalog'}</span>
          </Link>
        </div>
      </div>

      {/* Terms of Use & Platform Liability Disclaimer */}
      <div className="bg-slate-100 border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
          {language === 'fr'
            ? 'Conditions d’Utilisation & Clause de Non-Responsabilité'
            : 'Terms of Use & Marketplace Liability Disclaimer'}
        </h2>
        <p>
          {language === 'fr'
            ? 'EquipLink Africa agit exclusivement en tant que plateforme de publication d’annonces et de mise en relation entre propriétaires d’équipements, concessionnaires et entrepreneurs BTP en Afrique de l’Est. Sauf contrat écrit distinct signé directement par EquipLink Africa, la plateforme n’est partie à aucun contrat de location, de vente, de transport ou de paiement conclu entre utilisateurs.'
            : 'EquipLink Africa operates strictly as an online advertising and connection marketplace linking equipment owners, dealers, and contractors across East Africa. Unless explicitly stated in a separate written contract signed directly by EquipLink Africa, the platform is not a party to any rental, sale, transport, or payment transaction between users.'}
        </p>
        <p>
          {language === 'fr'
            ? 'Il appartient exclusivement au locataire ou à l’acheteur d’inspecter physiquement l’état mécanique de la machine, de vérifier les documents de propriété/dédouanement (OBR, RRA, URA, KRA, TRA), les assurances, l’habilitation de l’opérateur et de signer un contrat écrit avant tout règlement financier.'
            : 'Renters and buyers are solely responsible for conducting physical mechanical inspections, verifying ownership and customs clearance documents (OBR, RRA, URA, KRA, TRA), confirming insurance and operator licensing, and executing a written agreement prior to making any payment.'}
        </p>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const { language } = useMarketplace();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <div className="text-5xl font-black text-amber-500">404</div>
      <h1 className="text-2xl font-extrabold text-slate-900">
        {language === 'fr' ? 'Page Introuvable' : 'Page Not Found'}
      </h1>
      <p className="text-sm text-slate-600">
        {language === 'fr'
          ? 'La page que vous recherchez a peut-être été déplacée. Parcourez les engins vérifiés ci-dessous.'
          : 'The page you are looking for may have moved. Explore verified construction machinery below.'}
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link
          to="/equipment"
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm px-6 py-3 rounded-xl transition"
        >
          {language === 'fr' ? 'Catalogue Engins' : 'Browse Equipment'}
        </Link>
        <Link
          to="/"
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3 rounded-xl transition"
        >
          {language === 'fr' ? 'Accueil' : 'Home'}
        </Link>
      </div>
    </div>
  );
}
