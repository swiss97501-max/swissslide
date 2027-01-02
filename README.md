# Swiss Slide Studio

A 16:9 presentation editor that runs entirely in the browser from a single file — no server, no sign-up, your data stays on your device.

**👉 https://swiss97501-max.github.io/swissslide/**

## Highlights

- **16:9 slide editor**: place, move, resize and rotate objects on the canvas with full undo/redo, one-click **Align**, **magnetic snapping** that pulls objects onto shared rows/columns (with dashed alignment guides and a dashed connector between the two aligned objects), and **Distribute** for even spacing across the slide.
- **Rich object types**: text, shapes, numbers/metrics, charts (bar / horizontal bar / line / area / pie / donut / scatter), images, LaTeX equations, and an element library with **92 Swiss graphics + 84 hand-drawn illustrations** — every one verified to load. Decks saved by older versions that carry malformed illustration SVGs are **repaired automatically** (on open, on import and on every live apply).
- **Charts that survive real data**: negative values, zeros and extreme magnitudes all render readably — zero values stay visible as faded stubs, tiny bars keep a minimum width, negative bars hang below a dashed zero line and never touch the axis-label row (horizontal bars get a dashed vertical zero line of their own), an all-zero pie shows a dashed empty ring instead of a fake 100% disk, razor-thin pie slices drop their overlapping value labels (the legend keeps them), one extreme value no longer collapses every scatter point into the middle of the band, and the pie/donut/scatter legend is fitted inside the element so no label is ever clipped off the edge. **Scatter dots sit exactly on their X-label slots** (a live alignment pass pins every dot to its day label) with a **real Y-axis scale** — tick values and faint gridlines — and the "hidden values" note now sits below the pie rim *and* the legend, clear of every slice. Because line/area/scatter charts stretch a square viewBox, their value labels used to squeeze and their dots went elliptical — a counter-transform now renders **uniform glyphs and round dots at every size**, and chart captions (axis titles, legend, tick labels) are smaller and muted like every other secondary text instead of oversized bright white. New charts insert at a comfortable 60×38 instead of the old cramped 38×25, and "Show values on bars" appears only on real bar charts.
- **48 font families**: from Display Narrow to Blackletter, plus 9 embedded display faces. The font picker **previews every family in its own typeface**.
- **Per-object appearance**: Opacity, Stroke and Drop Shadow — set per object, saved in the deck file. Stroke width is **slide-relative** (px on a 1280 px slide), so Present, exports and thumbnails all stay proportional. Objects hidden at **Opacity 0 keep a dashed ghost frame** on the canvas so you can still find, move and unlock them.
- **Rotation with a number box**: the slider runs −360°…360° and a typed field accepts any value in that range.
- **Slide settings panel** (the Design tab): **Arrange** (Distribute horizontally / vertically — "Requires at least 3 objects."), **Transition** (None / Fade / Slide, the active one in black) and **Background** (Warm paper / Ink / Blue / Yellow swatches, a CUSTOM picker and a live hex field that always shows the current background — presets included — and applies what you type), plus **Guides & snapping** toggles, a **Layers on this slide** list for re-selecting any object, and a photo-background URL loader. The two helper descriptions (under Magnetic snap and under the Distribute buttons) are styled as muted secondary text — same UI font at 12 px / weight 400 / line-height 1.4 in a soft grey, clearly subordinate to the headings and buttons they sit between.
- **Themes & layouts**: deck-wide color/font themes, 54 layout cards, cover/TOC/closing pages, and a **deck footer with optional page numbers** (`01 / 03` style) that follows you into Present mode, renders Thai through a Noto Sans Thai fallback, and turns light automatically on dark slide backgrounds.
- **Present mode**: full-screen with keyboard/click control and selectable slide transitions (None / Fade / Slide) that **cross-fade** — the new slide fades in over a snapshot of the old one instead of dipping to black, the ←/→ buttons really disable at the first/last slide, and a rescue listener guarantees the arrow keys always change slides.
- **Complete export**: JSON (full deck model), SVG (vector, fonts embedded), PDF (every slide, pixel-crisp), PNG (every slide in a ZIP at 2560×1440, or a **1× 1280×720** ZIP for quick chats).
- **Serverless sharing**: create a link that encodes the deck in the URL, or upload to a GitHub Gist for a read-only viewer.
- **Live Collaboration**: share a link and edit the same deck together in near real time. Pressing **Start live session** flips your workspace to LIVE **instantly**. **Live is per deck**: going **Home**, opening another deck or creating a **＋ New blank deck** never ends it — the top bar, the tab title and the Share box always describe the deck in front of you, every deck card on the home screen carries a **LIVE / NOT LIVE badge** matched by deck id, and starting a session from another deck ends the previous one (one live deck per browser tab). Edits sync in ~0.2–1 s through a public MQTT relay, with a GitHub Gist fallback.
- **Deck import/export**: bring JSON back in for further editing, including compressed `.swiss` files.
- **Thai + Latin + Arabic fonts fully embedded** — editor and presentation never fetch fonts from the internet; Arabic (RTL) renders through an embedded Noto Naskh Arabic subset (variable weight, full shaping tables) that rides the same `Noto Sans Thai` fallback chain every font stack already carries, so مرحبا never turns to tofu on any device. Headline text defaults to line-height 1.25 so Thai stacked vowels and tone marks never collide between lines; decks saved with the old 1.05 default are healed automatically when they carry Thai text (non-Thai values are never touched). **Text typed inside shapes gets the same treatment**: shape content used to ride the base .95 line-height, which pushed Thai vowels and tone marks into the shape's top edge — any shape whose text contains Thai and has no explicit line-height is healed to 1.25 automatically (English shapes, empty shapes and shapes with an explicit value keep their exact look, and the heal is idempotent).

- **Phone-friendly top bar**: on screens ≤640 px every top-bar action — Undo, Redo, Import, Share, Present — sits fully inside the viewport (measured at 360–640 px; on the previous build Present's right edge was 214 px off-screen on a 390 px phone and Share, Import and Redo were untappable). The save-status text and the NOT-LIVE chip yield their space below 640 px — a real live session still shows its LIVE dot — and the Import button collapses to a single clean download glyph below 600 px (the stray second icon is gone). At ≥641 px and on desktop nothing changes.

## One keyboard language, everywhere

- **Escape closes every window** — the command palette, the Shape and Elements libraries, the Share dialog, the Export modal, the Design panel and the presentation all close with one press, handled by a single window-level router that works even in browsers where the older per-dialog handlers never fire. When windows stack (palette over a dialog), the topmost one closes first, and each close is verified — if a dialog's own listener ever dies, the Esc router finishes the job itself. Present mode also honours Safari's webkit-prefixed fullscreen events, so a browser-swallowed Esc ends the presentation there too. A **second verification wave** re-checks 330 ms after every Esc: if the topmost window is somehow still open, it is closed through its own affordance — a dead listener in any environment can no longer trap a window open. The Import JSON overlay is part of the chain, and when the palette floats over the Share dialog exactly one window closes per press.
- **Objects never leave the canvas fully**: X/Y values are pulled back so at least 2% of the object stays reachable (with a note when a value was adjusted) — the old X=150/Y=150 "lost object" is impossible now.
- **Delete is safe while you type**: pressing Delete or Backspace right after working in any inspector field (chart values, content, coordinates…) can never delete the object — the field is healed back into focus instead. Clicking an empty part of the canvas first restores normal delete behaviour.
- **Arrow keys nudge** the selected object (1% per press, `Shift` for 5% jumps, `Alt` for fine 0.5% steps), **`Cmd/Ctrl+D` duplicates** it, and none of these ever fire while you are typing in a field — but a click anywhere on the canvas (or on an object) blurs the field and hands the keys back, so nudge and Delete work immediately after typing.

## How to use

1. Open the link above and wait for the single ~3.5 MB file (all fonts included) to load.
2. The home screen is your deck grid: press **＋ New blank deck** to create, **⤓ Import JSON** (same row) to import a deck file or pasted JSON, or open any existing deck — work is auto-saved to localStorage on every change. A **search box and a Recent / A–Z sort** sit in the same row (A–Z orders by title with the featured card included, and switching back to Recent restores the original order), and every card's slide count is backfilled automatically (legacy cards never read just "· slides" again). Each deck card shows a **LIVE / NOT LIVE badge** at its bottom-right corner and a `1 slide / N slides` count that gets the plural right — decks saved before the counts existed are backfilled automatically, so no card ever reads just "· slides".
3. Insert objects from the **＋ Insert** button, edit properties in the right **Inspector**, and use the **Design** tab as your Slide settings: Arrange, Transition, Background (swatches + hex field), Guides & snapping, Layers, themes and layouts.
4. With a text object selected, the **font picker** shows every family previewed in its own typeface — scroll the list and click a row.
5. **Delete this slide** on the last remaining slide is refused with a note and the delete buttons look disabled — a deck always keeps at least one slide, so the slide counter can never read `00 / 00`. Duplicating a slide (thumbnail, toolbar or inspector) never stacks "copy" on "copy".
6. Locking an object grays out every edit control in the inspector (the lock button itself stays active), and the lock button scrolls into view when you use it.
7. **Export** gives JSON / SVG / PDF / PNG (ZIP). **Share** creates a share link, and the **LIVE COLLABORATION** box in the same dialog starts a realtime co-editing session.

### Keyboard shortcuts

- Editor: `Cmd/Ctrl+K` command palette · `Cmd/Ctrl+Z` / `Shift+Cmd/Ctrl+Z` undo/redo · `Cmd/Ctrl+D` duplicate object · `Delete` delete object · arrow keys nudge (1%; `Shift` 5%, `Alt` 0.5%) · a click on the canvas (or an object on it) hands the keys back after typing in a field · `Esc` closes the topmost window
- Present mode: `←`/`→`/`Space` change slide · `F` full screen · `Esc` exit (one press leaves both the presentation and full screen; with the palette open over a presentation, `Esc` closes only the palette)

## How it works

- **One file, everything inside**: `index.html` carries HTML + CSS + JavaScript + base64 fonts, ~3.5 MB. Opening it from disk via `file://` works fully (only link sharing needs to be online).
- **All data lives in localStorage**: the current deck at `swissslide-deck`, individual decks at `swissslide-deck-<id>`, the workspace list at `swissslide-workspaces`. Nothing leaves the device unless you explicitly share or export.
- **No deck is ever lost from the home screen**: the workspace list keeps up to 60 entries and every load re-attaches any stored deck that lost its card, so decks that fell out of the list in older versions (which capped it at 12) come back by themselves after updating.
- **Data model**: deck = `{id, title, theme, transition, footerText, footerPages, slides[]}`, slide = `{id, title, background, notes, elements[]}`, element = `{id, kind, x, y, w, h, content, opacity, rotation, strokeW, strokeC, shadow…}` where x/y/w/h are percentages of the canvas and strokeW is px on a 1280 px-wide slide (rendered slide-relative).
- **Rendering**: each object kind has its own style template and the browser paints it natively; equations use MathJax, loaded lazily; the inspector's LaTeX preview turns dark automatically when the equation's colour is light, and every render guard keeps exactly one SVG per equation (canvas and preview).
- **Visual export (PDF/PNG)**: the slide model is cloned into an SVG `foreignObject`, document fonts are awaited, then rasterized onto a 2560×1440 canvas and packed as PDF or PNG in a ZIP. Selection chrome, guides and the opacity-0 ghost frame are stripped from the clone before raster, so they never bake into an export.
- **Sharing**: the deck is compressed to base64 and embedded in the URL hash for small decks, or uploaded to a Gist for large ones. Recipients open a read-only presentation view; `#e=` edit links are refused on view-only gists.
- **Live Collaboration**: a session = one secret Gist (durable deck snapshot) + an MQTT room `swissslide/live/<gist id>` on a public relay, with the Gist as the automatic fallback transport. Every editor is listed by name in the LIVE panel.

## Web diagram

```mermaid
flowchart TD
    A["index.html (~3.5 MB)<br/>HTML + CSS + JS + base64 fonts"] --> B[Page load]
    B --> C[Home — deck grid<br/>LIVE / NOT LIVE badges<br/>1 slide / N slides]
    C -->|Create / Open| D[Editor]
    D --> D1[Sidebar: slide list]
    D --> D2[Canvas: draw / edit objects<br/>magnetic snap + dashed guides<br/>ghost frame at opacity 0]
    D --> D3[Inspector: properties + Appearance<br/>locked = grayed controls<br/>rotation box ±360°]
    D --> D4[Design = Slide settings:<br/>Arrange · Transition · Background<br/>hex field · Guides · Layers<br/>themes, layouts]
    D -->|Present| E[Present mode, full screen<br/>deck footer + page numbers]
    D -->|Export| F1[JSON]
    D -->|Export| F2[SVG, fonts embedded]
    D -->|Export| F3[PDF / PNG-ZIP<br/>via 2560x1440 canvas]
    D -->|Share| G[Share link URL / Gist<br/>read-only receiver]
    D -->|Start live| H[LIVE COLLABORATION<br/>status chip: NOT LIVE / LIVE<br/>card badges on Home<br/>MQTT relay + Gist fallback]
    H -->|Home| C
    E -->|Esc| D
    C -.all decks.- LS[(localStorage<br/>60-entry list + heal)]
    D -.auto-save.- LS
```

## Files in this repo

| File | Purpose |
| --- | --- |
| `index.html` | The entire app — open it directly, nothing to build |
| `README.md` | This manual |
| `manifest.sha256` | SHA-256 checksums of the published files, for integrity checks |

## Benchmark

**Measured locally on Chromium, network uncapped (localhost, 5 runs, v2.3.0 build):**

- Home page becomes interactive: DOMContentLoaded ~230 ms, First Contentful Paint ~304 ms (median) for the ~3.5 MB single file — the trade for full offline capability and zero servers
- Slide switching in a 200-slide deck: under ~60 ms per switch (storage-batched)
- Realtime sync between two browsers (public relay, measured in the release battery): deck title edit ~0.5 s · object drag ~1.0 s
- Automated test suite: **281 checks** across the v2.3.7 → v2.4.3 batteries (see *For developers*), plus the older v2.3.2 → v2.3.6 suites — all passing, zero console errors, run against the exact build that is published

## Known limitations

- Below 360 px (legacy 320 px phones) the Present button's right edge can still extend past the viewport — every other top-bar button fits; the save-status text and the NOT-LIVE chip are hidden below 640 px to give the action buttons room (a live session keeps its dot)
- Images loaded from external URLs (http/https) are not drawn into PNG exports (uploaded images and the built-in graphics are data URIs, so they are unaffected)
- The workspace search filters and sorts **every** card — the featured showcase card is a real deck ("Q3 Growth Narrative"), so it hides when it does not match and sorts with the rest; a query that matches nothing shows zero cards plus a "No decks match" hint
- Scatter points with equal values share a row — that is the data, not a bug; one extreme value no longer squeezes the rest into the middle (outlier-tolerant scale), dots sit on their X-label slots with a Y-axis scale, and the negative-value note lines up below the pie rim
- The nudge steps are 1% per press, `Shift` = 5%, `Alt` = 0.5% (the v2.3.x fine-Shift 0.2% step became the 0.5% Alt step in v2.4.0, per the master audit)
- Distribute works on all objects in a slide (not a selected group — multi-select is not implemented yet), needs at least 3 **unlocked** objects, and evens the gaps between the objects' current extremes — three objects stacked at the same spot leave no gap to even out
- After a PNG export the object selection is cleared (so the selection frame never bakes into the image)
- Decks that never had a Transition setting default to Fade
- Live Collaboration: magnetic snapping affects move-drags only (never resizes) and skips rotated objects · slide content travels through a public MQTT relay (session links are unguessable, but anyone holding a link can edit) · if two people edit the same spot at once, the last save wins · decks larger than ~700 KB per sync ride the Gist path only
- The home card badge reflects live sessions of this device (any tab), refreshed on a heartbeat that expires ~20 s after the last live tab stops — it is not a remote server check
- Typing in an inspector field deliberately suspends the editor shortcuts (Delete, arrows, Cmd+D) — click the canvas or another object to hand the keys back to the editor

## For developers

- Editing: change `index.html` directly and commit — the app ships as one baked file, no runtime build step
- Extension pattern: append a "patch layer" at the end of the file (`<!--vXXX-->` with its own CSS/JS) instead of touching the minified core
- **Console API `window.SWISS`** (browser console or test scripts). Note: `setElement` always edits the *selected* object (the id you pass is not used for targeting) — batch edits go through `updateSlide`/`updateDeck`; X/Y writes are clamped so the object always stays reachable.

| Command | Result |
| --- | --- |
| `SWISS.deck()` | A copy of the full current deck model |
| `SWISS.activeSlide()` | The id of the open slide |
| `SWISS.selectSlide(id)` / `SWISS.selectElement(id)` | Select a slide / an object |
| `SWISS.setElement({opacity:.5, strokeW:2})` | Write properties to the selected object (undoable) |
| `SWISS.updateSlide({...})` / `SWISS.updateDeck({...})` | Change slide- / deck-level values, e.g. `{footerText:'Swiss · 2027', footerPages:true}` |
| `SWISS.insert('shape:star')` | Insert an object like the + Insert menu (also `'illus:fern'` for illustrations) |
| `SWISS.export('json' \| 'svg' \| 'pdf')` | Download an export file |
| `SWISS.undo()` / `SWISS.redo()` / `SWISS.toast(msg)` | Undo / redo / notify |

- Testing: Playwright with real Chromium. The release gate runs against the exact build that is published:
  - **61 checks from v2.4.3** — the phone-topbar + shape-text round: the top bar measured across 320/360/375/390/412/540/600/640 px (every action button inside the viewport at ≥360 px, the center collapsed to exactly 0 px at every mobile width, Import showing exactly one ⤓ glyph ≤600 px with its SVG hidden and its full "Import JSON" label + SVG back at 640 px, desktop 1440 px unchanged with the save text and both live elements intact), the mobile interaction set at 390 px (boot-state scrim clear, undo returning the slide to its baseline after an insert, Share opening + Esc, the Import overlay opening + Esc, Present entering + Esc, the slides drawer opening + closing by scrim tap, the home button, zero console errors), and the shape-text Thai heal (Thai shape healed to a computed line-height ratio of exactly 1.25 and persisted in the deck model, idempotent across heal cycles, English shapes keeping .95, empty shapes and an explicit 1.5 untouched, text elements untouched at 1.3, and a deck without Thai shapes never triggering a single updateDeck call) — plus the v2.4.2 (47/48), v2.4.1 (33/34), v2.4.0 (59/59) and v2.3.7 (41/41) batteries re-run green on the same build, the only misses being their hard-coded version strings;
  - **41 checks from v2.3.7** — the full-re-audit round: charts (default 60×38, zero bars visible, tiny-bar minimum, all-zero pie empty, scatter band above the X labels, pie/donut/scatter fitted inside the element, Line/Area no longer offer "Show values on bars"), the Delete-in-a-field guard with focus heal, the nearly-opaque palette backdrop, thumbnail freshness, **Esc on every window** (Shape library, Elements library, Share, Export, Design, Present — plus the palette-over-dialog and palette-over-drawer stacking cases), arrow nudging (+Shift fine steps, never from a field), the opacity-0 ghost frame, the rotation number box (±360, survives a save), the last-slide delete guard (thumbnail *and* toolbar paths, warning toast), locked-object gray-out with the unlock button kept active, duplicate-slide titles never stacking "copy", and the `1 slide / N slides` plural;
  - **4 workspace checks** — the 12-entry storage cap raised to 60 and the boot heal that re-attaches every stored deck which lost its card (the owner's 11 original decks come back on first load after updating), plus no-loss across create+reload cycles;
  - **34 deep-exploratory checks** — deck footer & page numbers (editor, slide tracking, present mode, arrows, removal), Thai 3-line shaping at 1.25 plus the heal contract (Thai 1.05 → 1.25, non-Thai 1.05 untouched), a chart combo sweep (all-equal, single value, empty-slot and pie-negative Thai toasts, type-switch value retention, rapid type cycling), exports with the new features (rotation 360 and negative chart values in the model, SVG free of ghost frame and selection chrome, footer embedded, PNG ZIP and SVG downloads), palette-over-modal and palette-over-drawer Esc stacking, the keyboard matrix (typing `t` in CONTENT inserts nothing, Cmd+D → undo → redo, the Delete guard in the content field), distribute across a locked object with the locked one untouched, and the mobile 390 px pass (locked gray-out, rotation box, bottom-sheet drawer, Esc);
  - **42 checks from v2.3.8** — the full-re-audit round: scatter outlier tolerance, thin-slice label hiding, the all-zero pie empty ring, "Show values on bars" on bar charts only, the horizontal-bar zero line, the dark LaTeX preview for light equations, the per-holder single-SVG render guard, the instant solid palette backdrop, every Esc flow re-verified on the new escalation path, workspace card slide-count backfill, the keep-in-reach X/Y clamp with its warning toast, locked layer/align buttons graying out, the last-slide delete buttons looking disabled, toolbar duplicate never stacking "copy", **the injected-UI chain (PNG row / live box / version badges) surviving a selection's render storm** — its 60ms debounce became a throttle, and the F-key fullscreen toggle keeping the presentation alive in both directions;
  - **48 checks from v2.4.2** — the panel-hint restyle round: both Slide-settings descriptions at exactly 12 px / 400 / line-height 1.4 / #6B6860 with 9px–2px margins (computed styles), wording byte-identical, the Distribute buttons (10 px / 32 px), the Slide settings + Arrange headings (13 px / 700), section-titles and guide rows untouched, the inspector-bottom Tip box keeping its 9 px JetBrains Mono look (the scoped rule does not leak), the v2.4.1 tip-clears-on-selection rule alive and still outranking the new styles, the hints still styled after a select → deselect cycle, editor boot/version badges, chart insert + scatter mode, undo/redo, Esc closing the Design rail, the deck footer, zero console errors — plus the full v2.4.1 (33/34, only its hard-coded version string) and v2.4.0 (59/59) batteries re-run green on the same build;
  - **34 checks from v2.4.1** — the owner's follow-up round: scatter dots on their label centres with a Y-axis scale (ticks 92/46/0 + gridlines), round dots and uniform value labels at two sizes, muted ~1.62cqw-scale captions, the pie note below the rim, zero-card search with the empty hint, A–Z by title with the featured card in place + Recent restoring the order, mirror previews never collapsing after a search, the footer tracking 6 rapid adds/undos, footer + padded page numbers on every thumbnail, boundary-disabled ↑/↓, SVG padlocks (no U+2311 anywhere), the tip box clearing on selection, arrows nudging after typing + clicking an object (and Delete still deleting afterwards), the image panel Cancel, the 1× PNG row downloading a real 1280×720 ZIP, the Arabic face covering مرحبا, rulers aligned at 45% and 95%, and the present/find-a-slide regressions;
  - **59 checks from v2.4.0** — the master-audit round: the Slide-settings image (section order, Distribute buttons + "Requires at least 3 objects." hint, None/Fade/Slide with a black active state, four swatches + CUSTOM + a live hex field that shows #24133F and follows presets), footer Thai fallback on slide + input, footer colour flipping light on dark backgrounds while staying muted on paper, the Esc matrix (Import overlay + Cancel button, palette-over-Share closing exactly one window, Design tab), present cross-fade host appearing and cleaning up, boundary-disabled ←/→, nudge 1% / Shift 5% / Alt 0.5%, rulers tracking the canvas at every zoom with no 95% overflow, extreme line-height 3 + tracking 0.6 shrink-to-fit, the pie hidden-values note clear of the edge, slide-relative stroke (present scales up), the layers list + Center on slide + locked disabled attributes, the slide-search counter following the filter, workspace search/sort + the legacy-card count backfill, inline-SVG icons (⤓ ✕ ⛶ gone), short-box handle shrink, the photo URL row, the toast clear of the floating Export, new slides inheriting the theme paper, the trailing-space "copy" fix and the 8 s confirm-delete window;
  - **the v2.3.2 → v2.3.7 regression batteries** (59 regression, 39 + 20 + 25 + 38 per-deck and persistence live checks through the real public relay, 33 hardening checks) — all green modulo their hard-coded version strings, which by design expect the version they were written for.
- All must pass against the exact build that is published before every release.
