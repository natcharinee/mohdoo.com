// ฉากจิตสัมผัส 3 แบบ (ดวงตาอัญมณี · มือโอบผลึก · หญิงกล้วยไม้กับผีเสื้อ) สลับวนทุก ~7 วินาที
// ภาพวาด assets/stage/intuition-{eye,gem,mind}.webp + ประกายด้วย CSS (world.css: .in-stage)
// ภาพตกแต่งเท่านั้น ไม่ได้อ่านจิตหรือทำนายจริง · ลดการเคลื่อนไหว = ภาพนิ่ง (กดเพื่อสลับ) · โหลดภาพเฉพาะแบบที่กำลังแสดง
(() => {
  const KINDS = [
    { k: 'eye', html: '<i class="a"></i><i class="b"></i><i class="c"></i>' },
    { k: 'gem', html: '<b></b><b></b><b></b><i></i>' },
    { k: 'mind', html: '<em></em><em></em><i></i>' },
  ];
  const LEN = 7000;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const states = new WeakMap();
  let startAt = 0, timer = 0;

  function show(el, s) {
    const d = KINDS[s.v];
    const fig = document.createElement('div');
    fig.className = 'in-fig in-' + d.k;
    fig.innerHTML = `<img alt="" width="724" height="724" decoding="async" src="assets/stage/intuition-${d.k}.webp">${d.html}`;
    const img = fig.firstChild;
    const ready = () => {
      el.querySelectorAll('.in-fig').forEach((o) => { o.classList.remove('on'); setTimeout(() => o.remove(), 600); });
      el.append(fig);
      requestAnimationFrame(() => { fig.classList.add('on'); el.classList.add('ready'); });
      window.ArtStage?.fit?.();
    };
    if (img.complete && img.naturalWidth) ready(); else { img.addEventListener('load', ready, { once: true }); }
  }
  function next(el) { const s = states.get(el); s.v = (s.v + 1) % KINDS.length; show(el, s); }
  function init(el) {
    if (states.has(el)) return;
    const s = { v: startAt++ % KINDS.length };
    states.set(el, s);
    el.addEventListener('click', () => next(el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(el); } });
    show(el, s);
  }
  const live = () => [...document.querySelectorAll('.in-stage')];
  function tick() {
    const list = live();
    if (!list.length) { clearInterval(timer); timer = 0; return; }
    if (document.hidden || reduce()) return;
    list.forEach((el) => { if (el.isConnected && el.offsetParent) next(el); });
  }
  function scan() {
    const list = live();
    list.forEach(init);
    if (list.length && !timer) timer = setInterval(tick, LEN);
  }
  new MutationObserver((ms) => {
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('.in-stage') || n.querySelector?.('.in-stage'))))) scan();
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
