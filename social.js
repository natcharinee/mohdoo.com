// ===== สมัคร/เข้าสู่ระบบด้วย LINE และ Google (ฝั่งหน้าเว็บ) =====
// ปุ่มในแผ่นสมัคร → ผู้ให้บริการ → กลับมาที่ /?social=… · บัญชีใหม่ยืนยันเบอร์ด้วย OTP ครั้งเดียว
(() => {
  const NAMES = { line: 'LINE', google: 'Google' };
  const LABELS = {
    register: { line: 'สมัครด้วย LINE', google: 'สมัครด้วย Google' },
    login: { line: 'เข้าสู่ระบบด้วย LINE', google: 'เข้าสู่ระบบด้วย Google' },
  };
  const ERRORS = {
    social_state: 'ลิงก์เข้าสู่ระบบหมดอายุ กดปุ่มใหม่อีกครั้งนะคะ', social_cancelled: 'ยกเลิกการเชื่อมต่อแล้ว', social_failed: 'เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง',
    social_in_use: 'บัญชี LINE/Google นี้เชื่อมกับเบอร์อื่นอยู่แล้ว', social_has_other: 'เบอร์นี้เชื่อมกับ LINE/Google บัญชีอื่นอยู่แล้ว ยกเลิกการเชื่อมเดิมในหน้าบัญชีก่อน',
    social_staff: 'บัญชีทีมงานเข้าสู่ระบบด้วยเบอร์โทรเท่านั้น', login_required: 'กรุณาเข้าสู่ระบบอีกครั้ง', blocked: 'บัญชีนี้ถูกระงับ ติดต่อทีมงาน',
  };
  const ADD_FRIEND = 'https://line.me/R/ti/p/@mohdoo';
  // Google ไม่ยอมให้ล็อกอินในเบราว์เซอร์ที่ฝังในแอป (LINE, Facebook, Instagram) → ไม่แสดงปุ่มที่กดแล้วเจอข้อผิดพลาด
  const inApp = /\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
  const box = document.getElementById('socialAuth');
  const banner = document.getElementById('socialPending');
  const dailyRow = document.getElementById('lineDailyRow');
  const usable = () => ((window.SERVER && window.SERVER.social) || []).filter((p) => !(p === 'google' && inApp));
  let pending = null; // ผู้ให้บริการที่รอผูกกับเบอร์ที่กำลังยืนยัน

  function paintButtons() {
    const mode = document.querySelector('#sheet .tabs').dataset.active === 'login' ? 'login' : 'register';
    const on = usable();
    box.hidden = !!pending || !on.length;
    box.querySelectorAll('[data-social]').forEach((a) => {
      a.hidden = !on.includes(a.dataset.social);
      a.querySelector('span').textContent = LABELS[mode][a.dataset.social];
    });
  }
  function setPending(provider, name) {
    pending = provider;
    banner.hidden = !provider;
    if (provider) {
      banner.querySelector('b').textContent = `${NAMES[provider]}${name ? ` · ${name}` : ''}`;
      banner.querySelector('b').setAttribute('translate', 'no');
    }
    paintButtons();
  }
  new MutationObserver(paintButtons).observe(document.querySelector('#sheet .tabs'), { attributes: true, attributeFilter: ['data-active'] });
  // ปิดแผ่นทั้งที่ยังไม่ยืนยันเบอร์ → ทิ้งตัวตนที่รอไว้ (กันไปผูกกับคนถัดไปที่ใช้เครื่องเดียวกัน)
  const sheetEl = document.getElementById('sheet');
  new MutationObserver(() => {
    if (sheetEl.getAttribute('aria-hidden') !== 'true' || !pending) return;
    setPending(null);
    srv('auth/social/cancel', { method: 'POST' }).catch(() => {});
  }).observe(sheetEl, { attributes: true, attributeFilter: ['aria-hidden'] });

  // เรียกจาก srvVerify: ส่งตัวตนที่รออยู่ไปกับการยืนยันเบอร์ แล้วแจ้งผล
  window.socialPending = () => pending;
  window.socialVerified = (r) => {
    if (dailyRow) dailyRow.hidden = !(r.social && r.social.linked && r.social.provider === 'line');
    if (!r.social) return;
    pending = null;
    banner.hidden = true;
    paintButtons();
    if (!r.social.linked) setTimeout(() => toast(ERRORS[r.social.reason] || ERRORS.social_failed), 2600);
  };

  const remember = (user) => { // อัปเดตสถานะการเชื่อมต่อในเครื่อง แล้ววาดหน้าบัญชีใหม่
    const u = currentUser();
    if (!u) return;
    u.social = user.social;
    persistUser(u);
    if (typeof renderProfile === 'function') renderProfile();
  };
  const setDaily = (on) => srv('me/line-consent', { method: 'POST', body: { on } }).then((r) => remember(r.user));

  // อ่านค่าก่อนที่ script.js จะ reset ฟอร์ม (capture)
  document.getElementById('infoForm').addEventListener('submit', (e) => {
    if (dailyRow.hidden || !e.target.lineDaily.checked) return;
    setTimeout(() => setDaily(true).catch(() => toast('บันทึกการรับดวงทาง LINE ไม่สำเร็จ เปิดได้อีกครั้งในหน้าบัญชี')), 0);
  }, true);

  // การ์ดในหน้าบัญชี
  window.socialCard = (u) => {
    const on = usable();
    const linked = u.social || {};
    if (!window.SERVER || ['admin', 'staff'].includes(u.role)) return '';
    const rows = Object.keys(NAMES).filter((p) => linked[p] || on.includes(p)).map((p) => `<div class="soc-row"><b translate="no">${NAMES[p]}</b>${linked[p]
      ? `<span>เชื่อมแล้ว ✓</span><button type="button" class="link" data-unlink="${p}">ยกเลิกการเชื่อม</button>`
      : `<a class="link" href="/api/v1/auth/${p}/start?mode=link">เชื่อมต่อ</a>`}</div>`).join('');
    if (!rows) return '';
    return `<section class="pf-card soc-card"><div class="sec-head"><h3>เชื่อมบัญชี</h3></div>${rows}${linked.line ? `
      <label class="soc-daily"><input type="checkbox" data-line-daily${linked.line.daily ? ' checked' : ''}> <span>ยินยอมรับดวงรายวันทาง LINE (สำหรับสมาชิกรายเดือน จะเริ่มส่งเมื่อเปิดบริการ)</span></label>
      ${linked.line.friend ? '' : `<p class="pf-note">ต้องเพิ่มเพื่อนก่อนจึงจะส่งข้อความถึงคุณได้ · <a href="${ADD_FRIEND}" target="_blank" rel="noopener">เพิ่มเพื่อนใน LINE</a></p>`}` : ''}</section>`;
  };
  document.addEventListener('change', (e) => {
    const c = e.target.closest('[data-line-daily]');
    if (c) setDaily(c.checked).catch((err) => { c.checked = !c.checked; toast(err.message); });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-unlink]');
    if (!b || !confirm('ยกเลิกการเชื่อมบัญชีนี้? ยังเข้าสู่ระบบด้วยเบอร์โทรได้ตามเดิม')) return;
    srv(`me/social/${b.dataset.unlink}`, { method: 'DELETE' }).then((r) => remember(r.user)).catch((err) => toast(err.message));
  });

  // กลับจากหน้าผู้ให้บริการ
  const url = new URL(location.href);
  const result = url.searchParams.get('social');
  const error = url.searchParams.get('social_error');
  if (result || error) {
    url.searchParams.delete('social'); url.searchParams.delete('social_error');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }
  serverReady.then(async () => {
    paintButtons();
    if (!window.SERVER) return;
    if (error) toast(ERRORS[error] || ERRORS.social_failed);
    else if (result === 'ok') toast('เข้าสู่ระบบสำเร็จ ✦');
    else if (result === 'linked') toast('เชื่อมบัญชีแล้ว ✓');
    else if (result === 'phone') {
      const r = await srv('auth/social/pending').catch(() => ({}));
      if (!r.pending) return toast(ERRORS.social_state);
      setTimeout(() => {
        openSheet('register', 'ยืนยันเบอร์มือถือครั้งเดียว ครั้งต่อไปกดปุ่มเดียวเข้าได้เลย');
        setPending(r.pending.provider, r.pending.name);
      }, 600);
    }
  });
})();
