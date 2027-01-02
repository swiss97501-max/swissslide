/* Swiss Slide Studio — release gate. Real Chromium, real clicks, the exact index.html in this repo.
   Every check below maps to a bug that shipped once and must never come back. */
const { test, expect } = require('@playwright/test');

const CANVAS = '.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const text = (id, content) => ({ id, kind: 'text', x: 10, y: 10, w: 40, h: 10, content, lineHeight: 1.3 });
const slide = (id, title, elements, background) => ({ id, title, background: background || '#f5f2eb', notes: '', elements: elements || [] });

async function seedDeck(page, id, title, slides) {
  await page.evaluate(({ id, title, slides }) => {
    localStorage.setItem('swissslide-deck-' + id, JSON.stringify({ id, title, theme: { paper: '#f5f2eb', ink: '#191918', coral: '#e8583f', muted: '#6b665c' }, footerText: 'Deck', footerPages: true, slides }));
    let ws = []; try { ws = JSON.parse(localStorage.getItem('swissslide-workspaces') || '[]'); } catch (e) {}
    ws = ws.filter(w => w.id !== id); ws.push({ id, title, updatedAt: '02/01/2027', slides: slides.length });
    localStorage.setItem('swissslide-workspaces', JSON.stringify(ws));
  }, { id, title, slides });
}
async function openDeck(page, title) {
  await page.goto('/', { waitUntil: 'load' });
  const cards = page.locator('.project-card:not(.blank), .recent-card', { hasText: title }).first();
  await expect(cards).toBeVisible({ timeout: 20000 });
  await cards.click();
  await expect(page.locator(CANVAS)).toBeVisible({ timeout: 20000 });
  await expect.poll(() => page.evaluate(() => window.SWISS && window.SWISS.version), { timeout: 10000 }).toBeTruthy();
  await sleep(1200);
}

test.describe('Swiss Slide Studio release gate', () => {
  test('boots with the documented version and no console errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/', { waitUntil: 'load' });
    await expect.poll(() => page.evaluate(() => window.SWISS && window.SWISS.version)).toMatch(/^\d+\.\d+\.\d+$/);
    await expect(page.locator('body')).toContainText('Swiss Slide Studio');
    expect(errors).toEqual([]);
  });

  test('Slide settings panel: one title on top, one label style, no orphan rule', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-panel', 'CI Panel', [slide('s1', 'One', [text('t1', 'Hello')])]);
    await openDeck(page, 'CI Panel');
    await page.locator('.toolbar-center button', { hasText: /^design$/i }).first().click();
    await expect(page.locator('aside.inspector > .sw-arrange-sec')).toBeAttached({ timeout: 8000 });
    const order = await page.evaluate(() => [...document.querySelectorAll('aside.inspector > *')].filter(e => e.getBoundingClientRect().height > 0).slice(0, 4).map(e => e.className));
    expect(order[0]).toMatch(/inspector-heading/);
    expect(order[1]).toMatch(/sw-guides/);
    expect(order[2]).toMatch(/sw-arrange-sec/);
    expect(order[3]).toMatch(/sw-transition-sec/);
    const guideRule = await page.evaluate(() => { const g = document.querySelector('aside.inspector > .sw-guides'); const cs = getComputedStyle(g); return [cs.marginTop, cs.borderTopWidth]; });
    expect(guideRule).toEqual(['0px', '0px']);
    const label = await page.evaluate(() => { const l = document.querySelector('.sw-arrange-sec > .inspector-heading > span:first-child'); const cs = getComputedStyle(l); return [cs.fontSize, cs.textTransform]; });
    expect(label).toEqual(['9px', 'uppercase']);
    const eyebrow = await page.evaluate(() => { const e = document.querySelector('aside.inspector > .inspector-heading > .eyebrow'); return e ? getComputedStyle(e).display : 'none'; });
    expect(eyebrow).toBe('none');
  });

  test('deck footer follows the slide in the same frame; sidebar mirrors show their own slide', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-footer', 'CI Footer', [slide('s1', 'ONE', [text('a', 'First')]), slide('s2', 'TWO', [text('b', 'Second')], '#191918'), slide('s3', 'THREE', [text('c', 'Third')])]);
    await openDeck(page, 'CI Footer');
    for (const s of ['s1', 's2', 's3']) { await page.evaluate(id => window.SWISS.selectSlide(id), s); await sleep(500); }
    await page.evaluate(() => window.SWISS.selectSlide('s2'));
    const footer = await page.evaluate(sel => document.querySelector(sel + ' .swx-deck-footer').textContent, CANVAS);
    expect(footer).toContain('02 / 03');
    const colour = await page.evaluate(sel => getComputedStyle(document.querySelector(sel + ' .swx-deck-footer')).color, CANVAS);
    expect(colour).toMatch(/248, 246, 241/);
    const mirrors = await page.evaluate(() => [...document.querySelectorAll('.slide-list .thumbnail-row')].map(r => (r.querySelector('.swx-mirror-canvas') || { innerText: '' }).innerText.replace(/\s+/g, ' ')));
    expect(mirrors[2]).toContain('Third');
    expect(mirrors[1]).not.toContain('Third');
  });

  test('Scatter -> Pie keeps the pie round; the grid overlay never reaches an export', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-chart', 'CI Chart', [slide('s1', 'One', [{ id: 'c', kind: 'chart', x: 20, y: 20, w: 40, h: 30, chartType: 'scatter', values: [10, 20, 15], labels: ['Mon', 'Tue', 'Wed'], showLegend: true }])]);
    await openDeck(page, 'CI Chart');
    await page.evaluate(() => { window.SWISS.selectElement('c'); });
    await sleep(400);
    await page.locator('.toolbar-center button', { hasText: /^design$/i }).first().click();
    await page.locator('.sw-guide-row input[type=checkbox]').first().check();
    await page.locator('.ws-rail-close').first().click();
    await page.evaluate(() => window.SWISS.selectElement('c')); await sleep(500);
    await page.locator('aside.inspector .chart-type-group button', { hasText: /^pie$/i }).first().click();
    const par = await page.evaluate(sel => document.querySelector(sel + ' [data-element-id="c"] .chart-plot > svg').getAttribute('preserveAspectRatio'), CANVAS);
    expect(par).toBe('xMidYMid meet');
    await page.locator('button.floating-export').first().click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.export-modal button', { hasText: /SVG/i }).first().click()]);
    const path = await download.path();
    const fs = require('fs');
    const svg = fs.readFileSync(path, 'utf8');
    expect((svg.match(/class="[^"]*sw-grid-layer/g) || []).length).toBe(0);
  });

  test('locked object disables every inspector control, TEXT CASE included', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-lock', 'CI Lock', [slide('s1', 'One', [text('t', 'Lock me', { fontSize: 4 })])]);
    await openDeck(page, 'CI Lock');
    await page.evaluate(() => window.SWISS.selectElement('t'));
    await sleep(400);
    await page.evaluate(() => window.SWISS.setElement({ locked: true }));
    await sleep(900);
    const state = await page.evaluate(() => { const cs = [...document.querySelectorAll('aside.inspector .selected-properties button, aside.inspector .selected-properties input, aside.inspector .sw-v16-casel button')]; return { total: cs.length, disabled: cs.filter(c => c.disabled).length, locked: document.querySelector('aside.inspector').classList.contains('sw-locked') }; });
    expect(state.locked).toBe(true);
    expect(state.total).toBeGreaterThan(2);
    expect(state.disabled).toBe(state.total);
    await page.evaluate(() => window.SWISS.setElement({ locked: false }));
    await sleep(900);
    expect(await page.evaluate(() => [...document.querySelectorAll('aside.inspector .selected-properties button')].every(b => !b.disabled))).toBe(true);
  });

  test('zoom never pushes a horizontal scrollbar; the percentage label is click-to-type', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-zoom', 'CI Zoom', [slide('s1', 'One', [text('t', 'Zoom')])]);
    await openDeck(page, 'CI Zoom');
    const setZoom = v => page.evaluate(v => { const z = document.querySelector('input[type=range][min="45"][max="95"]'); z.value = v; z.dispatchEvent(new Event('input', { bubbles: true })); z.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    for (const z of ['45', '95']) {
      await setZoom(z); await sleep(900);
      const w = await page.evaluate(() => { const el = document.querySelector('.canvas-wrap'); return [el.scrollWidth, el.clientWidth]; });
      expect(w[0]).toBeLessThanOrEqual(w[1]);
    }
    await page.locator('.toolbar-center button', { hasText: /^design$/i }).first().click();
    await sleep(1400);
    const w = await page.evaluate(() => { const el = document.querySelector('.canvas-wrap'); return [el.scrollWidth, el.clientWidth]; });
    expect(w[0]).toBeLessThanOrEqual(w[1]);
    await page.locator('.ws-rail-close').first().click();
    await page.locator('span.sw-zoom-edit').first().click();
    await page.locator('.sw-zoom-input').fill('50');
    await page.keyboard.press('Enter');
    await sleep(700);
    expect(await page.evaluate(() => document.querySelector('input[type=range][min="45"][max="95"]').value)).toBe('50');
  });

  test('presentation keyboard moves exactly one slide per press; Esc leaves', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-present', 'CI Present', [1, 2, 3, 4].map(i => slide('s' + i, 'S' + i, [text('t' + i, 'Slide ' + i)])));
    await openDeck(page, 'CI Present');
    await page.locator('.topbar-actions .primary-button').first().click();
    await sleep(700);
    const active = () => page.evaluate(() => window.SWISS.activeSlide());
    expect(await active()).toBe('s1');
    await page.keyboard.press('ArrowRight'); await sleep(250); expect(await active()).toBe('s2');
    await page.keyboard.press('ArrowRight'); await sleep(250); expect(await active()).toBe('s3');
    await page.keyboard.press('ArrowRight'); await sleep(250); expect(await active()).toBe('s4');
    await page.keyboard.press('ArrowRight'); await sleep(250); expect(await active()).toBe('s4');
    await page.keyboard.press('ArrowLeft'); await sleep(250); expect(await active()).toBe('s3');
    await page.keyboard.press('Escape'); await sleep(600);
    expect(await page.evaluate(() => !!document.querySelector('.presentation-shell'))).toBe(false);
  });

  test('phone: tapping a slide changes it and closes the drawer (no second press needed)', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-phone', 'CI Phone', [1, 2, 3].map(i => slide('s' + i, 'S' + i, [text('t' + i, 'Slide ' + i)])));
    await openDeck(page, 'CI Phone');
    await page.locator('header.topbar button[title="Slides"]').first().click();
    await sleep(600);
    const box = await page.locator('.slide-list .thumbnail-row').nth(1).locator('.thumbnail').boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await sleep(700);
    expect(await page.evaluate(() => window.SWISS.activeSlide())).toBe('s2');
    expect(await page.evaluate(() => document.body.classList.contains('ws-slides-open'))).toBe(false);
    await ctx.close();
  });

  test('Find a slide: no match shows a clear button; clearing restores the rows', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-search', 'CI Search', [slide('s1', 'Alpha', [text('a', 'Alpha')]), slide('s2', 'Beta', [text('b', 'Beta')])]);
    await openDeck(page, 'CI Search');
    await page.evaluate(() => document.getElementById('slide-search').focus());
    await page.type('#slide-search', 'nothing-matches', { delay: 10 });
    await expect(page.locator('.swx-search-empty .sw-search-clear')).toBeVisible({ timeout: 5000 });
    await page.locator('.swx-search-empty .sw-search-clear').click();
    await sleep(500);
    expect(await page.evaluate(() => document.querySelectorAll('.slide-list .thumbnail-row').length)).toBe(2);
  });

  test('fonts: Thai, Arabic, Devanagari, Hangul and Chinese faces are embedded and load', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const faces = await page.evaluate(() => [...document.fonts].filter(f => /Noto Sans Thai/.test(f.family)).map(f => f.unicodeRange || '').join(' '));
    expect(faces).toMatch(/U\+600-6FF/i);        // Arabic
    expect(faces).toMatch(/U\+900-97F/i);        // Devanagari
    expect(faces).toMatch(/U\+AC00|U\+D55C|D7A3/i); // Hangul
    expect(faces).toMatch(/4E2D|6587|6D4B/i);      // Chinese common slice
    const loaded = await page.evaluate(async () => (await document.fonts.load('16px "Noto Sans Thai"', 'สวัสดี مرحبا नमस्ते 한국어 中文测试')).length);
    expect(loaded).toBeGreaterThan(0);
  });

  test('locked objects survive a Fixed layout card', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-layout', 'CI Layout', [slide('s1', 'One', [text('t', 'Keep me', { fontSize: 4 })])]);
    await openDeck(page, 'CI Layout');
    await page.evaluate(() => window.SWISS.selectElement('t')); await sleep(400);
    await page.evaluate(() => window.SWISS.setElement({ locked: true })); await sleep(1200);
    await page.locator('.toolbar-center button', { hasText: /^design$/i }).first().click();
    const tab = page.locator('.style-mode-tabs button', { hasText: /Fixed layouts/i }).first();
    await tab.click(); await sleep(600);
    const card = page.locator('.preset-grid button, .layout-grid button').filter({ hasText: /Pitch cover|Poster cover|Cover classic/i }).first();
    await card.click({ timeout: 15000 }); await sleep(1800);
    const kept = await page.evaluate(() => { const s = window.SWISS.deck().slides.find(x => x.id === 's1'); return (s.elements || []).filter(e => e.locked).map(e => e.id); });
    expect(kept).toContain('t');
  });

  test('exports: PPTX row produces a file that opens as an OOXML package', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await seedDeck(page, 'ci-pptx', 'CI PPTX', [slide('s1', 'One', [text('t', 'Export me')])]);
    await openDeck(page, 'CI PPTX');
    await page.locator('button.floating-export').first().click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.export-modal [data-sw="pptx-row"] .export-download, .export-modal [data-sw="pptx-row"]').first().click()]);
    expect(download.suggestedFilename()).toMatch(/\.pptx$/);
    const fs = require('fs');
    const buf = fs.readFileSync(await download.path());
    expect(buf.length).toBeGreaterThan(1000);
    expect(buf.slice(0, 2).toString('latin1')).toBe('PK');
  });
});
