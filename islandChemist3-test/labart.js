/* ================= 屋內與實驗的畫面（2D）=================
   每張圖都用固定的座標畫，再依畫布實際大小縮放。文字另外有按鈕和說明，圖只是輔助。 */
const still2D=matchMedia('(prefers-reduced-motion: reduce)');
function artCtx(id,w,h){const cv=$(id);if(!cv)return null;const r=cv._w===innerWidth&&cv._r||cv.clientWidth;if(!r)return null;if(cv._w!==innerWidth||!cv._r){cv._w=innerWidth;cv._r=r;const k=Math.min(2.5,(window.devicePixelRatio||1)*r/w);cv._k=k;cv.width=Math.round(w*k);cv.height=Math.round(h*k);}
 const c=cv.getContext('2d');c.setTransform(cv._k,0,0,cv._k,0,0);c.globalAlpha=1;c.lineCap=c.lineJoin='round';return c;}
const INK='#4a3520',GLASS='#5b8796',AFONT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
/* 和背包的小圖一致：貝殼用貝殼的圖，石灰石用石塊的圖 */
const drawIt=(c,id,...q)=>C.drawItem(c,id==='shell'?'caco3':id==='caco3'?'limeic':id,...q);
const itemC=id=>(C.ITEMS[id]||{}).c||'#999';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function poly2(c,p,f,s,w){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w||1.5;c.stroke();}}
function line2(c,p,s,w){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=s;c.lineWidth=w;c.stroke();}
function tag(c,t,x,y,o={}){c.font=(o.b?'700 ':'600 ')+(o.s||12)+'px '+AFONT;c.textAlign=o.a||'center';c.textBaseline='middle';const w=c.measureText(t).width+10,h=(o.s||12)+6,lx=o.a==='left'?x-5:x-w/2;if(o.bg!==null){rr(c,lx,y-h/2,w,h,5);c.fillStyle=o.bg||'rgba(255,250,236,.88)';c.fill();}c.fillStyle=o.c||INK;c.fillText(t,x,y+.5);c.textBaseline='alphabetic';}
function shade(c,x,y,rx,ry){c.fillStyle='rgba(50,30,10,.2)';c.beginPath();c.ellipse(x,y,rx,ry||rx*.22,0,0,7);c.fill();}

/* 牆與地板：看得出是哪一種屋子 */
const ROOM={hut:['#dcc794','#a98d5c'],cabin:['#c99f6b','#96683e'],brickhouse:['#dcae92','#b28465']};
function room(c,type,W,H,fy){const q=ROOM[type]||['#e9dcc0','#a9835a'];c.fillStyle=q[0];c.fillRect(0,0,W,fy);c.lineWidth=1;
 if(type==='hut'){for(let x=3;x<W;x+=9){c.strokeStyle=x%2?'rgba(110,80,30,.22)':'rgba(255,245,200,.28)';c.beginPath();c.moveTo(x,0);c.lineTo(x+(x*7%5)-2,fy);c.stroke();}line2(c,[[0,24],[W,20]],'#8a6a3a',5);line2(c,[[0,fy-20],[W,fy-22]],'#8a6a3a',4);}
 else if(type==='cabin'){for(let y=0,i=0;y<fy;y+=17,i++){c.fillStyle=i%2?'rgba(90,50,15,.07)':'rgba(255,230,180,.1)';c.fillRect(0,y,W,17);line2(c,[[0,y],[W,y]],'rgba(80,45,15,.32)',1.3);for(let k=0;k<3;k++){const x=(i*97+k*151)%W;c.strokeStyle='rgba(80,45,15,.25)';c.beginPath();c.ellipse(x,y+9,5,2.4,0,0,7);c.stroke();}}}
 else if(type==='brickhouse'){for(let y=0,i=0;y<fy;y+=11,i++)for(let x=i%2?-13:0;x<W;x+=26){const t=(x*13+y*7)%5;c.fillStyle=['#d9a080','#d3977a','#dfaa8c','#d69d80','#cf9174'][Math.abs(t)];c.fillRect(x+.8,y+.8,24.4,9.4);}}
 const g=c.createLinearGradient(0,fy,0,H);g.addColorStop(0,q[1]);g.addColorStop(1,'rgba(70,42,20,.85)');c.fillStyle=q[1];c.fillRect(0,fy,W,H-fy);c.globalAlpha=.35;c.fillStyle=g;c.fillRect(0,fy,W,H-fy);c.globalAlpha=1;
 if(type==='brickhouse')for(let x=-20;x<W;x+=34)line2(c,[[x+10,fy],[x-8,H]],'rgba(70,35,15,.22)',1.2);else if(type==='cabin')for(let y=fy+9;y<H;y+=11)line2(c,[[0,y],[W,y]],'rgba(60,30,10,.22)',1.2);
 c.fillStyle='rgba(60,35,12,.32)';c.fillRect(0,fy-1,W,3);}
/* 窗：外面是白天還是晚上，和島上一樣 */
function windowArt(c,x,y,w,h,fy){const n=(typeof ENV!=='undefined'&&ENV.n)||0,mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*n)).join()})`;c.fillStyle=mix([176,224,242],[26,38,74]);c.fillRect(x,y,w,h);c.fillStyle=mix([84,160,190],[20,44,76]);c.fillRect(x,y+h*.62,w,h*.16);c.fillStyle=mix([150,196,110],[30,52,44]);c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.78);c.quadraticCurveTo(x+w*.5,y+h*.64,x+w,y+h*.82);c.lineTo(x+w,y+h);c.fill();
 if(n>.5){c.fillStyle='rgba(255,255,235,'+(n-.3)+')';[[.2,.2],[.44,.34],[.7,.14],[.86,.4]].forEach(p=>c.fillRect(x+w*p[0],y+h*p[1],1.6,1.6));}
 c.strokeStyle='#6f4a28';c.lineWidth=4;c.strokeRect(x,y,w,h);line2(c,[[x+w/2,y],[x+w/2,y+h]],'#6f4a28',2.6);line2(c,[[x,y+h/2],[x+w,y+h/2]],'#6f4a28',2.6);c.fillStyle='#835a33';c.fillRect(x-5,y+h+1,w+10,5);
 if(n<.6){c.fillStyle=`rgba(255,244,196,${.2*(1-n)})`;poly2(c,[[x,y+h+6],[x+w,y+h+6],[x+w+34,fy+38],[x+4,fy+38]],c.fillStyle);}}
function table2(c,x,y,w,h,col){const q=col||'#a8733f';shade(c,x+w/2,y+h+2,w*.52,4);c.fillStyle='#7c5230';c.fillRect(x+5,y+6,6,h-5);c.fillRect(x+w-11,y+6,6,h-5);c.fillStyle='#66411f';c.fillRect(x+5,y+6,2,h-5);c.fillRect(x+w-11,y+6,2,h-5);rr(c,x,y,w,8,2);c.fillStyle=q;c.fill();c.fillStyle='rgba(255,225,170,.35)';c.fillRect(x+2,y+1,w-4,2);c.strokeStyle='rgba(70,40,15,.55)';c.lineWidth=1;rr(c,x,y,w,8,2);c.stroke();}

/* 桌上的東西：固體照背包的圖，液體裝燒杯，氣體裝瓶子 */
function beaker(c,x,y,w,h,col,lv){const a=x-w/2,b=x+w/2,t=y-h;if(col&&lv>0){c.fillStyle=col;c.globalAlpha=.85;const ly=y-h*lv;c.beginPath();c.moveTo(a+1,ly);c.lineTo(b-1,ly);c.lineTo(b-1,y-3);c.quadraticCurveTo(b-1,y-1,b-4,y-1);c.lineTo(a+4,y-1);c.quadraticCurveTo(a+1,y-1,a+1,y-3);c.closePath();c.fill();c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.4)';c.fillRect(a+1,ly,w-2,1.6);}
 c.fillStyle='rgba(215,238,244,.22)';c.fillRect(a,t,w,h);c.strokeStyle=GLASS;c.lineWidth=1.8;c.beginPath();c.moveTo(a-3,t-2);c.lineTo(a,t+2);c.lineTo(a,y-4);c.quadraticCurveTo(a,y,a+4,y);c.lineTo(b-4,y);c.quadraticCurveTo(b,y,b,y-4);c.lineTo(b,t);c.stroke();line2(c,[[a+4,t+6],[a+4,y-7]],'rgba(255,255,255,.85)',1.8);}
function onTable(c,id,x,y,s){if(C.LIQ.has(id)){shade(c,x,y,s*.8);beaker(c,x,y,s*1.5,s*1.8,itemC(id),.66);}else if(C.GAS.has(id)){shade(c,x,y,s*.7);rr(c,x-s*.55,y-s*1.5,s*1.1,s*1.5,4);c.fillStyle=itemC(id);c.globalAlpha=.5;c.fill();c.globalAlpha=1;c.strokeStyle=GLASS;c.lineWidth=1.8;c.stroke();c.fillStyle='#8a6a4a';c.fillRect(x-s*.38,y-s*1.5-5,s*.76,6);}
 else{shade(c,x,y,s*.9);drawIt(c,id,x,y-s*.82,s*.86);}}

/* ---------------- 屋子裡面 ---------------- */
const HW=420,HH=186,HFY=132;let homeHot=null;
function homeSpots(o){const L=labOf(o),lab=o.type!=='hut',cell=ST[o.type].dry&&(L.cell||S.abil.distill&&got('smelt_zn')),q=[['store',12,42,76,106,'倉庫']];
 if(lab)q.push(['table',168,70,92,78,'實驗桌'],[L.still?'still':'mkstill',272,46,70,102,L.still?'蒸餾器':'還沒裝蒸餾器']);if(cell)q.push([L.cell?'cell':'mkcell',350,58,64,90,L.cell?'電解槽':'還沒有電池']);return q;}
function miniStill(c,x,y){line2(c,[[x-15,y],[x-12,y-13]],'#666b72',2);line2(c,[[x+3,y],[x,y-13]],'#666b72',2);line2(c,[[x-17,y-13],[x+5,y-13]],'#8b9097',2.5);c.fillStyle='#8a4a2a';rr(c,x-12,y-6,12,6,2);c.fill();c.fillStyle='rgba(215,238,244,.45)';c.beginPath();c.arc(x-6,y-24,10.5,0,7);c.fill();c.save();c.clip();c.fillStyle='#5aa4d6';c.globalAlpha=.75;c.fillRect(x-18,y-22,26,12);c.restore();c.globalAlpha=1;c.strokeStyle=GLASS;c.lineWidth=1.6;c.beginPath();c.arc(x-6,y-24,10.5,0,7);c.stroke();line2(c,[[x-8.5,y-34],[x-8.5,y-48]],GLASS,1.6);line2(c,[[x-3.5,y-34],[x-3.5,y-48]],GLASS,1.6);c.fillStyle='#8a6a4a';c.fillRect(x-10,y-51,8,4);line2(c,[[x-3.5,y-44],[x+27,y-20]],GLASS,2);line2(c,[[x+5,y-38],[x+22,y-24]],'#8fc4de',7);line2(c,[[x+3,y-39.5],[x+25,y-22]],'#eaf7fb',1.6);poly2(c,[[x+25,y-18],[x+30,y-18],[x+31,y-12],[x+37,y],[x+18,y],[x+24,y-12]],'rgba(190,226,240,.6)',GLASS,1.6);}
function miniCell(c,x,y,L){const n=Math.min(8,L.n||0);if(L.wire){c.fillStyle='#8b6a46';c.fillRect(x-28,y-22,18,22);c.fillStyle='#c8743a';for(let i=0;i<4;i++)c.fillRect(x-27,y-20+i*5,16,2.6);}else for(let i=0;i<n;i++){c.fillStyle='#98a2ac';c.beginPath();c.ellipse(x-19,y-2-i*4.4,9,2.6,0,0,7);c.fill();c.fillStyle='#c8743a';c.beginPath();c.ellipse(x-19,y-4.2-i*4.4,9,2.6,0,0,7);c.fill();}
 const ty=L.wire?y-22:y-5-n*4.4;c.strokeStyle='#c8743a';c.lineWidth=1.6;c.beginPath();c.moveTo(x-19,ty);c.bezierCurveTo(x-16,ty-16,x+4,y-46,x+5,y-26);c.moveTo(x-11,y-2);c.bezierCurveTo(x-4,y-2,x+14,y-52,x+16,y-26);c.stroke();beaker(c,x+10.5,y,24,24,'#9fd3ea',.7);c.fillStyle='#3b3b3b';c.fillRect(x+3.6,y-27,2.8,22);c.fillRect(x+14.6,y-27,2.8,22);}
function homeArt(){const o=homeSt,c=o&&artCtx('ha',HW,HH);if(!c)return;const L=labOf(o),t=still2D.matches?0:performance.now(),n=(typeof ENV!=='undefined'&&ENV.n)||0,sp=homeSpots(o);c.clearRect(0,0,HW,HH);room(c,o.type,HW,HH,HFY);windowArt(c,104,26,50,44,HFY);
 /* 倉庫架：公共箱裡有什麼就擺什麼 */
 shade(c,50,149,42,4);c.fillStyle='#7a5230';c.fillRect(12,42,76,106);c.fillStyle='#523519';c.fillRect(17,47,66,97);[76,110].forEach(y=>{c.fillStyle='#8f6238';c.fillRect(14,y,72,4);});c.fillStyle='#8f6238';c.fillRect(12,40,76,5);
 const box=boxGet('h'+o.id);Object.keys(box).filter(k=>box[k]>0&&C.ITEMS[k]).slice(0,9).forEach((k,i)=>{const x=29+(i%3)*21,y=75+Math.floor(i/3)*34;if(C.LIQ.has(k))beaker(c,x,y,13,16,itemC(k),.66);else if(C.GAS.has(k))onTable(c,k,x,y,10);else drawIt(c,k,x,y-8.5,8);});
 if(o.type==='hut'){shade(c,310,150,70,5);rr(c,244,126,132,22,9);c.fillStyle='#d8bb6a';c.fill();for(let i=0;i<30;i++)line2(c,[[248+i*4.2,146-(i*7)%16],[256+i*4.2,138-(i*5)%12]],i%2?'#b99443':'#efd890',1.3);rr(c,300,122,70,20,7);c.fillStyle='#8a9a6a';c.fill();}
 else{table2(c,168,112,92,36);onTable(c,'ceramic',186,112,10);beaker(c,210,112,15,19,'#9a4fb0',.55);beaker(c,232,112,13,15,'#8fd0f2',.5);c.fillStyle='#8b8f98';c.beginPath();c.ellipse(250,111,7,3,0,0,7);c.fill();
  table2(c,272,112,70,36,'#9c6a3a');if(L.still)miniStill(c,298,112);else{c.setLineDash([4,4]);c.strokeStyle='rgba(74,53,32,.6)';c.lineWidth=1.5;c.beginPath();c.arc(296,90,10,0,7);c.moveTo(296,80);c.lineTo(296,64);c.lineTo(322,88);c.stroke();c.setLineDash([]);}
  if(sp.some(q=>/cell/.test(q[0]))){table2(c,350,112,64,36,'#9c6a3a');if(L.cell)miniCell(c,386,112,L);else{c.setLineDash([4,4]);c.strokeStyle='rgba(74,53,32,.6)';c.lineWidth=1.5;rr(c,360,82,18,28,3);c.stroke();rr(c,386,90,20,20,3);c.stroke();c.setLineDash([]);}}
  else{shade(c,382,150,34,4);rr(c,352,128,62,18,4);c.fillStyle='#7c5230';c.fill();rr(c,354,118,58,14,5);c.fillStyle='#efe6d2';c.fill();rr(c,374,117,40,16,5);c.fillStyle='#b85c35';c.fill();}}
 /* 晚上點一盞油燈 */
 if(n>.3){c.fillStyle=`rgba(18,18,48,${.34*n})`;c.fillRect(0,0,HW,HH);const fl=1+Math.sin(t/170)*.05,g=c.createRadialGradient(160,60,4,160,70,150*fl);g.addColorStop(0,`rgba(255,196,96,${.5*n})`);g.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g;c.fillRect(0,0,HW,HH);}
 for(const q of sp){const hot=homeHot===q[0];if(hot){rr(c,q[1]-3,q[2]-4,q[3]+6,q[4]+8,7);c.strokeStyle='#ffcf3a';c.lineWidth=3;c.stroke();}tag(c,q[5],q[1]+q[3]/2,166,{s:/^還沒/.test(q[5])?10.5:12.5,bg:hot?'#ffe79a':undefined,c:/^還沒/.test(q[5])?'#7a6a50':INK});}}
function homePick(e){const cv=e.target.closest&&e.target.closest('#ha');if(!cv||!homeSt)return null;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*HW,y=(e.clientY-r.top)/r.height*HH;const q=homeSpots(homeSt).find(q=>x>=q[1]-4&&x<=q[1]+q[3]+4&&y>=q[2]-6&&y<=178);return q?q[0]:null;}
document.addEventListener('pointermove',e=>{if(!modalOpen||!$('ha'))return;homeHot=homePick(e);$('ha').style.cursor=homeHot?'pointer':'';});
document.addEventListener('click',e=>{const k=homePick(e);if(!k)return;/* 還沒裝的器材：只指出按鈕，不直接扣材料 */
 if(/^mk/.test(k)){const b=document.querySelector('#modal [data-home='+k+']');if(b){b.scrollIntoView({block:'nearest'});b.classList.remove('ping');void b.offsetWidth;b.classList.add('ping');}return;}homeDo(k);});

/* ---------------- 蒸餾器 ---------------- */
const SW=400,SH=226,BOIL={wine:78,grapewine:78,ethanol:78,oil:300,h2so4:337,citroil:210},STAYIN={distill_acidlake:['h2so4']};
/* 蒸出來的東西程式仍記在 charge 裡，但畫面上它已經在接收瓶，燒瓶裡要扣掉 */
const inFlask=f=>{const o={...f.charge};for(const id in f.did||{}){const r=C.RMAP[id];if(!r||r.at!=='still'||r.open||r.kind==='obs')continue;for(const k in r.out)if((C.LIQ.has(k)||k==='camphor')&&!(STAYIN[id]||[]).includes(k))o[k]=Math.max(0,(o[k]||0)-r.out[k]*f.did[id]);}return o;};
const boilOf=f=>{const q=inFlask(f),L=Object.keys(q).filter(k=>q[k]>=.5&&C.LIQ.has(k));return L.length?Math.min(...L.map(k=>BOIL[k]||100)):null;};
/* 瓶口的蒸氣溫度：液體沸騰時停在沸點，和底下爐火的溫度不一樣 */
function vapor(f){const b=boilOf(f);if(b===null||f.T<b)return null;return C.eligible(f).some(r=>r.kind==='chem'&&f.T>=r.T)?null:b;}
function received(f){const o={};for(const id in f.did||{}){const r=C.RMAP[id];if(!r||r.at!=='still'||r.open||r.kind==='obs')continue;const stay=STAYIN[id]||[];for(const k in r.out)if((C.LIQ.has(k)||k==='camphor')&&!stay.includes(k))o[k]=(o[k]||0)+r.out[k]*f.did[id];if(id==='citro_dist')o.water=(o.water||0)+f.did[id];}return o;}
function flames(c,x,y,w,h,t,n){for(let i=0;i<n;i++){const fx=x-w/2+(i+.5)*w/n,fh=h*(.66+.34*Math.sin(t/(95+i*11)+i*2.1)),g=c.createLinearGradient(0,y,0,y-fh);g.addColorStop(0,'#ffe07a');g.addColorStop(.45,'#ff9a2e');g.addColorStop(1,'rgba(226,70,20,0)');c.fillStyle=g;c.beginPath();c.moveTo(fx-w/n*.8,y);c.quadraticCurveTo(fx-w/n*.35,y-fh*.5,fx+Math.sin(t/130+i)*3,y-fh);c.quadraticCurveTo(fx+w/n*.35,y-fh*.5,fx+w/n*.8,y);c.fill();}}
function puff(c,x,y,r,a){c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function stillArt(){const c=FS&&FS.f.type==='still'&&artCtx('sa',SW,SH);if(!c)return;const f=FS.f,t=still2D.matches?900:performance.now(),T=f.T,ty=196,cx=112,cy=128,R=35,cond=f.cond!==false;
 c.clearRect(0,0,SW,SH);room(c,FS.o.type,SW,SH,ty-14);c.fillStyle='rgba(255,250,236,.5)';c.fillRect(0,0,SW,ty-14);c.fillStyle='#9c6a3a';c.fillRect(0,ty,SW,SH-ty);c.fillStyle='#b98250';c.fillRect(0,ty-4,SW,7);
 if(f.lit){const g=c.createRadialGradient(cx,ty-20,5,cx,ty-20,110);g.addColorStop(0,'rgba(255,166,60,.42)');g.addColorStop(1,'rgba(255,150,50,0)');c.fillStyle=g;c.fillRect(0,0,SW,ty);}
 /* 火盆、燃料、三腳架、陶土網 */
 shade(c,cx,ty,44,4);poly2(c,[[cx-30,ty-13],[cx+30,ty-13],[cx+23,ty],[cx-23,ty]],'#a85a36','#7a3c20',1.5);let i=0;for(const k of C.FUELS)for(let j=0;j<Math.min(4,Math.ceil(f.fuel[k]-.05))&&i<7;j++,i++){if(k==='wood'||k==='plank'){c.save();c.translate(cx-18+i*6,ty-15-(i%2)*3);c.rotate((i%3-1)*.25);c.fillStyle=i%2?'#7a4f28':'#8f6030';c.fillRect(-11,-2.5,22,5);c.restore();}else drawIt(c,k,cx-20+i*6.6,ty-15-(i%2)*3,5.5);}
 if(f.lit)flames(c,cx,ty-12,46,22+Math.min(8,(f.power||0)*3),t,6);
 line2(c,[[cx-44,ty],[cx-35,cy+R+2]],'#5d6168',4);line2(c,[[cx+44,ty],[cx+35,cy+R+2]],'#5d6168',4);rr(c,cx-43,cy+R,86,4.5,2);c.fillStyle='#8b9097';c.fill();rr(c,cx-22,cy+R-1,44,4,2);c.fillStyle='#efe6d6';c.fill();
 /* 燒瓶裡 */
 const q=inFlask(f),ch=Object.keys(q).filter(k=>q[k]>.02),liq=ch.filter(k=>C.LIQ.has(k)),sol=ch.filter(k=>!C.LIQ.has(k)&&!C.GAS.has(k)),act=C.eligible(f).filter(r=>f.T>=r.T&&(f.prog[r.id]||0)>0),prog=act.length?Math.max(...act.map(r=>f.prog[r.id]||0)):0,rec=received(f),nL=liq.reduce((a,k)=>a+q[k],0);
 const left={};for(const k in f.out)if(!(cond&&rec[k])&&!C.GAS.has(k))left[k]=f.out[k];const leftL=Object.keys(left).filter(k=>C.LIQ.has(k)&&left[k]>=.5),vol=Math.max(0,nL-(act.length?prog:0))+leftL.reduce((a,k)=>a+left[k],0),bp=boilOf(f),boil=bp!==null&&T>=bp-1&&f.lit;
 c.fillStyle='rgba(222,242,247,.5)';c.beginPath();c.arc(cx,cy,R,0,7);c.fill();c.fillRect(cx-8,48,16,cy-R-44);
 let sy=cy+R;if(vol>.02){const lv=Math.min(1.18,.34+.17*Math.min(5,vol))*R;sy=cy+R-lv;const wob=boil?1.6:0;c.save();c.beginPath();c.arc(cx,cy,R-2,0,7);c.clip();c.fillStyle=itemC(liq[0]||leftL[0]);c.globalAlpha=.82;c.beginPath();c.moveTo(cx-R,cy+R);for(let x=-R;x<=R;x+=5)c.lineTo(cx+x,sy+Math.sin(x/5+t/70)*wob);c.lineTo(cx+R,cy+R);c.fill();c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.35)';c.fillRect(cx-R,sy,R*2,1.5);
  if(f.lit&&T>45){const m=boil?16:5;for(let k=0;k<m;k++){const p=((t/(boil?620:1700)+k*.37)%1),x=cx+Math.sin(k*2.4)*R*.72+Math.sin(t/120+k)*1.5,y=cy+R-3-p*(cy+R-3-sy);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1;c.beginPath();c.arc(x,y,(boil?1.5+p*2.6:1.2),0,7);c.stroke();}}c.restore();}
 const solid=[...sol.map(k=>[k,q[k]]),...Object.keys(left).filter(k=>!C.LIQ.has(k)).map(k=>[k,left[k]])];let si=0;c.save();c.beginPath();c.arc(cx,cy,R-2,0,7);c.clip();for(const [k,m] of solid)for(let j=0;j<Math.min(3,Math.ceil(m))&&si<6;j++,si++){const x=cx-15+(si%3)*15,y=cy+R-9-Math.floor(si/3)*11;drawIt(c,k,x,y,7.5);if(T>480&&vol<.1){c.fillStyle=`rgba(255,80,20,${Math.min(.4,(T-480)/400)})`;c.beginPath();c.arc(x,y,7.5,0,7);c.fill();}}c.restore();
 c.strokeStyle=GLASS;c.lineWidth=2.4;c.beginPath();c.arc(cx,cy,R,-Math.PI/2+.24,Math.PI*1.5-.24);c.stroke();line2(c,[[cx-8,cy-R+1],[cx-8,46]],GLASS,2.4);line2(c,cond?[[cx+8,cy-R+1],[cx+8,68]]:[[cx+8,cy-R+1],[cx+8,46]],GLASS,2.4);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R-6,Math.PI*1.05,Math.PI*1.35);c.stroke();
 const vap=boil||act.some(r=>r.kind!=='obs'&&!r.open);
 if(vap)for(let k=0;k<4;k++){const p=(t/900+k/4)%1;puff(c,cx+Math.sin(k*3+t/300)*4,sy-4-p*(sy-62),3+p*2,.55*(1-p*.5));}
 if(cond){/* 支管 → 冷凝管（冷水從下面進、上面出）→ 接收瓶 */
  const ax=cx+8,ay=60,bx=298,by=134,ang=Math.atan2(by-ay,bx-ax),len=Math.hypot(bx-ax,by-ay),on=q=>[ax+Math.cos(ang)*len*q,ay+Math.sin(ang)*len*q];
  c.fillStyle='#8a6a4a';rr(c,cx-11,40,22,11,2);c.fill();
  c.save();c.translate(ax,ay);c.rotate(ang);line2(c,[[0,0],[len,0]],GLASS,9.5);line2(c,[[0,0],[len,0]],'#f1f9fb',6);const j0=len*.27,j1=len*.84;rr(c,j0,-14,j1-j0,28,7);const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,'rgba(120,190,226,.6)');g.addColorStop(.5,'rgba(196,230,244,.5)');g.addColorStop(1,'rgba(104,176,216,.68)');c.fillStyle=g;c.fill();c.strokeStyle=GLASS;c.lineWidth=2;c.stroke();
  for(let k=0;k<7;k++){const p=(t/2600+k/7)%1;puff(c,j1-6-p*(j1-j0-12),(k%2?9.5:-9.5),1.3,.9);}
  line2(c,[[j0-4,-3.2],[j1+4,-3.2]],GLASS,1.2);line2(c,[[j0-4,3.2],[j1+4,3.2]],GLASS,1.2);c.restore();
  const pi=on(.77),po=on(.34),nx=-Math.sin(ang),ny=Math.cos(ang);line2(c,[[pi[0]+nx*14,pi[1]+ny*14],[pi[0]+nx*25,pi[1]+ny*25]],'#4a93bd',6);line2(c,[[po[0]-nx*14,po[1]-ny*14],[po[0]-nx*25,po[1]-ny*25]],'#4a93bd',6);tag(c,'冷水進',pi[0]-32,pi[1]+34,{s:11.5,c:'#2c6688'});tag(c,'水出',po[0]+32,po[1]-26,{s:11.5,c:'#2c6688'});tag(c,'冷凝管',on(.62)[0]+30,on(.62)[1]-30,{s:12});
  if(vap){for(let k=0;k<4;k++){const p=((t/1100+k/4)%1)*.5,q=on(p);puff(c,q[0],q[1],2.8*(1-p),.95*(1-p*1.8));}for(let k=0;k<4;k++){const p=.48+((t/1500+k/4)%1)*.52,q=on(p);c.fillStyle='#4b9fce';c.beginPath();c.ellipse(q[0]+nx*1.6,q[1]+ny*1.6,2.6,1.7,ang,0,7);c.fill();}}
  const x0=306,y0=ty-1;line2(c,[[bx,by],[x0,by+7],[x0,by+13]],GLASS,6);line2(c,[[bx,by],[x0,by+7],[x0,by+12]],'#f1f9fb',3);
  shade(c,x0,y0,27,4);const vL=Object.keys(rec).filter(k=>C.LIQ.has(k)),sum=vL.reduce((a,k)=>a+rec[k],0)+(vap&&act.length?prog*.8:0),hgt=Math.min(25,sum*5),wd=h=>23-Math.max(0,h)*.46;
  if(hgt>.5){const lay=vL.slice().sort((a,b)=>(a==='citroil')-(b==='citroil')),tot=Math.max(.01,vL.reduce((a,k)=>a+rec[k],0));let h0=0;(lay.length?lay:[(act[0]&&Object.keys(act[0].out).find(k=>C.LIQ.has(k)))||'water']).forEach(k=>{const h1=h0+hgt*(lay.length?rec[k]/tot:1);poly2(c,[[x0-wd(h0),y0-h0],[x0+wd(h0),y0-h0],[x0+wd(h1),y0-h1],[x0-wd(h1),y0-h1]],itemC(k));h0=h1;});}
  if(rec.camphor)for(let k=0;k<Math.min(5,Math.ceil(rec.camphor));k++)drawIt(c,'camphor',x0-12+k*6,y0-6-(k%2)*4,5);
  poly2(c,[[x0-7,ty-44],[x0+7,ty-44],[x0+8,ty-32],[x0+24,y0],[x0-24,y0],[x0-8,ty-32]],'rgba(222,242,247,.35)',GLASS,2.2);tag(c,'接收瓶',x0+52,y0-12,{s:12});
  if(vap){const p=(t/620)%1;c.fillStyle='#4b9fce';c.beginPath();c.ellipse(x0,by+15+p*p*(y0-hgt-by-16),2.2,3,0,0,7);c.fill();}}
 else{line2(c,[[cx-11,46],[cx+11,46]],GLASS,3);if(vap)for(let k=0;k<9;k++){const p=(t/2200+k/9)%1;puff(c,cx+Math.sin(k*2.1+p*5)*(5+p*26)+p*18,44-p*52,5+p*12,.75*(1-p));}}
 if(act.some(r=>/^burn_s/.test(r.id)))flames(c,cx,cy+R-8,26,20,t,3);
 /* 爐火和瓶口是兩個溫度 */
 const vt=vapor(f);rr(c,5,ty-22,74,18,5);c.fillStyle='rgba(255,246,226,.92)';c.fill();c.font='700 12px '+AFONT;c.textAlign='center';c.fillStyle='#b0461a';c.fillText('爐火 '+Math.round(T/5)*5+' °C',42,ty-9);if(vt!==null)tag(c,'蒸氣 '+vt+' °C',cx-50,62,{s:12,b:1,c:'#1f6a8c'});}

/* ---------------- 實驗桌 ---------------- */
const MW=420,MH=158;let mixFx=null;   /* {id,t0,ms,ids}：正在演的動作 */
function hammer2(c,x,y,a,iron){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#8f6030';rr(c,-3.5,-78,7,84,3);c.fill();c.fillStyle='rgba(255,220,160,.35)';c.fillRect(-2,-74,2,76);if(iron){rr(c,-21,-92,42,20,3);c.fillStyle='#707a85';c.fill();c.fillStyle='#98a3ae';c.fillRect(-19,-90,38,5);}else{poly2(c,[[-23,-76],[-25,-88],[-12,-97],[12,-97],[24,-89],[22,-76],[10,-70],[-12,-70]],'#8b8f98','#5d616a',1.6);poly2(c,[[-20,-86],[-10,-94],[8,-94],[2,-86]],'#a8acb4');line2(c,[[-7,-72],[6,-94]],'#c8b27c',3);line2(c,[[7,-72],[-6,-94]],'#c8b27c',3);}c.restore();}
function quartz2(c,x,y,s,k){/* k：已經敲了幾下，裂痕越來越多 */
 const w=q=>[x+q[0]*s,y+q[1]*s],P=(p,f)=>poly2(c,p.map(w),f,'#87a2b2',1.4);P([[-26,0],[-30,-20],[-20,-34],[-9,-22],[-7,0]],'#dfecf2');P([[-12,0],[-14,-38],[-2,-56],[11,-40],[12,0]],'#f2f9fb');P([[9,0],[12,-24],[22,-32],[31,-18],[28,0]],'#d3e5ed');P([[-2,-56],[11,-40],[12,0],[2,0],[2,-38]],'#dbeaf1');
 if(k>0)line2(c,[[-4,-52],[2,-36],[-5,-22],[3,-8]].map(w),'#5f7c8c',1.8);if(k>1){line2(c,[[2,-36],[11,-28]].map(w),'#5f7c8c',1.6);line2(c,[[-5,-22],[-20,-14],[-26,-4]].map(w),'#5f7c8c',1.6);line2(c,[[3,-8],[20,-16]].map(w),'#5f7c8c',1.6);}}
function sand2(c,x,y,k){c.fillStyle='#e6d3a0';c.beginPath();c.moveTo(x-44*k,y);c.quadraticCurveTo(x-16*k,y-5*k,x,y-25*k);c.quadraticCurveTo(x+16*k,y-5*k,x+44*k,y);c.fill();for(let i=0;i<46;i++){const u=((i*37)%88-44)*k,h=(1-Math.abs(u)/(44*k))**1.6*23*k;c.fillStyle=i%3?'#fff8e0':'#c9b07a';c.fillRect(x+u,y-h*((i*13%10)/10)-1,1.8,1.8);}}
function crushArt(c,el,X){const ty=124,x=210,hits=X.fast?[.3]:[.38,.9,1.42],n=hits.filter(h=>el>=h).length,done=n===hits.length;shade(c,x,ty+4,62,6);poly2(c,[[x-62,ty+4],[x-54,ty-10],[x+54,ty-10],[x+62,ty+4]],'#8d8f93','#64666b',1.6);poly2(c,[[x-54,ty-10],[x+54,ty-10],[x+50,ty-13],[x-50,ty-13]],'#a9abb0');
 const last=n?el-hits[n-1]:9,hop=last<.12?(.12-last)*22:0,by=ty-13;if(!done)quartz2(c,x,by-hop,1,n+(X.fast&&el>.15?1:0));else{const k=Math.min(1,last/.28);sand2(c,x,by,k);if(last<.8)for(let i=0;i<26;i++){const a=i*2.4,v=46+(i*29)%70,px=x+Math.cos(a)*v*last*1.5,py=by-12-Math.abs(Math.sin(a))*v*last*2.1+230*last*last;if(py<by+3){c.fillStyle=i%3?'#f3f9fb':'#dcc88f';c.fillRect(px,py,3.4-(i%3)*.8,3.4-(i%3)*.8);}}}
 if(last<.16&&n){c.strokeStyle=`rgba(255,214,90,${1-last/.16})`;c.lineWidth=2.5;for(let i=0;i<7;i++){const a=-Math.PI*(i+.5)/7;c.beginPath();c.moveTo(x+Math.cos(a)*26,by-40+Math.sin(a)*12);c.lineTo(x+Math.cos(a)*44,by-40+Math.sin(a)*27);c.stroke();}}
 /* 槌子：舉起、落下、彈回 */
 const nx=hits.find(h=>el<h),rest=.62,hitA=-1.12;let a=rest;if(nx!==undefined){const pre=nx-el;a=pre<.1?hitA+(rest-hitA)*(pre/.1)**.8:Math.min(rest,last<.25?hitA+(rest-hitA)*(last/.25):rest);}else a=Math.min(rest,hitA+(rest-hitA)*Math.min(1,last/.35));if(done&&last>.5)c.globalAlpha=Math.max(0,1-(last-.5)/.3);hammer2(c,x+88,by+4-(done?18-18*Math.min(1,last*4):30-n*6),a,S.abil.iron_tools);c.globalAlpha=1;return done;}
function mixArt(){const c=$('mp')&&artCtx('ma',MW,MH);if(!c)return;const ty=124;c.clearRect(0,0,MW,MH);if(mixIn&&homeSt)room(c,homeSt.type,MW,MH,ty-8);else{const g=c.createLinearGradient(0,0,0,ty);g.addColorStop(0,'#bfe3ee');g.addColorStop(1,'#eef6e6');c.fillStyle=g;c.fillRect(0,0,MW,ty);c.fillStyle='#9cc27a';c.beginPath();c.moveTo(0,ty);c.lineTo(0,92);c.quadraticCurveTo(120,70,230,92);c.quadraticCurveTo(330,108,MW,84);c.lineTo(MW,ty);c.fill();}
 c.fillStyle='rgba(255,250,236,.32)';c.fillRect(0,0,MW,ty);c.fillStyle='#a8733f';c.fillRect(0,ty-8,MW,MH-ty+8);c.fillStyle='#bd8850';c.fillRect(0,ty-8,MW,4);for(let i=0;i<4;i++)line2(c,[[0,ty+4+i*9],[MW,ty+3+i*9]],'rgba(80,45,15,.2)',1.2);
 const R=mixRes&&!mixRes.err?mixRes:null;
 if(mixFx){const el=(performance.now()-mixFx.t0)/1000;crushArt(c,el,mixFx);const hits=mixFx.fast?[.3]:[.38,.9,1.42],n=hits.filter(h=>el>=h).length;if(n>mixFx.n){mixFx.n=n;SFX.rock();}if(el*1000>=mixFx.ms)mixEnd();return;}
 if(R&&R.r&&R.r.id==='crush'){crushArt(c,99,{fast:1});return;}
 const ids=R&&R.r&&R.r.kind!=='obs'?Object.keys(R.r.out):mixSel,n=ids.length;if(!n){tag(c,'從下面選材料，放到桌上',MW/2,ty-34,{s:13});return;}
 if(!R&&n===1&&ids[0]==='quartz'){shade(c,210,ty+4,62,6);poly2(c,[[148,ty+4],[156,ty-10],[264,ty-10],[272,ty+4]],'#8d8f93','#64666b',1.6);quartz2(c,210,ty-12,1,0);hammer2(c,320,ty+16,.62,S.abil.iron_tools);return;}
 ids.forEach((id,i)=>onTable(c,id,MW/2+(i-(n-1)/2)*92,ty+8,24));}
/* 動作演完才公布結果；做過的東西只敲一下，不必每次等 */
function mixPlay(ids,R,then){const known=!R.isNew&&!fxLong;if(!LABART||!R.r||R.r.id!=='crush'||still2D.matches){then();return;}mixFx={id:'crush',ids,fast:known,t0:performance.now(),ms:known?700:2050,n:0,then};}
function mixEnd(){const X=mixFx;mixFx=null;if(X)X.then();}
let artT=0;
function artTick(t){if(!modalOpen||t<artT)return;artT=t+(still2D.matches?400:32);if($('sa'))stillArt();else if($('ma'))mixArt();else if($('ha')&&homeSt)homeArt();}
