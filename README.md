# EquipLink Africa

**East Africa's Construction Equipment Rental & Sales Marketplace**  
Built for launching in **Burundi** (Bujumbura, Gitega, Ngozi, Rumonge, Muyinga) and scaling across **Rwanda, Uganda, Kenya, and Tanzania**.

---

## Key Features
- **Zero Buyer Login Friction:** Contractors, quarry operators, and builders search and connect directly via **1-Tap WhatsApp** (pre-filled with exact Machine ID & price) or **Direct Phone Call**.
- **11 Official Equipment Categories:** Excavators, Wheel loaders, Bulldozers, Graders, Dump trucks, Cranes, Concrete mixers, Generators, Compactors, Agricultural machinery, and Construction equipment spare parts.
- **Multi-Country & Bilingual (`EN / FR`):** Burundi launch defaults (`BIF` & `USD`) + instant switcher for Rwanda, Uganda, Kenya, Tanzania, and All East Africa.
- **Built-in Monetization:** Free Seller ($0), Starter ($10/mo), Professional ($25/mo), Enterprise Dealer ($49/mo), Featured Equipment Boosts, and Dealer Storefronts (`/dealers/:slug`).
- **Google Sheets Serverless Backend:** Zero SQL maintenance—manage listings, verified dealers, and subscription expiry dates right from Google Sheets (`google-sheets-templates/`).
- **Ultra-Lightweight Performance:** ~92 KB gzipped bundle designed for fast loading on East African mobile networks.

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config (optional — works out-of-the-box with built-in dataset)
cp .env.example .env

# 3. Start development server on port 5173
npm run dev

# 4. Build for production
npm run build
```

---

## Repository Structure

```text
Equiplink-Africa/
├── google-sheets-templates/     # Ready-to-import CSV templates + Google Apps Script (Code.gs)
├── public/
│   ├── images/equipment/        # Optimized photography for all 11 machinery categories
│   └── _redirects               # Netlify / Cloudflare Pages SPA routing rule
├── src/
│   ├── components/              # Navbar, Footer, EquipmentCard, CategoryIcon, ScrollToTop
│   ├── context/                 # MarketplaceContext (Country, EN/FR Language, Listings)
│   ├── data/                    # 11 Categories, EAC Countries, Plans, Translations & Sample Data
│   ├── pages/                   # Home, Browse, Detail, Dealers, Pricing, Sell & Safety pages
│   ├── services/                # Google Sheets CSV fetcher, expiry enforcement & 5-min cache
│   └── utils/                   # Pre-filled WhatsApp URL builder & multi-currency formatter
├── ADMIN_AND_DEPLOY_GUIDE.md    # Step-by-step beginner manual for Google Sheets & Vercel launch
└── vercel.json                  # Zero-config Vercel SPA routing rule
```
