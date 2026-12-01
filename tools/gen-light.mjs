// สร้าง theme-light.css (โหมดสว่าง) จาก CSS โหมดมืดเดิมอัตโนมัติ: แปลงเฉพาะ "สี" ตามบทบาทของ property
//   พื้น (background) มืด → ขาว/ม่วงอ่อน · ตัวอักษรสว่าง → น้ำเงินม่วงเข้ม · ทอง → ทองเข้ม · เงา/ขอบ → ม่วงจาง
// รัน: npm run build:light   ·   ถ้าแก้ CSS เดิม ให้รันใหม่ (tests/theme.test.mjs เช็กว่าไฟล์ตรงกับที่สร้างได้)
// ส่วนที่ปรับมือ (สีที่ต้องดูตามบริบท) อยู่ที่ tools/light-manual.css แล้วต่อท้ายไฟล์ที่สร้าง
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = ['style.css', 'home.css', 'services.css', 'world.css', 'tarot.css', 'siamsi.css', 'legal.css', 'daily.css'];
// งานศิลป์ที่ตั้งใจให้มืด/เรืองแสงทั้งสองโหมด (ไพ่ ลูกแก้ว ประตูอินโทร) → ไม่แปลง
const ART = /\.(rcard|face|ball|ball-glow|ball-eye|stand-top|portal|m2|m3|gate|intro|seer-scene|app-title|hall|table|table-cards|table-svg|tcard3|card-face|w-txt|w-ico|bulb|slip|sl-[\w-]+)(?![\w-])/;
const SCOPE = 'html[data-theme="light"]';

// ---------- สี ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function parseColor(tok) {
  tok = tok.trim().toLowerCase();
  if (tok === 'white') return { r: 255, g: 255, b: 255, a: 1 };
  if (tok === 'black') return { r: 0, g: 0, b: 0, a: 1 };
  let m = tok.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = tok.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  return null;
}
function toHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const l = (mx + mn) / 2; const d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return { h, s, l };
}
function fromHsl(h, s, l, a = 1) {
  const c = (1 - Math.abs(2 * l - 1)) * s; const x = c * (1 - Math.abs(((h / 60) % 2) - 1)); const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return fmt(Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255), a);
}
const fmt = (r, g, b, a) => (a >= 0.995 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`);
const isGold = (h, s) => h >= 30 && h <= 55 && s > 0.45;
const isPurple = (h) => h >= 225 && h <= 320;

const GOLD_FILL = { '--gold-2': '#ffe7a8', '--gold': '#f5c96b', '--gold-3': '#b8862f' }; // ตัวแปรทองที่โหมดสว่างทำให้เข้มขึ้น → พื้นปุ่มทองต้องใช้ค่าเดิม

// kind: text | bg | border | shadow
function mapColor(c, kind) {
  const { h, s, l } = toHsl(c);
  const { a } = c;
  if (kind === 'text') {
    if (l < 0.55) return null; // เข้มอยู่แล้ว (เช่น ตัวอักษรน้ำตาลบนปุ่มทอง) หรือสีกลาง
    const a = Math.max(c.a, 0.88); // ตัวอักษรโปร่งแสง (ขาวจาง) พอกลับเป็นสีเข้มจะจางจนอ่านยาก → ไม่ให้โปร่งกว่านี้
    if (isGold(h, s)) return fromHsl(38, 0.9, 0.24, a); // ทองสว่าง → ทองเข้ม
    if (s < 0.35) return fromHsl(h || 255, 0.45, clamp(0.14 + (1 - l) * 0.9, 0.14, 0.45), a); // ขาว/ม่วงอ่อน → น้ำเงินม่วงเข้ม
    if (h >= 170 && h <= 200) return fromHsl(h, 0.8, 0.32, a); // ฟ้า
    if (h >= 90 && h <= 170) return fromHsl(h, 0.65, 0.28, a); // เขียว
    return fromHsl(h, Math.min(s, 0.75), 0.36, a); // ชมพู/ม่วง/ส้มสว่าง → เข้มขึ้น
  }
  if (kind === 'bg') {
    if (l < 0.08 && s < 0.25) return a >= 0.9 ? null : fromHsl(255, 0.5, 0.2, a * 0.4); // ดำ: ฉากมืด/ม่านบัง → ม่วงจาง
    if (l < 0.46 && (isPurple(h) || s < 0.25)) return fromHsl(h || 260, Math.min(s, 0.6) * 0.5, clamp(1 - l * 0.26, 0.9, 1), a); // ม่วงเข้ม → ม่วงอ่อน/ขาว
    if (l < 0.3) return fromHsl(h, Math.min(s, 0.5) * 0.5, 0.94, a); // เข้มสีอื่น
    if (l > 0.9 && s < 0.3) return a >= 0.6 ? null : fromHsl(255, 0.5, 0.35, a * 0.5); // ขาวทึบคงเดิม · ขาวโปร่ง (ฟิล์มบนพื้นมืด) → ม่วงจาง
    if (isGold(h, s) && a < 0.6) return fromHsl(h, 0.85, 0.42, a * 0.85); // แสงทองจาง → ทองเข้มจาง
    if (l > 0.62 && a < 0.45) return fromHsl(h, Math.min(s, 0.6), 0.45, a); // ลาเวนเดอร์โปร่งบนพื้นมืด → โปร่งเข้มขึ้น
    return null; // สีพื้นสด (ม่วง ทอง แดง) คงเดิม
  }
  if (kind === 'border') {
    if (l < 0.3) return fromHsl(h || 260, 0.4, 0.86, a);
    if (isGold(h, s)) return fromHsl(38, 0.85, 0.36, a);
    if (l > 0.6) return fromHsl(h || 260, Math.min(s, 0.6), 0.42, a);
    return null;
  }
  if (kind === 'shadow') {
    if (l < 0.2 && s < 0.4) return fromHsl(255, 0.5, 0.25, a * 0.4); // เงาดำ → ม่วงจาง
    return fromHsl(255, 0.45, 0.4, a * 0.45); // แสงเรือง → เงาจาง
  }
  return null;
}

const kindOf = (prop) => {
  if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop === 'caret-color' || prop === '-webkit-text-fill-color') return 'text';
  if (prop === 'background' || prop === 'background-color' || prop === 'background-image') return 'bg';
  if (/^(border|outline)(-[a-z]+)*-color$|^(border|outline)(-[a-z]+)*$/.test(prop)) return 'border';
  if (prop === 'box-shadow' || prop === 'text-shadow' || prop === 'filter' || prop === '-webkit-box-shadow') return 'shadow';
  return null;
};

// หาและแทนที่สีในค่า (ข้ามภายใน url(...))
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b/g;
function convertValue(prop, value) {
  const kind = kindOf(prop);
  if (!kind) return null;
  let changed = false;
  // ปกป้อง url(...) และ hsla(var(...))
  const keep = [];
  let v = value.replace(/url\([^)]*\)/g, (m) => { keep.push(m); return `\uE000${keep.length - 1}\uE000`; });
  v = v.replace(COLOR_RE, (tok, off, str) => {
    if (kind === 'border' && /^(white|black)$/i.test(tok) && /\b(border|outline)-style\b/.test(prop)) return tok;
    const c = parseColor(tok);
    if (!c) return tok;
    const m = mapColor(c, prop === 'text-shadow' && kind === 'shadow' ? 'shadow' : kind);
    if (!m) return tok;
    changed = true;
    return m;
  });
  if (kind === 'bg') { // พื้นปุ่มทองใช้ตัวแปรทอง → ตรึงค่าเดิมไว้ ไม่ให้เปลี่ยนเป็นทองเข้ม
    v = v.replace(/var\((--gold-2|--gold-3|--gold)\)/g, (_, name) => { changed = true; return GOLD_FILL[name]; });
  }
  if (kind === 'shadow') { // ตัวแปรทองในเงา/เรือง → จางลง
    v = v.replace(/var\((--gold-2|--gold-3|--gold)\)/g, (_, name) => { changed = true; return 'rgba(138, 90, 6, .35)'; });
  }
  v = v.replace(/\uE000(\d+)\uE000/g, (_, i) => keep[+i]);
  return changed ? v : null;
}

// ---------- แยก CSS ----------
function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }
function splitTop(str, sep) { // แยกตาม sep ระดับบนสุด (ไม่ตัดใน () หรือ "")
  const out = []; let depth = 0; let q = ''; let cur = '';
  for (const ch of str) {
    if (q) { cur += ch; if (ch === q) q = ''; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === sep && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function parseBlocks(css) { // → [{prelude, body}] ระดับบนสุด
  const out = []; let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1; let j = open + 1; let q = '';
    while (j < css.length && depth) {
      const ch = css[j];
      if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{') depth += 1; else if (ch === '}') depth -= 1;
      j += 1;
    }
    out.push({ prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}
const scopeSelector = (sel) => {
  sel = sel.trim();
  if (!sel || sel === ':root') return null;
  if (/^html\b/.test(sel)) return sel.replace(/^html/, SCOPE);
  if (/^:root\b/.test(sel)) return sel.replace(/^:root/, SCOPE);
  return `${SCOPE} ${sel}`;
};

// background (shorthand) → longhand: shorthand รีเซ็ต size/position/clip ที่กฎเดิมตั้งแยกไว้ (เช่นตัวอักษรไล่สี) จึงเขียนเฉพาะส่วนที่เปลี่ยน
const GRAD = /^(repeating-)?(linear|radial|conic)-gradient\([\s\S]*\)$/;
function longhandBackground(prop, value) {
  if (prop !== 'background') return [[prop, value]];
  const layers = splitTop(value, ',').map((x) => x.trim());
  const last = layers[layers.length - 1];
  const lastIsColor = layers.length > 0 && (!!parseColor(last) || last === 'transparent');
  const imgs = lastIsColor ? layers.slice(0, -1) : layers;
  if (imgs.every((x) => GRAD.test(x))) {
    const out = [];
    if (imgs.length) out.push(['background-image', imgs.join(', ')]);
    if (lastIsColor) out.push(['background-color', last]);
    return out;
  }
  return [[prop, value]];
}

function convertRule(prelude, body, inMedia = false) {
  if (ART.test(prelude)) return '';
  const sels = splitTop(prelude, ',').map(scopeSelector).filter(Boolean);
  if (!sels.length) return '';
  const decls = splitTop(body, ';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const k = d.indexOf(':');
    return k < 0 ? null : { prop: d.slice(0, k).trim().toLowerCase(), value: d.slice(k + 1).trim() };
  }).filter(Boolean);
  // กฎที่มีพื้นสด (ปุ่มม่วง/ทอง) → ไม่แตะสีตัวอักษร (ตัวอักษรขาว/น้ำตาลบนพื้นสดอ่านได้อยู่แล้ว)
  const hasFill = decls.some((d) => {
    if (!/^background(-color|-image)?$/.test(d.prop)) return false;
    if (/var\(--gold|var\(--violet|var\(--magenta/.test(d.value)) return true;
    return (d.value.match(COLOR_RE) || []).some((t) => {
      const c = parseColor(t); if (!c || c.a < 0.6) return false;
      const { h, s, l } = toHsl(c);
      return s > 0.45 && l > 0.38 && l < 0.85 && !(l < 0.46 && isPurple(h) && s < 0.5);
    });
  });
  const clipText = decls.some((d) => /background-clip$/.test(d.prop) && /text/.test(d.value)); // ตัวอักษรไล่สี → ใช้กติกาตัวอักษร (ทองเข้ม)
  const out = [];
  for (const d of decls) {
    if (clipText && /^background(-image)?$/.test(d.prop)) {
      const v = d.value.replace(COLOR_RE, (tok) => { const c = parseColor(tok); const m = c && mapColor(c, 'text'); return m || tok; });
      if (v !== d.value) for (const [p2, v2] of longhandBackground(d.prop, v)) out.push(`${p2}: ${v2}`);
      continue;
    }
    if (hasFill && kindOf(d.prop) === 'text' && d.prop === 'color') continue;
    // ใน @media: กฎที่ "รีเซ็ต" ค่า (none/transparent/0) ต้องส่งต่อด้วย ไม่งั้นสีโหมดสว่างของกฎฐาน (เช่นกรอบโทรศัพท์) ชนะและรั่วมาในจอเล็ก
    if (inMedia && kindOf(d.prop) && /^(none|transparent|0|initial|inherit)\s*(!important)?$/i.test(d.value)) { out.push(`${d.prop}: ${d.value}`); continue; }
    const v = convertValue(d.prop, d.value);
    if (v !== null) {
      const imp = /!important/.test(d.value) && !/!important/.test(v) ? ' !important' : '';
      for (const [p2, v2] of longhandBackground(d.prop, v.replace(/\s*!important\s*$/, ''))) out.push(`${p2}: ${v2}${imp}`);
    }
  }
  if (!out.length) return '';
  return `${sels.join(',\n')} { ${out.join('; ')}; }\n`;
}

function convert(css, inMedia = false) {
  let out = '';
  for (const { prelude, body } of parseBlocks(stripComments(css))) {
    if (/^@keyframes|^@-webkit-keyframes|^@font-face/.test(prelude)) continue;
    if (/^@media|^@supports/.test(prelude)) {
      const inner = convert(body, true);
      if (inner.trim()) out += `${prelude} {\n${inner}}\n`;
    } else if (!prelude.startsWith('@')) {
      out += convertRule(prelude, body, inMedia);
    }
  }
  return out;
}

export function buildLight() {
  const head = `/* ไฟล์นี้สร้างอัตโนมัติจาก tools/gen-light.mjs (npm run build:light) · อย่าแก้ตรงนี้ → แก้ tools/light-manual.css แล้วสร้างใหม่ */\n`;
  let out = head;
  for (const f of SOURCES) {
    out += `\n/* ===== ${f} ===== */\n${convert(fs.readFileSync(path.join(ROOT, f), 'utf8'))}`;
  }
  out += `\n/* ===== ปรับมือ (tools/light-manual.css) ===== */\n${fs.readFileSync(path.join(ROOT, 'tools/light-manual.css'), 'utf8')}`;
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = buildLight();
  fs.writeFileSync(path.join(ROOT, 'theme-light.css'), css);
  console.log(`theme-light.css: ${(css.length / 1024).toFixed(1)} KB`);
}
