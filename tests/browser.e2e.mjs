import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { MOCK_LISTINGS } from '../src/data/mockListings.js';
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}),
  args: process.env.PLAYWRIGHT_NO_SANDBOX === '1' ? ['--no-sandbox'] : [],
  headless: true,
});
const root=process.env.BASE_URL || 'http://127.0.0.1:4173';const errors=[];
try {
 for (const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:375,height:812}]]) {
  const context=await browser.newContext({viewport,locale:'en-US'});const page=await context.newPage();
  page.on('pageerror',error=>errors.push(`${name}: ${error.message}`));
  page.on('response',res=>{if(res.url().startsWith(root) && res.status()>=400)errors.push(`${name}: ${res.status()} ${res.url()}`)});
  for(const [path,title] of [['/','Rent or Buy'],['/equipment','Browse Construction'],['/equipment/EQ-BDI-000','Komatsu Wheel Loader'],['/equipment/unknown','Equipment Listing Not Found'],['/dealers','Equipment Dealers'],['/dealers/equiplink-africa-burundi','EquipLink Africa'],['/request','Need Specific'],['/pricing','Simple Plans'],['/sell','List Your'],['/safety','How to'],['/terms','How to'],['/unknown','Page Not Found']]) {
   await page.goto(root+path);await page.getByRole('heading',{level:1}).waitFor();if(path==='/equipment/EQ-BDI-000') await page.getByRole('heading',{level:1,name:/Komatsu Wheel Loader/}).waitFor();
   assert.ok((await page.locator('h1').first().textContent()).includes(title),`${name} ${path}`);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,`horizontal overflow ${name} ${path}`);
  }
  await page.goto(root+'/equipment/EQ-BDI-000');await page.getByRole('heading',{name:/Komatsu Wheel Loader/}).waitFor();
  const wa=page.locator('a[href^="https://wa.me/25765631220"]');assert.ok(await wa.count());assert.ok(decodeURIComponent(await wa.first().getAttribute('href')).includes('EQ-BDI-000'));
  assert.ok(await page.locator('a[href^="tel:"]').count());
  if(name==='desktop') {
   await page.getByRole('button',{name:'FR',exact:true}).click();assert.ok((await page.locator('h1').textContent()).includes('Chargeuse sur Pneus'));assert.equal(await page.evaluate(()=>localStorage.getItem('equiplink_lang_v1')),'fr');
   await page.reload();await page.getByRole('heading',{level:1,name:/Chargeuse sur Pneus/}).waitFor();
   for (const listing of MOCK_LISTINGS) {
     await page.goto(root + '/equipment/' + listing.id);
     await page.getByRole('heading', { level: 1, name: listing.title_fr, exact: true }).waitFor();
     assert.ok((await page.locator('main').innerText()).includes(listing.description_fr), listing.id + ' French description');
     const message = await page.locator('a[href^="https://wa.me/25765631220"]').first().getAttribute('href');
     assert.ok(decodeURIComponent(message).includes(listing.id), listing.id + ' WhatsApp reference');
     const loaded = await page.locator('img').evaluateAll(imgs => imgs.some(img => img.src.includes('/images/equipment/') && img.complete && img.naturalWidth > 0));
     assert.ok(loaded, listing.id + ' equipment image');
   }
   console.log('PASS the launch listing detail page: French title, photo and WhatsApp reference');
   await page.getByRole('button',{name:'EN',exact:true}).click();
   await page.goto(root+'/pricing');await page.getByRole('button',{name:'USD $',exact:true}).click();assert.ok((await page.locator('body').innerText()).includes('$25'));await page.reload();assert.equal(await page.evaluate(()=>localStorage.getItem('equiplink_currency_v1')),'USD');
   await page.goto(root+'/equipment');
   await page.getByLabel('Select country').selectOption('RW');
   await page.getByText('No equipment matches your current filter in this country yet.').first().waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('equiplink_currency_v1')),'RWF');
   await page.getByLabel('Select country').selectOption('BI');
   await page.goto(root+'/equipment?q=komatsu');assert.ok((await page.locator('body').innerText()).includes('Komatsu Wheel Loader'));
   await page.goto(root+'/equipment?category=Excavators&type=RENT');assert.ok(!(await page.locator('body').innerText()).includes('CAT 320D Hydraulic Crawler'));
   for (const sort of ['price_asc', 'price_desc']) {
     await page.goto(root+'/equipment?sort='+sort);
     await page.getByText('Komatsu Wheel Loader (Operator Included)',{exact:true}).first().waitFor();
     assert.ok((await page.locator('article').last().innerText()).includes('Komatsu Wheel Loader'), 'price-on-request should sort after priced items');
   }
  }
  if(name==='mobile') {
   await page.goto(root+'/');await page.getByRole('button',{name:'Toggle Menu'}).click();
   await page.getByLabel('Select currency',{exact:true}).selectOption('RWF');assert.equal(await page.evaluate(()=>localStorage.getItem('equiplink_currency_v1')),'RWF');
   await page.getByRole('link',{name:'Request Machine',exact:true}).click();await page.getByRole('heading',{level:1,name:/Need Specific/}).waitFor();
   await page.getByRole('button',{name:'FR',exact:true}).click();assert.ok((await page.locator('h1').textContent()).includes('Besoin'));await page.getByRole('button',{name:'EN',exact:true}).click();
  }
  await page.goto(root+'/request');let fields=page.locator('form input');await fields.nth(1).fill('20 ton excavator');await fields.nth(4).fill('Test contractor');await page.locator('form input[type=tel]').fill('+257');await page.locator('form button[type=submit]').click();assert.ok(await page.getByRole('alert').count(),'invalid request phone must show error');
  await page.goto(root+'/sell');const form=page.locator('form');await form.locator('input[required]').nth(0).fill('Test excavator');await form.locator('input[type=number][required]').fill('250');await form.locator('textarea[required]').fill('Well maintained machine');await form.locator('input[required]').nth(3).fill('Test owner');
  await form.locator('button[type=submit]').click();assert.ok((await form.innerText()).includes('complete phone numbers'));
  await form.locator('input[type=tel]').nth(0).fill('+25765631220');await form.locator('input[type=tel]').nth(1).fill('+25765631220');await form.locator('button[type=submit]').click();await page.getByRole('heading',{name:/Listing Details Ready/}).waitFor();
  let target=await page.getByRole('link',{name:/Send Listing \+ Photos/}).getAttribute('href');assert.ok(decodeURIComponent(target).includes('Well maintained machine'));
  await page.getByRole('button',{name:'Submit Another Machine'}).click();assert.equal(await page.locator('form input[required]').first().inputValue(),'');
  console.log(`PASS ${name}: 12 routes, layout, links, filters, form validation and WhatsApp handoff`);await context.close();
 }
 const fr=await browser.newContext({locale:'fr-FR',viewport:{width:375,height:812}});const fp=await fr.newPage();await fp.goto(root+'/equipment/EQ-BDI-000');await fp.getByRole('heading',{level:1,name:/Chargeuse sur Pneus/}).waitFor();assert.equal(await fp.evaluate(()=>document.documentElement.lang),'fr');await fr.close();console.log('PASS French browser auto-detection');
 assert.deepEqual(errors,[]);console.log('PASS no browser runtime or local HTTP errors');
} finally {await browser.close();}
