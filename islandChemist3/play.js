/* ================= 第一章：敲石頭、石斧、營火、陶、鹽、木筏、講話、對講機 ================= */
/* 世界裡的東西（大家共用）：營火 b、船 v。things 是畫面上的樣子，資料一律來自 Net */
const things=new Map(),riders=new Map(),fires=()=>[...things.values()].filter(o=>o.kind==='fire');
const newId=()=>(Math.floor(Net.now()/100)%2176782336).toString(36)+Math.max(0,Net.slot).toString(36)+Math.floor(Math.random()*36).toString(36);
Net.solo=(k,id,v)=>{S.w=S.w||{b:{},v:{}};if(v===null)delete S.w[k][id];else S.w[k][id]=v;Net.emit('obj',k,id,v);};
Net.on.obj=(k,id,v)=>{const key=k+id;let o=things.get(key);if(v===null){if(o){scene.remove(o.g);if(o.puffs)o.puffs.forEach(p=>scene.remove(p));things.delete(key);}return;}
 const q=String(v).split(',');if(k==='b'){const [x,y,fuel,t0,T0,lit,smk]=q.map(Number);if(!o){o={kind:'fire',id,x,y,g:fireModel(),puffs:[]};o.g.position.set(x,hAt(x,y),y);scene.add(o.g);things.set(key,o);}o.rec={fuel,t0,T0,lit,smk};o.st=null;}
 else{const [r,x,y,a]=q.map(Number);if(!o){o={kind:'boat',id,r,x,y,a,g:raftModel()};scene.add(o.g);things.set(key,o);}o.r=r;o.sx=x;o.sy=y;o.sa=a;if(!helmOf(o.id)){o.x=x;o.y=y;o.a=a;}}};
function clearWorld(){for(const [k] of [...things])Net.on.obj(k[0],k.slice(1),null);riders.clear();B=null;pan=null;}
function loadSoloWorld(){S.w=S.w||{b:{},v:{}};for(const k of ['b','v'])for(const id in S.w[k])Net.emit('obj',k,id,S.w[k][id]);}

/* ---------------- 營火 ---------------- */
/* 溫度沿用第二版：火力看同時在燒幾根柴，營火最高約 700 °C。燒得比第二版慢，隔壁島才來得及看到煙 */
const FIRE={G:105,burn:6,cap:700,life:150};
function fireStep(f,dt){if(f.lit){const b=Math.min(FIRE.burn,f.fuel);f.fuel-=dt*Math.max(b,3)/FIRE.life;if(f.fuel<.4){f.fuel=0;f.lit=0;f.out=1;}}
 const Te=f.lit?Math.min(FIRE.cap,25+FIRE.G*Math.min(FIRE.burn,f.fuel)):25;f.T+=(Te-f.T)*(1-Math.exp(-dt/(f.lit?4:9)));}
function fireNow(o){const r=o.rec,t=Net.now();if(!o.st)o.st={fuel:r.fuel,T:r.T0,lit:r.lit,at:r.t0};const s=o.st;let left=Math.min(3600,(t-s.at)/1000);s.at=t;while(left>0){const d=Math.min(1,left);fireStep(s,d);left-=d;if(!s.lit&&s.T<26)break;}return s;}
const fireStr=(o,s,smk)=>[o.x,o.y,+s.fuel.toFixed(2),Math.round(Net.now()),Math.round(s.T),s.lit?1:0,Math.round(smk)].join(',');
async function changeFire(o,fn){return Net.change('b',o.id,recStr(o),v=>{const q=String(v).split(',').map(Number),tmp={x:q[0],y:q[1],rec:{fuel:q[2],t0:q[3],T0:q[4],lit:q[5],smk:q[6]}},s=fireNow(tmp),x={fuel:s.fuel,T:s.T,lit:s.lit,smk:q[6]};if(fn(x)===false)return undefined;return fireStr(o,x,x.smk);});}
const recStr=o=>[o.x,o.y,o.rec.fuel,o.rec.t0,o.rec.T0,o.rec.lit,o.rec.smk].join(',');

/* 可以放進火裡的東西：org 會燒掉；其餘看溫度 */
const ORG={cabbage:'高麗菜',coconut:'椰子',grain:'穀粒',fiber:'藤蔓',plank:'碎木條'},WET=['cabbage','fiber'];
let pan=null,panFire=null;
function fireCard(o){panFire=o;SFX.ui();openModal('<div id="fp"></div>',()=>{takeOut();panFire=null;document.body.classList.remove('side');});document.body.classList.add('side');drawFire();}
function drawFire(){const o=panFire;if(!o||!things.has('b'+o.id))return modalOpen&&closeModal();const s=fireNow(o),can=Object.keys(S.inv).filter(id=>S.inv[id]>0&&ITEMS[id]&&!['wood','axe'].includes(id)),T=Math.round(s.T);
 const h=`<h2><span>營火</span><button class="x" data-act="close">離開</button></h2><div class="gauge"><i id="gT"></i></div><div class="two"><div><b id="tT"></b></div><div id="tF"></div></div>
 <div class="row"><button class="btn" data-fire="add1" ${S.inv.wood>0?'':'disabled'}>添 1 根柴</button><button class="btn alt" data-fire="add4" ${S.inv.wood>3?'':'disabled'}>添 4 根</button>${s.lit?'':`<button class="btn warn" data-fire="light" ${s.fuel>=1?'':'disabled'}>點火</button>`}<span class="muted">背包裡有 ${S.inv.wood||0} 根木頭</span></div>
 <div class="lab">放在火上</div><div id="panBox">${pan?`<div class="item"><span class="ic">${ITEMS[pan.id].ic}</span><div><b>${ITEMS[pan.id].n}</b><span class="n">× ${pan.n}</span><br><span id="panT"></span></div></div><div class="row"><button class="btn" data-fire="out">拿出來看看</button></div>`
  :can.length?`<div class="opts">${can.map(id=>{const l=(S.log||[]).find(l=>l.k===id);return `<button class="opt" data-pan="${id}">${ITEMS[id].ic} ${ITEMS[id].n} ×${S.inv[id]}${l?`<small>試過，最高 ${l.T} °C</small>`:''}</button>`;}).join('')}</div>`:'<p class="muted" style="margin:0">背包裡沒有可以放的東西。</p>'}</div>
 ${!s.lit&&T<60&&s.fuel<.4?'<button class="link" data-fire="clear">把這堆營火清掉</button>':''}`;$('fp').innerHTML=h;fireTickUI(0);}
let fpKey='';
function fireTickUI(dt){const o=panFire;if(!o||!$('gT'))return;const s=fireNow(o),T=Math.round(s.T);$('gT').style.width=Math.min(100,T/8)+'%';$('tT').textContent=T+' °C';$('tF').textContent=s.lit?'柴剩 '+s.fuel.toFixed(1)+' 根'+(s.fuel<2?'，快熄了':''):s.fuel>=1?'柴 '+s.fuel.toFixed(0)+' 根，還沒點火':'沒有柴';
 const k=(s.lit?1:0)+'|'+(s.fuel>=1)+'|'+(T<60)+'|'+(pan?pan.id:'')+'|'+things.has('b'+o.id);if(fpKey&&k!==fpKey){fpKey=k;return drawFire();}fpKey=k;
 if(pan){pan.peak=Math.max(pan.peak,s.T);if(pan.id==='clay'&&s.T>=600){pan.t+=dt;if(pan.t>1){pan.t=0;if(pan.n>0){pan.n--;pan.made++;SFX.react();}}}
  if(pan.id==='seawater'&&s.T>=100){pan.t+=dt;if(pan.t>1.2){pan.t=0;if(pan.n>0){pan.n--;pan.made++;SFX.bubble();}}}
  if(WET.includes(pan.id)&&s.T>=150&&s.lit&&!pan.smoked){pan.smoked=1;changeFire(o,x=>{x.smk=Net.now()+60000+20000*Math.min(6,pan.n);});}
  $('panT').textContent={clay:pan.made?`燒成陶 ${pan.made} 個`:s.T>=600?'土坯開始變紅':s.T>150?'冒著水氣，慢慢變乾':'還是濕的',seawater:pan.made?`鍋底出現白色的結晶（${pan.made}）`:s.T>=100?'滾了，水一直變少':'還沒滾'}[pan.id]||(ORG[pan.id]&&s.T>=300?'燒起來了':WET.includes(pan.id)&&s.T>=150?'冒出又濃又白的煙':s.T>300?'燒得很燙':'看不出變化');if(pan.n===0&&!pan.done){pan.done=1;}}}
function note(k,T,ok,txt){S.log=S.log||[];T=Math.round(T/10)*10;const l=S.log.find(l=>l.k===k&&l.ok===ok);if(l){l.c++;if(T>=l.T){l.T=T;l.r=txt;}}else S.log.unshift({k,w:'營火',T,ok,r:txt,c:1});S.log=S.log.slice(0,80);}
function give(id,n){if(n>0)S.inv[id]=Math.min(BAGCAP,(S.inv[id]||0)+n);}
function takeOut(){if(!pan)return;const p=pan,T=p.peak,N=ITEMS[p.id].n,deg=Math.round(T/10)*10;pan=null;let msg='';
 if(p.id==='clay'){give('ceramic',p.made);give('clay',p.n);if(p.made){learn('pottery');note('clay',T,1,'變成磚紅色的陶');msg='拿出 '+p.made+' 個陶器'+(p.n?'，還有 '+p.n+' 份沒燒透':'');}else if(T>=150){learn('obs_clay');note('clay',T,0,'只是乾了，泡水又化成泥');msg='土坯只是乾了，泡進水裡又化成一攤泥。最高只燒到 '+deg+' °C。';}else{note('clay',T,0,'沒有明顯變化');msg='黏土沒有明顯變化。最高只有 '+deg+' °C。';}}
 else if(p.id==='seawater'){give('salt',p.made);give('seawater',p.n);if(p.made){learn('evap');note('seawater',100,1,'水煮乾，留下白色的食鹽');msg='刮下 '+p.made+' 份食鹽';}else{note('seawater',T,0,'還沒煮滾');msg='水還沒滾。最高只有 '+deg+' °C。';}}
 else if(ORG[p.id]&&(T>=300||p.smoked)){note(p.id,T,0,(p.smoked?'冒出濃煙，':'')+(T>=300?'燒掉了，剩下一點灰':'燒焦了'));msg=N+'燒焦了，拿不回來。';if(p.smoked)learn('obs_smoke');}
 else{give(p.id,p.n);if(p.id==='caco3'&&T>=300){learn('obs_lime_fire');note('caco3',T,0,'被燻黑了，敲開還是原樣');msg='貝殼被燻黑了，敲開來還是原本的樣子。最高只燒到 '+deg+' °C。';}else{note(p.id,T,0,'沒有明顯變化');msg=N+'沒有明顯變化。最高只燒到 '+deg+' °C。';}}
 toast(msg);progress();store();}

/* ---------------- 做東西 ---------------- */
const MAKE=[
 {id:'axe',ic:'🪓',n:'石斧',show:()=>S.known.flake,done:()=>S.tool.axe,need:{flake:1,plank:1,fiber:2},d:'用藤蔓把石片緊緊綁在木柄上。'},
 {id:'fire',ic:'🔥',n:'營火',show:()=>S.tool.axe,need:{wood:3},d:'在面前的空地上把木頭堆起來。堆好以後，再走過去添柴、點火。'},
 {id:'raft',ic:'🛶',n:'木筏',show:()=>S.known.evap,need:{wood:8,fiber:4,salt:2,ceramic:1},d:'要在沙灘上造。鹽用來醃糧食，陶罐用來裝淡水。可以坐兩個人。'}];
const enough=m=>Object.keys(m.need).every(k=>(S.inv[k]||0)>=m.need[k]);
function makeCard(){SFX.ui();const L=MAKE.filter(m=>m.show()&&!(m.done&&m.done()));openModal(head('做東西')+(L.length?L.map(m=>`<div class="item mk"><span class="ic">${m.ic}</span><div style="flex:1"><b>${m.n}</b><br>${m.d}<br>${Object.keys(m.need).map(k=>`<span class="nd ${(S.inv[k]||0)>=m.need[k]?'ok':'no'}">${ITEMS[k].n} ${S.inv[k]||0}／${m.need[k]}</span>`).join('')}</div><button class="btn" data-make="${m.id}" ${enough(m)?'':'disabled'}>做</button></div>`).join(''):'<p>還沒想到能做什麼。先試試手邊的東西。</p>'));}
async function make(id){const m=MAKE.find(m=>m.id===id);if(!m||!enough(m))return;const pay=()=>{for(const k in m.need)S.inv[k]-=m.need[k];};
 if(id==='axe'){pay();S.tool.axe=1;SFX.done();closeModal();setHero(heroLk);toast('石斧做好了！');learn('axe');}
 else if(id==='fire'){if(B)return toast('在船上不能生火。');const p=spotNear();if(!p)return toast('這裡太擠了，找一塊空一點的地方。');closeModal();pay();if(!(await Net.put('b',newId(),[p.x,p.y,0,Math.round(Net.now()),25,0,0].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.place();S.known.fire=1;toast('木頭堆好了。再放柴進去，就能點火。');}
 else if(id==='raft'){const p=seaSpot();if(!p)return toast('要站在沙灘上、靠近海的地方才能造木筏。');closeModal();pay();if(!(await Net.put('v',newId(),[1,p.x,p.y,(P.ang||0).toFixed(2)].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();S.known.raft=1;learn('tech_raft');toast('木筏下水了，停在岸邊。走過去就能上船。');}
 progress();store();}
function spotNear(){for(const r of [1.4,1.8,2.2])for(let i=0;i<10;i++){const a=P.ang+(i%2?1:-1)*Math.ceil(i/2)*.62,x=+(P.x+Math.sin(a)*r).toFixed(1),y=+(P.y+Math.cos(a)*r).toFixed(1);if(!free(x,y))continue;const t=Net.now();if(nodes.some(n=>n.ready<=t&&Math.hypot(n.x-x,n.y-y)<.9)||[...things.values()].some(o=>Math.hypot(o.x-x,o.y-y)<1.6))continue;return{x,y};}return null;}
const seaOK=(x,y,r)=>{for(const q of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(tileAt(x+q[0],y+q[1])!==SEA)return false;return x>5&&y>5&&x<W-5&&y<H-5;};
function seaSpot(){let b=null,bd=6.5;for(let dy=-7;dy<=7;dy+=.5)for(let dx=-7;dx<=7;dx+=.5){const d=Math.hypot(dx,dy);if(d>=bd)continue;const x=+(P.x+dx).toFixed(1),y=+(P.y+dy).toFixed(1);if(!seaOK(x,y,.8)||[...things.values()].some(o=>o.kind==='boat'&&Math.hypot(o.x-x,o.y-y)<2.4))continue;bd=d;b={x,y};}return b;}

/* 兩塊石頭互敲：敲幾下才裂開，偶爾碎成渣 */
let knock=0;
function knap(){if(P.act||modalOpen||B)return;if((S.inv.stone||0)<2)return toast('要兩塊石頭才能互敲。');const t=performance.now();goTo=null;todo=null;P.act=t+330;P.mov=false;SFX.rock();sparks(P.x+Math.sin(P.ang)*.45,hAt(P.x,P.y)+.75,P.y+Math.cos(P.ang)*.45);if(++knock<3+Math.floor(Math.random()*2))return;knock=0;SFX.crack();S.inv.stone--;
 if(S.known.flake&&Math.random()<.18){note('stone',30,0,'碎成渣，沒有刃口');S.log[0].w='互敲';toast('石頭碎成一堆渣，沒有能用的。再試一塊。');}else{give('flake',2);learn('flake');toast('石頭裂開了，得到 2 片石片。邊緣很利，可以割東西。');}progress();store();}

/* ---------------- 船 ---------------- */
let B=null;const CAP={1:2};let boatStill=0,boatSaveT=0;
const seats=id=>Object.entries(riders.get(id)||{}).map(([k,t])=>[+k,t]).filter(([k])=>k===mySlot()||Net.others.has(k)).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
const mySlot=()=>Net.mode==='online'?Net.slot:0,helmOf=id=>{const s=seats(id);return s.length?s[0]+1:0;},iSteer=()=>!!B&&helmOf(B)===mySlot()+1,myBoat=()=>B?things.get('v'+B):null;
Net.on.riders=(id,v)=>{if(v===null)riders.delete(id);else riders.set(id,v);if(B===id&&!(v&&v[mySlot()])&&Net.connected&&!Net.riding)B=null;};
async function board(o){if(B||P.act)return;if(seats(o.id).length>=(CAP[o.r]||2))return toast('船滿了，坐不下。');P.act=performance.now()+300;if(!(await Net.ride(o.id,Math.round(Net.now()))))return toast('連線中斷了，沒有上船。');if(seats(o.id).length>(CAP[o.r]||2)){Net.unride();return toast('船滿了，坐不下。');}
 B=o.id;S.bt=B;P.x=o.x;P.y=o.y;P.ang=o.a||0;goTo=null;todo=null;boatStill=performance.now();SFX.place();S.known.sail=1;toast(iSteer()?'你在掌舵。點海面就會往那邊划。':'上船了。由先上船的人掌舵。');progress();store();}
function shore(r){let b=null,bd=r;for(let dy=-r;dy<=r;dy+=.4)for(let dx=-r;dx<=r;dx+=.4){const d=Math.hypot(dx,dy),x=P.x+dx,y=P.y+dy;if(d<bd&&[[.22,.22],[-.22,.22],[.22,-.22],[-.22,-.22]].every(q=>{const t=tileAt(x+q[0],y+q[1]);return t!==SEA&&t!==LAKE;})){bd=d;b={x,y};}}return b;}
function getOff(quiet){const o=myBoat(),p=shore(4);if(!p){if(!quiet)toast('離岸太遠，靠近沙灘才能下船。');return false;}if(iSteer()&&o)parkBoat(o);Net.unride();B=null;delete S.bt;P.x=p.x;P.y=p.y;goTo=null;todo=null;SFX.place();toast('下船了，船會停在這裡。');const i=islandAt(p.x,p.y);if(i>=0&&i!==curIsl)arrive(i);store();return true;}
function parkBoat(o){o.sx=o.x;o.sy=o.y;Net.put('v',o.id,[o.r,o.x.toFixed(1),o.y.toFixed(1),((o.a%6.2832+6.2832)%6.2832).toFixed(2)].join(','));}
function takeHelm(){const m=riders.get(B);if(!m)return;Net.ride(B,Math.min(...Object.values(m))-1);boatStill=performance.now();toast('換你掌舵了。');}
/* 點島上任何一處：挑「離船近、也離點的地方近」的岸邊靠上去 */
function landing(g){const i=islandAt(g.x,g.y);if(i<0)return null;const I=ISLANDS[i];if(!I.docks){I.docks=[];const [x0,y0,x1,y1]=I.box;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(!seaOK(x+.5,y+.5,.8))continue;let n=0;for(let k=0;k<8;k++)if(tileAt(x+.5+Math.cos(k*.785)*2,y+.5+Math.sin(k*.785)*2)===SAND)n++;if(n>1)I.docks.push([x+.5,y+.5]);}}
 let b=null,bd=1e9;for(const [x,y] of I.docks){const d=Math.hypot(x-P.x,y-P.y)+1.3*Math.hypot(x-g.x,y-g.y);if(d<bd){bd=d;b={x,y,land:1};}}return b;}
/* 重新進來時人在海上：船還在就回船上，不然游回最近的岸 */
function resumeSea(){if(!playing||B||tileAt(P.x,P.y)!==SEA)return;const o=S.bt&&things.get('v'+S.bt);if(o&&seats(o.id).length<(CAP[o.r]||2))return board(o);delete S.bt;const p=shore(8);if(p){P.x=p.x;P.y=p.y;}else{let b=ISLANDS[S.isl],bd=1e9;ISLANDS.forEach(I=>{const d=Math.hypot(I.start.x-P.x,I.start.y-P.y);if(d<bd){bd=d;b=I;}});P.x=b.start.x;P.y=b.start.y;}toast('海浪把你沖回了岸邊。');}
function boatsTick(t,dt){for(const o of things.values()){if(o.kind!=='boat')continue;const h=helmOf(o.id);let mv=0;if(h===mySlot()+1&&B===o.id){const d=Math.hypot(P.x-o.x,P.y-o.y);if(d>.002){boatStill=t;o.dirty=1;}o.x=P.x;o.y=P.y;o.a=turn(o.a||0,P.ang,dt*3);mv=P.mov?1:0;if(o.dirty&&(t>boatSaveT||!P.mov)){boatSaveT=t+4000;o.dirty=0;parkBoat(o);}}
  else if(h){const m=mates.get(h-1),q=Net.others.get(h-1);if(m&&m.b&&q&&(q.m===3||q.m===4)){if(Math.hypot(m.b.x-o.x,m.b.y-o.y)>.02){if(B===o.id)boatStill=t;mv=1;}o.x=m.b.x;o.y=m.b.y;if(q.m===3)o.a=turn(o.a||0,q.a,dt*3);}}
  else{const f=1-Math.exp(-dt*4);o.x+=(o.sx-o.x)*f;o.y+=(o.sy-o.y)*f;}
  if(B===o.id&&h!==mySlot()+1){P.x=o.x;P.y=o.y;P.ang=o.a||0;P.mov=false;}
  const ph=t/700+o.sx;o.by=.06+Math.sin(ph)*.05;o.g.position.set(o.x,o.by,o.y);o.g.rotation.set(Math.sin(ph*.8)*.03,o.a||0,Math.cos(ph*.7)*.035);o.g.oar.rotation.x=.5+(mv?Math.sin(t/230)*.5:0);
  seats(o.id).forEach((k,i)=>{const g=k===mySlot()?hero:mates.get(k);if(!g)return;const z=i?-.55:.35,a=o.a||0;g.position.set(o.x+Math.sin(a)*z,o.by+.17,o.y+Math.cos(a)*z);g.rotation.y=a;g.riding=t;});}}
const turn=(a,b,k)=>{const d=((b-a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;return a+d*Math.min(1,k);};

/* ---------------- 煙和火光 ---------------- */
const lamp=new G.PointLight(0xff9a45,0,14,1.6);scene.add(lamp);const smokeN=new G.Color('#55627c'),smokeF=new G.Color('#ff9a4a');
function firesTick(t,dt){let near=null,nd=30;for(const o of fires()){const s=fireNow(o),d=Math.hypot(o.x-camera.position.x,o.y-camera.position.z),g=o.g,k=s.lit?Math.min(1,.35+s.fuel/6):0,fl=.9+Math.sin(t/83+o.x)*.08+Math.sin(t/47)*.05;g.flame.visible=k>0;g.flame.scale.set(k*fl,k*(1.1+Math.sin(t/61+o.y)*.13),k*fl);g.logs.scale.y=.35+.65*Math.min(1,s.fuel/4+.2);
  g.glow.material.opacity=k*(d<110?.55:Math.max(0,.55*(1-(d-110)/25)))*(.5+.5*(ENV.n||0));g.glow.scale.setScalar((2.4+k*1.6)*(1+(ENV.n||0)*Math.min(1.6,d*.018)));if(k&&d<nd){nd=d;near=o;}
  /* 平常只有一點煙；剛點著、火不夠熱、放了濕葉子時才冒濃煙 */
  const wet=o.rec.smk>Net.now(),lv=!s.lit?(s.T>70?.45:0):wet?1.6:.3+Math.max(0,1-s.T/520)*.8;o.lv=(o.lv||0)+(lv-(o.lv||0))*Math.min(1,dt*.7);
  const far=d<100?1:d<240?.62-(d-100)/140*.45:0;if(!o.puffs.length)for(let i=0;i<18;i++){const m=new G.Mesh(puffGeo,new G.MeshBasicMaterial({color:'#e9e6e0',transparent:true,depthWrite:false,fog:false,opacity:0}));m.k=i/18;m.rotation.set(i,i*2,0);scene.add(m);o.puffs.push(m);}
  const Hh=5+o.lv*13,y0=g.position.y+.9;for(const m of o.puffs){m.k+=dt*.075;if(m.k>1)m.k-=1;const q=m.k,w=q*q*(3+o.lv*3);m.position.set(o.x+w+Math.sin(q*9+o.y)*.3,y0+q*Hh,o.y+w*.35+Math.cos(q*7)*.3);m.scale.setScalar((.18+q*1.9)*(.55+o.lv*.55)*(1+Math.max(0,d-60)*.004));m.material.opacity=Math.min(1,q*7)*(1-q)*Math.min(.85,o.lv*.6)*far;m.visible=m.material.opacity>.01;
   m.material.color.setRGB(.91,.9,.88).lerp(smokeN,(ENV.n||0)*.75);if(s.lit)m.material.color.lerp(smokeF,Math.max(0,1-q*3.2)*(ENV.n||0)*k);}}
 lamp.intensity=near?(1.1+Math.sin(t/70)*.12)*(ENV.night?1.6:.7)*Math.min(1,near.st.fuel/3+.3):0;if(near)lamp.position.set(near.x,near.g.position.y+1.1,near.y);}
const sparks=(x,y,z)=>{burst(x,y-.3,z,'#ffd36b');};

/* ---------------- 講話：頭上的對話框，離遠了自然看不清楚 ---------------- */
const HEAR=26,bubbles=new Map();
function bubbleTex(txt){const c=document.createElement('canvas'),x=c.getContext('2d'),f='600 44px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';const L=[];let l='';x.font=f;for(const ch of txt){if(x.measureText(l+ch).width>440){L.push(l);l='';}l+=ch;}L.push(l);const w=Math.max(120,...L.map(q=>x.measureText(q).width))+64,h=L.length*56+44;c.width=w;c.height=h+30;x.font=f;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=7;x.strokeStyle='#33291b';x.fillStyle='#fffdf7';const r=30,a=5,b=5,e=w-5,g=h-3;
 x.beginPath();x.moveTo(a+r,b);x.arcTo(e,b,e,g,r);x.arcTo(e,g,a,g,r);x.lineTo(w/2+20,g);x.lineTo(w/2-6,g+28);x.lineTo(w/2-14,g);x.arcTo(a,g,a,b,r);x.arcTo(a,b,e,b,r);x.closePath();x.stroke();x.fill();x.fillStyle='#2e2416';L.forEach((q,i)=>x.fillText(q,w/2,b+22+28+i*56));const t=new G.CanvasTexture(c);t.minFilter=G.LinearFilter;return{t,w:c.width,h:c.height};}
function speak(k,txt){const old=bubbles.get(k);if(old)dropBubble(k);const mk=s=>{const q=bubbleTex(s),m=new G.Sprite(new G.SpriteMaterial({map:q.t,transparent:true,depthTest:false,fog:false}));m.scale.set(q.w*.0074,q.h*.0074,1);m.center.set(.5,0);m.renderOrder=30;scene.add(m);return m;};bubbles.set(k,{a:mk(txt),b:mk('……'),end:performance.now()+4500+txt.length*190});}
function dropBubble(k){const b=bubbles.get(k);if(!b)return;for(const m of [b.a,b.b]){scene.remove(m);m.material.map.dispose();m.material.dispose();}bubbles.delete(k);}
function bubblesTick(t){for(const [k,b] of bubbles){const g=k===-1?hero:mates.get(k);if(!g||t>b.end){dropBubble(k);continue;}const p=g.position,d=k===-1?0:Math.hypot(p.x-P.x,p.z-P.y);b.a.visible=d<=HEAR;b.b.visible=d>HEAR;for(const m of [b.a,b.b])m.position.set(p.x,p.y+(k===-1?1.95:2.25),p.z);}}
Net.on.say=(k,s)=>{speak(k,String(s));const m=mates.get(k);if(m&&Math.hypot(m.position.x-P.x,m.position.z-P.y)<=HEAR)tone(420+k*45,.07,'triangle',.12,0,520+k*45);};
function openTalk(){if(!playing||modalOpen)return;$('talk').hidden=false;$('talkIn').value='';$('talkIn').focus();for(const k in keys)keys[k]=false;}
function closeTalk(){$('talk').hidden=true;$('talkIn').blur();lastInput=performance.now();}
$('talk').addEventListener('submit',async e=>{e.preventDefault();const s=Net.cleanName($('talkIn').value,30);closeTalk();if(!s)return;speak(-1,s);if(!(await Net.say('say',s)))toast('連線中斷了，沒有人聽到。');});
$('talkIn').addEventListener('keydown',e=>{if(e.key==='Escape')closeTalk();e.stopPropagation();});

/* ---------------- 對講機：一開始 10 句，用完要手搖充電，5 秒 1 句 ---------------- */
const RADIO=10,heard=[];let crank=0,crankOn=false;
function radioCard(){SFX.ui();if(Net.mode!=='online')return openModal(head('對講機')+'<p style="margin:0">轉開開關，只有沙沙的雜音。這片海上沒有別人。</p>');openModal(head('對講機')+`<p class="muted" style="margin:0 0 8px">短距離對講機，這片海上的同伴都聽得到，但聽不出你在哪裡。</p><div class="cells" id="cells"></div><form id="rf" class="row"><input id="rin" maxlength="20" autocomplete="off" placeholder="一句話，最多 20 個字"><button class="btn">送出</button></form><div class="row"><button class="btn alt" id="crank" type="button">按住，手搖充電</button><span class="muted" id="crT">搖 5 秒可以講 1 句</span></div><div class="lab">剛才聽到的</div><div id="rlog"></div>`,()=>{crankOn=false;crank=0;P.act=0;});drawRadio();
 $('rf').onsubmit=async e=>{e.preventDefault();const s=Net.cleanName($('rin').value,20);if(!s)return;if(S.rad<1)return toast('沒電了，搖一搖把手充電。');S.rad--;drawRadio();$('rin').value='';if(!(await Net.say('radio',s))){S.rad++;drawRadio();return toast('連線中斷了，沒有送出去。');}SFX.zap();heardAdd(Net.slot,s);store();};
 const c=$('crank'),on=e=>{e.preventDefault();if(S.rad>=RADIO)return toast('電已經滿了。');crankOn=true;},off=()=>{crankOn=false;};c.onpointerdown=on;c.onpointerup=c.onpointerleave=c.onpointercancel=off;c.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)on(e);};c.onkeyup=off;c.oncontextmenu=e=>e.preventDefault();}
function drawRadio(){if($('cells'))$('cells').innerHTML=Array.from({length:RADIO},(_,i)=>`<i class="${i<S.rad?'on':''}"></i>`).join('')+`<span>還能講 ${S.rad} 句</span>`;if($('rlog'))$('rlog').innerHTML=heard.length?heard.map(h=>`<div class="hd"><b>${esc(h.n)}</b>：${esc(h.s)}</div>`).join(''):'<span class="muted">還沒有聲音。</span>';}
function heardAdd(k,s){heard.unshift({n:(Net.members[k]||{}).n||'？',s});heard.length=Math.min(heard.length,8);drawRadio();}
Net.on.radio=(k,s)=>{if(k===Net.slot||!playing)return;s=String(s);heardAdd(k,s);noise(.18,.16,2400,1.5);tone(900,.05,'square',.05,.16);const d=document.createElement('div');d.textContent='📻 '+((Net.members[k]||{}).n||'？')+'：'+s;$('rfeed').appendChild(d);while($('rfeed').children.length>4)$('rfeed').firstChild.remove();setTimeout(()=>d.remove(),14000);};
function crankTick(dt){if(!crankOn||!$('crT'))return;lastInput=performance.now();crank+=dt;P.act=performance.now()+200;if(Math.floor(crank*4)!==Math.floor((crank-dt)*4))noise(.05,.12,700,2);if(crank>=5){crank=0;S.rad=Math.min(RADIO,S.rad+1);SFX.react();drawRadio();store();if(S.rad>=RADIO)crankOn=false;}$('crT').textContent=crankOn?'充電中 '+Math.floor(crank/5*100)+'%':'搖 5 秒可以講 1 句';}

/* ---------------- 筆記：目標、發現、嘗試紀錄 ---------------- */
const KNOW={
 flake:['石頭裡的刃口','敲擊讓質地細密的石頭沿著弧面裂開，邊緣薄得像刀。','這是物理變化：石頭還是石頭，只是換了形狀。人類用敲出來的石片當刀，用了三百多萬年。'],
 axe:['複合工具','石片、木柄、藤蔓綁在一起，揮起來比單拿石片有力得多。','柄讓手離得更遠，揮動的速度更快，敲下去的力道就更大。'],
 tech_fire:['燃燒三要素','快速摩擦讓木屑升溫到燃點，冒煙、起火。','可燃物、氧氣、達到燃點，缺一不可。同時在燒的木頭越多，火就越熱；柴燒完，溫度就掉下來。'],
 ash:['燃燒木頭','火焰、濃煙，最後只剩下一小撮灰白色的灰。','木頭＋氧氣 → 二氧化碳＋水蒸氣＋灰。木頭大部分變成氣體飄走了。'],
 obs_clay:['火不夠旺的土坯','土坯變乾、變硬了一點，但丟進水裡又化成一攤泥。','只是水分蒸發（物理變化），黏土還是黏土。溫度還不夠。'],
 pottery:['把黏土燒成陶','土坯由灰褐色變成磚紅色，敲起來鏗鏘作響，泡水也不會再化開。','黏土 —（600 °C 以上）→ 陶。高溫讓黏土失去結晶水並互相熔結，變成新的物質。這是化學變化，回不去了。'],
 evap:['煮海水取鹽','水滾了又滾，越來越少，鍋底留下白色的結晶。','海水 → 食鹽＋水蒸氣。水變成蒸氣跑掉，鹽留下來。這是物理變化。'],
 obs_smoke:['濕葉子的濃煙','濕的葉子丟進火裡，冒出又濃又白的煙，直直往上竄。','水分把溫度拉低，葉子燒不完全，就冒出一大堆小水滴和沒燒完的微粒。'],
 obs_lime_fire:['溫度不夠的貝殼','被燻黑了，但敲開來還是原本的樣子。','溫度不夠。營火的熱都散到空氣裡了。'],
 tech_raft:['出海需要什麼','木頭綁成的筏子穩穩浮在水面上。','木頭的密度比水小所以會浮。鹽讓食物裡的微生物脫水，食物就不容易腐敗。海水不能喝，要用陶罐裝淡水。']};
function learn(id){if(S.known[id])return;S.known[id]=1;if(KNOW[id]){SFX.discover();setTimeout(()=>toast('📓 筆記多了一頁：'+KNOW[id][0]),900);}}
const GOALS=[
 ['撿兩塊石頭','「海邊的石頭，拿在手上沉甸甸的。」',()=>S.known.flake||(S.inv.stone||0)>=2],
 ['把兩塊石頭互敲看看','「石頭敲開來，邊緣說不定很利。」畫面下方有按鈕，也可以按 F。',()=>S.known.flake],
 ['用石片割藤蔓','「徒手拉不斷的東西，割看看。」',()=>S.known.vine],
 ['做一把石斧','「石片綁在木柄上，才使得上力。船的碎片漂得到處都是。」打開「做東西」。',()=>S.tool.axe],
 ['砍樹，蒐集 3 個木頭','「天黑以前，一定要先有火。」',()=>S.known.fire||(S.inv.wood||0)>=3],
 ['找一塊空地，堆一座營火','「木頭堆好了，還要有柴，才點得起來。」',()=>S.known.fire],
 ['替營火添柴、點火','「柴越多，火越旺。看著溫度，試試放 2 根和放 6 根差多少。」',()=>S.known.tech_fire],
 ['做出能裝水、又能放在火上煮的容器','「水塘邊的泥巴捏得出形狀，可是一泡水就化開。要讓它永遠不再是泥巴。」',()=>S.known.pottery],
 ['從海水裡取出食鹽','「海水是鹹的。鹽在裡面，水也在裡面。讓其中一個離開就好。」有了陶罐，就能到海邊裝水。',()=>S.known.evap],
 ['在沙灘上造一艘木筏','「要浮得起來，要有不會壞的食物，還要有能喝的水。」',()=>S.known.raft||S.known.sail],
 ['划到別的島看看','「站在沙灘上往遠處看。有人生火的地方，就會有煙。」',()=>Object.keys(S.seen||{}).length>1]];
let goalNo=-1;
function progress(){if(!playing||!S)return;let i=GOALS.findIndex(g=>!g[2]());if(i<0)i=GOALS.length;const g=GOALS[i];$('gch').textContent=(Net.mode==='online'?Net.wname:'單機模式')+'　第一章';$('gtx').textContent=g?g[0]:'第一章完成。下一章還在製作，先到各島找找同伴吧';if(goalNo>=0&&i>goalNo)SFX.done();goalNo=i;
 const b=$('ctx');const st=(S.inv.stone||0)>=2&&!B;b.innerHTML=(st?'<button data-act="knap">🪨 敲石頭<i>F</i></button>':'')+(B?`${!iSteer()&&performance.now()-boatStill>15000?'<button data-act="helm">接手掌舵</button>':''}<button data-act="off">下船<i>E</i></button>`:'');}
let nbTab='goal';
function notes(){SFX.page();const done=GOALS.filter(g=>g[2]()).length,cur=GOALS[done]&&GOALS.find(g=>!g[2]()),kn=Object.keys(KNOW).filter(k=>S.known[k]),L=S.log||[];
 const body=nbTab==='goal'?(cur?`<div class="page"><b>${cur[0]}</b><br>${cur[1]}</div>`:'<div class="page">第一章的事都做完了。</div>')+GOALS.filter(g=>g[2]()).map(g=>`<div class="hd">✓ ${g[0]}</div>`).join('')
  :nbTab==='know'?(kn.length?kn.reverse().map(k=>`<div class="page"><b>${KNOW[k][0]}</b><br>${KNOW[k][1]}<br><span class="why">${KNOW[k][2]}</span></div>`).join(''):'<p>還是空白的。</p>')
  :(L.length?`<p class="muted" style="margin:0 0 8px">沒有變化，不代表不會變。也許是溫度不夠，也許是時間太短。</p>`+L.map(l=>`<div class="page log ${l.ok?'ok':''}"><b>${ITEMS[l.k].n}</b>　${l.w==='互敲'?'兩塊互敲':'放在營火上，最高 '+l.T+' °C'}<br>${l.r}${l.c>1?`<span class="muted">（試了 ${l.c} 次）</span>`:''}</div>`).join(''):'<p>還沒有任何嘗試。成功的要記，失敗的更要記。</p>');
 openModal(head('漂流筆記')+`<div class="tabs">${[['goal','要做的事'],['know','學到的事 '+kn.length],['log','試過的事 '+L.length]].map(t=>`<button data-nb="${t[0]}" aria-pressed="${nbTab===t[0]}">${t[1]}</button>`).join('')}</div>${body}`);}

/* ---------------- 接到遊戲的動作 ---------------- */
function nearThing(){let b=null,bd=9;for(const o of things.values()){if(o.kind==='boat'&&B)continue;const d=Math.hypot(o.x-P.x,o.y-P.y),r=o.kind==='boat'?3.4:1.9;if(d<r&&d<bd){bd=d;b=o;}}return b;}
function useThing(o){P.ang=Math.atan2(o.x-P.x,o.y-P.y);if(o.kind==='boat')return board(o);fireCard(o);}
const nearSea=()=>{for(const q of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3],[1,1],[-1,-1],[1,-1],[-1,1]])if(tileAt(P.x+q[0],P.y+q[1])===SEA)return true;return false;};
function dipWater(){if(!S.known.pottery||!(S.inv.ceramic>0)||!nearSea())return false;P.act=performance.now()+320;SFX.water();give('seawater',4);toast('用陶罐裝了 4 份海水');progress();store();return true;}
function chapterClick(b,d){if(d.make)return make(d.make);if(d.nb){nbTab=d.nb;return notes();}
 if(d.pan){if(pan||!panFire)return;const n=S.inv[d.pan];S.inv[d.pan]=0;pan={id:d.pan,n:ORG[d.pan]?1:Math.min(8,n),made:0,peak:0,t:0};S.inv[d.pan]=n-pan.n;SFX.place();return drawFire();}
 if(d.fire){const o=panFire;if(!o)return;if(d.fire==='out'){takeOut();return drawFire();}if(d.fire==='clear'){closeModal();Net.put('b',o.id,null);return toast('清掉了。');}b.disabled=true;
  if(d.fire==='light')return changeFire(o,x=>{if(x.fuel<1||x.lit)return false;x.lit=1;}).then(ok=>{if(ok){SFX.ignite();learn('tech_fire');S.known.fire=1;setTimeout(()=>{learn('ash');},4000);progress();store();}else toast('沒點著，再試一次。');drawFire();});
  const n=d.fire==='add4'?4:1;if((S.inv.wood||0)<n)return;S.inv.wood-=n;return changeFire(o,x=>{if(x.fuel+n>20)return false;x.fuel+=n;}).then(ok=>{if(!ok){give('wood',n);toast(Net.connected||Net.mode==='solo'?'柴堆已經放滿了。':'連線中斷了，等重新連上再試。');}else{SFX.place();store();}drawFire();});}}
function chapterTick(t,dt){boatsTick(t,dt);firesTick(t,dt);bubblesTick(t);crankTick(dt);if(panFire)fireTickUI(dt);}
