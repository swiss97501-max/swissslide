#!/usr/bin/env node
/* Build the standalone Swiss Slide Studio HTML (v1.8.3) — runs in GitHub Actions.
   Fetches: v1.6 loader (pinned), v1.7 pack + illus (pinned), v1.8 pack (pinned),
   v1.8.1 fix pack (pinned), v1.8.2 fix pack (pinned), v1.8.3 fix pack (pinned),
   app payload (app branch HEAD).
   Assembles the exact page the deployed boot serves, then writes swiss-slide-studio-standalone.html.
   NOTE: fetchText buffers chunks and decodes UTF-8 ONCE — decoding per-chunk
   corrupts multi-byte chars at TCP chunk boundaries and silently breaks patch
   matching in the Thai payload. Exit 1 on any failure. */
const fs = require('fs');
const https = require('https');
const zlib = require('zlib');

function fetchText(url) {
  return new Promise((res, rej) => {
    https.get(url, (r) => {
      if (r.statusCode !== 200) return rej(new Error('HTTP ' + r.statusCode + ' for ' + url));
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => res(Buffer.concat(chunks).toString('utf8')));
    }).on('error', rej);
  });
}
function gunzipB64(b64) {
  return zlib.gunzipSync(Buffer.from(b64.replace(/\s+/g, ''), 'base64')).toString('utf8');
}

const PIN16 = '161bdf2fc848045a7b66b455d5745532b0b627bf';
const PIN17 = 'cfda92cc1655d2cee843f5e4fdc9088011661031';
const PIN18 = '02c7e6e21ddb9321b3aa1e6a2f2e4f96c4dfdee8';
const PIN181 = '9add5ebad74fca0238f52867b9f10b91af3d0856';
const PIN182 = 'f73069c3ab6b3bf0b63b43ae57837bcce260d1c8';
const PIN183 = '5716be5551b29027e05eeb6f025ea0d33c9742b1';
const RAW = 'https://raw.githubusercontent.com/swiss97501-max/swissslide/';
const APP = 'https://raw.githubusercontent.com/swiss97501-max/swissslide/app/index.html';

(async () => {
  console.log('fetching v1.6 loader...');
  const loader = await fetchText(RAW + PIN16 + '/index.html');
  if (loader.indexOf('var PATCHES = [') === -1) throw new Error('not a loader');

  console.log('fetching v1.7 pack (8 parts) + illus (8 parts)...');
  const ph17Names = ['pack-head-01','pack-head-02a','pack-head-02b','pack-head-02c','pack-head-03','pack-head-04','pack-head-05','pack-head-06'];
  const ilNames = ['illus-01','illus-02','illus-03','illus-04','illus-05','illus-06','illus-07','illus-08'];
  let ph17 = '', il = '';
  for (const n of ph17Names) ph17 += await fetchText(RAW + PIN17 + '/v17-build/' + n + '.txt');
  for (const n of ilNames) il += await fetchText(RAW + PIN17 + '/v17-build/' + n + '.txt');

  console.log('fetching v1.8 pack (12 parts)...');
  let ph18 = '';
  for (let i = 1; i <= 12; i++) {
    ph18 += await fetchText(RAW + PIN18 + '/v18-build/pack18-' + String(i).padStart(2, '0') + '.txt');
  }

  console.log('fetching v1.8.1 fix pack (6 parts)...');
  let ph181 = '';
  for (let i = 1; i <= 6; i++) {
    ph181 += await fetchText(RAW + PIN181 + '/fix181-' + String(i).padStart(2, '0') + '.txt');
  }

  console.log('fetching v1.8.2 fix pack (12 parts)...');
  let ph182 = '';
  for (let i = 1; i <= 12; i++) {
    ph182 += await fetchText(RAW + PIN182 + '/fix182-' + String(i).padStart(2, '0') + '.txt');
  }

  console.log('fetching v1.8.3 fix pack (4 parts)...');
  let ph183 = '';
  for (let i = 1; i <= 4; i++) {
    ph183 += await fetchText(RAW + PIN183 + '/fix183-' + String(i).padStart(2, '0') + '.txt');
  }

  console.log('fetching app payload (app branch)...');
  const payload = await fetchText(APP);
  if (payload.indexOf('<!doctype') === -1 && payload.indexOf('<!DOCTYPE') === -1) throw new Error('bad payload');

  console.log('gunzipping packs...');
  const p17Text = gunzipB64(ph17);
  const ilText = gunzipB64(il);
  const p18Text = gunzipB64(ph18);
  const p181Text = gunzipB64(ph181);
  const p182Text = gunzipB64(ph182);
  const p183Text = gunzipB64(ph183);

  console.log('evaluating packs...');
  globalThis.window = {};
  new Function(p17Text)();
  const p17 = globalThis.window._SWISS_V17_PACK;
  if (!p17 || !p17.pairs || !p17.pairs.length) throw new Error('v1.7 pack unreadable');
  new Function(p18Text)();
  const p18 = globalThis.window._SWISS_V18_PACK;
  if (!p18 || !p18.pairs || !p18.pairs.length) throw new Error('v1.8 pack unreadable');
  new Function(p181Text)();
  const p181 = globalThis.window._SWISS_V181_PACK;
  if (!p181 || !p181.pairs || !p181.pairs.length) throw new Error('v1.8.1 pack unreadable');
  new Function(p182Text)();
  const p182 = globalThis.window._SWISS_V182_PACK;
  if (!p182 || !p182.pairs || !p182.pairs.length) throw new Error('v1.8.2 pack unreadable');
  new Function(p183Text)();
  const p183 = globalThis.window._SWISS_V183_PACK;
  if (!p183 || !p183.pairs || !p183.pairs.length) throw new Error('v1.8.3 pack unreadable');

  console.log('building illus raw map...');
  let rawJs = 'window._SWISS_ILLUS_RAW={};';
  try {
    const D = JSON.parse(ilText);
    const rawMap = {};
    for (const it of D.items) rawMap[it.id] = it.svg;
    rawJs = 'window._SWISS_ILLUS_RAW=' + JSON.stringify(rawMap) + ';';
  } catch (e) {}

  console.log('merging pairs...');
  let pairs = p17.pairs.slice();
  if (p17.layerFind && p17.layerTemplate) {
    pairs.push([p17.layerFind, p17.layerTemplate.replace('window._SWISS_V17_ILLUS_PLACEHOLDER;', rawJs)]);
  }
  let p18pairs = p18.pairs.slice();
  if (p18.layerFind && p18.layerTemplate) {
    p18pairs.push([p18.layerFind, p18.layerTemplate]);
  }
  let p181pairs = p181.pairs.slice();
  if (p181.layerFind && p181.layerTemplate) {
    p181pairs.push([p181.layerFind, p181.layerTemplate]);
  }
  let p182pairs = p182.pairs.slice();
  if (p182.layerFind && p182.layerTemplate) {
    p182pairs.push([p182.layerFind, p182.layerTemplate]);
  }
  let p183pairs = p183.pairs.slice();
  if (p183.layerFind && p183.layerTemplate) {
    p183pairs.push([p183.layerFind, p183.layerTemplate]);
  }
  pairs = pairs.concat(p18pairs, p181pairs, p182pairs, p183pairs);
  console.log('total pairs (with v1.8.3):', pairs.length);

  console.log('extracting base loader PATCHES...');
  const m = loader.match(/var PATCHES = \[([\s\S]*?)\n  \];/);
  if (!m) throw new Error('PATCHES not found');
  const basePairs = eval('[' + m[1] + ']');
  console.log('base pairs:', basePairs.length);

  const allPairs = basePairs.concat(pairs);
  console.log('all pairs:', allPairs.length);

  console.log('applying patches to payload...');
  let html = payload;
  let applied = 0, missed = [];
  for (let i = 0; i < allPairs.length; i++) {
    const parts = html.split(allPairs[i][0]);
    if (parts.length === 2) { html = parts[0] + allPairs[i][1] + parts[1]; applied++; }
    else if (parts.length > 2) { html = html.replace(allPairs[i][0], allPairs[i][1]); applied++; }
    else missed.push(i);
  }
  console.log('applied:', applied, 'missed:', JSON.stringify(missed));
  if (missed.length) throw new Error('MISSED ' + missed.length + ' patches — aborting');

  console.log('syntax-checking inline scripts...');
  const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(x => x[1]);
  let bad = 0;
  scripts.forEach((s, i) => {
    if (!s.trim()) return;
    try { new Function(s); } catch (e) { bad++; console.error('script', i, 'SYNTAX ERROR:', e.message.slice(0, 150)); }
  });
  console.log('scripts:', scripts.length, 'errors:', bad);
  if (bad) throw new Error('SYNTAX ERRORS');

  const out = process.argv[2] || 'swiss-slide-studio-standalone.html';
  fs.writeFileSync(out, html);
  console.log('standalone written:', html.length, 'bytes ->', out);
})().catch(e => { console.error('BUILD FAILED:', e.message); process.exit(1); });
