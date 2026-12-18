// ฉากทำนายฝัน 9 แบบ (3 ฉาก × ฝันเห็นงู/ช้าง/ปลา: ฝันเหนือหมอน · คืนจันทร์ลอย · เปิดตำราฝัน) ในหน้าแนะนำ "ดูดวงตามประเภท > เสี่ยงทาย > ทำนายฝัน" · พอร์ตจากต้นแบบ Mohdoo-Dreams
// canvas.dream-stage วาดทับภาพ assets/stage/dream.webp (6 ชิ้น: หญิงหลับ เมฆ ตำรา งู ช้าง ปลา) · เล่นวนทีละแบบ ~7 วินาที ครบทั้ง 9 การจับคู่ · แตะภาพ = ข้ามไปแบบถัดไป
// ภาพตกแต่งเท่านั้น ไม่มีการวิเคราะห์ความหมายของฝัน · ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[0,32,199,147],[200,27,201,140],[403,34,193,132],[4,200,189,183],[199,200,202,186],[402,199,196,187]];
  const SYMBOLS = ['งู', 'ช้าง', 'ปลา'];
  const FONT = '"Kanit", "Google Sans", Thonburi, Tahoma, sans-serif';
  const LEN = 7, COUNT = 9;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/dream.webp'; } };

  function make(c) {
    const boxes = BOXES, symbols = SYMBOLS, pi = Math.PI, T = 2 * pi, { sin, cos } = Math;
    let ivory, pink, mint, lilac, dark = '#221334';
    let n = 0, time = 0, sym = 0;
    // โหมดสว่าง: ประกายใช้โทนเข้มขึ้นให้เห็นบนพื้นอ่อน
    function theme() {
      const lt = document.documentElement.dataset.theme === 'light';
      ivory = lt ? '#9a6a1c' : '#ffe8c6'; pink = lt ? '#c2467a' : '#ffbadd'; mint = lt ? '#2f8f7c' : '#95ebd9'; lilac = lt ? '#7a55c8' : '#c7a1ff';
    }
    function at(x,y,a,fn,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
    function opacity(k,fn){c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
    const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
    function path(d,b,s,w=2){let p=new Path2D(d);if(b){c.fillStyle=b;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
    function circle(x,y,r,b,s,w=2){c.beginPath();c.arc(x,y,r,0,T);if(b){c.fillStyle=b;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
    function ray(x,y,r,b){at(x,y,0,()=>path('M0 -1 Q.07 -.08 .7 0 Q.07 .08 0 1 Q-.07 .08 -.7 0 Q-.07 -.08 0 -1',b),r,r)}
    function obj(i,x,y,h,a=0){if(h<=0)return;let [l,b,w,r]=boxes[i];at(x,y,a,()=>c.drawImage(sheet,l*2.56,b*2.56,w*2.56,r*2.56,-h*w/r/2,-h/2,h*w/r,h))}
    function glow(x,y,r){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fee0ffc2');g.addColorStop(.48,'#dfafff50');g.addColorStop(1,'#b597ff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    function moon(x,y,r){at(x,y,-.37,()=>{let d='M0 -100 A100 100 0 1 0 99 15 Q-18 53 0 -100';let g=c.createLinearGradient(-94,-67,38,100);g.addColorStop(0,'#fff0c5');g.addColorStop(.68,'#e3a584');g.addColorStop(1,'#bc7ba2');path(d,g,ivory,1.5);c.clip(new Path2D(d));for(let i=0;i<145;i++)circle(91*sin(i*34),94*cos(i*17.43),2+3*sin(i)**2,'#73355f16','#fff3c451',.45);for(let i=0;i<5;i++)circle(3,0,98-i*2,null,'#fff5dc75',.5)},r/100,r/100)}
    function icon(x,y,h){obj(sym+3,x,y,h,sym===2?.24*sin(time*1.8):0)}
    function draw(vv,tt){
     n=vv%3;sym=Math.floor(vv/3)%3;time=tt;theme()
     c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
     let t=time,f=ease((t-.6)/1.8),v=sin(t*1.4)
     c.globalAlpha=.12+.88*ease(t/.36)*ease((7-t)/.55)
     for(let j=0;j<54;j++){let a=j*2.4+t*.018,r=250+j*31%335;ray(cos(a)*r,sin(a)*r*.61,3+2.5*(1+sin(j*35+t*1.8)),j%3?lilac:ivory)}
     if(n===0){
     glow(167,-145,273)
     obj(1,-292+17*v,228,161);obj(0,-148,100,371);obj(1,84+12*v,229,183);obj(1,-134,279,109)
     obj(1,177+36*v,-70,254)
     for(let j=0;j<3;j++){let h=ease(t*2-j*.55);if(h)circle(-161+j*72,-133-j*37,h*(9+j*5),'#f6ddff37','#ffeadfb0')}
     opacity(f,()=>{icon(170,-174+9*v,244);ray(312,-225,22+6*v,ivory)})
     opacity(.83,()=>obj(1,290-27*v,-15,103));moon(-345,-194,72)
     }
     if(n===1){
     glow(0,-48,342);moon(-10,-43,250)
     for(let j=0;j<5;j++){let h=(t*.1+j*.2)%1;opacity(sin(pi*h)*.68,()=>obj(1,h*1060-530,182+65*cos(9*j),154))}
     at(110,-294,.09*v,()=>{path('M0 0V91',null,ivory,2);ray(0,93,26,ivory)})
     obj(1,59,88+14*v,184);icon(56,-38+14*v,231*f)
     obj(0,-156,212,224);obj(1,5+28*v,312,116)
     for(let j=0;j<25;j++){let z=(t*.22+j*.169)%1;ray(295*cos(j*37)+20*sin(z*7),283-622*z,10*sin(z*pi),pink)}
     }
     if(n===2){
     glow(0,-65,286);obj(1,291+39*v,156,166);obj(1,-274-30*v,114,158)
     obj(2,0,85,486)
     c.fillStyle='#512349';c.font='bold 48px '+FONT;c.textAlign='center';c.fillText('ฝันเห็น'+symbols[sym],-161,101,260)
     moon(-170,-4,44);path('M-274 145Q-173 125 -54 145',null,'#b68766',3)
     for(let j=-2;j<=2;j++)ray(-163+33*j,180,11-2*Math.abs(j),'#9861a0')
     icon(160,69,174)
     let q=ease(t/1.8)
     if(q<1){let x=284*cos(pi*q);path('M0 -106 Q'+[x/2,-199-167*sin(pi*q),x,-103]+'V244 Q'+[x/2,204-116*sin(pi*q),0,254]+'Z','#f4dec7','#c99377',3)}
     opacity(f,()=>{for(let j=0;j<22;j++){let z=(t*.48+j*.22)%1;ray(148-163*z+sin(7*z+j)*61*z,27-175*z,9*sin(pi*z),ivory)}icon(6,-130-65*f+9*v,175*f);obj(1,8+14*v,-107,95)})
     }
     c.restore()
    }
    return draw;
  }

  const states = new WeakMap();
  let raf = 0, last = 0, startAt = 0;
  const live = () => [...document.querySelectorAll('canvas.dream-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    load();
    // เปิดซ้ำ = เริ่มที่แบบถัดไป (ไม่เจอแบบแรกทุกครั้ง)
    s = { v: startAt++ % COUNT, t: reduce() ? 4 : 0, draw: make(cv.getContext('2d')), dirty: true };
    const next = () => { s.v = (s.v + 1) % COUNT; s.t = reduce() ? 4 : 0; s.dirty = true; kick(); };
    cv.addEventListener('click', next);
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    if (sheet.complete && sheet.naturalWidth) { s.draw(s.v, s.t); cv.classList.add('ready'); s.dirty = false; }
    states.set(cv, s);
    return s;
  }
  function frame(now) {
    raf = 0;
    const list = live();
    if (!list.length) return;
    if (now - last >= 30) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const cv of list) {
        const s = stateOf(cv);
        if (!sheet.naturalWidth || !visible(cv)) continue;
        if (!reduce()) {
          s.t += dt;
          if (s.t >= LEN) { s.v = (s.v + 1) % COUNT; s.t = 0; }
          s.dirty = true;
        }
        if (s.dirty) { s.draw(s.v, s.t); s.dirty = false; cv.classList.add('ready'); }
      }
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now() - 31; raf = requestAnimationFrame(frame); } }

  sheet.addEventListener('load', () => { live().forEach((cv) => { stateOf(cv).dirty = true; }); kick(); });
  document.addEventListener('visibilitychange', kick);
  new MutationObserver((ms) => {
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.dream-stage') || n.querySelector?.('canvas.dream-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
