// ===== ฉากเคลื่อนไหว (หมอดู: Video Call / ฝากข้อความ · มงคล: บริการ / วัตถุ / 4 พิธีทำแทน) : ภาพนิ่ง + ลูกเล่นวาดบน canvas ทับ =====
// พิกัดวาดอ้างอิงภาพ 600×400 · วาดเฉพาะตอนมองเห็น · ผู้ใช้ตั้งลดการเคลื่อนไหว → เห็นภาพนิ่งอย่างเดียว
const ART_SCENES = {
  call: { src: 'assets/contact/video-call.webp', alt: 'วิดีโอคอลปรึกษาหมอดู' },
  msg: { src: 'assets/contact/message.webp', alt: 'ฝากข้อความถึงหมอดู' },
  merit: { src: 'assets/mongkol/merit.webp', alt: 'บริการมงคล ถวายผ้าไตร' },
  amulet: { src: 'assets/mongkol/amulet.webp', alt: 'วัตถุมงคล พระเครื่องและกำไล' },
  // หน้ารายละเอียดบริการ: ชื่อฉาก = s-<id บริการ> · ภาพเป็นภาพเชิงสัญลักษณ์ ไม่ใช่ภาพพิธีจริง
  's-merit': { src: 'assets/rites/alms.webp', alt: 'ภาพประกอบ ทำบุญแทน' },
  's-pray': { src: 'assets/rites/prayer.webp', alt: 'ภาพประกอบ ไหว้พระแทน' },
  's-sadoh': { src: 'assets/rites/release.webp', alt: 'ภาพประกอบ สะเดาะเคราะห์' },
  's-pichong': { src: 'assets/rites/zodiac.webp', alt: 'ภาพประกอบ แก้ปีชง' },
};
const sceneArtHTML = (kind) => `<figure class="contact-art" data-scene="${kind}"><img src="${ART_SCENES[kind].src}" alt="${ART_SCENES[kind].alt}" width="1536" height="1024" loading="lazy"><canvas width="1200" height="800" aria-hidden="true"></canvas></figure>`;

function playSceneArt(fig) {
  const el = fig && fig.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!el || reduced.matches) return;
  const ctx = el.getContext('2d'), kind = fig.dataset.scene, { sin, cos, PI } = Math, tau = 2 * PI;
  ctx.scale(2, 2);
  const glow = (x, y, r, a, color) => {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };
  // เปลวเทียนไหว
  const flame = (x, y, t) => {
    const j = .52 + .18 * sin(8 * t) + .1 * sin(17 * t) + .09 * cos(29 * t);
    glow(x, y, 66, j * .45, '#ff9e38'); glow(x, y, 23, j, '#ffbe5b');
    ctx.save(); ctx.translate(x, y); ctx.rotate(.09 * sin(7 * t) + .06 * sin(13 * t)); ctx.scale(1, .7 + j * .7);
    ctx.fillStyle = '#fff8d6'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(0, -4, 8, 6, 0, 7); ctx.bezierCurveTo(-6, 6, -2, -3, 0, -10); ctx.fill(); ctx.restore();
  };
  // แท่งเสียงกับเวลาคุย
  const call = (t) => {
    flame(119, 129, t);
    ctx.strokeStyle = '#ffefdc'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const h = 1.3 + (4 + 3 * sin(11 * t + i * 2.2)) * sin(2.4 * t) ** 2;
      ctx.beginPath(); ctx.moveTo(215 + i * 3.6, 29 - h); ctx.lineTo(215 + i * 3.6, 29 + h); ctx.stroke();
    }
    const sec = Math.floor(t + 75) % 3600;
    ctx.fillStyle = '#fff5e2'; ctx.font = '8px monospace';
    ctx.fillText(`${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`, 233, 32);
  };
  // จุด “กำลังพิมพ์” กับข้อความค่อย ๆ พิมพ์ในช่อง
  const WORDS = ['', 'ขอ', 'ขอถาม', 'ขอถามเรื่อง', 'ขอถามเรื่องงาน', 'ขอถามเรื่องงานค่ะ'];
  const msg = (t) => {
    for (let i = 0; i < 3; i++) {
      const a = Math.max(0, cos(4 * t - i * .95)) ** 3;
      ctx.save(); ctx.globalAlpha = .22 + .78 * a; ctx.fillStyle = '#fff2de';
      ctx.beginPath(); ctx.arc(228.7 + i * 8.7, 214, 8.7 * (.27 + .1 * a), 0, tau); ctx.fill(); ctx.restore();
    }
    const f = t % 8;
    if (f >= 6.5) { glow(334, 286, 16, .6 * sin((f - 6.5) * PI / 1.5), '#ffe9fa'); return; }
    const text = WORDS[Math.min(5, Math.floor(f * 1.4))];
    ctx.save(); ctx.translate(226, 291); ctx.rotate(-.02); ctx.fillStyle = '#fff2fa'; ctx.font = '9px Thonburi, sans-serif';
    ctx.fillText(text, 0, 0, 83);
    if (f % 1 < .56) ctx.fillRect(Math.min(83, ctx.measureText(text).width) + 1, -9, 1, 11);
    ctx.restore();
  };
  const smoke = (x, y, t) => {
    for (let k = 0; k < 48; k++) {
      const u = (k / 48 + t * .24) % 1;
      glow(x + sin(t * 1.6 - u * 5) * u * 9 + u * u * 7 * cos(t - u * 7), y - u * 68, 2.4 + u * 7, .074 * (1 - u), '#efe4ff');
    }
  };
  // ธูปเทียน: เปลวไหว ควันลอย
  const merit = (t) => {
    flame(73, 172, t);
    [105, 116, 128].forEach((x, i) => {
      smoke(x, 124 + i * 3, t + i * .45);
      glow(x, 138, 17, .3 + .17 * sin(9 * t + i), '#ffab45');
    });
  };
  // ประกายแสงไล่ตามลูกปัดและกรอบพระ
  const BEADS = [[142, 284], [147, 302], [167, 310], [198, 313], [232, 318], [269, 310], [300, 322], [337, 323], [375, 320], [407, 319], [434, 316], [445, 301]];
  const glint = (x, y, r, a) => {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    glow(x, y, r, a * .62, '#ffe4ae'); glow(x, y, r * .31, a, '#fff1d5'); ctx.restore();
  };
  const amulet = (t) => {
    const phase = (t % 6) / 6;
    BEADS.forEach(([x, y], i) => glint(x, y, 8, Math.max(0, cos(phase * tau - i * .29)) ** 12 * .75));
    const u = (phase - .55) / .45;
    if (u > 0) { const a = sin(PI * u); glint(232 + 76 * u, 233 - 157 * u, 19, a); glint(375 - 67 * u, 233 - 157 * u, 13, .72 * a); }
    glint(306, 39, 15, .4 + .4 * cos(t * 2));
  };
  // ทำบุญแทน: ไอข้าวร้อน เม็ดข้าวร่วงลงบาตร
  const alms = (t) => {
    for (let i = 0; i < 3; i++) smoke(299 + i * 18, 92, t + i * 1.7);
    for (let i = 0; i < 8; i++) {
      const u = (t % 3.8 - i * .13) / .49;
      if (u < 0 || u > 1) continue;
      ctx.save(); ctx.fillStyle = '#fff0da'; ctx.globalAlpha = Math.min(1, 6 * (1 - u));
      ctx.beginPath(); ctx.ellipse(359 + 3 * sin(i) + u * (8 + 5 * cos(i)), 141 + 30 * u * u, 2.55, 1.25, i + u * 3, 0, tau); ctx.fill(); ctx.restore();
    }
    glint(336 + 23 * sin(t), 182, 17, .42);
  };
  // ไหว้พระแทน: เปลวเทียน ควันธูป
  const prayer = (t) => {
    flame(500, 253, t);
    for (let i = 0; i < 3; i++) { smoke(216 + 12 * i, 112, t + i * .65); glow(216 + i * 11, 119, 9, .35 + .23 * sin(5 * t + i), '#ff9b4a'); }
    glow(418, 250, 45, .12 + .05 * cos(8 * t), '#ffba67');
  };
  // สะเดาะเคราะห์: วงคลื่นน้ำ หยดน้ำกระเซ็น
  const release = (t) => {
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const u = (t * .56 + i * .25) % 1;
      ctx.beginPath(); ctx.ellipse(381, 309, 22 + 137 * u, 5 + 31 * u, 0, 0, tau);
      ctx.strokeStyle = `rgba(255,224,210,${.36 * sin(PI * u)})`; ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const v = (t * 1.1 + i * .618) % 1, x = 383 + cos(i * 4) * v * 94, y = 307 - (39 + i % 6 * 7) * 4 * v * (1 - v);
      ctx.beginPath(); ctx.arc(x, y, 1 + i % 3 * .6, 0, tau); ctx.lineWidth = .8;
      ctx.strokeStyle = `rgba(251,232,251,${.64 * sin(PI * v)})`; ctx.stroke();
      glint(x - .6, y - .6, 1.8, sin(PI * v));
    }
  };
  // แก้ปีชง: ควันธูป โคมแดงเรือง ทองประกาย
  const zodiac = (t) => {
    for (let i = 0; i < 3; i++) { smoke(284 + i * 21, 91, t + i); glow(284 + i * 21, 94, 10, .43 + .3 * sin(8 * t + i), '#ff951e'); }
    glow(459, 109, 73, .36 + .22 * sin(t * 2.2) + .07 * cos(t * 5), '#ff7624');
    glint(460, 111, 28, .42 + .35 * sin(t * 2.2)); glint(438, 313, 21, .3 + .24 * sin(t * 2.2));
  };
  const paint = { call, msg, merit, amulet, 's-merit': alms, 's-pray': prayer, 's-sadoh': release, 's-pichong': zodiac }[kind];
  let last = 0, visible = false, running = false;
  const loop = (ms) => {
    if (!el.isConnected || !visible || reduced.matches) { running = false; if (reduced.matches) ctx.clearRect(0, 0, 600, 400); return; }
    if (ms - last >= 32) { last = ms; ctx.clearRect(0, 0, 600, 400); paint(ms / 1000); }
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running) { running = true; requestAnimationFrame(loop); }
  }).observe(fig);
}
