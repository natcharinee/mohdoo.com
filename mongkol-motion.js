// ===== ฉากเคลื่อนไหวแท็บ “มงคล”: บริการมงคล (ถาดบูชา) และ วัตถุมงคล (กำไลอเมทิสต์) =====
// แตะ/กด Enter เพื่อเล่นเอฟเฟกต์ · วาดบน canvas เฉพาะตอนมองเห็นอยู่ · เคารพ prefers-reduced-motion · ไม่มีการจองหรือซื้อ
(function () {
  'use strict';
  const { cos, sin, PI } = Math, T = PI * 2;
function paint(c,id,t,b){
c.clearRect(0,0,1400,900);c.save();c.translate(345,141);c.scale(.8,.8)
function halo(x,y,r,col,a){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function mark(x,y,r,a){c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha=a;c.fillStyle='#fff4d6';c.fill(new Path2D('M0 -1 Q.08 -.08 .72 0 Q.08 .08 0 1 Q-.08 .08 -.72 0 Q-.08 -.08 0 -1'));c.restore()}
function ring(r,col,w){c.beginPath();c.arc(0,0,r,0,T);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
c.globalCompositeOperation='lighter'
for(let j=0;j<26;j++){let x=(j%2?-1:1)*(420+j*47%303)+443,y=90+j*173%680;mark(x,y,4+j%9,.45+.43*sin(t*1.4+j))}
if(!id){
for(let x of [234,659]){let f=sin(t*7+x)+.6*sin(t*11+x);halo(x,200,125+f*11,'#ff9c44',.36+.1*f);c.save();c.translate(x,224);c.rotate(.08*f);c.scale(1,1+.09*f);c.globalAlpha=.55;c.fillStyle='#ffe394';c.fill(new Path2D('M0 0Q-20 -22 0 -67Q19 -22 0 0'));c.restore()}
for(let x of [409,444,477]){halo(x,37,16,'#ff732d',.85);for(let j=0;j<42;j++){let u=(j/42+t*.245)%1;halo(x+u*(45*sin(u*8-t*1.7+x)+22),36-197*u,5+21*u,'#d3baff',.062*sin(u*PI))}}
let phase=b<3?b:t%7
for(let j=0;j<48;j++){let u=(phase-j*.034)/3.2;if(u<0||u>1)continue;let x=443+sin(PI*u)*sin(j*2.4+u*6)*235,y=281-428*u;mark(x,y,4+j%6,sin(u*PI));halo(x,y,16,'#ffbb7b',.39*sin(u*PI))}
halo(443,279,137,'#ffd176',.23+.15*cos(t*1.6))
c.globalCompositeOperation='source-over'
for(let j=0;j<15;j++){let u=(j*.317+t/(6+j%3))%1;c.save();c.translate((j%2?935:-52)+85*sin(6*u+j),u*929-60);c.rotate(5*u+j);c.scale(.8*cos(j+10*u),1);c.globalAlpha=.84*sin(u*PI);let g=c.createLinearGradient(0,0,0,-39);g.addColorStop(0,'#fff2dc');g.addColorStop(1,'#db7bb9');c.fillStyle=g;c.fill(new Path2D('M0 0Q-23 -16 0 -39Q21 -17 0 0'));c.restore()}
}else{
let spin=b<2?PI*(1-cos(PI*b/2)):0
for(let j=0;j<16;j++){let a=T*j/16-PI/2,x=440+296*cos(a),y=362+282*sin(a),k=(.5+.5*cos(t*1.32+spin-a))**17;halo(x,y,83,'#cc91ff',.69*k);mark(x-19,y-18,25,k)}
c.translate(440,355+13*sin(t*1.55));halo(0,0,234,'#ac66ff',.42);c.globalCompositeOperation='source-over';c.globalAlpha=1
let angle=t*.53+.26*sin(t)+spin,m=cos(angle)
let g=c.createLinearGradient(-138,-138,110,136);['#774527','#ffdfa8','#af7144','#fff0bc','#875127'].forEach((v,i)=>g.addColorStop(i/4,v))
for(let j=-7;j<=7;j+=2){c.save();c.translate(j*sin(angle),0);c.scale(.018+Math.abs(m),1);c.fillStyle=j===7?g:'#a27349';c.beginPath();c.arc(0,0,147,0,T);c.fill();c.restore()}
c.translate(7*sin(angle),0);c.scale(.018+Math.abs(m),1);ring(141,'#ffe4ab',3);ring(130,'#593251',8);ring(113,'#ffebbf',3);c.fillStyle='#381951';c.beginPath();c.arc(0,0,109,0,T);c.fill()
for(let i=0;i<48;i++){c.rotate(T/48);mark(0,-130,4,1)}
c.fillStyle=g
if(m>0){c.fill(new Path2D('M26 -83 A87 87 0 1 0 85 18 C26 61 -38 -23 26 -83'));mark(32,-29,38,1);mark(67,3,13,1)}
else{for(let i=0;i<8;i++){c.rotate(PI/4);c.fill(new Path2D('M0 -95L19 -17L0 0L-19 -17Z'))}mark(0,0,36,1)}
mark(88,-91,17+8*sin(4*t),.95)
}c.restore()}

  function mount(root) {
    if (!root || root.dataset.mounted) return;
    root.dataset.mounted = '1';
    const id = Number(root.dataset.id);
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'mm-btn'; btn.setAttribute('aria-label', root.dataset.label || '');
    const img = document.createElement('img');
    img.src = 'assets/mongkol/' + id + '.webp'; img.alt = ''; img.decoding = 'async'; img.setAttribute('aria-hidden', 'true');
    const cv = document.createElement('canvas');
    cv.width = 700; cv.height = 450; cv.setAttribute('aria-hidden', 'true'); // วาดครึ่งความละเอียด
    btn.append(img, cv); root.append(btn);
    const c = cv.getContext('2d');
    let last = -100, epoch = -1e5, visible = true;
    const draw = (t, b) => { c.setTransform(.5, 0, 0, .5, 0, 0); paint(c, id, t, b); };
    btn.addEventListener('click', () => { epoch = performance.now(); if (quiet) draw(id ? 4.9 : 1, 1.4); });
    if (quiet) { draw(id ? 0 : 2, 5); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(root);
    const tick = (ms) => {
      if (!root.isConnected) return; // วาดหน้าใหม่แล้ว: เลิกวนลูป
      if (visible && !document.hidden && ms - last > 32) { draw(ms / 1000, (ms - epoch) / 1000); last = ms; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  window.mountMongkolMotion = mount;
})();
