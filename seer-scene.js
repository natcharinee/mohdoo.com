// ===== ฉากเคลื่อนไหวหน้าอธิบาย “Video Call หมอดู” / “ฝากข้อความหมอดู” : ภาพนิ่ง + ลูกเล่นวาดบน canvas ทับ =====
// พิกัดวาดอ้างอิงภาพ 600×400 · ผู้ใช้ตั้งลดการเคลื่อนไหว → เห็นภาพนิ่งอย่างเดียว · ออกจากหน้าแล้วหยุดเอง
const SEER_SCENES = {
  call: { src: 'assets/contact/video-call.webp', alt: 'วิดีโอคอลปรึกษาหมอดู' },
  msg: { src: 'assets/contact/message.webp', alt: 'ฝากข้อความถึงหมอดู' },
};
const seerSceneHTML = (kind) => `<figure class="contact-art" data-scene="${kind}"><img src="${SEER_SCENES[kind].src}" alt="${SEER_SCENES[kind].alt}" width="1536" height="1024"><canvas width="1200" height="800" aria-hidden="true"></canvas></figure>`;

function playSeerScene(fig) {
  const el = fig && fig.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!el || reduced.matches) return;
  const ctx = el.getContext('2d'), video = fig.dataset.scene === 'call', { sin, cos, PI } = Math, tau = 2 * PI;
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
  let last = 0;
  const loop = (ms) => {
    if (!el.isConnected || reduced.matches) { ctx.clearRect(0, 0, 600, 400); return; }
    if (ms - last >= 32) { last = ms; ctx.clearRect(0, 0, 600, 400); (video ? call : msg)(ms / 1000); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
