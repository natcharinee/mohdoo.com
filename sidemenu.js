// ===== แถบเมนูซ้าย (เดสก์ท็อป ≥960px): ดูดวงตามประเภท / ตามประเทศ ย่อยเป็นรายการ =====
// สร้างแถบซ้ายแยกจากเมนูล่าง (เมนูหลักยังอยู่แถบล่างเหมือนเดิม) · CSS ซ่อนแถบนี้ในจอแคบ
// ข้อมูลหมวด/ประเทศมาจาก world-data.js (โหลดตอนกดเปิดครั้งแรก)
(() => {
  const tabbar = document.querySelector('.tabbar');
  if (!tabbar) return;
  const bar = document.createElement('aside');
  bar.className = 'side-menu member-only';
  bar.setAttribute('aria-label', 'เมนูดูดวง');
  // ส่วนเลื่อนของเมนู (รายการ + ออกจากระบบ · โลโก้ตรึงอยู่ด้านบน) แยกจากปุ่ม LINE และแถวปุ่มด้านล่าง ไม่ให้เลื่อนไปซ้อนกัน
  const scroll = document.createElement('div');
  scroll.className = 'side-scroll';
  bar.appendChild(scroll);
  const GROUPS = [
    { id: 'method', emoji: '🔮', label: 'ดูดวงตามประเภท', all: 'world.html?mode=method',
      items: () => NAV_CATEGORIES.map((c) => ({ href: `world.html?mode=method&f=${encodeURIComponent(c.id)}`, icon: c.icon, name: c.name })) },
    { id: 'region', emoji: '🌏', label: 'ดูดวงตามประเทศ', all: 'world.html?mode=region',
      items: () => WORLD_REGIONS.map((r) => ({ href: `world.html?mode=region&f=${encodeURIComponent(r.id)}`, icon: r.icon, name: r.name })) },
  ];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  let dataReady = typeof NAV_CATEGORIES !== 'undefined' && typeof WORLD_REGIONS !== 'undefined' ? Promise.resolve() : null;
  const loadData = () => dataReady || (dataReady = new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'world-data.js';
    s.onload = ok;
    s.onerror = () => { dataReady = null; fail(); };
    document.head.appendChild(s);
  }));
  const fill = (g, box) => {
    box.replaceChildren(...g.items().map((it) => {
      const a = el('a', 'side-link');
      a.href = it.href;
      a.dataset.tabId = 'home';
      a.append(el('span', 'side-em', it.icon), el('span', null, it.name));
      return a;
    }));
  };
  // โลโก้บนสุดของแถบซ้าย (ดึงจากโลโก้หน้าแรก) · กดแล้วกลับแท็บดูดวง
  const logo = el('button', 'side-logo');
  logo.type = 'button';
  logo.setAttribute('aria-label', 'หมอดู MOHDOO · TALE');
  const crown = document.querySelector('.app-title .logo-crown');
  if (crown) { const c = crown.cloneNode(true); c.querySelector('defs')?.remove(); c.classList.add('side-crown'); logo.appendChild(c); }
  logo.append(el('span', 'side-logo-th', 'หมอดู'), el('small', null, 'MOHDOO · TALE'));
  logo.addEventListener('click', () => document.querySelector('.tabbar [data-tab-id="home"]')?.click());
  logo.setAttribute('translate', 'no');
  bar.insertBefore(logo, scroll); // โลโก้อยู่นอกส่วนเลื่อน ตรึงไว้บนสุด
  const views = {};
  const mkView = (id) => { const v = el('div', 'side-view'); v.dataset.view = id; views[id] = v; scroll.appendChild(v); return v; };
  const home = mkView('home');
  const heads = [];
  GROUPS.forEach((g) => {
    const wrap = el('div', 'side-group');
    const head = el('button', 'side-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'false');
    const ico = el('span', 'side-ico', g.emoji);
    head.append(ico, el('span', 'side-label', g.label), el('i', 'side-caret'));
    const box = el('div', 'side-sub');
    box.id = `sideSub-${g.id}`;
    box.hidden = true;
    head.setAttribute('aria-controls', box.id);
    const setOpen = async (open) => {
      head.setAttribute('aria-expanded', String(open));
      box.hidden = !open;
      if (open && !box.childElementCount) {
        try { await loadData(); fill(g, box); } catch { box.hidden = true; head.setAttribute('aria-expanded', 'false'); }
      }
    };
    head.addEventListener('click', () => setOpen(head.getAttribute('aria-expanded') !== 'true'));
    heads.push({ head, box });
    wrap.append(head, box);
    home.appendChild(wrap);
  });

  // ===== เมนูย่อยของแท็บอื่น (หมอดู · มงคล · บัญชี): กดแล้วแสดงทางซ้ายเหมือนเมนูดูดวง =====
  // ปุ่มในแถบซ้ายสั่งงานผ่านปุ่มเดิมของแผงนั้น จึงใช้ตรรกะเดียวกับมือถือ
  const $id = (i) => document.getElementById(i);
  const inPanel = (panel, sel) => { const p = $id(panel); return p ? p.querySelector(sel) : null; };
  const ensureTab = (tabId, panelId) => { const p = $id(panelId); if (!p || !p.classList.contains('open')) { const t = $id(tabId); if (t) t.click(); } };
  // หน้าบัญชีบนจอกว้าง: กดเมนูซ้ายหัวข้อไหน ฝั่งขวาแสดงเฉพาะหัวข้อนั้น (ยังไม่เลือก = แสดงแค่ส่วนหัวโปรไฟล์และสถิติ)
  let acSec = null;
  const acBtns = {};
  const applySec = () => {
    const body = document.querySelector('#profilePanel .panel-body');
    if (!body) return;
    const wide = window.innerWidth >= 960;
    const titleOf = (n) => (n.querySelector ? (n.querySelector('.sec-head h3') || {}).textContent : '') || '';
    const cards = [...body.children].filter((n) => n.matches('.pf-card'));
    const hit = acSec && cards.some((n) => titleOf(n).trim() === acSec);
    // ยังไม่ได้เลือกจากเมนูซ้าย = หน้าหลักของบัญชี (ส่วนหัวโปรไฟล์ สถิติ และข้อมูลส่วนตัว/ดวงชะตา) · เลือกแล้วแสดงเฉพาะหัวข้อนั้น
    const home = cards.find((n) => titleOf(n).trim() === 'ข้อมูลดวงชะตา') || cards[0];
    [...body.children].forEach((n) => {
      let show = true;
      if (wide) show = hit ? n.matches('.pf-card') && titleOf(n).trim() === acSec : n.matches('.pf-hero, .pf-stats') || n === home;
      n.style.display = show ? '' : 'none';
    });
    const cur = hit ? acSec : 'ข้อมูลดวงชะตา';
    Object.entries(acBtns).forEach(([k, b]) => b.classList.toggle('active', k === cur));
  };
  const scrollSec = (title) => {
    acSec = title;
    applySec();
    const p = $id('profilePanel');
    if (p) p.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.addEventListener('resize', applySec);
  const acBody = document.querySelector('#profilePanel .panel-body');
  if (acBody) new MutationObserver(applySec).observe(acBody, { childList: true });
  const sideBtn = (icon, label, onClick) => {
    const b = el('button', 'side-head');
    b.type = 'button';
    b.append(el('span', 'side-ico', icon), el('span', 'side-label', label));
    b.addEventListener('click', onClick);
    return b;
  };
  const sideGroup = (view, id, icon, label, items, openFirst = false) => {
    const wrap = el('div', 'side-group');
    const head = el('button', 'side-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'false');
    head.append(el('span', 'side-ico', icon), el('span', 'side-label', label), el('i', 'side-caret'));
    const box = el('div', 'side-sub');
    box.id = `sideSub-${id}`;
    box.hidden = true;
    head.setAttribute('aria-controls', box.id);
    const setOpen = (open) => {
      head.setAttribute('aria-expanded', String(open));
      box.hidden = !open;
      if (open && !box.childElementCount) {
        box.replaceChildren(...items().map((it) => {
          const b = el('button', 'side-link');
          b.type = 'button';
          b.append(el('span', 'side-em', it.icon), el('span', null, it.name));
          b.addEventListener('click', it.run);
          return b;
        }));
      }
    };
    head.addEventListener('click', () => setOpen(head.getAttribute('aria-expanded') !== 'true'));
    if (openFirst && !view.querySelector('.side-group')) setOpen(true);
    wrap.append(head, box);
    view.appendChild(wrap);
  };
  // หมอดู
  const seersV = mkView('seers');
  sideGroup(seersV, 'seer-cat', '🔮', 'เลือกตามศาสตร์', () => CATEGORIES.map((c) => ({
    icon: c.icon, name: c.name, run: () => { if (typeof openCat === 'function') openCat(c.id); },
  })));
  sideGroup(seersV, 'seer-topic', '🧭', 'เลือกตามเรื่องที่อยากรู้', () => SEER_TOPICS.map(([f, icon]) => ({
    icon, name: f, run: () => {
      ensureTab('tabSeers', 'seersPanel');
      const b = [...document.querySelectorAll('#seersPanel [data-strong]')].find((x) => x.dataset.strong === f);
      if (b) b.click();
    },
  })));
  // มงคล
  const mkV = mkView('services');
  [['service', '🪷', 'บริการมงคล'], ['items', '📿', 'วัตถุมงคล']].forEach(([k, icon, label]) => {
    mkV.appendChild(sideBtn(icon, label, () => {
      ensureTab('tabMongkol', 'mongkolPanel');
      const b = inPanel('mongkolPanel', `[data-mk="${k}"]`);
      if (b) b.click();
    }));
  });
  // หมอดูประจำตัว
  const aiV = mkView('ai');
  const aiGo = (fn) => () => { const p = $id('aiPanel'); if (!p || !p.classList.contains('open')) { const t = document.querySelector('.tab-center'); if (t) t.click(); } setTimeout(fn, 120); };
  aiV.appendChild(sideBtn('📜', 'หมอดูประจำตัว', aiGo(() => { const h = inPanel('aiPanel', '.daily-head'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); })));
  sideGroup(aiV, 'ai-ask', '✨', 'คำถามแนะนำ', () => (typeof AI_SUGGEST !== 'undefined' ? AI_SUGGEST : []).map((q) => ({
    icon: '✦', name: q, run: aiGo(() => { const b = [...document.querySelectorAll('#aiPanel [data-ask]')].find((x) => x.dataset.ask === q); if (b) b.click(); }),
  })));
  // บัญชี
  const acV = mkView('account');
  [['✎', 'แก้ไขข้อมูล', () => { const b = $id('pfEdit'); if (b) b.click(); }],
    ['🌟', 'ข้อมูลดวงชะตา', () => scrollSec('ข้อมูลดวงชะตา')],
    ['🎟️', 'คูปองของฉัน', () => scrollSec('คูปองของฉัน')],
    ['🕘', 'ประวัติการดูดวง', () => scrollSec('ประวัติการดูดวง')],
    ['🙏', 'ประวัติบริการมงคล', () => scrollSec('ประวัติบริการมงคล')],
    ['📦', 'ประวัติการซื้อสินค้า', () => scrollSec('ประวัติการซื้อสินค้า')],
    ['👤', 'ข้อมูลสำหรับหมอดูประจำตัว', () => scrollSec('ข้อมูลสำหรับหมอดูประจำตัว')],
    ['⚙️', 'ตั้งค่า', () => { const b = $id('pfGear'); if (b) b.click(); }],
  ].forEach(([icon, label, run]) => { const b = sideBtn(icon, label, run); acBtns[label] = b; acV.appendChild(b); });
  // ออกจากระบบ: อยู่ล่างสุดของแถบ (ใต้ LINE) เห็นเฉพาะตอนอยู่แท็บบัญชี
  const logoutBtn = sideBtn('🚪', 'ออกจากระบบ', () => { const b = $id('pfLogout'); if (b) b.click(); });
  logoutBtn.classList.add('side-logout');
  // สลับชุดเมนูตามแท็บที่กำลังเปิด (ดูจาก aria-current บนเมนูล่าง)
  const showView = () => {
    const cur = tabbar.querySelector('[data-tab-id][aria-current="page"]');
    const id = cur ? cur.dataset.tabId : 'home';
    const key = views[id] ? id : 'home';
    Object.entries(views).forEach(([k, v]) => { v.hidden = k !== key; });
    logoutBtn.hidden = key !== 'account';
    if (key !== 'account' && acSec) { acSec = null; applySec(); }
  };
  showView();
  new MutationObserver(showView).observe(tabbar, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
  // ติดต่อเรา: ปุ่ม LINE ตรงๆ อยู่ทุกเมนู (ช่องทางเดียวตามหน้า contact.html · มีช่องทางอื่นแล้วค่อยเพิ่ม)
  const lineLink = el('a', 'side-head side-line');
  lineLink.href = 'https://line.me/R/ti/p/@mohdoo';
  lineLink.target = '_blank';
  lineLink.rel = 'noopener';
  const lineIco = el('span', 'side-ico');
  lineIco.innerHTML = '<img src="assets/line-logo.png" alt="" width="24" height="24" decoding="async">'; // โลโก้ LINE ทางการ (ไฟล์ที่เจ้าของเว็บให้มา)
  lineLink.append(lineIco, el('span', 'side-label', 'LINE @mohdoo'));
  bar.appendChild(lineLink);
  scroll.appendChild(logoutBtn);
  // ปุ่ม ? (เกี่ยวกับเรา · คำถามที่พบบ่อย) ย้ายมาอยู่ในแถบนี้ด้วยบนจอกว้าง
  const help = document.querySelector('.help-btn');
  if (help) {
    const a = el('a', 'side-head side-about');
    a.href = help.getAttribute('href');
    const aboutLabel = (help.getAttribute('aria-label') || '').split(' · ')[0];
    a.title = aboutLabel; // ปุ่มวงกลม ไม่มีข้อความ → ใช้ tooltip + aria-label
    a.setAttribute('aria-label', aboutLabel);
    const ico = el('span', 'side-ico');
    const svg = help.querySelector('svg');
    if (svg) ico.appendChild(svg.cloneNode(true));
    a.append(ico, el('span', 'side-label', (help.getAttribute('aria-label') || '').split(' · ')[0]));
    // วางในแถวเดียวกับปุ่มโหมดสว่าง/มืด + ภาษา (.top-actions ถูกสร้างทีหลังโดย server-sync.js → รอจนมี)
    const place = () => {
      const row = document.querySelector('.top-actions');
      if (!row) return false;
      const theme = document.getElementById('themeBtn');
      if (a.parentNode !== row || (theme && theme.parentNode === row && a.nextSibling !== theme)) row.insertBefore(a, theme && theme.parentNode === row ? theme : row.firstChild);
      return !!theme && theme.parentNode === row;
    };
    bar.appendChild(a);
    if (!place()) {
      const mo = new MutationObserver(() => { if (place()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  tabbar.parentNode.insertBefore(bar, tabbar);
  // ให้แถบซ้ายจรดขอบบนของแถบเมนูล่างพอดี (ไม่เหลือช่องว่าง)
  const syncBar = () => document.documentElement.style.setProperty('--bar-h', tabbar.offsetHeight + 'px');
  syncBar();
  window.addEventListener('resize', syncBar);
  if (window.ResizeObserver) new ResizeObserver(syncBar).observe(tabbar);
})();
