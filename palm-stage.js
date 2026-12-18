// ฉากดูลายมือ + การอ่านตัวเลข (3 แบบย่อยต่อเมนู) ในหน้าแนะนำ "ดูดวงตามประเภท" · พอร์ตจากต้นแบบ Mohdoo-Palm-Numbers
// canvas.palm-stage[data-deck=0 ลายมือ | 1 ตัวเลข] วาดทับ assets/stage/palm.webp (มือ/เครื่องหมุนเลข) · เล่นวนทีละแบบ ~7 วินาที แล้วสลับแบบถัดไป ครบ 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// เลขในฉากเป็นตัวอย่างสำหรับแอนิเมชันเท่านั้น ไม่มีการคำนวณหรืออ่านภาพจริง · ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[0, 0, 640, 640], [640, 0, 640, 640]];
  const SAMPLE = '24689';
  const LEN = 7;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/palm.webp'; } };

  function make(c) {
    const boxes = BOXES, pi = Math.PI, T = 2 * pi, { sin, cos } = Math;
    let ivory, pink, mint, lilac, dark = '#221334';
    let n = 0, time = 0;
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
    function card(k,x=0,y=0,a=0,h=490,s=1){let [X,Y,W,H]=boxes[k];at(x,y,a,()=>{c.shadowColor='#0b021899';c.shadowBlur=24;c.shadowOffsetY=12;c.drawImage(sheet,X,Y,W,H,-h*W/H/2,-h/2,h*W/H,h)},s,1)}
    const trace=[[-65,-72,12,-55,52,-31,120,-21],[-71,-49,1,-54,40,-7,90,18],[-78,-39,21,-62,54,55,-9,116]]
    function paintPalm(f){
    trace.forEach(([x,y,a,b,d,e,u,v],j)=>{let z=clamp(f-j*.86);if(!z)return
    c.save();c.lineCap='round';c.shadowColor='#86388a';c.shadowBlur=14;c.setLineDash([300*z,500])
    let r='M'+[x,y]+' C'+[a,b,d,e,u,v];path(r,null,'#933876',9);path(r,null,[ivory,mint,pink][j],4);c.restore()
    if(z===1)ray(u,v,13+4*sin(time*3+j),ivory)})
    }
    function bead(x,y,num,r,col=ivory){
    circle(x,y,r,'#4c295f',col,3);circle(x,y,r-6,'#29163d',col,1)
    c.fillStyle=col;c.font='bold '+r*1.12+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(num,x,y+2)}
    function draw(nn,tt){
     n=nn;time=tt;theme()
     c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
     let t=time,p=ease(t/2.6),digits=Array.from(SAMPLE),l=digits.length
     c.globalAlpha=.15+.85*ease(t/.36)*ease((7-t)/.55)
     let g=c.createRadialGradient(0,0,0,0,0,363);g.addColorStop(0,'#d494f35c');g.addColorStop(1,'#d494f300');c.fillStyle=g;c.fillRect(-380,-380,760,760)
     for(let j=0;j<55;j++){let a=j*2.4+t*.021,r=280+j*37%276;ray(cos(a)*r,sin(a)*r*.64,3+3*(1+sin(j*35+t*1.8)),j%3?lilac:ivory)}
     if(n<3)card(0,0,0,0,660)
     if(n===0){
     paintPalm(t*1.1)
     for(let j=0;j<3;j++){let k=clamp(t*1.1-j*.86),[x,y,a,b,d,e,u,v]=trace[j];let h=1-k;if(k>0&&k<1)ray(x*h**3+3*a*h*h*k+3*d*h*k*k+u*k**3,y*h**3+3*b*h*h*k+3*e*h*k*k+v*k**3,24,ivory)
     if(k>=1){let s=j===2?-1:1,Y=[-157,46,164][j],X=330*s;opacity(ease(t*1.1-j*.86-1),()=>{path('M'+[u,v]+' Q'+[X*.75,v,X,Y],null,'#ffd9bfaf',2);circle(X,Y,38,dark,pink);ray(X,Y,22,ivory)})}}
     }else if(n===1){
     let x=67*sin(t*1.46),y=15+67*cos(t*1.12)
     at(x,y,-.78,()=>{path('M0 114 V293',null,'#d2a582',30);path('M0 122 V284',null,'#552c54',19);circle(0,286,17,ivory);circle(0,0,115,dark,ivory,7)})
     c.save();c.beginPath();c.arc(x,y,108,0,T);c.clip();at(x,y,0,()=>{c.translate(-x,-y);card(0,0,0,0,660);paintPalm(4)},1.67,1.67);c.restore();circle(x,y,107,'#dacbf328',pink,3);ray(x-75,y-76,23,ivory)
     }else if(n===2){
     let pts=[[-196,-99],[-53,-286],[26,-314],[96,-285],[156,-214]]
     pts.forEach(([x,y],j)=>{let k=ease((t-j*.35)*1.8),X=x*(1+.76*k),Y=y-26*k
     if(!k)return;path('M'+[x,y]+' L'+[X,Y],null,ivory,2);circle(X,Y,14*k,null,ivory);ray(X,Y,(22+7*sin(j+t*3))*k,mint)
     if(j){let [a,b]=pts[j-1];path('M'+[a*1.76,b-26]+' L'+[X,Y],null,'#e5caff99')}
     for(let m=0;m<6;m++){let v=(m/6+t*.23)%1;ray(X+v*133*(j<2?-1:1),Y+432*v,8*sin(pi*v),pink)}})
     }else if(n===3){
     card(1,0,39,0,568)
     digits.forEach((v,j)=>{let x=(j-(l-1)/2)*97,k=ease((t-j*.28)/1.5);bead(x,-229-22*sin(k*pi),k===1?v:Math.floor(t*18+j*3)%10,42,k===1?ivory:lilac);ray(x,-290,12+6*sin(j+t*3),pink)})
     }else if(n===4){
     card(1,0,0,0,385)
     for(let m=0;m<2;m++)at(0,0,m?.31:-.31,()=>{c.beginPath();c.ellipse(0,0,423,234,0,0,T);c.strokeStyle=m?'#e8c7a9aa':'#ddbaffaa';c.stroke()})
     digits.forEach((v,j)=>{let a=j*T/l+t*.58;at(0,0,j%2?.31:-.31,()=>at(423*cos(a),234*sin(a),j%2?-.31:.31,()=>bead(0,0,v,41+7*sin(a),j%2?mint:ivory)))})
     }else{
     card(1,0,-85,0,442)
     let Y=x=>265-146*(x/460)**2
     for(let a=-460;a<=460;a+=17)circle(a,Y(a),6,ivory)
     digits.forEach((v,j)=>{let x=(j-(l-1)/2)*124,k=ease((t-.28*j)/1.4),X=x+(1-k)*(j%2?425-x:-425-x)
     bead(X,Y(X)-(1-k)*305-45*Math.abs(sin(k*3*pi))*(1-k),v,48,j%2?pink:ivory);if(k===1)ray(x-29,Y(x)-35,12+7*sin(t*3+j),ivory)})
     }
     c.restore()
    }
    return draw;
  }

  const states = new WeakMap(), nextStart = [0, 0];
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.palm-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    load();
    const k = +cv.dataset.deck === 1 ? 1 : 0;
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
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.palm-stage') || n.querySelector?.('canvas.palm-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
