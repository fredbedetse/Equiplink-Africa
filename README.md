# EquipLink Africa

**East Africa's Construction Equipment Rental & Sales Marketplace**  
Launching in **Burundi** (Bujumbura, Gitega, Ngozi, Rumonge, Muyinga) and expanding across **Rwanda, Uganda, Kenya, and Tanzania**.

## Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS v4 + React Router
- **Icons:** Lucide React
- **Database Layer:** Google Sheets CSV + Google Apps Script (zero complex SQL setup; built-in sample dataset included)
- **Lead Conversion:** Direct WhatsApp Click-to-Chat (`wa.me`) with pre-filled machine reference IDs & direct `tel:` calling

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build
```

## Project Folder Structure

```text
src/
├── components/       # Reusable UI blocks (Navbar, Footer, EquipmentCard, CategoryIcon)
├── context/          # Global state (Selected EAC Country, EN/FR Language, Listings)
├── data/             # 11 Categories, EAC Countries, Plans, Translations & Sample Data
├── pages/            # Marketplace pages (HomePage, Browse, Detail, Dealers, Pricing, Sell)
├── services/         # Google Sheets CSV fetcher, parser & 5-minute sessionStorage cache
└── utils/            # Pre-filled WhatsApp URL builder & multi-currency price formatter
```
