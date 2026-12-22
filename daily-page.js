// ===== หน้าดวงวันนี้: /daily · /daily/<ราศี> (เช่น /daily/aries) · /daily/born-<วัน> (เช่น /daily/born-mon) =====
// ข้อมูลจาก /api/v1/daily (คำนวณฝั่งเซิร์ฟเวอร์ lib/calc/daily.js · แคชถึงเที่ยงคืน) · เป็นปลายทางของลิงก์ "อ่านดวงเต็ม" จากพาร์ทเนอร์
// ข้อความดวงมาจากเซิร์ฟเวอร์เป็นภาษาที่เลือกแล้ว · ป้ายบนหน้าเขียนเป็นไทย แล้ว i18n.js แปลให้
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lang = window.LANG || 'th';
  const slug = (location.pathname.match(/^\/daily\/([a-z-]+)\/?$/) || [])[1] || '';
  const q = new URLSearchParams(location.search).get('date') || '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : '';
  const AREAS = [['work', 'การงาน'], ['money', 'การเงิน'], ['love', 'ความรัก'], ['health', 'สุขภาพ']];

  // หัวเรื่อง/คำอธิบาย/canonical เฉพาะราศีหรือวันเกิด (ตั้งทันที ไม่รอข้อมูลดวง)
  const meta = window.dailyMeta?.(slug);
  if (meta) {
    const set = (sel, attr, value) => document.querySelector(sel)?.setAttribute(attr, value);
    const url = `https://www.mhodoo.com/daily/${slug}`;
    if (lang === 'th') {
      document.title = meta.title;
      set('meta[name="description"]', 'content', meta.description);
      set('meta[property="og:title"]', 'content', meta.title);
      set('meta[property="og:description"]', 'content', meta.description);
    }
    set('link[rel="canonical"]', 'href', url);
    set('meta[property="og:url"]', 'content', url);
  }

  const stars = (n) => `<span class="dl-stars" aria-label="${n}/5"><b>${'★'.repeat(n)}</b><i>${'★'.repeat(5 - n)}</i></span>`;
  const sw = (d, c) => `<span class="dl-sw"><i style="background:${esc(d.colors[c]?.hex)}"></i>${esc(d.colors[c]?.name || c)}</span>`;
  const thDate = (s, long) => new Date(`${s}T12:00:00+07:00`).toLocaleDateString('th-TH', long
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' }
    : { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Bangkok' });

  function card(d, x, href, sub) {
    return `<a class="dl-card${href === location.pathname ? ' on' : ''}" href="${href}">
      <span class="dl-card-h"><b>${esc(x.name)}</b>${sub ? `<small>${sub}</small>` : ''}</span>
      <span class="dl-mini">${AREAS.map(([k, label]) => `<span><small>${label}</small>${stars(x.scores[k])}</span>`).join('')}</span>
      <span class="dl-teaser">${esc(x.teaser)}</span>
      <span class="dl-more">อ่านต่อ ›</span></a>`;
  }

  function focus(d, x, kind) {
    const el = $('focus');
    el.hidden = false;
    el.innerHTML = `<h2>${lang === 'th' ? `${kind === 'sign' ? 'ราศี' : 'คนเกิดวัน'}${esc(x.name)}` : `${kind === 'sign' ? '' : '<span>เกิดวัน</span> '}${esc(x.name)}`}</h2>
      <p class="dl-mood">${esc(x.mood)}</p>
      <ul class="dl-scores">${AREAS.map(([k, label]) => `<li><span>${label}</span>${stars(x.scores[k])}</li>`).join('')}</ul>
      <p class="dl-full">${esc(x.full)}</p>
      <div class="dl-lucky">
        <div><small>สีมงคล</small><p>${x.luckyColors.map((c) => sw(d, c)).join('') || '-'}</p></div>
        <div><small>เลขนำโชค</small><p class="dl-nums">${x.luckyNumbers.map((n) => `<span>${n}</span>`).join('')}</p></div>
      </div>
      <p class="dl-cta"><a class="btn-gold" href="/">ดูดวงเฉพาะคุณจากวันเวลาเกิด</a><a class="btn-ghost" href="/daily#${kind === 'sign' ? 'signs' : 'born'}">ดูดวงอื่นวันนี้</a></p>`;
    document.title = `${$('focus').querySelector('h2').textContent} · ดวงวันนี้ — หมอดู.com`;
  }

  function render(d) {
    $('dailyStatus').hidden = true;
    $('dailyDate').textContent = thDate(d.date, true);
    const c = d.dayColors;
    // สีตามทักษาของวันนี้ (เดช ศรี บริวาร มนตรี อายุ กาลกิณี) · วันพุธมีสีของพุธกลางคืน (หลัง 18:00 น.) เพิ่ม
    const SLOTS = [['work', 'เสริมการงาน'], ['money', 'เสริมการเงิน'], ['love', 'เสริมความรัก'], ['patron', 'ผู้ใหญ่อุปถัมภ์'], ['health', 'เสริมสุขภาพ'], ['avoid', 'สีที่ควรเลี่ยง']];
    const row = (cs) => SLOTS.filter(([k]) => cs[k]).map(([k, label]) => `<li class="${k === 'avoid' ? 'avoid' : ''}"><small>${label}</small>${cs[k].map((x) => sw(d, x)).join('')}</li>`).join('');
    $('colorsBody').innerHTML = row(c) + (d.dayColorsNight ? `<li class="dl-night"><small>พุธกลางคืน (หลัง 18:00 น.)</small></li>${row(d.dayColorsNight)}` : '');
    $('signsBody').innerHTML = d.bySign.map((s) => card(d, s, `/daily/${s.sign}`)).join('');
    $('bornBody').innerHTML = d.byWeekday.map((w) => card(d, w, `/daily/born-${w.weekday}`, `ทักษา: ${esc(w.taksa)}`)).join('');
    $('auspBody').innerHTML = d.auspicious.length
      ? d.auspicious.map((a) => `<li id="d-${a.date}"><b>${thDate(a.date)}</b><span class="dl-tags">${a.purposes.map((p) => `<em>${esc(d.purposes[p])}</em>`).join('')}</span><small>${esc(a.note)}</small></li>`).join('')
      : '<li>ช่วง 30 วันนี้ไม่มีวันที่ผ่านเกณฑ์วันมงคลทั่วไป</li>';
    const sign = d.bySign.find((s) => s.sign === slug);
    const born = slug.startsWith('born-') && d.byWeekday.find((w) => `born-${w.weekday}` === slug);
    if (sign) focus(d, sign, 'sign');
    else if (born) focus(d, born, 'born');
    // ลิงก์แบบ #d-วันที่ / #signs: เนื้อหาวาดทีหลัง เบราว์เซอร์จึงเลื่อนไม่ถึง → เลื่อนเองหลังหน้าโหลดเสร็จ (ฟอนต์ทำให้ความสูงเปลี่ยน)
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      const go = () => requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
      go();
      if (document.readyState !== 'complete') addEventListener('load', go, { once: true });
    }
  }

  fetch(`/api/v1/daily?lang=${encodeURIComponent(lang)}${date ? `&date=${date}` : ''}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(render)
    .catch(() => { $('dailyStatus').textContent = 'โหลดดวงไม่สำเร็จ ลองใหม่อีกครั้ง'; });
})();
