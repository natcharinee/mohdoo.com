// ===== ฉากภาพวาด + เอฟเฟกต์ประกายของศาสตร์ไทย 7 ศาสตร์ + ศาสตร์จีน 8 ศาสตร์ (หน้าแนะนำศาสตร์ใน world.html) =====
// ภาพ: assets/stage/<id>.webp (พื้นโปร่งใส 1200×800) · เอฟเฟกต์วาดบน <canvas class="art-stage" data-art="<id>"> ด้วยโค้ดนี้
// ใช้งาน: world.js ใส่ <canvas> ให้ แล้วไฟล์นี้ดูแลเอง (ดู DOM ด้วย MutationObserver · วนเฉพาะตอนมี canvas บนหน้า)
// แตะ/กดที่ภาพ = เล่นเอฟเฟกต์ใหม่ · prefers-reduced-motion = แสดงภาพนิ่ง (แตะแล้วเล่นครั้งเดียว) · พักการวาดเมื่อแท็บถูกซ่อนหรือภาพไม่อยู่บนจอ
(() => {
  // 0–6 = ศาสตร์ไทย · 7–14 = ศาสตร์จีน (cn-siamsi = เซียมซีเมื่อเปิดจากหมวดจีน) · 15–31 = ศาสตร์ประเทศอื่น
  const IDS = ['thai-astro', 'seven-nine', 'signature', 'taksa-mahayuk', 'taksa', 'brahma-cards', 'siamsi',
    'bazi', 'ziwei', 'iching', 'mianxiang', 'fengshui', 'qimen', 'meihua', 'cn-siamsi',
    // 15–31 = ศาสตร์ญี่ปุ่นถึงมาดากัสการ์ (ลำดับตามไฟล์ภาพ 01–17)
    'omikuji', 'saju', 'jyotisha', 'prashna', 'vastu', 'mahabote', 'lao-horo', 'khmer-horo', 'sho-mo', 'tarot', 'lenormand', 'uranian', 'western', 'coffee', 'raml', 'ifa', 'sikidy'];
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
    if (idx === 14) c.rotate(0.008 * sin(t * 2) + 0.095 * a * sin(u * 36)); // เซียมซีจีน: กระบอกสั่น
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
    if (idx >= 7 && idx < 15) drawChina(c, im, idx - 7, t, u, a, w);
    else if (idx >= 15) drawGlobal(c, im, idx - 15, t, u, a, w);
    c.restore();
  }

  // เอฟเฟกต์ศาสตร์จีน (k = 0 ปาจื้อ · 1 จื่อเวย · 2 อี้จิง · 3 โหงวเฮ้ง · 4 ฮวงจุ้ย · 5 ฉีเหมิน · 6 เหมยฮวา · 7 เซียมซี) พิกัดอยู่ในพื้นที่ภาพ 1200×800
  function drawChina(c, im, k, t, u, a, w) {
    const sp = (x, y, r) => spark(c, x, y, r);
    const phase = t * 0.13 + u;
    const light = (x, y, r, v) => {
      if (v <= 0) return;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,243,170,' + v * 0.9 + ')'); g.addColorStop(1, 'rgba(255,179,90,0)');
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); sp(x, y, 22 * v);
    };
    const spin = (x, y, r, q) => { c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip(); c.rotate(q); c.drawImage(im, -x, -y, W, H); c.restore(); };
    const trace = (pts) => { const n = pts.length; pts.forEach(([x, y], j) => light(x, y, 54 + 28 * a, Math.max(0, cos(tau * (phase - j / n))) ** (n * 1.5))); };
    if (k === 0) { // ปาจื้อ: เส้นแสงกวาดผ่านแผ่นป้ายสี่เสา
      for (let i = 0; i < 4; i++) {
        const p = (phase * 2 + 1 - i * 0.19) % 1, x = 305 + 198 * i, y = 132 + p * 405;
        c.save(); c.globalAlpha = sin(p * PI); c.shadowColor = '#f9c254'; c.shadowBlur = 15; c.strokeStyle = '#fff3c8'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x - 75, y); c.lineTo(x + 75, y); c.stroke(); light(x, y, 80, 0.85); c.restore();
      }
    }
    if (k === 1) { // จื่อเวย: ดาวกลางเรืองและแสงวิ่งรอบ 12 วัง
      light(600, 397, 130, 0.6 + 0.35 * cos(w * 3));
      trace([[325, 139], [507, 139], [690, 139], [875, 139], [875, 304], [875, 480], [875, 650], [690, 650], [507, 650], [325, 650], [325, 480], [325, 304]]);
      for (let j = 0; j < 4; j++) sp(600 + 136 * cos(w + j * PI / 2), 393 + 136 * sin(w + j * PI / 2), 12);
    }
    if (k === 2) { // อี้จิง: แสงไหลตามเส้นของเหรียญและหน้าหนังสือ
      for (let j = 0; j < 6; j++) { const p = (phase * 1.6 + 1 - j * 0.09) % 1; light(722 + 250 * p, 507 - j * 48, 33, sin(PI * p) ** 2); }
      trace([[166, 314], [236, 437], [324, 539]]);
    }
    if (k === 3) { // โหงวเฮ้ง: เส้นสแกนไล่ใบหน้าและจุดสำคัญเรืองตาม
      const p = (1 - cos(phase * tau)) / 2, y = 278 + 380 * p;
      c.save(); c.beginPath(); c.ellipse(600, 468, 180, 210, 0, 0, tau); c.clip();
      const g = c.createLinearGradient(0, y - 36, 0, y + 5); g.addColorStop(0, '#fff4c300'); g.addColorStop(1, '#fff4c366');
      c.fillStyle = g; c.fillRect(400, y - 36, 400, 41); c.fillStyle = '#fff8db'; c.fillRect(400, y, 400, 2); c.restore();
      for (const [x, h] of [[600, 278], [488, 334], [496, 479], [482, 548], [527, 625], [600, 661]]) for (const b of [-1, 1]) light(600 + b * (x - 600), h, 29, Math.exp(-((h - y) ** 2) / 1450));
    }
    if (k === 4) { // ฮวงจุ้ย: เข็มทิศกลางหมุน + แสงโคจรรอบกรอบ
      const q = 0.12 * sin(2 * t) + tau * (1 - (1 - u) ** 3) + 0.3 * a * sin(18 * u);
      spin(600, 394, 76, q); sp(600 + 69 * sin(q), 394 - 69 * cos(q), 13);
      for (let j = 0; j < 2; j++) sp(600 + 283 * sin(w + j * PI), 394 - 283 * cos(w + j * PI), 17);
    }
    if (k === 5) { // ฉีเหมิน: ธงมีอักษร 奇門遁甲 + แสงวิ่งตามช่องในกระดาน
      c.save(); c.translate(942, 139); c.fillStyle = '#eed1a3'; c.beginPath(); c.arc(0, 0, 51, 0, tau); c.fill();
      c.fillStyle = '#452036'; c.font = 'bold 28px serif'; c.textAlign = 'center'; c.fillText('奇 門', 0, -3); c.fillText('遁 甲', 0, 28); c.restore();
      trace([[440, 344], [600, 344], [760, 344], [778, 430], [805, 526], [600, 526], [392, 526], [420, 430], [600, 430]]);
    }
    if (k === 6) { // เหมยฮวา: จี้ไท่เก๊กหมุน + กลีบดอกไม้ร่วง
      spin(781, 375, 72, t * 0.22 + tau * u);
      for (let j = 0; j < 10; j++) {
        const p = (t * 0.14 + j * 0.318 + u) % 1;
        c.save(); c.translate(315 + j * 30 + 60 * sin(7 * p + j), 145 + 617 * p); c.rotate(p * 8 + j); c.globalAlpha = sin(PI * p);
        c.fillStyle = j % 2 ? '#e5a0b6' : '#ffdedb'; c.beginPath(); c.ellipse(0, 0, 6, 13, 0, 0, tau); c.fill(); c.restore();
      }
    }
    if (k === 7) { // เซียมซีจีน: แสงบนปลายไม้ + ควันลอย
      trace([[423, 65], [504, 34], [567, 36], [635, 21], [731, 57]]);
      for (let j = 0; j < 12; j++) { const p = (t * 0.45 + j * 0.083 + u) % 1; sp(565 + 140 * sin(j * 41) * (1 + p), 163 - 245 * p, 13 * sin(p * PI) * (1 + a)); }
    }
  }

  // เอฟเฟกต์ศาสตร์ญี่ปุ่น–มาดากัสการ์ (k = ลำดับไฟล์ภาพ 0–16) · 0–4 = ญี่ปุ่น เกาหลี อินเดีย ×3 · 5–16 = เมียนมาถึงมาดากัสการ์ · พิกัดอยู่ในพื้นที่ภาพ 1200×800
  function drawGlobal(c, im, k, t, u, a, w) {
    const sp = (x, y, r) => spark(c, x, y, r);
    if (k < 5) {
      const phase = t * 0.12 + u;
      const glow = (x, y, r, v) => {
        if (v <= 0) return;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,246,186,' + Math.min(0.94, v) + ')'); g.addColorStop(1, 'rgba(255,185,63,0)');
        c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); sp(x, y, 25 * v);
      };
      const along = (pts, f) => { const n = pts.length, q = (f % 1) * n, i = Math.floor(q), p = pts[i], r = pts[(i + 1) % n]; return p.map((x, j) => x + (r[j] - x) * (q - i)); };
      if (k === 0) { // โอมิคุจิ: ประกายที่ศาลเจ้า + กลีบซากุระร่วง
        glow(520, 363, 60, 0.45 + 0.4 * cos(t * 3) + a * 0.4);
        const y = 280 + 300 * ((phase * 2) % 1);
        glow(622, y, 72, 0.52 * sin((y - 280) / 300 * PI));
        for (let i = 0; i < 21; i++) {
          const f = (phase + i * 0.237) % 1;
          c.save(); c.translate(600 + (i % 2 ? 1 : -1) * (250 + 175 * sin(i * 37) ** 2) + 58 * sin(i + f * 6), 770 * f); c.rotate(i + f * 8);
          c.globalAlpha = sin(PI * f) * (0.56 + 0.44 * a); c.fillStyle = i % 3 ? '#ffc1cc' : '#ead8ff';
          c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(-17, 0, -7, -18, 0, -10); c.bezierCurveTo(7, -18, 17, 0, 0, 13); c.fill(); c.restore();
        }
      }
      if (k === 1) { // ซาจู: แสงไล่ทีละเสา
        for (let i = 0; i < 4; i++) {
          const x = [225, 468, 704, 948][i], v = Math.max(0, cos(tau * (phase - i / 4))) ** 4;
          c.save(); c.globalAlpha = v * 0.35;
          const g = c.createLinearGradient(x - 105, 0, x + 105, 0);
          g.addColorStop(0, '#ffc67900'); g.addColorStop(0.5, '#fffbbb'); g.addColorStop(1, '#ffc67900');
          c.fillStyle = g; c.fillRect(x - 105, 113, 210, 470); c.restore();
          glow(x, 396 + 40 * cos(w + i), 96, v);
        }
        sp(1090, 330, 9 + 10 * a + 7 * sin(w * 3));
      }
      if (k === 2) { // โชติษะ/กุณฑลี: แสงวิ่งตามสี่มุมผัง
        const pts = [[600, 104], [867, 400], [600, 686], [333, 400]];
        for (let i = 0; i < 4; i++) {
          const p = along(pts, phase + i / 4);
          c.beginPath(); c.moveTo(600, 397); c.lineTo(p[0], p[1]); c.strokeStyle = 'rgba(255,202,94,' + (0.18 + a * 0.45) + ')'; c.lineWidth = 3; c.stroke();
          glow(p[0], p[1], 45, 0.87);
        }
        glow(600, 397, 105, 0.43 + 0.22 * sin(w * 3) + a * 0.4);
      }
      if (k === 3) { // ปรัศนะ: ประกายวนรอบสองดวง
        for (let i = 0; i < 2; i++) {
          c.save(); c.translate(602, 320); c.rotate(i ? 0.68 : -0.68);
          for (let j = 0; j < 20; j++) { const q = tau * phase * (i ? -1 : 1) - j * 0.021; sp(202 * cos(q), 82 * sin(q), 18 * (1 - j / 20) ** 2); }
          c.restore();
        }
        glow(603, 318, 77, 0.55 + 0.32 * cos(w * 2) + 0.25 * a);
      }
      if (k === 4) { // วาสตุ: อักษร N E S W กับแสงพุ่งเข้าศูนย์กลาง
        const dir = [[600, 34], [1120, 420], [600, 749], [80, 420]];
        for (let i = 0; i < 4; i++) {
          const [x, y] = dir[i], f = (phase + 0.25 * i) % 1;
          c.save(); c.globalAlpha = 0.52 + 0.4 * sin(tau * f); c.fillStyle = '#ffdfa0'; c.textAlign = 'center'; c.font = 'bold 36px Georgia'; c.fillText('NESW'[i], x, y + 10); c.restore();
          const v = Math.min(1, f * 4);
          if (v < 1) { const X = x + (600 - x) * v, Y = y + (367 - y) * v; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.strokeStyle = '#fff2b584'; c.lineWidth = 3; c.stroke(); glow(X, Y, 57, 1); }
        }
        glow(600, 367, 100, 0.38 + 0.4 * a);
      }
      return;
    }
    const j0 = k - 5, p = t * 0.13 + u;
    const shine = (x, y, r, v) => {
      if (v <= 0) return;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,248,183,' + Math.min(1, v) + ')'); g.addColorStop(1, '#ffb34400');
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); sp(x, y, 30 * v);
    };
    const trail = (pts, rad = 70) => pts.forEach(([x, y], i) => shine(x, y, rad, Math.max(0, cos(tau * (p - i / pts.length))) ** pts.length));
    if (j0 === 0) trail([[601, 395], [420, 520], [600, 520], [780, 520], [780, 635], [600, 635], [420, 635]], 100); // มหาโบเตะ: แสงไล่ตามช่องแถวสัตว์
    if (j0 === 1) { const q = tau * p; shine(731 + 72 * cos(q), 442 + 72 * sin(q), 44, 1); shine(731, 442, 65, 0.45 + 0.4 * cos(q)); sp(237, 205, 14 + 10 * sin(w * 2)); } // โหราศาสตร์ลาว: แสงวนรอบดวงกลาง
    if (j0 === 2) { // โหราศาสตร์เขมร: ดวงกลางเรือง + ประกายลอยขึ้น
      shine(600, 330, 124, 0.5 + 0.45 * cos(w * 2));
      for (let j = 0; j < 16; j++) { const f = (p + 0.132 * j) % 1; sp(600 + sin(4 * j) * (405 - 345 * f), 682 - 622 * f, 18 * sin(PI * f)); }
    }
    if (j0 === 3) for (let j = 0; j < 2; j++) { // ทิเบต (โม): แสงที่ลูกเต๋าสองลูก
      const q = w * 3 + j * PI; shine(405 + 330 * j, 369 + 92 * j, 138, 0.48 + 0.47 * cos(q));
      for (let i = 0; i < 5; i++) sp(405 + j * 330 + 125 * cos(q + i * 1.257), 369 + 92 * j + 61 * sin(q + i * 1.257), 8 + a * 12);
    }
    if (j0 === 4) { // ทาโรต์: แสงไล่สามใบ + ประกายแผ่ออกจากกลาง
      trail([[202, 340], [600, 330], [957, 351]], 155);
      for (let j = 0; j < 8; j++) { const q = j * PI / 4, f = p * 2 % 1; sp(600 + 160 * f * cos(q), 332 + 160 * f * sin(q), 21 * sin(PI * f)); }
    }
    if (j0 === 5) { const f = p * 2 % 1; shine(290 + 519 * f, 552 + 143 * f, 66, sin(PI * f)); shine(622, 557 - f * 388, 52, sin(f * PI)); sp(622, 90, 15 + 10 * cos(w * 3)); } // เลอนอร์ม็อง
    if (j0 === 6) { c.save(); c.translate(600, 400); c.rotate(tau * p); c.strokeStyle = '#ffdc8f'; c.lineWidth = 3; c.beginPath(); c.moveTo(-325, 0); c.lineTo(325, 0); c.stroke(); sp(320, 0, 24); sp(-320, 0, 24); c.restore(); } // ยูเรเนียน: เข็มกวาด
    if (j0 === 7) { for (let j = 0; j < 12; j++) { const q = tau * j / 12; shine(595 + 177 * cos(q), 386 + 177 * sin(q), 58, Math.max(0, cos(q - tau * p)) ** 10); } shine(595, 383, 92, 0.55 + 0.4 * cos(w * 2)); } // โหราศาสตร์ตะวันตก: แสงวิ่งรอบ 12 ราศี
    if (j0 === 8) { // กากกาแฟ: ไอระลอกบางๆ
      for (let j = 0; j < 4; j++) {
        c.beginPath(); for (let m = 0; m <= 65; m++) { const f = m / 65; c.lineTo(446 + j * 96 + sin(f * 7 - w * 2 + j) * 36 * f, 390 - 435 * f); }
        c.strokeStyle = 'rgba(255,239,234,' + (0.2 + 0.15 * sin(w * 2 + j) + 0.18 * a) + ')'; c.lineWidth = 7; c.shadowBlur = 13; c.shadowColor = '#fff'; c.stroke();
      }
    }
    if (j0 === 9) { // อิลม์ อัลรอมล์: แสงไล่ตามเส้นทราย + ประกายไหลข้าม
      trail([[300, 352], [456, 321], [456, 374], [620, 352], [776, 321], [776, 374]], 47);
      for (let j = 0; j < 35; j++) { const f = (p + j * 0.081) % 1; sp(922 - f * 640, 434 + sin(j * 4) * 16, 6 * sin(f * PI)); }
    }
    if (j0 === 10) trail([[400, 334], [415, 420], [453, 512], [536, 572], [657, 572], [730, 512], [768, 420], [786, 334]]); // อีฟา: แสงไล่ตามโค้งเปลือกเมล็ด
    if (j0 === 11) for (let j = 0; j < 4; j++) { const v = Math.max(0, cos(tau * (p - j / 4))) ** 5; for (const x of j % 2 ? [552, 639] : [591]) shine(x, 230 + j * 106, 45, v); } // ซิกิดี: แสงไล่ทีละแถว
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

  // ย่อฉากให้หน้าแนะนำศาสตร์พอดีจอ (ไม่ต้องเลื่อนลงไปหาปุ่ม "ทำนายดวง") · วัดจากตัวเลื่อนที่ใกล้ที่สุด แล้วลดความสูงฉากเท่าที่ล้น
  function scroller(el) {
    for (let e = el.parentElement; e; e = e.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight) return e;
    }
    return document.scrollingElement;
  }
  function fit() {
    for (const st of document.querySelectorAll('.wl-stage.st-art')) {
      if (!st.offsetParent) continue;
      st.style.removeProperty('--sh');
      const base = st.getBoundingClientRect().height, sc = scroller(st);
      if (!sc) continue;
      const over = sc.scrollHeight - sc.clientHeight;
      if (over > 1) st.style.setProperty('--sh', Math.max(90, Math.floor(base - over)) + 'px');
    }
  }
  let fitT = 0;
  const fitSoon = () => { clearTimeout(fitT); fitT = setTimeout(() => requestAnimationFrame(fit), 60); };
  addEventListener('resize', fitSoon);
  addEventListener('load', fitSoon);
  document.fonts?.ready.then(fitSoon);

  document.addEventListener('visibilitychange', kick);
  new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.art-stage') || n.querySelector?.('canvas.art-stage'))))) { kick(); fitSoon(); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  kick(); fitSoon();
  window.ArtStage = { IDS, draw };
})();
