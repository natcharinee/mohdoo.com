// ===== แถบเมนูซ้าย (เดสก์ท็อป ≥960px): ดูดวงตามประเภท / ตามประเทศ ย่อยเป็นรายการ =====
// เมนูหลัก 5 ปุ่มอยู่ในแถบซ้าย (แถบล่างซ่อนบนจอกว้าง แต่ยังอยู่ใน DOM เป็นตัวสั่งงาน) · CSS ซ่อนแถบนี้ในจอแคบ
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
      items: () => NAV_CATEGORIES.map((c) => ({ href: `world.html?mode=method&f=${encodeURIComponent(c.id)}`, icon: c.icon, name: c.name,
        kids: c.subs.map((x, i) => ({ href: `world.html?mode=method&f=${encodeURIComponent(c.id)}&sub=${i}`, name: x.name })) })) },
    { id: 'region', emoji: '🌏', label: 'ดูดวงตามประเทศ', all: 'world.html?mode=region',
      items: () => WORLD_REGIONS.map((r) => ({ href: `world.html?mode=region&f=${encodeURIComponent(r.id)}`, icon: r.icon, name: r.name,
        kids: WORLD_SCIENCES.filter((s) => s.regions.includes(r.id)).map((s) => ({ href: `world.html?mode=region&f=${encodeURIComponent(r.id)}&sci=${encodeURIComponent(s.id)}`, name: s.th })) })) },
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
  const mkLink = (it) => {
    const a = el('a', 'side-link');
    a.href = it.href;
    a.dataset.tabId = 'home';
    a.append(...(it.icon ? [el('span', 'side-em', it.icon)] : []), el('span', null, it.name));
    return a;
  };
  // รายการซ้อนหลายชั้น (ประเภท → ศาสตร์ → บริการ / ประเทศ → ศาสตร์) เป็น dropdown ทุกชั้น
  // กดหัวข้อแค่กางออก ฝั่งขวายังแสดงโต๊ะหมอดูจนกว่าลูกค้าจะเลือกบริการหรือศาสตร์ที่ปลายทาง
  const build = (it, id) => {
    if (it.href && !it.kids) return mkLink(it);
    const wrap = el('div', 'side-group side-sub-group');
    const head = el('button', 'side-link side-sub-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'false');
    const kids = el('div', 'side-sub side-sub2');
    kids.id = id;
    kids.hidden = true;
    head.setAttribute('aria-controls', id);
    head.append(...(it.icon ? [el('span', 'side-em', it.icon)] : []), el('span', null, it.name), el('i', 'side-caret'));
    head.addEventListener('click', () => {
      const open = head.getAttribute('aria-expanded') !== 'true';
      head.setAttribute('aria-expanded', String(open));
      kids.hidden = !open;
      if (open && !kids.childElementCount) {
        if (it.kids && it.kids.length) kids.replaceChildren(...it.kids.map((k, n) => build(k, `${id}-${n}`)));
        else kids.appendChild(el('p', 'side-empty', it.empty || ''));
      }
    });
    wrap.append(head, kids);
    return wrap;
  };
  const fill = (g, box) => { box.replaceChildren(...g.items().map((it, n) => build(it, `${box.id}-${n}`))); };
  // โลโก้บนสุดของแถบซ้าย (ดึงจากโลโก้หน้าแรก) · กดแล้วกลับแท็บดูดวง
  const logo = el('button', 'side-logo');
  logo.type = 'button';
  logo.setAttribute('aria-label', 'หมอดู MHODOO · TALE');
  const crown = document.querySelector('.app-title .logo-crown');
  if (crown) { const c = crown.cloneNode(true); c.querySelector('defs')?.remove(); c.classList.add('side-crown'); logo.appendChild(c); }
  logo.append(el('span', 'side-logo-th', 'หมอดู'), el('small', null, 'MHODOO · TALE'));
  logo.addEventListener('click', () => { sideTab = null; document.querySelector('.tabbar [data-tab-id="home"]')?.click(); showView(); });
  logo.setAttribute('translate', 'no');
  bar.insertBefore(logo, scroll); // โลโก้อยู่นอกส่วนเลื่อน ตรึงไว้บนสุด
  // เมนูหลัก 5 ปุ่มวงกลมอยู่ล่างสุดของแถบซ้าย · กดแล้วเปลี่ยนเฉพาะชุดเมนู dropdown ด้านบน
  // ฝั่งขวายังแสดงโต๊ะหมอดูต่อไปจนกว่าลูกค้าจะเลือกรายการใน dropdown (รายการสั่งงานผ่านปุ่มเดิมของแถบล่าง จึงใช้ตรรกะเดียวกับมือถือ)
  const foot = el('div', 'side-foot');
  const nav = el('nav', 'side-nav');
  nav.setAttribute('aria-label', 'เมนูหลัก');
  let sideTab = null; // แท็บที่ลูกค้ากดในแถบซ้ายแต่ยังไม่ได้เลือกรายการ (null = ตามแท็บที่เปิดอยู่จริง)
  const curTab = () => { const c = tabbar.querySelector('[data-tab-id][aria-current="page"]'); return c ? c.dataset.tabId : 'home'; };
  const navBtns = [...tabbar.querySelectorAll('[data-tab-id]')].map((t) => {
    const b = el('button', 'side-head side-tab');
    b.type = 'button';
    b.dataset.tabId = t.dataset.tabId;
    const src = t.querySelector('span');
    const ico = el('span', 'side-ico');
    if (src && src.querySelector('svg')) {
      ico.appendChild(src.cloneNode(true));
      ico.firstChild.classList.add('side-tabico'); // ไอคอนวงล้อ/แม่หมอ/ลูกแก้ว ใช้ SVG ชุดเดียวกับแถบล่าง
    } else ico.textContent = src ? src.textContent : '';
    const label = t.dataset.tabId === 'ai' ? 'หมอดูประจำตัว' : [...t.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    b.append(ico, el('span', 'side-label', label));
    b.addEventListener('click', () => {
      sideTab = t.dataset.tabId;
      showView();
      landFirst(sideTab, t); // กดเมนูหลักแล้วฝั่งขวาแสดงบริการอันแรกของเมนูนั้นทันที
    });
    nav.appendChild(b);
    return { b, t };
  });
  // บริการอันแรกของแต่ละเมนู (ฝั่งขวา): ดูดวง → บริการแรกของหมวดแรก · หมอดู → หน้ารายชื่อหมอดู · หมอดูประจำตัว → หน้าแนะนำ
  // มงคล → บริการมงคลอันแรก (ทีมทำพิธีแทนคุณ) · บัญชี → หน้าหลักบัญชี
  const openHref = (href) => { // เปิดลิงก์ผ่านตัวจัดการลิงก์เดิมของหน้า (เหมือนกดรายการในแถบซ้าย)
    const a = document.createElement('a');
    a.href = href; a.dataset.tabId = 'home'; a.hidden = true; // ตัวจัดการลิงก์ตั้งแท็บ “ดูดวง” ให้เอง เหมือนลิงก์ในแถบซ้าย
    bar.appendChild(a); a.click(); a.remove();
  };
  const landFirst = (id, tabEl) => {
    if (id === 'ai') { tabEl.click(); return; }
    if (id === 'seers') { seersV.querySelector('.side-tabbtn[aria-selected="true"]').click(); return; }
    if (id === 'services') { mkV.querySelector('.side-tabbtn[aria-selected="true"]').click(); return; }
    if (id === 'account') { ensureTab('tabAccount', 'profilePanel'); return; }
    if (id === 'home') {
      loadData().then(() => {
        const first = GROUPS[0].items()[0];
        const kid = first && first.kids && first.kids[0];
        openHref((kid || first || { href: GROUPS[0].all }).href);
      }).catch(() => {});
    }
  };
  const syncNav = () => {
    const id = sideTab || curTab();
    navBtns.forEach(({ b }) => {
      const on = b.dataset.tabId === id;
      b.classList.toggle('active', on);
      if (on) { b.setAttribute('aria-current', 'page'); } else b.removeAttribute('aria-current');
    });
  };
  foot.append(nav);
  const views = {};
  const mkView = (id) => { const v = el('div', 'side-view'); v.dataset.view = id; views[id] = v; scroll.appendChild(v); return v; };
  const home = mkView('home');
  // ดูดวงตามประเภท / ดูดวงตามประเทศ: แท็บคู่ (กดสลับ) · เนื้อหาของแท็บที่เลือกแสดงด้านล่างทันที ข้างในยังเป็น dropdown ซ้อนชั้นเหมือนเดิม
  const tabRow = el('div', 'side-tabs');
  tabRow.setAttribute('role', 'tablist');
  home.appendChild(tabRow);
  const panes = [];
  const pickTab = async (g) => {
    for (const p of panes) {
      const on = p.g === g;
      p.tab.setAttribute('aria-selected', String(on));
      p.tab.tabIndex = on ? 0 : -1;
      p.box.hidden = !on;
    }
    const p = panes.find((x) => x.g === g);
    if (!p.box.childElementCount) {
      try { await loadData(); fill(g, p.box); } catch { p.box.hidden = true; }
    }
  };
  GROUPS.forEach((g) => {
    const tab = el('button', 'side-tabbtn');
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.append(el('span', 'side-ico', g.emoji), el('span', 'side-label', g.label));
    const box = el('div', 'side-pane');
    box.id = `sideSub-${g.id}`;
    box.setAttribute('role', 'tabpanel');
    tab.setAttribute('aria-controls', box.id);
    tab.addEventListener('click', () => pickTab(g));
    tabRow.appendChild(tab);
    home.appendChild(box);
    panes.push({ g, tab, box });
  });
  pickTab(GROUPS[0]);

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
    // “เชื่อมบัญชี” มีเฉพาะเมื่อเปิดใช้ LINE/Google
    if (acBtns['เชื่อมบัญชี']) acBtns['เชื่อมบัญชี'].hidden = !cards.some((n) => titleOf(n).trim() === 'เชื่อมบัญชี');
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
  const buildItem = (it) => {
    if (it.group) { // หัวข้อกางออก แบบเดียวกับเมนูดูดวง
      const wrap = el('div', 'side-group side-sub-group');
      const head = el('button', 'side-link side-sub-head');
      head.type = 'button';
      const box = el('div', 'side-sub side-sub2');
      box.id = it.group;
      head.setAttribute('aria-controls', box.id);
      head.append(el('span', 'side-em', it.icon), el('span', null, it.name), el('i', 'side-caret'));
      const setOpen = (open) => {
        head.setAttribute('aria-expanded', String(open));
        box.hidden = !open;
        if (open && !box.childElementCount) box.replaceChildren(...it.kids().map(buildItem));
      };
      head.addEventListener('click', () => setOpen(head.getAttribute('aria-expanded') !== 'true'));
      setOpen(!!it.open);
      wrap.append(head, box);
      return wrap;
    }
    if (it.info) { // ข้อความอธิบายเฉย ๆ ไม่ใช่ปุ่ม
      const n = el('div', 'side-info');
      n.append(el('span', 'side-em', it.icon), el('div', null));
      n.lastChild.append(el('b', null, it.name), el('span', null, it.text));
      return n;
    }
    const b = el('button', 'side-link');
    b.type = 'button';
    const em = el('span', 'side-em', it.avatar ? null : it.icon);
    if (it.avatar) { em.classList.add('side-avatar'); em.innerHTML = it.avatar; } // รูปโปรไฟล์หมอดู (สร้างจาก seerAvatar ที่ escape แล้ว)
    if (it.avatar || it.icon) b.append(em);
    b.append(el('span', null, it.name));
    if (it.mkd) b.dataset.mkd = it.mkd;
    b.addEventListener('click', it.run);
    if (it.key) acBtns[it.key] = b;
    return b;
  };
  // แท็บคู่ในแถบซ้าย: defs = [{ icon, label, items(), onPick? }] · แท็บที่เลือกแสดงรายการเต็มด้านล่าง
  const sideTabs = (view, defs) => {
    const row = el('div', 'side-tabs');
    row.setAttribute('role', 'tablist');
    const panes = defs.map((d) => {
      const tab = el('button', 'side-tabbtn');
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.append(el('span', 'side-ico', d.icon), el('span', 'side-label', d.label));
      const box = el('div', 'side-pane');
      box.setAttribute('role', 'tabpanel');
      return { d, tab, box };
    });
    const pick = (p, fire) => {
      panes.forEach((x) => { const on = x === p; x.tab.setAttribute('aria-selected', String(on)); x.box.hidden = !on; });
      if (!p.box.childElementCount) p.box.replaceChildren(...p.d.items().map(buildItem));
      if (fire && p.d.onPick) p.d.onPick();
    };
    panes.forEach((p) => { p.tab.addEventListener('click', () => pick(p, true)); row.appendChild(p.tab); });
    view.appendChild(row);
    panes.forEach((p) => view.appendChild(p.box));
    pick(panes[0], false);
  };
  const sideGroup = (view, id, icon, label, items, openFirst = false, pinned = false) => {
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
        box.replaceChildren(...items().map(buildItem));
        applySec();
      }
    };
    head.addEventListener('click', () => { if (!pinned) setOpen(head.getAttribute('aria-expanded') !== 'true'); });
    if (pinned) { head.classList.add('pinned'); head.setAttribute('aria-disabled', 'true'); }
    if (openFirst && !view.querySelector('.side-group')) setOpen(true);
    wrap.append(head, box);
    view.appendChild(wrap);
  };
  const SIDE_HIDE_SEERS = ['a8717d6e', 'a3189621']; // หมอดูที่ไม่แสดงในรายชื่อแถบซ้าย (Ittiphon, M.Nott159 · ตามที่เจ้าของเว็บสั่ง · ยังอยู่ในหน้าหมอดู)
  // หมอดู: เมนูใหญ่เดียว ย่อยเป็นรายชื่อหมอดูเรียงลงมา (กดชื่อ → เปิดโปรไฟล์หมอดูทางขวา)
  const seersV = mkView('seers');
  const seerItems = (only) => (typeof SEERS !== 'undefined' ? SEERS : []).filter((s) => !SIDE_HIDE_SEERS.includes(s.id) && (!only || only(s))).map((s) => ({
    icon: '🔮', name: s.name, avatar: typeof seerAvatar === 'function' ? seerAvatar(s, 'sm') : '', run: () => {
      ensureTab('tabSeers', 'seersPanel');
      setTimeout(() => { if (typeof openSeer === 'function') openSeer(s.id); }, 120);
    },
  }));
  const seerShow = (kind) => {
    ensureTab('tabSeers', 'seersPanel');
    setTimeout(() => { if (typeof showSeerIntro === 'function') showSeerIntro(kind); }, 120);
  };
  sideTabs(seersV, [
    { icon: '📹', label: 'Video Call หมอดู', onPick: () => seerShow('call'), items: () => {
      const live = seerItems((s) => s.callCoin);
      return live.length ? live : seerItems();
    } },
    { icon: '💬', label: 'ฝากข้อความหมอดู', onPick: () => seerShow('msg'), items: () => seerItems() },
  ]);
  // มงคล
  const mkV = mkView('services');
  // มงคล: แท็บคู่ บริการมงคล / วัตถุมงคล · แต่ละแท็บมีรายการด้านล่าง กดแล้วฝั่งขวาเปลี่ยนตาม
  const mkGo = (k, sel) => {
    ensureTab('tabMongkol', 'mongkolPanel');
    setTimeout(() => {
      const t = inPanel('mongkolPanel', `[data-mk="${k}"]`); if (t) t.click();
      if (sel) setTimeout(() => { const b = inPanel('mongkolPanel', sel); if (b) b.click(); }, 80);
    }, 120);
  };
  // บริการและสถานที่: กดแล้วฝั่งขวาแสดงรายละเอียดก่อนจอง
  const mkShow = (key) => {
    ensureTab('tabMongkol', 'mongkolPanel');
    setTimeout(() => {
      if (typeof showMkDetail === 'function') showMkDetail(key);
      mkV.querySelectorAll('[data-mkd]').forEach((b) => b.classList.toggle('active', b.dataset.mkd === key));
    }, 120);
  };
  const mkItem = (key, icon, name) => ({ icon, name, mkd: key, run: () => mkShow(key) });
  const placeGroup = (id, icon, name, keep) => ({ group: `sideSub-pl-${id}`, icon, name, open: id === 'feat',
    kids: () => PLACES.filter(keep).map((p) => mkItem(`p:${p.no}`, null, p.name)) });
  sideTabs(mkV, [
    { icon: '🪷', label: 'บริการมงคล', onPick: () => mkShow(''), items: () => [
      ...(typeof SERVICES !== 'undefined' ? SERVICES : []).filter((s) => s.group === 'merit' && !s.hidden).map((s) => mkItem(`s:${s.id}`, s.icon, s.name)),
      ...(typeof PLACES !== 'undefined' ? [
        placeGroup('feat', '✨', 'วัดเด่นแนะนำ', (p) => p.feat),
        ...PLACE_REGIONS.map((r) => placeGroup(r.id, r.icon, r.name, (p) => p.region === r.id)),
        placeGroup('chong', '🏮', 'สถานที่แก้ปีชง', (p) => p.tags.includes('chong')),
        placeGroup('relic', '🛕', 'บูชาพระธาตุ', (p) => p.tags.includes('relic')),
        placeGroup('naga', '🐍', 'พญานาค', (p) => p.tags.includes('naga')),
      ] : []),
    ] },
    { icon: '📿', label: 'วัตถุมงคล', onPick: () => mkGo('items'), items: () => (typeof SHOP_CATS !== 'undefined' ? [...SHOP_CATS, ...(SHOP_ITEMS.some((p) => !p.cat && !p.hidden) ? [{ id: 'other', icon: '🎁', name: 'อื่น ๆ' }] : [])] : []).map((c, n) => ({
      group: `sideSub-shop-${c.id}`, icon: c.icon, name: c.name, open: n === 0,
      kids: () => SHOP_ITEMS.filter((p) => !p.hidden && (p.cat || 'other') === c.id).map((p) => ({ icon: p.icon, name: p.name, run: () => {
        ensureTab('tabMongkol', 'mongkolPanel');
        setTimeout(() => { if (typeof showShopItem === 'function') showShopItem(p.id); }, 120);
      } })),
    })) },
  ]);
  // หมอดูประจำตัว: dropdown เดียวกางไว้ · ข้อความบอกว่าเมนูนี้ทำอะไรได้ (ไม่ใช่ปุ่ม)
  const aiV = mkView('ai');
  sideGroup(aiV, 'ai', '🔮', 'หมอดูประจำตัว', () => [
    { info: true, icon: '🌙', name: 'ถามดวงได้ 24 ชั่วโมง', text: 'สงสัยเรื่องไหนถามแม่หมอ AI ได้เลย ไม่จ่ายเพิ่ม' },
    { info: true, icon: '📜', name: 'รายงานดวงทุกวัน', text: 'ดึงจากข้อมูลวันเกิดของคุณ' },
    { info: true, icon: '⚡', name: 'ตอบทันที', text: 'ไม่ต้องรอคิวหมอดู' },
  ], true);
  // บัญชี: ทุกรายการอยู่ใน dropdown เดียว · กดแล้วเปิดแท็บบัญชีทางขวาก่อนแล้วจึงสั่งงาน
  const acV = mkView('account');
  const acGo = (fn) => () => { ensureTab('tabAccount', 'profilePanel'); setTimeout(fn, 160); };
  sideGroup(acV, 'ac', '👤', 'บัญชี', () => [['✎', 'แก้ไขข้อมูล', () => { const b = $id('pfEdit'); if (b) b.click(); }],
    ['🌟', 'ข้อมูลดวงชะตา', () => scrollSec('ข้อมูลดวงชะตา')],
    ['🎟️', 'คูปองของฉัน', () => scrollSec('คูปองของฉัน')],
    ['🕘', 'ประวัติการดูดวง', () => scrollSec('ประวัติการดูดวง')],
    ['🙏', 'ประวัติบริการมงคล', () => scrollSec('ประวัติบริการมงคล')],
    ['📦', 'ประวัติการซื้อสินค้า', () => scrollSec('ประวัติการซื้อสินค้า')],
    ['👤', 'ข้อมูลสำหรับหมอดูประจำตัว', () => scrollSec('ข้อมูลสำหรับหมอดูประจำตัว')],
    ['🔗', 'เชื่อมบัญชี', () => scrollSec('เชื่อมบัญชี')],
    ['⚙️', 'ตั้งค่า', () => { const b = $id('pfGear'); if (b) b.click(); }],
  ].map(([icon, name, fn]) => ({ icon, name, key: name, run: acGo(fn) })), true, true);
  // ออกจากระบบ: อยู่ล่างสุดของแถบ (ใต้ LINE) เห็นเฉพาะตอนอยู่แท็บบัญชี
  const logoutBtn = sideBtn('🚪', 'ออกจากระบบ', () => { const b = $id('pfLogout'); if (b) b.click(); });
  logoutBtn.classList.add('side-logout');
  // สลับชุดเมนู: ตามที่ลูกค้ากดในแถบซ้าย (ถ้ามี) ไม่เช่นนั้นตามแท็บที่เปิดอยู่
  function showView() {
    const id = sideTab || curTab();
    const key = views[id] ? id : 'home';
    Object.entries(views).forEach(([k, v]) => { v.hidden = k !== key; });
    logoutBtn.hidden = key !== 'account';
    if (curTab() !== 'account' && acSec) { acSec = null; applySec(); }
    syncNav();
  }
  showView();
  // แท็บที่เปิดจริงเปลี่ยน (ลูกค้าเลือกรายการแล้ว) → กลับไปตามแท็บนั้น
  new MutationObserver(() => { sideTab = null; showView(); }).observe(tabbar, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
  new MutationObserver(syncNav).observe(nav, { childList: true, subtree: true, characterData: true });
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
    // วางในแถวปุ่มมุมขวาบนก่อนปุ่มโหมดสว่าง/มืด (.top-actions ถูกสร้างทีหลังโดย server-sync.js → รอจนมี)
    const place = () => {
      const row = document.querySelector('.top-actions');
      const theme = document.getElementById('themeBtn');
      if (!row || !theme || theme.parentNode !== row) return false;
      if (a.parentNode !== row || a.nextSibling !== theme) row.insertBefore(a, theme);
      return true;
    };
    if (!place()) {
      const mo = new MutationObserver(() => { if (place()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  bar.appendChild(foot);
  tabbar.parentNode.insertBefore(bar, tabbar);
  // ให้แถบซ้ายจรดขอบบนของแถบเมนูล่างพอดี (ไม่เหลือช่องว่าง)
  const syncBar = () => document.documentElement.style.setProperty('--bar-h', tabbar.offsetHeight + 'px');
  syncBar();
  window.addEventListener('resize', syncBar);
  if (window.ResizeObserver) new ResizeObserver(syncBar).observe(tabbar);
})();
