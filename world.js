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
    <div class="w-tags"><span>📍 ${esc(regionText(s))}</span>${s.methods.map((m) => `<span>${WORLD_METHODS.find((x) => x.id === m).icon} ${methodName(m)}</span>`).join('')}</div>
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
const STAGES = { 'thai-astro': 'astro', 'taksa-mahayuk': 'lunar', taksa: 'name', signature: 'sign', 'seven-nine': 'num' };
const LOTUS = '<svg viewBox="0 0 120 80" aria-hidden="true"><ellipse class="rp" cx="60" cy="70" rx="52" ry="7"/><g class="pt"><path d="M60 68C46 58 44 36 60 14c16 22 14 44 0 54z"/><path d="M58 68C40 66 24 52 22 34c20 2 34 14 36 34z"/><path d="M62 68c2-20 16-32 36-34-2 18-18 32-36 34z"/><path d="M56 69C36 72 14 64 6 50c20-4 40 2 50 19z"/><path d="M64 69c10-17 30-23 50-19-8 14-30 22-50 19z"/></g></svg>';
const rng = (n) => Array.from({ length: n }, (_, i) => i);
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
  sign: () => `<svg class="sg-line" viewBox="0 0 420 150" preserveAspectRatio="none"><path pathLength="100" d="M8 112C40 28 78 28 70 84s40 46 78 -2 34 -62 64 -22-28 62 10 52 52-70 86-34 36 40 76-10c12-14 24-26 34-30"/><path pathLength="100" class="u" d="M30 132C120 118 250 138 396 120"/></svg>
    <span class="sg-sparks">${rng(7).map((i) => `<s style="--i:${i};--r:${i % 3}"></s>`).join('')}</span>`,
  // 7 ตัว 9 ฐาน: ยันต์สี่เหลี่ยม 9 ช่องเลขไทยเรืองไล่เป็นระลอก · กรอบเพชรหมุนช้า
  num: () => `<span class="nu-grid">${['๔', '๙', '๒', '๓', '๕', '๗', '๘', '๑', '๖'].map((n, i) => `<b style="--i:${i}">${n}</b>`).join('')}</span>`,
};
function stageHTML(sciId) {
  const k = STAGES[sciId];
  if (!k) return '';
  return `<div class="wl-stage st-${k}" aria-hidden="true"><span class="st-glow"></span>${DECO[k]()}<img class="st-seer" src="assets/seer.webp" alt="" width="840" height="840" decoding="async"></div>`;
}
function introHTML(sciId, name, isCards, svc, note, bookName = '') {
  const sc = sciOf(sciId);
  const guide = SCIENCE_GUIDE[sciId];
  // ไพ่: โชว์ไพ่เมเจอร์อาร์คานาเป็นพัด · แต่ละชนิดใช้สำรับต่างกันให้เห็นความต่าง (ชั่วคราว: ยืมสำรับทาโรต์ 6 แบบที่มีอยู่ไปก่อน) · ศาสตร์อื่นใช้รูปแม่หมอเดิม
  const deck = FAN_DECK[sciId] || (sciId ? 'amethyst' : 'whiskers');
  const fan = isCards ? `<div class="wl-fan" aria-hidden="true">${['00', '06', '01', '17', '19', '21', '10'].map((n, i) => `<img src="assets/decks/${deck}/major-${n}.jpg" alt="" loading="lazy" decoding="async" style="--i:${i}">`).join('')}</div>` : '';
  const how = isCards
    ? '<ol class="wl-steps"><li><b>ตั้งใจถาม</b><span>คิดคำถามในใจ 1 เรื่อง</span></li><li><b>เลือกไพ่ 3 ใบ</b><span>ตอนนี้ · กำลังจะเกิด · ผลลัพธ์</span></li><li><b>รับคำทำนาย</b><span>อ่านสรุปภาพรวมได้ทันที</span></li></ol>' : '';
  const cta = svc && svc.open ? `<button class="btn-gold" data-book="${esc(svc.id)}" data-title="${esc(bookTitle(svc.name, bookName))}">ทำนายดวง</button>`
    : svc ? '<button class="btn-gold" data-app-only>ทำนายดวงได้บน app</button>'
    : '<button class="btn-gold" data-notify>แจ้งเตือนเมื่อเปิดให้บริการ</button>';
  return `<div class="wl-intro wl-full${isCards ? ' has-fan' : ''}">${fan}${isCards ? '' : stageHTML(sciId)}<h2>${esc(name)}</h2>${sc ? `<p>${esc(sc.desc)}</p>` : note ? `<p>${esc(note)}</p>` : ''}${guide ? `<p>${esc(guide[0])}</p><div class="wl-good"><b>เด่นเรื่อง</b>${guide[1].map((g) => `<span>${GOOD_ICON[g] || '✦'} ${esc(g)}</span>`).join('')}</div>` : ''}${how}</div>
      <div class="wl-cta wl-full">${cta}</div>`;
}

// ดูดวงตามประเภท: หมวด → หมวดย่อย → แพ็กเกจ
function renderTypes() {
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
  top.innerHTML = `<button class="wc-back" data-back>‹ ${esc(c.name)}</button>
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
    list.insertAdjacentHTML('afterbegin', introHTML(sub.sci[0], sub.name, c.id === 'cards', svcFirst, sub.note, svcFirst && c.subs.filter((x) => x.pkg.includes(svcFirst.id)).length > 1 ? sub.name : ''));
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
// แนะนำ: ศาสตร์เด่น (ไทย 1 + ที่ฮิต) กดแล้วเปิดหน้าศาสตร์นั้นเลย แก้รายการได้ที่นี่
const FEATURED_SCIENCES = ['thai-astro', 'bazi', 'saju', 'tarot'];
function featuredCard(s) {
  return `<button class="wc-card fs-card" data-sci="${s.id}"><span class="wc-bg" aria-hidden="true">${regionIcon(s)}</span>
    <span class="wc-left"><span class="wc-flag">${regionIcon(s)}</span><b>${esc(s.th)}</b></span>
    <span class="wc-tx"><small>${esc(s.short || s.desc)}</small><span class="wc-sci"><i>${esc(regionText(s))}</i></span></span></button>`;
}
function renderCountries() {
  const r = regionOf(state.f);
  const top = $('worldCountries');
  const list = $('worldList');
  const count = (id) => WORLD_SCIENCES.filter((s) => s.regions.includes(id)).length;
  if (!r) {
    const feat = FEATURED_SCIENCES.map((id) => WORLD_SCIENCES.find((x) => x.id === id)).filter(Boolean);
    top.innerHTML = `<section class="wc-zone feature"><h3 class="wc-zh"><span>✦</span>แนะนำ</h3><div class="wc-grid">${feat.map(featuredCard).join('')}</div></section>` + COUNTRY_ZONES.map((z) => {
      const regions = z.ids.map(regionOf).filter((x) => x && count(x.id));
      if (!regions.length) return '';
      return `<section class="wc-zone ${z.feature ? 'feature' : ''} ${regions.length === 4 ? 'quad' : ''}">
        <h3 class="wc-zh"><span>${z.icon}</span>${z.name}</h3><div class="wc-grid">${regions.map(countryCard).join('')}</div></section>`;
    }).join('') + '<p class="wc-note">ชื่อประเทศสื่อถึงสายประเพณีที่ใช้ในพื้นที่นั้น หลายศาสตร์มีประวัติถ่ายทอดข้ามประเทศ</p>';
    list.hidden = true;
    return;
  }
  const sci = WORLD_SCIENCES.filter((s) => s.regions.includes(r.id));
  const cats = [...new Set(sci.flatMap((s) => s.categoryIds))].map(catOf).filter(Boolean);
  top.innerHTML = `<button class="wc-back" data-back>‹ ทุกประเทศ</button>
    <div class="wc-hero"><span class="wc-flag">${r.icon}</span><div><h2>${esc(r.name)}</h2><p>${sci.map((s) => esc(s.th)).join(' · ')}</p></div></div>
    ${cats.length ? `<div class="wc-cats"><small>หมวดที่เกี่ยวข้อง</small>${cats.map((c) => `<button data-go-cat="${c.id}">${c.icon} ${esc(c.name)}</button>`).join('')}</div>` : ''}`;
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
    <div class="w-tags center"><span>📍 ${esc(regionText(s))}</span>${s.methods.map((m) => `<span>${WORLD_METHODS.find((x) => x.id === m).icon} ${methodName(m)}</span>`).join('')}</div>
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
function showSciIntro(s0) {
  const list = $('worldList');
  $('worldCountries').innerHTML = `<button class="wc-back" data-back-intro>‹ ${esc(regionOf(state.f)?.name || 'ทุกประเทศ')}</button>`;
  list.hidden = false;
  list.innerHTML = introHTML(s0.id, s0.th, s0.methods.includes('cards'), pickSvc(s0.methods.includes('cards') && !(s0.packages || []).length ? sciOf('tarot').packages : (s0.packages || [])), '', s0.th);
  list.classList.add('fold');
  window.scrollTo({ top: 0 });
}
// หัวเรื่อง/คำอธิบาย/canonical เฉพาะศาสตร์ (ใช้กับ /world/<id>)
function setSciMeta(s) {
  const title = `${s.th} (${s.intl}) — หมอดู.com`;
  const desc = String(s.short || s.desc || '').slice(0, 160);
  const url = `https://www.mohdoo.com/world/${s.id}`;
  document.title = title;
  const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', desc);
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', desc);
  set('meta[property="og:url"]', 'content', url);
}
// ---------- คลิกทั้งหน้า ----------
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.closest('[data-back-intro]')) { render(); return; }
  const back = t.closest('[data-back]');
  if (back) {
    if (state.sub != null) go({ sub: null }); else go({ f: 'all', sub: null });
    return;
  }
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
if (q0.get('sci')) {
  // บนคอม (อยู่ในกรอบขวา) เลือกศาสตร์จากประเทศ: แสดงหน้าแนะนำเหมือนดูดวงตามประเภท · ศาสตร์ที่ยังไม่มีแพ็กเกจเปิดใช้หน้ารายละเอียดเดิม
  const s0 = sciOf(q0.get('sci'));
  if (s0 && state.mode === 'region' && !q0.get('opt')) showSciIntro(s0);
  else openDetail(q0.get('sci'), q0.get('opt') || '');
}
else if (q0.get('pkg')) openPackage(q0.get('pkg'));
