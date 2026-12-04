import {JSDOM} from 'jsdom';
import { createServer } from 'vite';
import React, {act} from 'react';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import assert from 'node:assert/strict';
const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:'http://localhost:5173/'});
for(const k of ['window','document','navigator','localStorage','sessionStorage','HTMLElement','Node','Event','MouseEvent','CustomEvent']) Object.defineProperty(globalThis,k,{value:dom.window[k],configurable:true,writable:true});
globalThis.IS_REACT_ACT_ENVIRONMENT=true; window.scrollTo=()=>{};
const {createRoot}=await import('react-dom/client');
const vite=await createServer({server:{middlewareMode:true},appType:'custom',logLevel:'error',resolve:{alias:{'react-router-dom':join(dirname(createRequire(import.meta.url).resolve('react-router-dom/package.json')), 'dist/index.mjs')}},ssr:{noExternal:['react-router-dom']}});
let root; try {
const {default:App}=await vite.ssrLoadModule('/src/App.jsx');
root=createRoot(document.getElementById('root'));
await act(async()=>{root.render(React.createElement(App));});
async function route(path,expected){await act(async()=>{window.history.pushState({},'',path);window.dispatchEvent(new window.PopStateEvent('popstate'));});assert.ok(document.querySelector('h1')?.textContent.includes(expected),`${path}: ${document.querySelector('h1')?.textContent}`);console.log('PASS route',path);}
async function clickButton(text){const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===text);assert.ok(b,`button ${text}`);await act(async()=>b.dispatchEvent(new MouseEvent('click',{bubbles:true})));}
async function fill(element,value){const proto=element.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(element,value);await act(async()=>element.dispatchEvent(new Event('input',{bubbles:true})));}
await route('/','Rent or Buy');await route('/equipment','Browse Construction');await route('/equipment/EQ-BDI-000','Komatsu Heavy-Duty');
let links=[...document.querySelectorAll('a')];assert.ok(links.some(a=>a.href.startsWith('https://wa.me/25765631220?') && decodeURIComponent(a.href).includes('EQ-BDI-000')));assert.ok(links.some(a=>a.getAttribute('href')?.includes('tel:')));
await route('/equipment/EQ-BDI-001','CAT 320D');assert.ok(document.body.textContent.includes('1,440,000 BIF'));
await clickButton('USD $');assert.equal(localStorage.getItem('equiplink_currency_v1'),'USD');assert.ok(document.body.textContent.includes('$240'));
await route('/dealers','Verified Equipment');await route('/dealers/equiplink-verified-fleet-burundi','EquipLink Verified Fleet');await route('/request','Need Specific');
await route('/pricing','Simple Plans');for(const p of ['$10','$25','$49'])assert.ok(document.body.textContent.includes(p));
await route('/sell','List Your');await route('/safety','How to');await route('/terms','How to');await route('/equipment/not-real','Equipment Listing Not Found');await route('/bogus','Page Not Found');
await clickButton('FR');assert.equal(localStorage.getItem('equiplink_lang_v1'),'fr');assert.equal(document.documentElement.lang,'fr');await route('/equipment/EQ-BDI-000','Chargeuse sur Pneus');assert.ok(document.body.textContent.includes('Prix sur demande'));await clickButton('BIF');assert.equal(localStorage.getItem('equiplink_currency_v1'),'BIF');
await route('/request','Besoin');const f=document.querySelector('form');const inputs=f.querySelectorAll('input');await fill(inputs[1],'Pelle 20 tonnes');await fill(inputs[4],'Test client');await fill(inputs[5],'+25712345678');let opened;window.open=(url)=>{opened=url};await act(async()=>f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));assert.ok(opened.startsWith('https://wa.me/25765631220?'));const msg=decodeURIComponent(opened);assert.ok(msg.includes('Urgent (Sous 48h)'));assert.ok(msg.includes('Pelle 20 tonnes'));console.log('PASS FR request WhatsApp content');
await clickButton('EN');await route('/sell','List Your');const sf=document.querySelector('form');const sinputs=sf.querySelectorAll('input');const text=sf.querySelector('textarea');await fill(sinputs[1],'Test excavator');await fill(sinputs[6],'250');await fill(text,'Sample machine description');await fill(sinputs[8],'Test owner');await fill(sinputs[9],'+25712345678');await fill(sinputs[10],'+25712345678');await act(async()=>sf.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));assert.ok(document.body.textContent.includes('Listing Details Ready!'));assert.ok([...document.querySelectorAll('a')].some(a=>a.href.startsWith('https://wa.me/25765631220?')));let wa=[...document.querySelectorAll('a')].find(a=>a.href.startsWith('https://wa.me/25765631220?'));assert.ok(decodeURIComponent(wa.href).includes('Sample machine description'));assert.ok(decodeURIComponent(wa.href).includes('+25712345678'));
await clickButton('Submit Another Machine');assert.equal(document.querySelector('form input[required]').value, '');console.log('PASS local-preview seller form, full WhatsApp summary and reset');
console.log('PASS React DOM routes, interactions, language, currency and local-preview forms (jsdom)');
}finally{if(root)await act(async()=>root.unmount());await vite.close();dom.window.close();}
