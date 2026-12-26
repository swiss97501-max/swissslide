#!/usr/bin/env node
/* Apply loader PATCHES to the app payload exactly the way the deployed loader does.
   Exit 1 on any miss or syntax error so CI fails loudly. */
const fs = require('fs');
const path = require('path');

const loaderPath = process.argv[2] || path.join(process.env.SWISS_ROOT || '.', 'index.html');
const payloadPath = process.argv[3] || path.join(process.env.SWISS_ROOT || '.', 'v17-build', 'app-payload.html');
const outPath = process.argv[4] || path.join(process.env.SWISS_ROOT || '.', 'v17-build', 'patched-preview.html');

const loader = fs.readFileSync(loaderPath, 'utf8');
const m = loader.match(/var PATCHES = \[([\s\S]*?)\n  \];/);
if (!m) { console.error('PATCHES not found'); process.exit(1); }
const PATCHES = eval('[' + m[1] + ']');

let html = fs.readFileSync(payloadPath, 'utf8');
let applied = 0, missed = [], multi = [];
for (let i = 0; i < PATCHES.length; i++) {
  const find = PATCHES[i][0], repl = PATCHES[i][1];
  const parts = html.split(find);
  if (parts.length === 2) { html = parts[0] + repl + parts[1]; applied++; }
  else if (parts.length > 2) { html = html.replace(find, repl); applied++; multi.push(i + ':' + (parts.length - 1)); }
  else { missed.push(i); }
}
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html);
console.log('patches:', PATCHES.length, 'applied:', applied, 'missed:', JSON.stringify(missed), 'multi-hit:', multi.join(' '));
if (missed.length) process.exit(1);

/* syntax check every inline script of the patched output */
const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(x => x[1]);
let bad = 0;
scripts.forEach((s, i) => {
  if (!s.trim()) return;
  try { new Function(s); } catch (e) { bad++; console.error('script block', i, 'SYNTAX ERROR:', e.message.slice(0, 200)); }
});
console.log('inline scripts:', scripts.length, 'syntax errors:', bad);
if (bad) process.exit(1);
/* no Thai characters in the patched UI */
const thai = html.match(/[\u0E00-\u0E7F]/g) || [];
console.log('thai chars in payload:', thai.length);
