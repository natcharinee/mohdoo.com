// ===== เพลงพื้นหลัง (ปุ่มเปิด/ปิดเสียงมุมขวาบน) =====
// ปิดไว้เป็นค่าเริ่มต้น (เบราว์เซอร์ไม่ให้เล่นเสียงเองก่อนผู้ใช้กด) · จำค่าไว้ในเครื่อง · ค่อยๆ ดังขึ้น/เบาลง
// ไฟล์เสียง: assets/audio/bg-ambient.m4a (ที่มาและใบอนุญาตอยู่ใน assets/audio/LICENSE.md)
(() => {
  const KEY = 'mohdooMusic';
  const SRC = 'assets/audio/bg-ambient.m4a';
  const VOL = 0.25;
  const FADE_MS = 1500;
  const store = {
    get: () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
    set: (on) => { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* โหมดส่วนตัว: ไม่จำค่า */ } },
  };
  let audio = null;
  let want = store.get();        // ผู้ใช้ต้องการให้เล่นอยู่
  let fadeTimer = 0;
  let btn = null;

  const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>';

  const fadeTo = (target, done) => {
    clearInterval(fadeTimer);
    const from = audio.volume;
    const t0 = performance.now();
    fadeTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / FADE_MS);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 50);
  };
  const render = (playing) => {
    if (!btn) return;
    btn.innerHTML = playing ? ICON_ON : ICON_OFF;
    btn.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'ปิดเพลงพื้นหลัง' : 'เปิดเพลงพื้นหลัง';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };
  const start = () => {
    if (!audio) {
      audio = new Audio(SRC);
      audio.loop = true;
      audio.preload = 'none';
    }
    audio.volume = 0;
    return audio.play().then(() => { fadeTo(VOL); render(true); return true; }).catch(() => { render(false); return false; });
  };
  const stop = () => { if (audio) fadeTo(0, () => audio.pause()); render(false); };

  const toggle = () => {
    want = !(want && audio && !audio.paused);
    store.set(want);
    if (want) start(); else stop();
  };

  // เคยเปิดไว้ → เริ่มเล่นหลังผู้ใช้แตะหน้าเว็บครั้งแรก (เบราว์เซอร์ไม่ให้เล่นเอง)
  const resumeOnGesture = () => {
    const go = () => { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); if (want && (!audio || audio.paused)) start(); };
    addEventListener('pointerdown', go, true);
    addEventListener('keydown', go, true);
  };
  // หน้าจอถูกซ่อน (สลับแท็บ/ล็อกจอ) → พักเพลง กลับมาแล้วเล่นต่อ
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.hidden) audio.pause();
    else if (want) audio.play().catch(() => {});
  });

  // วางไว้ติดหน้าปุ่มโหมดสว่าง/มืด ในแถวเดียวกัน (สมาชิก: .top-actions · ผู้เยี่ยมชม: #app)
  // ปุ่มโหมดอาจถูกย้ายเข้า .top-actions ทีหลัง (server-sync.js) → วางซ้ำตามตำแหน่งล่าสุดจนกว่าจะอยู่ใน .top-actions
  const place = () => {
    const anchor = document.getElementById('themeBtn');
    if (!anchor) return false;
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'musicBtn';
      btn.type = 'button';
      btn.className = 'theme-btn music-btn';
      btn.addEventListener('click', toggle);
      render(false);
      if (want) resumeOnGesture();
    }
    if (btn.nextSibling !== anchor) anchor.before(btn);
    return !!anchor.closest('.top-actions');
  };
  if (!place()) {
    const mo = new MutationObserver(() => { if (place()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 20000); // ผู้เยี่ยมชมไม่มี .top-actions → เลิกรอ
  }
})();
