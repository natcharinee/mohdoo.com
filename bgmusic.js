// ===== เพลงพื้นหลัง (ปุ่มเปิด/ปิดเสียงมุมขวาบน) =====
// ปิดไว้เป็นค่าเริ่มต้น (เบราว์เซอร์ไม่ให้เล่นเสียงเองก่อนผู้ใช้กด) · กดเปิดครั้งเดียว ครั้งต่อไปเล่นทันทีที่เข้าเว็บ
// (ลองเล่นเองก่อน ถ้าเบราว์เซอร์ไม่ยอมจึงรอการแตะแรก) · เล่นต่อจากตำแหน่งเดิม · จำค่าไว้ในเครื่อง · ค่อยๆ ดังขึ้น/เบาลง
// ไฟล์เสียง: assets/audio/bg-ambient.m4a (ที่มาและใบอนุญาตอยู่ใน assets/audio/LICENSE.md)
(() => {
  const KEY = 'mohdooMusic';
  const POS_KEY = 'mohdooMusicPos';   // ตำแหน่งเพลง (วินาที) เล่นต่อจากเดิมเมื่อเปิดหน้าใหม่
  const SRC = 'assets/audio/bg-ambient.m4a';
  const VOL = 0.25;
  const FADE_MS = 1500;
  const store = {
    get: () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
    set: (on) => { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* โหมดส่วนตัว: ไม่จำค่า */ } },
  };
  const pos = {
    get: () => { try { const v = parseFloat(localStorage.getItem(POS_KEY)); return Number.isFinite(v) && v > 0 ? v : 0; } catch { return 0; } },
    set: (t) => { try { localStorage.setItem(POS_KEY, String(Math.floor(t))); } catch { /* ไม่จำตำแหน่ง */ } },
  };
  let audio = null;
  let posTimer = 0;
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
      const resumeAt = pos.get();
      if (resumeAt) audio.addEventListener('loadedmetadata', () => { if (resumeAt < (audio.duration || Infinity) - 1) audio.currentTime = resumeAt; }, { once: true });
    }
    audio.volume = 0;
    return audio.play().then(() => {
      fadeTo(VOL); render(true);
      clearInterval(posTimer);
      posTimer = setInterval(() => { if (audio && !audio.paused) pos.set(audio.currentTime); }, 2000);
      return true;
    }).catch(() => { render(false); return false; });
  };
  const stop = () => { if (audio) { pos.set(audio.currentTime); fadeTo(0, () => audio.pause()); } clearInterval(posTimer); render(false); };

  const toggle = () => {
    want = !(want && audio && !audio.paused);
    store.set(want);
    if (want) start(); else stop();
  };

  // เคยเปิดไว้ → ลองเล่นทันทีที่เข้าเว็บ ถ้าเบราว์เซอร์ไม่ยอม (ยังไม่เคยมีการแตะ) → เล่นหลังแตะหน้าเว็บครั้งแรก
  const resumeOnGesture = () => {
    const go = (e) => {
      if (e && e.target && e.target.closest && e.target.closest('#musicBtn')) return; // แตะที่ปุ่มเพลงเอง ให้ปุ่มจัดการ
      removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true);
      if (want && (!audio || audio.paused)) start();
    };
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
      if (want) { resumeOnGesture(); start(); }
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
