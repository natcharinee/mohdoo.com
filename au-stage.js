// ฉากฤกษ์มงคล 12 แบบ (4 เมนู × 3 แบบย่อย: แต่งงาน · เปิดร้าน · ย้ายบ้าน · ออกรถ) · พอร์ตจากต้นแบบ Mohdoo-Auspicious-12
// canvas.au-stage[data-deck=0..3] วาดทับภาพ assets/stage/au.webp (9 ชิ้น: พานแหวน สังข์ พานดอกบัว ร้าน ซุ้มประตู กรรไกร กล่องของ รถ กุญแจ) · เล่นวนทีละแบบ ~7 วินาที แล้วสลับแบบถัดไป ครบ 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// วันที่/เวลาในฉากเป็นตัวอย่างประกอบแอนิเมชัน ไม่ใช่ฤกษ์ที่คำนวณจริง · ขั้นตอนในฉากไม่ใช่ข้อกำหนดทางศาสนา
// ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[12, 37, 392, 355], [425, 95, 399, 232], [864, 42, 365, 351], [2, 420, 413, 392], [423, 499, 404, 235], [843, 423, 404, 399], [2, 841, 397, 385], [402, 910, 441, 262], [889, 848, 346, 381]];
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
    function txt(v,x,y,z,w,b=ivory){c.font='bold '+z+'px Georgia,Thonburi,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=b;c.fillText(v,x,y,w)}
    function box(x,y,w,h,b,s=ivory){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,16);c.fillStyle=b;c.fill();c.strokeStyle=s;c.lineWidth=3;c.stroke()}
    function dateTag(t){
    let [y,m,d]='2027-02-14'.split('-').map(Number),clock='09:09',h=+clock.slice(0,2),min=+clock.slice(3,5)
    at(-393,-46,0,()=>{
    box(0,0,240,266,'#fbe7cd');box(0,-93,240,80,'#6c3869')
    for(let s of [-1,1])box(s*75,-133,13,44,'#d6a274')
    txt('มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม'.split(' ')[m-1],0,-89,33,203,'#ffe8c6')
    at(0,14,0,()=>txt(d,0,0,101,198,'#4f224b'),1,.08+.92*ease(t/.8))
    txt('พ.ศ. '+(y+543),0,95,27,190,'#784264')
    })
    at(-393,178,0,()=>{circle(0,0,85,'#352046',ivory,3);for(let j=0;j<12;j++)at(0,0,j*pi/6,()=>circle(0,-70,j%3?2:4,pink))
    let f=ease(t/1.4);for(let [ang,len] of [[(h+min/60)*pi/6,39],[min*pi/30,58]])at(0,0,ang-(1-f)*pi*.8,()=>path('M0 5V-'+len,null,ivory,5));circle(0,0,6,pink);ray(70,-48,8+10*f,ivory)})
    txt(clock+' น.',-393,307,32,220)
    }
    function celebrate(t){for(let j=0;j<36;j++){let f=(t*.29+j*.377)%1;opacity(sin(pi*f),()=>at(352*sin(j*14.75)+25*cos(f*6+j),f*679-355,f*9+j,()=>{c.beginPath();c.ellipse(0,0,4,11,0,0,T);c.fillStyle=j%3?pink:ivory;c.fill()}))}}
    function ring(x,y,r,a){at(x,y,a,()=>{circle(0,0,r,null,'#be8262',21);circle(0,0,r,null,'#f9d9a4',13);circle(0,0,r-5,null,ivory,3);ray(0,-r,23,ivory)},.78,1)}
    function draw(nn,tt){
     n=nn;time=tt;theme()
     c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
     let t=time,k=Math.floor(n/3),u=n%3,f=ease((t-1.1)/2.15)
     c.globalAlpha=.1+.9*ease(t/.36)*ease((7-t)/.5)
     let g=c.createRadialGradient(109,0,33,109,0,376);g.addColorStop(0,'#dfafff45');g.addColorStop(1,'#e5acff00');c.fillStyle=g;c.fillRect(-390,-380,990,760)
     for(let j=0;j<38;j++){let h=j*2.4+t*.014,r=311+j*19%420;ray(cos(h)*r,sin(h)*r*.63,3+2.7*(1+sin(j*35+t*1.8)),j%3?lilac:ivory)}
     dateTag(t);c.translate(137,0)
     if(n===0){card(0,0,133-160*f,0,492);opacity(f,()=>{ray(-46,-198,29+12*sin(t*4),ivory);celebrate(t)})}
     if(n===1){card(2,-79,163,0,307);at(-85,-95,-.31*f,()=>card(1,166,-4,0,194))
     for(let j=0;j<28;j++){let z=(t*1.45+j/28)%1;if(t>1.6+j*.018&&t<5.6+j*.025)circle(-82+4*sin(6*z),-98+z*184,4+2*z,'#aee4ff',ivory,1)}}
     if(n===2){card(2,0,158,0,295);for(let s of [-1,1])ring(s*(200-145*f),-104,108,s*.44*f);opacity(f,()=>ray(0,-176,32+14*cos(4*t),ivory))}
     if(k===1){card(3,0,-39,0,469)
     if(!u){let a=ease((t-2.25)/1.6)
     for(let s of [-1,1])at(310*s,63,-s*a*0.91,()=>{path('M0 -21 H-310 L-286 0 L-310 21 H0Z','#a52a5a','#ffccbc');circle(0,0,17,ivory)},s,1)
     opacity(1-a,()=>card(4,95+195*(1-ease(t/2)),64,-.11*sin(t*4),150));opacity(a,()=>celebrate(t))}
     if(u===1){for(let s of [-1,1])path('M'+s*75+' -72v90',null,ivory,5);let v=cos(pi*f);at(0,34,0,()=>{box(0,0,223,90,v>0?'#452549':'#235d50');txt(v>0?'เตรียมเปิด':'เปิดแล้ว',0,0,39,198,'#ffe8c6')},1,Math.max(.025,Math.abs(v)))}
     if(u===2){at(0,238,0,()=>{circle(0,0,162,'#d4a587',ivory,6);circle(0,0,130,'#824564',ivory,4)},1,.37)
     let a=clamp((t-1.25)/1.7);at(0,15+209*a*a-54*Math.abs(sin(pi*3*a))*(1-a),0,()=>{circle(0,0,57,'#d39857',ivory,5);circle(0,0,46,null,ivory);txt('฿',0,0,57,60)},1,.25+.75*Math.abs(cos(a*2.5*pi)));opacity(a,()=>ray(37,203,21,ivory))}
     }
     if(k===2){card(5,0,-40,0,506)
     if(!u){at(-238+228*f,185-184*f,-.7+f*.72,()=>{circle(-94,0,45,'#582f52','#ffd491',16);path('M-47 0 H126 M83 0V39 M113 0V28',null,'#ffd491',19);path('M-123 -8L-94 -34 L-65 -8 V23 H-123Z',ivory);ray(-92,-43,17,ivory)},1-.39*f,1-.39*f)}
     if(u===1){let z=ease((t-.9)/3.6);card(6,-197*(1-z),201-212*z,0,248-144*z);opacity(z,()=>ray(56,-99,22,ivory))}
     if(u===2){let z=ease((t-.7)/1.7);card(6,0,153-48*z,0,309)
     path('M-136 127L35 116L130 145V240L-32 275L-136 232Z','#ba825e','#f4cb96')
     path('M-32 156L130 131V240L-32 275Z','#d49d71','#f4cb96')
     for(let j of [-1,1])at(j*127,129,j*(2.8-3.35*z),()=>{path('M0 0L'+j*112+' -8L'+j*143+' 39L0 48Z','#e4bb87','#ffdda6')})
     opacity(z,()=>{ray(71,-30,20,ivory);ray(-102,60,14,ivory)})}
     }
     if(k===3){
     if(u===0){card(7,-44,-37,0,321);card(8,269-82*f,-168+276*f,.15*sin(3*t),242);ray(164,23+276*(f-1),17,ivory)}
     if(u===1){card(7,0,0,0,385);for(let [x,y] of [[-264,-13],[-76,56]]){let h=c.createRadialGradient(x,y,1,x,y,100);h.addColorStop(0,'#fffbe8');h.addColorStop(1,'#ffdb9b00');opacity(f,()=>{circle(x,y,101,h);ray(x,y,34,ivory)})}}
     if(u===2){let z=ease((t-1.4)/4.4);for(let j=0;j<6;j++)opacity(.48,()=>path('M'+(-356+j*135+z*105)+' 211l-63 35',null,ivory,6));card(7,138-252*z,-52+88*z,0,235+89*z)}
     }
     c.restore()
    }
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
