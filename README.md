# Swiss Slide Studio

A 16:9 presentation editor that runs entirely in the browser from a single file — no server, no sign-up, your data stays on your device.

**👉 https://swiss97501-max.github.io/swissslide/**

## Highlights

- **16:9 slide editor**: place, move, resize and rotate objects on the canvas with full undo/redo, one-click **Align**, **magnetic snapping** that pulls objects onto shared rows/columns (with dashed alignment guides and a dashed connector between the two aligned objects), and **Distribute** for even spacing across the slide.
- **Rich object types**: text, shapes, numbers/metrics, charts (bar/donut/line…), images, LaTeX equations, and an element library with **92 Swiss graphics + 84 hand-drawn illustrations** — every one verified to load. Decks saved by older versions that carry malformed illustration SVGs are **repaired automatically** (on open, on import and on every live apply). In v2.3.2 seven illustrations — **download, snail, elephant, bluebell, fish, scissors, clock** — were **redrawn** (the old art had stray marks and broken joins), and older decks are **upgraded to the new art through the same heal**, so decks that were already sent fix themselves on every participant.
- **48 font families**: from Display Narrow to Blackletter, plus 9 embedded display faces (Alfa Slab One, Bebas Neue, Bungee, Caveat, Orbitron, Permanent Marker, Quicksand, Special Elite, Righteous). The font picker **previews every family in its own typeface** — each row is set in the font it selects. No search box, no typing: scroll the list and click. Scrolling inside the list never closes the panel, and it never pops the mobile keyboard.
- **Per-object appearance**: Opacity, Stroke and Drop Shadow — set per object, saved in the deck file.
- **Themes & layouts**: deck-wide color/font themes, 54 layout cards, cover/TOC/closing pages.
- **Present mode**: full-screen with keyboard/click control and selectable slide transitions (None / Fade / Slide).
- **Complete export**: JSON (full deck model), SVG (vector, fonts embedded), PDF (every slide, pixel-crisp), PNG (every slide in a ZIP at 2560×1440).
- **Serverless sharing**: create a link that encodes the deck in the URL, or upload to a GitHub Gist for a read-only viewer.
- **Live Collaboration**: share a link and edit the same deck together in near real time. Pressing **Start live session** flips your workspace to LIVE **instantly** — the URL becomes the live link right away and the LIVE panel opens with it. A status chip in the top bar always shows whether the deck is live (**NOT LIVE** / **LIVE**), and every deck card on the home screen carries a **LIVE / NOT LIVE badge** at its bottom-right corner, so you can see at a glance which deck the running session belongs to. **Live is per deck.** Once a session is running for a deck it stays on until you press **Stop live session**: going **Home**, opening another deck or creating a **＋ New blank deck** never ends it — but the top bar, the tab title and the Share box always describe the deck in front of you. On any other deck you see **NOT LIVE** (with a one-time note that the session for the other deck keeps running), and only the live deck's card on the home screen carries the green **LIVE** badge — decks that share a title are told apart by their id, never by name. Re-entering the live deck restores the **LIVE** pill and the live link and pulls the latest edits at once. Starting a session from another deck ends the previous one (one live deck per browser tab). A session belongs to one deck: edits made to another deck are never published, and a remote deck never replaces the deck you are looking at. The session also survives a reload or a restored tab (it is re-attached without importing a second copy), while a second tab of the same browser never joins twice. Every editor in the session is listed by name in the LIVE panel (green **LIVE** pill → click), with the editor count in the pill. Edits sync in ~0.2–1 s through a public MQTT relay (broker.emqx.io, hivemq.com fallback); if the relay is unreachable the app automatically falls back to GitHub Gist sync every few seconds.
- **Deck import/export**: bring JSON back in for further editing, including compressed `.swiss` files.
- **Thai + Latin fonts fully embedded** — editor and presentation never fetch fonts from the internet. Headline text defaults to line-height 1.25 so Thai stacked vowels and tone marks never collide between lines; decks saved with the old 1.05 default are healed automatically when they carry Thai text (values you set yourself are never touched).

## How to use

1. Open the link above and wait for the single ~3.5 MB file (all fonts included) to load.
2. The home screen is your deck grid: press **＋ New blank deck** to create, **⤓ Import JSON** (same row) to import a deck file or pasted JSON, or open any existing deck — work is auto-saved to localStorage on every change. Each deck card shows a **LIVE / NOT LIVE** badge at its bottom-right corner.
3. Insert objects from the **+ Insert** button, edit properties in the right **Inspector**, switch theme/layout in the **Design** tab.
4. With a text object selected, the **font picker** shows every family previewed in its own typeface — scroll the list and click a row to apply it.
5. When an object is selected, the **Appearance** section sets Opacity / Stroke / Drop Shadow.
6. The **Design** tab has **Distribute** (even spacing for all objects) and the **Transition** picker used in Present mode.
7. **Export** gives JSON / SVG / PDF / PNG (ZIP). **Share** creates a share link, and the **LIVE COLLABORATION** box in the same dialog starts a realtime co-editing session. While a session is live, the **LIVE pill** in the top bar shows transport status and co-editors — click it for the link, the editor list and the stop button. When no session is live, the **NOT LIVE** chip sits in the same spot; click it to jump straight to the live box.

### Keyboard shortcuts

- Editor: `Cmd/Ctrl+K` command palette · `Cmd/Ctrl+Z` / `Shift+Cmd/Ctrl+Z` undo/redo · `Cmd/Ctrl+D` duplicate object · `Delete` delete object · arrow keys nudge (hold `Shift` together for fine steps)
- Present mode: `←`/`→`/`Space` change slide · `F` full screen · `Esc` exit (one press leaves both the presentation and full screen — including in browsers that consume the fullscreen `Esc` themselves, where the presentation now ends when the browser leaves full screen; the slide keys also work when the Inspector was open when you pressed Present; with the palette open over a presentation, `Esc` closes only the palette)

## How it works

- **One file, everything inside**: `index.html` carries HTML + CSS + JavaScript + base64 fonts, ~3.5 MB. Opening it from disk via `file://` works fully (only link sharing needs to be online).
- **All data lives in localStorage**: the current deck at `swissslide-deck`, individual decks at `swissslide-deck-<id>`, the workspace list at `swissslide-workspaces`. Nothing leaves the device unless you explicitly share or export.
- **Data model**: deck = `{id, title, theme, transition, slides[]}`, slide = `{id, title, background, notes, elements[]}`, element = `{id, kind, x, y, w, h, content, opacity, strokeW, strokeC, shadow…}` where x/y/w/h are percentages of the canvas.
- **Rendering**: each object kind has its own style template (position/size/color) and the browser paints it natively; equations use MathJax, loaded lazily.
- **Visual export (PDF/PNG)**: the slide model is cloned into an SVG `foreignObject`, document fonts are awaited, then rasterized onto a 2560×1440 canvas and packed as PDF (written byte-by-byte in-app) or PNG in a ZIP (no transitions during raster for exact colors).
- **Sharing**: the deck is compressed to base64 and embedded in the URL hash for small decks, or uploaded to a Gist for large ones. Recipients open a read-only presentation view.
- **Live Collaboration**: a session = one secret Gist (durable deck snapshot) + an MQTT room `swissslide/live/<gist id>` on a public relay. Every client speaks MQTT 3.1.1 itself in ~150 lines (no library) and publishes the full deck last-write-wins (compared by a content hash that ignores version/updatedAt to avoid echo loops). Starting a session flips the UI to LIVE optimistically before the Gist even exists, then adopts the created link. Connection generations guard the relay handshake so a stop during connect can never resurrect a dead socket. The Gist is the ~10 s durability snapshot and becomes the sole transport automatically when the relay is unreachable.

## Web diagram

```mermaid
flowchart TD
    A["index.html (~3.5 MB)<br/>HTML + CSS + JS + base64 fonts"] --> B[Page load]
    B --> C[Home]
    C -->|Create / Open| D[Editor]
    D --> D1[Sidebar: slide list]
    D --> D2[Canvas: draw / edit objects<br/>magnetic snap + dashed guides]
    D --> D3[Inspector: properties + Appearance<br/>font picker with live previews]
    D --> D4[Design: themes, layouts,<br/>Distribute, Transition]
    D -->|Present| E[Present mode, full screen]
    D -->|Export| F1[JSON]
    D -->|Export| F2[SVG, fonts embedded]
    D -->|Export| F3[PDF / PNG-ZIP<br/>via 2560x1440 canvas]
    D -->|Share| G[Share link URL / Gist<br/>read-only receiver]
    D -->|Start live| H[LIVE COLLABORATION<br/>status chip: NOT LIVE / LIVE<br/>card badges on Home<br/>MQTT relay + Gist fallback]
    H -->|Home| C
    E -->|Esc| D
    C -.all decks.- LS[(localStorage)]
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
- Automated test suite: **215 checks** (see *For developers*; suite measured at v2.3.0 with 98) — all passing, zero console errors, run against the exact build that is published

## Known limitations

- Images loaded from external URLs (http/https) are not drawn into PNG exports (uploaded images and the built-in graphics are data URIs, so they are unaffected)
- Distribute works on all objects in a slide (not a selected group — multi-select is not implemented yet) and needs at least 3 objects
- After a PNG export the object selection is cleared (so the selection frame never bakes into the image)
- Decks that never had a Transition setting default to Fade
- Live Collaboration: magnetic snapping affects move-drags only (never resizes) and skips rotated objects · slide content travels through a public MQTT relay (session links are unguessable, but anyone holding a link can edit) · if two people edit the same spot at once, the last save wins · decks larger than ~700 KB per sync ride the Gist path only
- The home card badge reflects live sessions of this device (any tab), refreshed on a heartbeat that expires ~20 s after the last live tab stops — it is not a remote server check
- Going Home from a live deck keeps the session running on this device; a page reload while Home does not rejoin it (open the deck again, or use the live link) — other editors are unaffected either way

## For developers

- Editing: change `index.html` directly and commit — the app ships as one baked file, no runtime build step
- Extension pattern: append a "patch layer" at the end of the file (`<!--vXXX-->` with its own CSS/JS) instead of touching the minified core
- **Console API `window.SWISS`** (browser console or test scripts):

| Command | Result |
| --- | --- |
| `SWISS.deck()` | A copy of the full current deck model |
| `SWISS.activeSlide()` | The id of the open slide |
| `SWISS.selectSlide(id)` / `SWISS.selectElement(id)` | Select a slide / an object |
| `SWISS.setElement({opacity:.5, strokeW:2})` | Write properties to the selected object (undoable) |
| `SWISS.updateSlide({...})` / `SWISS.updateDeck({...})` | Change slide- / deck-level values, e.g. `{transition:'slide'}` |
| `SWISS.insert('shape:star')` | Insert an object like the + Insert menu (also `'illus:fern'` for illustrations) |
| `SWISS.export('json' \| 'svg' \| 'pdf')` | Download an export file |
| `SWISS.undo()` / `SWISS.redo()` / `SWISS.toast(msg)` | Undo / redo / notify |

- Testing: Playwright with real Chromium. The release gate is 215 automated checks — 59 regression (iPad portrait/landscape viewports, mobile 390 px, import/export, share, persistence, stress, and end-to-end realtime collaboration through the live public relay), 39 feature checks from v2.3.2: all 84 illustrations insert and load, the 48-font picker with previews, the home layout (Start from blank retired, Import JSON in the ＋New blank deck row, desktop + mobile), the redrawn art with legacy-deck healing (import and reopen paths), optimistic Start Live, **Home keeps the session / re-enter resumes LIVE / live link restored**, and the mobile chip — plus 39 checks from v2.3.3: the session survives Home, another deck, **＋ New blank deck**, a reload and a second tab (never joined twice, never a duplicate deck); another deck is never published and never overwritten by remote edits; coming back pulls the missed edits; a link with a trailing character still joins; two browser profiles see each other's names and edits; one `Esc` leaves the presentation; the palette backdrop, the 16:9 layout previews, the SVG chart/fullscreen icons and the side-by-side inspector are verified — plus 20 per-deck live checks (several identically titled blank decks: only the session's card is LIVE, another deck shows NOT LIVE in the top bar, tab title and Share box, its edits never reach the session, Start on it ends the old session, a joiner sees the same) and 25 hardening checks (every deck has a home card, two-step delete, `#v=`→`#e=` refused on view links while genuine edit links and legacy links still import, a 25-update live flood throttled then caught up, text/background contrast follows a background flip, one present counter, palette `Esc`, instant NOT LIVE chip) — plus 33 checks from v2.3.6: an invalid LaTeX equation keeps **exactly one render layer** through latex edits, display-mode flips, resizes and real drags (the stale layer no longer stacks beneath the new one, and inline text math is left untouched); the two-step delete restores its label the instant you confirm — the framework re-uses the button node for the next deck's card and the armed state can never travel there or delete the wrong deck; warning toasts (Distribute needs 3+, throttling, locked, storage full…) show a warning glyph while success keeps the tick, and the glyph resets between toasts even under a render storm; the Headline preset inserts at line-height 1.25, old 1.05 Thai text heals on open, non-Thai 1.05 and user-chosen values stay untouched, the heal is idempotent and stays off read-only view/share/live-audience pages; the inspector's round × no longer covers the Slide settings eyebrow label; and `Esc` is hardened — a browser-only fullscreen exit ends the presentation too (Safari's swallowed key), the present bar's own fullscreen toggle keeps presenting, a keyup-only `Esc` still closes the palette, and the palette closes through its own handler so its state never desyncs. All must pass against the exact build that is published before every release.
