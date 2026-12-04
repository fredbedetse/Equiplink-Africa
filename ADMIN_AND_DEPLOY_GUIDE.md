# EquipLink Africa — Beginner Admin, Google Sheets & Launch Guide

This guide walks you step-by-step through managing **EquipLink Africa** without writing SQL or maintaining complex servers.

---

## STEP 1: Create Your Master Google Sheet (5 Minutes)

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet named **`EquipLink Africa Master DB`**.
2. Create **3 tabs** at the bottom with these exact names:
   - `Listings`
   - `Sellers`
   - `Submissions`
3. Import our ready-made templates from the `google-sheets-templates/` folder in this repository:
   - Click the **`Listings`** tab → **File → Import → Upload** → choose `google-sheets-templates/Listings_Template.csv` → select **Replace current sheet**.
   - Click the **`Sellers`** tab → **File → Import → Upload** → choose `google-sheets-templates/Sellers_Template.csv` → select **Replace current sheet**.
   - Click the **`Submissions`** tab → **File → Import → Upload** → choose `google-sheets-templates/Submissions_Template.csv` → select **Replace current sheet**.

**If you already created a Google Sheet:** Updating this repository does not change your existing spreadsheet. Review the `Listings` and `Sellers` tabs, remove only the demonstration rows you do not want, and keep the real Komatsu listing (`EQ-BDI-000`) and its seller (`SEL-BDI-00`). Do not replace entire tabs if they contain real data you need. The updated templates include only that launch listing and its seller.

---

## STEP 2: Publish `Listings` & `Sellers` as Read-Only CSV Links

*(Important: Never share edit access publicly! "Publish to web" creates a safe, read-only CSV feed for only the tabs you choose.)*

1. In your Google Sheet, click **File → Share → Publish to web**.
2. Under **Link**, choose:
   - Dropdown 1: **`Listings`**
   - Dropdown 2: **`Comma-separated values (.csv)`**
   - Click **Publish** and copy that URL (this is your `VITE_GOOGLE_SHEETS_LISTINGS_CSV_URL`).
3. Repeat once for **`Sellers`** → **`Comma-separated values (.csv)`** and copy that URL (this is your `VITE_GOOGLE_SHEETS_SELLERS_CSV_URL`).
4. **Do NOT publish** the `Submissions` tab—keep incoming unverified submissions private for your eyes only!

---

## STEP 3: Enable Website Form Submissions (`Code.gs`)

1. Inside your Google Sheet, click **Extensions → Apps Script**.
2. Delete any default `myFunction()` code and paste the entire contents of **`google-sheets-templates/Code.gs`**.
3. *(Optional)* Put your email inside `const ADMIN_ALERT_EMAIL = 'you@example.com';` on line 18 to get instant email alerts whenever an owner submits a machine.
4. Click **Deploy → New deployment**:
   - Click the gear icon → select **Web app**
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Click **Deploy**, authorize your Google account, and copy the **Web app URL** (this is your `VITE_GOOGLE_APPS_SCRIPT_SUBMISSION_URL`).
5. If you previously deployed this script, paste the updated `Code.gs`, then use **Deploy → Manage deployments → Edit → New version → Deploy** to publish the fixes. Changing the repository alone does not update your Google Apps Script deployment.
6. Test with a real submission and check that it appears as `PENDING` on the private `Submissions` tab. Avoid publishing that tab.

---

## STEP 4: Host Equipment Photos Free (Cloudinary)

1. Create a free account at [cloudinary.com](https://cloudinary.com) (free tier includes ~25 GB).
2. Upload seller photos received via WhatsApp into a folder called `equiplink`.
3. Copy the image `https://res.cloudinary.com/...` URL and paste it into the `main_image_url` column in your `Listings` tab.
   - Have multiple photos? Paste them separated by commas in `gallery_urls` (`url1, url2, url3`) — the Equipment Detail page automatically creates a swipeable thumbnail gallery!

---

## STEP 5: Daily Admin & Subscription Workflow

### Approving a New Machine
1. Check new rows in the `Submissions` tab (or messages on your Admin WhatsApp).
2. Verify real daylight photos and valid East African WhatsApp number (`+257`, `+250`, `+256`, `+254`, `+255`).
3. Copy the verified row into the first 29 columns of `Listings`, assign a clean ID (e.g., `EQ-BDI-015`), and set `status` = **`APPROVED`**. Add French translations in `title_fr` and `description_fr` (columns AD and AE); the English text is used as a fallback if these are empty.
4. Within ~5 minutes, the machine appears live on EquipLink Africa!

### Activating Paid Subscriptions ($10 / $25 / $49) via Mobile Money
1. Seller taps **"Activate Starter / Pro / Enterprise"** on `/pricing` and messages your WhatsApp.
2. Collect payment via **Lumicash, Ecocash, Bank Transfer, MTN MoMo, or M-Pesa**.
3. In the `Sellers` tab:
   - Set `plan_tier` to `STARTER`, `PRO`, or `ENTERPRISE`.
   - Set `subscription_end_date` to 30 days from today in `YYYY-MM-DD` format (e.g., `2027-01-05`).
4. **Automatic Expiry Built-In:** If `subscription_end_date` or `featured_until` passes without renewal, the React website automatically reverts expired Featured placements and paid seller badges back to standard Free placement!

### Handy Google Sheets Formulas for Your `Sellers` Tab
- **Count Active Listings per Seller** (add column `O` in `Sellers`; column `N` holds `bio_fr`):
  ```excel
  =COUNTIFS(Listings!V:V, A2, Listings!B:B, "APPROVED")
  ```
- **Highlight Expiring Subscriptions (Yellow 5 Days Before Expiry):**
  Select column `L` (`subscription_end_date`) → **Format → Conditional formatting → Custom formula is**:
  ```excel
  =AND(L2<>"", L2-TODAY()<=5, L2-TODAY()>=0)
  ```

---

## STEP 6: Deploy Live Free on Vercel (3 Minutes)

1. Create a free account at [vercel.com](https://vercel.com) using **Continue with GitHub**.
2. Click **Add New → Project** and import **`fredbedetse/Equiplink-Africa`**.
3. Open **Environment Variables** and add:
   - `VITE_ADMIN_WHATSAPP_NUMBER` = `25765631220` *(already pre-configured in code as your default!)*
   - `VITE_GOOGLE_SHEETS_LISTINGS_CSV_URL` = *your published Listings CSV link*
   - `VITE_GOOGLE_SHEETS_SELLERS_CSV_URL` = *your published Sellers CSV link*
   - `VITE_GOOGLE_APPS_SCRIPT_SUBMISSION_URL` = *your deployed Apps Script Web App URL*
4. Click **Deploy**!
   - Vercel automatically uses `vercel.json` so every direct link (`/equipment/EQ-BDI-001`, `/dealers/...`, `/pricing`) works cleanly on refresh and when shared in WhatsApp groups!
