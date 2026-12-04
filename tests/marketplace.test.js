import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { MOCK_LISTINGS } from '../src/data/mockListings.js';
import { MOCK_SELLERS } from '../src/data/mockSellers.js';
import { EQUIPMENT_CATEGORIES } from '../src/data/categories.js';
import { UI_TEXT } from '../src/data/translations.js';
import { parseCsvToObjects, normalizeListing, normalizeSeller, submitEquipmentListing } from '../src/services/api.js';
import { convertAmount, buildListingWhatsAppUrl } from '../src/utils/whatsapp.js';

const csv = (name) => parseCsvToObjects(readFileSync(`google-sheets-templates/${name}_Template.csv`, 'utf8'));

test('spreadsheet templates preserve the submission schema and translated sample data', () => {
  const listings = csv('Listings');
  const sellers = csv('Sellers');
  const submissionHeader = readFileSync('google-sheets-templates/Submissions_Template.csv', 'utf8').split(/\r?\n/)[0].split(',');
  assert.deepEqual(Object.keys(listings[0]).slice(0, 29), submissionHeader);
  assert.equal(listings.length, MOCK_LISTINGS.length);
  assert.equal(sellers.length, MOCK_SELLERS.length);
  for (const listing of listings.map(normalizeListing)) {
    assert.ok(listing.title_fr && listing.description_fr);
    assert.equal(listing.whatsapp_number, '25765631220');
    assert.ok(existsSync(`public${listing.main_image_url}`));
  }
  for (const seller of sellers.map(normalizeSeller)) assert.ok(seller.bio_fr);
  assert.deepEqual(parseCsvToObjects('a,b\n"one, two","line 1\nline 2"\n'), [{ a: 'one, two', b: 'line 1\nline 2' }]);
});

test('categories, translations, currency, and owner listing', () => {
  assert.equal(EQUIPMENT_CATEGORIES.length, 11);
  assert.deepEqual(Object.keys(UI_TEXT.en).sort(), Object.keys(UI_TEXT.fr).sort());
  assert.equal(convertAmount(25, 'USD', 'BIF'), 150000);
  assert.equal(convertAmount(1800000, 'BIF', 'USD'), 300);
  const owner = normalizeListing(MOCK_LISTINGS[0]);
  assert.equal(owner.id, 'EQ-BDI-000');
  assert.equal(owner.operator_included, 'Yes');
  assert.equal(owner.price_amount, 0);
  assert.ok(decodeURIComponent(buildListingWhatsAppUrl(owner, 'fr', 'BIF')).includes('EQ-BDI-000'));
});

test('seller form without configured webhook requires WhatsApp handoff', async () => {
  assert.equal((await submitEquipmentListing({})).mode, 'local_preview');
  assert.equal((await submitEquipmentListing({ website_honeypot: 'spam' })).mode, 'honeypot_blocked');
});

test('Apps Script validates submissions, ignores bots, and adds pending rows', () => {
  const rows = [];
  const output = (payload) => ({ value: payload, setMimeType() { return this; } });
  const context = vm.createContext({
    ContentService: { createTextOutput: output, MimeType: { JSON: 'json' } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => ({ appendRow: row => rows.push(row) }) }) },
    Utilities: { formatDate: () => '2026-12-03' },
  });
  vm.runInContext(readFileSync('google-sheets-templates/Code.gs', 'utf8'), context);
  const post = (value) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(value) } }).value);
  assert.equal(post({}).ok, false);
  assert.equal(post({ website_honeypot: 'bot' }).ignored, true);
  assert.equal(rows.length, 0);
  const result = post({ title: 'Excavator', seller_name: 'Owner', whatsapp_number: '+25765631220' });
  assert.equal(result.ok, true);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].length, 29);
  assert.equal(rows[0][1], 'PENDING');
  assert.equal(rows[0][23], '25765631220');
});

test('spreadsheet formula injection is escaped and email failure does not lose submission', () => {
  const rows = [];
  const context = vm.createContext({
    ContentService: { createTextOutput: value => ({ value, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => ({ appendRow: row => rows.push(row) }) }) },
    Utilities: { formatDate: () => '2026-12-03' },
    MailApp: { sendEmail: () => { throw new Error('email offline'); } },
    console: { error() {} },
  });
  const code = readFileSync('google-sheets-templates/Code.gs', 'utf8').replace("const ADMIN_ALERT_EMAIL = '';", "const ADMIN_ALERT_EMAIL = 'admin@example.test';");
  vm.runInContext(code, context);
  const data = { title: '=1+1', description: ' =IMPORTXML("a","b")', seller_name: 'Owner', whatsapp_number: '+25765631220' };
  const result = JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).value);
  assert.equal(result.ok, true);
  assert.equal(rows.length, 1);
  assert.equal(rows[0][2], "'=1+1");
  assert.equal(rows[0][18], "' =IMPORTXML(\"a\",\"b\")");
});

test('expiration dates revoke paid and featured badges', () => {
  assert.equal(normalizeSeller({ plan_tier: 'PRO', subscription_end_date: '2000-01-01' }).plan_tier, 'FREE');
  assert.equal(normalizeSeller({ plan_tier: 'PRO', subscription_end_date: '2999-12-31' }).plan_tier, 'PRO');
  assert.equal(normalizeListing({ is_featured: true, featured_until: '2000-01-01' }).is_featured, false);
});

test('small converted prices and complete international contact numbers are preserved', async () => {
  const { formatCurrencyAmount, isValidContactNumber } = await import('../src/utils/whatsapp.js');
  assert.equal(convertAmount(180, 'BIF', 'USD'), 0.03);
  assert.equal(formatCurrencyAmount(0.03, 'USD'), '$0.03');
  assert.equal(convertAmount(1, 'USD', 'BIF'), 6000);
  assert.equal(isValidContactNumber('+257'), false);
  assert.equal(isValidContactNumber('+257 65 63 12 20'), true);
  assert.equal(isValidContactNumber('abcdefgh'), false);
});

test('launch data contains only the real Komatsu and its unverified seller profile', () => {
  assert.deepEqual(MOCK_LISTINGS.map((listing) => listing.id), ['EQ-BDI-000']);
  assert.deepEqual(MOCK_SELLERS.map((seller) => seller.seller_id), ['SEL-BDI-00']);
  assert.equal(MOCK_LISTINGS[0].seller_id, MOCK_SELLERS[0].seller_id);
  assert.equal(MOCK_SELLERS[0].verified_nif, false);
  assert.equal(MOCK_SELLERS[0].plan_tier, 'FREE');
  assert.equal(MOCK_LISTINGS[0].seller_tier, 'FREE');
  assert.equal(MOCK_LISTINGS[0].whatsapp_number, '25765631220');
  assert.equal(MOCK_LISTINGS[0].main_image_url, '/images/equipment/komatsu-wheel-loader-bdi.jpg');
});
