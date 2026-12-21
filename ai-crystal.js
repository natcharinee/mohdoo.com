// ===== ฉากหมอดูประจำตัว (หน้าแนะนำ "ดูดวงประจำวัน รายเดือน") =====
// แม่หมอ + ลูกแก้วที่เปลี่ยนภาพตามวัน (กดเพื่อเปลี่ยน) · มือถูรอบลูกแก้ว · ไพ่โคจร · ประกายเทียน
// ภาพทั้งหมดอยู่ใน assets/crystal/ · วาดบน canvas เฉพาะตอนมองเห็นอยู่ · เคารพ prefers-reduced-motion
(function () {
  'use strict';
  const { cos, sin, PI } = Math;
  const T = PI * 2;
  const DIR = 'assets/crystal/';
  const BKK = 25200000; // UTC+7 เป็นมิลลิวินาที: วันของลูกแก้วนับตามเวลาไทย
  const dayNow = () => new Date(Date.now() + BKK).getUTCDay();

  // รูปมือสองข้างของแม่หมอ (ใช้ตัดชั้นภาพมาถูรอบลูกแก้ว)
  const HANDS = [
    'M80 205 Q90 203 94 193 L106 163 Q108 148 114 136 L117 115 Q117 109 129 102 L145 90 L147 96 L172 69 L182 66 Q184 60 202 55 L218 47 L248 38 Q249 48 236 57 L265 54 L260 65 Q254 73 230 76 L204 87 L222 87 Q222 100 197 101 L186 111 L176 141 L179 150 Q186 150 202 131 Q222 108 232 114 Q238 127 211 151 L191 177 Q172 213 145 222 L115 244 L94 265 Q66 260 65 223Z',
    'M695 206 Q679 203 675 192 L665 167 L658 139 L654 122 L630 100 L623 98 L603 76 L593 70 L579 68 L550 53 L526 43 L531 56 L512 54 Q514 74 549 77 L568 87 L554 85 Q558 100 581 102 L594 141 L593 151 Q587 152 569 132 Q551 109 540 114 Q537 131 558 149 L582 177 Q594 215 624 222 L651 244 L673 266 Q708 259 699 218Z',
  ];
  const SPARKLE = new Path2D('M0 -1Q.05 -.05 .7 0Q.05 .05 0 1Q-.05 .05 -.7 0Q-.05 -.05 0 -1');

  function mount(root) {
    if (!root || root.dataset.mounted) return;
    root.dataset.mounted = '1';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mk = (cls, attrs) => Object.assign(document.createElement(cls[0]), attrs);
    const img = (src, cls) => { const i = mk(['img'], { src: DIR + src, alt: '', decoding: 'async' }); if (cls) i.className = cls; i.setAttribute('aria-hidden', 'true'); return i; };
    const base = img('center.webp', 'ac-base');
    const orb = mk(['button'], { className: 'ac-orb', type: 'button' });
    orb.setAttribute('aria-label', root.dataset.orbLabel || '');
    for (let i = 0; i < 7; i++) orb.appendChild(mk(['img'], { src: DIR + i + '.webp', alt: '', decoding: 'async' }));
    const cv = mk(['canvas'], { className: 'ac-cv', width: 1567, height: 627 });
    cv.setAttribute('aria-hidden', 'true');
    const stage = mk(['div'], { className: 'ac-stage' });
    const pull = (end) => { const b = mk(['button'], { className: 'ac-pull' + (end ? ' end' : ''), type: 'button' }); b.setAttribute('aria-label', root.dataset.pullLabel || ''); b.setAttribute('aria-pressed', 'false'); return b; };
    const pulls = [pull(false), pull(true)];
    stage.append(img('wing.webp', 'ac-wing'), img('wing.webp', 'ac-wing right'), img('lamp.webp', 'ac-lamp'), img('lamp.webp', 'ac-lamp far'),
      img('books.webp', 'ac-props books'), img('sphere.webp', 'ac-props sphere'), base, orb, cv, ...pulls);
    // ม่านเลื่อนเข้าเองตอนเปิด · กดขอบซ้าย/ขวาเพื่อเลื่อนออก/เข้า
    const curtains = (on) => { stage.classList.toggle('in', on); pulls.forEach((b) => b.setAttribute('aria-pressed', String(on))); };
    const intro = setTimeout(() => curtains(true), 240);
    pulls.forEach((b) => b.addEventListener('click', () => { clearTimeout(intro); curtains(!stage.classList.contains('in')); }));
    root.append(stage);
    const deck = new Image();
    deck.decoding = 'async';
    deck.src = DIR + 'deck.webp';
    const c = cv.getContext('2d');

    let page = dayNow(), current = page, last = 0, visible = true;
    const start = performance.now();
    let change = start, dayCheck = start;
    orb.children[page].classList.add('on');
    const next = (target) => {
      orb.children[page].classList.remove('on');
      page = typeof target === 'number' ? target : (page + 1) % 7;
      orb.children[page].classList.add('on');
      change = performance.now();
      if (still) draw(1, 4);
    };
    orb.addEventListener('click', () => next());

    const light = (x, y, r, color, alpha) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, 'transparent');
      c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const star = (x, y, r, k) => {
      c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = '#fff3db'; c.globalAlpha = k; c.fill(SPARKLE); c.restore();
    };

    let layers, shadow;
    const prep = () => {
      shadow = document.createElement('canvas'); shadow.width = 760; shadow.height = 320;
      const ctx = shadow.getContext('2d');
      for (let j = 0; j < 2; j++) {
        ctx.save();
        const g = ctx.createRadialGradient(383, 262, 191, 383, 262, 355);
        g.addColorStop(0, '#b172e4'); g.addColorStop(.19, '#452557'); g.addColorStop(.62, '#23102e'); g.addColorStop(1, '#13081d');
        ctx.fillStyle = ctx.strokeStyle = g; ctx.lineJoin = 'round'; ctx.lineWidth = 15; ctx.filter = 'blur(3px)';
        const path = new Path2D(HANDS[j]); ctx.fill(path); ctx.stroke(path); ctx.restore();
      }
      layers = HANDS.map((p) => {
        const a = document.createElement('canvas'); a.width = 760; a.height = 320;
        const b = a.getContext('2d'); b.clip(new Path2D(p)); b.drawImage(base, -245, -520); return a;
      });
    };
    const rub = (t) => {
      if (!base.naturalWidth) return;
      if (!layers) prep();
      c.save(); c.translate(245, 520); c.drawImage(shadow, 0, 0);
      for (let j = 0; j < 2; j++) {
        const x = j ? 680 : 87, y = 232, s = j ? -1 : 1;
        const ph = t * 1.47 + j * 3.14, u = .5 + .5 * sin(ph), angle = s * (.14 + .067 * u);
        c.save(); c.translate(x, y); c.rotate(angle); c.translate(5 * s * sin(ph), 5 * sin(ph)); c.translate(-x, -y); c.drawImage(layers[j], 0, 0); c.restore();
        const h = j ? 512 : 264, v = 57;
        let xx = x + (h - x) * cos(angle) - (v - y) * sin(angle), yy = y + (h - x) * sin(angle) + (v - y) * cos(angle);
        xx += 5 * s * sin(ph); yy += 5 * sin(ph);
        c.save(); c.globalCompositeOperation = 'lighter';
        light(xx, yy, 42, '#edafff', .25 + .42 * u); star(xx, yy, 5 + 6 * u, .42 + .5 * u);
        c.restore();
      }
      c.restore();
    };
    const CARD_FACE = [0, 2, 1, 3, 4, 0, 1, 2, 3, 4, 1];
    const TORCH = [[449, 583], [518, 505], [589, 583]];
    const CONST = [[[-195, 451], [-126, 362], [-32, 385], [41, 309], [81, 343]], [[1150, 347], [1207, 411], [1300, 385], [1362, 462], [1415, 403]]];
    function draw(t, age) {
      c.setTransform(.5, 0, 0, .5, 470, 0); // พิกัดเดิม 3134×1254 · วาดครึ่งความละเอียดเพื่อประหยัดเครื่อง
      c.clearRect(-940, 0, 3134, 1254); c.globalAlpha = 1; rub(t); c.globalCompositeOperation = 'lighter';
      for (const side of [1, -1]) for (const [u, y] of TORCH) {
        const x = 627 + side * (u - 1567), f = sin(7 * t + x) + .6 * cos(12 * t + y);
        light(x, y, 65 + 9 * f, '#ff9648', .26 + .1 * f); light(x + f, y - 3, 16, '#ffe9a4', .44 + .13 * f);
      }
      for (const [x, y] of [[628, 103], [633, 505], [631, 1011], [845, 66], [414, 66], [538, 641], [164, 189], [1076, 162]]) star(x, y, 16, (.5 + .5 * sin(2 * t + x)) ** 5);
      for (const [x, y] of [[-84, 987], [-110, 1045], [1428, 888], [1382, 954]]) star(x, y, 15, (.5 + .5 * sin(t * 1.75 + x)) ** 5);
      for (const g of CONST) {
        c.beginPath(); for (const [x, y] of g) c.lineTo(x, y); c.strokeStyle = '#dbc3ff'; c.lineWidth = 1.6; c.globalAlpha = .22; c.stroke();
        for (const [x, y] of g) { light(x, y, 14, '#b892ff', .45); star(x, y, 6 + 3 * sin(t + x), .72); }
      }
      light(628, 783, 248, '#c48cff', .11 + .05 * cos(2 * t) + .6 * Math.exp(-((age - .53) ** 2) / .12));
      for (let j = 0; j < 64; j++) { const a = j * 2.4 + t * (.22 + j % 3 * .12), r = 119 + j % 14 * 5; star(628 + r * cos(a), 781 + r * sin(a), 2 + j % 5, .46 + .45 * cos(t * 3 + j)); }
      c.globalCompositeOperation = 'source-over';
      if (!deck.naturalWidth) return;
      const cards = Array.from({ length: 15 }, (_, j) => { const a = t * T / 23 + j * T / 15; return { a, j, z: sin(a) }; }).sort((p, q) => p.z - q.z);
      for (const { a, j, z } of cards) {
        const x = 628 + 882 * cos(a), y = 606 + 335 * z + 51 * cos(a) + 19 * sin(3 * a + j);
        const k = z < 0 ? Math.min(1, Math.max(0, (Math.abs(x - 628) - 163) / 114)) : 1;
        if (!k) continue;
        const flip = cos(2 * a + j * 3.87 + .36 * sin(t + j)), id = flip < 0 ? 5 : CARD_FACE[j % 11], w = 91 + 24 * z, h = w * 1.49;
        c.save(); c.globalAlpha = k * (.91 + .09 * z); c.translate(x, y); c.rotate(.42 * sin(2 * a + j) + .23 * cos(a));
        c.transform(Math.max(.042, Math.abs(flip)), .22 * cos(a), .13 * sin(a), .89 - .12 * cos(2 * a), 0, 0);
        c.shadowColor = '#0d001abb'; c.shadowBlur = 7; c.shadowOffsetY = 4;
        c.drawImage(deck, 97.5 + 280 * (id % 3), 5 + 320 * Math.floor(id / 3), 205, 306, -w / 2, -h / 2, w, h); c.restore();
      }
    }

    function frame(now) {
      if (!root.isConnected) return; // หน้าถูกวาดใหม่แล้ว: เลิกวนลูป
      if (visible && !document.hidden && now - last > 30) {
        if (now - change >= 7200) next();
        if (now - dayCheck > 30000) { dayCheck = now; if (dayNow() !== current) { current = dayNow(); next(current); } }
        draw((now - start) / 1000, (now - change) / 1000); last = now;
      }
      requestAnimationFrame(frame);
    }
    if (still) {
      base.addEventListener('load', () => draw(1, 4));
      deck.addEventListener('load', () => draw(1, 4));
    } else {
      if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(root);
      requestAnimationFrame(frame);
    }
  }
  window.mountCrystal = mount;
})();
