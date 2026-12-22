// ฉากไพ่ทำนาย 15 แบบ (5 สำรับ × 3 แบบย่อย) ในหน้าแนะนำ "ดูดวงตามประเภท > ไพ่ทำนาย" · พอร์ตจากต้นแบบ Mohdoo-Cards-15
// canvas.cards-stage[data-deck=0..4] วาดทับภาพ assets/stage/cards.webp (6 กรอบไพ่) · เล่นวนทีละแบบย่อย (ราว 7 วินาที) แล้วสลับแบบถัดไปในสำรับเดียวกัน ครบทั้ง 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// ลดการเคลื่อนไหว: แสดงภาพนิ่งและสลับเมื่อแตะ · หยุดวาดเมื่อ canvas ออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[156,8,329,491],[604,8,328,491],[1052,9,329,490],[156,521,329,490],[604,521,328,490],[1052,521,330,490]];
  const LEN = 7, FADE = 0.6; // FADE = ช่วงซ้อนสลับระหว่างแบบเก่ากับแบบใหม่ (วินาที)
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/cards.webp'; } };

  function make(c) {
    const boxes = BOXES, pi = Math.PI, T = 2 * pi, { sin, cos } = Math;
    let ivory, pink, mint, lilac, sky, dark = '#221334';
    let n = 0, time = 0;
    // โหมดสว่าง: ประกายใช้โทนเข้มขึ้นให้เห็นบนพื้นอ่อน
    function theme() {
      const lt = document.documentElement.dataset.theme === 'light';
      ivory = lt ? '#9a6a1c' : '#ffe8c6'; pink = lt ? '#c2467a' : '#ffbadd'; mint = lt ? '#2f8f7c' : '#95ebd9';
      lilac = lt ? '#7a55c8' : '#c7a1ff'; sky = lt ? '#3d86b3' : '#96cdeb';
    }
    function at(x,y,a,fn,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
    function opacity(k,fn){c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
    const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
    function path(d,b,s,w=2){let p=new Path2D(d);if(b){c.fillStyle=b;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
    function circle(x,y,r,b,s,w=2){c.beginPath();c.arc(x,y,r,0,T);if(b){c.fillStyle=b;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
    function ray(x,y,r,b){at(x,y,0,()=>path('M0 -1 Q.07 -.08 .7 0 Q.07 .08 0 1 Q-.07 .08 -.7 0 Q-.07 -.08 0 -1',b),r,r)}
    function card(k,x=0,y=0,a=0,h=490,s=1){let [X,Y,W,H]=boxes[k];at(x,y,a,()=>{c.shadowColor='#0b021899';c.shadowBlur=24;c.shadowOffsetY=12;c.drawImage(sheet,X,Y,W,H,-h*W/H/2,-h/2,h*W/H,h)},s,1)}
    function petals(x,y,r,b,j){at(x,y,j,()=>path('M0 0 Q-40 -45 0 -100 Q40 -45 0 0',b,ivory,1.3),r/100,r/100)}
    function moth(x,y,r,t){at(x,y,.22*sin(t),()=>{for(let s of [-1,1])at(0,0,0,()=>{path('M0 0 Q25 -46 77 -48 Q73 -4 38 2 Q65 38 20 57 Q26 36 0 6',mint,ivory);path('M0 1 L63 -38 M0 1 L39 -5 M0 2 L29 40',null,'#47697d');circle(43,-20,9,dark,ivory);circle(43,-20,4,pink)},s*(.58+.4*sin(t*6)),1);path('M-9 -24 L0 -10 L9 -24 M0 -10 V25',null,ivory,4)},r,r)}
    function draw(nn,tt,alpha=1){
    n=nn;time=tt;theme()
    c.clearRect(0,0,1200,760);c.save();c.globalAlpha=alpha;c.translate(600,380)
    let t=time,p=ease(t/2.4),q=t*.85,b=[ivory,mint,sky,pink,lilac][Math.floor(n/3)],k=Math.floor(n/3)
    let grad=c.createRadialGradient(0,0,24,0,0,365);grad.addColorStop(0,b+'44');grad.addColorStop(1,b+'00');c.fillStyle=grad;c.fillRect(-440,-380,880,760)
    for(let j=0;j<49;j++){let a=j*2.4+t*.022,r=240+j*29%300;ray(cos(a)*r,sin(a)*r*.68,2+4*(1+sin(j*35+t*1.8)),j%3?b:ivory)}
    switch(n){
    case 0:
    at(0,0,q*.22+T*p,()=>{for(let r of [278,294,316])circle(0,0,r,null,'#e8c99397');for(let i=0;i<12;i++)at(0,0,i*T/12,()=>{circle(0,-295,15,dark,ivory);ray(0,-295,12,ivory);path('M0 -278 L0 -222',null,'#ecd9b498')})})
    card(0,0,0,0,480,.04+.96*ease(t));ray(0,-306,26+7*sin(t*3),ivory);break
    case 1:
    for(let j=0;j<12;j++){let f=ease((t-.115*j)/1.25),s=j%2?1:-1;card(5,s*(310*(1-f)+14+26*sin(q)),90-170*sin(pi*f)-j*4,s*(.53*(1-f)+.16),415)}
    card(0,0,60-88*ease((t-1.7)/1.1),0,468,ease((t-1.55)/.8));break
    case 2:
    for(let s of [-1,1])at(235*s,0,.15*s,()=>{for(let r of [1,1.06])at(0,0,0,()=>circle(0,0,275,'#987bc61a',lilac),.6*r,r);opacity(.53,()=>card(5,0,0,0,366))})
    {let v=cos(pi*ease((t-.3)/1.8));card(v>0?5:0,245*sin(T*p)*(1-p),0,0,508,Math.abs(v));ray(160*sin(q*2),260*cos(q*2),26,ivory)}break
    case 3:card(1);for(let j=0;j<4;j++){let f=ease((t-j*.33)/2);moth((j%2?1:-1)*f*(265+63*cos(t+j)),f*(-202+124*j+50*sin(t*2+j)),f*(.67+j*.12),t+j)}break
    case 4:
    for(let s of [-1,1])for(let j=0;j<4;j++){let f=ease((t-.28*j)/1.5),x=s*(215+70*j),y=198-(417-96*j)*f;path('M0 245 Q'+x+' 290 '+x+' '+y,null,'#8ec3af',4);for(let h=-2;h<=2;h++)petals(x,y,80*f,h%2?lilac:pink,h*.56+.13*sin(t+j));petals(x,y+66,63*f,mint,s*1.2)}
    card(1,0,55*(1-p),0,468);break
    case 5:
    for(let j=0;j<65;j++){let d='';for(let x=-480;x<=480;x+=12)d+=(d?'L':'M')+x+' '+(sin(x*.009+t+j*.017)*106+cos(x*.004-q)*89+j*3-92);path(d,null,j<32?'#90fbe52b':'#d29fff30',3)}
    card(1,0,0,.045*sin(q),478);for(let j=0;j<7;j++)ray(375*cos(q+j),210*sin(q+j),10+j*2,b);break
    case 6:
    for(let j=0;j<5;j++){if(j===2)card(2,80*sin(t*1.3),-38+20*sin(t*2),.12*sin(t*2),438)
    let d='M-540 330';for(let x=-540;x<=540;x+=9)d+=' L'+x+' '+(120+j*39+32*sin(t*2+x*.014+j)*cos(x*.003));path(d+' L540 330 Z',['#312465','#453680','#285678','#32436c','#211a41'][j],j%2?mint:lilac,3)}
    for(let i=0;i<5;i++)at(-400+i*46+45*t,-210+33*sin(i+t),.1,()=>path('M-20 0 Q-6 -13 0 3 Q10 -12 24 0',null,ivory,3));break
    case 7:
    card(2,-174,0,-.14,480);at(243,0,q*.18,()=>{circle(0,0,159,dark,ivory);circle(0,0,141,null,ivory);for(let j=0;j<32;j++)at(0,0,j*T/32,()=>path(j%4?'M0 -139 V-128':'M0 -136 L18 0 L-18 0 Z',j%4?null:j%8?lilac:ivory,ivory));circle(0,0,17,dark,ivory)})
    c.setLineDash([8,11]);c.lineDashOffset=-t*32;path('M-459 240 C-281 387 159 300 233 164',null,ivory,4);c.setLineDash([]);ray(236,166,21,b);break
    case 8:
    at(0,70,0,()=>{let f=ease(t/1.15);path('M-302 -40 L0 '+(-40-190*f)+' L302 -40 V232 H-302Z','#805283',ivory);card(2,0,-115*ease((t-.6)/1.4),0,430);path('M-302 -40 L0 110 L302 -40 V232 H-302Z','#c69cb9',ivory);path('M-302 232 L0 66 L302 232','#f3cfbf',ivory);circle(0,96,43,'#7b375b',ivory);ray(0,96,26,ivory)});break
    case 9:
    for(let j=-4;j<=4;j++)petals(0,263,370,Math.abs(j)%2?'#73477d':'#aa6698',j*(.08+.29*p))
    card(3,0,132-168*p,0,434)
    for(let j=-3;j<=3;j++)petals(0,293,144+15*cos(j),j%2?'#b66591':'#edacc8',j*(.28+.25*p)+.03*sin(q))
    break
    case 10:
    card(3)
    for(let s of [-1,1])at(0,0,0,()=>{for(let j=0;j<7;j++){let x=j*60+205*p*(1-j/8);path('M'+x+' -296 q-36 341 43 593 q34 38 76 0 l-61 -593Z',j%2?'#63376f':'#482452','#d59da8',3);ray(x+71,254,14,ivory)}},s,1)
    for(let j=-4;j<=4;j++){circle(j*107,-295,8,ivory);if(j<4)path('M'+j*107+' -295 q52 70 107 0',null,ivory,3)}break
    case 11:
    for(let j=0;j<8;j++)at(0,0,j*pi/4,()=>{let h=212+ease((t-j*.13)/1.5)*(111+22*sin(q+j));path('M-34 -126 Q-63 -227 0 '+(-h)+' Q63 -227 34 -126Z','#8e5689',ivory);ray(0,-h,18,ivory);path('M0 -145 V'+(-h+12),null,ivory,2)},1+(j%2)*.2,j%2?1.05:1)
    card(3,0,0,0,397);break
    case 12:
    for(let j=0;j<10;j++){let f=clamp((t-.21*j)*4);at((j<5?-1:1)*(229+Math.abs(4.5-j)*58),220-95*(j%5)+25*(j%2),j<5?.57:-.57,()=>{circle(0,0,18,pink);for(let d=-1.5;d<=1.5;d++)circle(d*15,-24+6*d*d,7,pink)},f,f)}
    card(4,0,30*(1-p),-.04*sin(t),465);break
    case 13:
    path('M-267 -37 L-211 -95 H211 L267 -37 V249 H-267Z','#51305f',ivory)
    card(4,0,90-179*ease((t-.68)/1.3),0,427)
    path('M-267 -37 H267 V249 H-267Z','#693c70',ivory);path('M-247 -15 H247 V228 H-247Z','#40244e',pink)
    for(let s of [-1,1])for(let j=-2;j<=2;j++)petals(s*145,146,81,j%2?lilac:pink,j*.65)
    at(-274,-40,-1.42*ease(t/1.25),()=>path('M0 0 V-67 H548 V0Z','#9a6894',ivory),1-.48*ease(t/1.25),1)
    circle(0,58,44,ivory);ray(0,58,28,dark);break
    case 14:
    card(4,0,0,0,442);{let x=411*cos(2*t),y=246-128*Math.abs(sin(3*t));path('M-502 210 C-260 398 -60 151 116 277 S'+x+' 275 '+x+' '+y,null,pink,5);at(x,y,x/57,()=>{circle(0,0,57,'#b66394',pink);for(let j=-3;j<=3;j++)at(0,0,j*.51,()=>path('M-50 -25 Q-25 34 49 26',null,'#ffe2e0',3))})}break
    }
    c.restore()}
    return draw;
  }

  const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // เก็บภาพล่าสุดไว้ซ้อนกับแบบใหม่
  function snapshot(cv) {
    const copy = document.createElement('canvas');
    copy.width = 1200; copy.height = 760;
    copy.getContext('2d').drawImage(cv, 0, 0);
    return copy;
  }
  // เปลี่ยนไปแบบถัดไป · ลดการเคลื่อนไหว: สลับทันที
  function advance(cv, s) {
    s.prev = reduce() ? null : snapshot(cv);
    s.v = (s.v + 1) % 3; s.t = reduce() ? 3.1 : 0; s.dirty = true;
  }
  function paint(cv, s) {
    const k = s.prev ? smooth(s.t / FADE) : 1;
    s.draw(s.k * 3 + s.v, s.t, k);
    if (k >= 1) { s.prev = null; return; }
    // 'lighter' = บวกความทึบกันพอดี (ใหม่ k + เก่า 1-k) ภาพจึงไม่จางกลางทาง
    const c = cv.getContext('2d');
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; c.drawImage(s.prev, 0, 0); c.restore();
  }

  const states = new WeakMap(), nextStart = [0, 0, 0, 0, 0];
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.cards-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    load();
    const k = Math.max(0, Math.min(4, +cv.dataset.deck || 0));
    // เปิดสำรับเดิมซ้ำ = เริ่มที่แบบถัดไป (ไม่เจอแบบแรกทุกครั้ง)
    s = { k, v: nextStart[k]++ % 3, t: reduce() ? 3.1 : 0, draw: make(cv.getContext('2d')), dirty: true };
    const next = () => { advance(cv, s); kick(); };
    cv.addEventListener('click', next);
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    s.next = next;
    if (sheet.complete && sheet.naturalWidth) { paint(cv, s); cv.classList.add('ready'); s.dirty = false; }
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
          if (s.t >= LEN) advance(cv, s);
          s.dirty = true;
        }
        if (s.dirty) { paint(cv, s); s.dirty = false; cv.classList.add('ready'); }
      }
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now() - 31; raf = requestAnimationFrame(frame); } }

  sheet.addEventListener('load', () => { live().forEach((cv) => { const s = stateOf(cv); s.dirty = true; }); kick(); });
  document.addEventListener('visibilitychange', kick);
  new MutationObserver((ms) => {
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.cards-stage') || n.querySelector?.('canvas.cards-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
