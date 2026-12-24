// ===== แท็บ “หมอดู”: รวมหมอดูบนแพลตฟอร์ม (ข้อมูลจริงจาก seers-data.js) =====

// แปลงข้อมูลดิบ → ศาสตร์ที่ใช้ (ชื่อประเภท) และหมวดที่เด่น (เรียงตามจำนวนประเภทที่ลงไว้)
// ข้อมูลตั้งต้นจาก seers-data.js · เมื่อเซิร์ฟเวอร์พร้อม แทนด้วยรายชื่อล่าสุดที่ผู้ดูแลแก้ในหลังบ้าน (loadSeerPrices)
const buildSeers = (list) => list.map((d) => {
  const types = [], count = {};
  d.cats.forEach((key) => {
    const [catId, idx] = key.split('|');
    const c = CATEGORIES.find((x) => x.id === catId);
    if (!c || !c.types[+idx]) return;
    types.push(c.types[+idx].name);
    count[c.name] = (count[c.name] || 0) + 1;
  });
  const strong = Object.keys(count).sort((a, b) => count[b] - count[a]);
  return { ...d, types, strong, catIds: [...new Set(d.cats.map((k) => k.split('|')[0]))] };
});
let SEERS = buildSeers(SEER_DATA);
// บนเว็บ: ส่งคำถามแล้วรอหมอดูตอบเป็นข้อความเท่านั้น (ราคามาตรฐาน)
// คุยสดแบบเรียลไทม์ (โทร / วิดีโอคอล) ใช้บนแอปหมอดู.com · ราคาตามที่หมอดูตั้งบนแพลตฟอร์มเดิม (1 เหรียญ = 1 บาท ชั่วคราว)
// ราคาถาม 1 เรื่อง: หมอดูแต่ละท่านตั้งเอง (จากระบบหลังบ้าน) · ยังไม่ตั้ง = ราคากลาง
let SEER_PRICES = {};
const seerPrice = (s) => SEER_PRICES[s.id] || CATEGORY_PRICE;
const seerTiers = (s) => [{ label: 'ถาม 1 เรื่อง (ตอบเป็นข้อความ)', price: seerPrice(s) }];
async function loadSeerPrices() {
  if (typeof serverReady !== 'undefined') await serverReady;
  if (!window.SERVER) return;
  try {
    const r = await srv('seers/prices');
    let changed = JSON.stringify(r.prices || {}) !== JSON.stringify(SEER_PRICES);
    SEER_PRICES = r.prices || {};
    if (Array.isArray(r.profiles) && JSON.stringify(r.profiles) !== JSON.stringify(SEERS.map(({ id, name, img, cats, callCoin, callMin }) => ({ id, name, img, cats, callCoin, callMin })))) {
      SEERS = buildSeers(r.profiles);
      changed = true;
    }
    if (changed && seersPanel.classList.contains('open')) renderSeers();
  } catch (_) {}
}
// เลือกหมอดูตาม “เรื่องที่อยากรู้” (แบบหมวดดวงที่เว็บดูดวงไทยนิยม: ความรัก การงาน การเงิน สุขภาพ …)
// แต่ละเรื่องจับคู่กับศาสตร์ที่ใช้อ่านเรื่องนั้นได้ดี → หมอดูที่มีศาสตร์เหล่านี้จะขึ้นในรายการ
const SEER_TOPICS = [
  ['ทั้งหมด', '✦', null],
  ['ดวงชะตาชีวิต', '🌟', ['astrology', 'palm-face', 'psychic']],
  ['ความรัก · คู่ครอง', '💞', ['cards', 'astrology', 'psychic']],
  ['การงาน · ธุรกิจ', '💼', ['astrology', 'numbers', 'cards']],
  ['การเงิน · โชคลาภ', '💰', ['numbers', 'fengshui', 'astrology']],
  ['สุขภาพ', '🌿', ['astrology', 'palm-face']],
  ['ครอบครัว', '👨‍👩‍👧', ['astrology', 'psychic', 'cards']],
  ['บ้าน · ฮวงจุ้ย', '🏯', ['fengshui', 'numbers']],
];
const topicCats = (name) => (SEER_TOPICS.find(([n]) => n === name) || [])[2];
// ชื่อที่ลูกค้าคุ้นเคย (ใช้ค้นหา เช่น พิมพ์ “เบอร์มือถือ” แล้วเจอหมอดูที่ดูหมายเลขโทรศัพท์)
const SKILL_LABEL = { 'หมายเลขโทรศัพท์': 'ดูเบอร์มือถือ', 'ชื่อ สกุล': 'ชื่อ-สกุล · เปลี่ยนชื่อ', 'เลขบัตรประชาชน': 'เลขบัตรประชาชน', 'ดูดวงลายมือ': 'ดูลายมือ', 'ลายเซ็น': 'ลายเซ็นมงคล', 'บ้านเลขที่': 'บ้านเลขที่มงคล', 'ใบไม้': 'เสี่ยงทายใบไม้' };
const skillLabel = (n) => SKILL_LABEL[n] || n;
const seerMatches = (s, f) => f === 'ทั้งหมด' || (topicCats(f) ? topicCats(f).some((c) => s.catIds.includes(c)) : s.types.includes(f));

// ไม่มีรูป / โหลดรูปไม่ได้ → แสดงอักษรแรกของชื่อแทน (ชื่อ/ลิงก์รูปแก้ได้จากหลังบ้าน จึงต้อง escape)
const seerInitial = (s) => esc([...String(s.name || '?')][0]);
// รูปโหลดไม่ได้ → แทนด้วยอักษรแรกของชื่อ (ฟังที่ document แทน onerror ในหน้า เพื่อให้ CSP ห้ามสคริปต์ในหน้าได้)
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img && img.tagName === 'IMG' && img.dataset.initial !== undefined && img.closest('.seer-av, .fig-art')) img.replaceWith(Object.assign(document.createElement('i'), { textContent: img.dataset.initial }));
}, true);
const seerAvatar = (s, cls = '') => s.img
  ? `<span class="seer-av photo ${cls}"><img src="${esc(s.img)}" alt="" loading="lazy" data-initial="${seerInitial(s)}"></span>`
  : `<span class="seer-av photo ${cls}"><i>${seerInitial(s)}</i></span>`;
// ศาสตร์ที่ตรงกับคำค้นหา → ขึ้นก่อนและเน้นสีทอง
const qHit = (t, q) => typeof q === 'string' && !!q && `${t} ${skillLabel(t)}`.toLowerCase().includes(q.toLowerCase());
const seerCard = (s, q = '') => `<button class="seer-row" data-seer="${s.id}">
    ${seerAvatar(s)}
    <span class="seer-txt"><b translate="no">${esc(s.name)}</b>
      <small>เด่นเรื่อง ${s.strong.join(', ')}</small>
      <span class="seer-sci">${[...s.types].sort((a, b) => qHit(b, q) - qHit(a, q)).map((t) => `<i class="${qHit(t, q) ? 'hit' : ''}">${esc(qHit(t, q) ? skillLabel(t) : t)}</i>`).join('')}</span></span>
    <span class="seer-price"><small>ถาม 1 เรื่อง</small>${seerPrice(s).toLocaleString('th-TH')} ฿</span>
  </button>`;

// หมอดู “ยืนเรียงกัน”: โค้งซุ้มภาพ + แท่นยืนเรืองแสง + ป้ายชื่อ (ใช้ทั้งแถวแนะนำและตารางทั้งหมด)
const seerHue = (s) => 250 + ([...String(s.id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 9) * 9; // โทนม่วง–ชมพู ต่างกันเล็กน้อยต่อคน
const seerFig = (s) => `<button class="fig" data-seer="${s.id}" style="--h:${seerHue(s)}">
    <span class="fig-art">${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy" data-initial="${seerInitial(s)}">` : `<i>${seerInitial(s)}</i>`}</span>
    <span class="fig-base" aria-hidden="true"></span>
    <b translate="no">${esc(s.name)}</b>
    <small>เด่นเรื่อง${esc(s.strong[0] || '')}</small>
    <em>${seerPrice(s).toLocaleString('th-TH')} ฿</em>
  </button>`;

// ---------- หน้าแท็บหมอดู ----------
let seerFilter = 'ทั้งหมด';
let seerQuery = '';
// จอคอม: กดแท็บ Video Call / ฝากข้อความ ในเมนูซ้าย → ฝั่งขวาอธิบายบริการก่อน ยังไม่แสดงรายชื่อหมอดู
const ALL_HIDE_SEERS = ['a8717d6e']; // หมอดูที่ไม่แสดงในหน้า “ดูหมอดูทั้งหมด” (Ittiphon)
let seerIntro = null; // 'call' | 'msg' | 'all' (ปุ่ม “ดูหมอดูทั้งหมด” → เฉพาะรูปหมอดูทุกท่าน) | null
const SEER_INTRO = {
  call: { icon: '📹', title: 'Video Call หมอดู', lead: 'โทรหรือวิดีโอคอลกับหมอดูแบบเรียลไทม์ ใช้ได้บนแอปเท่านั้น',
    steps: ['ดาวน์โหลดแอปหมอดู.com', 'เลือกหมอดูที่อยากคุยด้วย', 'โทรหรือวิดีโอคอลคุยสดกับหมอดู'] },
  msg: { icon: '💬', title: 'ฝากข้อความหมอดู', lead: 'พิมพ์คำถามแล้วรอหมอดูตอบเป็นข้อความ ไม่ต้องนัดเวลา',
    steps: ['เลือกหมอดูจากรายชื่อด้านซ้าย', 'เลือกแพ็กเกจและชำระเงิน', 'พิมพ์คำถามที่อยากรู้', 'หมอดูตอบกลับภายใน 24 ชั่วโมง'] },
};
function seerIntroHTML(kind) {
  const d = SEER_INTRO[kind];
  const app = (os, icon, label) => APP_LINKS[os]
    ? `<a class="app-dl" href="${APP_LINKS[os]}" target="_blank" rel="noopener"><span>${icon}</span>${label}</a>`
    : `<button type="button" class="app-dl" data-app-soon><span>${icon}</span>${label}</button>`;
  return `<article class="mk-detail mk-info seer-info">
    <header class="mi-hero">${seerSceneHTML(kind)}<h4>${d.title}</h4><p class="mk-lead">${d.lead}</p></header>
    <section class="mi-sec"><h5>ใช้งานอย่างไร</h5><ol class="mi-steps">${d.steps.map((t) => `<li>${t}</li>`).join('')}</ol></section>
    ${kind === 'call' ? `<div class="app-dls">${app('ios', '', 'App Store')}${app('android', '▶', 'Google Play')}</div>` : ''}
    <button type="button" class="btn-ghost" data-seer-all>ดูหมอดูทั้งหมด</button>
  </article>`;
}
function showSeerIntro(kind) {
  seerIntro = kind;
  closePanel('seerPanel');
  renderSeers();
  seersPanel.scrollTop = 0;
}
function renderSeers() {
  const body = seersPanel.querySelector('.panel-body');
  if (seerIntro && window.innerWidth >= 960) {
    const all = SEERS.filter((s) => !ALL_HIDE_SEERS.includes(s.id));
    body.innerHTML = seerIntro === 'all'
      ? `<div class="sec-head"><h3>หมอดูทั้งหมด</h3><span class="sec-note">${all.length} ท่าน</span></div><div class="fig-ranks fig-all">${all.map(seerFig).join('')}</div>`
      : seerIntroHTML(seerIntro);
    playSeerScene(body.querySelector('.contact-art'));
    return;
  }
  const featured = [...SEERS].sort((a, b) => b.types.length - a.types.length).slice(0, 6);
  const list = SEERS.filter((s) =>
    seerMatches(s, seerFilter) &&
    (!seerQuery || `${s.name} ${s.strong.join(' ')} ${s.types.join(' ')} ${s.types.map(skillLabel).join(' ')}`.toLowerCase().includes(seerQuery.toLowerCase())));
  const search = `<label class="seer-search"><span>🔍</span><input id="seerQ" type="search" aria-label="ค้นหาหมอดู" placeholder="ค้นหาหมอดู หรือเรื่องที่อยากดู เช่น ไพ่ทาโรต์ เบอร์มือถือ" value="${esc(seerQuery)}"></label>`;
  // กำลังค้นหา → แสดงผลลัพธ์ทันทีใต้ช่องค้นหา (ไม่ต้องเลื่อนหา)
  if (seerQuery) {
    body.innerHTML = `${search}
      <div class="sec-head"><h3>ผลการค้นหา “${esc(seerQuery)}”</h3><span class="sec-note">${list.length} ท่าน</span></div>
      <div class="fig-ranks">${list.length ? list.map(seerFig).join('')
        : `<div class="seer-noresult"><p>ไม่พบหมอดูที่ตรงกับ “${esc(seerQuery)}”</p><small>ลองค้นด้วยคำอื่น เช่น ความรัก ไพ่ทาโรต์ เบอร์มือถือ ชื่อ ฮวงจุ้ย</small>
          <button class="btn-ghost" data-clear-q>ดูหมอดูทั้งหมด</button></div>`}</div>`;
    bindSearch(body);
    return;
  }
  body.innerHTML = `
    ${search}

    <div class="sec-head"><h3>หมอดูแนะนำ ✦</h3><span class="sec-note">คัดมาให้คุณ</span></div>
    <div class="fig-stage">${featured.map(seerFig).join('')}</div>

    <div class="sec-head"><h3>เลือกตามศาสตร์</h3></div>
    <div class="cat-grid">${CATEGORIES.map((c) =>
      `<button class="cat" data-cat="${c.id}"><span class="cat-ico">${c.icon}</span><b>${c.name}</b><small>${c.desc}</small><em>${c.types.filter(typeOn).length} ประเภท ›</em></button>`).join('')}</div>

    <div class="sec-head"><h3>เลือกตามเรื่องที่อยากรู้</h3></div>
    <div class="strong-chips">${SEER_TOPICS.map(([f, icon]) => `<button class="chip-s ${f === seerFilter ? 'on' : ''}" data-strong="${f}"><span>${icon}</span>${f}</button>`).join('')}</div>

    <div class="sec-head"><h3>${seerFilter === 'ทั้งหมด' ? 'หมอดูทั้งหมด' : `หมอดูเรื่อง${skillLabel(seerFilter)}`}</h3><span class="sec-note">${list.length} ท่าน</span></div>
    <div class="fig-ranks">${list.length ? list.map(seerFig).join('') : '<p class="pf-empty">ไม่พบหมอดูที่ตรงกับการค้นหา</p>'}</div>
`;
  bindSearch(body);
}
function bindSearch(body) {
  const q = body.querySelector('#seerQ');
  q.addEventListener('input', () => {
    seerQuery = q.value.trim();
    const pos = q.selectionStart;
    renderSeers();
    const nq = seersPanel.querySelector('#seerQ');
    nq.focus(); nq.setSelectionRange(pos, pos);
  });
}
seersPanel.addEventListener('click', (e) => {
  const f = e.target.closest('[data-strong]');
  if (f) { seerFilter = f.dataset.strong; renderSeers(); return; }
  if (e.target.closest('[data-clear-q]')) { seerQuery = ''; renderSeers(); return; }
  if (e.target.closest('[data-seer-all]')) { seerIntro = 'all'; renderSeers(); seersPanel.scrollTop = 0; return; }
  if (e.target.closest('[data-app-soon]')) { toast('ลิงก์ดาวน์โหลดแอปหมอดู.com จะเปิดให้เร็ว ๆ นี้ ✦'); return; }
  const s = e.target.closest('[data-seer]');
  if (s) openSeer(s.dataset.seer);
});
$('tabSeers').addEventListener('click', () => { renderSeers(); loadSeerPrices(); });
renderSeers();
addEventListener('DOMContentLoaded', loadSeerPrices); // รอ server-sync.js โหลดก่อน

// ---------- โปรไฟล์หมอดู ----------
const seerPanel = makePanel('seerPanel', 'โปรไฟล์หมอดู');
seerPanel.style.zIndex = 20;
function openSeer(id) {
  const s = SEERS.find((x) => x.id === id);
  const tiers = seerTiers(s);
  // เด่นเรื่อง = หมวดที่ให้บริการ เรียงจากหมวดที่ถนัดหลายอย่างที่สุด · ใต้แต่ละหมวดบอกว่าดูอะไรได้
  const byCat = s.catIds.map((cid) => {
    const c = CATEGORIES.find((x) => x.id === cid);
    return { c, names: s.cats.filter((k) => k.startsWith(`${cid}|`)).map((k) => c.types[+k.split('|')[1]].name) };
  }).sort((x, y) => y.names.length - x.names.length)
    .map(({ c, names }) => `<div><dt>${c.icon} ${c.name}</dt><dd>${names.map((n) => `<span>${n}</span>`).join('')}</dd></div>`).join('');
  const app = (os, icon, label) => APP_LINKS[os] // ลิงก์ดาวน์โหลดแอปอยู่ที่ APP_LINKS ใน common.js
    ? `<a class="app-dl" href="${APP_LINKS[os]}" target="_blank" rel="noopener"><span>${icon}</span>${label}</a>`
    : `<button type="button" class="app-dl" data-app-soon><span>${icon}</span>${label}</button>`;
  // คอม: .seer-side (รูป+ปุ่มส่งคำถาม) อยู่ซ้าย · .seer-main (การ์ดรายละเอียด) อยู่ขวา · มือถือเรียงต่อกันตามเดิม
  seerPanel.querySelector('.panel-body').innerHTML = `
    <div class="seer-side">
    <div class="seer-hero">
      ${seerAvatar(s, 'xl')}
      <h3 translate="no">${esc(s.name)}</h3>
      <p>หมอดูบนแพลตฟอร์ม หมอดู.com · ${s.types.length} ศาสตร์</p>
    </div>
    <button class="btn-gold full" id="bookSeer">ส่งคำถามถึง <span translate="no">${esc(s.name)}</span> ›</button>
    <p class="pay-note">ชำระเงินด้วย QR แล้วพิมพ์คำถาม หมอดูจะตอบกลับเป็นข้อความภายใน 24 ชั่วโมง</p>
    </div>
    <div class="seer-main">
    <section class="seer-sec">
      <h4>บริการและราคา</h4>
      <ul class="seer-menu">${tiers.map((t) => `<li><div><b>${t.label}</b><small>หมอดูตอบกลับภายใน 24 ชั่วโมง</small></div><strong>${t.price.toLocaleString('th-TH')} ฿</strong></li>`).join('')}
        <li><div><b>คุยสด โทร / วิดีโอคอล${s.callCoin ? ` ${s.callMin} นาที` : ''}</b><small>ใช้ได้บนแอปหมอดู.com</small></div><strong>${s.callCoin ? `${s.callCoin.toLocaleString('th-TH')} ฿` : 'บนแอป'}</strong>
          <div class="app-dls">${app('ios', '', 'App Store')}${app('android', '▶', 'Google Play')}</div></li></ul>
    </section>
    <section class="seer-sec">
      <h4>เด่นเรื่อง</h4>
      <dl class="seer-skills">${byCat}</dl>
    </section>
    </div>`;
  const portrait = seerPanel.querySelector('.seer-hero img'); // รูปโปรไฟล์แสดงใหญ่ → ขอไฟล์ความละเอียดสูงกว่ารูปย่อในรายการ
  if (portrait) portrait.src = portrait.src.replace('tr=w-250', 'tr=w-720');
  seerPanel.querySelector('[data-app-soon]')?.closest('.app-dls').addEventListener('click', (e) => {
    if (e.target.closest('[data-app-soon]')) toast('ลิงก์ดาวน์โหลดแอปหมอดู.com จะเปิดให้เร็ว ๆ นี้ ✦');
  });
  seerPanel.querySelector('#bookSeer').addEventListener('click', () => startCheckout({
    key: `seer:${s.id}`, icon: '🔮', title: `ดูดวงกับ ${s.name}`, sub: `เด่นเรื่อง ${s.strong.join(' · ')}`,
    tiers, next: { kind: 'form', fields: ASK_FIELDS },
  }));
  openPanel('seerPanel');
}

// ---------- หน้า “รายชื่อหมอดู” ของแต่ละประเภท ----------
const _openType = openType;
openType = function (catId, idx) {
  _openType(catId, idx);
  const list = SEERS.filter((s) => s.cats.includes(`${catId}|${idx}`));
  const box = $('typeBody').querySelector('.empty-seers');
  if (box && list.length) {
    const wrap = document.createElement('div');
    wrap.className = 'seer-list';
    wrap.innerHTML = list.map(seerCard).join('');
    box.replaceWith(wrap);
  }
};
$('typeBody').addEventListener('click', (e) => {
  const s = e.target.closest('[data-seer]');
  if (s) openSeer(s.dataset.seer);
});
