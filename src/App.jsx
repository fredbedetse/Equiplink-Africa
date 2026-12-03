import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MarketplaceProvider } from './context/MarketplaceContext';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import BrowsePage from './pages/BrowsePage';
import EquipmentDetailPage from './pages/EquipmentDetailPage';
import { StagePlaceholderRoute } from './pages/StagePreviewRoutes';

export default function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/equipment" element={<BrowsePage />} />
              <Route path="/equipment/:id" element={<EquipmentDetailPage />} />
              <Route
                path="/dealers"
                element={
                  <StagePlaceholderRoute
                    stageNumber={4}
                    title="Verified Dealers & Fleet Storefronts"
                    description="In Stage 4, we will build the full Verified Dealers Directory and dedicated fleet pages for Starter, Pro, and Enterprise subscribers."
                  />
                }
              />
              <Route
                path="/pricing"
                element={
                  <StagePlaceholderRoute
                    stageNumber={4}
                    title="Seller Subscriptions ($0, $10, $25, $49)"
                    description="In Stage 4, we will build the interactive Pricing & Advertising plans page with one-tap Mobile Money / WhatsApp upgrade links."
                  />
                }
              />
              <Route
                path="/sell"
                element={
                  <StagePlaceholderRoute
                    stageNumber={4}
                    title="List Your Equipment Free"
                    description="In Stage 4 & Stage 5, we will build the Seller Equipment Submission Form + WhatsApp Concierge flow connected to Google Sheets."
                  />
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}
