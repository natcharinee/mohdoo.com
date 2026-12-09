// ===== สำรับไพ่ทาโรต์ (ภาพหน้าไพ่ 3 แบบให้ลูกค้าเลือก) =====
// ข้อมูลอย่างเดียว ไม่แตะหน้าเว็บ: ทะเบียนสำรับ · id ไพ่ (= ชื่อไฟล์ภาพ) · สำรับไหนพร้อมใช้ · จำสำรับที่เลือก
// ต้องโหลดหลัง tarot-data.js และ assets/decks/manifest.js · ทดสอบใน tests/tarot-decks.test.mjs
// เอกสารออกแบบ: docs/superpowers/specs/2026-12-01-tarot-decks-design.md

// 6 สำรับจากภาพที่เจ้าของสร้าง (art/mordoo-tarot-all-6-decks/) · ทุกสำรับมีเลขและชื่อไพ่พิมพ์ในภาพแล้ว จึง label = false (เว็บไม่วาดทับ)
// ลำดับ = ลำดับในตัวเลือก · อเมทิสต์ (ม่วงทองตรงธีมเว็บ) เป็นค่าเริ่มต้น
const TAROT_DECKS = [
  { id: 'classic', name: 'ทาโรต์คลาสสิก', desc: 'ภาพดั้งเดิม อ่านตามตำราได้ชัด', label: false },
  { id: 'amethyst', name: 'อเมทิสต์ อาร์คานา', desc: 'ม่วงทองลึกลับ ขลังแบบแม่หมอ', label: false },
  { id: 'doodles', name: 'ดูเดิลสดใส', desc: 'ลายเส้นสดใส อ่านง่าย สบายตา', label: false },
  { id: 'picnic', name: 'ปิกนิกใต้แสงจันทร์', desc: 'อบอุ่น ละมุน เหมือนนั่งคุยกับเพื่อน', label: false },
  { id: 'love', name: 'ทาโรต์ความรัก', desc: 'โทนชมพูหวาน เหมาะกับเรื่องหัวใจ', label: false },
  { id: 'whiskers', name: 'แมวจันทรา', desc: 'เหล่าแมวใต้แสงจันทร์ น่ารักและลึกลับ', label: false },
];
const DECK_KEY = 'mohdooDeck';
const DEFAULT_DECK = 'amethyst';

// id ไพ่: major-00…major-21 · <ชุด>-01…10 (เอซ = 01) · <ชุด>-page|knight|queen|king
function cardId(card) {
  if (card.suit === 'Major') return `major-${String(MAJOR_ARCANA.indexOf(card)).padStart(2, '0')}`;
  const i = RANKS.findIndex((r) => r.num === card.num);
  return `${card.suit.toLowerCase()}-${i < 10 ? String(i + 1).padStart(2, '0') : RANKS[i].en.toLowerCase()}`;
}

const MAJOR_IDS = MAJOR_ARCANA.map(cardId);
const FULL_IDS = FULL_DECK.map(cardId);

// สำรับพร้อมใช้: โหมด major ต้องมีไพ่ชุดใหญ่ครบ 22 ใบ · โหมด full ต้องครบ 78 ใบ
function deckReady(deckId, mode, manifest = DECK_MANIFEST) {
  const have = new Set((manifest[deckId] && manifest[deckId].cards) || []);
  return (mode === 'major' ? MAJOR_IDS : FULL_IDS).every((id) => have.has(id));
}

function availableDecks(mode, manifest = DECK_MANIFEST) {
  return TAROT_DECKS.filter((d) => deckReady(d.id, mode, manifest));
}

// localStorage อาจใช้ไม่ได้ (โหมดส่วนตัว / ถูกบล็อก) → ใช้ที่เก็บชั่วคราวในหน่วยความจำแทน
function safeStorage() {
  try { const s = window.localStorage; s.getItem(DECK_KEY); return s; } catch (_) {
    const m = {};
    return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } };
  }
}

// สำรับที่ใช้: ที่ลูกค้าเคยเลือก (ถ้าพร้อมในโหมดนี้) → อเมทิสต์ (ค่าเริ่มต้น) → สำรับแรกที่พร้อม → null (ใช้หน้าไพ่แบบเดิม)
function chooseDeck(mode, storage = safeStorage(), manifest = DECK_MANIFEST) {
  const ready = availableDecks(mode, manifest);
  let saved = null;
  try { saved = storage.getItem(DECK_KEY); } catch (_) { /* ใช้ค่าเริ่มต้น */ }
  return ready.find((d) => d.id === saved) || ready.find((d) => d.id === DEFAULT_DECK) || ready[0] || null;
}

function saveDeck(deckId, storage = safeStorage()) {
  try { storage.setItem(DECK_KEY, deckId); } catch (_) { /* จำไม่ได้ก็ไม่เป็นไร */ }
}

// ?v= = รุ่นของภาพทั้งสำรับ (import-deck.mjs คำนวณจากเนื้อไฟล์) · เปลี่ยนภาพแล้วเบราว์เซอร์ไม่ใช้ภาพเก่าที่แคชไว้ 7 วัน
const cardImageUrl = (deckId, card, manifest = DECK_MANIFEST) => {
  const v = manifest[deckId] && manifest[deckId].v;
  return `/assets/decks/${deckId}/${cardId(card)}.jpg${v ? `?v=${v}` : ''}`;
};
// ปุ่มลูกศรในตัวเลือกสำรับ (radiogroup): ขวา/ล่าง = ถัดไป · ซ้าย/บน = ก่อนหน้า (วนรอบ) · Home/End = แรก/สุดท้าย · ปุ่มอื่น = null
function nextDeckId(ids, current, key) {
  const i = Math.max(0, ids.indexOf(current));
  const n = ids.length;
  if (key === 'ArrowRight' || key === 'ArrowDown') return ids[(i + 1) % n];
  if (key === 'ArrowLeft' || key === 'ArrowUp') return ids[(i - 1 + n) % n];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids[n - 1];
  return null;
}
const deckRatio = (deckId, manifest = DECK_MANIFEST) => (manifest[deckId] && manifest[deckId].ratio) || 1.5;
