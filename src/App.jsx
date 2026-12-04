import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MarketplaceProvider } from './context/MarketplaceContext';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import BrowsePage from './pages/BrowsePage';
import EquipmentDetailPage from './pages/EquipmentDetailPage';
import DealersPage from './pages/DealersPage';
import PricingPage from './pages/PricingPage';
import SellEquipmentPage from './pages/SellEquipmentPage';
import RequestEquipmentPage from './pages/RequestEquipmentPage';
import SafetyPage, { NotFoundPage } from './pages/SafetyPage';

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
              <Route path="/dealers" element={<DealersPage />} />
              <Route path="/dealers/:slug" element={<DealersPage />} />
              <Route path="/request" element={<RequestEquipmentPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/sell" element={<SellEquipmentPage />} />
              <Route path="/safety" element={<SafetyPage />} />
              <Route path="/terms" element={<SafetyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}
