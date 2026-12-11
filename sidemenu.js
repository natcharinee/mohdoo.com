// ===== แถบเมนูซ้าย (เดสก์ท็อป ≥960px): ดูดวงตามประเภท / ตามประเทศ ย่อยเป็นรายการ =====
// สร้างแถบซ้ายแยกจากเมนูล่าง (เมนูหลักยังอยู่แถบล่างเหมือนเดิม) · CSS ซ่อนแถบนี้ในจอแคบ
// ข้อมูลหมวด/ประเทศมาจาก world-data.js (โหลดตอนกดเปิดครั้งแรก)
(() => {
  const tabbar = document.querySelector('.tabbar');
  if (!tabbar) return;
  const bar = document.createElement('aside');
  bar.className = 'side-menu member-only';
  bar.setAttribute('aria-label', 'เมนูดูดวง');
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
  const views = {};
  const mkView = (id) => { const v = el('div', 'side-view'); v.dataset.view = id; views[id] = v; bar.appendChild(v); return v; };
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
    if (!home.childElementCount) setOpen(true); // กางเฉพาะกลุ่มแรก (กลุ่มถัดไปรายการยาว กางแล้วล้นจอ) · กดกางเองได้
    heads.push({ head, box });
    wrap.append(head, box);
    home.appendChild(wrap);
  });

  // ===== เมนูย่อยของแท็บอื่น (หมอดู · มงคล · บัญชี): กดแล้วแสดงทางซ้ายเหมือนเมนูดูดวง =====
  // ปุ่มในแถบซ้ายสั่งงานผ่านปุ่มเดิมของแผงนั้น จึงใช้ตรรกะเดียวกับมือถือ
  const $id = (i) => document.getElementById(i);
  const inPanel = (panel, sel) => { const p = $id(panel); return p ? p.querySelector(sel) : null; };
  const ensureTab = (tabId, panelId) => { const p = $id(panelId); if (!p || !p.classList.contains('open')) { const t = $id(tabId); if (t) t.click(); } };
  const scrollSec = (title) => {
    const h = [...document.querySelectorAll('#profilePanel .sec-head h3')].find((x) => x.textContent.trim() === title);
    if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const sideBtn = (icon, label, onClick) => {
    const b = el('button', 'side-head');
    b.type = 'button';
    b.append(el('span', 'side-ico', icon), el('span', 'side-label', label));
    b.addEventListener('click', onClick);
    return b;
  };
  const sideGroup = (view, id, icon, label, items, openFirst = true) => {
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
    if (openFirst && !view.querySelector('.side-group')) setOpen(true); // กางเฉพาะกลุ่มแรกของแต่ละเมนู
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
  aiV.appendChild(sideBtn('📜', 'ดวงของคุณวันนี้', aiGo(() => { const h = inPanel('aiPanel', '.daily-head'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); })));
  aiV.appendChild(sideBtn('💬', 'ถามหมอดูประจำตัว', aiGo(() => { const f = inPanel('aiPanel', '#aiForm'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'end' }); const i = f.querySelector('input,textarea'); if (i) i.focus({ preventScroll: true }); } })));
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
    ['📷', 'ข้อมูลสำหรับหมอดูประจำตัว', () => scrollSec('ข้อมูลสำหรับหมอดูประจำตัว')],
    ['⚙️', 'ตั้งค่า', () => { const b = $id('pfGear'); if (b) b.click(); }],
    ['🚪', 'ออกจากระบบ', () => { const b = $id('pfLogout'); if (b) b.click(); }],
  ].forEach(([icon, label, run]) => acV.appendChild(sideBtn(icon, label, run)));
  // สลับชุดเมนูตามแท็บที่กำลังเปิด (ดูจาก aria-current บนเมนูล่าง)
  const showView = () => {
    const cur = tabbar.querySelector('[data-tab-id][aria-current="page"]');
    const id = cur ? cur.dataset.tabId : 'home';
    const key = views[id] ? id : 'home';
    Object.entries(views).forEach(([k, v]) => { v.hidden = k !== key; });
  };
  showView();
  new MutationObserver(showView).observe(tabbar, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
  // ติดต่อเรา: ปุ่ม LINE ตรงๆ อยู่ทุกเมนู (ช่องทางเดียวตามหน้า contact.html · มีช่องทางอื่นแล้วค่อยเพิ่ม)
  const lineLink = el('a', 'side-head side-line');
  lineLink.href = 'https://line.me/R/ti/p/@mohdoo';
  lineLink.target = '_blank';
  lineLink.rel = 'noopener';
  const lineIco = el('span', 'side-ico');
  lineIco.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5.5" fill="#06C755" stroke="none"/><path d="M12 5.2c-3.9 0-7 2.4-7 5.5 0 2.7 2.4 5 5.7 5.4.3.1.7.2.8.5.1.2 0 .6 0 .8l-.1.7c0 .2-.2.9.8.5s5.1-3 6.9-5.1c1.3-1.4 1.9-2.9 1.9-4.2 0-3-3.1-5.4-7-5.4z" fill="#fff" stroke="none"/></svg>';
  lineLink.append(lineIco, el('span', 'side-label', 'LINE @mohdoo'));
  bar.appendChild(lineLink);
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
