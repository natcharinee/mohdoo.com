// ฉากเบอร์โทร/ทะเบียนรถ (6 เมนู) และฮวงจุ้ย/ที่อยู่อาศัย (7 เมนู) เมนูละ 3 แบบย่อย รวม 39 ฉาก · พอร์ตจากต้นแบบ Mohdoo-Numbers-Home-39-V2
// canvas.nh-stage[data-deck=0..12] (0 วิเคราะห์เบอร์ · 1 เทียบเบอร์ · 2 วิเคราะห์ทะเบียน · 3 เทียบทะเบียน · 4 เลขบัตร · 5 บ้านเลขที่ · 6 บ้าน · 7 คอนโด · 8 ร้านค้า · 9 สำนักงาน · 10 ที่ดิน · 11 จุดวางของ/สัตว์มงคล · 12 วาสตุ)
// วาดทับภาพ assets/stage/nh.webp · เล่นวนทีละแบบ ~7 วินาที แล้วสลับแบบถัดไป ครบ 3 แบบ · แตะภาพ = ข้ามไปแบบถัดไป
// เลข/ทะเบียน/บัตรในฉากเป็นข้อมูลจำลองเพื่อแอนิเมชันเท่านั้น (บัตรปิดบัง ไม่รับเลขจริง) · ภาพที่อยู่อาศัยเป็นภาพประกอบ ตำแหน่ง/ทิศไม่ใช่คำแนะนำสำหรับสถานที่จริง
// ลดการเคลื่อนไหว = ภาพนิ่ง · หยุดวาดเมื่อออกจากจอ/แท็บถูกซ่อน
(() => {
  const BOXES = [[134,33,247,461],[532,123,460,276],[1045,93,466,352],[1553,105,484,263],[16,609,478,291],[514,518,504,470],[1040,542,487,465],[1567,541,472,456],[11,1052,490,460],[524,1058,491,455],[1051,1070,485,409],[1536,1030,432,497],[50,1543,450,453],[681,1544,171,499]];
  const LEN = 7;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = new Image();
  sheet.decoding = 'async';
  // โหลดภาพเมื่อมี canvas ตัวแรกเท่านั้น (ไม่ดึงภาพทุกครั้งที่เปิดหน้า world)
  let loading = false;
  const load = () => { if (!loading) { loading = true; sheet.src = 'assets/stage/nh.webp'; } };

  function make(c) {
    const boxes = BOXES, pi = Math.PI, T = 2 * pi, { sin, cos } = Math;
    let ivory, pink, mint, lilac, LT = false, dark = '#221334';
    let n = 0, time = 0;
    // โหมดสว่าง: ประกายและเส้นใช้โทนเข้มขึ้นให้เห็นบนพื้นอ่อน
    function theme() {
      LT = document.documentElement.dataset.theme === 'light';
      ivory = LT ? '#9a6a1c' : '#ffe8c6'; pink = LT ? '#c2467a' : '#ffbadd'; mint = LT ? '#2f8f7c' : '#95ebd9'; lilac = LT ? '#7a55c8' : '#c7a1ff';
    }
    function at(x,y,a,fn,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
    function opacity(k,fn){c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
    const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
    function path(d,b,s,w=2){let p=new Path2D(d);if(b){c.fillStyle=b;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
    function circle(x,y,r,b,s,w=2){c.beginPath();c.arc(x,y,r,0,T);if(b){c.fillStyle=b;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
    function ray(x,y,r,b){at(x,y,0,()=>path('M0 -1 Q.07 -.08 .7 0 Q.07 .08 0 1 Q-.07 .08 -.7 0 Q-.07 -.08 0 -1',b),r,r)}
    function card(k,x=0,y=0,a=0,h=490,s=1){let [X,Y,W,H]=boxes[k];at(x,y,a,()=>{c.shadowColor='#0b021899';c.shadowBlur=24;c.shadowOffsetY=12;c.drawImage(sheet,X,Y,W,H,-h*W/H/2,-h/2,h*W/H,h)},s,1)}
    const demo=[['2468951',''],['2468951','2486959'],['1689',''],['1689','1968'],['',''],['128/6','']],ink='#422041'
    function txt(v,x,y,size,w,b=ivory){c.fillStyle=b;c.font='bold '+size+'px Georgia,Thonburi,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y,w)}
    function pill(v,x,y,w,h,b='#ffe8c6',bg='#311942'){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.29);c.fillStyle=bg;c.fill();c.strokeStyle=b;c.lineWidth=2;c.stroke();txt(v,x,y,h*.52,w-15,b)}
    const sum=v=>[...v].reduce((a,d)=>a+(+d||0),0)
    function draw(nn,tt){
     n=nn;time=tt;theme()
     c.clearRect(0,0,1200,760);c.save();c.translate(600,380)
     let t=time,k=Math.floor(n/3),u=n%3,[a,b]=demo[k]||[],p=ease(t/2.5),step=Math.floor(t*1.15)
     c.globalAlpha=.1+.9*ease(t/.36)*ease((7-t)/.5)
     let g=c.createRadialGradient(0,0,33,0,0,375);g.addColorStop(0,'#dfafff45');g.addColorStop(1,'#e5acff00');c.fillStyle=g;c.fillRect(-390,-380,780,760)
     for(let j=0;j<38;j++){let h=j*2.4+t*.014,r=295+j*19%258;ray(cos(h)*r,sin(h)*r*.64,3+2.7*(1+sin(j*35+t*1.8)),j%3?lilac:ivory)}
     if(k>=6){home(k,u,t);c.restore();return}
     if(k<2&&(a.length!==7||k===1&&b.length!==7)||k!==4&&(!a||k===3&&!b||a.endsWith('/'))){txt(k<2?'ใส่เลขให้ครบ 7 หลัก':'ใส่ตัวเลขให้ครบ',0,0,45,870);c.restore();return}
     if(k===0){
     card(0,0,0,0,663)
     txt('•••  '+a.slice(0,3)+'  '+a.slice(3),0,-169,34,265)
     let j=Math.min(5,step)
     if(!u){txt('คู่ที่ '+(j+1),0,-80,28,260,pink);txt(a.slice(j,j+2),0,9,108,224);for(let r=0;r<6;r++){let X=r%3*79-79,Y=111+62*Math.floor(r/3);pill(a.slice(r,r+2),X,Y,67,49,r===j?mint:lilac,r===j?'#315560':dark)}
     for(let s of [-1,1])for(let h=0;h<3;h++){let d=(t*.76+h/3)%1;opacity(1-d,()=>at(s*178,0,0,()=>path('M0 -88 Q'+d*401+' 0 0 88',null,mint,5),s,1))}}
     if(u===1){txt('จำนวนครั้ง',0,-90,29,218,pink);let keys=[...new Set(a)].sort();keys.forEach((v,r)=>{let x=(r-(keys.length-1)/2)*34,m=a.split(v).length-1,H=(42+m*20)*ease(t-r*.17);c.fillStyle=r===step%keys.length?mint:lilac;c.fillRect(x-10,131-H,20,H);txt(v,x,158,24,31);txt(m,x,105-H,24,30,mint)})}
     if(u===2){let m=Math.floor(ease(t/4)*7);txt('ผลรวม',0,-75,31,218,pink);txt(sum(a.slice(0,m)),0,16,88,242);txt(a.split('').join('+'),0,123,25,255);[...a].forEach((v,r)=>{let h=ease((t-r*.41)/1.4);opacity(1-h,()=>pill(v,(r%2?1:-1)*(410-410*h),(r-3)*80*(1-h),63,62))})}
     }
     if(k===1){
     let j=Math.min(5,step)
     ;[a,b].forEach((v,r)=>{let s=r?1:-1,x=s*(265+204*(1-p)),col=r?mint:pink
     card(1,x,-101,0,273);txt(r?'B':'A',x,-279,42,70,col);txt(v,x+56,-115,40,211,ink)
     if(u===0){pill(v.slice(j,j+2),x,151,164,111,col);txt('คู่ที่ '+(j+1),x,257,34,200,col);ray(x,70,14+7*sin(t*6),col)}
     if(u===1)[...v].forEach((d,h)=>{let diff=a[h]!==b[h];pill(d,x+59*(h-3),148-(diff?18*sin(t*4+h):0),52,69,diff?ivory:'#b2a6cc',diff?'#90446a':dark)})
     if(u===2){let total=sum(v);txt('ผลรวม  '+total,x,125,39,237,col);let W=375*total/Math.max(1,sum(a),sum(b))*p;path('M'+[x-185,209]+'h375',null,'#ffffff22',21);path('M'+[x-185,209]+'h'+W,null,col,20)}
     });txt(u===1?'ตำแหน่งต่างกัน '+[...a].filter((d,j)=>d!==b[j]).length+' จุด':u===2?(sum(a)===sum(b)?'=':sum(a)>sum(b)?'>':'<'):(a.slice(j,j+2)===b.slice(j,j+2)?'ตรงกัน':'ต่างกัน'),0,u===1?270:152,43,700)
     }
     function plate(x,y,h,v,s,hl){card(3,x,y,0,h);let w=h*.16;txt(s,x-h*.39,y+8,h*.24,h*.39,ink);[...v].forEach((d,j)=>txt(d,x+h*.21+(j-(v.length-1)/2)*w,y+7,h*.26,w,hl(d,j)?'#b32965':ink))}
     if(k===2){
     let f=ease(t/1.5);card(2,0,-109,0,393);txt('กข '+a,0,-2,35,165,ink)
     if(!u){plate(0,198,251,a,'กข',()=>true);for(let s of [-1,1]){let X=s<0?-99:61;beam(X,264,X+s*180*f,300,1);txt(s<0?'หมวดอักษร':'ตัวเลข',X+s*180*f,326,29,182)}}
     if(u===1){for(let s of [-1,1]){let x=s*174;opacity(.38+.18*sin(t*4),()=>path('M'+[x,-111]+'L'+[s*372,300]+' L'+[-s*58,300]+'Z','#fff0b65c'));circle(x,-111,34,'#fff9b880');ray(x,-111,24+14*sin(t*4),ivory)}
     plate(0,206,267,a,'กข',(d,j)=>j===step%a.length)}
     if(u===2){let m=Math.floor(ease(t/3)*a.length);[...a].forEach((d,j)=>{let h=ease((t-.43*j)/1.05);pill(d,(j-(a.length-1)/2)*(41+65*h),48+119*h,68,74,j<m?mint:ivory)});txt(a.split('').join(' + ')+'  =  '+sum(a),0,277,49,720)}
     }
     if(k===3){let shared=[...new Set([...a].filter(x=>b.includes(x)))];[a,b].forEach((v,j)=>{let s=j?1:-1,x=s*(264+128*(1-ease((t-.26*j)/1.3)));txt(j?'B':'A',x,-224,46,90,j?mint:pink);plate(x,-61,272,v,j?'ขค':'กข',(d,h)=>u===1?shared.includes(d):u===0&&v.length-h-1===step%Math.max(a.length,b.length))
     if(u===2) {txt(v.split('').join(' + '),x,139,39,378);pill(sum(v),x,241,145,95,j?mint:pink)}
     if(!u){let r=step%Math.max(a.length,b.length);pill(v[v.length-1-r]||'–',x,162,119,87);txt('หลัก'+['หน่วย','สิบ','ร้อย','พัน'][r],x,262,37,230)}})
     if(u===1){txt('ตัวเลขที่มีร่วมกัน',0,119,34,600);if(!shared.length)txt('ไม่มี',0,222,48,278);shared.forEach((d,j)=>pill(d,(j-(shared.length-1)/2)*122,220+13*sin(t*3+j),96,86,mint))}
     if(u===2)txt(sum(a)===sum(b)?'=':sum(a)>sum(b)?'>':'<',0,241,61,95)}
     if(k===4){
     card(4,0,-78,0,473);txt('บัตรจำลอง',-35,-172,36,255,ink)
     let groups=['•','••••','•••••','••','•'];txt(groups.join('  '),-32,-67,34,292,ink);txt('ตัวอย่างเท่านั้น',-33,11,27,271,ink)
     let j=Math.floor(t*2.4)%13
     if(u===2){let x=300*cos(t*1.4);c.save();c.beginPath();c.rect(-190,-107,320,80);c.clip();pill('ปกปิดข้อมูล',x-32,-67,326,72,pink);c.restore();circle(0,228,73,dark,lilac,4);path('M-28 225V202 A28 28 0 0 1 28 202V225',null,ivory,9);pill('•',0,241,90,58)}
     else {let d=0;groups.forEach((v,r)=>{for(let h=0;h<v.length;h++,d++){let x=-410+d*60+r*25;let hot=u===0?r===step%5:d===j;let f=ease((t-.12*d)/.66);opacity(f,()=>pill(u===0?'•':d+1,x,227-17*hot,52,66,hot?mint:lilac,hot?'#296365':dark))}});txt(u===0?'1   –   4   –   5   –   2   –   1':'ตำแหน่งที่ '+(j+1)+' จาก 13',0,313,34,600)}
     }
     if(k===5){
     card(5,0,-60,0,529);let parts=a.split('/')
     if(u===0){let v=.26*sin(t*3)*Math.exp(-.38*t);at(0,60,v,()=>{for(let s of [-1,1])beam(118*s,0,118*s,125,1);pill(a,0,184,392,115)})}
     if(u===1){let f=ease(t/2.1);if(parts.length===2){txt('/',0,256,81,80);for(let j=0;j<2;j++)pill(parts[j],(j?1:-1)*(127+111*f),256,213,90,j?mint:pink)}else pill(a,0,259,391,99)}
     if(u===2){pill(a,0,135,237,69);let ds=a.replace('/','');txt(ds.split('').join(' + ')+'  =  '+sum(ds),0,277,46,943);[...ds].forEach((d,j)=>{let f=ease((t-.34*j)/1.4);opacity(sin(pi*f),()=>txt(d,(j-(ds.length-1)/2)*77*f,135+100*f,37,54,mint))})}}
     c.restore()
    }
    function beam(x,y,X,Y,f,color=ivory){path('M'+[x,y]+'L'+[X,Y],null,color,3)}
    function home(k,u,t){
     const f=ease(t/2.6),jade=LT?'#1f8a73':'#93ffe2',gold=LT?'#a8741a':'#ffde92'
     function hot(x,y,r=42,b=gold){const a=c.createRadialGradient(x,y,0,x,y,r*1.6);a.addColorStop(0,'#fff8d3bb');a.addColorStop(1,'#fdd9b400');circle(x,y,r*1.6,a);ray(x,y,10+5*sin(t*3),ivory)}
     function trail(d,b=jade,delay=0){c.save();c.lineCap='round';c.shadowBlur=10;c.shadowColor='#efbbff';let g=c.createLinearGradient(-340,0,340,0);g.addColorStop(0,'#ffdfdf00');g.addColorStop(.5,'#fff1daaa');g.addColorStop(1,'#edcbff00');path(d,null,g,2);c.setLineDash([.1,35,.1,55,.1,89]);c.lineDashOffset=-t*42;path(d,null,'#fff4dfeb',4);c.restore()}
     function wind(x,y,angle){at(x,y,angle,()=>{for(let j=0;j<3;j++){let d='';for(let m=0;m<64;m++)d+=(m?'L':'M')+(m*11-352)+' '+(j*24+28*sin(m*.12+t*2+j*.4));opacity(.88,()=>trail(d,mint))}})}
     function sun(x,y){at(x,y,t*.3,()=>{circle(0,0,34,'#fae7b8',gold);for(let j=0;j<14;j++)at(0,0,j*T/14,()=>beam(0,43,0,62,1,gold))})}
     function light(x,y,X,Y){let g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,'#fffbc8bf');g.addColorStop(1,'#ffedb400');path('M'+x+' '+y+' L'+(X-115)+' '+Y+' H'+(X+115)+'Z',g)}
     if(k===7){condo(u,t);return}if(k<=10)card(k,0,0,0,570)
     switch(n){
     case 18:trail('M-67 341 Q-100 245 2 181 L2 92');hot(2,89,64);break
     case 19:sun(-420+810*f,-265-48*sin(pi*f));for(let x of [-129,7,137])light(-420+810*f,-253,x,170);break
     case 20:wind(0,0,-.28);break
    
    
    
     case 24:for(let j=0;j<8;j++){let v=(t*.32+j/8)%1;opacity(sin(pi*v),()=>at(24+(j%2?17:-17),327-311*v,.12,()=>{circle(0,-10,11,ivory,dark,3);circle(0,9,7,ivory,dark,3)}))}break
     case 25:hot(71,36,56);trail('M55 305 L55 119 Q55 69 117 46',gold);break
     case 26:for(let j of [-1,1]){light(j*189,-99,j*189,178);ray(j*181,50+87*sin(t*2),26,ivory)}hot(26,172,49);break
     case 27:path('M12 -48 L'+(-306*f)+' 304 H'+(304*f)+'Z','#b6fff845',jade,3);hot(13,-38,36);break
     case 28:for(let j=0;j<3;j++){let r=(t*.5+j/3)%1;opacity(1-r,()=>path('M-117 '+(-35-165*r)+' Q12 '+(-94-165*r)+' 148 '+(-35-165*r),null,gold,6))}hot(9,-30,46);break
     case 29:trail('M-269 294 L-257 100 Q-250 -24 -159 -27');trail('M265 294 L257 123 Q251 -9 182 -7',gold);break
     case 30:{let pts=[[-266,35],[8,-115],[269,32],[3,236],[-266,35]];for(let j=0;j<4;j++){let [x,y]=pts[j],[X,Y]=pts[j+1],z=ease(t*1.5-j);beam(x,y,x+(X-x)*z,y+(Y-y)*z,1,jade);circle(x,y,9,ivory)}}break
     case 31:for(let j=0;j<3;j++)trail('M-185 '+(72+9*j)+' Q-126 86 -66 '+(154+j*7)+' T83 182','#a1e7ff');break
     case 32:for(let j=0;j<3;j++)opacity(.4+.3*sin(t+j),()=>path('M-241 '+(-132-20*j)+' L-92 '+(-241-26*j)+' L1 -171 L116 '+(-230-20*j)+' L255 -152',null,ivory,4));break
     case 33:card(6,0,-58,0,466);for(let s of [-1,1])card(11,s*(430-168*f),175,0,239,s);break
     case 34:card(11,-82,0,0,498);at(177,-41,0,()=>{for(let j=0;j<4;j++)opacity(.52+.42*sin(4*t-j),()=>path('M'+j*65+' -42l43 42 -43 42',null,jade,9))});break
     case 35:card(6,0,0,0,556);at(57,-51,sin(3*t)*.25,()=>card(13,0,108,0,219));break
     default:
     circle(0,0,119,'#d6bca0');card(12,0,0,0,512)
     if(!u){for(let j=0;j<4;j++){let r=-234+156*j;beam(r,-234,r,-234+468*ease(t-j*.35),1,gold);beam(-234,r,-234+468*ease(t-1-j*.35),r,1,jade)}}
     if(u===1){for(let j=0;j<4;j++){let h=j*pi/2;trail('M0 0L'+[301*sin(h),-301*cos(h)]);pill(['เหนือ','ตะวันออก','ใต้','ตะวันตก'][j],(j%2?381:324)*sin(h),-324*cos(h),143,58,stepColor(j))}}
     if(u===2){for(let j=0;j<3;j++){let r=(j/3+t*.31)%1;opacity(1-r,()=>circle(0,0,15+89*r,'#fff6c66a',ivory,3))}ray(0,0,49,ivory)}
     }
     function stepColor(j){return Math.floor(t*1.3)%4===j?gold:lilac}
    }
    function condo(mode,t){
     const phase=(a,b)=>ease((t-a)/b)-ease((t-(6.8-a-b))/b)
     let S,Tbl,O,curtain=0
     if(mode===0){S=[278-64*phase(1,1.65),291];Tbl=[275-62*phase(.62,1.7),394];O=[381-256*phase(.12,1.75),426-70*phase(1.9,1.1)]}
     if(mode===1){S=[244,287];Tbl=[242+71*phase(1.42,1.1),393];O=[342-174*phase(.28,1.9),418-36*phase(1.84,1.15)]}
     if(mode===2){S=[223,292];Tbl=[232-50*phase(1.42,1.2),395];O=[138+208*phase(.22,1.9),420-59*phase(1.91,1.2)];curtain=phase(.5,2.35)}
     Tbl[1]-=56*ease((119-Math.abs(O[0]-Tbl[0]))/48);
     at(-278*1.49,-258*1.49,0,()=>{
     function part(x,y,w,h,X,Y,W,H){c.drawImage(sheet,x*2,2048+y*2,w*2,h*2,X,Y,W,H)}
     c.save();c.beginPath();c.moveTo(14,27);c.lineTo(460,27);c.lineTo(490,165);c.lineTo(546,248);c.lineTo(546,489);c.lineTo(14,489);c.closePath();c.clip();part(14,27,532,462,14,27,532,462);c.restore()
     function glow(x,y,r,v){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'rgba(255,232,166,'+v+')');a.addColorStop(1,'rgba(255,224,182,0)');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)}
     if(mode===0)glow(397,318,92,.37*phase(1.25,1.4))
     if(mode===1)for(let x of [175,329])glow(x,89,75,.52*phase(.28,1.85))
     if(mode===2)opacity(.64*curtain,()=>{let a=c.createLinearGradient(407,180,175,368);a.addColorStop(0,'#fff1d4dc');a.addColorStop(1,'#ffebca00');for(let j=0;j<3;j++)path('M'+[393+j*24,102+j*41]+'l-282 241 33 28 260 -206Z',a)})
     function piece(pos,w,h,src){let [x,y]=pos;c.save();c.filter='blur(4px)';c.beginPath();c.ellipse(x,y-3,w*.48,w*.085,0,0,2*Math.PI);c.fillStyle='#42203e48';c.fill();c.restore();part(...src,x-w/2,y-h,w,h)}
     piece(S,185,115,[534,44,217,134])
     const ott=()=>piece(O,60,72,[604,384,88,105]),table=()=>piece(Tbl,87,109,[578,188,138,174])
     if(O[1]<Tbl[1]){ott();table()}else{table();ott()}
     },1.49,1.49)
    }
    return draw;
  }

  const states = new WeakMap(), nextStart = new Array(13).fill(0);
  let raf = 0, last = 0;
  const live = () => [...document.querySelectorAll('canvas.nh-stage')];
  const visible = (cv) => {
    if (!cv.isConnected || !cv.offsetParent) return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  function stateOf(cv) {
    let s = states.get(cv);
    if (s) return s;
    load();
    const k = Math.max(0, Math.min(12, +cv.dataset.deck || 0));
    s = { k, v: nextStart[k]++ % 3, t: reduce() ? 4.8 : 0, draw: make(cv.getContext('2d')), dirty: true };
    const next = () => { s.v = (s.v + 1) % 3; s.t = reduce() ? 4.8 : 0; s.dirty = true; kick(); };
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
    if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('canvas.nh-stage') || n.querySelector?.('canvas.nh-stage'))))) {
      live().forEach(stateOf); kick();
      requestAnimationFrame(() => window.ArtStage?.fit?.());
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  kick();
})();
