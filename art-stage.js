// ===== ฉากภาพวาด + เอฟเฟกต์ประกายของศาสตร์ไทย 7 ศาสตร์ (หน้าแนะนำศาสตร์ใน world.html) =====
// ภาพ: assets/stage/<id>.webp (พื้นโปร่งใส 1200×800) · เอฟเฟกต์วาดบน <canvas class="art-stage" data-art="<id>"> ด้วยโค้ดนี้
// ใช้งาน: world.js ใส่ <canvas> ให้ แล้วไฟล์นี้ดูแลเอง (ดู DOM ด้วย MutationObserver · วนเฉพาะตอนมี canvas บนหน้า)
// แตะ/กดที่ภาพ = เล่นเอฟเฟกต์ใหม่ · prefers-reduced-motion = แสดงภาพนิ่ง (แตะแล้วเล่นครั้งเดียว) · พักการวาดเมื่อแท็บถูกซ่อนหรือภาพไม่อยู่บนจอ
(() => {
  const IDS = ['thai-astro', 'seven-nine', 'signature', 'taksa-mahayuk', 'taksa', 'brahma-cards', 'siamsi'];
  const W = 1200, H = 800;
  const { sin, cos, PI } = Math, tau = PI * 2;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs = {};
  const imgOf = (id) => {
    if (!imgs[id]) { const im = new Image(); im.decoding = 'async'; im.src = `assets/stage/${id}.webp`; imgs[id] = im; }
    return imgs[id];
  };

  // ประกายสี่แฉกสีทอง
  function spark(c, x, y, r) {
    if (r <= 0) return;
    c.save(); c.translate(x, y); c.shadowBlur = 13; c.shadowColor = '#ffb956'; c.fillStyle = '#fff7ca'; c.beginPath();
    for (let j = 0; j < 4; j++) { c.moveTo(0, -r); c.quadraticCurveTo(0, 0, r * 0.74, 0); c.lineTo(0, 1); c.fill(); c.rotate(PI / 2); }
    c.restore();
  }

  // วาดหนึ่งเฟรม · idx = ลำดับศาสตร์ใน IDS · t = เวลา (วินาที) · start = เวลาที่เริ่มเล่นเอฟเฟกต์เด่น (2.6 วินาที)
  function draw(c, im, idx, t, start) {
    const u = Math.min(1, (t - start) / 2.6), a = sin(PI * u) ** 2, w = t * 0.8 + u * tau;
    c.clearRect(0, 0, W, H); c.save(); c.translate(600, 400);
    // ประกายลอยเป็นวงรอบภาพ (ทุกศาสตร์)
    for (let j = 0; j < 22; j++) {
      const q = j * 2.4 + t * 0.035, d = 1 + 0.08 * sin(j * 19);
      spark(c, 490 * d * cos(q), 330 * d * sin(q), (4 + 4 * sin(j * 32 + t * 1.8)) * (1 + a));
    }
    c.scale(0.94, 0.94);
    if (idx === 6) c.rotate(0.018 * sin(t * 2) + 0.135 * a * sin(u * 32)); // เซียมซี: กระบอกสั่น
    if (idx === 3) c.rotate(tau * (u - sin(tau * u) / tau));                // ทักษามหายุค: นาฬิกาทรายพลิก
    c.translate(-600, -400); c.drawImage(im, 0, 0, W, H);
    if (idx === 0) { // โหราศาสตร์ไทย: ดาวเคราะห์โคจร
      for (let j = 0; j < 3; j++) { const q = w * 0.5 + j * tau / 3; spark(c, 600 + 370 * cos(q), 400 + 370 * sin(q), 16 + 10 * a); }
      spark(c, 600, 390, 12 + 25 * a);
    }
    if (idx === 1) { // 7 ตัว 9 ฐาน: ตารางเลขเรืองเป็นระลอก
      for (let j = 0; j < 63; j++) {
        const x = 275 + j % 7 * 108, y = 195 + Math.floor(j / 7) * 61;
        const f = Math.max(0, cos(j % 7 * 0.66 + Math.floor(j / 7) * 0.38 - t * 2 - u * tau)) ** 9;
        c.fillStyle = 'rgba(255,196,69,' + f * 0.48 + ')'; c.fillRect(x - 49, y - 26, 98, 52); spark(c, x + 30, y - 10, 11 * f);
      }
    }
    if (idx === 2) { // ลายเซ็นมงคล: เส้นลายเซ็นถูกเขียนขึ้นทีละช่วง
      const p = u < 1 ? u : (t % 7) / 5;
      if (p <= 1) {
        const path = new Path2D('M105 585 C126 505 590 247 520 342 S-70 745 205 610 Q452 487 580 423 L522 498 680 426 639 480 783 421 756 451 902 429');
        c.save(); c.strokeStyle = '#ffd883'; c.shadowColor = '#e59848'; c.shadowBlur = 10; c.lineWidth = 6;
        c.setLineDash([130, 3000]); c.lineDashOffset = 130 - p * 1850; c.stroke(path); c.restore();
      }
    }
    if (idx === 3) for (let j = 0; j < 26; j++) { const f = (j / 26 + t * 0.65) % 1; spark(c, 600 + sin(j * 53) * f * 9, 392 + f * 137, 4 + 3 * f); } // ทรายไหล
    if (idx === 4) for (let j = 0; j < 3; j++) { // ทักษาตั้งชื่อ: ประกายวนรอบสามจุด
      const q = w * 2 - j * 2.1;
      spark(c, [278, 600, 914][j] + 131 * cos(q), [400, 244, 400][j] + 146 * sin(q), 15 + 9 * sin(q) + 12 * a);
    }
    if (idx === 5) for (let j = 0; j < 3; j++) { // ไพ่พรหมญาณ: แสงตกลงมา
      const f = (t * 0.24 + u + j / 3) % 1;
      spark(c, [220, 600, 980][j] + (j - 1) * (330 - 660 * f) * 0.2, 145 + 510 * f, 32 * sin(PI * f));
    }
    if (idx === 6) for (let j = 0; j < 9; j++) { // เซียมซี: ควันลอยขึ้น
      const f = (t * 0.45 + u + j * 0.028) % 1;
      spark(c, 762 + f * 205 + sin(9 * f) * 20, 242 - f * 280, (18 - j) * sin(PI * f));
    }
    c.restore();
  }

  const states = new WeakMap();
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.art-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    const idx = Math.max(0, IDS.indexOf(cv.dataset.art));
    const im = imgOf(IDS[idx]);
    s = { idx, im, c: cv.getContext('2d'), t: 0, start: reduce() ? -10 : 0, still: reduce() };
    im.addEventListener('load', () => { s.dirty = true; kick(); });
    const play = () => { s.start = s.t; s.still = false; s.once = reduce(); kick(); };
    cv.addEventListener('click', play);
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
    s.dirty = true;
    states.set(cv, s);
    return s;
  }
  function frame(now) {
    raf = 0;
    const list = live();
    if (!list.length) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    if (now - last >= 30) {
      last = now;
      for (const cv of list) {
        const s = stateOf(cv);
        if (!s.im.naturalWidth || (!visible(cv) && !s.dirty)) continue;
        if (!s.still || s.dirty) {
          if (!s.still) s.t += dt;
          draw(s.c, s.im, s.idx, s.t, s.start);
          s.dirty = false;
          if (s.once && s.t - s.start > 2.6) { s.still = true; s.once = false; }
        }
      }
    }
    if (!document.hidden && list.some((cv) => { const s = stateOf(cv); return !s.still || s.dirty; })) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now() - 31; raf = requestAnimationFrame(frame); } }

  document.addEventListener('visibilitychange', kick);
  new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.art-stage') || n.querySelector?.('canvas.art-stage'))))) kick(); })
    .observe(document.documentElement, { childList: true, subtree: true });
  kick();
  window.ArtStage = { IDS, draw };
})();
