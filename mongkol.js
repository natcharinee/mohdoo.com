// ===== แท็บ “มงคล”: 2 ส่วน → บริการมงคล (ทำบุญ · แก้ดวง) และ วัตถุมงคล (ร้านค้า) =====
// สัดส่วนตามแผนธุรกิจ: ดูดวง 80% · ขายของ 20% → ร้านค้าเป็นส่วนเสริมในแท็บนี้
// ราคาสินค้าเป็นราคาตัวอย่าง (ยังไม่มีสต็อกและระบบจัดส่งจริง)

// รายการสินค้าอยู่ใน shop-data.js (ใช้ร่วมกับเซิร์ฟเวอร์เพื่อคิดราคา)

const mongkolPanel = makePanel('mongkolPanel', 'มงคล');
const mongkolBody = mongkolPanel.querySelector('.panel-body');

let mkTab = 'service';
let mkDetail = null;   // หน้ารายละเอียดที่เปิดอยู่: 's:<บริการ>' หรือ 'p:<เลขที่สถานที่>'
function renderMongkol() {
  if (Date.now() - (renderMongkol.at || 0) > 60e3) { // โหลดสต๊อกใหม่ (ไม่เกินนาทีละครั้ง) แล้ววาดใหม่
    renderMongkol.at = Date.now();
    loadShopStock().then(() => { if (window.SERVER) renderMongkol(); });
  }
  const u = currentUser();
  const day = u && u.birthdate ? dayColorsOf(birthParts(u).date.getDay()) : null;
  const merit = SERVICES.filter((s) => s.group === 'merit' && !s.hidden);
  mongkolBody.innerHTML = `
    <div class="mk-switch" role="tablist" aria-label="มงคล">
      <button role="tab" data-mk="service" aria-selected="${mkTab === 'service'}"><span>🪷</span>บริการมงคล</button>
      <button role="tab" data-mk="items" aria-selected="${mkTab === 'items'}"><span>📿</span>วัตถุมงคล</button>
    </div>

    <section class="mk-sec" ${mkTab === 'service' ? '' : 'hidden'}>${mkDetail ? detailHTML(mkDetail) : `
      ${sceneArtHTML('merit')}
      <div class="mk-hero">
        <span class="mk-ico">🪷</span>
        <div><h3>บริการมงคล</h3><p>ทำบุญ ไหว้พระ สะเดาะเคราะห์ และแก้ปีชงแทนคุณ ทีมงานทำพิธีที่สถานที่จริง แล้วส่งรูปและวิดีโอยืนยัน</p></div>
      </div>
      <section class="mk-steps">
        <h4>ขั้นตอนการทำพิธีแทนคุณ</h4>
        <ol>
          <li><span class="ms-ico">📝</span><em>1</em><b>จองและแจ้งชื่อ</b><small>ใส่ชื่อผู้รับบุญ คำอธิษฐาน และเลือกสถานที่</small></li>
          <li><span class="ms-ico">🛕</span><em>2</em><b>ทีมทำพิธีแทนคุณ</b><small>ทำพิธีที่วัดหรือสถานที่จริงตามที่เลือก</small></li>
          <li><span class="ms-ico">📸</span><em>3</em><b>รับรูปและวิดีโอยืนยัน</b><small>ส่งให้ภายใน 3 วัน ดูได้ใน “ประวัติบริการมงคล”</small></li>
        </ol>
      </section>
      <div class="mk-lists">
      <div class="sec-head"><h3>ทำบุญ · แก้ดวงออนไลน์</h3><span class="sec-note">ค่าบริการ ${baht(SERVICE_PRICE)}</span></div>
      <div class="mk-grid">${merit.map((s) => `
        <article class="mk-card">
          <span class="mk-ci">${s.icon}</span>
          <b>${esc(s.name)}</b>
          <p>${esc(s.about)}</p>
          <button class="link" data-mkd="s:${s.id}">อ่านรายละเอียด</button>
          <button class="btn-gold" data-merit="${s.id}">จองพิธี ›</button>
        </article>`).join('')}</div>
      ${placesHTML()}
      </div>`}
    </section>

    <section class="mk-sec" ${mkTab === 'items' ? '' : 'hidden'}>
      ${shopOpen && SHOP_ITEMS.some((p) => p.id === shopOpen) ? '' : `
      ${sceneArtHTML('amulet')}
      <div class="mk-hero mk-plain">
        <div><h3>วัตถุมงคล</h3><p>เครื่องราง หินมงคล และของเสริมดวง เลือกสีและแบบตามวันเกิดของคุณ</p></div>
      </div>
      ${day ? `<div class="mk-day"><p>คุณเกิดวัน${day.day}</p><ul>${[['สีประจำวันเกิด', day.birth], ['สีเสริมการเงิน', day.money]]
        .map(([label, color]) => `<li><i style="background:${typeof HEX !== 'undefined' ? HEX[color] : 'var(--gold)'}"></i><span>${label}</span><b>สี${color}</b></li>`).join('')}</ul></div>` : ''}`}
      ${shopOpen && SHOP_ITEMS.find((p) => p.id === shopOpen) ? shopDetail(SHOP_ITEMS.find((p) => p.id === shopOpen), day) : `${shopListHTML(day)}`}
    </section>

    <button class="btn-ghost full mk-all" data-all>ดูบริการดูดวงทั้งหมด ›</button>
    <p class="pf-note">โหมดทดลอง · ยังไม่มีการเก็บเงินและจัดส่งจริง รายชื่อสถานที่เป็นตัวอย่าง รอยืนยันพาร์ทเนอร์</p>`;
  mongkolBody.querySelectorAll('.contact-art').forEach(playSceneArt);
}

// ---------- สถานที่ทำพิธี: แยกตามภาค + เรื่องที่อยากขอ (places-data.js) ----------
let plRegion = 'feat';   // 'feat' = วัดแนะนำ หรือ id ภาค
let plWish = 'all';
let plMore = false;
let plOpen = null;       // สถานที่ที่กำลังเลือกพิธี
const PL_SHOW = 12;
const RITUALS = [['merit', '🙏', 'ทำบุญแทน'], ['pray', '🛕', 'ไหว้พระแทน'], ['sadoh', '🕊️', 'สะเดาะเคราะห์'], ['pichong', '🏮', 'แก้ปีชง']];
// แสดงเฉพาะหมวดที่เป็นชื่อพิธี/ประเภทสถานที่ ไม่โฆษณาผลลัพธ์ (ความรัก โชคลาภ ความคุ้มครอง)
const NEUTRAL_WISHES = ['chong', 'relic', 'naga', 'charity'];
const wishOf = (id) => PLACE_WISHES.find((w) => w.id === id);
function placesHTML() {
  const inRegion = PLACES.filter((p) => (plRegion === 'feat' ? p.feat : p.region === plRegion));
  const list = inRegion.filter((p) => plWish === 'all' || p.tags.includes(plWish));
  const wishes = PLACE_WISHES.filter((w) => NEUTRAL_WISHES.includes(w.id) && inRegion.some((p) => p.tags.includes(w.id)));
  const shown = plMore ? list : list.slice(0, PL_SHOW);
  const chip = (attr, id, label, on, n) => `<button class="pl-chip ${on ? 'on' : ''}" ${attr}="${id}" aria-pressed="${on}">${label}${n != null ? `<em>${n}</em>` : ''}</button>`;
  const card = (p) => `<article class="pl-card ${plOpen === p.no ? 'open' : ''}">
      <div class="pl-top"><span class="pl-ico">${p.icon}</span>
        <div class="pl-name"><b>${esc(p.name)}</b><small>📍 ${esc(p.loc)}</small></div>
        ${p.feat ? '<span class="pl-feat">✦ แนะนำ</span>' : ''}</div>
      <p class="pl-deity"><span>องค์สักการะ</span>${esc(p.deity)}</p>
      <div class="pl-tags">${p.tags.filter((t) => NEUTRAL_WISHES.includes(t)).map((t) => `<span>${wishOf(t).icon} ${wishOf(t).name}</span>`).join('') || '<span>🙏 ไหว้พระ · ทำบุญ</span>'}</div>
      ${plOpen === p.no
        ? `<div class="pl-pick"><small>เลือกพิธีที่ให้ทีมทำแทนที่นี่</small><div>${RITUALS
            .filter(([id]) => id !== 'pichong' || p.tags.includes('chong'))
            .map(([id, icon, name]) => `<button class="btn-gold" data-pl-book="${p.no}|${id}">${icon} ${name}</button>`).join('')}</div>
            <button class="link" data-pl-open="">ยกเลิก</button></div>`
        : `<button class="link" data-mkd="p:${p.no}">อ่านรายละเอียด</button><button class="btn-ghost pl-book" data-pl-open="${p.no}">จองพิธีที่นี่ ›</button>`}
    </article>`;
  return `<section class="pl">
    <div class="sec-head"><h3>สถานที่ทำพิธี</h3><span class="sec-note">${PLACES.length} แห่งทั่วไทย</span></div>
    <p class="pl-lead">เลือกวัดหรือศาลที่อยากให้ทีมไปทำพิธีแทน แยกตามภาค</p>
    <div class="pl-regions">${chip('data-pl-region', 'feat', '✦ วัดเด่นแนะนำ', plRegion === 'feat')}${PLACE_REGIONS.map((r) =>
      chip('data-pl-region', r.id, `${r.icon} ${r.name}`, plRegion === r.id, PLACES.filter((p) => p.region === r.id).length)).join('')}</div>
    <div class="pl-wishes">${chip('data-pl-wish', 'all', 'ทุกเรื่อง', plWish === 'all')}${wishes.map((w) =>
      chip('data-pl-wish', w.id, `${w.icon} ${w.name}`, plWish === w.id)).join('')}</div>
    ${list.length ? `<div class="pl-grid">${shown.map(card).join('')}</div>` : '<p class="pf-empty">ยังไม่มีสถานที่สำหรับเรื่องนี้ในภาคนี้ ลองเลือกภาคอื่นดูนะคะ</p>'}
    ${!plMore && list.length > PL_SHOW ? `<button class="btn-ghost full pl-more" data-pl-more>ดูเพิ่มอีก ${list.length - PL_SHOW} แห่ง ›</button>` : ''}
    <p class="pf-note">ข้อมูลสถานที่เป็นความเชื่อของผู้ศรัทธา · ก่อนทำพิธี ทีมจะยืนยันเวลาเปิดและข้อกำหนดของสถานที่อีกครั้ง</p>
  </section>`;
}

// ---------- หน้ารายละเอียด: อธิบายบริการ/สถานที่ก่อนจอง (เปิดจากเมนูซ้ายหรือปุ่ม “อ่านรายละเอียด”) ----------
// เรื่องที่ไปขอพรเป็นความเชื่อของผู้ศรัทธา ต้องแสดงคู่กับข้อความไม่รับประกันผลเสมอ
const BELIEF_NOTE = 'เป็นความเชื่อและความศรัทธาส่วนบุคคล ไม่รับประกันผล';
const RITE_INFO = {
  merit: { lead: 'ไม่มีเวลาไปวัด ก็ทำบุญในชื่อของคุณได้',
    points: ['ระบุชื่อผู้รับบุญและคำอธิษฐานได้เอง', 'เลือกสถานที่เอง หรือให้ทีมเลือกให้', 'เลือกจำนวนเงินทำบุญได้ตามกำลังศรัทธา'],
    good: 'ทำบุญวันเกิด อุทิศส่วนกุศลให้ผู้ล่วงลับ หรือทำบุญให้คนที่คุณรัก',
    how: ['ตั้งจิตให้สงบ นึกถึงผู้ที่จะอุทิศบุญให้', 'กล่าวนะโม 3 จบ แล้วบอกชื่อ-นามสกุลของคุณ', 'ถวายสังฆทาน ภัตตาหาร หรือค่าน้ำค่าไฟวัด', 'กรวดน้ำอุทิศส่วนกุศล'] },
  pray: { lead: 'อยากไหว้วัดดังหรือพระธาตุที่อยู่ไกล ทีมไปแทนได้',
    points: ['เลือกวัด ศาล หรือพระธาตุได้จากรายชื่อสถานที่', 'กล่าวชื่อและคำอธิษฐานของคุณ', 'ได้รูปและวิดีโอยืนยัน'],
    good: 'คนที่เดินทางไม่สะดวก อยู่ต่างประเทศ หรืออยากไหว้ให้ครอบครัว',
    how: ['จุดธูปเทียนและถวายดอกไม้ตามธรรมเนียมของสถานที่', 'กล่าวนะโม 3 จบ', 'บอกชื่อ-นามสกุล วันเกิด และคำอธิษฐาน', 'กราบลา และทำบุญตามศรัทธา'] },
  sadoh: { lead: 'ช่วงที่รู้สึกติดขัด พิธีสะเดาะเคราะห์ช่วยให้ตั้งหลักและเริ่มใหม่อย่างสบายใจ',
    points: ['ดูวิธีที่เหมาะจากวันเดือนปีเกิดของคุณ', 'เช่น ปล่อยปลา ถวายสังฆทาน หรือทำบุญโลงศพ', 'ทีมทำพิธีให้ พร้อมหลักฐาน'],
    good: 'คนที่อยู่ในช่วงเปลี่ยนแปลง หรืออยากทำบุญเพื่อความสบายใจ',
    how: ['ตั้งจิตนึกถึงเรื่องที่อยากปล่อยวาง', 'กล่าวนะโม 3 จบ แล้วบอกชื่อ-นามสกุลของคุณ', 'ทำพิธีตามวิธีที่เหมาะกับดวง', 'แผ่เมตตาและกรวดน้ำ'] },
  pichong: { lead: 'ปีชงตามปีนักษัตร ไหว้แก้ตามธรรมเนียมจีนเพื่อความสบายใจตลอดปี',
    points: ['ไหว้ที่ศาลเจ้าหรือวัดจีน', 'ทีมเตรียมของไหว้และทำพิธีในชื่อของคุณ', 'ได้รูปและวิดีโอยืนยัน'],
    good: 'คนที่ปีนักษัตรชงหรือร่วมชงในปีนี้ และคนที่ไหว้เป็นประจำทุกต้นปี',
    how: ['เตรียมชื่อ วันเดือนปีเกิด และเวลาเกิด (ถ้าทราบ)', 'รับชุดไหว้ของศาล แล้วเขียนชื่อลงใบฝากดวง', 'ไหว้องค์ไท้ส่วย ขอให้คุ้มครองตลอดปี', 'ปัดตัวด้วยใบฝากดวง แล้วฝากไว้ตามธรรมเนียมศาล'] },
};
// แนวทางไหว้ตามประเภทสถานที่
const PLACE_HOW = {
  hindu: { offer: 'ดอกไม้ ผลไม้ ขนมหวาน และน้ำสะอาด ไม่ถวายเนื้อสัตว์',
    how: ['ล้างมือ ตั้งจิตให้สงบ', 'จุดธูปเทียนเฉพาะจุดที่สถานที่อนุญาต', 'กล่าวบูชาองค์เทพ บอกชื่อและคำอธิษฐาน', 'ลาของไหว้ตามธรรมเนียมของสถานที่'] },
  chinese: { offer: 'ธูป เทียน น้ำมันตะเกียง ผลไม้ และกระดาษไหว้ตามชุดของศาล',
    how: ['ไหว้ฟ้าดินหน้าศาลก่อน', 'ไหว้องค์ประธาน แล้ววนไหว้ตามลำดับหมายเลขของศาล', 'บอกชื่อ วันเกิด และคำอธิษฐาน', 'เติมน้ำมันตะเกียงและทำบุญตามศรัทธา'] },
  thai: { offer: 'ดอกไม้ ธูป 3 ดอก เทียน 1 คู่ และทองคำเปลว (ถ้าสถานที่อนุญาต)',
    how: ['แต่งกายสุภาพ ถอดรองเท้าก่อนเข้าอาคาร', 'กล่าวนะโม 3 จบ', 'บอกชื่อ-นามสกุลและคำอธิษฐาน', 'กราบ 3 ครั้ง แล้วทำบุญตามศรัทธา'] },
};
const placeKind = (p) => PLACE_HINDU_RE.test(p.deity) ? 'hindu' : p.tags.includes('chong') || PLACE_CHINESE_RE.test(p.name) ? 'chinese' : 'thai';
const beliefOf = (p) => String(p.good || '').replace(PLACE_NOTE_RE, '');
const detailList = (items, tag, cls) => `<${tag} class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</${tag}>`;
const detailSec = (title, body, cls = '') => `<section class="mi-sec ${cls}"><h5>${title}</h5>${body}</section>`;
// art = ชื่อฉากเคลื่อนไหวใน scene-art.js · ไม่มีฉาก (เช่นบริการที่ผู้ดูแลเพิ่มเอง) → ใช้ไอคอน
const detailHero = (icon, title, lead, art) => `<header class="mi-hero">${ART_SCENES[art] ? sceneArtHTML(art) : `<span class="mk-ci mi-medal">${icon}</span>`}<h4>${esc(title)}</h4><p class="mk-lead">${lead}</p></header>`;
const detailPrice = () => `<p class="mk-price"><span>ค่าบริการ</span> <b>${baht(SERVICE_PRICE)}</b></p>`;
function detailHTML(key) {
  const [kind, id] = key.split(':');
  const back = '<button class="link mk-back" data-mkd="">‹ กลับไปหน้ารวมบริการมงคล</button>';
  if (kind === 's') {
    const s = SERVICES.find((x) => x.id === id), info = RITE_INFO[id];
    if (!s || !info) return back;
    return `<article class="mk-detail mk-info">${back}
      ${detailHero(s.icon, s.name, esc(info.lead), `s-${s.id}`)}
      <p class="mi-intro">${esc(s.about)}</p>
      ${detailSec('จุดเด่น', detailList(info.points, 'ul', 'mi-points'))}
      ${detailSec('เหมาะกับใคร', `<p>${esc(info.good)}</p>`)}
      ${detailSec('ไหว้อย่างไร', detailList(info.how, 'ol', 'mi-steps'))}
      <section class="mi-book">
        <h5>สิ่งที่คุณได้รับ</h5><p>${esc(s.get)}</p>
        ${s.note ? `<p class="mi-small">${esc(s.note)}</p>` : ''}
        ${detailPrice()}
        <button class="btn-gold full" data-merit="${s.id}">จองพิธี ›</button>
        <p class="mi-small">${BELIEF_NOTE}</p>
      </section></article>`;
  }
  const p = PLACES.find((x) => x.no === +id);
  if (!p) return back;
  const how = PLACE_HOW[placeKind(p)], region = PLACE_REGIONS.find((r) => r.id === p.region);
  return `<article class="mk-detail mk-info">${back}
    ${detailHero(p.icon, p.name, `📍 ${esc(p.loc)} · ${esc(region.name)}`)}
    <dl class="mi-facts">
      <div><dt>องค์สักการะ</dt><dd>${esc(p.deity)}</dd></div>
      <div><dt>ผู้ศรัทธานิยมมาเรื่อง</dt><dd>${esc(beliefOf(p))}</dd></div>
      <div><dt>ของไหว้</dt><dd>${esc(how.offer)}</dd></div>
    </dl>
    ${detailSec('ไหว้อย่างไร', `${detailList(how.how, 'ol', 'mi-steps')}<p class="mi-small">แนวทางทั่วไป ควรทำตามข้อกำหนดของสถานที่</p>`)}
    <section class="mi-book">
      <h5>ให้ทีมทำแทนที่นี่</h5>
      <p>ทีมไปทำพิธีที่สถานที่จริง แล้วส่งรูปและวิดีโอยืนยันภายใน 3 วัน</p>
      ${detailPrice()}
      <div class="mk-rites">${RITUALS.filter(([r]) => r !== 'pichong' || p.tags.includes('chong'))
        .map(([r, icon, name]) => `<button class="btn-gold" data-pl-book="${p.no}|${r}">${icon} ${name}</button>`).join('')}</div>
      <p class="mi-small">${BELIEF_NOTE}</p>
    </section></article>`;
}
function showMkDetail(key) {
  mkTab = 'service';
  mkDetail = key || null;
  renderMongkol();
  mongkolPanel.scrollTop = 0;
  mongkolBody.scrollTop = 0;
}

// สต๊อกจากระบบหลังบ้าน (ไม่มีในรายการ = ไม่จำกัด) · โหมดทดลองไม่มีสต๊อก
let shopStock = {};
async function loadShopStock() {
  if (typeof serverReady !== 'undefined') await serverReady;
  if (!window.SERVER) return shopStock;
  try { shopStock = (await srv('shop/stock')).stock || {}; } catch (_) {}
  return shopStock;
}
const stockBadge = (p) => {
  const q = shopStock[p.id];
  if (p.digital || q == null) return '';
  return q > 0 && q <= 5 ? `<em class="mk-stock">เหลือ ${q} ชิ้น</em>` : ''; // หมดแล้ว → ปุ่มขึ้น “สินค้าหมด” แทน
};
// รูปสินค้าโหลดไม่ได้ → แสดงไอคอนอีโมจิแทน (ฟังที่ document แทน onerror ในหน้า เพื่อให้ CSP ห้ามสคริปต์ในหน้าได้)
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img && img.tagName === 'IMG' && img.dataset.fallback !== undefined && img.closest('.mk-pi')) img.replaceWith(document.createTextNode(img.dataset.fallback));
}, true);

// ---- สินค้า: การ์ด · หน้ารายละเอียด (รูปหลายรูป + ตัวเลือก) ----
let shopCat = '';       // '' = หน้าแนะนำหมวด (ยังไม่แสดงสินค้า)
let shopOpen = null, shopPick = {}; // shopPick: { [groupId]: valueId } ของสินค้าที่เปิดอยู่
const hasOpts = (p) => (p.options || []).some((g) => g.values && g.values.length);
const stockOfKey = (p, key) => (p.digital ? null : shopStock[key ? `${p.id}:${key}` : p.id] ?? null);
const priceRange = (p) => {
  const v = shopVariants(p).filter((x) => !x.off);
  if (!v.length) return baht(p.price);
  const lo = Math.min(...v.map((x) => x.price)), hi = Math.max(...v.map((x) => x.price));
  return lo === hi ? baht(lo) : `${baht(lo)} – ${baht(hi)}`;
};
const variantSoldOut = (p, v) => v.off || stockOfKey(p, v.key) === 0;
// จุดเด่นของแต่ละหมวด (บอกลักษณะสินค้า ไม่อ้างผลลัพธ์)
const SHOP_ABOUT = {
  other: { has: 'สินค้าอื่น ๆ ที่เพิ่มเข้ามาใหม่', good: 'รายการใหม่ของร้าน' },
  bracelet: { has: 'กำไลหินสีหลายชนิด หยก และสายสิญจน์ถักข้อมือ', good: 'มีเส้นที่เลือกสีหินตามวันเกิดให้อัตโนมัติ ใส่ได้ทุกวันและใส่ซ้อนกันได้' },
  charm: { has: 'เหรียญพกติดตัว จี้ พวงกุญแจ ตลับใบฝากดวง และกระดิ่งห้อยกระเป๋า', good: 'ชิ้นเล็ก พกง่าย มีลายให้เลือกทั้งองค์เทพ พญานาค ดอกบัว และปีนักษัตร' },
  worship: { has: 'ชุดธูปเทียน ดอกบัวพับ ชุดไหว้องค์เทพ ของไหว้แก้ปีชง และเทียนไฟฟ้า', good: 'จัดมาเป็นชุดตามองค์ที่ไหว้ ไม่ต้องหาของเองทีละอย่าง' },
  cloth: { has: 'ผ้ายันต์ ผ้าแขวนผนัง ถุงผ้าใส่ของ ผ้าปูโต๊ะหมู่ และผ้าพันคอลายดวงดาว', good: 'ลายไทยและลายดวงดาว ใช้แขวน พก หรือจัดโต๊ะบูชาได้' },
  decor: { has: 'องค์พระพิฆเนศ พญานาค แมวกวัก ลูกแก้ว กระถางธูป และโมบายกระดิ่งลม', good: 'ของแต่งชิ้นกะทัดรัดสำหรับโต๊ะทำงาน หน้าร้าน หรือมุมพระที่บ้าน' },
  car: { has: 'ที่ห้อยกระจกมองหลัง สติกเกอร์ยันต์ และฐานตั้งพระหน้ารถ', good: 'วัสดุไม่เหี่ยวไม่ช้ำง่าย มีฐานกันลื่นสำหรับตั้งหน้ารถ' },
  digital: { has: 'วอลเปเปอร์มือถือและคอมพิวเตอร์ ภาพองค์เทพ การ์ดอวยพร และปฏิทินสีประจำวัน', good: 'ได้เป็นไฟล์ ไม่ต้องรอจัดส่ง ปรับสีตามวันเกิดได้' },
};
const shopCats = () => (SHOP_ITEMS.some((p) => !p.cat && !p.hidden) ? [...SHOP_CATS, { id: 'other', icon: '🎁', name: 'อื่น ๆ' }] : SHOP_CATS);
function shopOverviewHTML() {
  const count = (id) => SHOP_ITEMS.filter((p) => !p.hidden && (p.cat || 'other') === id).length;
  return `<div class="mk-about">${shopCats().filter((c) => count(c.id)).map((c) => {
    const about = SHOP_ABOUT[c.id] || SHOP_ABOUT.other;
    return `
    <section class="mk-kind" data-shop-cat="${c.id}">
      <span class="mk-ci mk-kind-ico">${c.icon}</span>
      <div class="mk-kind-body"><h4>${esc(c.name)}</h4><p>${esc(about.has)}</p>
        <p class="mk-kind-good"><b>เด่นเรื่อง</b><span>${esc(about.good)}</span></p>
        <button class="link" data-shop-cat="${c.id}">ดูสินค้าในหมวดนี้ ›</button></div>
    </section>`;
  }).join('')}</div>`;
}
function shopListHTML(day) {
  if (!shopCat) return shopOverviewHTML();
  const all = SHOP_ITEMS.filter((p) => !p.hidden);
  const list = all.filter((p) => (p.cat || 'other') === shopCat);
  const chip = (c) => `<button class="pl-chip ${shopCat === c.id ? 'on' : ''}" data-shop-cat="${c.id}" aria-pressed="${shopCat === c.id}">${c.icon} ${c.name}<em>${all.filter((p) => (p.cat || 'other') === c.id).length}</em></button>`;
  return `<button class="link mk-back" data-shop-cat="">‹ กลับไปหน้าแนะนำวัตถุมงคล</button>
    <div class="pl-regions mk-cats">${shopCats().map(chip).join('')}</div>
    <div class="sec-head"><h3>สินค้าในหมวด</h3><span class="sec-note">ราคาตัวอย่าง</span></div>
    <div class="mk-shop">${list.map((p) => shopCard(p, day)).join('')}</div>`;
}
function showShopItem(id) {
  mkTab = 'items';
  shopOpen = id || null;
  const item = SHOP_ITEMS.find((p) => p.id === id);
  if (item) shopCat = item.cat || 'other'; // ปุ่มกลับจะพาไปรายการของหมวดเดียวกัน
  shopPick = {};
  renderMongkol();
  mongkolPanel.scrollTop = 0;
  mongkolBody.scrollTop = 0;
}
function shopCard(p, day) {
  const imgs = shopImages(p), opts = hasOpts(p);
  const allOut = opts ? shopVariants(p).every((v) => variantSoldOut(p, v)) : !p.digital && shopStock[p.id] === 0;
  const detail = opts || imgs.length > 1;
  return `<article class="mk-item">
    <button type="button" class="mk-pi" data-shop-open="${p.id}" aria-label="${esc(p.name)}">${imgs[0] ? `<img src="${esc(imgs[0])}" alt="" loading="lazy" width="84" height="84" data-fallback="${esc(p.icon)}">` : p.icon}</button>
    <div class="mk-it"><b>${esc(p.name)}</b><small>${esc(p.personal && day ? `${p.desc} · ของคุณ: สี${day.birth}` : p.desc)}</small>${imgs.length > 1 ? `<small class="mk-more">${imgs.length} รูป</small>` : ''}</div>
    <div class="mk-buy"><b>${priceRange(p)}</b>${opts ? '' : stockBadge(p)}<button class="btn-ghost" ${detail ? `data-shop-open="${p.id}"` : `data-shop="${p.id}"`} ${allOut ? 'disabled' : ''}>${allOut ? 'สินค้าหมด' : opts ? 'เลือกแบบ' : detail ? 'ดูรูป' : 'สั่งซื้อ'}</button></div>
  </article>`;
}
// เลือกแบบที่ผูกรูปไว้ → เลื่อนแกลเลอรีไปที่รูปนั้น (หลังวาดหน้าใหม่)
function showVariantImage() {
  const gal = mongkolBody.querySelector('.mk-gal'), w = gal && gal.querySelector('[data-want]');
  if (gal && w) gal.scrollLeft = gal.clientWidth * +w.dataset.gal;
}
function pickedVariant(p) {
  const groups = (p.options || []).filter((g) => g.values && g.values.length);
  if (!groups.length || groups.some((g) => !shopPick[g.id])) return null;
  const key = groups.map((g) => shopPick[g.id]).join('.');
  return shopVariants(p).find((v) => v.key === key) || null;
}
function shopDetail(p, day) {
  const groups = (p.options || []).filter((g) => g.values && g.values.length);
  const picked = groups.map((g) => g.values.find((x) => x.id === shopPick[g.id])).filter(Boolean);
  // เลือกสีแล้ว: รูปที่ผู้ดูแลใส่ให้ค่านั้นมาก่อน ไม่มีจึงใช้ภาพตัวอย่างตามสี
  const colorArt = picked.some((x) => x.img) ? '' : picked.map((x) => shopColorArt(p, x.label)).find(Boolean);
  const imgs = colorArt ? [colorArt] : shopImages(p);
  const v = pickedVariant(p);
  const q = v ? stockOfKey(p, v.key) : groups.length ? null : stockOfKey(p, '');
  const out = v ? variantSoldOut(p, v) : !groups.length && q === 0;
  const chips = groups.map((g) => `<fieldset class="mk-opt"><legend>${esc(g.name)}</legend><div>${g.values.map((x) => {
    // ค่านี้ปิดขายทั้งหมด/ของหมดทุกแบบที่มีค่านี้ → ทำเป็นสีจาง กดไม่ได้
    const dead = shopVariants(p).filter((y) => y.ids.includes(x.id)).every((y) => variantSoldOut(p, y));
    return `<button type="button" class="mk-chip ${shopPick[g.id] === x.id ? 'on' : ''}" data-shop-pick="${g.id}|${x.id}" aria-pressed="${shopPick[g.id] === x.id}" ${dead ? 'disabled' : ''}>${esc(x.label)}</button>`;
  }).join('')}</div></fieldset>`).join('');
  const shownImg = (v && v.img) || (picked.find((x) => x.img) || {}).img || '';
  const related = SHOP_ITEMS.filter((x) => !x.hidden && x.id !== p.id && (x.cat || 'other') === (p.cat || 'other')).slice(0, 8);
  return `<article class="mk-detail mk-pdp">
    <button class="link mk-back" data-shop-open="">‹ กลับไปรายการสินค้า</button>
    <div class="mk-pdp-media">
    ${imgs.length ? `<div class="mk-gal" tabindex="0" aria-label="รูปสินค้า ${imgs.length} รูป">${imgs.map((u, i) => `<img src="${esc(u)}" alt="${esc(p.name)} รูปที่ ${i + 1}" ${i ? 'loading="lazy"' : ''} data-gal="${i}" ${shownImg === u ? 'data-want="1"' : ''}>`).join('')}</div>
      ${imgs.length > 1 ? `<div class="mk-thumbs">${imgs.map((u, i) => `<button type="button" data-shop-img="${i}" aria-label="ดูรูปที่ ${i + 1}"><img src="${esc(u)}" alt="" width="44" height="44" loading="lazy"></button>`).join('')}</div>` : ''}`
      : `<div class="mk-noimg">${p.icon}</div>`}
    </div>
    <div class="mk-pdp-info">
    <h4>${esc(p.name)}</h4><p class="mk-desc">${esc(p.personal && day ? `${p.desc} · ของคุณ: สี${day.birth}` : p.desc)}</p>
    ${chips}
    <p class="mk-price"><b>${v ? baht(v.price) : priceRange(p)}</b>${q != null && q > 0 && q <= 5 ? `<em class="mk-stock">เหลือ ${q} ชิ้น</em>` : ''}${out ? '<em class="mk-stock">หมด</em>' : ''}</p>
    ${v ? `<p class="mk-sel">เลือก: ${esc(v.label)}</p>` : groups.length ? '<p class="mk-sel">เลือกให้ครบทุกตัวเลือกก่อนสั่งซื้อ</p>' : ''}
    <button class="btn-gold full" data-shop="${p.id}" ${out || (groups.length && !v) ? 'disabled' : ''}>${out ? 'สินค้าหมด' : 'สั่งซื้อ'}</button>
    <p class="mk-ship">${p.digital ? 'ชำระแล้วแจ้งรายละเอียด · ทีมส่งไฟล์ให้ภายใน 24 ชั่วโมง' : 'ชำระแล้วกรอกที่อยู่จัดส่ง · ร้านจัดส่งภายใน 3–5 วันทำการ'} · <a href="refund.html" target="_blank" rel="noopener">นโยบายคืนเงิน</a></p>
    </div>
    ${related.length ? `<section class="mk-rel"><h5>สินค้าอื่นในหมวดนี้</h5><ul>${related.map((x) => {
      const img = shopImages(x)[0];
      return `<li><button type="button" data-shop-open="${x.id}">${img ? `<img src="${esc(img)}" alt="" width="160" height="160" loading="lazy">` : `<span class="mk-rel-ico">${x.icon}</span>`}<span>${esc(x.name)}</span><b>${priceRange(x)}</b></button></li>`;
    }).join('')}</ul></section>` : ''}
  </article>`;
}
function shopItem(p, variant) {
  const u = currentUser();
  const day = u && u.birthdate ? dayColorsOf(birthParts(u).date.getDay()) : null;
  return {
    key: `shop:${p.id}`, icon: p.icon, title: p.name,
    img: (variant && (variant.img || shopColorArt(p, variant.label))) || shopImages(p)[0] || '',
    sub: p.personal && day ? `${p.desc} · สีของคุณ: สี${day.birth}` : p.desc,
    tiers: [{ label: (p.digital ? '1 ไฟล์' : 'ราคาต่อชิ้น') + (variant ? ` · ${variant.label}` : ''), price: variant ? variant.price : p.price }],
    variant: variant ? { key: variant.key, label: variant.label } : undefined, stockKey: variant ? `${p.id}:${variant.key}` : p.id,
    qtyPick: !p.digital, shopId: p.id, // เลือกจำนวนได้ (ไม่เกินสต๊อกจากระบบหลังบ้าน)
    ship: !p.digital, shop: true, // จ่ายแล้วกรอกที่อยู่จัดส่งทันที
    next: { kind: 'form', fields: p.digital ? [{ name: 'note', label: 'ขอเพิ่มเติม (ถ้ามี)', type: 'textarea', placeholder: 'เช่น อยากได้โทนสีม่วง' }] : SHIP_FIELDS },
    done: p.digital
      ? { ...AFTER.shop, text: 'ทีมจะส่งไฟล์ให้ภายใน 24 ชั่วโมงใน “ประวัติการซื้อสินค้า”', steps: ['รับคำสั่งซื้อ', 'ออกแบบตามสีมงคลของคุณ', 'ส่งไฟล์ให้ดาวน์โหลด'] }
      : AFTER.shop,
  };
}

mongkolBody.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-mk]');
  if (tab) { mkTab = tab.dataset.mk; mkDetail = null; shopOpen = null; shopCat = ''; renderMongkol(); return; }
  const md = e.target.closest('[data-mkd]');
  if (md) { showMkDetail(md.dataset.mkd); return; }
  const m = e.target.closest('[data-merit]');
  if (m) { startCheckout(itemFromService(m.dataset.merit)); return; }
  const s = e.target.closest('[data-shop]');
  if (s) { const p = SHOP_ITEMS.find((x) => x.id === s.dataset.shop); startCheckout(shopItem(p, hasOpts(p) ? pickedVariant(p) : null)); return; }
  const sc = e.target.closest('[data-shop-cat]');
  if (sc) { shopCat = sc.dataset.shopCat; renderMongkol(); mongkolBody.querySelector('.mk-about, .mk-cats').scrollIntoView({ block: 'nearest' }); return; }
  const so = e.target.closest('[data-shop-open]');
  if (so) { shopOpen = so.dataset.shopOpen || null; shopPick = {}; renderMongkol(); mongkolPanel.scrollTop = 0; mongkolBody.scrollTop = 0; return; }
  const sp = e.target.closest('[data-shop-pick]');
  if (sp) { const [g, v] = sp.dataset.shopPick.split('|'); shopPick[g] = shopPick[g] === v ? undefined : v; renderMongkol(); showVariantImage(); return; }
  const si = e.target.closest('[data-shop-img]');
  if (si) { const gal = mongkolBody.querySelector('.mk-gal'); if (gal) gal.scrollTo({ left: gal.clientWidth * +si.dataset.shopImg, behavior: 'smooth' }); return; }
  if (e.target.closest('[data-all]')) openFrame('services.html');
  const rg = e.target.closest('[data-pl-region]');
  if (rg) { plRegion = rg.dataset.plRegion; plWish = 'all'; plMore = false; plOpen = null; renderMongkol(); return; }
  const wi = e.target.closest('[data-pl-wish]');
  if (wi) { plWish = wi.dataset.plWish; plMore = false; plOpen = null; renderMongkol(); return; }
  if (e.target.closest('[data-pl-more]')) { plMore = true; renderMongkol(); return; }
  const op = e.target.closest('[data-pl-open]');
  if (op) { plOpen = op.dataset.plOpen ? +op.dataset.plOpen : null; renderMongkol(); return; }
  const bk = e.target.closest('[data-pl-book]');
  if (bk) {
    const [no, svc] = bk.dataset.plBook.split('|');
    const p = PLACES.find((x) => x.no === +no);
    const item = itemFromService(svc);
    if (p && item) startCheckout({ ...item, sub: `${item.sub || ''} · ${p.name}`, preset: { place: placeLabel(p) } });
  }
});

function openMongkol() {
  mkDetail = null;
  shopOpen = null;
  shopCat = '';
  closeAllPanels();
  setActiveTab('services');
  renderMongkol();
  openPanel('mongkolPanel');
}
$('tabMongkol').addEventListener('click', openMongkol);
