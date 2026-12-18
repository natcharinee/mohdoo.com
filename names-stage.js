// ฉากชื่อมงคล 15 แบบ (5 เมนู × 3 แบบย่อย: ตั้งชื่อลูก · เปลี่ยนชื่อ · เปลี่ยนนามสกุล · วิเคราะห์ชื่อเดิม · ลายเซ็นมงคล) · พอร์ตจากต้นแบบ Mohdoo-Names-V2
// canvas.names-stage[data-deck=0..4] วาดทับภาพ assets/stage/names.webp (6 ชิ้น: กรอบชื่อ ป้ายชื่อ กรอบรูป สมุด แว่นขยาย ปากกา) · เล่นวนทีละแบบ ~7 วินาที แล้วสลับแบบถัดไป ครบ 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// ชื่อ/เลขในฉากเป็นตัวอย่างประกอบแอนิเมชัน ไม่ใช่ผลวิเคราะห์จริง ไม่มีการเก็บหรือส่งชื่อ · ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[23,10,477,501],[519,126,504,266],[1092,22,385,464],[12,579,493,396],[544,522,433,492],[1087,524,429,482]];
  const FONT = '"Kanit", "Google Sans", Thonburi, Tahoma, sans-serif';
  const LEN = 7;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/names.webp'; } };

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
    const defaults=['มะลิ','มะลิ','วรพงศ์','มะลิ','มะลิ'],ink='#502348'
    function text(v,x,y,size,w,b=ink,italic=false){c.font=(italic?'italic ':'')+'bold '+size+'px '+FONT;c.textBaseline='middle';c.textAlign='center';c.fillStyle=b;c.fillText(v,x,y,w)}
    function blossom(x,y,r){at(x,y,0,()=>{for(let j=0;j<5;j++)at(0,0,j*T/5,()=>circle(0,-9,8,ivory,pink));circle(0,0,5,'#bc854e')},r,r)}
    function foot(x,y,s,f){
     if(f<=0)return
     at(x,y,s*.21,()=>{let b='#cd7188ba';path('M-15 6 C-41 -24 -42 -54 0 -53 C50 -52 26 5 20 32 C15 61 -27 62 -16 24 Q-11 12 -15 6',b)
     for(let i=0;i<5;i++)circle(-28+i*15,-72+1.55*i*i,11-i*1.26,b)},s*f,f)}
    function beam(x,y,X,Y,u,b=ivory,w=3){let f=ease(u);path('M'+[x,y]+'L'+[x+(X-x)*f,y+(Y-y)*f],null,b,w)}
    function draw(nn,tt){
     n=nn;time=tt;theme()
     c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
     let t=time,k=Math.floor(n/3),v=defaults[k],old='มาลี',u=n%3
     c.globalAlpha=.1+.9*ease(t/.36)*ease((7-t)/.5)
     let g=c.createRadialGradient(0,0,33,0,0,375);g.addColorStop(0,'#dfafff45');g.addColorStop(1,'#e5acff00');c.fillStyle=g;c.fillRect(-390,-380,780,760)
     for(let j=0;j<38;j++){let a=j*2.4+t*.014,r=295+j*19%258;ray(cos(a)*r,sin(a)*r*.64,3+2.7*(1+sin(j*35+t*1.8)),j%3?lilac:ivory)}
     if(k===0){
     card(0,0,0,0,620)
     for(let s of [-1,1]){
     let f=ease((t-(s+1)*.34)*2.6)
     foot(-10+s*53,-46,s,f)
     if(u===1)for(let j=0;j<4;j++){let h=clamp(t-j*.38-(s+1)*.1);opacity(h,()=>foot(s*(492-j*61),194-j*119+35*s,s,.6*h))}
     if(u===2)for(let j=0;j<18;j++){let a=j*.14;blossom(s*(315+56*sin(a*1.4)),-271+j*31,1.13*ease(t*2-j*.21))}
     }
     let z=ease((t-1.04)/1.1);opacity(z,()=>text(v,-10,78+24*(1-z),70,264))
     }
     if(k===1){
     let f=ease((t-.75)/2.2)
     function tag(x,y,value,b,a=1){opacity(a,()=>{card(1,x,y,0,232);text(value,x+32,y,57,243,b)})}
     if(u===0){tag(0,-145,old,'#945369');tag(0,145,v,ink,ease((t-1.55)*1.5));c.save();c.setLineDash([495*f,700]);path('M208 -144 C362 -121 378 71 224 143',null,ivory,7);c.restore();opacity(ease(t-2.1),()=>path('M216 147L249 104L263 145Z',ivory))}
     if(u===1){tag(0,0,'',ink);opacity(Math.abs(1-2*f),()=>text(f<.5?old:v,32,0,59,237));for(let j=0;j<117;j++){let d=sin(pi*f);opacity(d,()=>ray(25+107*sin(j*3.13)+d*294*sin(j*67+t),d*211*cos(j*23+t),5+4*sin(j),j%2?pink:ivory))}}
     if(u===2){for(let s of [-1,1]){let x=s*252*cos(pi*f),y=s*158*sin(pi*f);tag(x,y,s<0?old:v,s<0?'#996468':ink);text(s<0?'ชื่อเดิม':'ชื่อใหม่',x,y-137,29,195,ivory)}}
     }
     if(k===2){
     let pos=[[-323,-270],[-113,-270],[113,-270],[323,-270],[-218,-92],[218,-92],[0,72]]
     for(let j=0;j<7;j++){
     let [x,y]=pos[j],z=ease((t-(u===1?6-j:j)*.28)*1.7)
     if(j===6)opacity(z,()=>beam(0,140,0,211,z));if(j<6){let [a,b]=pos[j<4?4+(j>>1):6];let h=(y+b)/2;opacity(z,()=>{beam(x,y,x,h,z);beam(x,h,a,h,z);beam(a,h,a,b,z)})}}
     pos.forEach(([x,y],j)=>{let z=ease((t-(u===1?6-j:j)*.28)*1.7);if(z)at(x,y,0,()=>card(2,0,0,0,j===6?154:137,j%2?-1:1),z,z);if(u===1)blossom(x+53,y+38,z*.92)})
     let r=ease((t-1.65)/1.55);if(r)at(0,246,0,()=>{path('M-195 -38 L-355 -12 L-322 26 L-347 75 L-161 38 M195 -38 L355 -12 L322 26 L347 75 L161 38','#d4a998',ivory);path('M-235 -55 Q0 -83 235 -55 L219 55 Q0 35 -219 55Z','#f8dfc6',ivory);text(v,0,-6,57,389)},u===2?r:1,r)
     if(u===2)for(let s of [-1,1])for(let j=0;j<7;j++)blossom(s*(260+j*28),167-25*j,1.12*ease(t*2-j*.54))
     }
     if(k===3){
     card(3,0,0,0,597)
     let chars=[...v.replace(/\s/g,'')],values=chars.map(ch=>['','กดทถภฤๅุาำ่','ขฃชงบปเแู้','ฆฅตฑฒ๋','คธญรษะิโั','ฉณฌนมหฎฬฮึ','จลวอใ','ซศสีื๊','ผฝพฟย็','ฏฐไ์'].findIndex(group=>group.includes(ch)))
     let size=Math.ceil(limits(chars.length)/3),h=Math.min(93,323/size),active=Math.min(chars.length-1,Math.floor(t*chars.length/5.6))
     function limits(a){return Math.min(12,a)}
     let off=Math.floor(active/12)*12
     text(v,-114,-33,54,218)
     function table(){
     for(let j=0;j<Math.min(chars.length-off,12);j++){
     let x=71+j%3*82,y=-145+Math.floor(j/3)*h,id=j+off
     c.fillStyle=id===active?'#daa6b5aa':'#f7dabe4a';c.fillRect(x-40,y-h/2,80,h);c.strokeStyle='#9e7080';c.lineWidth=1;c.strokeRect(x-40,y-h/2,80,h)
     let ch=chars[id];text(/[ัิ-ฺ็-๎]/.test(ch)?'◌'+ch:ch,x,y-h*.17,32,61)
     if(u!==1||t*chars.length/4.6>=id)text(values[id]<0?'–':values[id],x,y+h*.24,26,62,'#8e4351')
     }}
     table()
     if(u===0){let j=active%12,x=71+j%3*82,y=-145+Math.floor(j/3)*h;c.save();c.beginPath();c.arc(x,y,69,0,T);c.clip();at(x,y,0,()=>{c.translate(-x,-y);c.fillStyle='#ffe9cf';c.fillRect(x-56,y-56,112,112);table()},1.45,1.45);c.restore();card(4,x+68,y+82,0,318)}
     if(u===1)beam(-210,31,-24,31,ease(t/4.6),ink)
     if(u===2){let m=Math.floor(ease(t/4.1)*chars.length);text(values.includes(-1)?'–':'Σ  '+values.slice(0,m).reduce((a,b)=>a+b,0),-114,63,51,200)}
     }
     if(k===4){
     let curves=[[-393,49,-191,-219,52,-138,-171,31],[-171,31,-361,170,-379,8,-174,-20],[-174,-20,-90,-43,-163,115,-40,5],[-40,5,193,-244,-144,-78,-48,12],[-48,12,41,88,89,-126,35,-45],[35,-45,-41,75,170,-44,153,3],[153,3,109,100,-435,108,-278,170],[-278,170,-142,221,40,61,247,44]]
     if(u===1)curves=curves.map(row=>row.map((a,i)=>i%2?a*.78+19*sin(row[i-1]):a*.93));if(u===2)curves=curves.map(row=>row.map((a,i)=>i%2?a*.89-row[i-1]*.17:a));let f=ease(t/4.25),X=-393,Y=49
     function run(dx,dy,color,width){
     let lastX=-393,lastY=49
     for(let j=0;j<curves.length;j++){let [x,y,a,b,d,e,r,s]=curves[j]
     for(let m=1;m<=Math.floor(50*clamp(f*8-j));m++){let z=m/50,h=1-z;X=x*h**3+3*a*h*h*z+3*d*h*z*z+r*z**3;Y=y*h**3+3*b*h*h*z+3*e*h*z*z+s*z**3;beam(lastX+dx,lastY+dy,X+dx,Y+dy,1,color,width);lastX=X;lastY=Y}}}
     c.lineCap='round';if(u===1)run(4,10,'#eaafbe',4);run(0,0,u===0?ivory:'#edcaff',9)
     card(5,X+113,Y-128,0,273);ray(X,Y,18+5*sin(5*t),ivory)
     if(u===2)for(let j=0;j<28;j++){let a=(t*.9+j/28)%1;ray(X-119*a,Y+76*sin(j*55)*a,14*(1-a),pink)}
     opacity(ease(t-2.3),()=>text(v,-37,279,44,456,ivory,true))
     }
     c.restore()
    }
    return draw;
  }

  const states = new WeakMap(), nextStart = [0, 0, 0, 0, 0];
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.names-stage')];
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
    s = { k, v: nextStart[k]++ % 3, t: reduce() ? 5.6 : 0, draw: make(cv.getContext('2d')), dirty: true };
    const next = () => { s.v = (s.v + 1) % 3; s.t = reduce() ? 5.6 : 0; s.dirty = true; kick(); };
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
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.names-stage') || n.querySelector?.('canvas.names-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
