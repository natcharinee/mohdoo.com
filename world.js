// ===== ดูดวงตามประเภท / ดูดวงตามประเทศ (ตาม Mohdoo-Navigation-Claude-Spec) =====
// ข้อมูลกลาง: NAV_CATEGORIES · WORLD_REGIONS · WORLD_SCIENCES (world-data.js) และ SERVICES · TOPICS (services-data.js)
// ทั้งสองเมนูชี้ไปแพ็กเกจ id เดียวกัน → ราคาเดียวกันทุกเส้นทาง
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svcOf = (id) => SERVICES.find((s) => s.id === id && !s.hidden);
const sciOf = (id) => WORLD_SCIENCES.find((s) => s.id === id);
const catOf = (id) => NAV_CATEGORIES.find((c) => c.id === id);
const regionOf = (id) => WORLD_REGIONS.find((r) => r.id === id);
const topicOf = (id) => TOPICS.find((t) => t.id === id);
const methodName = (id) => WORLD_METHODS.find((m) => m.id === id)?.name || id;
const regionIcon = (s) => regionOf(s.regions[0])?.icon || '🌐';
const regionText = (s) => (s.regions.length ? s.regions.map((r) => regionOf(r)?.name).filter(Boolean).join(' · ') : 'หลายภูมิภาค / รอข้อมูลยืนยัน');
const inPhone = window.parent !== window;
// หน้าแรกบนคอมพิวเตอร์มีเมนูย่อยอยู่แถบซ้ายแล้ว → ซ่อนปุ่มกลับ/หัวเรื่อง/รายการย่อยในหน้านี้ (CSS: html.in-side)
function markSideShell() {
  let on = false;
  try {
    const m = inPhone && window.parent.document.querySelector('.side-menu');
    on = !!m && window.parent.getComputedStyle(m).display !== 'none';
  } catch (_) { /* คนละ origin: ใช้แบบเดิม */ }
  document.documentElement.classList.toggle('in-side', on);
}
markSideShell();
addEventListener('resize', markSideShell);
const baht = (n) => `${Number(n).toLocaleString('th-TH')} ฿`;
function minPrice(ids = []) {
  const p = ids.flatMap((id) => (svcOf(id)?.prices || []).filter((x) => x.price != null && !x.soon).map((x) => x.price));
  return p.length ? Math.min(...p) : null;
}

// ---------- สถานะ (อยู่ใน URL · ย้อนกลับด้วยปุ่ม Back ได้ตามลำดับ) ----------
const state = {};
function readURL() {
  const q = new URLSearchParams(location.search);
  state.mode = q.get('mode') === 'method' ? 'method' : 'region';
  state.f = q.get('f') || 'all';
  state.sub = q.get('sub');
}
function go(patch, push = true) {
  Object.assign(state, patch);
  const u = new URL(location);
  u.pathname = '/world.html'; // ออกจาก /world/<ศาสตร์> เมื่อกดเลือกอย่างอื่นในหน้า
  u.search = '';
  u.searchParams.set('mode', state.mode);
  if (state.f !== 'all') u.searchParams.set('f', state.f);
  if (state.sub != null) u.searchParams.set('sub', state.sub);
  history[push ? 'pushState' : 'replaceState'](null, '', u);
  render();
  if (push) scrollTo({ top: 0, behavior: 'smooth' });
}
addEventListener('popstate', () => { readURL(); render(); });

// ---------- หัวหน้า ----------
const PAGE_HEAD = {
  region: { eyebrow: '✦ BY COUNTRY ✦', title: 'ดูดวงตามประเทศ', sub: 'ศาสตร์ตามสายประเพณีของแต่ละพื้นที่ เลือกประเทศแล้วดูว่าเหมาะกับเรื่องอะไร' },
  method: { eyebrow: '✦ BY TYPE ✦', title: 'ดูดวงตามประเภท', sub: 'เลือกสิ่งที่อยากดู แล้วเลือกแพ็กเกจหรืออ่านศาสตร์ที่เกี่ยวข้อง' },
};

// ---------- ชิ้นส่วน ----------
const heading = (icon, title, sub) => `<div class="wl-head"><span>${icon}</span><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div></div>`;

function categoryCard(c) {
  // แสดงศาสตร์ในหมวดครบทุกตัว (ไม่ย่อเป็น +N)
  const chips = c.subs.map((x) => `<i>${esc(x.name)}</i>`).join('');
  return `<button class="wc-card wt-card" data-go-cat="${c.id}">
    <span class="wc-left"><span class="wc-flag">${c.icon}</span></span>
    <span class="wc-tx"><b>${esc(c.name)}</b><small>${esc(c.desc)}</small>
      <span class="wc-sci">${chips}</span></span><span class="wt-go" aria-hidden="true">›</span></button>`;
}
function subCard(c, x, i) {
  const pk = x.pkg;
  const price = minPrice(pk);
  const sci = x.sci.map(sciOf).filter(Boolean);
  return `<button class="ws-card" data-go-sub="${i}">
    <b>${esc(x.name)}</b>
    ${sci.length ? `<span class="ws-sci">${sci.map((s) => `<i>${regionIcon(s)} ${esc(s.th)}</i>`).join('')}</span>` : ''}
    <span class="ws-foot">${x.pkg.length ? (price != null ? `${pk.length} แพ็กเกจ · เริ่ม <strong>${baht(price)}</strong>` : `${x.pkg.length} แพ็กเกจ · รอเปิดจอง`) : '<span class="info-only">มีเฉพาะหน้ารู้จักศาสตร์</span>'}<em>›</em></span>
  </button>`;
}
function countryCard(x) {
  const names = WORLD_SCIENCES.filter((sc) => sc.regions.includes(x.id)).map((sc) => sc.th);
  return `<button class="wc-card" data-go-region="${x.id}"><span class="wc-bg" aria-hidden="true">${x.icon}</span>
    <span class="wc-left"><span class="wc-flag">${x.icon}</span><b>${esc(x.name)}</b></span>
    <span class="wc-tx"><span class="wc-sci">${names.map((n) => `<i>${esc(n)}</i>`).join('')}</span></span></button>`;
}
function scienceCard(s, i) {
  const price = minPrice(s.packages);
  const hasPkg = !!(s.packages && s.packages.length);
  return `<article class="svc w-card" style="--delay:${Math.min(i, 8) * 0.04}s">
    <div class="svc-top"><span class="svc-icon">${regionIcon(s)}</span>
      <div><h3>${esc(s.th)}</h3><p class="w-intl">${esc(s.intl)}</p></div></div>
    <p class="w-short">${esc(s.short || s.desc)}</p>
    ${s.good ? `<div class="w-good"><small>เหมาะกับ</small>${s.good.map((g) => `<span>${GOOD_ICON[g] || '✦'} ${esc(g)}</span>`).join('')}</div>` : ''}
    <div class="svc-foot">
      <span class="price">${hasPkg ? (price != null ? `เริ่มต้น<strong>${baht(price)}</strong>` : 'แพ็กเกจ<strong>รอเปิดจอง</strong>') : '<span class="info-only">มีเฉพาะข้อมูล</span>'}</span>
      ${hasPkg ? `<button class="btn-gold" data-sci="${s.id}">ดูแพ็กเกจ</button>` : `<button class="btn-ghost" data-sci="${s.id}">รู้จักศาสตร์นี้</button>`}
    </div>
  </article>`;
}
// แพ็กเกจ 1 รายการ: ราคา · เวลาส่ง · สถานะ (ดึงจาก SERVICES ชุดเดียว)
function pkgRow(id, optName = '') {
  const p = svcOf(id);
  if (!p) return '';
  const tiers = p.prices.map((t) => `<li><span>${esc(t.label)}</span><b>${t.price == null ? 'ตามใบเสนอราคา' : baht(t.price)}</b></li>`).join('');
  const title = bookTitle(p.name, optName);
  return `<div class="w-pkg">
    <div class="w-pkg-head"><span>${p.icon}</span><b>${esc(title)}</b>${p.open ? '' : p.app ? '<em class="badge-s app">📱 บนแอป</em>' : '<em class="badge-s soon">รอเปิดจอง</em>'}</div>
    <p class="w-pkg-get">${esc(p.get)}</p>
    <ul class="w-tiers">${tiers}<li><span>เวลาส่งผล</span><b class="${p.delivery ? '' : 'tbd'}">${esc(p.delivery || 'รอระบุ')}</b></li></ul>
    <div class="w-pkg-actions">
      <button class="btn-ghost" data-pkg="${id}">ดูรายละเอียด</button>
      ${p.open ? `<button class="btn-gold" data-book="${id}" data-title="${esc(title)}">ทำนายดวง</button>` : ''}
    </div>
  </div>`;
}

// ---------- วาดหน้า ----------
function render() {
  const head = PAGE_HEAD[state.mode];
  document.querySelector('.world-mode').hidden = true;
  $('worldChips').hidden = true;
  $('worldCats').hidden = true;
  $('worldNote').hidden = true;
  $('worldGroups').innerHTML = '';
  $('worldCountries').hidden = false;
  document.querySelector('.page-head .eyebrow').textContent = head.eyebrow;
  document.querySelector('.page-head .page-title').textContent = head.title;
  document.querySelector('.page-head .subtitle').textContent = head.sub;
  document.title = `${head.title} — หมอดู.com`;
  if (inPhone) { try { window.parent.document.getElementById('frameTitle').textContent = head.title; } catch (_) {} }
  state.mode === 'method' ? renderTypes() : renderCountries();
}

// หน้าแนะนำศาสตร์ในกรอบขวา (บนคอม): พัดไพ่/รูปแม่หมอ · คำบรรยาย · เด่นเรื่อง · ขั้นตอน (ไพ่) · ปุ่มทำนายดวงเข้าชำระเงิน
const FAN_DECK = { tarot: 'amethyst', oracle: 'picnic', lenormand: 'doodles', 'brahma-cards': 'classic' };
// เลือกบริการสำหรับปุ่ม "ทำนายดวง": แพ็กเกจที่เปิดจองก่อน · ไม่มีก็ใช้ตัวที่ต้องทำผ่านแอป · ไม่มีเลยคืนค่า null
function pickSvc(ids) {
  const l = ids.map(svcOf).filter(Boolean);
  return l.find((p) => p.open) || l.find((p) => p.app) || null;
}
// ฉากรอบแม่หมอ (แม่หมอเป็นศูนย์กลางเสมอ · 1 ศาสตร์ 1 แบบ: ของประจำตัวและการเคลื่อนไหวไม่ซ้ำกัน) · ตอนนี้มีชุดไทยก่อน
const STAGES = { 'thai-astro': 'astro', 'taksa-mahayuk': 'lunar', taksa: 'name', signature: 'sign', 'seven-nine': 'num',
  bazi: 'bazi', ziwei: 'ziwei', iching: 'iching', mianxiang: 'mianxiang', fengshui: 'fengshui', qimen: 'qimen', meihua: 'meihua', omikuji: 'omikuji', saju: 'saju',
  jyotisha: 'jyotisha', prashna: 'prashna', vastu: 'vastu', western: 'western', uranian: 'uranian', 'lao-horo': 'lao', mahabote: 'mahabote', 'khmer-horo': 'khmer',
  'brahma-cards': 'brahma', coffee: 'coffee', raml: 'raml', 'sho-mo': 'shomo', ifa: 'ifa', sikidy: 'sikidy', siamsi: 'siamsi',
  tarot: 'tarot', lenormand: 'lenormand', palmistry: 'palm', numerology: 'numer', dream: 'dream', intuitive: 'intuit' };
// สีประจำฉาก (hue) · ไม่ระบุ = ม่วงมาตรฐาน
const HUE = { bazi: 6, ziwei: 262, iching: 165, mianxiang: 32, fengshui: 140, qimen: 38, meihua: 335, omikuji: 355, saju: 215, jyotisha: 24, prashna: 188, vastu: 120, western: 245, uranian: 195,
  lao: 28, mahabote: 48, khmer: 335, coffee: 22, raml: 42, shomo: 200, ifa: 100, sikidy: 345, siamsi: 2, brahma: 268, palm: 18, numer: 250, dream: 258, intuit: 290, lunar: 225, name: 200, sign: 300, num: 320 };
const LOTUS = '<svg viewBox="0 0 120 80" aria-hidden="true"><ellipse class="rp" cx="60" cy="70" rx="52" ry="7"/><g class="pt"><path d="M60 68C46 58 44 36 60 14c16 22 14 44 0 54z"/><path d="M58 68C40 66 24 52 22 34c20 2 34 14 36 34z"/><path d="M62 68c2-20 16-32 36-34-2 18-18 32-36 34z"/><path d="M56 69C36 72 14 64 6 50c20-4 40 2 50 19z"/><path d="M64 69c10-17 30-23 50-19-8 14-30 22-50 19z"/></g></svg>';
const PALM = '<svg viewBox="0 0 80 132" aria-hidden="true"><path class="ol" d="M30 124C16 110 14 92 12 76L8 52c-1-6 6-7 8-1l6 15V22c0-7 9-7 9 0l1 36 2-48c0-7 9-7 9 0l1 46 4-42c0-7 9-7 9 0l-1 44 6-28c1-6 9-5 8 1l-4 40c4 14 4 30-4 42-6 10-18 16-32 12z"/><path class="pl" pathLength="100" d="M26 70C38 60 52 62 66 68"/><path class="pl" pathLength="100" d="M24 84C40 78 54 84 66 92"/><path class="pl" pathLength="100" d="M28 68C26 90 34 108 48 118"/></svg>';
const CLOUD = '<svg viewBox="0 0 120 60" aria-hidden="true"><path class="cl" d="M26 52C10 52 4 40 12 31c6-7 15-6 19-1 2-14 14-24 28-24 13 0 23 8 26 19 12-3 24 4 24 16 0 8-6 11-14 11z"/></svg>';
const rng = (n) => Array.from({ length: n }, (_, i) => i);
// ลูกเต๋าโม (ทิเบต) แบบเส้นบางสามมิติ: ใช้สีเส้นเดียว ไม่ใช้อีโมจิ
const DICE = '<svg viewBox="0 0 60 62" aria-hidden="true"><polygon points="30,4 54,17 30,30 6,17"/><polygon points="6,17 30,30 30,58 6,45"/><polygon points="30,30 54,17 54,45 30,58"/><g class="pp"><circle cx="30" cy="17" r="2.2"/><circle cx="13" cy="30" r="2.2"/><circle cx="18" cy="38.5" r="2.2"/><circle cx="23" cy="47" r="2.2"/><circle cx="46" cy="33" r="2.2"/><circle cx="38" cy="46" r="2.2"/></g></svg>';
// หล่อเผ่า (เข็มทิศฮวงจุ้ย): วงนอกขีดองศา · วงกลางโป๊ยข่วย 8 ทิศ · วงในเบญจธาตุ แต่ละวงหมุนสวนทางกันช้าๆ (เส้นบางสีเดียวทั้งภาพ)
const LUOPAN = (() => {
  const ticks = rng(72).map((i) => `<line x1="100" y1="${i % 6 ? 4.5 : 2}" x2="100" y2="${i % 6 ? 8 : 12}" transform="rotate(${i * 5} 100 100)"/>`).join('');
  const tri = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'].map((t, i) => `<text x="100" y="27" transform="rotate(${i * 45} 100 100)">${t}</text>`).join('');
  const el = ['木', '火', '土', '金', '水'].map((t, i) => `<text x="100" y="64" transform="rotate(${i * 72} 100 100)">${t}</text>`).join('');
  return `<svg class="g-lp" viewBox="0 0 200 200" aria-hidden="true"><g class="a"><circle cx="100" cy="100" r="98"/><circle cx="100" cy="100" r="90"/>${ticks}</g><g class="b"><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="62"/>${tri}</g><g class="c"><circle cx="100" cy="100" r="54"/><circle cx="100" cy="100" r="40"/>${el}</g></svg>`;
})();

// ---------- ชิ้นส่วนกลางของฉาก (แต่ละศาสตร์หยิบมาประกอบไม่ซ้ำกัน) ----------
const ZOD = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
// ตำแหน่งแนวนอนจับคู่ซ้าย-ขวาให้สมมาตร (ตัวคู่อยู่ซ้าย ตัวถัดไปสะท้อนฝั่งขวา)
const gx = (i) => { const l = 4 + (((i >> 1) * 11) % 28); return i % 2 ? 100 - l : l; };
const gOrbit = (glyphs, { d = 100, k = 0.82, rev = 0, st = 0, dash = 1 } = {}) => `<span class="g-orbit${rev ? ' rev' : ''}${st ? ' st' : ''}${dash ? '' : ' nd'}" style="--n:${glyphs.length};--d:${d}s;--k:${k}">${glyphs.map((g, i) => `<i style="--i:${i}"><b>${g}</b></i>`).join('')}</span>`;
const gRise = (chars, { dn = 0, wind = 0 } = {}) => `<span class="g-rise${dn ? ' dn' : ''}${wind ? ' wind' : ''}">${chars.map((c, i) => `<s style="--i:${i};--x:${gx(i)}%;--d:${i % 2 ? -1 : 1}">${c}</s>`).join('')}</span>`;
// ดาวกระจายแบบสะท้อนซ้าย-ขวาเป็นคู่ ให้น้ำหนักภาพเท่ากัน
const gStars = (n) => `<span class="g-stars">${rng(n).map((i) => { const x = ((((i >> 1) * 37) % 46) + 2); return `<s style="--i:${i};--x:${i % 2 ? 100 - x : x}%;--y:${(((i >> 1) * 53) % 71) + 4}%"></s>`; }).join('')}</span>`;
const gPair = (l, r, cls = '') => `<span class="g-pair l ${cls}">${l}</span><span class="g-pair r ${cls}">${r}</span>`;
const gRipple = () => `<span class="g-ripple">${rng(3).map((i) => `<s style="--i:${i}"></s>`).join('')}</span>`;
const gLine = (svg, cls = '') => `<svg class="g-line ${cls}" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${svg}</svg>`;
const BAOBAB = '<svg viewBox="0 0 100 140"><path d="M34 140C40 112 30 92 36 66h28c6 26-4 46 2 74z"/><path d="M40 70C30 56 18 52 8 38M60 70c10-14 22-18 32-32M50 66V40" stroke="currentColor" fill="none" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="36" r="10"/><circle cx="92" cy="36" r="10"/><circle cx="50" cy="34" r="14"/><circle cx="26" cy="46" r="9"/><circle cx="74" cy="46" r="9"/></svg>';
const STUPA = '<svg viewBox="0 0 60 120"><path d="M30 2l2 14h-4zM27 16h6l2 10H25zM20 26h20l4 14H16zM12 40h36l4 20c0 14-8 26-22 26S8 74 8 60zM6 86h48v8H6zM2 94h56v10H2z"/></svg>';
const TORII = '<svg viewBox="0 0 160 110"><path d="M6 22q74 12 148 0v10Q80 24 6 32z"/><rect x="18" y="38" width="124" height="7"/><rect x="30" y="30" width="9" height="80"/><rect x="121" y="30" width="9" height="80"/></svg>';
const ANGKOR = '<svg viewBox="0 0 300 100"><defs><path id="agk" d="M0 100V84h30V70h8V56l5-14 5 14v14h8v14h20V70h10V50l6-20 6 20v20h10V84h14V34l6-30V100z"/></defs><use href="#agk"/><use href="#agk" transform="translate(300 0) scale(-1 1)"/></svg>';
const BRANCH = '<svg viewBox="0 0 120 120"><path class="br" d="M0 20C30 30 40 60 70 70S100 90 120 110"/><path class="br" d="M40 52C50 30 70 22 90 24"/><path class="br" d="M70 70c10 14 14 26 12 42"/><g class="fl"><circle cx="40" cy="52" r="6"/><circle cx="90" cy="24" r="6"/><circle cx="82" cy="112" r="5"/><circle cx="18" cy="26" r="5"/><circle cx="62" cy="64" r="5"/></g></svg>';
const CUP = '<svg viewBox="0 0 90 90"><path class="st" d="M30 34c-8-10 8-14 0-24M46 34c-8-10 8-14 0-24M62 34c-8-10 8-14 0-24"/><path class="cp" d="M14 44h56v12c0 16-10 26-28 26S14 72 14 56zM70 48h6c8 0 8 14 0 14h-8"/></svg>';
const TUBE = '<svg viewBox="0 0 70 110"><g class="sk"><rect x="18" y="4" width="5" height="52"/><rect x="29" y="0" width="5" height="56"/><rect x="40" y="8" width="5" height="48"/><rect x="51" y="2" width="5" height="54"/></g><path class="tb" d="M10 52h50l-4 54H14z"/></svg>';
const FLAGS = (() => { const col = [250, 268, 285, 300, 262]; return `<span class="sh-flags"><svg viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 8Q200 58 400 8"/></svg>${rng(11).map((i) => { const t = (i + 0.5) / 11; const y = 8 * (1 - t) ** 2 + 116 * (1 - t) * t + 8 * t * t; return `<s style="--i:${i};--hh:${col[i % 5]};left:${(t * 100).toFixed(1)}%;top:${((y / 60) * 100).toFixed(1)}%"></s>`; }).join('')}</span>`; })();
const LANTERN = '<svg class="ic lt" viewBox="0 0 60 96" aria-hidden="true"><path class="rp" d="M30 0v12"/><rect class="cap" x="16" y="10" width="28" height="8" rx="2"/><ellipse class="bd" cx="30" cy="48" rx="25" ry="30"/><path class="rb" d="M30 18v60M17 22c-8 16-8 34 0 52M43 22c8 16 8 34 0 52"/><rect class="cap" x="16" y="76" width="28" height="8" rx="2"/><path class="ts" d="M30 84v10M24 84v8M36 84v8"/></svg>';
const DIYA = '<svg class="ic dy" viewBox="0 0 50 54" aria-hidden="true"><path class="fl" d="M25 2c9 11 9 18 0 24-9-6-9-13 0-24z"/><path class="bw" d="M3 32h44c-2 13-11 20-22 20S5 45 3 32z"/></svg>';
const ELEM = (hh, down, bar) => `<svg class="ic el" viewBox="0 0 40 40" aria-hidden="true" style="--eh:${hh}"><polygon points="${down ? '4,8 36,8 20,36' : '20,4 36,34 4,34'}"/>${bar ? `<path d="M${down ? '10,26 30,26' : '10,16 30,16'}"/>` : ''}</svg>`;
const odu = (bits) => bits.map((b) => `<u class="${b ? 'd' : ''}"></u>`).join('');
const DECO = {
  // โหราศาสตร์ไทย: วงนพเคราะห์หมุน · เจดีย์ · บัวลอย · กลีบดอกไม้ร่วง
  astro: () => `<span class="st-ring">${['☉', '☽', '♂', '☿', '♃', '♀', '♄', '☊', '☋'].map((g, i) => `<i style="--i:${i}"><b>${g}</b></i>`).join('')}</span>
    <svg class="st-chedi" viewBox="0 0 300 120"><path d="M0 120V104h40l8-26 6-26 6 26 8 26h34V88l6-30 6-40 3-10 3 10 6 40 6 30v16h34l8-26 6-26 6 26 8 26h40v16z"/><path d="M130 120V70l20-60 20 60v50z"/></svg>
    <span class="st-lotus l">${LOTUS}</span><span class="st-lotus r">${LOTUS}</span>
    <span class="st-petals">${rng(8).map((i) => `<s style="--i:${i}"></s>`).join('')}</span>`,
  // ทักษามหายุค (ดวงจันทร์): ซุ้มข้างขึ้น-ข้างแรม 8 ระยะ · จันทร์เสี้ยวใหญ่ · ดาวระยิบ
  lunar: () => `<span class="lu-crescent"></span><span class="lu-arch">${['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'].map((m, i) => { const a = Math.PI - (i * Math.PI) / 7; return `<i style="--i:${i};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}">${m}</i>`; }).join('')}</span>
    <span class="lu-stars">${rng(16).map((i) => `<s style="--i:${i};--x:${(i * 37) % 97 + 1}%;--y:${(i * 53) % 71 + 4}%"></s>`).join('')}</span>`,
  // ทักษาตั้งชื่อ: พยัญชนะไทยลอยขึ้นเหมือนหิ่งห้อย + ตัวหนังสือ 8 ทักษาเรียงเป็นแผ่นป้ายเล็ก
  name: () => `<span class="nm-letters">${[0x01, 0x02, 0x04, 0x07, 0x08, 0x0a, 0x14, 0x15, 0x19, 0x1a, 0x1b, 0x21, 0x22, 0x23, 0x25, 0x27, 0x2a, 0x2b, 0x2d].map((n) => String.fromCharCode(0x0e00 + n)).map((c, i) => `<s style="--i:${i};--x:${i % 2 ? 66 + ((i * 7) % 28) : 4 + ((i * 11) % 28)}%">${c}</s>`).join('')}</span>
    <span class="nm-tags">${['บริวาร', 'อายุ', 'เดช', 'ศรี', 'มูละ', 'อุตสาหะ', 'มนตรี', 'กาลกิณี'].map((t, i) => `<em style="--i:${i}">${t}</em>`).join('')}</span>`,
  // ลายเซ็นมงคล: เส้นลายเซ็นวาดวนเองแล้วจางหาย · ปากกา · ประกายดาว
  sign: () => `<svg class="sg-line" viewBox="0 0 420 150" preserveAspectRatio="none"><g class="h"><path pathLength="100" d="M210 92C198 30 150 16 124 52s-30 70-62 52S22 64 8 104"/></g><g class="h m"><path pathLength="100" d="M210 92C198 30 150 16 124 52s-30 70-62 52S22 64 8 104"/></g><path pathLength="100" class="u" d="M30 132C120 118 300 118 390 132"/></svg>
    <span class="sg-sparks">${rng(8).map((i) => `<s style="--i:${i};--r:${[0, 1, 2, 2, 1, 0, 1, 2][i]}"></s>`).join('')}</span>`,
  // ปาจื้อ: 12 นักษัตรหมุนเป็นวง + ตัวอักษรมงคลร่วง
  bazi: () => `${gOrbit(['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', '🐎', '🐐', '🐒', '🐓', '🐕', '🐖'], { d: 140, k: 0.84 })}${gRise(['福', '財', '祿', '壽', '喜', '運'], { dn: 1 })}`,
  // จื่อเวย: กลุ่มดาวขั้วฟ้าวาดเส้นเชื่อมแล้วดาวระยิบ
  ziwei: () => `${gLine('<g class="ln"><polyline pathLength="100" points="40,118 74,84 112,62 150,26 188,62 226,84 260,118"/><polyline pathLength="100" points="112,62 150,104 188,62"/><polyline pathLength="100" points="74,84 100,132 150,104 200,132 226,84"/></g><g class="nd">' + [[40, 118], [74, 84], [112, 62], [150, 26], [188, 62], [226, 84], [260, 118], [150, 104], [100, 132], [200, 132]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" style="--i:${i}"/>`).join('') + '</g>', 'wide')}${gStars(18)}`,
  // อี้จิง: ยินหยางหมุนอยู่หลัง + ปากั้ว 8 ทิศ
  iching: () => `<span class="g-back spin" style="--w:.82">☯</span>${gOrbit(['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'], { d: 80, k: 0.86, rev: 1 })}`,
  // โหงวเฮ้ง: ดวงตาคู่กะพริบ + เส้นสแกนใบหน้า + จุดตำแหน่งบนวงหน้า
  mianxiang: () => `${gPair('👁', '👁', 'eye')}<span class="g-scan"></span><span class="g-oval">${rng(10).map((i) => { const a = (i * Math.PI * 2) / 10; return `<s style="--i:${i};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}"></s>`; }).join('')}</span>`,
  // ฮวงจุ้ย: หล่อผานหมุน + เข็มแกว่ง + ใบไม้ปลิวตามลม
  fengshui: () => `${LUOPAN}${gRipple()}${gStars(10)}`,
  // ฉีเหมินตุนเจี่ย: สี่เหลี่ยมซ้อนหมุนสวนกัน + ประตู 8 บานสว่างไล่ทีละบาน
  qimen: () => `<span class="g-sq a"></span><span class="g-sq b"></span>${gOrbit(['休', '生', '傷', '杜', '景', '死', '驚', '開'], { k: 0.84, st: 1 })}`,
  // เหมยฮวา: กิ่งดอกบ๊วยสองมุม + กลีบดอกไม้ร่วงวน
  meihua: () => `<span class="g-corner l">${BRANCH}</span><span class="g-corner r">${BRANCH}</span>${gRise(['✿', '❀', '✿', '❁', '✿', '❀', '✿', '❁'], { dn: 1 })}${gStars(8)}`,
  // โอมิคุจิ: ประตูโทริอิ + แถบใบเซียมซีแขวนแกว่ง
  omikuji: () => `<span class="g-back torii">${TORII}</span>${gPair('<em>大吉</em><em>中吉</em>', '<em>小吉</em><em>末吉</em>', 'hang')}${gStars(10)}`,
  // ซาจู: เสาทั้ง 4 (ปี เดือน วัน ยาม) เรืองไล่ทีละเสา
  saju: () => `<span class="g-pillars">${[['年', '甲子'], ['月', '丙寅'], ['日', '戊午'], ['時', '庚申']].map(([h, c], i) => `<i style="--i:${i}"><em>${h}</em><b>${c[0]}</b><b>${c[1]}</b></i>`).join('')}</span>${gStars(10)}`,
  // โชติษะ: ผังกุณฑลีวาดตัวเอง + โอม + ดอกดาวเรืองร่วง
  jyotisha: () => `${gLine('<g class="ln"><rect pathLength="100" x="60" y="10" width="180" height="140"/><polyline pathLength="100" points="60,10 240,150"/><polyline pathLength="100" points="240,10 60,150"/><polyline pathLength="100" points="150,10 240,80 150,150 60,80 150,10"/></g>', 'kundali')}${gPair('ॐ', 'ॐ', 'om')}${gRise(['✿', '✿', '❀', '✿', '❀', '✿'], { dn: 1 })}`,
  // ปรัศนะ: วงน้ำกระเพื่อมจากคำถาม + ตะเกียงดิยาลอยขึ้น
  prashna: () => `${gRipple()}${gRise([DIYA, DIYA, DIYA, DIYA, DIYA, DIYA])}${gStars(8)}`,
  // วาสตุ: จัตุรัสมณฑล 3 ชั้นหมุนต่างความเร็ว + ธาตุทั้งสี่มุม
  vastu: () => `<span class="g-sq a"></span><span class="g-sq b"></span><span class="g-sq c"></span><span class="g-elem tl">${ELEM(150, 0, 1)}</span><span class="g-elem tr">${ELEM(205, 1, 0)}</span><span class="g-elem bl">${ELEM(45, 1, 1)}</span><span class="g-elem br">${ELEM(10, 0, 0)}</span>`,
  // โหราศาสตร์ตะวันตก: วงจักรราศี 12 + ดาวหกแฉกสองดวงหมุนสวนกัน
  western: () => `<svg class="g-star6" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,2 94,78 6,78"/><polygon points="50,98 6,22 94,22"/></svg>${gOrbit(ZOD, { d: 110, k: 0.84 })}${gStars(12)}`,
  // ยูเรเนียน: จานเรดาร์ 90° กวาดหาจุดดาว
  uranian: () => `<span class="g-dial"></span><span class="g-sweep"></span><span class="g-blips">${[[0.9, 30], [0.9, 90], [0.9, 150], [0.9, 210], [0.9, 270], [0.9, 330]].map(([r, a], i) => `<s style="--i:${i};--r:${r};--a:${a}deg"></s>`).join('')}</span>`,
  // โหราศาสตร์ลาว: นาคเลื้อยเป็นสาย + โคมลอยขึ้น
  lao: () => `${gLine('<path class="naga" d="M6 120C40 80 70 150 110 112S170 76 200 118 262 130 294 90"/><path class="naga b" d="M6 134C44 100 76 160 116 128S176 96 206 136 266 146 294 110"/>', 'wide low')}${gRise([LANTERN, LANTERN, LANTERN, LANTERN, LANTERN, LANTERN])}${gStars(8)}`,
  // มหาโบตะ: เจดีย์สองข้าง + สัตว์ประจำวัน 8 ตัวกระโดดไล่กัน
  mahabote: () => `<span class="g-corner stupa l">${STUPA}</span><span class="g-corner stupa r">${STUPA}</span><span class="g-row">${['🦅', '🐅', '🦁', '🐘', '🐘', '🐀', '🐹', '🐉'].map((a, i) => `<i style="--i:${i}">${a}</i>`).join('')}</span>${gStars(10)}`,
  // โหราศาสตร์เขมร: ปราสาทนครวัดกับพระอาทิตย์ลอยขึ้นหลังยอด
  khmer: () => `<span class="g-sun"></span><span class="g-back angkor">${ANGKOR}</span><span class="g-wave"></span>${gStars(10)}`,
  // อ่านกากกาแฟ: ถ้วยกาแฟสองใบมีไอ + เมล็ดกาแฟโคจร
  coffee: () => `${gOrbit(['🫘', '🫘', '🫘', '🫘', '🫘', '🫘', '🫘', '🫘'], { d: 70, k: 0.84, dash: 0 })}${gPair(CUP, CUP, 'cup')}`,
  // อิลม์ อัลรอมล์: เม็ดทรายร่วง + ลายจุด 4 แถวของเส้นทำนายเรืองไล่ทีละชุด
  raml: () => `<span class="g-fig l">${[[1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 0, 0], [0, 0, 1, 0]].map((b, i) => `<i style="--i:${i}">${odu(b)}</i>`).join('')}</span><span class="g-fig r">${[[1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 0, 0], [0, 0, 1, 0]].map((b, i) => `<i style="--i:${i + 4}">${odu(b)}</i>`).join('')}</span>${gRise(['●', '●', '●', '●', '●', '●', '●', '●', '●', '●'], { dn: 1 })}`,
  // โชโม: ธงมนตราห้าสีโบก + เทือกเขาหิมะ + ลูกเต๋ากลิ้ง + หิมะตก
  shomo: () => `<span class="g-mtn"></span>${gOrbit(rng(27).map(() => '•'), { d: 160, k: 0.9, dash: 0 }).replace('class="g-orbit', 'class="g-orbit mala')}<span class="g-throw"><i>${DICE}</i><i>${DICE}</i></span>${gStars(12)}`,
  // อีฟา: ถาดโอปอนอีฟา 16 เครื่องหมายเรืองวนรอบ
  ifa: () => `<span class="g-tray">${rng(16).map((i) => { const a = (i * Math.PI * 2) / 16; return `<i style="--i:${i};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}">${odu([i % 2, (i >> 1) % 2, (i >> 2) % 2])}</i>`; }).join('')}</span>${gRise(['✦', '✦', '✦', '✦', '✦', '✦'])}`,
  // ซิกิดี: ต้นเบาบับสองข้าง + เมล็ดแดงลอยประกาย
  sikidy: () => `<span class="g-sun"></span><span class="g-corner baobab l">${BAOBAB}</span><span class="g-corner baobab r">${BAOBAB}</span>${gRise(['●', '●', '●', '●', '●', '●', '●', '●'])}`,
  // ไพ่พรหมญาณ: ไพ่เล็กเรียงเป็นซุ้มพลิกหน้าไล่กัน + กรอบสี่ทิศของพระพรหมหมุนช้า
  brahma: () => `<span class="g-cards">${rng(6).map((i) => { const a = Math.PI - (i * Math.PI) / 5; return `<i style="--i:${i};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}"><b></b></i>`; }).join('')}</span>${gOrbit(['❖', '❖', '❖', '❖'], { d: 70, k: 0.82 })}${gStars(10)}`,
  // เซียมซี: โคมแดงแกว่ง + กระบอกเซียมซีเขย่า
  // ดูลายมือ: ฝ่ามือคู่ซ้าย-ขวา เส้นลายมือค่อยๆ ถูกขีดขึ้นมา + ประกายลอยขึ้น
  palm: () => `${gPair(PALM, PALM, 'palm')}${gRise(['✦', '✧', '✦', '✧', '✦', '✧'])}${gStars(8)}`,
  // เลขศาสตร์: ตัวเลข 1–9 เรียงเป็นวงโคจร + ตัวเลขลอยขึ้น
  numer: () => `${gOrbit(['1', '2', '3', '4', '5', '6', '7', '8', '9'], { d: 110, k: 0.88, st: 1 })}${gRise(['3', '7', '9', '1', '5', '8'])}${gStars(8)}`,
  // ทำนายฝัน: เมฆคู่ลอยเอื่อย + จันทร์/ดาวลอยขึ้นช้าๆ + คลื่นหมอก
  dream: () => `${gPair(CLOUD, CLOUD, 'cloud')}${gRise(['☾', '✦', '☾', '✧', '☾', '✦'])}${gRipple()}${gStars(10)}`,
  // จิตสัมผัส: ออร่าเป็นวงคลื่นแผ่ออก + จุดพลังทั้ง 7 โคจร
  intuit: () => `${gRipple()}${gOrbit(['◉', '◉', '◉', '◉', '◉', '◉', '◉'], { d: 90, k: 0.86, st: 1 })}${gRise(['✧', '✦', '✧', '✦'])}${gStars(8)}`,
  siamsi: () => `${gPair(LANTERN, LANTERN, 'hang lamp')}<span class="g-tube l">${TUBE}</span><span class="g-tube r">${TUBE}</span>${gStars(8)}`,
  // 7 ตัว 9 ฐาน: ยันต์สี่เหลี่ยม 9 ช่องเลขไทยเรืองไล่เป็นระลอก · กรอบเพชรหมุนช้า
  num: () => `<span class="nu-grid">${['๔', '๙', '๒', '๓', '๕', '๗', '๘', '๑', '๖'].map((n, i) => `<b style="--i:${i}">${n}</b>`).join('')}</span>`,
};
// ศาสตร์ไทย 7 + จีน 8 + ญี่ปุ่นถึงมาดากัสการ์ 17 ศาสตร์ใช้ภาพวาดเฉพาะศาสตร์ (assets/stage/<id>.webp) + ประกายบน canvas แทนฉากรอบแม่หมอ · เอฟเฟกต์อยู่ใน art-stage.js
const ART_STAGES = ['thai-astro', 'seven-nine', 'signature', 'taksa-mahayuk', 'taksa', 'brahma-cards', 'siamsi', 'bazi', 'ziwei', 'iching', 'mianxiang', 'fengshui', 'qimen', 'meihua',
  'omikuji', 'saju', 'jyotisha', 'prashna', 'vastu', 'mahabote', 'lao-horo', 'khmer-horo', 'sho-mo', 'tarot', 'lenormand', 'uranian', 'western', 'coffee', 'raml', 'ifa', 'sikidy'];
function stageHTML(sciId) {
  const k = STAGES[sciId];
  if (!k) return '';
  if (ART_STAGES.includes(sciId)) {
    const art = sciId === 'siamsi' && state.f === 'china' ? 'cn-siamsi' : sciId; // เซียมซีมี id เดียว แต่เปิดจากหมวดจีนใช้ภาพกระบอกไม้เซียมซีแบบจีน
    return `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="art-stage" data-art="${art}" width="1200" height="800" tabindex="-1"></canvas></div>`;
  }
  return `<div class="wl-stage st-${k}" style="--h:${HUE[k] ?? 280}" aria-hidden="true"><span class="st-glow"></span>${DECO[k]()}<img class="st-seer" src="assets/seer.webp" alt="" width="840" height="840" decoding="async"></div>`;
}
function introHTML(sciId, name, isCards, svc, note, bookName = '', deckIdx = -1, palmIdx = -1, namesIdx = -1, nhIdx = -1, auIdx = -1, dreamOn = false, intuOn = false) {
  const sc = sciOf(sciId);
  const guide = SCIENCE_GUIDE[sciId];
  // ไพ่: โชว์ไพ่เมเจอร์อาร์คานาเป็นพัด · แต่ละชนิดใช้สำรับต่างกันให้เห็นความต่าง (ชั่วคราว: ยืมสำรับทาโรต์ 6 แบบที่มีอยู่ไปก่อน) · ศาสตร์อื่นใช้รูปแม่หมอเดิม
  const deck = FAN_DECK[sciId] || (sciId ? 'amethyst' : 'whiskers');
  const cardsArt = deckIdx >= 0 && deckIdx <= 4; // ดูดวงตามประเภท > ไพ่ทำนาย: ฉากสำรับละ 3 แบบ สลับวน (cards-stage.js)
  const dreamArt = dreamOn; // เสี่ยงทาย > ทำนายฝัน: ฉาก 9 แบบ (งู/ช้าง/ปลา × 3 ฉาก) สลับวน (dream-stage.js)
  const intuArt = intuOn; // จิตสัมผัส: ฉาก 3 แบบ (ดวงตา · มือโอบผลึก · กล้วยไม้กับผีเสื้อ) สลับวน (intuition-stage.js)
  const auArt = auIdx >= 0 && auIdx <= 3; // ฤกษ์มงคล 4 เมนู: ฉาก 3 แบบสลับวน (au-stage.js)
  const nhArt = nhIdx >= 0 && nhIdx <= 12; // เบอร์/ทะเบียน + ฮวงจุ้ย/ที่อยู่อาศัย: ฉาก 3 แบบสลับวน (nh-stage.js)
  const namesArt = namesIdx >= 0 && namesIdx <= 4; // ชื่อมงคล 5 เมนู: ฉาก 3 แบบสลับวน (names-stage.js)
  const palmArt = palmIdx === 0 || palmIdx === 1; // ดูลายมือ / การอ่านตัวเลข: ฉาก 3 แบบสลับวน (palm-stage.js)
  const fanOn = isCards && !STAGES[sciId] && !cardsArt; // ไพ่ที่มีฉากเฉพาะ (เช่น ไพ่พรหมญาณ) ใช้ฉากแทนพัดไพ่
  const fan = fanOn ? `<div class="wl-fan" aria-hidden="true">${['00', '06', '01', '17', '19', '21', '10'].map((n, i) => `<img src="assets/decks/${deck}/major-${n}.jpg" alt="" loading="lazy" decoding="async" style="--i:${i}">`).join('')}</div>` : '';
  const how = isCards
    ? '<ol class="wl-steps"><li><b>ตั้งใจถาม</b><span>คิดคำถามในใจ 1 เรื่อง</span></li><li><b>เลือกไพ่ 3 ใบ</b><span>ตอนนี้ · กำลังจะเกิด · ผลลัพธ์</span></li><li><b>รับคำทำนาย</b><span>อ่านสรุปภาพรวมได้ทันที</span></li></ol>' : '';
  const cta = svc && svc.open ? `<button class="btn-gold" data-book="${esc(svc.id)}" data-title="${esc(bookTitle(svc.name, bookName))}">เริ่มทำนายดวง</button>`
    : svc ? '<button class="btn-gold" data-app-only>ทำนายดวงได้บน app</button>'
    : '<button class="btn-gold" data-notify>แจ้งเตือนเมื่อเปิดให้บริการ</button>';
  return `<div class="wl-intro wl-full${fanOn ? ' has-fan' : ''}">${fan}${fanOn ? '' : intuArt ? '<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><div class="in-stage" tabindex="-1"></div></div>' : dreamArt ? '<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="dream-stage" width="1200" height="760" tabindex="-1"></canvas></div>' : auArt ? `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="au-stage" data-deck="${auIdx}" width="1200" height="760" tabindex="-1"></canvas></div>` : nhArt ? `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="nh-stage" data-deck="${nhIdx}" width="1200" height="760" tabindex="-1"></canvas></div>` : namesArt ? `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="names-stage" data-deck="${namesIdx}" width="1200" height="760" tabindex="-1"></canvas></div>` : palmArt ? `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="palm-stage" data-deck="${palmIdx}" width="1200" height="760" tabindex="-1"></canvas></div>` : cardsArt ? `<div class="wl-stage st-art" aria-hidden="true"><span class="st-glow"></span><canvas class="cards-stage" data-deck="${deckIdx}" width="1200" height="760" tabindex="-1"></canvas></div>` : stageHTML(sciId)}<h2>${esc(name)}</h2>${sc ? `<p>${esc(sc.desc)}</p>` : note ? `<p>${esc(note)}</p>` : ''}${guide ? `<p>${esc(guide[0])}</p><div class="wl-good"><b>เด่นเรื่อง</b>${guide[1].map((g) => `<span>${GOOD_ICON[g] || '✦'} ${esc(g)}</span>`).join('')}</div>` : ''}${how}</div>
      <div class="wl-cta wl-full">${cta}</div>`;
}

// จอแคบ (มือถือ/แท็บเล็ต ไม่มีแถบเมนูซ้าย): หน้า "ดูดวงตามประเภท" ใช้แถบหมวดด้านบน + ฉากเต็มจอเหมือนบนคอม (ไม่ต้องไล่การ์ดยาวทีละชั้น)
const narrowQ = matchMedia('(max-width: 959px)');
const typeTabs = () => narrowQ.matches && !document.documentElement.classList.contains('in-side');
narrowQ.addEventListener('change', () => render());
// แท็บเล็ต (เช่น iPad แนวตั้ง): เมนูแสดงค้างเป็นคอลัมน์ซ้ายแบบบนคอม ไม่ต้องกดเปิด (CSS ใน world.css)
const dockQ = matchMedia('(min-width: 700px) and (max-width: 959px) and (min-height: 600px)');
dockQ.addEventListener('change', () => render());
const ICON_MENU = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>';
// cfg = { small, big, groups: [{ f, icon, name, zone?, subs: [{ i, label, on }], here }] } · ใช้ทั้งโหมดประเภท (หมวด → เมนูย่อย) และโหมดประเทศ (ประเทศ → ศาสตร์)
function tabsMarkup(cfg) {
  const groups = cfg.groups.map((g) => {
    const single = g.subs.length < 2;
    const head = `<button type="button" class="mt-cat${g.here ? ' on' : ''}" aria-expanded="${g.here && !single}" data-mt-acc="${g.f}"${single ? ` data-mt-f="${g.f}" data-mt-i="${g.subs[0]?.i ?? 0}"` : ''}><span class="mt-ic">${g.icon}</span><span>${esc(g.name)}</span><i class="mt-caret" aria-hidden="true"></i></button>`;
    const items = single ? '' : `<div class="mt-subs" ${g.here ? '' : 'hidden'}>${g.subs.map((y) => `<button type="button" class="mt-sub${g.here && y.on ? ' on' : ''}" data-mt-f="${g.f}" data-mt-i="${y.i}">${esc(y.label)}</button>`).join('')}</div>`;
    return `<div class="mt-group">${head}${items}</div>`;
  }).join('');
  return `<div class="mt-bar"><button type="button" class="mt-burger" data-mt-menu aria-label="เปิดเมนูประเภทการดูดวง" aria-haspopup="dialog">${ICON_MENU}</button>
    <div class="mt-now">${cfg.small ? `<small>${esc(cfg.small)}</small>` : ''}<b>${esc(cfg.big)}</b></div></div>
    <div class="mt-drawer" hidden><div class="mt-scrim" data-mt-close></div>
      <nav class="mt-panel"${dockQ.matches ? '' : ' role="dialog" aria-modal="true"'} aria-label="เลือกประเภทการดูดวง"><div class="mt-ph"><b>เลือกประเภทการดูดวง</b><button type="button" class="mt-x" data-mt-close aria-label="ปิดเมนู">✕</button></div>${groups}</nav></div>`;
}
function typeTabsHTML(c) {
  const sub = c.subs[+state.sub];
  return tabsMarkup({
    small: c.subs.length > 1 ? c.name : '',
    big: c.subs.length > 1 ? sub.name : c.name,
    groups: NAV_CATEGORIES.map((x) => ({ f: x.id, icon: x.icon, name: x.name, here: x.id === c.id, subs: x.subs.map((y, i) => ({ i, label: y.name, on: i === +state.sub })) })),
  });
}
// โหมดประเทศ: ประเทศ (จัดกลุ่มตามโซน) → ศาสตร์ของประเทศนั้น
function regionTabsHTML(r, s0) {
  const groups = [];
  COUNTRY_ZONES.forEach((z) => z.ids.map(regionOf).filter(Boolean).forEach((x) => {
    const list = WORLD_SCIENCES.filter((s) => s.regions.includes(x.id));
    if (list.length) groups.push({ f: x.id, icon: x.icon, name: x.name, here: x.id === r.id, subs: list.map((s) => ({ i: s.id, label: s.th, on: s.id === s0.id })) });
  }));
  return tabsMarkup({ small: r.name, big: s0.th, groups });
}
function closeTypeMenu(focus = true) {
  const dr = document.querySelector('.mt-drawer');
  if (!dr || dr.hidden) return;
  dr.hidden = true;
  if (focus) document.querySelector('[data-mt-menu]')?.focus();
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTypeMenu(); });

// ดูดวงตามประเภท: หมวด → หมวดย่อย → แพ็กเกจ
function renderTypes() {
  if (typeTabs() && (!catOf(state.f) || state.sub == null)) { go({ f: catOf(state.f) ? state.f : NAV_CATEGORIES[0].id, sub: 0 }, false); return; }
  const c = catOf(state.f);
  const sub = c && state.sub != null ? c.subs[+state.sub] : null;
  const top = $('worldCountries');
  const list = $('worldList');
  list.classList.remove('fold');
  if (!c) {
    top.innerHTML = `<div class="wc-grid wt-grid">${NAV_CATEGORIES.map(categoryCard).join('')}</div>`;
    list.hidden = true;
    return;
  }
  list.hidden = false;
  if (!sub) {
    top.innerHTML = `<button class="wc-back" data-back>‹ ทุกประเภท</button>
      <div class="wc-hero"><span class="wc-flag">${c.icon}</span><div><h2>${esc(c.name)}</h2><p>${esc(c.desc)}</p></div></div>`;
    const subs = c.subs.map((x, i) => [x, i]);
    list.innerHTML = `<div class="ws-grid wl-full">${subs.length ? subs.map(([x, i]) => subCard(c, x, i)).join('') : '<p class="empty">ยังไม่มีรายการสำหรับเรื่องนี้</p>'}</div>`;
    return;
  }
  top.innerHTML = typeTabs() ? typeTabsHTML(c) : `<button class="wc-back" data-back>‹ ${esc(c.name)}</button>
    <div class="wc-hero"><span class="wc-flag">${c.icon}</span><div><p class="wc-crumb">${esc(c.name)}</p><h2>${esc(sub.name)}</h2>${sub.note ? `<p>${esc(sub.note)}</p>` : ''}</div></div>`;
  // หน้ารายการย่อยไม่มีตัวกรองเรื่องที่ถาม: แสดงทุกเมนูของรายการนี้ ไม่ว่าเคยเลือกเรื่องค้างไว้จากหน้าก่อน
  const pk = sub.pkg;
  list.innerHTML =
    heading('🛎️', 'เลือกเมนูที่อยากถาม', sub.pkg.length ? `ค่าบริการ ${baht(SERVICE_PRICE)} · ราคาเดียวกันทุกเส้นทาง` : '') +
    (sub.pkg.length
      ? `<div class="w-pkgs wl-full">${pk.map((id) => pkgRow(id, c.subs.filter((x) => x.pkg.includes(id)).length > 1 ? sub.name : '')).join('')}</div>`
      : '<p class="book-note wl-full">ยังไม่มีเมนูที่เปิดรับ</p>');
  // บนคอม (หน้านี้อยู่ในกรอบขวา): ซ่อนรายการบริการ · ปุ่ม "ทำนายดวง" เข้าขั้นตอนชำระเงินของบริการแรกทันที (เรื่องที่จะถามให้เลือกในขั้นตอนถัดไป)
  // ชั่วคราว: ไพ่ชนิดอื่นที่ยังไม่มีแพ็กเกจของตัวเอง ใช้ชุดเดียวกับไพ่ทาโรต์/ยิปซีไปก่อน (รอกำหนดเมนูของแต่ละไพ่ภายหลัง)
  const svcFirst = pickSvc(sub.pkg.length ? sub.pkg : c.id === 'cards' ? c.subs[0].pkg : (sciOf(sub.sci[0])?.packages || []));
  {
    list.insertAdjacentHTML('afterbegin', introHTML(sub.sci[0], sub.name, c.id === 'cards', svcFirst, sub.note, svcFirst && c.subs.filter((x) => x.pkg.includes(svcFirst.id)).length > 1 ? sub.name : '', c.id === 'cards' ? +state.sub : -1, c.id === 'body-reading' && +state.sub === 0 ? 0 : c.id === 'numerology' && +state.sub === 1 ? 1 : -1, c.id === 'names' ? +state.sub : -1, c.id === 'numbers' && +state.sub <= 5 ? +state.sub : c.id === 'spaces' && +state.sub <= 6 ? 6 + +state.sub : -1, c.id === 'auspicious-dates' ? +state.sub : -1, c.id === 'divination' && sub.sci[0] === 'dream', c.id === 'intuitive-reading'));
    list.classList.add('fold');
    list.querySelectorAll('.book-note').forEach((n) => n.remove());
  }
}

// ดูดวงตามประเทศ: โซน → ประเทศ → ศาสตร์
const COUNTRY_ZONES = [
  { name: 'เอเชีย', icon: '⛩️', ids: ['thailand', 'china', 'japan', 'korea', 'india', 'himalaya'] },
  { name: 'เพื่อนบ้านอาเซียน', icon: '🛕', ids: ['myanmar', 'laos', 'cambodia'] },
  { name: 'ตะวันตก ตะวันออกกลาง และแอฟริกา', icon: '🌐', ids: ['europe', 'turkey', 'arab-persian', 'west-africa', 'madagascar'] },
];
function renderCountries() {
  const r = regionOf(state.f);
  const top = $('worldCountries');
  const list = $('worldList');
  if (typeTabs()) {
    // จอแคบ: เปิดมาเห็นฉากของศาสตร์แรกของประเทศ (หรือศาสตร์ที่ระบุใน URL) · เลือกประเทศ/ศาสตร์ในลิ้นชักเมนู
    const rr = r || regionOf('thailand');
    const sl = WORLD_SCIENCES.filter((s) => s.regions.includes(rr.id));
    const want = sl.find((s) => s.id === new URLSearchParams(location.search).get('sci')) || sl[0];
    if (want) {
      state.f = rr.id;
      history.replaceState(null, '', `/world.html?mode=region&f=${rr.id}&sci=${want.id}`);
      showSciIntro(want);
      return;
    }
  }
  const count = (id) => WORLD_SCIENCES.filter((s) => s.regions.includes(id)).length;
  if (!r) {
    top.innerHTML = COUNTRY_ZONES.map((z) => {
      const regions = z.ids.map(regionOf).filter((x) => x && count(x.id));
      if (!regions.length) return '';
      return `<section class="wc-zone ${z.feature ? 'feature' : ''} ${regions.length === 4 ? 'quad' : ''}">
        <h3 class="wc-zh"><span>${z.icon}</span>${z.name}</h3><div class="wc-grid">${regions.map(countryCard).join('')}</div></section>`;
    }).join('') + '<p class="wc-note">ชื่อประเทศสื่อถึงสายประเพณีที่ใช้ในพื้นที่นั้น หลายศาสตร์มีประวัติถ่ายทอดข้ามประเทศ</p>';
    list.hidden = true;
    return;
  }
  const sci = WORLD_SCIENCES.filter((s) => s.regions.includes(r.id));
  top.innerHTML = `<button class="wc-back" data-back>‹ ทุกประเทศ</button>
    <div class="wc-hero"><span class="wc-flag">${r.icon}</span><div><h2>${esc(r.name)}</h2><p>${sci.map((s) => esc(s.th)).join(' · ')}</p></div></div>`;
  const shown = sci;
  list.hidden = false;
  list.innerHTML = shown.length ? shown.map(scienceCard).join('') : '<p class="empty wl-full">ไม่มีศาสตร์สำหรับเรื่องนี้ในประเทศนี้ ลองเลือก “ทั้งหมด”</p>';
}

// ---------- หน้ารู้จักศาสตร์ / รายละเอียดแพ็กเกจ (หน้าต่างเดียวกัน) ----------
const dlg = $('worldDlg');
let current = null;
function openDetail(id, opt = '') {
  const s = sciOf(id);
  if (!s) return;
  current = s;
  const option = s.options && s.options.items.find((o) => o.name === opt);
  const pkgs = (option ? [option.pkg] : (s.packages || [])).filter(Boolean);
  const cats = s.categoryIds.map(catOf).filter(Boolean);
  $('wdBody').innerHTML = `
    <div class="book-head"><div class="book-icon">${regionIcon(s)}</div><h2 id="wdTitle">${esc(s.th)}</h2><p class="w-intl">${esc(s.intl)}</p></div>
    <dl class="book-detail">
      <dt>ศาสตร์นี้คืออะไร</dt><dd>${esc(s.desc)}</dd>
      <dt>วิธีดู</dt><dd>${s.methods.map(methodName).join(' · ')}${s.forms ? ` — ${esc(s.forms)}` : ''}</dd>
      <dt>ข้อมูลที่ต้องใช้</dt><dd><ul class="w-needs">${s.needs.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></dd>
      ${s.topics.length ? `<dt>เรื่องที่รับปรึกษา</dt><dd><div class="w-good">${s.topics.map((t) => `<span>${topicOf(t).icon} ${esc(topicOf(t).name)}</span>`).join('')}</div></dd>` : ''}
      ${cats.length ? `<dt>หมวดที่เกี่ยวข้อง</dt><dd>${cats.map((c) => `${c.icon} ${esc(c.name)}`).join(' · ')}</dd>` : ''}
    </dl>
    ${s.options ? `<p class="w-sub">${esc(s.options.label)}</p>
      <div class="w-opts">${s.options.items.map((o) => `<button class="w-opt" data-opt="${esc(o.name)}" aria-pressed="${o.name === opt}"><span>${o.icon}</span>${esc(o.name)}</button>`).join('')}</div>` : ''}
    ${pkgs.length
      ? `<p class="w-sub">${option ? `แพ็กเกจสำหรับ “${esc(option.name)}”` : 'แพ็กเกจที่เปิดรับ'}</p><div class="w-pkgs">${pkgs.map((pid) => pkgRow(pid, option ? option.name : '')).join('')}</div>`
      : '<p class="book-note">ศาสตร์นี้มีเฉพาะหน้ารู้จักศาสตร์ ยังไม่เปิดเป็นแพ็กเกจบนหมอดู.com</p>'}
    <p class="book-foot">ราคาเสนอทดลอง · โหมดทดลอง ยังไม่มีการเก็บเงินจริง</p>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function openPackage(id) {
  const p = svcOf(id);
  if (!p) return;
  const from = current;
  const sci = WORLD_SCIENCES.filter((s) => (s.packages || []).includes(id));
  const cats = NAV_CATEGORIES.filter((c) => c.subs.some((x) => x.pkg.includes(id)));
  $('wdBody').innerHTML = `
    ${from ? `<button class="wc-back" data-back-sci="${from.id}">‹ ${esc(from.th)}</button>` : ''}
    <div class="book-head"><div class="book-icon">${p.icon}</div><h2 id="wdTitle">${esc(p.name)}</h2>
      <p class="w-intl">${p.open ? '' : p.app ? '<span class="badge-s app">📱 ใช้บริการบนแอป</span>' : '<span class="badge-s soon">รอเปิดจอง</span>'}</p></div>
    <dl class="book-detail">
      <dt>รายละเอียด</dt><dd>${esc(p.about)}</dd>
      <dt>สิ่งที่ได้รับ</dt><dd>${esc(p.get)}</dd>
      <dt>ราคา</dt><dd>${p.prices.map((t) => `${esc(t.label)} · <b>${t.price == null ? 'ตามใบเสนอราคา' : baht(t.price)}</b>`).join('<br>')}</dd>
      ${p.duration ? `<dt>ระยะเวลา</dt><dd>${esc(p.duration)}</dd>` : ''}
      <dt>เวลาส่งผล</dt><dd>${esc(p.delivery || 'รอระบุ')}</dd>
      ${p.topics?.length ? `<dt>เรื่องที่รับปรึกษา</dt><dd><div class="w-good">${p.topics.map((t) => `<span>${topicOf(t).icon} ${esc(topicOf(t).name)}</span>`).join('')}</div></dd>` : ''}
      ${sci.length ? `<dt>ศาสตร์ที่ใช้</dt><dd>${sci.map((s) => `<button class="link-chip" data-sci="${s.id}">${esc(s.th)}</button>`).join(' ')}</dd>` : ''}
      ${cats.length ? `<dt>อยู่ในหมวด</dt><dd>${cats.map((c) => `${c.icon} ${esc(c.name)}`).join(' · ')}</dd>` : ''}
      ${p.note ? `<dt>หมายเหตุ</dt><dd>${esc(p.note)}</dd>` : ''}
    </dl>
    ${p.open
      ? `<button class="btn-gold full" data-book="${p.id}" data-title="${esc(p.name)}">ทำนายดวง ›</button>`
      : p.app ? appCTA()
      : '<button class="btn-ghost full" data-notify>แจ้งเตือนฉันเมื่อเปิดจอง</button>'}
    <p class="book-foot">ผู้ให้บริการ ขอบเขต เวลาส่ง และราคาจริงรอทีมยืนยัน · โหมดทดลอง ยังไม่มีการเก็บเงินจริง</p>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
dlg.addEventListener('close', () => { current = null; });
$('wdClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

// ดูดวงตามประเทศ: เลือกศาสตร์แล้วแสดงหน้าแนะนำเหมือนดูดวงตามประเภท (ทุกขนาดจอ)
// ศาสตร์ที่เปิดดูในกรอบนี้ตามลำดับ (ล่าสุดอยู่ท้าย) · ปุ่ม ‹ กลับ ย้อนไปศาสตร์ก่อนหน้าตามลำดับนี้ ไม่เด้งไปหน้ารายการประเทศ
const trail = [];
let noTrack = false;
function showSciIntro(s0) {
  const list = $('worldList');
  if (!noTrack) {
    const key = `?mode=${state.mode}${state.f !== 'all' ? `&f=${state.f}` : ''}&sci=${s0.id}`;
    if (trail[trail.length - 1] !== key) { trail.push(key); if (trail.length > 30) trail.shift(); }
  }
  const rTab = typeTabs() && state.mode === 'region' ? regionOf(state.f) || regionOf(s0.regions[0]) : null;
  $('worldCountries').innerHTML = rTab ? regionTabsHTML(rTab, s0) : `<button class="wc-back" data-back-intro>‹ ${esc(regionOf(state.f)?.name || 'ทุกประเทศ')}</button>`;
  list.hidden = false;
  list.innerHTML = introHTML(s0.id, s0.th, s0.methods.includes('cards'), pickSvc(s0.methods.includes('cards') && !(s0.packages || []).length ? sciOf('tarot').packages : (s0.packages || [])), '', s0.th);
  list.classList.add('fold');
  window.scrollTo({ top: 0 });
}
// หัวเรื่อง/คำอธิบาย/canonical เฉพาะศาสตร์ (ใช้กับ /world/<id>)
function setSciMeta(s) {
  const title = `${s.th} (${s.intl}) — หมอดู.com`;
  const desc = String(s.short || s.desc || '').slice(0, 160);
  const url = `https://www.mhodoo.com/world/${s.id}`;
  document.title = title;
  const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', desc);
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', desc);
  set('meta[property="og:url"]', 'content', url);
}
// ปุ่ม ‹ กลับ บนแถบของแผงโทรศัพท์ (script.js) เรียกใช้: ถอยทีละชั้นในหน้านี้ก่อน (หน้าต่างรายละเอียด → หน้าแนะนำศาสตร์ → หมวด/ประเทศ → ทั้งหมด)
// คืน true = ถอยแล้ว · false = อยู่ชั้นบนสุดแล้ว ให้แผงปิดเองกลับหน้าก่อนหน้า
window.mohdooBack = () => {
  if (dlg.open) { dlg.close(); return true; }
  // อยู่หน้าแนะนำศาสตร์ และเคยเปิดศาสตร์อื่นมาก่อน → กลับไปศาสตร์นั้น
  if (trail.length > 1 && document.querySelector('[data-back-intro]')) {
    trail.pop();
    window.mohdooOpen(trail[trail.length - 1], true);
    return true;
  }
  const b = document.querySelector('[data-back-intro]') || document.querySelector('[data-back]');
  if (!b) return false;
  b.click();
  return true;
};
// ---------- คลิกทั้งหน้า ----------
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.closest('[data-back-intro]')) { render(); return; }
  const back = t.closest('[data-back]');
  if (back) {
    if (state.sub != null) go({ sub: null }); else go({ f: 'all', sub: null });
    return;
  }
  if (t.closest('[data-mt-menu]')) {
    const dr = document.querySelector('.mt-drawer');
    dr.hidden = false;
    (dr.querySelector('.mt-sub.on') || dr.querySelector('.mt-cat.on'))?.focus();
    return;
  }
  if (t.closest('[data-mt-close]')) { closeTypeMenu(); return; }
  const pickTab = (el) => {
    const f = el.dataset.mtF, i = el.dataset.mtI;
    const y = document.querySelector('.mt-panel')?.scrollTop || 0;
    if (state.mode === 'method') go({ f, sub: i }, false);
    else { history.replaceState(null, '', `/world.html?mode=region&f=${f}&sci=${i}`); readURL(); render(); }
    // เมนูที่แสดงค้างถูกวาดใหม่: คงตำแหน่งเลื่อนและโฟกัสไว้ที่เดิม
    const panel = dockQ.matches && document.querySelector('.mt-panel');
    if (panel) { panel.scrollTop = y; panel.querySelector('.mt-sub.on, .mt-cat.on')?.focus({ preventScroll: true }); }
  };
  const acc = t.closest('[data-mt-acc]');
  if (acc) {
    if (acc.dataset.mtF) { pickTab(acc); return; }
    const sec = acc.nextElementSibling;
    const open = sec.hidden;
    document.querySelectorAll('.mt-subs').forEach((x) => { x.hidden = true; x.previousElementSibling.setAttribute('aria-expanded', 'false'); });
    sec.hidden = !open;
    acc.setAttribute('aria-expanded', String(open));
    return;
  }
  const ms = t.closest('.mt-sub[data-mt-f]');
  if (ms) { pickTab(ms); return; }
  const gc = t.closest('[data-go-cat]');
  if (gc) { go({ mode: 'method', f: gc.dataset.goCat, sub: null }); return; }
  const gs = t.closest('[data-go-sub]');
  if (gs) { go({ sub: gs.dataset.goSub }); return; }
  const gr = t.closest('[data-go-region]');
  if (gr) { go({ f: gr.dataset.goRegion, sub: null }); return; }
  const bs = t.closest('[data-back-sci]');
  if (bs) { openDetail(bs.dataset.backSci); return; }
  const sci = t.closest('[data-sci]');
  if (sci) {
    const s1 = sciOf(sci.dataset.sci);
    if (s1 && state.mode === 'region' && !t.closest('dialog')) showSciIntro(s1); else openDetail(sci.dataset.sci);
    return;
  }
  const opt = t.closest('[data-opt]');
  if (opt && current) { openDetail(current.id, opt.dataset.opt); return; }
  const pkg = t.closest('[data-pkg]');
  if (pkg) { openPackage(pkg.dataset.pkg); return; }
  if (t.closest('[data-app-only]')) { $('wdBody').innerHTML = `<div class="book-head"><div class="book-icon">📱</div><h2 id="wdTitle">ทำนายดวงได้บน app</h2></div>${appCTA()}`; if (!dlg.open) dlg.showModal(); return; }
  if (t.closest('[data-notify]')) { toast('เราจะแจ้งเตือนเมื่อเปิดจอง (ตัวอย่าง — ยังไม่เชื่อมระบบหลังบ้าน)'); return; }
  const book = t.closest('[data-book]');
  if (book) {
    if (inPhone) {
      dlg.close();
      window.parent.postMessage({ type: 'mohdoo-checkout', service: book.dataset.book, title: book.dataset.title }, location.origin);
    } else {
      location.href = `index.html?app=${encodeURIComponent(`services.html?pkg=${book.dataset.book}`)}`;
    }
  }
});

readURL();
render();
// ลิงก์ตรง เช่น world.html?mode=region&f=china&sci=fengshui&opt=คอนโด หรือ &pkg=fs-condo
const q0 = new URLSearchParams(location.search);
// ลิงก์สะอาดรายศาสตร์: /world/bazi (vercel.json rewrite → world.html) · ให้ค้นหา/แชร์ได้ทีละศาสตร์
const pathSci = (location.pathname.match(/^\/world\/([a-z0-9-]+)\/?$/) || [])[1];
if (pathSci && !q0.get('sci')) {
  const s = sciOf(pathSci);
  if (s) {
    q0.set('sci', s.id);
    setSciMeta(s);
  } else {
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex';
    document.head.append(m); // ไม่มีศาสตร์นี้ → ไม่ให้ทำดัชนี
    history.replaceState(null, '', '/world.html');
  }
}
// เปิดศาสตร์/แพ็กเกจตามพารามิเตอร์ใน URL (ใช้ตอนโหลดหน้า และตอนเมนูซ้ายสั่งเปลี่ยนศาสตร์โดยไม่โหลดหน้าใหม่)
function applyDeepLink(q) {
  if (q.get('sci')) {
    // บนคอม (อยู่ในกรอบขวา) เลือกศาสตร์จากประเทศ: แสดงหน้าแนะนำเหมือนดูดวงตามประเภท · ศาสตร์ที่ยังไม่มีแพ็กเกจเปิดใช้หน้ารายละเอียดเดิม
    const s0 = sciOf(q.get('sci'));
    if (s0 && state.mode === 'region' && !q.get('opt')) showSciIntro(s0);
    else openDetail(q.get('sci'), q.get('opt') || '');
  } else if (q.get('pkg')) openPackage(q.get('pkg'));
}
applyDeepLink(q0);

// เมนูซ้าย (script.js) สั่งเปลี่ยนศาสตร์ในกรอบนี้: ไม่โหลดหน้าใหม่ (ไม่กะพริบ) · เนื้อหาเดิมจางออก → เปลี่ยน → เลื่อนขึ้นมาใหม่
window.mohdooOpen = (search, back = false) => {
  const q = new URLSearchParams(search);
  const swap = () => {
    if (dlg.open) dlg.close();
    history.replaceState(null, '', '/world.html' + search);
    readURL();
    render();
    noTrack = back; // ย้อนกลับ: ไม่บันทึกซ้ำลงลำดับ
    applyDeepLink(q);
    noTrack = false;
    window.scrollTo({ top: 0 });
    window.ArtStage?.fit?.(); // ย่อฉากให้พอดีจอทันที ก่อนเฟดเข้า (เดิมวัดทีหลัง ฉากเลยหดกระโดดกลางเฟด)
  };
  const main = document.querySelector('main.page');
  if (!main || !main.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { swap(); return true; }
  main.getAnimations().forEach((a) => a.cancel());
  main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
    swap();
    main.getAnimations().forEach((a) => a.cancel());
    main.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  });
  return true;
};
