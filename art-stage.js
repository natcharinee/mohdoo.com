// ===== ฉากภาพวาด + เอฟเฟกต์ของ 32 ศาสตร์ (หน้าแนะนำศาสตร์ฝั่งขวา) =====
// ภาพ: assets/stage/<id>.webp (พื้นโปร่งใส 1200×800) · ทักษามหายุค/ไพ่พรหมญาณ/ปรัศนะ/โหราศาสตร์เขมร ใช้ภาพรวม sheet.webp (ตัดตามมุม)
// เอฟเฟกต์ + ผัง/อักษรที่วาดซ้อน อยู่ใน makeRenderer() (พอร์ตจากต้นแบบ Mohdoo-32) · วาดบน <canvas class="art-stage" data-art="<id>">
// world.js ใส่ <canvas> ให้ แล้วไฟล์นี้ดูแลเอง (ดู DOM ด้วย MutationObserver · วนเฉพาะตอนมี canvas บนหน้า · หยุดเมื่อแท็บซ่อน/อยู่นอกจอ)
// แตะ/กดที่ภาพ = เล่นเอฟเฟกต์ใหม่ · prefers-reduced-motion = แสดงภาพนิ่ง (แตะแล้วเล่นครั้งเดียว)
(() => {
  // ลำดับ = idx ของต้นแบบ (0–11 โลก · 12–18 ไทย · 19–26 จีน · 27–31 ตะวันออก) · cn-siamsi = เซียมซีเมื่อเปิดจากหมวดจีน
  const IDS = ["mahabote", "lao-horo", "khmer-horo", "sho-mo", "tarot", "lenormand", "uranian", "western", "coffee", "raml", "ifa", "sikidy", "thai-astro", "seven-nine", "signature", "taksa-mahayuk", "taksa", "brahma-cards", "siamsi", "bazi", "ziwei", "iching", "mianxiang", "fengshui", "qimen", "meihua", "cn-siamsi", "omikuji", "saju", "jyotisha", "prashna", "vastu"];
  const SHEET = new Set(['taksa-mahayuk', 'brahma-cards', 'prashna', 'khmer-horo']); // ใช้ภาพรวม sheet.webp
  const W = 1200, H = 800;
  const ART = 0.98; // สัดส่วนภาพต่อ canvas (ต้นแบบใช้ .78–.82 · ขยายให้ฉากใหญ่เต็มพื้นที่ ประกายวงนอกยังอยู่รอบภาพ)
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs = {};
  const imgOf = (id) => {
    const f = SHEET.has(id) ? 'sheet' : id;
    if (!imgs[f]) { const im = new Image(); im.decoding = 'async'; im.src = `assets/stage/${f}.webp`; imgs[f] = im; }
    return imgs[f];
  };

  // ตัววาดหนึ่งตัวต่อหนึ่ง canvas (ตัวแปร c, t, start, idx, turn อยู่ใน closure)
  function makeRenderer(c) {
    const { sin, cos, PI } = Math, tau = 2 * PI;
    let t = 0, start = -10, idx = 0, turn = 0;
    const imgs = [];
    function spark(x,y,r){if(r<=0)return;c.save();c.translate(x,y);const lt=document.documentElement.dataset.theme==='light';c.shadowBlur=13;c.shadowColor=lt?'#c98a1e':'#ffb956';c.fillStyle=lt?'#d9962b':'#fff7ca';c.beginPath();for(let j=0;j<4;j++){c.moveTo(0,-r);c.quadraticCurveTo(0,0,r*.74,0);c.lineTo(0,1);c.fill();c.rotate(PI/2)}c.restore()}
    function world(idx){
    let im=imgs[idx];if(!im.naturalWidth)return
    let u=Math.min(1,(t-start)/2.6),a=sin(PI*u)**2,w=t*.8+u*tau
    c.clearRect(0,0,1200,800);c.save();c.translate(600,400)
    for(let j=0;j<22;j++){let q=j*2.4+t*.035,d=1+.08*sin(j*19);spark(490*d*cos(q),330*d*sin(q),(4+4*sin(j*32+t*1.8))*(1+a))}
    c.scale(ART,ART)
    c.translate(-600,-400);c.drawImage(im,0,0,1200,800)
    let p=t*.13+u
    function shine(x,y,r,k){
     if(k<=0)return
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,248,183,'+Math.min(1,k)+')');g.addColorStop(1,'#ffb34400')
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);spark(x,y,30*k)
    }
    function trail(points,rad=70){points.forEach(([x,y],i)=>shine(x,y,rad,Math.max(0,cos(tau*(p-i/points.length)))**points.length))}
    if(idx===0)trail([[601,395],[420,520],[600,520],[780,520],[780,635],[600,635],[420,635]],100)
    if(idx===1){let q=tau*p;shine(731+72*cos(q),442+72*sin(q),44,1);shine(731,442,65,.45+.4*cos(q));spark(237,205,14+10*sin(w*2))}
    if(idx===2){shine(600,330,124,.5+.45*cos(w*2));for(let j=0;j<16;j++){let f=(p+.132*j)%1;spark(600+sin(4*j)*(405-345*f),682-622*f,18*sin(PI*f))}}
    if(idx===3){for(let j=0;j<2;j++){let q=w*3+j*PI;shine(405+330*j,369+92*j,138,.48+.47*cos(q));for(let i=0;i<5;i++)spark(405+j*330+125*cos(q+i*1.257),369+92*j+61*sin(q+i*1.257),8+a*12)}}
    if(idx===4){trail([[202,340],[600,330],[957,351]],155);for(let j=0;j<8;j++){let q=j*PI/4,f=p*2%1;spark(600+160*f*cos(q),332+160*f*sin(q),21*sin(PI*f))}}
    if(idx===5){let f=p*2%1;shine(290+519*f,552+143*f,66,sin(PI*f));shine(622,557-f*388,52,sin(f*PI));spark(622,90,15+10*cos(w*3))}
    if(idx===6){c.save();c.translate(600,400);c.rotate(tau*p);c.strokeStyle='#ffdc8f';c.lineWidth=3;c.beginPath();c.moveTo(-325,0);c.lineTo(325,0);c.stroke();spark(320,0,24);spark(-320,0,24);c.restore()}
    if(idx===7){for(let j=0;j<12;j++){let q=tau*j/12;shine(595+177*cos(q),386+177*sin(q),58,Math.max(0,cos(q-tau*p))**10)}shine(595,383,92,.55+.4*cos(w*2))}
    if(idx===9){trail([[300,352],[456,321],[456,374],[620,352],[776,321],[776,374]],47);for(let j=0;j<35;j++){let f=(p+j*.081)%1;spark(922-f*640,434+sin(j*4)*16,6*sin(f*PI))}}
    if(idx===10)trail([[400,334],[415,420],[453,512],[536,572],[657,572],[730,512],[768,420],[786,334]])
    if(idx===11){for(let j=0;j<4;j++){let k=Math.max(0,cos(tau*(p-j/4)))**5;for(let x of j%2?[552,639]:[591])shine(x,230+j*106,45,k)}}
    c.restore()}
    function thai(idx){
    let im=imgs[idx+12];if(!im.naturalWidth)return
    let u=Math.min(1,(t-start)/2.6),a=sin(PI*u)**2,w=t*.8+u*tau
    c.clearRect(0,0,1200,800);c.save();c.translate(600,400)
    for(let j=0;j<22;j++){let q=j*2.4+t*.035,d=1+.08*sin(j*19);spark(490*d*cos(q),330*d*sin(q),(4+4*sin(j*32+t*1.8))*(1+a))}
    c.scale(ART,ART)
    if(idx===6)c.rotate(.018*sin(t*2)+.135*a*sin(u*32))
    if(idx===3)c.rotate(tau*(u-sin(tau*u)/tau))
    c.translate(-600,-400);c.drawImage(im,0,0,1200,800)
    if(idx===0){for(let j=0;j<3;j++){let q=w*.5+j*tau/3;spark(600+370*cos(q),400+370*sin(q),16+10*a)}spark(600,390,12+25*a)}
    if(idx===1){for(let j=0;j<63;j++){let x=275+j%7*108,y=195+Math.floor(j/7)*61;let f=Math.max(0,cos(j%7*.66+Math.floor(j/7)*.38-t*2-u*tau))**9;c.fillStyle='rgba(255,196,69,'+f*.48+')';c.fillRect(x-49,y-26,98,52);spark(x+30,y-10,11*f)}}
    if(idx===2){let p=u<1?u:(t%7)/5;if(p<=1){let path=new Path2D('M105 585 C126 505 590 247 520 342 S-70 745 205 610 Q452 487 580 423 L522 498 680 426 639 480 783 421 756 451 902 429');c.save();c.strokeStyle='#ffd883';c.shadowColor='#e59848';c.shadowBlur=10;c.lineWidth=6;c.setLineDash([130,3000]);c.lineDashOffset=130-p*1850;c.stroke(path);c.restore()}}
    if(idx===3)for(let j=0;j<26;j++){let f=(j/26+t*.65)%1;spark(600+sin(j*53)*f*9,392+f*137,4+3*f)}
    if(idx===4)for(let j=0;j<3;j++){let q=w*2-j*2.1;spark([278,600,914][j]+131*cos(q),[400,244,400][j]+146*sin(q),15+9*sin(q)+12*a)}
    if(idx===5){for(let j=0;j<3;j++){let f=(t*.24+u+j/3)%1;spark([220,600,980][j]+(j-1)*(330-660*f)*.2,145+510*f,32*sin(PI*f))}}
    if(idx===6)for(let j=0;j<9;j++){let f=(t*.45+u+j*.028)%1;spark(762+f*205+sin(9*f)*20,242-f*280,(18-j)*sin(PI*f))}
    c.restore()}
    function china(idx){
    let im=imgs[idx+19];if(!im.naturalWidth){c.clearRect(0,0,1200,800);return}
    let u=Math.min(1,(t-start)/2.6),a=sin(PI*u)**2,w=t*.8+u*tau
    c.clearRect(0,0,1200,800);c.save();c.translate(600,400)
    for(let j=0;j<22;j++){let q=j*2.4+t*.035,d=1+.08*sin(j*19);spark(490*d*cos(q),330*d*sin(q),(4+4*sin(j*32+t*1.8))*(1+a))}
    c.scale(ART,ART)
    function light(x,y,r,v){
     if(v<=0)return
     const g=c.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,'rgba(255,243,170,'+v*.9+')');g.addColorStop(1,'rgba(255,179,90,0)')
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);spark(x,y,22*v)
    }
    function spin(x,y,r,q){
     c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,tau);c.clip();c.rotate(q);c.drawImage(im,-x,-y,1200,800);c.restore()
    }
    if(idx===7)c.rotate(.008*sin(t*2)+.095*a*sin(u*36))
    c.translate(-600,-400);c.drawImage(im,0,0,1200,800)
    const phase=t*.13+u
    function trace(points){
     const n=points.length
     points.forEach(([x,y],j)=>light(x,y,54+28*a,Math.max(0,cos(tau*(phase-j/n)))**(n*1.5)))
    }
    if(idx===0){
     for(let i=0;i<4;i++){
     let p=(phase*2+1-i*.19)%1
     let x=305+198*i,y=132+p*405
     c.save();c.globalAlpha=sin(p*PI);c.shadowColor='#f9c254';c.shadowBlur=15;c.strokeStyle='#fff3c8';c.lineWidth=3;c.beginPath();c.moveTo(x-75,y);c.lineTo(x+75,y);c.stroke();light(x,y,80,.85);c.restore()
     }}
    if(idx===1){
     light(600,397,130,.6+.35*cos(w*3))
     trace([[325,139],[507,139],[690,139],[875,139],[875,304],[875,480],[875,650],[690,650],[507,650],[325,650],[325,480],[325,304]])
     for(let j=0;j<4;j++)spark(600+136*cos(w+j*PI/2),393+136*sin(w+j*PI/2),12)
    }
    if(idx===2){
     for(let j=0;j<6;j++){
     let p=(phase*1.6+1-j*.09)%1
     let x=722+250*p,y=507-j*48
     light(x,y,33,sin(PI*p)**2)
     }
     trace([[166,314],[236,437],[324,539]])
    }
    if(idx===3){
     let p=(1-cos(phase*tau))/2,y=278+380*p
     c.save();c.beginPath();c.ellipse(600,468,180,210,0,0,tau);c.clip()
     const g=c.createLinearGradient(0,y-36,0,y+5);g.addColorStop(0,'#fff4c300');g.addColorStop(1,'#fff4c366');c.fillStyle=g;c.fillRect(400,y-36,400,41);c.fillStyle='#fff8db';c.fillRect(400,y,400,2);c.restore()
     for(let [x,h] of [[600,278],[488,334],[496,479],[482,548],[527,625],[600,661]])for(let b of [-1,1])light(600+b*(x-600),h,29,Math.exp(-((h-y)**2)/1450))
    }
    if(idx===4){
     const q=.12*sin(2*t)+tau*(1-(1-u)**3)+.3*a*sin(18*u)
     spin(600,394,76,q);spark(600+69*sin(q),394-69*cos(q),13)
     for(let j=0;j<2;j++)spark(600+283*sin(w+j*PI),394-283*cos(w+j*PI),17)
    }
    if(idx===5){
     c.save();c.translate(942,139);c.fillStyle='#eed1a3';c.beginPath();c.arc(0,0,51,0,tau);c.fill();c.fillStyle='#452036';c.font='bold 28px serif';c.textAlign='center';c.fillText('奇 門',0,-3);c.fillText('遁 甲',0,28);c.restore()
     trace([[440,344],[600,344],[760,344],[778,430],[805,526],[600,526],[392,526],[420,430],[600,430]])
    }
    if(idx===6){
     spin(781,375,72,t*.22+tau*u)
     for(let j=0;j<10;j++){
     let p=(t*.14+j*.318+u)%1
     c.save();c.translate(315+j*30+60*sin(7*p+j),145+617*p);c.rotate(p*8+j);c.globalAlpha=sin(PI*p);c.fillStyle=j%2?'#e5a0b6':'#ffdedb';c.beginPath();c.ellipse(0,0,6,13,0,0,tau);c.fill();c.restore()
     }}
    if(idx===7){
     trace([[423,65],[504,34],[567,36],[635,21],[731,57]])
     for(let j=0;j<12;j++){
     let p=(t*.45+j*.083+u)%1
     spark(565+140*sin(j*41)*(1+p),163-245*p,13*sin(p*PI)*(1+a))
     }}
    c.restore()}
    function east(idx){
    let im=imgs[idx+27];if(!im.naturalWidth){c.clearRect(0,0,1200,800);return}
    let u=Math.min(1,(t-start)/2.6),a=sin(PI*u)**2,w=t*.8+u*tau
    c.clearRect(0,0,1200,800);c.save();c.translate(600,400)
    for(let j=0;j<22;j++){let q=j*2.4+t*.035,d=1+.08*sin(j*19);spark(490*d*cos(q),330*d*sin(q),(4+4*sin(j*32+t*1.8))*(1+a))}
    c.scale(ART,ART)
    c.translate(-600,-400);c.drawImage(im,0,0,1200,800)
    function glow(x,y,r,k){
     if(k<=0)return
     let g=c.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,'rgba(255,246,186,'+Math.min(.94,k)+')');g.addColorStop(1,'rgba(255,185,63,0)')
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);spark(x,y,25*k)
    }
    const phase=t*.12+u
    function path(points,k){
     let n=points.length,f=(k%1)*n,i=Math.floor(f),p=points[i],q=points[(i+1)%n]
     return p.map((x,j)=>x+(q[j]-x)*(f-i))
    }
    if(idx===0){
     glow(520,363,60,.45+.4*cos(t*3)+a*.4)
     let y=280+300*((phase*2)%1)
     glow(622,y,72,.52*sin((y-280)/300*PI))
     for(let i=0;i<21;i++){
     let f=(phase+i*.237)%1
     c.save();c.translate(600+(i%2?1:-1)*(250+175*sin(i*37)**2)+58*sin(i+f*6),770*f);c.rotate(i+f*8)
     c.globalAlpha=sin(PI*f)*(.56+.44*a);c.fillStyle=i%3?'#ffc1cc':'#ead8ff'
     c.beginPath();c.moveTo(0,13);c.bezierCurveTo(-17,0,-7,-18,0,-10);c.bezierCurveTo(7,-18,17,0,0,13);c.fill();c.restore()
     }}
    if(idx===1){
     for(let i=0;i<4;i++){
     let x=[225,468,704,948][i],k=Math.max(0,cos(tau*(phase-i/4)))**4
     c.save();c.globalAlpha=k*.35
     let g=c.createLinearGradient(x-105,0,x+105,0)
     g.addColorStop(0,'#ffc67900');g.addColorStop(.5,'#fffbbb');g.addColorStop(1,'#ffc67900')
     c.fillStyle=g;c.fillRect(x-105,113,210,470);c.restore()
     glow(x,396+40*cos(w+i),96,k)
     }spark(1090,330,9+10*a+7*sin(w*3))
    }
    if(idx===2){
     let points=[[600,104],[867,400],[600,686],[333,400]]
     for(let i=0;i<4;i++){
     let p=path(points,phase+i/4)
     c.beginPath();c.moveTo(600,397);c.lineTo(...p);c.strokeStyle='rgba(255,202,94,'+(.18+a*.45)+')';c.lineWidth=3;c.stroke()
     glow(...p,45,.87)
     }glow(600,397,105,.43+.22*sin(w*3)+a*.4)
    }
    if(idx===3){
     for(let i=0;i<2;i++){
     c.save();c.translate(602,320);c.rotate(i?.68:-.68)
     for(let j=0;j<20;j++){
     let q=tau*phase*(i?-1:1)-j*.021
     spark(202*cos(q),82*sin(q),18*(1-j/20)**2)
     }c.restore()
     }glow(603,318,77,.55+.32*cos(w*2)+.25*a)
    }
    if(idx===4){
     let dir=[[600,34],[1120,420],[600,749],[80,420]]
     for(let i=0;i<4;i++){
     let [x,y]=dir[i],f=(phase+.25*i)%1
     c.save();c.globalAlpha=.52+.4*sin(tau*f);c.fillStyle='#ffdfa0';c.textAlign='center';c.font='bold 36px Georgia';c.fillText('NESW'[i],x,y+10);c.restore()
     let k=Math.min(1,f*4)
     if(k<1){let X=x+(600-x)*k,Y=y+(367-y)*k
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='#fff2b584';c.lineWidth=3;c.stroke();glow(X,Y,57,1)}
     }glow(600,367,100,.38+.4*a)
    }
    c.restore()}
    const ink='#492342',paper='#ffeacf',rose='#f7bfce',vio='#43244f',rim='#d5a586'
    const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,th=n=>String(n).replace(/\d/g,k=>'๐๑๒๓๔๕๖๗๘๙'[k])
    function group(x,y,q,f){c.save();c.translate(x,y);c.rotate(q);f();c.restore()}
    function box(x,y,w,h,b=paper,r=8,s=rim){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fillStyle=b;c.fill();c.strokeStyle=s;c.lineWidth=2;c.stroke()}
    function dot(x,y,r,b){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=b;c.fill()}
    function word(v,x,y,z=32,b=ink){c.textAlign='center';c.textBaseline='middle';c.fillStyle=b;c.font='bold '+z+'px Georgia, Thonburi, "Hiragino Sans GB", "Apple SD Gothic Neo", "Apple Symbols", "Noto Sans CJK SC", "Segoe UI Symbol", serif';c.fillText(v,x,y)}
    function line(x,y,X,Y,b=rim,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=b;c.stroke()}
    function ring(n,r,fn,off=-PI/2){for(let j=0;j<n;j++){let q=j*tau/n+off;fn(r*cos(q),r*sin(q),j,q)}}
    function special(){
     let k=[15,17,30,2].indexOf(idx),im=imgs[idx],w=im.width/2,h=im.height/2
     let a=sin(PI*clamp((t-start)/4)),p=ease((t-start)/3)
     group(600,395,0,()=>{
     let scale=[1.46,1.4,1.39,1.38][k];c.scale(scale,scale)
     function crop(l,r,dx=0,dy=0){c.drawImage(im,(k%2+l)*w,Math.floor(k/2)*h+4,(r-l)*w,h-8,-350+l*700+dx,-230+dy,700*(r-l),460)}
     if(k===1){for(let side of [-1,1])group(0,160,side*.018*a,()=>{c.translate(0,-160);crop(side===1?.63:0,side===1?1:.37,-side*9*a,-5*a)});crop(.361,.639,0,0);for(let j=-1;j<2;j++)spark(j*(155+75*a),-16-32*a+35*Math.abs(j),14+9*sin(t*3+j))}
     else crop(0,1)
     if(k===0)group(0,40,0,()=>{let pts=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];pts.forEach(([x,y],j)=>{let hot=Math.floor(((t*.16+p)%1)*8)===j;box(x*73,y*69,69,65,hot?vio:'#f4ddc9');word(['๑','๒','๓','๔','๗','๕','๘','๖'][j],x*73,y*69,30,hot?paper:ink)});word('✥',0,0,35);spark(0,-122,11+4*sin(t*4))})
     if(k===2)group(-40,-5,0,()=>{let q=tau*p+.14*sin(t);line(0,0,76*sin(q),-76*cos(q),ink,4);dot(0,0,7,rim);spark(76*sin(q),-76*cos(q),10)})
     if(k===3)ring(8,49,(x,y,j)=>spark(-125+x,21+y,6+6*cos(t*2-j*.785-p*tau)))
     })
    }
    function extra(i){
     let v=t-start,u=clamp(v/4),a=sin(PI*u)**2,p=ease(u),f=(v+14)%7/7,q=t*.56+p*tau
     c.save();c.translate(600,400);c.scale(ART,ART);c.translate(-600,-400)
     if(i===12||i===7)group(600,i===12?390:398,0,()=>{
     let r=i===12?292:340;dot(0,0,r+5,rim);dot(0,0,r,vio);dot(0,0,r-12,'#ebc9bc');dot(0,0,r-17,ink)
     ring(120,r-21,(x,y,j,h)=>line(x,y,x-(j%10?6:16)*cos(h),y-(j%10?6:16)*sin(h),rim,1.5))
     ring(12,r-64,(x,y,j,h)=>{
     line(115*cos(h-PI/12),115*sin(h-PI/12),(r-34)*cos(h-PI/12),(r-34)*sin(h-PI/12))
     word(i===7?'♈♉♊♋♌♍♎♏♐♑♒♓'[j]:['ลั','๒','','๔','๑ ๖','๓','๗','','๕','๘','๙','๐'][j],x,y,i===7?48:36,paper)
     if(i===7)line(x*.69,y*.69,cos(h+5*PI/6)*(r-64)*.69,sin(h+5*PI/6)*(r-64)*.69,'#dcb4da8a',2)
     spark(x*.76,y*.76,5+19*Math.max(0,cos(q-h))**8)
     })
     c.save();c.beginPath();c.arc(0,0,110,0,tau);c.clip();c.drawImage(imgs[i],-600,-395,1200,800);c.restore()
     ring(24,111,(x,y,j)=>dot(x,y,j%2?2:4,paper));spark((r-33)*cos(q),(r-33)*sin(q),19)
     })
     if(i===13){
     let rows=[[1,2,3,4,5,6,7],[4,5,6,7,1,2,3],[6,7,1,2,3,4,5]]
     rows.push(rows[0].map((x,j)=>x+rows[1][j]+rows[2][j]))
     for(let k=0;k<3;k++)rows.push(rows.at(-1).map(x=>(x*(k?2:1)-1)%7+1))
     rows.push([4,2,7,5,3,1,6],[2,4,6,1,3,5,7])
     box(600,405,780,513)
     rows.forEach((row,k)=>row.forEach((n,j)=>{let x=271+109.6*j,y=181+k*56,hot=Math.floor(f*10)===k
     box(x,y,108,55,hot?vio:k===3?'#edc2bf':'#f8dfc8',0);if(v<0||v>.21*k+.02*j)word(th(n),x,y,33,hot?paper:ink)}))
     }
     if(i===14){let h=v<0?1:clamp(v/2.7);c.save();c.beginPath();c.rect(132,213,765,421);c.clip();let path=new Path2D('M199 505 Q506 166 604 295 C686 368 177 562 229 498 Q459 381 555 367 Q467 462 655 373 Q568 468 742 394 L872 375 M242 510 Q500 442 813 420');c.fillStyle='#f9e1c8';box(515,423,762,418,paper,48);c.strokeStyle=ink;c.lineWidth=6;c.setLineDash([h*2200,3000]);c.stroke(path);c.restore();spark(208+657*h,400+100*cos(PI*h*2),15*(1-h))}
     if(i===16){for(let j=0;j<8;j++){let h=PI*(j/7),x=600-495*cos(h),y=253-242*sin(h)+22*sin(q+j);dot(x,y,41,vio);word('อกจฏตปยศ'[j],x,y,41,paper);spark(x+27,y-22,9+8*sin(q+j))}}
     if(i===18||i===26&&a>.001){let side=i===18?1:-1;group(600+side*(290+154*a),430-220*a,side*(.22+a*6.28),()=>{if(i===18){box(0,0,76,313,'#eed6b7',22);box(0,-105,74,86,'#913950',16);word(th(1+turn*7%28),0,-105,29,paper);word('✥',0,75,41)}else for(let j of [-1,1])group(0,j*(72+a*35),j*a*4,()=>{c.globalAlpha=Math.min(1,a*6);c.scale(1,.18+.82*Math.abs(cos(PI*4*u)));c.beginPath();c.moveTo(-96,0);c.bezierCurveTo(-50,32,50,32,96,0);c.bezierCurveTo(60,102,-60,102,-96,0);c.fillStyle=j>0?'#9d3435':'#d96658';c.fill();c.strokeStyle=rim;c.stroke()})})}
     if(i===19||i===28){for(let j=0;j<4;j++){let x=(i===19?[305,503,699,897]:[221,464,704,948])[j],y=i===19?353:221,h=i===19?352:261;box(x,y,146,h,'#f8dfc9',5);let k=ease((v-.34*(3-j))/.7);if(v<0)k=1;group(x,y,0,()=>{c.globalAlpha=k;word(['庚','甲','丙','甲'][j],0,-h*.23,67);word(['午','子','寅','子'][j],0,h*.2,67);box(0,h*.44,94,37,vio);word((i===19?['時','日','月','年']:['시','일','월','년'])[j],0,h*.44,24,paper)})}}
     if(i===20){let labels='命宮 兄弟宮 夫妻宮 子女宮 財帛宮 疾厄宮 遷移宮 交友宮 官祿宮 田宅宮 福德宮 父母宮'.split(' ')
     ;[[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[3,3],[3,2],[3,1],[3,0],[2,0],[1,0]].forEach(([b,d],j)=>{let x=323+183*b,y=139+171*d,hot=Math.floor(12*f)===j;box(x,y,173,165,hot?vio:'#f5dcca',6);word(labels[j],x,y,35,hot?paper:ink);word('✧',x,y-51,24,rim);word('❧',x,y+51,25,rim)})}
     if(i===21||i===25){let x=i===21?838:272,y=i===21?389:428;box(x,y,272,329,i===21?paper:vio,16);for(let j=0;j<6;j++){let l=v<0?1:ease((v-.38*j)*3),Y=y+119-j*47;for(let b of [-1,1])line(x+b*(j%3===1?17:0),Y,x+b*(j%3===1?17+89*l:106*l),Y,i===21?ink:paper,19)}
     if(i===21)for(let j=0;j<3;j++)group(226+136*j,611-225*a*Math.abs(sin(6*PI*u+j*.21)),u*PI*6,()=>{c.scale(1,.15+.85*Math.abs(cos(u*12*PI+turn*.07*a)));dot(0,0,54,ink);dot(0,0,48,rim);box(0,0,24,24,ink,0);ring(4,34,(x,y,k)=>word('乾隆通寶'[k],x,y,16))})}
     if(i===22){for(let y of [329,482])line(468,y,732,y,'#9d4d6eaa',2);for(let j=0;j<3;j++)spark(600,260+145*j,8+17*Math.max(0,cos(q*2-j*2.1))**3)}
     if(i===23)group(600,394,0,()=>{dot(0,0,232,vio);dot(0,0,181,paper);ring(24,206,(x,y,j)=>word('子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'[j],x,y,28,paper));ring(8,145,(x,y,j)=>word('北東南西'[j/2]||'✧',x,y,28));group(0,0,p*tau+.22*sin(t),()=>{line(0,-115,0,115,ink,10);line(0,-115,0,0,'#ba414c',10);dot(0,0,20,rim);spark(0,-115,13)})})
     if(i===24){c.beginPath();c.moveTo(367,288);c.lineTo(830,288);c.lineTo(909,596);c.lineTo(294,596);c.closePath();c.fillStyle=ink;c.fill();let gates='杜景死驚開休生傷';for(let j=0;j<9;j++){let x=600+(j%3-1)*(152+20*Math.floor(j/3)),y=[335,430,536][Math.floor(j/3)],n=[0,1,2,7,-1,3,6,5,4][j],hot=Math.floor(f*8)===n;box(x,y,147+16*Math.floor(j/3),j<3?88:100,hot?vio:paper);word(gates[n]||'✥',x,y,49,hot?paper:ink)}}
     if(i===27){box(621,445,123,303,paper,4);for(let j=0;j<4;j++)word('おみくじ'[j],621,345+60*j,52,'#8d3845');if(a>.01)group(895,425,.08,()=>{c.scale(1,a);box(0,0,211,439,paper,3);word('✿',0,-146,48,'#bd6171');for(let j=0;j<4;j++)word('御神籤✧'[j],0,-60+62*j,44)})}
     if(i===29||i===30&&a>.12){group(i===29?599:190,i===29?397:467,0,()=>{let r=i===29?335:156;if(i===30)c.globalAlpha=a;box(0,0,2*r,2*r,paper,0,ink);for(let j of [-1,1])for(let l of [-1,1])word("❦",j*r*.87,l*r*.87,35,rim);let pts=[[0,-r],[r,0],[0,r],[-r,0],[0,-r],[-r,-r],[r,r],[r,-r],[-r,r]];for(let j of [0,1,2,3,5,7]){let [x,y]=pts[j],[X,Y]=pts[j+1],k=v<0?1:ease((v-j*.22)*1.7);line(x,y,x+(X-x)*k,y+(Y-y)*k,ink,4);spark(x+(X-x)*k,y+(Y-y)*k,9)};if(i===29){let xy=[[0,-.49],[-.5,-.84],[-.84,-.5],[-.49,0],[-.84,.5],[-.5,.84],[0,.49],[.5,.84],[.84,.5],[.49,0],[.84,-.5],[.5,-.84]];xy.forEach(([x,y],j)=>word(j+1,x*r,y*r,37));dot(0,0,40,vio);word('☀',0,0,48,paper)}})}
     if(i===31){ring(4,1,(x,y,j)=>{let k=(q+j*PI/2)%tau/tau;for(let m=0;m<12;m++)spark(600+489*x*(k-m*.012),390+302*y*(k-m*.012),14-m)})}
     if(i===0){let pts=[[600,395],[421,523],[600,523],[780,523],[421,637],[600,637],[780,637]];pts.forEach(([x,y],j)=>{let k=(q-j*.89+tau)%tau;dot(x,y,43,paper);word('☉☽☿♂♃♀♄'[j],x,y,46);spark(x+38*cos(k),y+38*sin(k),7+7*cos(k))})}
     if(i===1||i===2){for(let j=0;j<7;j++)group(600+(j-3)*115,i===1?107-50*sin(PI*j/6):694+56*sin(PI*j/6),0,()=>{let r=27+9*cos(q-j);dot(0,0,r,paper);c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();dot((j<3?-1:1)*(1.95-.6*Math.abs(3-j))*r,0,r,vio);c.restore()})}
     if(i===3){c.clearRect(0,246,1200,560);box(600,489,859,502,vio,121);box(600,489,827,470,ink,109);ring(12,1,(x,y,j)=>spark(600+385*x,489+207*y,9+6*sin(q+j)));for(let j=0;j<2;j++)group(445+j*313,487-a*155*Math.abs(sin(u*PI*3+j)),(j?1:-1)*tau*p,()=>{box(0,0,239,229,'#caa18c',36);box(0,-13,238,226,paper,36);let z=(turn+j*3+Math.floor(p*12))%6;word(['AH','RA','PA','TSA','NA','DHI'][z],0,-6,57,'#972e49');ring(4,109,(x,y)=>dot(x,y-10,7,rim),PI/4)})}
     if(i===4||i===17){for(let j=0;j<3;j++){let k=clamp((v-j*.47)/1.1);if(k<1&&v>=0)group(600+(j-1)*(i===4?350:281),418,(j-1)*.23,()=>{c.scale(.001+cos(k*PI/2),1);box(0,0,i===4?462:324,i===4?720:575,vio,32);for(let r of [48,84,135])ring(12,r,(x,y,l,h)=>{line(0,0,x,y,rim,1.4);word('❧',x,y,26,rose)},q+r);word('✧',0,0,70,paper)})}}
     if(i===5){box(613,87,178,103,paper,17);word('33   8♦',613,88,41,'#872743');group(933,368,p*PI,()=>{dot(0,0,63,rim);dot(0,0,54,vio);dot(0,-12,18,paper);box(0,15,19,45,paper);spark(49,3,18)})}
     if(i===6)group(600,398,0,()=>{dot(0,0,300,'#e3bfca');ring(90,290,(x,y,j,h)=>{let d=j%5?10:24;line(x,y,x-d*cos(h),y-d*sin(h),ink,2);if(j%5===0)word(j||'0/90',x*.82,y*.82,26)});ring(12,177,(x,y)=>line(0,0,x,y,'#99567877',1));group(0,0,q,()=>{box(0,0,23,576,vio,6);spark(0,-268,19)});dot(0,0,28,rim);dot(0,0,14,vio)})
     if(i===8){for(let j=0;j<5;j++){let x=575,y=427;for(let b=0;b<28;b++){let X=x+sin(3*j+b*.3)*7+(j-2)*2.5,Y=y-7;line(x,y,X,Y,'#512534',5-b*.12);if(b===Math.floor((q+j)%3*9))spark(X,Y,11);x=X;y=Y}}}
     if(i===9||i===11){let sand=i===9;box(sand?531:600,sand?359:405,sand?572:374,sand?231:447,sand?'#eac39c':'#d5a583',12);for(let j=0;j<(sand?1:4);j++)for(let b=0;b<4;b++){let k=v<0?1:ease((v-.11*(4*j+b))*2.5);if(!k)continue;let x=sand?520:465+j*90,y=(sand?278:245)+b*(sand?54:105);for(let d of (b+j+turn)%2?[0]:[-1,1])group(x+d*(sand?39:19),y-123*(1-k),.25*(1-k),()=>{c.globalAlpha=k;c.scale(sand?1:1.3,1);dot(0,0,14,ink);dot(-4,-5,4,rim);spark(14,-10,18*(1-k))})}}
     if(i===10){for(let j=0;j<8;j++){let h=PI*j/7;group(598-192*cos(h),303+265*sin(h)-a*106*Math.abs(sin(j*.53+PI*u)),h,()=>{c.scale(.33+.67*Math.abs(cos(PI*3*u)),1);box(0,0,39,65,j%2?ink:'#e1af88',19);line(0,-22,0,22,rim,3)})}}
     c.restore()
     if([2,14,15,16,17,25,27,28,30].includes(i))for(let j=0;j<13;j++){let h=(t*.12+j*.316+p)%1;group(600+(j%2?-1:1)*(390+79*cos(j)+61*sin(h*tau+j)),h*800,j+7*h,()=>{c.globalAlpha=sin(h*PI)*.87;c.fillStyle=j%2?rose:'#d5afff';c.beginPath();c.ellipse(0,0,6,14,0,0,tau);c.fill()})}
     if(a>.01)ring(22,1,(x,y,j)=>{let d=sin(PI*u*.5);spark(600+x*(350+210*d),400+y*(245+130*d),a*(7+9*sin(j*32)**2))},u*.7)
    }

    return {
      replay() { turn++; },
      draw(i, im, tt, ss) {
        idx = i; t = tt; start = ss; imgs[i] = im;
        c.clearRect(0, 0, W, H);
        if ([2, 15, 17, 30].includes(idx)) special(); else if (idx < 12) world(idx); else if (idx < 19) thai(idx - 12); else if (idx < 27) china(idx - 19); else east(idx - 27);
        extra(idx);
      },
    };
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
    const c = cv.getContext('2d');
    const im = imgOf(IDS[idx]);
    s = { idx, im, r: makeRenderer(c), t: 0, start: reduce() ? -10 : 0, still: reduce() };
    // ภาพอยู่ในแคชแล้ว = วาดทันทีตอนใส่ canvas (ไม่เว้นช่องว่างรอเฟรมถัดไป) · ภาพยังไม่มา = โผล่แบบเฟดเมื่อโหลดเสร็จ
    if (im.complete && im.naturalWidth) { s.r.draw(s.idx, im, s.t, s.start); cv.classList.add('ready'); }
    else im.addEventListener('load', () => { s.dirty = true; cv.classList.add('ready'); kick(); });
    const play = () => { s.start = s.t; s.still = false; s.once = reduce(); s.r.replay(); kick(); };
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
          s.r.draw(s.idx, s.im, s.t, s.start);
          s.dirty = false;
          if (s.once && s.t - s.start > 4) { s.still = true; s.once = false; }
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
  new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.art-stage') || n.querySelector?.('canvas.art-stage'))))) { live().forEach(stateOf); kick(); fitSoon(); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  kick(); fitSoon();
  window.ArtStage = { IDS, fit };
})();
