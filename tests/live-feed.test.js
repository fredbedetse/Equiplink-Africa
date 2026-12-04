import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

process.env.VITE_GOOGLE_SHEETS_LISTINGS_CSV_URL = 'https://example.test/listings';
process.env.VITE_GOOGLE_SHEETS_SELLERS_CSV_URL = 'https://example.test/sellers';
process.env.VITE_GOOGLE_APPS_SCRIPT_SUBMISSION_URL = 'https://example.test/submit';
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true } });
const api = await vite.ssrLoadModule('/src/services/api.js');
const originalFetch = globalThis.fetch;
const originalError = console.error;
console.error = () => {};
try {
  await test('configured feed publishes only explicitly approved, identifiable listings', async () => {
    globalThis.fetch = async () => ({ ok: true, text: async () => '\uFEFFid,status,country,category\n1,APPROVED,Burundi,Excavators\n2,,Burundi,Excavators\n3,PENDING,Burundi,Excavators\n,APPROVED,Burundi,Excavators\n4,APPROVED,,Excavators\n' });
    const rows = await api.fetchApprovedListings({ forceRefresh: true });
    assert.deepEqual(rows.map((row) => row.id), ['1']);
    assert.equal(rows[0].city_region, '');
    assert.equal(rows[0].condition, '');
  });
  await test('feed outages and invalid CSV do not display sample listings', async () => {
    globalThis.fetch = async () => { throw new Error('offline'); };
    await assert.rejects(api.fetchApprovedListings({ forceRefresh: true }));
    await assert.rejects(api.fetchVerifiedSellers({ forceRefresh: true }));
    globalThis.fetch = async () => ({ ok: true, text: async () => '<html>permission denied</html>' });
    await assert.rejects(api.fetchApprovedListings({ forceRefresh: true }));
    await assert.rejects(api.fetchVerifiedSellers({ forceRefresh: true }));
  });
  await test('empty seller sheet stays empty rather than showing sample dealers', async () => {
    globalThis.fetch = async () => ({ ok: true, text: async () => 'seller_id,name\n' });
    assert.deepEqual(await api.fetchVerifiedSellers({ forceRefresh: true }), []);
  });
  await test('webhook HTTP, JSON, and application errors do not show success', async () => {
    globalThis.fetch = async () => ({ ok: false });
    await assert.rejects(api.submitEquipmentListing({}));
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ ok: false }) });
    await assert.rejects(api.submitEquipmentListing({}));
    globalThis.fetch = async () => ({ ok: true, json: async () => { throw new Error('bad JSON'); } });
    await assert.rejects(api.submitEquipmentListing({}));
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ ok: true }) });
    assert.equal((await api.submitEquipmentListing({})).mode, 'google_sheets');
  });
} finally {
  globalThis.fetch = originalFetch;
  console.error = originalError;
  await vite.close();
}
