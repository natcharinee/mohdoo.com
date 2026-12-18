// ฉากฤกษ์มงคล 12 แบบ (4 เมนู × 3 แบบย่อย: แต่งงาน · เปิดร้าน · ย้ายบ้าน · ออกรถ) · พอร์ตจากต้นแบบ Mohdoo-Auspicious-12
// canvas.au-stage[data-deck=0..3] วาดทับภาพ assets/stage/au.webp (12 ชิ้น: มาลัยคู่ เครื่องคิดเงิน ขันหมาก ภายในรถ ป้ายร้าน ฯลฯ) · เล่นวนทีละแบบ ~7 วินาที แล้วสลับแบบถัดไป ครบ 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// ฉากไม่แสดงวันที่/เวลา และไม่ได้คำนวณฤกษ์จริง · ขั้นตอนในฉากไม่ใช่ข้อกำหนดทางศาสนา
// ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[18,14,479,491],[519,7,498,487],[1031,7,484,496],[1543,9,498,494],[17,644,482,353],[593,523,343,488],[1033,586,494,384],[1543,546,489,471],[33,1041,447,456],[519,1200,498,190],[1037,1031,487,498],[1545,1034,496,495]];
  const LEN = 7;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/au.webp'; } };

  function make(c) {
    const boxes = BOXES, pi = Math.PI, T = 2 * pi, { sin, cos } = Math;
    let ivory, pink, mint, lilac, dark = '#221334';
    let n = 0, time = 0;
    // โหมดสว่าง: ประกายและเส้นใช้โทนเข้มขึ้นให้เห็นบนพื้นอ่อน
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
    function card(k,x=0,y=0,a=0,h=490,s=1){let [X,Y,W,H]=boxes[k];at(x,y,a,()=>{c.shadowColor='#0b021899';c.shadowBlur=24;c.shadowOffsetY=12;c.drawImage(sheet,X,Y,W,H,-h*W/H/2,-h/2,h*W/H,h)},s,1)}
    function draw(nn,tt){
    n=nn;time=tt;theme()
    c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
    let t=time/7,a=T*t,P=(i,x=0,y=0,h=607,r=0)=>card(i,x,y,r,h),glow=(x,y,R,col)=>{let g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(x,y,R,g)}
    glow(0,0,378,'#b181e875')
    switch(n){
    case 0:P(0);for(let i=0;i<28;i++){let u=(t+i*.347)%1;opacity(sin(pi*u),()=>at((i*173%910)-455+60*sin(T*u+i),740*u-370,i+u*6,()=>path('M0 0Q-23 -14 0 -29Q20 -14 0 0Z',i%2?pink:'#e6caff'),.7,.5+.4*sin(a+i)))}break
    case 1:P(4,0,30,525);for(let s of [-1,1])for(let i=0;i<16;i++){let u=(2*t+1-i*.008)%1;opacity((1-i/16)*sin(pi*u)**.3,()=>ray(s*(214+160*cos(T*u)),-178+52*sin(T*u),i?8:29,ivory))}ray(0,-161,34*sin(a)**4,pink);break
    case 2:for(let s of [-1,1])P(5,s*(344+73*cos(a)),75+s*19*sin(2*a),394,s*.04*sin(a));P(5,0,12*cos(2*a),654);break
    case 3:{let h=124*ease(3*t)*ease(6-6*t);at(0,-196-h,0,()=>{c.fillStyle='#fff0d9';c.fillRect(-76,0,152,h);c.fillStyle='#68375f';for(let j=0;j<5;j++)if(h>20+j*15)c.fillRect(-54,17+j*15,100-j%3*17,4)});P(1,0,58,541);break}
    case 4:at(0,-260,.084*sin(a)*cos(2*a),()=>{P(6,0,260,531);c.textAlign='center';c.fillStyle='#593352';c.font='bold 56px Georgia, serif';c.fillText('OPEN',0,418)});break
    case 5:P(7,0,46,550);for(let j=0;j<3;j++){let u=(t+j/3)%1,x=(j-1)*103;opacity(sin(pi*u)**.5,()=>at(x,-318+301*u*u,u*3,()=>{circle(0,0,35,'#eeb473',ivory,4);c.fillStyle=dark;c.fillRect(-9,-9,18,18)},.15+.85*Math.abs(cos(3*T*u)),1));ray(x,-22,40*u**14,ivory)}break
    case 6:P(2);for(let s of [-1,1])at(s*286,242,s*(.23+.12*sin(a)),()=>{path('M0 0Q0 -230 42 -340',null,'#e0b984',4);for(let j=0;j<11;j++)at(40-j*2.9,-340+j*16,j%2?.55:-.88,()=>path('M0 0Q-16 -24 0 -42Q16 -24 0 0',j%2?ivory:'#e9bb82'))});break
    case 7:at(-146,222,-.74*sin(a)**3,()=>P(8,146,-222,510));glow(-146,222,125*sin(a)**4+1,'#ffe3ae99');break
    case 8:P(10);for(let s of [-1,1])at(s*214,-177,.12*sin(7*a+s),()=>{glow(0,-20,90+12*cos(a*11+s),'#ffc064aa');path('M0 0Q-21 -6 0 -52Q21 -4 0 0',ivory)},1,.95+.15*cos(9*a+s));break
    case 9:glow(0,-105,290,'#ffd2b3');P(3);glow(17,-93-95*sin(a/2)**2,55+99*sin(a/2)**2,'#fff4c3e0');ray(17,-93-95*sin(a/2)**2,31,ivory);break
    case 10:{let x=148*cos(a);glow(x,106,274,'#a99bea66');P(9,x,22,318);ray(x-341,32,37*sin(3*a)**4,ivory);break}
    case 11:for(let s of [-1,1])for(let i=0;i<3;i++)at(s*30,82,s*(.22*i+.23*sin(a)),()=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*310,-465,s*410,228,s*515,-110+134*cos(a+i));c.strokeStyle=[pink,lilac,ivory][i];c.lineWidth=11-i*4;c.stroke()});P(11,0,0,584);break
    }c.restore()}
    return draw;
  }

  const states = new WeakMap(), nextStart = [0, 0, 0, 0];
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.au-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    load();
    const k = Math.max(0, Math.min(3, +cv.dataset.deck || 0));
    s = { k, v: nextStart[k]++ % 3, t: reduce() ? 4.5 : 0, draw: make(cv.getContext('2d')), dirty: true };
    const next = () => { s.v = (s.v + 1) % 3; s.t = reduce() ? 4.5 : 0; s.dirty = true; kick(); };
    cv.addEventListener('click', next);
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    if (sheet.complete && sheet.naturalWidth) { s.draw(s.k * 3 + s.v, s.t); cv.classList.add('ready'); s.dirty = false; }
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
          if (s.t >= LEN) { s.v = (s.v + 1) % 3; s.t = 0; }
          s.dirty = true;
        }
        if (s.dirty) { s.draw(s.k * 3 + s.v, s.t); s.dirty = false; cv.classList.add('ready'); }
      }
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now() - 31; raf = requestAnimationFrame(frame); } }

  sheet.addEventListener('load', () => { live().forEach((cv) => { stateOf(cv).dirty = true; }); kick(); });
  document.addEventListener('visibilitychange', kick);
  new MutationObserver((ms) => {
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.au-stage') || n.querySelector?.('canvas.au-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
