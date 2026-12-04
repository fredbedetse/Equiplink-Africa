/**
 * EquipLink Africa — Google Apps Script Webhook (`Code.gs`)
 *
 * HOW TO INSTALL (TAKES 2 MINUTES):
 * 1. Open your EquipLink Africa Google Sheet (with 3 tabs: `Listings`, `Sellers`, `Submissions`).
 * 2. Click `Extensions` -> `Apps Script`.
 * 3. Delete any sample code and paste this entire file.
 * 4. Optional: Replace `ADMIN_ALERT_EMAIL` below with your email address to get instant alerts.
 * 5. Click `Deploy` -> `New deployment` -> Select type `Web app`:
 *    - Execute as: `Me`
 *    - Who has access: `Anyone`
 * 6. Copy the generated Web App URL and paste it into `.env` (and Vercel Environment Variables)
 *    as `VITE_GOOGLE_APPS_SCRIPT_SUBMISSION_URL`.
 */

const SUBMISSIONS_SHEET_NAME = 'Submissions';
const ADMIN_ALERT_EMAIL = ''; // Optional: e.g. 'admin@equiplinkafrica.com'

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request payload' });
    }

    const data = JSON.parse(e.postData.contents);

    // 1. Anti-bot Honeypot Protection
    if (data.website_honeypot && String(data.website_honeypot).trim() !== '') {
      return jsonResponse({ ok: true, ignored: true });
    }

    // 2. Basic Required Field Validation
    if (!data.title || !data.seller_name || !data.whatsapp_number) {
      return jsonResponse({ ok: false, error: 'Missing required fields' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);

    // Automatically create the `Submissions` tab with matching 29 headers if missing
    if (!sheet) {
      sheet = ss.insertSheet(SUBMISSIONS_SHEET_NAME);
      sheet.appendRow([
        'id',
        'status',
        'title',
        'category',
        'listing_type',
        'price_amount',
        'currency',
        'price_unit',
        'negotiable',
        'country',
        'city_region',
        'brand',
        'model',
        'year',
        'condition',
        'hours_or_km',
        'operator_included',
        'availability',
        'description',
        'main_image_url',
        'gallery_urls',
        'seller_id',
        'seller_name',
        'whatsapp_number',
        'phone_number',
        'seller_tier',
        'is_featured',
        'featured_until',
        'created_at',
      ]);
    }

    const todayIso = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
    const shortRand = Math.floor(1000 + Math.random() * 9000);
    const submissionId = 'EQ-SUB-' + shortRand;

    const cleanWhatsapp = String(data.whatsapp_number || '').replace(/[^\d]/g, '');

    // 3. Append strictly to the isolated `Submissions` queue with status = PENDING
    sheet.appendRow([
      submissionId,
      'PENDING',
      String(data.title || '').slice(0, 180),
      String(data.category || 'Excavators'),
      String(data.listing_type || 'RENT'),
      Number(data.price_amount || 0),
      String(data.currency || 'USD'),
      String(data.price_unit || 'per_day'),
      data.negotiable ? 'TRUE' : 'FALSE',
      String(data.country || 'Burundi'),
      String(data.city_region || ''),
      String(data.brand || ''),
      String(data.model || ''),
      String(data.year || ''),
      String(data.condition || 'Used - Good'),
      String(data.hours_or_km || ''),
      String(data.operator_included || 'Yes'),
      'Available Now',
      String(data.description || '').slice(0, 2000),
      String(data.main_image_url || ''),
      String(data.main_image_url || ''),
      '',
      String(data.seller_name || '').slice(0, 120),
      cleanWhatsapp,
      String(data.phone_number || ''),
      String(data.seller_tier || 'FREE'),
      'FALSE',
      '',
      todayIso,
    ].map(safeSheetCell));

    // 4. Optional Instant Admin Email Notification
    if (ADMIN_ALERT_EMAIL) {
      try {
        MailApp.sendEmail({
        to: ADMIN_ALERT_EMAIL,
        subject: '[EquipLink Africa] New Equipment Submission: ' + data.title,
        body:
          'A new machine was submitted for review:\n\n' +
          'ID: ' + submissionId + '\n' +
          'Machine: ' + data.title + '\n' +
          'Category: ' + data.category + '\n' +
          'Location: ' + data.city_region + ', ' + data.country + '\n' +
          'Seller: ' + data.seller_name + ' (WhatsApp: +' + cleanWhatsapp + ')\n' +
          'Desired Plan: ' + data.seller_tier + '\n\n' +
          'Open your Google Sheet `Submissions` tab to verify photos and copy approved rows to `Listings`.',
        });
      } catch (mailError) {
        // The row is already saved; do not report a failed submission or encourage duplicates.
        console.error('Admin notification failed:', mailError);
      }
    }

    return jsonResponse({ ok: true, id: submissionId });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

// Sheets interprets a leading equals sign as a formula, even in appendRow.
// Treat all user-controlled formula-like strings as literal text.
function safeSheetCell(value) {
  if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
