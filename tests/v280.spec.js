/* Swiss Slide Studio — v2.8.0 bugfix round.
   Every check maps to an item in the 02–03 Jan 2027 bug report (S-01, N-01..N-08, B-01..B-16). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');

const CANVAS = '.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* the app's PNG ZIP uses the store method (no compression) — a 30-line reader beats a dependency */
function zipEntries(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  // find the End Of Central Directory record
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('no EOCD in zip');
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const out = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) throw new Error('bad central directory');
    const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
    const nameLen = dv.getUint16(off + 28, true), extraLen = dv.getUint16(off + 30, true), cmtLen = dv.getUint16(off + 32, true);
    const lho = dv.getUint32(off + 42, true);
    const lnameLen = dv.getUint16(lho + 26, true), lextraLen = dv.getUint16(lho + 28, true);
    const name = buf.slice(lho + 30, lho + 30 + lnameLen).toString('utf8');
    const start = lho + 30 + lnameLen + lextraLen;
    if (method === 0) out[name] = buf.slice(start, start + csize);
    else throw new Error('unexpected zip method ' + method);
    off += 46 + nameLen + extraLen + cmtLen;
  }
  return out;
}

const tableEl = (id, extra) => Object.assign({
  id, kind: 'shape', shapeType: 'rectangle', table: 1, x: 15, y: 25, w: 70, h: 40, content: '',
  rows: 3, cols: 3, cells: ['Head 1', 'Head 2', 'Head 3', 'a', 'b', 'c', 'd', 'e', 'f'],
  cellBG: ['', '', '', '', '', '', '', '', ''], headerRow: true, color: '#fffdf8',
}, extra || {});
const chartEl = (id, extra) => Object.assign({
  id, kind: 'chart', content: 'Weekly signal', x: 10, y: 18, w: 60, h: 50, color: '#191918',
  accent: '#e8583f', fontSize: 3, fontFamily: 'mono', weight: 700,
  values: [42, 58, 50, 76, 68, 92], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  xLabel: 'Day', yLabel: 'Signups', chartType: 'bar', showValues: true, showLegend: true,
}, extra || {});
const textEl = (id, content, extra) => Object.assign({
  id, kind: 'text', content, x: 10, y: 10, w: 40, h: 10, color: '#191918', fontSize: 3, fontFamily: 'body', weight: 700,
}, extra || {});

async function seedDeck(page, id, title, slides) {
  await page.evaluate(({ id, title, slides }) => {
    localStorage.setItem('swissslide-deck-' + id, JSON.stringify({
      id, title, theme: { paper: '#f5f2eb', ink: '#191918', coral: '#e8583f', muted: '#6b665c' },
      footerText: 'Deck', footerPages: true, slides,
    }));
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
  await sleep(1400);
}

/* ------------------------------------------------------------------ S-01 */
test.describe('v2.8.0 bugfix round', () => {
  test('S-01: no GitHub token ships in the page; live needs the sync server', async ({ page }) => {
    const src = fs.readFileSync('index.html', 'utf8');
    expect(src).not.toContain('TOKEN_URL');
    expect(src).not.toContain('gist.githubusercontent.com');
    expect(src).not.toMatch(/ghp_[A-Za-z0-9]{36}/);
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1200);
    // the token helper is dead
    const tok = await page.evaluate(() => window.SWISS ? window.SWISS._swToken : null);
    expect(tok).toBeUndefined();
    // the deployed source serves the same file we test
    const served = await page.evaluate(async () => (await fetch(location.href, { cache: 'no-store' })).text());
    expect(served).not.toMatch(/ghp_[A-Za-z0-9]{36}/);
    // starting live without a server configured explains instead of hanging
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(1800);
    await page.locator('button', { hasText: 'Share' }).first().click();
    await sleep(900);
    await page.locator('.sw-live-btn').first().click();
    await sleep(600);
    const cfg = page.locator('.sw-live-cfg');
    await expect(cfg).toBeVisible();
    await expect(page.locator('.sw-live-status')).toContainText('sync server');
  });

  /* ------------------------------------------------------------------ B-01 */
  test('B-01: a table survives Present and the PDF/PNG exports', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'b01-table', 'B01 Table', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [tableEl('t1')] },
    ]);
    await openDeck(page, 'B01 Table');
    await expect(page.locator(CANVAS + ' .sw-table td')).toHaveCount(9);

    // Present
    await page.locator('button', { hasText: 'Present' }).first().click();
    await sleep(1600);
    const presentCells = await page.locator('.presentation-canvas .sw-table td').count();
    expect(presentCells).toBe(9);
    await page.keyboard.press('Escape');
    await sleep(700);

    // PDF: every page embeds a JPEG that must contain the table's dark header band
    await page.locator('.floating-export').first().click();
    await sleep(700);
    const [dlPdf] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.locator('.export-row', { hasText: 'Download PDF' }).first().click(),
    ]);
    const pdf = fs.readFileSync(await dlPdf.path());
    expect(pdf.slice(0, 5).toString()).toBe('%PDF-');
    const i = pdf.indexOf(Buffer.from('DCTDecode'));
    const s = pdf.indexOf(Buffer.from('stream\n'), i), e = pdf.indexOf(Buffer.from('\nendstream'), s);
    const jpg = pdf.slice(s + 7, e);
    const headerRun = await page.evaluate(async b64 => {
      const blob = await (await fetch('data:image/jpeg;base64,' + b64)).blob();
      const bmp = await createImageBitmap(blob);
      const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
      cv.getContext('2d').drawImage(bmp, 0, 0);
      const d = cv.getContext('2d').getImageData(0, 0, bmp.width, bmp.height).data;
      const x0 = Math.round(bmp.width * .15), x1 = Math.round(bmp.width * .85);
      const y0 = Math.round(bmp.height * .25), y1 = Math.round(bmp.height * .65);
      let best = 0;
      for (let y = y0; y < y0 + (y1 - y0) / 3; y++) {
        let run = 0;
        for (let x = x0; x < x1; x++) {
          const k = (y * bmp.width + x) * 4;
          if (Math.abs(d[k] - 25) < 16 && Math.abs(d[k + 1] - 25) < 16 && Math.abs(d[k + 2] - 24) < 16) run++;
        }
        if (run > best) best = run;
      }
      return best / (x1 - x0);
    }, jpg.toString('base64'));
    expect(headerRun).toBeGreaterThan(0.85);           // the header row paints across the table

    // PNG ZIP: same check on the slide PNG
    await page.locator('.floating-export').first().click();
    await sleep(700);
    const [dlZip] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.locator('[data-sw="png-row"] .export-download').first().click(),
    ]);
    const zip = fs.readFileSync(await dlZip.path());
    const files = zipEntries(zip);
    expect(files['slide-01.png']).toBeTruthy();
    const pngRun = await page.evaluate(async b64 => {
      const blob = await (await fetch('data:image/png;base64,' + b64)).blob();
      const bmp = await createImageBitmap(blob);
      const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
      cv.getContext('2d').drawImage(bmp, 0, 0);
      const d = cv.getContext('2d').getImageData(0, 0, bmp.width, bmp.height).data;
      const x0 = Math.round(bmp.width * .15), x1 = Math.round(bmp.width * .85);
      const y0 = Math.round(bmp.height * .25), y1 = Math.round(bmp.height * .65);
      let best = 0;
      for (let y = y0; y < y0 + (y1 - y0) / 3; y++) {
        let run = 0;
        for (let x = x0; x < x1; x++) {
          const k = (y * bmp.width + x) * 4;
          if (Math.abs(d[k] - 25) < 16 && Math.abs(d[k + 1] - 25) < 16 && Math.abs(d[k + 2] - 24) < 16) run++;
        }
        if (run > best) best = run;
      }
      return best / (x1 - x0);
    }, files['slide-01.png'].toString('base64'));
    expect(pngRun).toBeGreaterThan(0.85);
  });

  /* ------------------------------------------------------------------ B-02 */
  test('B-02: slide 5 numbers sit above the copy, nothing overlaps', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(1800);
    const lay = await page.evaluate(() => {
      const S = window.SWISS;
      const d = S.deck();
      const sl = d.slides.find(s => s.id === 'slide-system');
      if (!sl) return null;
      const g = id => sl.elements.find(e => e.id === id) || null;
      const card = g('system-card-1'), num = g('system-num-1'), copy = g('system-copy');
      return {
        cardContent: card && card.content,
        num: num && { y: num.y, x: num.x, h: num.h },
        copy: copy && { y: copy.y, h: copy.h },
        nums: sl.elements.filter(e => /^system-num-/.test(e.id)).length,
      };
    });
    expect(lay).toBeTruthy();
    expect(lay.cardContent).toBe('');
    expect(lay.nums).toBe(3);
    expect(lay.num.y).toBeLessThan(63);
    // number box (58..64) and copy box (66..83) never intersect
    expect(lay.num.y + lay.num.h).toBeLessThanOrEqual(lay.copy.y);
    expect(lay.copy.y).toBe(66);
  });

  test('B-02 migration: a pre-2.8.0 saved deck heals to the new layout', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    // the OLD slide-system: numbers inside the cards, copies at y:60
    await page.evaluate(() => {
      const mk = (id, content, extra) => Object.assign({ id, kind: 'text', content, x: 9, y: 60, w: 20, h: 18, color: '#191918', fontSize: 2.2, fontFamily: 'body', weight: 700 }, extra || {});
      const old = {
        id: 'deck-swiss-01', title: 'Old Sample', version: 7, updatedAt: '2027-01-01T10:00:00.000Z',
        theme: { paper: '#f5f2eb', ink: '#191918', coral: '#e8583f', muted: '#6b665c' }, footerText: '', footerPages: false,
        slides: [
          { id: 'slide-system', title: 'Operating system', background: '#e8eef0', notes: '', elements: [
            { id: 'system-card-1', kind: 'shape', content: '01', x: 7, y: 55, w: 25, h: 28, background: '#f5f2eb', radius: 2, accent: '#e8583f' },
            { id: 'system-copy', kind: 'text', content: 'Activation\nMake first value\nobvious in 60 seconds.', x: 9, y: 60, w: 20, h: 18, color: '#191918', fontSize: 2.2, fontFamily: 'body', weight: 700 },
          ] },
        ],
      };
      localStorage.setItem('swissslide-deck-oldsample', JSON.stringify(old));
      localStorage.setItem('swissslide-workspaces', JSON.stringify([{ id: 'oldsample', title: 'Old Sample', updatedAt: '01/01/2027', slides: 1 }]));
    });
    await openDeck(page, 'Old Sample');
    await sleep(2600);
    const healed = await page.evaluate(() => {
      const d = window.SWISS.deck();
      const sl = d.slides.find(s => s.id === 'slide-system');
      const g = id => sl.elements.find(e => e.id === id) || null;
      return { card: g('system-card-1') && g('system-card-1').content, num: !!g('system-num-1'), copyY: g('system-copy') && g('system-copy').y };
    });
    expect(healed.card).toBe('');
    expect(healed.num).toBe(true);
    expect(healed.copyY).toBe(66);
  });

  /* ------------------------------------------------------------------ B-04 */
  test('B-04: inserting a Table closes every library panel; Present closes them too', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(2000);
    await page.locator('.ws-insert-trigger').first().click();
    await sleep(500);
    await page.locator('.ws-insert-item', { hasText: 'Chart' }).first().click();   // opens the Chart panel
    await sleep(900);
    await expect(page.locator('#ws-lib-chart')).toBeVisible();
    await page.locator('[data-sw="tile-table"]').first().click();                   // insert the table
    await sleep(900);
    const openPanels = await page.evaluate(() => document.querySelectorAll('.ws-lib:not([hidden])').length);
    expect(openPanels).toBe(0);

    // open one again, then Present must close it (B-04 part 2)
    await page.locator('.ws-insert-trigger').first().click();
    await sleep(400);
    await page.locator('.ws-insert-item', { hasText: 'Chart' }).first().click();
    await sleep(900);
    await expect(page.locator('#ws-lib-chart')).toBeVisible();
    await page.locator('button', { hasText: 'Present' }).first().click();
    await sleep(1400);
    const panelsDuringPresent = await page.evaluate(() => document.querySelectorAll('.ws-lib:not([hidden])').length);
    expect(panelsDuringPresent).toBe(0);
    await page.keyboard.press('Escape');
  });

  /* ------------------------------------------------------------------ B-05 */
  test('B-05: a fresh table has equal-height rows', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'b05-rows', 'B05 Rows', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [tableEl('t1')] },
    ]);
    await openDeck(page, 'B05 Rows');
    const heights = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      return [].slice.call(cv.querySelectorAll('.sw-table tr')).map(r => r.getBoundingClientRect().height);
    });
    expect(heights.length).toBe(3);
    expect(heights[0]).toBeGreaterThan(0);
    const max = Math.max(...heights), min = Math.min(...heights);
    expect(max - min).toBeLessThan(6);            // 142/40/40 is gone
  });

  /* ------------------------------------------------------------------ B-09 + B-16 */
  test('B-09/B-16: a category click keeps the library open; Design closes it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(2000);
    // D opens the Elements library
    await page.keyboard.press('d');
    await sleep(900);
    await expect(page.locator('#ws-lib-elements')).toBeVisible();
    // click a category — the panel must survive its own rebuild
    const cat = page.locator('#ws-lib-elements .elements-cat').first();
    await cat.click();
    await sleep(700);
    const stillOpen = await page.evaluate(() => {
      const lib = document.getElementById('ws-lib-elements');
      return lib && !lib.hidden;
    });
    expect(stillOpen).toBe(true);
    // B-16: Design closes the library before its rail opens
    await page.locator('[data-testid="tab-design"]').first().click();
    await sleep(800);
    const afterDesign = await page.evaluate(() => document.querySelectorAll('.ws-lib:not([hidden])').length);
    expect(afterDesign).toBe(0);
  });

  /* ------------------------------------------------------------------ N-01 */
  test('N-01: storage full never reports saved; the work survives via IndexedDB', async ({ page }) => {
    // Deterministic quota failure that starts mid-session (a storage that fills up while you
    // work): deck-key writes throw once 'start-fail' is set. The v2.8.0 guard must catch,
    // mirror the deck to IndexedDB, flip the status to NOT SAVED and raise the banner —
    // and after space is freed the reload must bring the newer edits back.
    await page.addInitScript(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (/^swissslide-deck/.test(String(k)) && sessionStorage.getItem('start-fail') === '1') {
          throw new DOMException('setQuotaExceeded', 'QuotaExceededError');
        }
        return orig.apply(this, arguments);
      };
    });
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await expect(page.locator(CANVAS)).toBeVisible({ timeout: 20000 });
    await sleep(1500);
    await page.evaluate(() => { try { sessionStorage.setItem('start-fail', '1'); } catch (e) {} });
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.SWISS.insert('text'));
      await sleep(500);
    }
    await sleep(1300);
    const status = await page.evaluate(() => {
      const label = (() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false); let n; while ((n = w.nextNode())) if (/Saved locally|NOT SAVED/.test(n.nodeValue || '')) return n.nodeValue.trim(); return null; })();
      return {
        label: label || null,
        banner: !!document.querySelector('.sw-save-banner'),
        fail: !!(window.__swSaveFail && window.__swSaveFail.key),
        texts: window.SWISS.deck().slides[0].elements.filter(e => e.kind === 'text' && e.id.indexOf('text-') === 0).length,
      };
    });
    expect(status.fail).toBe(true);
    expect(status.label).toContain('NOT SAVED');
    expect(status.banner).toBe(true);
    expect(status.texts).toBe(3);
    // free the "space" and reload — the newer edits come back from the IndexedDB mirror
    await page.evaluate(() => { try { sessionStorage.setItem('start-fail', '0'); } catch (e) {} });
    await page.reload({ waitUntil: 'load' });
    await sleep(4000);
    const after = await page.evaluate(() => {
      const d = window.SWISS.deck();
      const label = (() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false); let n; while ((n = w.nextNode())) if (/Saved locally|NOT SAVED/.test(n.nodeValue || '')) return n.nodeValue.trim(); return null; })();
      return {
        title: d.title,
        added: d.slides[0].elements.filter(e => e.kind === 'text' && e.id.indexOf('text-') === 0).length,
        label: label || null,
      };
    });
    expect(after.label).toContain('Saved locally');
    expect(after.added).toBeGreaterThanOrEqual(3);   // the 3 texts are back
  });

  /* ------------------------------------------------------------------ N-02 + N-03 */
  test('N-02/N-03: labels match values; thousands commas parse; junk is rejected', async ({ page }) => {
    const vals = Array.from({ length: 60 }, (_, i) => i + 1);
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'n02-chart', 'N02 Chart', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [chartEl('c1', {
        values: vals, labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      })] },
    ]);
    await openDeck(page, 'N02 Chart');
    // every bar carries a label; missing ones fall back to their number
    const spans = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const c = cv.querySelector('[data-element-id="c1"]');
      return [].slice.call(c.querySelectorAll('.chart-xlabels span')).map(s => s.textContent.trim());
    });
    expect(spans.length).toBe(60);
    expect(spans[0]).toBe('Mon');
    expect(spans[6]).toBe('7');

    // N-03: "1,000; 2,000" through the real inspector input
    await page.evaluate(() => window.SWISS.selectElement('c1'));
    await sleep(900);
    const input = page.locator('aside.inspector .chart-values-input').first();
    await input.fill('1,000; 2,000');
    await input.dispatchEvent('change');
    await sleep(700);
    const v1 = await page.evaluate(() => window.SWISS.selectedElement().values);
    expect(v1).toEqual([1000, 2000]);

    // junk is refused with a warning, values stay numbers-only
    await input.fill('12, abc, 34');
    await input.dispatchEvent('change');
    await sleep(700);
    const v2 = await page.evaluate(() => window.SWISS.selectedElement().values);
    expect(v2[0]).toBe(12);
    expect(v2[1]).toBe(null);                     // abc never becomes a bar
    expect(v2[2]).toBe(34);
  });

  /* ------------------------------------------------------------------ N-04 */
  test('N-04: line chart dots sit under their label slots', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'n04-line', 'N04 Line', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [chartEl('l1', { chartType: 'line' })] },
    ]);
    await openDeck(page, 'N04 Line');
    const align = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const c = cv.querySelector('[data-element-id="l1"]');
      const svg = c.querySelector('.chart-plot > svg');
      const plot = c.querySelector('.chart-plot');
      const labs = [].slice.call(c.querySelectorAll('.chart-xlabels span'));
      const circles = [].slice.call(svg.querySelectorAll('circle'));
      if (!labs.length || !circles.length || labs.length !== circles.length) return null;
      const sr = svg.getBoundingClientRect();
      const f = (c1, c2) => c1.map((v, i) => ({ v: v, w: c2[i] }));
      const dotPct = circles.map(cr => (parseFloat(cr.getAttribute('cx')) / 100));
      const labPct = labs.map(l => {
        const r = l.getBoundingClientRect();
        return ((r.left + r.width / 2 - sr.left) / sr.width);
      });
      return { dotPct, labPct, width: sr.width };
    });
    expect(align).toBeTruthy();
    for (let i = 0; i < align.dotPct.length; i++) {
      // the cx units are viewBox-based on the SVG plot box which is the chart-plot minus the side axis pad —
      // compare against the label centers with a tolerance of one label slot
      expect(Math.abs(align.dotPct[i] - align.labPct[i])).toBeLessThan(1 / align.dotPct.length + 0.02);
    }
  });

  /* ------------------------------------------------------------------ B-06 */
  test('B-06: horizontal charts swap the axis titles', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'b06-h', 'B06 H', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [chartEl('h1', { chartType: 'bar-horizontal' })] },
    ]);
    await openDeck(page, 'B06 H');
    await sleep(1200);
    const titles = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const c = cv.querySelector('[data-element-id="h1"]');
      const plot = c && c.querySelector('.chart-plot');
      if (!plot) return null;
      const ax = [].slice.call(plot.children).find(k => k.classList.contains('chart-axis-x'));
      const ay = [].slice.call(plot.children).find(k => k.classList.contains('chart-axis-y'));
      return { bottom: ax && ax.textContent, side: ay && ay.textContent };
    });
    expect(titles).toBeTruthy();
    expect(titles.bottom).toBe('Signups');      // the value axis owns the bottom
    expect(titles.side).toBe('Day');
  });

  /* ------------------------------------------------------------------ B-03 */
  test('B-03: scatter Y-tick numbers are readable', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    await seedDeck(page, 'b03-sc', 'B03 Scatter', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [chartEl('sc1', { chartType: 'scatter' })] },
    ]);
    await openDeck(page, 'B03 Scatter');
    await sleep(1500);
    const size = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const c = cv.querySelector('[data-element-id="sc1"]');
      const ticks = c && [].slice.call(c.querySelectorAll('.swx-sc-t text'));
      return ticks.length ? Math.min(...ticks.map(t => parseFloat(t.getAttribute('font-size')))) : null;
    });
    expect(size).not.toBeNull();
    expect(size).toBeGreaterThanOrEqual(7);
  });

  /* ------------------------------------------------------------------ B-13 */
  test('B-13: the Thai serif stack really renders serif', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(1800);
    const serif = await page.evaluate(() => {
      const S = window.SWISS;
      const d = S.deck();
      const th = d.slides.find(s => s.id === 'slide-thai-showcase');
      if (!th) return null;
      const el = th.elements.find(e => e.fontFamily === 'thaiserif');
      if (!el) return null;
      try { window.SWISS.selectSlide(th.id); } catch (e) {}
      return new Promise(resolve => setTimeout(() => {
        const node = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas) [data-element-id="' + el.id + '"]');
        if (!node) return resolve(null);
        resolve({
          stack: getComputedStyle(node).fontFamily,
          loaded: document.fonts.check('700 16px "Noto Serif Thai"'),
        });
      }, 700));
      return {
        stack: getComputedStyle(node).fontFamily,
        loaded: document.fonts.check('700 16px "Noto Serif Thai"'),
      };
    });
    expect(serif).toBeTruthy();
    expect(serif.stack).toContain('Noto Serif Thai');
    expect(serif.stack).toContain('Georgia');
    expect(serif.stack).not.toContain('Noto Sans Thai');
    expect(serif.loaded).toBe(true);
  });

  /* ------------------------------------------------------------------ B-15 */
  test('B-15: an error toast wears a red !, not a ✓', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    await page.locator('.project-card:not(.blank), .recent-card').first().click();
    await sleep(2000);
    // the report's own example: a bad URL used to show ✓
    await page.evaluate(() => window.SWISS.toast('URL must start with http:// or https://'));
    await sleep(350);
    let toast = await page.evaluate(() => {
      const t = document.querySelector('.toast');
      return t && { glyph: (t.querySelector('span') || {}).textContent, cls: t.className };
    });
    expect(toast.glyph).toBe('!');
    expect(toast.cls).toContain('sw-err');
    // success keeps the amber ✓
    await page.evaluate(() => window.SWISS.toast('Slide added'));
    await sleep(350);
    toast = await page.evaluate(() => {
      const t = document.querySelector('.toast');
      return t && { glyph: (t.querySelector('span') || {}).textContent, cls: t.className };
    });
    expect(toast.glyph).toBe('✓');
    expect(toast.cls).not.toContain('sw-err');
    // the typed API forces the severity too
    await page.evaluate(() => window.SWISS.toast('custom failure', 'error'));
    await sleep(350);
    toast = await page.evaluate(() => {
      const t = document.querySelector('.toast');
      return t && { glyph: (t.querySelector('span') || {}).textContent, cls: t.className };
    });
    expect(toast.glyph).toBe('!');
    expect(toast.cls).toContain('sw-err');
  });

  /* ------------------------------------------------------------------ N-05 + N-06 */
  test('N-05/N-06: tiny fit floors at readable size; an emptied text box stays visible', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(600);
    const longThai = 'การเปลี่ยนแปลงทางกายภาพและจิตใจของมนุษย์'.repeat(8);
    await seedDeck(page, 'n05-text', 'N05 Text', [
      { id: 's1', title: 'One', background: '#f5f2eb', notes: '', elements: [
        textEl('tiny1', longThai, { x: 20, y: 10, w: 14, h: 8 }),   // a tiny frame forces the fit floor
        textEl('empty1', 'delete me'),
      ] },
    ]);
    await openDeck(page, 'N05 Text');
    const floor = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const n = cv.querySelector('[data-element-id="tiny1"]');
      return parseFloat(getComputedStyle(n).fontSize);   // px on the ~820px canvas
    });
    expect(floor).toBeGreaterThanOrEqual(9);              // never unreadably small again

    // N-06: empty the second text — the box keeps a visible dashed home
    await page.evaluate(() => window.SWISS.selectElement('empty1'));
    await sleep(500);
    await page.evaluate(() => window.SWISS.setElement({ content: '' }));
    await sleep(1600);
    const ghost = await page.evaluate(() => {
      const cv = document.querySelector('.canvas-wrap > .slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas)');
      const n = cv.querySelector('[data-element-id="empty1"]');
      return n && n.classList.contains('sw-empty-el');
    });
    expect(ghost).toBe(true);
  });

  /* ------------------------------------------------------------------ N-07 */
  test('N-07: same-day new decks get unique names', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    const names = [];
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => window.SWISS.newDeck());
      await sleep(900);
      names.push(await page.evaluate(() => window.SWISS.deck().title));
    }
    expect(names[0]).not.toContain('(2)');
    expect(names[1]).toMatch(/\(2\)$/);
    expect(names[0]).not.toBe(names[1]);
  });

  /* ------------------------------------------------------------------ N-08 */
  test('N-08: importDeck(null) is refused', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await sleep(1300);
    const res = await page.evaluate(() => window.SWISS.importDeck(null));
    expect(res && res.ok).toBe(false);
    expect(res.error).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ B-14 */
test('B-14: no nested buttons inside the home deck cards', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await sleep(1500);
  // the home preview snapshots swap button.slide-element wrappers for divs
  const nested = await page.evaluate(() => document.querySelectorAll('.recent-open button, .recent-open button.slide-element').length);
  expect(nested).toBe(0);
  // the home cards still render their previews (fresh contexts use the model preview,
  // mirror canvases appear once a deck has been edited on this device)
  const previews = await page.evaluate(() => document.querySelectorAll('.project-preview, .recent-card-mark').length);
  expect(previews).toBeGreaterThan(0);
});
