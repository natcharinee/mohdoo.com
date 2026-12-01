# Tarot Decks (3 selectable art decks) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let customers pick one of three illustrated tarot decks (ธีมหมอดู · เรโทร · ทาโรต์ดั้งเดิม) on `tarot.html`, with card faces from image files and backs drawn in CSS.

**Architecture:** A small classic-script module `tarot-decks.js` owns deck data (registry, card ids, availability, the customer's choice) and is unit-tested in Node via `vm`. A generated `assets/decks/manifest.js` lists which card images exist per deck; `tools/import-deck.mjs` resizes owner-supplied art (or approved 1909 scans) into `assets/decks/<deck>/` and rewrites the manifest. `tarot.js` renders faces/backs from the chosen deck and falls back to today's emoji faces when no deck is available.

**Tech Stack:** Plain HTML/CSS/JS (no bundler, classic scripts with globals), Node 20 `node:test`, macOS `sips` for image resizing (import step only, run on the owner's Mac), `i18n/dict.json` + `python3 i18n/build.py`.

**Spec:** `docs/superpowers/specs/2026-12-01-tarot-decks-design.md`

## Global Constraints

- Deck ids: `theme` (name "ธีมหมอดู"), `retro` ("เรโทร"), `classic` ("ทาโรต์ดั้งเดิม"). Default deck: `theme`.
- Never write "Rider-Waite" or "Rider" anywhere user-visible or in file names.
- Card image files: `assets/decks/<deck>/<cardId>.jpg`, width 480px, JPEG quality 80 (via `sips`). Source art: `art/decks/<deck>/<cardId>.(png|jpg|jpeg|webp)` — `art/` is git-ignored.
- Card ids: `major-00` … `major-21`; minors `<suit>-01` … `<suit>-10` (ace = `01`) and `<suit>-page|knight|queen|king`, suits `wands|cups|swords|pentacles`.
- A deck is selectable in mode `major` when all 22 `major-*` images exist; in mode `full` when all 78 exist.
- Card backs: CSS/SVG per deck, must look identical when rotated 180°; never the 1909 back.
- Images never added to a service-worker precache (`sw.js` has none today — keep it that way).
- No inline scripts or `on*=` attributes (CSP, `tests/static.test.mjs`). After any JS/CSS change run `npm run build:assets`; after CSS change also `npm run build:light`.
- New Thai UI strings go in `i18n/dict.json` (EN, 中文) then `python3 i18n/build.py`.
- localStorage key for the chosen deck: `mohdooDeck`.
- Classic deck: only scans of the 1909/1910 printing, original colours (brightness/contrast only), sources recorded in `assets/decks/classic/SOURCES.md`, owner approves the source list before download.
- ChatGPT decks: images contain no text; the web draws number + name (`card.th`, translatable) on `theme` and `retro`; `classic` shows the scan as-is with no overlay.

## Review Focus

1. **Saved deck no longer selectable** (localStorage says `retro`, but retro has only majors and the customer picked 78-card mode) → silently use the default/first available deck, never a broken card. → Task 1 test `chooseDeck falls back when saved deck unavailable in mode`.
2. **localStorage throws** (Safari private mode / blocked storage) → page still works with the default deck. → Task 1 test `chooseDeck tolerates throwing storage`.
3. **A card image fails to load** (missing file, offline) → that card shows the emoji face, not a broken-image icon. → Task 3 browser check step + `onerror` fallback implemented via `addEventListener('error', …)` (no inline handler).
4. **Arriving by `?spread=love` link** skips step 1 → the draw-step picker is visible and the chosen deck is used for the shuffle. → Task 4 browser check step.
5. **No deck available at all** (fresh clone, manifest empty) → picker hidden, cards look exactly like today. → Task 1 test `availableDecks returns [] for empty manifest` + Task 3 browser check with empty manifest.

---

### Task 1: Deck module (`tarot-decks.js`) + empty manifest

**Files:**
- Create: `tarot-decks.js`, `assets/decks/manifest.js`
- Test: `tests/tarot-decks.test.mjs`

**Interfaces:**
- Consumes: globals from `tarot-data.js`: `MAJOR_ARCANA`, `MINOR_ARCANA`, `FULL_DECK`, `RANKS`; each card has `num`, `en`, `th`, `sym`, `suit` (`'Major'|'Wands'|'Cups'|'Swords'|'Pentacles'`).
- Produces (globals):
  - `DECK_MANIFEST` (in `assets/decks/manifest.js`): `{ [deckId]: { ratio: number, cards: string[] } }`, initially `{}`.
  - `TAROT_DECKS: Array<{ id: 'theme'|'retro'|'classic', name: string, label: boolean }>` in display order theme, retro, classic; `label` = web draws number/name overlay (true for theme, retro; false for classic).
  - `cardId(card) -> string`
  - `deckReady(deckId: string, mode: 'major'|'full', manifest = DECK_MANIFEST) -> boolean`
  - `availableDecks(mode, manifest = DECK_MANIFEST) -> deck[]`
  - `chooseDeck(mode, storage = safeStorage(), manifest = DECK_MANIFEST) -> deck | null` — saved choice if ready, else `theme` if ready, else first ready, else `null`.
  - `saveDeck(deckId, storage = safeStorage()) -> void` (swallows storage errors)
  - `cardImageUrl(deckId, card) -> string` → `/assets/decks/${deckId}/${cardId(card)}.jpg`
  - `deckRatio(deckId, manifest = DECK_MANIFEST) -> number` (manifest ratio, default `1.5`)

- [ ] **Step 1: Write the failing tests** in `tests/tarot-decks.test.mjs`. Load `tarot-data.js`, `assets/decks/manifest.js`, `tarot-decks.js` into one `vm.createContext({ console })` with `vm.runInContext` (classic scripts; `const` globals are reachable by evaluating the name in the context). Tests:
  - `cardId covers all 78 cards uniquely`: ids of `FULL_DECK` are 78 unique strings; `cardId(MAJOR_ARCANA[0]) === 'major-00'`, `cardId(MAJOR_ARCANA[21]) === 'major-21'`; Ace of Cups → `'cups-01'`, Ten of Swords → `'swords-10'`, Queen of Wands → `'wands-queen'`, Page of Pentacles → `'pentacles-page'`.
  - `availableDecks returns [] for empty manifest`: `availableDecks('major', {})` → `[]`; `chooseDeck('full', memStore(), {})` → `null`.
  - `deckReady needs 22 majors for major mode and 78 for full`: manifest with only the 22 major ids → ready in `major`, not in `full`; with all 78 → ready in both; with 21 majors → ready in neither.
  - `chooseDeck prefers saved, then theme, then first ready`: saved `classic` + classic ready → classic; nothing saved, theme+classic ready → theme; nothing saved, only classic ready → classic.
  - `chooseDeck falls back when saved deck unavailable in mode`: saved `retro`, retro has only majors, mode `full`, theme has 78 → theme.
  - `chooseDeck tolerates throwing storage`: storage whose `getItem`/`setItem` throw → `chooseDeck` returns theme (ready) and `saveDeck('retro', badStore)` does not throw.
  - `cardImageUrl` for The Sun in classic → `'/assets/decks/classic/major-19.jpg'`; `deckRatio('classic', { classic: { ratio: 1.72, cards: [] } })` → `1.72`; unknown deck → `1.5`.

- [ ] **Step 2: Run** `node --test tests/tarot-decks.test.mjs` — Expected: FAIL (`tarot-decks.js` missing).

- [ ] **Step 3: Implement** `assets/decks/manifest.js` as `const DECK_MANIFEST = {};` with a header comment "generated by tools/import-deck.mjs — do not edit by hand", and `tarot-decks.js` with the interfaces above. `cardId`: majors by index in `MAJOR_ARCANA` padded to 2; minors via `RANKS` index from `card.num` (index 0–9 → `01`–`10`, else `RANKS[i].en.toLowerCase()`), suit `card.suit.toLowerCase()`. `safeStorage()` returns `localStorage` or an in-memory stub if access throws.

- [ ] **Step 4: Run** `node --test tests/tarot-decks.test.mjs` — Expected: PASS (7 tests).

- [ ] **Step 5: Commit** `git add tarot-decks.js assets/decks/manifest.js tests/tarot-decks.test.mjs && git commit -m "ไพ่ทาโรต์: โมดูลสำรับ (id ไพ่ · สำรับพร้อมใช้ · จำสำรับที่เลือก)"`

### Task 2: Import script (`tools/import-deck.mjs`)

**Files:**
- Create: `tools/import-deck.mjs`
- Modify: `.gitignore` (add `art/`), `package.json` (script `"import:deck": "node tools/import-deck.mjs"`)
- Test: `tests/import-deck.test.mjs`

**Interfaces:**
- Consumes: `cardId` logic must match Task 1 exactly — import `FULL_DECK` ids by loading `tarot-data.js` + `tarot-decks.js` through `vm` (same as the Task 1 test helper; put the loader in `tools/tarot-vm.mjs` exporting `loadTarot(): { FULL_DECK, cardId, TAROT_DECKS }` and use it in both tests).
- Produces:
  - CLI: `node tools/import-deck.mjs <deckId> [--src <dir>] [--out <dir>] [--manifest <file>]` defaults `art/decks/<deckId>`, `assets/decks/<deckId>`, `assets/decks/manifest.js`.
  - `export async function importDeck({ deckId, src, out, manifest, resize }) -> { imported: string[], missing: string[], majorsReady: boolean, fullReady: boolean, ratio: number }`; `resize(inFile, outFile)` defaults to `sips --resampleWidth 480 -s format jpeg -s formatOptions 80`.
  - Rewrites the manifest file entry for `deckId` with `cards` = ids present in `out` and `ratio` = median height/width of imported images (read with `sips -g pixelHeight -g pixelWidth`), keeping other decks' entries.
  - Prints a Thai summary: imported count, `ชุดใหญ่ครบ/ยังไม่ครบ`, `ครบ 78/ขาด N`, and the missing ids.
  - Unknown `deckId` (not in `TAROT_DECKS`) → exit code 1 with message; source file names that are not a card id are listed as "ข้ามไฟล์" and ignored.

- [ ] **Step 1: Write failing tests** in `tests/import-deck.test.mjs` using temp dirs and a fake `resize` that copies the file and a fake ratio reader (inject `readSize` option returning `{ w: 2, h: 3 }`) so the test runs on Linux CI without `sips`:
  - `imports only valid card ids and reports missing`: src has `major-00.png`, `major-01.jpg`, `notes.txt` → `imported` = 2 ids, `missing.length === 76`, `majorsReady === false`, `notes.txt` ignored.
  - `writes manifest keeping other decks`: manifest starts `{ theme: { ratio: 1.5, cards: ['major-00'] } }`; import `classic` → file still has theme entry, classic has the 2 cards and `ratio === 1.5`.
  - `majorsReady when all 22 majors present`: src with the 22 major ids → `majorsReady === true`, `fullReady === false`.
  - `rejects unknown deck id`: `importDeck({ deckId: 'cats', … })` rejects.

- [ ] **Step 2: Run** `node --test tests/import-deck.test.mjs` — Expected: FAIL (module missing).

- [ ] **Step 3: Implement** `tools/tarot-vm.mjs`, refactor Task 1's test to use it, implement `tools/import-deck.mjs` (manifest written as `const DECK_MANIFEST = ${JSON.stringify(obj, null, 2)};\n` with the header comment), add `art/` to `.gitignore`, add the npm script.

- [ ] **Step 4: Run** `node --test tests/import-deck.test.mjs tests/tarot-decks.test.mjs` — Expected: PASS.

- [ ] **Step 5: Real-tool smoke check (macOS only):** create `art/decks/classic/major-00.png` from `assets/icon-512.png` with `sips`, run `npm run import:deck -- classic --out <tmp> --manifest <tmp>/m.js`, confirm a 480px-wide JPEG and a manifest entry; delete the temp files and the test art.

- [ ] **Step 6: Commit** `git add tools/import-deck.mjs tools/tarot-vm.mjs tests/import-deck.test.mjs tests/tarot-decks.test.mjs .gitignore package.json && git commit -m "ไพ่ทาโรต์: สคริปต์นำเข้าภาพสำรับ (ย่อ JPEG 480px · ตรวจครบ 22/78 · เขียน manifest)"`

### Task 3: Render faces and backs from the chosen deck

**Files:**
- Modify: `tarot.js` (`cardEl` at lines 5–16, shuffle handler lines 78–93, reveal/postMessage lines 177–200), `tarot.css` (`.tcard` lines 49–62, `.slot-box` aspect ratio), `tarot.html` (load `assets/decks/manifest.js` then `tarot-decks.js` after `tarot-data.js`)
- Test: `tests/tarot-decks.test.mjs` (static assertions added)

**Interfaces:**
- Consumes: Task 1 globals.
- Produces: `state.deck` (deck object or `null`) — initialised with `chooseDeck(mode)` on page load and on `startDraw`, changed only by the picker (Task 4), and locked once the shuffle starts; `applyDeck(deck)` in `tarot.js` sets `document.body.dataset.deck = deck?.id ?? ''` and CSS var `--ratio` on `.tarot` from `deckRatio`; history entry gains `deck: state.deck?.id ?? null`.

- [ ] **Step 1: Add failing static tests** to `tests/tarot-decks.test.mjs`: `tarot.html loads manifest and deck module before tarot.js` (script order `tarot-data.js` < `assets/decks/manifest.js` < `tarot-decks.js` < `tarot.js`); `tarot.js records deck in history` (source contains `deck: state.deck`); `no inline image error handler` (tarot.js has no `onerror=`).

- [ ] **Step 2: Run** `node --test tests/tarot-decks.test.mjs` — Expected: the 3 new tests FAIL.

- [ ] **Step 3: Implement.**
  - `cardEl`: when `state.deck` is set and a card is given → front contains `<img class="art" src=cardImageUrl(...) alt="${card.en}" loading="lazy" decoding="async">`, plus for `deck.label` decks `<span class="num">${card.num}</span>` and `<span class="name">${card.th}</span>` overlaid; attach `img.addEventListener('error', …)` that swaps the front back to today's emoji markup. With no deck → exactly today's markup.
  - Backs: `.face.back` gets class `back-${deck.id}`; draw three backs in `tarot.css` (CSS gradients/inline SVG data URIs), each 180°-symmetric: `theme` gold line mandala on `#0b0620`; `retro` cream border with mustard/teal sun-and-star motif; `classic` ivory border with deep-blue lattice. Keep today's back when no deck.
  - Ratio: `.tcard { height: calc(var(--w) * var(--ratio, 1.62)); }` and `.slot-box { aspect-ratio: 1 / var(--ratio, 1.62); }`; `.face.front img.art { width:100%; height:100%; object-fit: cover; }` (classic: `object-fit: contain` on ivory so printed titles are never cropped).
  - Light mode: confirm new selectors are skipped by `tools/gen-light.mjs` (they start with `.face`/`.tcard`); add to its `ART` regex if not.
  - History: add `deck` to the posted entry.

- [ ] **Step 4: Run** `npm run build:light && npm run build:assets && npm test` — Expected: all PASS.

- [ ] **Step 5: Browser check** (`preview_start mohdoo-dev`, `/tarot.html`): with empty manifest the page is pixel-identical to before (Review Focus 5). Then temporarily import 22 placeholder majors into `classic` (Task 2 smoke method, into the real `assets/decks/classic/`), choose 22-card mode, draw 3 cards: faces show images, reversed card is rotated, backs show the classic back. Rename one image to force a 404 → that card shows the emoji face (Review Focus 3). Remove placeholders and reset the manifest to `{}` afterwards.

- [ ] **Step 6: Commit** `git add tarot.js tarot.css tarot.html theme-light.css *.html tests/tarot-decks.test.mjs tools/gen-light.mjs && git commit -m "ไพ่ทาโรต์: วาดหน้าไพ่/หลังไพ่ตามสำรับ · ภาพเสียกลับเป็นแบบเดิม · บันทึกสำรับในประวัติ"`

### Task 4: Deck picker (step 1 + draw step)

**Files:**
- Modify: `tarot.html` (picker markup after `.deck-choice`, mini picker above `#shuffleBtn`), `tarot.js`, `tarot.css`, `i18n/dict.json` (+ `python3 i18n/build.py`)
- Test: `tests/tarot-decks.test.mjs`, `tests/i18n.test.mjs` (add `tarot-decks.js` to the file list)

**Interfaces:**
- Consumes: `availableDecks`, `chooseDeck`, `saveDeck`, `TAROT_DECKS`, `applyDeck`.
- Produces: `renderPicker()` in `tarot.js` — renders both pickers as `role="radiogroup"` of buttons (`aria-pressed`) showing a mini back + deck name; hidden when `availableDecks(mode)` is empty, shown when ≥1 deck is ready (so the customer sees which deck is used); re-runs when the 78/22 radio changes (re-choosing via `chooseDeck` if the current deck is not ready in the new mode); clicking sets `state.deck`, calls `saveDeck` + `applyDeck`; buttons disabled once the shuffle starts.

- [ ] **Step 1: Failing tests:** `tarot.html has both deck pickers` (`#deckPicker` in `#stepSpread`, `#deckPickerDraw` in `#stepDraw`); `deck names are translatable` (dict.json has "ธีมหมอดู", "เรโทร", "ทาโรต์ดั้งเดิม", "เลือกสำรับไพ่" with EN and 中文).

- [ ] **Step 2: Run** `node --test tests/tarot-decks.test.mjs tests/i18n.test.mjs` — Expected: FAIL.

- [ ] **Step 3: Implement** markup, `renderPicker`, styles (mobile-first, buttons ≥44px tall, focus-visible ring), dict entries: "เลือกสำรับไพ่" → "Choose a deck" / "选择牌组"; "ธีมหมอดู" → "Mohdoo Theme" / "Mohdoo 主题"; "เรโทร" → "Retro" / "复古"; "ทาโรต์ดั้งเดิม" → "Classic Tarot" / "经典塔罗". Run `python3 i18n/build.py`.

- [ ] **Step 4: Run** `npm run build:light && npm run build:assets && npm run lint && npm test` — Expected: PASS.

- [ ] **Step 5: Browser check:** with placeholder majors in two decks and all 78 in one: 22-card mode shows all ready decks; switching to 78-card mode shows only the full deck and moves the selection to it (Review Focus 1); reload keeps the choice; `/tarot.html?spread=love` shows the draw-step picker and the shuffle uses it (Review Focus 4); English page shows translated names. Clean up placeholders, manifest `{}`.

- [ ] **Step 6: Commit** `git add tarot.html tarot.js tarot.css theme-light.css *.html i18n tests && git commit -m "ไพ่ทาโรต์: ตัวเลือกสำรับ (ขั้นเลือกรูปแบบ + ขั้นสับไพ่) · จำสำรับที่เลือก"`

### Task 5: Classic deck — source list, owner approval, import  *(owner gate)*

**Files:**
- Create: `assets/decks/classic/SOURCES.md`, `assets/decks/classic/*.jpg` (78), updated `assets/decks/manifest.js`

- [ ] **Step 1:** Find scans of the 1909/1910 printing (Wikimedia Commons category for the 1909 deck). Write `SOURCES.md`: one row per card id → file page URL, stated licence/PD reason, printing year. Flag any card without a clearly 1909/1910 PD scan.
- [ ] **Step 2: STOP — owner approval.** Show the owner the list (count, flagged rows) and ask to approve downloading the 78 files (state total size). Do not download before an explicit yes.
- [ ] **Step 3:** Download into `art/decks/classic/` named by card id; apply only uniform brightness/contrast if needed.
- [ ] **Step 4:** `npm run import:deck -- classic` — Expected: `ครบ 78`, ratio ≈ scan ratio.
- [ ] **Step 5: Browser check** (dark/light, mobile): 3-card and 78-card readings, printed titles fully visible, reversed cards rotate.
- [ ] **Step 6: Commit** `assets/decks/classic` + manifest: `"ไพ่ทาโรต์: สำรับดั้งเดิม (สแกนปี 1909 หมดลิขสิทธิ์ · แหล่งที่มาใน SOURCES.md)"`.

### Task 6: Prompt packs for theme and retro  *(owner gate)*

**Files:**
- Create: `docs/tarot-prompts/theme.md`, `docs/tarot-prompts/retro.md`, `docs/tarot-prompts/README.md`

- [ ] **Step 1:** `README.md` (Thai): how to use ChatGPT — paste style block + one card scene per message, portrait 2:3, attach the approved style-reference image from the second card on, save as `art/decks/<deck>/<cardId>.png`, run `npm run import:deck -- <deck>`; usage rights note (OpenAI terms; no copying reference decks).
- [ ] **Step 2:** Each pack = one style block + 78 numbered entries `cardId · English name · Thai name · scene (English)`. Style blocks: `theme` — "single-weight gold line art (#f5c96b) on flat deep purple (#0b0620), celestial motifs (moons, stars, orbits), flowing hair figures, no text, no border, full-bleed, portrait 2:3"; `retro` — "flat retro illustration, muted mustard/teal/coral red/cream/charcoal palette, subtle paper grain, objects and symbols over full figures, no text, no border, full-bleed, portrait 2:3". Scenes express the meaning in `tarot-data.js` (`key`/`up`) with original compositions; never name a published deck, artist, or "Rider-Waite".
- [ ] **Step 3: STOP — owner samples.** Owner generates The Fool, The Lovers, The Sun, Three of Cups for each deck; adjust the style block until the owner approves the direction.
- [ ] **Step 4: Commit** the prompt docs: `"ไพ่ทาโรต์: ชุดคำสั่งสร้างภาพสำรับธีมหมอดูและเรโทร (78 ใบต่อสำรับ)"`.

### Task 7: Import theme / retro as the owner delivers art  *(repeat per batch)*

- [ ] **Step 1:** Owner places images in `art/decks/<deck>/`; run `npm run import:deck -- <deck>`.
- [ ] **Step 2:** Check style consistency and that no image contains text; list rejects back to the owner.
- [ ] **Step 3: Browser check** as in Task 5 Step 5; the deck appears in 22-card mode once majors are complete, in 78-card mode once full.
- [ ] **Step 4: Commit** images + manifest: `"ไพ่ทาโรต์: นำเข้าภาพสำรับ <deck> (<n>/78)"`.
