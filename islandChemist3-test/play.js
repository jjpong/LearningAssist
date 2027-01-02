/* ================= 第一章：敲石頭、石斧、營火、陶、鹽、木筏、講話、對講機 ================= */
/* 世界裡的東西（大家共用）：營火 b、船 v。things 是畫面上的樣子，資料一律來自 Net */
const things=new Map(),riders=new Map(),fires=()=>[...things.values()].filter(o=>o.kind==='fire');
const newId=()=>(Math.floor(Net.now()/100)%2176782336).toString(36)+Math.max(0,Net.slot).toString(36)+Math.floor(Math.random()*36).toString(36);
Net.solo=(k,id,v)=>{S.w=S.w||{};S.w[k]=S.w[k]||{};if(v===null)delete S.w[k][id];else S.w[k][id]=v;Net.emit('obj',k,id,v);};
Net.on.obj=(k,id,v)=>{const key=k+id;let o=things.get(key);if(v===null){if(o){scene.remove(o.g);if(o.puffs)o.puffs.forEach(p=>scene.remove(p));things.delete(key);covDirty=true;}return;}
 if(k==='b'&&/^[a-z_]+:/.test(v)){const [type,rest]=v.split(':'),[x,y,rot,user,until,lit,lab]=rest.split(',').map(Number);if(!ST[type])return;if(!o){o={kind:'st',id,type,x,y,g:ST[type].model(),puffs:[]};o.g.position.set(x,hAt(x,y),y);o.g.rotation.y=rot;scene.add(o.g);things.set(key,o);covDirty=true;}Object.assign(o,{rot,user,until,on:lit,lab:lab||0});return;}
 const q=String(v).split(',');if(k==='b'){const [x,y,fuel,t0,T0,lit,smk]=q.map(Number);if(!o){o={kind:'fire',id,x,y,g:fireModel(),puffs:[]};o.g.position.set(x,hAt(x,y),y);scene.add(o.g);things.set(key,o);}o.rec={fuel,t0,T0,lit,smk};o.st=null;}
 else{const [r,x,y,a]=q.map(Number);if(!o){o={kind:'boat',id,r,x,y,a,g:r===6?airshipModel():r===5?engineModel():r===4?balloonModel():r===3?shipModel():r===2?sailModel():raftModel()};scene.add(o.g);things.set(key,o);}o.r=r;o.sx=x;o.sy=y;o.sa=a;if(!helmOf(o.id)){o.x=x;o.y=y;o.a=a;}}};
const shared={c:new Map(),k:new Map(),l:new Map()};   /* c 倉庫和圖書館、k 誰最先發現、l 圖書館裡有什麼 */
{const base=Net.on.obj;Net.on.obj=(k,id,v)=>{if(!shared[k])return base(k,id,v);v===null?shared[k].delete(id):shared[k].set(id,v);if(k==='c'&&id==='lib')drawRuin();if(k==='c'&&id==='tower')drawTower();if(k==='c'&&boxView())drawBox();};}
function clearWorld(){for(const [k] of [...things])Net.on.obj(k[0],k.slice(1),null);riders.clear();for(const k in shared)shared[k].clear();B=null;drawRuin();drawTower();}
function loadSoloWorld(){S.w=S.w||{};for(const k of ['b','v','c','k','l'])for(const id in S.w[k])Net.emit('obj',k,id,S.w[k][id]);}

/* ---------------- 營火 ---------------- */
/* 溫度沿用第二版：火力看同時在燒幾根柴，營火最高約 700 °C。燒得比第二版慢，隔壁島才來得及看到煙 */
const FIRE={G:105,burn:6,cap:700,life:150};
function fireStep(f,dt){if(f.lit){const b=Math.min(FIRE.burn,f.fuel);f.fuel-=dt*Math.max(b,3)/FIRE.life;if(f.fuel<.4){f.fuel=0;f.lit=0;f.out=1;}}
 const Te=f.lit?Math.min(FIRE.cap,25+FIRE.G*Math.min(FIRE.burn,f.fuel)):25;f.T+=(Te-f.T)*(1-Math.exp(-dt/(f.lit?4:9)));}
function fireNow(o){const r=o.rec,t=Net.now();if(!o.st)o.st={fuel:r.fuel,T:r.T0,lit:r.lit,at:r.t0};const s=o.st;let left=Math.min(3600,(t-s.at)/1000);s.at=t;while(left>0){const d=Math.min(1,left);fireStep(s,d);left-=d;if(!s.lit&&s.T<26)break;}return s;}
const fireStr=(o,s,smk)=>[o.x,o.y,+s.fuel.toFixed(2),Math.round(Net.now()),Math.round(s.T),s.lit?1:0,Math.round(smk)].join(',');
async function changeFire(o,fn){return Net.change('b',o.id,recStr(o),v=>{const q=String(v).split(',').map(Number),tmp={x:q[0],y:q[1],rec:{fuel:q[2],t0:q[3],T0:q[4],lit:q[5],smk:q[6]}},s=fireNow(tmp),x={fuel:s.fuel,T:s.T,lit:s.lit,smk:q[6]};if(fn(x)===false)return undefined;return fireStr(o,x,x.smk);});}
const recStr=o=>[o.x,o.y,o.rec.fuel,o.rec.t0,o.rec.T0,o.rec.lit,o.rec.smk].join(',');

/* ---------------- 火爐面板：反應、溫度、失敗的觀察全部用第二版的模型（C.fireTick、C.fireSummary） ---------------- */
/* 營火大家共用：溫度由世界裡的柴堆決定。陶窯、鼓風爐一次一個人操作，別人看得到火光，要等他用完 */
const WET=['cabbage','fiber'],icon=id=>C.ITEMS[id]?C.ico(id):`<span class="ic">${ITEMS[id].ic}</span>`,nameOf=id=>(ITEMS[id]||C.ITEMS[id]||{n:id}).n;
const ST={kiln:{n:'陶窯',model:()=>kilnModel(),r:1.05},table:{n:'實驗桌',model:()=>tableModel(),r:.85},furnace:{n:'鼓風爐',model:()=>furnaceModel(),r:.95},hut:{n:'草棚',model:()=>hutModel(),r:1.35,house:1},cabin:{n:'木屋',model:()=>cabinModel(),r:1.45,house:1},brickhouse:{n:'磚瓦屋',model:()=>brickModel(),r:1.6,house:1,dry:1},blast:{n:'高爐',model:()=>blastModel(),r:1.15},wheel:{n:'水車',model:()=>wheelModel(),r:1.2},rod:{n:'避雷針',model:()=>rodModel(),r:.9},radio:{n:'無線電發報機',model:()=>radioModel(),r:1.1}};
const stStr=(o,user,until,lit)=>o.type+':'+[o.x,o.y,(+o.rot).toFixed(2),user,Math.round(until),lit?1:0,o.lab||0].join(',');
let FS=null;   /* 正在用的火爐：{o,f,shared,peak…} */
/* 離開以後爐子還是熱的，慢慢涼下來；一會兒再回來，不必從頭燒起 */
const HEAT=new Map(),warm=k=>{const h=HEAT.get(k);return h?25+(h.T-25)*Math.exp((h.t-performance.now())/60000):25;};
/* 從屋裡打開的東西，關掉以後回到屋裡 */
function houseBack(){const o=homeSt&&things.get('b'+homeSt.id);if(playing&&o&&ST[o.type]&&ST[o.type].house)houseCard(o);}
async function fireCard(o,as){SFX.ui();const shared=o.kind==='fire',FT=shared?'campfire':as||o.type;if(!shared){if(o.until>Net.now()&&o.user!==mySlot())return toast(((Net.members[o.user]||{}).n||'同伴')+'正在用這座'+ST[o.type].n+'。等他用完，或在旁邊自己蓋一座。');if(!(await lockSt(o,40000)))return toast('有人搶先一步，等一下再用。');}
 sortReset();FS={o,shared,n:shared?'營火':as==='still'?'蒸餾器':ST[o.type].n,fk:new Set(),f:C.newFire(FT,!!as),key:'',res:[],lockT:performance.now()+15000};if(FT==='still')FS.f.cond=!!S.cond;if(!shared)FS.f.T=FS.f.peak=warm(FT+o.id);if(shared){const s=fireNow(o);FS.f.T=s.T;FS.f.fuel.wood=s.fuel;}
 openModal('<div id="fp"></div>',()=>{const x=FS;if(!x.shared)HEAT.set(x.f.type+x.o.id,{T:x.f.T,t:performance.now()});finishFire(true);FS=null;document.body.classList.remove('side');if(!x.shared&&things.has('b'+x.o.id))Net.put('b',x.o.id,stStr(x.o,0,0,0));if(as==='still')houseBack();});document.body.classList.add('side');drawFire();}
const lockSt=(o,ms)=>Net.change('b',o.id,stStr(o,o.user,o.until,o.on),v=>{const q=String(v).split(':')[1].split(',').map(Number);if(q[4]>Net.now()&&q[3]!==mySlot())return undefined;return stStr(o,mySlot(),Net.now()+ms,FS&&FS.f.lit);});
const inPan=()=>Object.keys(FS.f.charge).filter(k=>FS.f.charge[k]>=.5),fuelSum=f=>C.FUELS.reduce((a,k)=>a+f.fuel[k],0);
function drawFire(){findKeep(drawFire0);}
function drawFire0(){const {o,f,shared}=FS||{};if(!FS)return;if(!things.has('b'+o.id))return closeModal();const s=shared?fireNow(o):null,d=C.STN[f.type],lit=shared?s.lit:f.lit,fu=shared?s.fuel:fuelSum(f);
 FS.fk=FS.fk||new Set();const fuels=(shared?['wood']:C.FUELS).filter(k=>S.inv[k]>0||FS.fk.has(k));fuels.forEach(k=>FS.fk.add(k));const can=Object.keys(S.inv).filter(id=>S.inv[id]>0&&!C.GAS.has(id)),P0=inPan();
 $('fp').innerHTML=`<h2><span>${FS.n}</span><button class="x" data-act="close">${f.type==='still'?'回到屋裡':'關閉'}</button></h2>${LABART&&f.type==='still'?'<canvas id="sa" class="art" style="aspect-ratio:400/226" role="img" aria-label="蒸餾裝置：'+(f.cond?'燒瓶接著冷凝管和接收瓶':'只有燒瓶，沒有接冷凝管')+'"></canvas>':''}<div class="gauge"><i id="gT"></i></div><div class="two"><div><b id="tT"></b></div><div id="tF"></div></div><div id="seen" aria-live="polite"></div>
 <div class="row"><button class="btn warn" data-fire="light" ${!lit&&fu>=1?'':'disabled'}>${lit?'燃燒中':'點火'}</button>${d.bellows?!shared&&autoAir(o)?`<span class="wind">${autoAir(o)}</span>`:`<button class="btn air" data-fire="blow">踩風箱</button>${!shared&&S.abil.motor?'<span class="muted">這座島上沒有水力發電機，電動鼓風機轉不動。</span>':''}`:''}${fuels.map(k=>`<span class="pairb"><button class="btn" data-fire="add:${k}:1" ${S.inv[k]>0?'':'disabled'}>添 1 ${nameOf(k)}</button><button class="btn alt" data-fire="add:${k}:4" ${S.inv[k]>3?'':'disabled'}>4</button></span>`).join('')||'<span class="muted">背包裡沒有燃料。</span>'}${f.type==='still'?`<button class="btn alt" data-fire="cond">冷凝管：${f.cond?'接上了':'沒有接'}</button>`:''}${canFast()?`<button class="btn alt" data-fire="fast" aria-pressed="${!!FS.fast}">${FS.fast?'⏩ 加速中 6 倍（按一下恢復）':'⏩ 加速'}</button>`:''}</div>
 <div class="lab">${shared?'火上':f.type==='kiln'?'窯室（隔絕空氣）':f.type==='still'?'燒瓶':'爐料'}</div>${P0.length?`<div class="opts">${P0.map(id=>`<button class="opt" data-fire="back:${id}">${icon(id)} ${nameOf(id)} ×${Math.round(f.charge[id])}</button>`).join('')}</div>`:'<p class="muted" style="margin:0">空的。從下面放東西進去，也可以一次放好幾種。</p>'}<p id="panT" class="muted"></p><div id="fres"></div>
 ${Object.keys(f.did).length||P0.length?'<div class="row"><button class="btn" data-fire="out">全部拿出來</button></div>':''}
 <div class="lab">放進去</div>${can.length?sortBar('lab')+sortList(can,'lab',id=>`<button class="opt" data-pan="${id}">${icon(id)} ${nameOf(id)} ×${S.inv[id]}</button>`):'<span class="muted">背包是空的。</span>'}<p id="tried" class="muted">${Object.keys(f.did).length?'':triedText(P0,FS.n)}</p>
 ${shared&&!s.lit&&s.T<60&&s.fuel<.4?'<button class="link" data-fire="clear">把這堆營火清掉</button>':''}`;showRes();drawSeen();fireTickUI(0);stillArt();}
const triedText=(ids,w)=>{if(!ids.length)return '';const k=ids.slice().sort().join('+'),l=(S.log||[]).filter(l=>l.k===k&&l.w===w)[0];return l?'📓 試過了：'+l.r+(l.T!=null&&w!=='實驗桌'?'（最高 '+l.T+' °C）':''):'';};
function showRes(){if($('fres'))$('fres').innerHTML=FS.res.slice(-2).map(r=>entry(r)).join('');}
const entry=r=>`<div class="page ${r.kind==='obs'?'':'ok'}"><b>${r.name}</b> <span class="kd">${C.KIND[r.kind]}</span><br>${r.eq?`<span class="eq">${C.fh(r.eq)}</span><br>`:r.eqx?`<span class="eq">${r.eqx}</span><br>`:''}${r.phen}<br><span class="why">${r.use}</span>${r.note?`<br><span class="muted">${r.note}</span>`:''}</div>`;
let fAcc=0;
/* 加速（第二版的「快轉」，6 倍）：陶窯以上、一次一個人用的爐子才有；營火是大家共用的，不能加速。
   正在進行的反應全部都成功做過才能按，燃料照比例多燒。風箱還是要自己踩，節奏和平常一樣；有水車或電動鼓風機才不用踩。
   出現還沒做過的反應、或成品自己接著起反應，就回到正常速度 */
const FAST=6,going=()=>C.eligible(FS.f).filter(r=>!(r.needs&&!S.abil[r.needs])&&!(r.pot&&!S.abil.pottery)).map(r=>r.id).concat(FS.f.type==='kiln'&&FS.f.charge.plank>=1?['charcoal']:[]);
const canFast=()=>{if(FS.shared||!FS.f.lit)return false;const L=going();return L.length>0&&L.every(id=>S.found[id]);};
function fastTick(f,d,ev){let n=1;for(;FS.fast&&n<FAST;n++){const L=canFast()?going():[];if(!L.length)break;if(L.some(id=>!FS.fast.includes(id))){FS.fast=null;FS.key='';break;}
  const bell=f.bell;ev.push(...C.fireTick(f,d,S));f.bell=bell;}return n;}
function fireTickUI(dt){if(!FS||!$('gT'))return;const {o,f,shared}=FS;if(!shared&&autoAir(o))f.bell=Math.max(f.bell||0,.95);fAcc+=dt;if(dt&&fAcc<.1)return;const d=fAcc;let d1=d;fAcc=0;
 if(shared){const s=fireNow(o),was=FS.last==null?s.fuel:FS.last;if(was>s.fuel)f.burned+=was-s.fuel;FS.last=s.fuel;for(const k of C.FUELS)f.fuel[k]=0;f.fuel.wood=s.fuel;f.lit=!!s.lit;f.T=s.T;}
 if(d){const T=f.T,ev=C.fireTick(f,d,S);d1=d*fastTick(f,d,ev);if(shared){const s=fireNow(o);f.T=s.T;f.fuel.wood=s.fuel;f.lit=!!s.lit;f.peak=Math.max(FS.pk||25,s.T);FS.pk=f.peak;}
  for(const e of ev){if(e.t==='react'){FS.res=FS.res.filter(r=>r!==e.r);FS.res.push(e.r);(FS.now=FS.now||new Set()).add(e.r);e.isNew?SFX.discover():SFX.react();see(nowOnly(e.r.phen),'r_'+e.r.id);if(e.isNew)toast('📓 筆記多了一頁：'+e.r.name);FS.key='';}if(e.t==='out'&&!shared){SFX.out();toast('火熄了。');FS.key='';}}
  if(shared&&f.lit&&f.T>=150&&!FS.smoked){const w=WET.filter(k=>f.charge[k]>0);if(w.length){FS.smoked=1;const n=w.reduce((a,k)=>a+f.charge[k],0);learn('obs_smoke');toast('冒出又濃又白的煙。');changeFire(o,x=>{x.smk=Net.now()+60000+20000*Math.min(6,n);});}}}
 burnPlank(d1);observe(d);
 if(!shared&&performance.now()>FS.lockT){FS.lockT=performance.now()+15000;lockSt(o,40000);}
 const T=Math.round(f.T),top=C.STN[f.type].scale,fu=fuelSum(f);$('gT').style.width=Math.min(100,T/top*100)+'%';$('tT').textContent=(LABART&&f.type==='still'?'爐火 ':'')+T+' °C';$('tF').textContent=f.lit?'燃料剩 '+fu.toFixed(1)+(fu<2?'，快熄了':''):fu>=1?'燃料 '+fu.toFixed(0)+'，還沒點火':'沒有燃料';
 const P0=inPan();$('panT').textContent=P0.length&&f.peak>30?(LABART&&f.type==='still'?'爐火':'')+'最高燒到 '+Math.round(f.peak/10)*10+' °C':'';
 const k=[f.lit?1:0,canFast(),fu>=1,T<60,P0.map(i=>i+Math.round(f.charge[i])).join()].join('|');if(k!==FS.key&&!findIme){FS.key=k;const y=$('modal').scrollTop;drawFire();$('modal').scrollTop=y;}}
/* 碎木條也是木頭：通風的火裡會燒光、讓火旺一點；窯室裡隔絕空氣，會悶成木炭。不提醒，燒了就沒了 */
function burnPlank(d){const {o,f,shared}=FS,n=f.charge.plank||0;if(!d||!(n>=1)||!f.lit||f.T<280){FS.pt=0;return;}FS.pt=(FS.pt||0)+d;if(FS.pt<2)return;FS.pt=0;f.charge.plank=n-1;FS.burnt=1;if(f.type==='kiln'){f.out.charcoal=(f.out.charcoal||0)+.5;f.made.charcoal=1;(FS.now=FS.now||new Set()).add(C.RMAP.charcoal);if(!S.found.charcoal)learn('charcoal');return;}if(f.type==='still')return;SFX.react();if(shared)changeFire(o,x=>{x.fuel+=.4;});else f.fuel.wood+=.4;FS.key='';}
function note(ids,w,T,ok,txt){S.log=S.log||[];const k=[].concat(ids).slice().sort().join('+');T=T==null?null:Math.round(T/10)*10;let l=S.log.find(l=>l.k===k&&l.w===w&&l.ok===ok);if(l){l.c++;if(T==null||T>=l.T){l.T=T;l.r=txt;}S.log.splice(S.log.indexOf(l),1);}else l={k,w,T,ok,r:txt,c:1};S.log.unshift(l);S.log=S.log.slice(0,120);}
function give(id,n){if(n>0)S.inv[id]=Math.min(BAGCAP,(S.inv[id]||0)+n);}
/* 拿出來：先結算「哪些沒反應、為什麼」，記進筆記，再把東西放回背包 */
/* 還沒拿出來的材料也跟著存檔，斷線或關掉網頁都不會不見 */
function panSave(){if(!FS){delete S.pan;return;}const f=FS.f,p={},add=(k,n)=>{if(n>=1)p[k]=(p[k]||0)+Math.floor(n);};for(const k in f.charge)add(k,f.charge[k]);for(const k in f.out)add(k,f.out[k]);if(!FS.shared)for(const k of C.FUELS)add(k,f.fuel[k]);S.pan=p;}
/* 沒煉成時，碳只會用掉和礦石一樣多的份數，多放的要還給玩家（第二版會整批燒掉） */
const COALS=['charcoal','coke','coal'];
function spared(f,go){const pre={},ore=Object.keys(f.charge).filter(k=>!COALS.includes(k)&&!C.LIQ.has(k)).reduce((a,k)=>a+Math.floor(f.charge[k]||0),0);COALS.forEach(k=>pre[k]=f.charge[k]||0);const r=go();COALS.forEach(k=>{if(pre[k]>=1&&!(f.charge[k]>=1))f.charge[k]=Math.max(0,pre[k]-Math.max(1,ore));});return r;}
const summary=f=>spared(f,()=>C.fireSummary(f,S));
function finishFire(quiet){if(!FS)return;const {o,f,shared}=FS,w=FS.n,ids=FS.put||[],T=f.peak,did=Object.keys(f.did);if(shared)for(const k of C.FUELS)f.fuel[k]=0;
 const had=ids.length>0,made=f.made,sum=had?summary(f):{obs:[],hints:[],why:[]},keep=!shared&&!quiet?{fuel:{...f.fuel},lit:f.lit,bell:f.bell,sulf:f.sulf}:null;if(keep)for(const k of C.FUELS)f.fuel[k]=0;const got=C.fireCollect(f,S),again=n=>{n.T=n.peak=f.T;n.cond=f.cond;if(keep){n.fuel=keep.fuel;n.lit=keep.lit;n.bell=keep.bell;n.sulf=keep.sulf;}return n;};if(!had){FS.f=again(C.newFire(f.type,f.indoor));FS.log=[];FS.saw=null;FS.why=null;return;}
 const why0=(FS.why||[]).join('；');FS.why=null;FS.log=[];FS.saw=null;FS.dw={};const burnt=FS.burnt&&!(f.type==='kiln');FS.burnt=0;const rs=[...(FS.now||[])],good=rs.filter(r=>r.kind!=='obs'),txt=burnt&&!good.length&&!sum.obs.length?'碎木條燒光了，只剩一點灰。':good.length?good.map(r=>r.name).join('、'):sum.obs.length?sum.obs.map(x=>x.r.phen).join(''):[...rs.filter(r=>r.kind==='obs').map(r=>r.phen),...(why0?[why0]:[]),...sum.why,...sum.hints.map(h=>h.replace(/^[^：]*：/,''))].join('；')||'沒有明顯變化';
 note(ids,w,T,good.length?1:0,txt.slice(0,90));const L=Object.keys(got).filter(k=>got[k]>0&&!(C.FUELS.includes(k)&&!ids.includes(k)&&!made[k]));
 for(const x of sum.obs)if(x.isNew){SFX.discover();}
 toast(good.length?'拿出 '+L.map(k=>nameOf(k)+' ×'+got[k]).join('、'):txt.length>60?txt.slice(0,58)+'…':txt);
 if(good.length)for(const x of sum.obs)toast(x.r.phen);
 FS.f=again(C.newFire(f.type,f.indoor));FS.put=[];FS.now=null;FS.pk=0;FS.smoked=0;FS.last=null;FS.res=quiet?[]:[...good,...sum.obs.map(x=>x.r)];gotAbil();progress();store();}
/* 第二版的能力（燒陶、用火……）和第三版的目標互通 */
function gotAbil(){if(S.found.pottery)S.abil.pottery=true;}

/* ---------------- 實驗桌 ---------------- */
let mixSel=[],mixRes=null,mixIn=false,mixAt='table';
function tableCard(indoor,at){mixIn=!!indoor;mixAt=at||'table';SFX.ui();mixSel=[];mixRes=null;mixFx=null;sortReset();openModal('<div id="mp"></div>',()=>{mixFx=null;if(mixIn)houseBack();});drawMix();}
function drawMix(){findKeep(drawMix0);}
function drawMix0(){mixSel=mixSel.filter(id=>S.inv[id]>0);const can=Object.keys(S.inv).filter(id=>S.inv[id]>0&&C.ITEMS[id]),R=mixFx?null:mixRes;
 $('mp').innerHTML=head(mixAt==='cell'?'電解槽':'實驗桌')+(mixAt==='cell'||!LABART?'':'<canvas id="ma" class="art" style="aspect-ratio:420/158" role="img" aria-label="實驗桌的桌面"></canvas>')+`<p class="muted" style="margin:0 0 8px">${mixAt==='cell'?'把東西放進槽裡，兩根電極通上電。'+(S.hydro?'接著水力發電機。':S.pile?(S.pile.dan?'丹尼耳電池':'伏打堆')+' '+S.pile.n+' 層，還能用 '+S.pile.life+' 次。':''):'選 1 到 3 樣東西：可以混合、溶解、研磨，也可以加水。'}</p>${mixSel.length?`<div class="picked">${mixSel.map(id=>`<button class="opt" data-mix="${id}" aria-pressed="true" aria-label="拿掉${nameOf(id)}">${icon(id)} ${nameOf(id)} ✕</button>`).join('')}</div>`:''}
 <div class="row"><button class="btn" data-act="mixgo" ${mixSel.length&&!mixFx?'':'disabled'}>動手試試</button><button class="btn alt" data-mix="clear" ${mixSel.length?'':'disabled'}>重選</button><span class="muted">${triedText(mixSel,mixAt==='cell'?'電解槽':'實驗桌')}</span></div>${R?R.err?`<p class="err">${R.err}</p>`:R.r?entry(R.r)+(R.lost?`<p class="muted">浪費掉了：${R.lost.map(nameOf).join('、')}</p>`:Object.keys(R.r.out).length?`<p><b>得到 ${Object.keys(R.r.out).map(k=>nameOf(k)+' ×'+R.r.out[k]).join('、')}</b></p>`:''):`<div class="page">沒有觀察到明顯的變化。${R.lost?'<br>'+R.lost.map(nameOf).join('和')+'混在一起，已經分不開了。':''}<br><span class="muted">看不出變化，不代表現實中一定沒有反應。</span></div>`:''}<div class="lab">背包裡的材料</div>${can.length?sortBar('lab')+sortList(can,'lab',id=>`<button class="opt" data-mix="${id}" aria-pressed="${mixSel.includes(id)}">${icon(id)} ${nameOf(id)} ×${S.inv[id]}</button>`):'<p class="muted">背包裡沒有可以實驗的東西。</p>'}`;}
function mixGo(){if(!mixSel.length||mixFx)return;if(mixAt==='cell'&&homeSt)pileIn(things.get('b'+homeSt.id)||homeSt);const ids=mixSel.slice(),L0=mixAt==='cell'&&labOf(homeSt).life,R=mixRes=C.mixReact(S,ids,mixAt,mixIn);if(mixAt==='cell'&&S.pile&&S.pile.life<L0)labAdd(homeSt,q=>{q.life=Math.max(0,q.life-1);});if(!R.err){const r=R.r;note(ids,mixAt==='cell'?'電解槽':'實驗桌',null,r&&r.kind!=='obs'?1:0,r?(r.kind==='obs'?r.phen.slice(0,80):r.name):'沒有觀察到明顯的變化');}gotAbil();store();const r=R.r;mixPlay(ids,R,()=>{if(R.err)SFX.deny();else if(r){if(r.boom)SFX.boom();else if(r.hot)SFX.hiss();R.isNew?SFX.discover():SFX.react();}else SFX.ui();progress();if(!$('mp'))return;drawMix();$('modal').scrollTop=0;const e=$('mp').querySelector('.page,.err');if(e)e.scrollIntoView({block:'nearest'});});if(mixFx)drawMix();}

/* ---------------- 做東西 ---------------- */
const MAKE=[
 {id:'axe',ic:'🪓',n:'石斧',show:()=>S.known.flake,done:()=>S.tool.axe,need:{flake:1,plank:1,fiber:2},d:'用藤蔓把石片緊緊綁在木柄上。'},
 {id:'hammer',ic:'🔨',n:'石鎚',show:()=>S.tool.axe&&(S.known.broke||Object.keys(S.seen||{}).length>1||S.known.hardrock),done:()=>S.tool.hammer,need:{stone:2,plank:1,fiber:2},d:'把又重又鈍的石頭綁在木柄上，靠重量敲開岩石。'},
 {id:'fire',ic:'🔥',n:'營火',show:()=>S.tool.axe,need:{wood:3},d:'在面前的空地上把木頭堆起來。堆好以後，再走過去添柴、點火。'},
 {id:'raft',ic:'🛶',n:'木筏',show:()=>got('evap'),need:{wood:8,fiber:4,salt:2,ceramic:1},d:'要在沙灘上造。鹽用來醃糧食，陶罐用來裝淡水。可以坐兩個人。'},
 {id:'sail',ic:'⛵',n:'帆船',show:()=>S.abil.bronze_tools,need:{wood:10,fiber:6,bronze:2},d:'要在沙灘上造。比木筏快得多，浪大的海也過得去，可以坐四個人。'},
 {id:'motorboat',ic:'🛥️',n:'柴油動力船',show:()=>S.abil.iron_tools&&got('fraction'),need:{wood:10,steel:4,copper:3,fueloil:2},d:'要在沙灘上造。引擎燒柴油，跑得比任何帆船都快；沒油的時候只能慢慢划。可以坐六個人。'},
 {id:'airship',ic:'🛩️',n:'飛船',show:()=>S.abil.motor&&(S.inv.aluminum>0||got('hall')),need:{aluminum:4,fiber:16,h2:8,copper:2},d:'鋁做的骨架又輕又堅固，氣囊灌滿氫氣，靠電動機（馬達）推著走，不必燒任何東西。千萬別讓火靠近。可以坐四個人。'},
 {id:'gaslamp',ic:'🏮',n:'沼氣燈',show:()=>S.inv.methane>0&&got('glass'),done:()=>S.abil.gaslamp,need:{methane:3,glass:1,copper:1},d:'玻璃罩裡一朵安靜的藍色火焰。帶在身上，天黑也看得清楚。'},
 {id:'balloon',ic:'🎈',n:'熱氣球',show:()=>S.abil.scope||curIsl===9,need:{fiber:12,wood:4,ceramic:1},d:'纖維織成的大氣囊，底下吊著陶火盆。把空氣燒熱就飛得起來，飛行時會一直燒掉背包裡的木炭或木頭。可以坐兩個人。'},
 {id:'ship',ic:'🚢',n:'遠洋帆船',show:()=>S.abil.compass,need:{wood:12,fiber:6,iron:4},d:'要在沙灘上造。船身用熟鐵加固，再大的浪也打不翻，可以坐六個人。'},
 ...['kiln','table','furnace','blast','brickhouse','wheel','rod','mask','scope','motor','radio','bronze_tools','hut','cabin','iron_tools','compass'].map(id=>{const b=C.BMAP[id],D5={wheel:'要蓋在有流水的地方。流水推著輪子轉，附近的鼓風爐和高爐就不用自己踩風箱。',mask:'一層活性碳、一層布，加上玻璃護目鏡。',scope:'兩片透鏡裝在圓筒的兩端。遠方看不清楚的東西，會被拉到眼前。',motor:'把發電機倒過來用：線圈通了電，在磁鐵旁邊自己轉起來。做好後隨身帶著，只要那座島上有水力發電機，鼓風爐和高爐離河再遠也會自己鼓風。',rod:'一根高高的鐵桿，用銅線接到地下，銅線在底下繞成一圈一圈。',radio:'線圈和天線把電火花變成看不見的波送出去；方鉛礦和酒石晶體，把回來的波變成聽得見的聲音。'}[id];return{id,ic:b.icon,n:b.n,v2:b,show:()=>b.req.every(q=>C.hasReq(S,q))&&(id==='hut'?S.known.fire:id==='brickhouse'?S.abil.iron_tools:id==='rod'?S.seen[8]:id==='scope'?got('lens'):id==='motor'?S.inv.aluminum>0||S.inv.magnet>0:id==='radio'?got('rochelle')&&S.inv.galena>0||has('radio'):id==='iron_tools'?got('forge'):id==='compass'?got('forge')&&S.known.r_magnetite:true),done:()=>b.craft&&S.abil[b.grant],need:b.need,d:id==='cabin'?'有了金屬工具，才能把原木削平、開出榫頭接起來。屋裡有倉庫和室內實驗桌，還能裝蒸餾器。':id==='brickhouse'?'燒過的磚瓦不怕火也不怕雨，用灰泥黏起來。屋裡夠乾燥，可以放怕受潮的電學器材。':D5||b.d};})];
const enough=m=>Object.keys(m.need).every(k=>(S.inv[k]||0)>=m.need[k]);
function makeCard(){SFX.ui();const L=MAKE.filter(m=>m.show()&&!(m.done&&m.done()));openModal(head('做東西')+(L.length?L.map(m=>`<div class="item mk"><span class="ic">${m.ic}</span><div style="flex:1"><b>${m.n}</b><br>${m.d}<br>${Object.keys(m.need).map(k=>`<span class="nd ${(S.inv[k]||0)>=m.need[k]?'ok':'no'}">${nameOf(k)} ${S.inv[k]||0}／${m.need[k]}</span>`).join('')}</div><button class="btn" data-make="${m.id}" ${enough(m)?'':'disabled'}>做</button></div>`).join(''):'<p>還沒想到能做什麼。先試試手邊的東西。</p>'));}
async function make(id){const m=MAKE.find(m=>m.id===id);if(!m||!enough(m))return;const pay=()=>{for(const k in m.need)S.inv[k]-=m.need[k];};
 if(id==='axe'){pay();S.tool.axe=1;SFX.done();closeModal();setHero(heroLk);toast('石斧做好了！');learn('axe');}
 else if(id==='hammer'){pay();S.tool.hammer=1;SFX.done();closeModal();toast('石鎚做好了，敲得開岩石。');}
 else if(m.v2&&m.v2.craft){pay();S.abil[m.v2.grant]=true;if(m.v2.entry)learn(m.v2.entry);SFX.done();closeModal();toast(m.n+(id==='motor'?'做好了！隨身帶著，到有水力發電機的島上就會自動鼓風。':'做好了！'));}
 else if(id==='wheel')return makeWheel(m,pay);else if(id==='rod'&&islandAt(P.x,P.y)!==8)return toast('這裡的天空很安靜。要立在雷打個不停的地方。');else if(id==='radio'&&islandAt(P.x,P.y)===9)return toast('四周都是斷崖，就算有船來了也靠不了岸。換一座島。');
 else if(id==='gaslamp'){pay();S.abil.gaslamp=true;learn('tech_gaslamp');SFX.done();closeModal();toast('沼氣燈亮了。');}
 else if(id==='airship'){if(B)return toast('要在陸地上才能做。');const p=spotNear(1.5);if(!p)return toast('這裡太擠了，找一塊空一點的地方。');closeModal();pay();if(!(await Net.put('v',newId(),[6,p.x,p.y,(P.ang||0).toFixed(2)].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();S.known.b_airship=1;learn('tech_airship');toast('飛船做好了。走過去就能上吊艙。');}
 else if(id==='balloon'){if(B)return toast('要在陸地上才能做。');const p=spotNear(1.5);if(!p)return toast('這裡太擠了，找一塊空一點的地方。');closeModal();pay();if(!(await Net.put('v',newId(),[4,p.x,p.y,(P.ang||0).toFixed(2)].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();S.known.b_balloon=1;learn('tech_balloon');toast('熱氣球做好了。走過去就能上吊籃。');}
 else if(m.v2){if(B)return toast('要在陸地上才能蓋。');const p=spotNear(1.5);if(!p)return toast('這裡太擠了，找一塊空一點的地方。');closeModal();pay();standTrees(p.x,p.y,id);if(!(await Net.put('b',newId(),id+':'+[p.x,p.y,(P.ang+Math.PI).toFixed(2),0,0,0].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();if(m.v2.entry)learn(m.v2.entry);toast(m.n+'蓋好了，大家都可以用。');}
 else if(id==='fire'){if(B)return toast('在船上不能生火。');const p=spotNear();if(!p)return toast('這裡太擠了，找一塊空一點的地方。');closeModal();pay();if(!(await Net.put('b',newId(),[p.x,p.y,0,Math.round(Net.now()),25,0,0].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.place();S.known.fire=1;toast('木頭堆好了。再放柴進去，就能點火。');}
 else if(id==='raft'||id==='sail'||id==='ship'||id==='motorboat'){const p=seaSpot();if(!p)return toast('要站在沙灘上、靠近海的地方才能造船。');closeModal();pay();if(!(await Net.put('v',newId(),[id==='motorboat'?5:id==='ship'?3:id==='sail'?2:1,p.x,p.y,(P.ang||0).toFixed(2)].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();if(id==='motorboat'){S.known.b_engine=1;learn('tech_engine');}else if(id==='ship'){S.abil.ship=true;learn('tech_ship');}else if(id==='sail'){S.abil.sail=true;learn('tech_sail');}else{S.known.raft=1;S.abil.raft=true;learn('tech_raft');}toast(m.n+'下水了，停在岸邊。走過去就能上船。');}
 progress();store();}
function spotNear(R){for(const r of R?[1.9,2.3,2.8]:[1.4,1.8,2.2])for(let i=0;i<10;i++){const a=P.ang+(i%2?1:-1)*Math.ceil(i/2)*.62,x=+(P.x+Math.sin(a)*r).toFixed(1),y=+(P.y+Math.cos(a)*r).toFixed(1);if(!free(x,y)||Math.hypot(x-LIB.x,y-LIB.y)<6.2||Math.hypot(x-TOWER.x,y-TOWER.y)<4)continue;const t=Net.now();if(nodes.some(n=>n.ready<=t&&Math.hypot(n.x-x,n.y-y)<(R?1.35:.9))||(R&&!(free(x+.8,y)&&free(x-.8,y)&&free(x,y+.8)))||[...things.values()].some(o=>Math.hypot(o.x-x,o.y-y)<(R||o.kind==='st'?2.3:1.6)))continue;return{x,y};}return null;}
/* 大浪只擋「從外面開進去」；人已經在裡面時，再小的船也出得去，不會困在島上 */
const seaOK=(x,y,r,any)=>{if(B&&!any){const o=myBoat();if(o&&o.r<3){const k=seaRank(x,y);if(k>o.r&&k>seaRank(P.x,P.y))return false;}else if(o&&seaRank(x,y)===9&&seaRank(P.x,P.y)!==9)return false;}for(const q of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(tileAt(x+q[0],y+q[1])!==SEA)return false;return x>5&&y>5&&x<W-5&&y<H-5;};
function seaSpot(){let b=null,bd=6.5;for(let dy=-7;dy<=7;dy+=.5)for(let dx=-7;dx<=7;dx+=.5){const d=Math.hypot(dx,dy);if(d>=bd)continue;const x=+(P.x+dx).toFixed(1),y=+(P.y+dy).toFixed(1);if(!seaOK(x,y,.8)||[...things.values()].some(o=>o.kind==='boat'&&Math.hypot(o.x-x,o.y-y)<2.4))continue;bd=d;b={x,y};}return b;}

/* 兩塊石頭互敲：敲幾下才裂開，偶爾碎成渣 */
let knock=0;
function knap(){if(P.act||modalOpen||B)return;if((S.inv.stone||0)<2)return toast('要兩塊石頭才能互敲。');const t=performance.now();goTo=null;todo=null;P.act=t+330;P.mov=false;SFX.rock();sparks(P.x+Math.sin(P.ang)*.45,hAt(P.x,P.y)+.75,P.y+Math.cos(P.ang)*.45);if(++knock<3+Math.floor(Math.random()*2))return;knock=0;SFX.crack();S.inv.stone--;
 if(S.known.flake&&Math.random()<.18){note('stone','互敲',null,0,'碎成小碎塊，沒有銳利的邊緣');toast('石頭碎成一堆小碎塊，沒有能用的。再試一塊。');}else{give('flake',2);learn('flake');toast('石頭裂開了，得到 2 片石片。邊緣很利，可以割東西。');}progress();store();}

/* ---------------- 船 ---------------- */
let B=null;const CAP={1:2,2:4,3:6,4:2,5:6,6:4},BN={1:'木筏',2:'帆船',3:'遠洋帆船',4:'熱氣球',5:'柴油動力船',6:'飛船'},BV={1:SPEED.raft,2:SPEED.sail,3:SPEED.ship,4:SPEED.balloon,5:SPEED.engine,6:SPEED.airship},SEATS={1:[[0,.35],[0,-.55]],2:[[0,-1.15],[-.35,-.2],[.35,-.2],[0,1.05]],3:[[0,-2.1],[-.5,-.2],[.5,-.2],[-.5,.6],[.5,.6],[0,2.1]],4:[[-.22,0],[.24,.05]],5:[[0,-.3],[-.5,.5],[.5,.5],[-.5,1.3],[.5,1.3],[0,2.2]],6:[[0,.85],[-.3,.1],[.3,.1],[0,-.7]]};
const boatV=()=>{const o=myBoat();return o?o.r===5&&!oilLeft()?3:BV[o.r]:SPEED.raft;},mateV=k=>{for(const [id,m] of riders)if(m[k]!=null){const o=things.get('v'+id);if(o)return BV[o.r];}return SPEED.raft;};
const deepAt=(x,y,r)=>{const k=seaRank(x,y);return k>r&&k>seaRank(P.x,P.y);};
/* 小船靠近大浪的海：越近越慢，最後被推回來 */
const rough=()=>{const o=myBoat();if(!o||o.r>2)return 1;const k=seaRank(P.x,P.y);if(k>o.r)return 1;const d=Math.min(o.r<2?-seaSd(SEA2,P.x,P.y):99,-seaSd(SEA3,P.x,P.y));return d<10?.4+.06*Math.max(0,d):1;};let boatStill=0,boatSaveT=0;
const seats=id=>Object.entries(riders.get(id)||{}).map(([k,t])=>[+k,t]).filter(([k])=>k===mySlot()||Net.others.has(k)).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
const mySlot=()=>Net.mode==='online'?Net.slot:0,helmOf=id=>{const s=seats(id);return s.length?s[0]+1:0;},iSteer=()=>!!B&&helmOf(B)===mySlot()+1,myBoat=()=>B?things.get('v'+B):null;
Net.on.riders=(id,v)=>{if(v===null)riders.delete(id);else riders.set(id,v);if(B===id&&!(v&&v[mySlot()])&&Net.connected&&!Net.riding)B=null;};
async function board(o){if(B||P.act)return;if(o.r===4&&!seats(o.id).length&&!hasFuel())return toast('火盆是空的。要帶木炭或木頭才飛得起來。');if(seats(o.id).length>=(CAP[o.r]||2))return toast('船滿了，坐不下。');P.act=performance.now()+300;if(!(await Net.ride(o.id,Math.round(Net.now()))))return toast('連線中斷了，沒有上船。');if(seats(o.id).length>(CAP[o.r]||2)){Net.unride();return toast('船滿了，坐不下。');}
 B=o.id;S.bt=B;P.x=o.x;P.y=o.y;P.ang=o.a||0;goTo=null;todo=null;boatStill=performance.now();SFX.place();S.known.sail=1;toast(iSteer()?o.r===6?'螺旋槳轉了起來，飛船慢慢升空。按空白鍵降落。':o.r===4?'火盆燒旺了，氣球慢慢離開地面。點一下要去的方向；按空白鍵降落。':'你在掌舵。點海面就會往那邊划。':'上船了。由先上船的人掌舵。');progress();store();}
function shore(r){let b=null,bd=r;for(let dy=-r;dy<=r;dy+=.4)for(let dx=-r;dx<=r;dx+=.4){const d=Math.hypot(dx,dy),x=P.x+dx,y=P.y+dy;if(d<bd&&[[.22,.22],[-.22,.22],[.22,-.22],[-.22,-.22]].every(q=>{const t=tileAt(x+q[0],y+q[1]);return t!==SEA&&t!==LAKE&&t!==CLIFF&&t!==ACID;})){bd=d;b={x,y};}}return b;}
function getOff(quiet){const o=myBoat(),fly=o&&isFly(o),p=fly?landSpot():shore(4);if(!p){if(!quiet)toast(fly?'下面沒有可以降落的空地，往旁邊飛一點。':'離岸太遠，靠近沙灘才能下船。');return false;}if(fly&&iSteer()){o.x=p.x;o.y=p.y;}if(iSteer()&&o){if(!fly)dockBoat(o,p);parkBoat(o);}Net.unride();B=null;delete S.bt;P.x=p.x;P.y=p.y;goTo=null;todo=null;SFX.place();toast(fly?'降落了，'+BN[o.r]+'會停在這裡。':'下船了，船會停在這裡。');const i=islandAt(p.x,p.y);if(i>=0&&i!==curIsl)arrive(i);store();return true;}
/* 停船時往岸邊靠：離上岸的位置最多 2.2 格，回頭一定搆得到 */
function dockBoat(o,p){const d=Math.hypot(o.x-p.x,o.y-p.y);for(let q=2.2;q<d;q+=.2){const x=p.x+(o.x-p.x)*q/d,y=p.y+(o.y-p.y)*q/d;if(tileAt(x,y)===SEA&&[[.6,0],[-.6,0],[0,.6],[0,-.6]].every(w=>tileAt(x+w[0],y+w[1])===SEA)){o.x=x;o.y=y;return;}}}
function parkBoat(o){o.sx=o.x;o.sy=o.y;Net.put('v',o.id,[o.r,o.x.toFixed(1),o.y.toFixed(1),((o.a%6.2832+6.2832)%6.2832).toFixed(2)].join(','));}
function takeHelm(){const m=riders.get(B);if(!m)return;Net.ride(B,Math.min(...Object.values(m))-1);boatStill=performance.now();toast('換你掌舵了。');}
/* 點島上任何一處：挑「離船近、也離點的地方近」的岸邊靠上去 */
function landing(g){const i=islandAt(g.x,g.y);if(i<0)return null;const I=ISLANDS[i];if(!I.docks){I.docks=[];const [x0,y0,x1,y1]=I.box;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(!seaOK(x+.5,y+.5,.8,1))continue;let n=0;for(let k=0;k<8;k++)if(tileAt(x+.5+Math.cos(k*.785)*2,y+.5+Math.sin(k*.785)*2)===SAND)n++;if(n>1)I.docks.push([x+.5,y+.5]);}}
 let b=null,bd=1e9;for(const [x,y] of I.docks){const d=Math.hypot(x-P.x,y-P.y)+1.3*Math.hypot(x-g.x,y-g.y);if(d<bd){bd=d;b={x,y,land:1};}}return b;}
/* 重新進來時人在海上：船還在就回船上，不然游回最近的岸 */
function resumeSea(){const o=S.bt&&things.get('v'+S.bt);if(!playing||B||walkable(P.x,P.y)&&!(o&&isFly(o)&&(seats(o.id).length||!walkable(o.sx,o.sy))))return;if(o&&seats(o.id).length<(CAP[o.r]||2))return board(o);delete S.bt;const p=shore(8);if(p&&islandAt(p.x,p.y)!==9){P.x=p.x;P.y=p.y;}else{let b=ISLANDS[S.isl],bd=1e9;ISLANDS.forEach(I=>{const d=Math.hypot(I.start.x-P.x,I.start.y-P.y);if(d<bd){bd=d;b=I;}});P.x=b.start.x;P.y=b.start.y;}toast('海浪把你沖回了岸邊。');}
function boatsTick(t,dt){for(const o of things.values()){if(o.kind!=='boat')continue;const h=helmOf(o.id);let mv=0;if(h===mySlot()+1&&B===o.id){const d=Math.hypot(P.x-o.x,P.y-o.y);if(d>.002){boatStill=t;o.dirty=1;}o.x=P.x;o.y=P.y;o.a=turn(o.a||0,P.ang,dt*3);mv=P.mov?1:0;if(o.dirty&&(t>boatSaveT||!P.mov)){boatSaveT=t+4000;o.dirty=0;parkBoat(o);}}
  else if(h){const m=mates.get(h-1),q=Net.others.get(h-1);if(m&&m.b&&q&&(q.m===3||q.m===4)){if(Math.hypot(m.b.x-o.x,m.b.y-o.y)>.02){if(B===o.id)boatStill=t;mv=1;}o.x=m.b.x;o.y=m.b.y;if(q.m===3)o.a=turn(o.a||0,q.a,dt*3);}}
  else{const f=1-Math.exp(-dt*4);o.x+=(o.sx-o.x)*f;o.y+=(o.sy-o.y)*f;}
  if(B===o.id&&h!==mySlot()+1){P.x=o.x;P.y=o.y;P.ang=o.a||0;P.mov=false;}
  const ph=t/700+o.sx;const sw=1+2.2*seaDepth(o.x,o.y);o.by=.06+Math.sin(ph)*.05*sw+(sw-1)*.03;if(isFly(o))balloonTick(o,h,t,dt);else if(o.r===5)engineTick(o,h,dt);o.g.position.set(o.x,o.by,o.y);o.g.rotation.set(Math.sin(ph*.8)*.03*sw,o.a||0,Math.cos(ph*.7)*.035*sw);if(o.r===1&&!h){o.g.oar.position.set(.42,.24,0);o.g.oar.rotation.set(0,.12,0);}
  seats(o.id).forEach((k,i)=>{const g=k===mySlot()?hero:mates.get(k);if(!g)return;const [sx,z]=(SEATS[o.r]||SEATS[1])[i]||[0,0],a=o.a||0;g.position.set(o.x+Math.sin(a)*z+Math.cos(a)*sx,o.by+(o.r===6?.2:o.r===4?.16:o.r===5?.68:o.r===3?(i?.64:1.31):o.r===2?.4:.17),o.y+Math.cos(a)*z-Math.sin(a)*sx);g.rotation.y=a;g.riding=t;ridePose(g,o,i,mv,t,dt);});}}
const turn=(a,b,k)=>{const d=((b-a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;return a+d*Math.min(1,k);};

/* ---------------- 煙和火光 ---------------- */
const lamp=new G.PointLight(0xff9a45,0,14,1.6);scene.add(lamp);const smokeN=new G.Color('#55627c'),smokeF=new G.Color('#ff9a4a');
function firesTick(t,dt){let near=null,nd=30;for(const o of things.values())if(o.kind==='st'&&o.g.fire){const on=o.on&&o.until>Net.now()||FS&&FS.o===o&&FS.f.lit;o.g.fire.visible=!!on;if(on){o.g.fire.scale.setScalar(.9+Math.sin(t/70)*.12);const d=Math.hypot(o.x-camera.position.x,o.y-camera.position.z);if(d<nd){nd=d;near=o;}}}
 for(const o of fires()){const s=fireNow(o),d=Math.hypot(o.x-camera.position.x,o.y-camera.position.z),g=o.g,k=s.lit?Math.min(1,.35+s.fuel/6):0,fl=.9+Math.sin(t/83+o.x)*.08+Math.sin(t/47)*.05;g.flame.visible=k>0;g.flame.scale.set(k*fl,k*(1.1+Math.sin(t/61+o.y)*.13),k*fl);g.logs.scale.y=.35+.65*Math.min(1,s.fuel/4+.2);
  g.glow.material.opacity=k*(d<110?.55:Math.max(0,.55*(1-(d-110)/25)))*(.5+.5*(ENV.n||0));g.glow.scale.setScalar((2.4+k*1.6)*(1+(ENV.n||0)*Math.min(1.6,d*.018)));if(k&&d<nd){nd=d;near=o;}
  /* 平常只有一點煙；剛點著、火不夠熱、放了濕葉子時才冒濃煙 */
  const wet=o.rec.smk>Net.now(),lv=!s.lit?(s.T>70?.45:0):wet?1.6:.3+Math.max(0,1-s.T/520)*.8;o.lv=(o.lv||0)+(lv-(o.lv||0))*Math.min(1,dt*.7);
  const far=d<100?1:d<240?.62-(d-100)/140*.45:0;if(!o.puffs.length)for(let i=0;i<18;i++){const m=new G.Mesh(puffGeo,new G.MeshBasicMaterial({color:'#e9e6e0',transparent:true,depthWrite:false,fog:false,opacity:0}));m.k=i/18;m.rotation.set(i,i*2,0);scene.add(m);o.puffs.push(m);}
  const Hh=5+o.lv*13,y0=g.position.y+.9;for(const m of o.puffs){m.k+=dt*.075;if(m.k>1)m.k-=1;const q=m.k,w=q*q*(3+o.lv*3);m.position.set(o.x+w+Math.sin(q*9+o.y)*.3,y0+q*Hh,o.y+w*.35+Math.cos(q*7)*.3);m.scale.setScalar((.18+q*1.9)*(.55+o.lv*.55)*(1+Math.max(0,d-60)*.004));m.material.opacity=Math.min(1,q*7)*(1-q)*Math.min(.85,o.lv*.6)*far;m.visible=m.material.opacity>.01;
   m.material.color.setRGB(.91,.9,.88).lerp(smokeN,(ENV.n||0)*.75);if(s.lit)m.material.color.lerp(smokeF,Math.max(0,1-q*3.2)*(ENV.n||0)*k);}}
 lamp.intensity=near?(1.1+Math.sin(t/70)*.12)*(ENV.night?1.6:.7)*(near.st?Math.min(1,near.st.fuel/3+.3):1):0;if(near)lamp.position.set(near.x,near.g.position.y+1.1,near.y);}
const sparks=(x,y,z)=>{burst(x,y-.3,z,'#ffd36b');};

/* ---------------- 講話：頭上的對話框，離遠了自然看不清楚 ---------------- */
const HEAR=26,bubbles=new Map();
function bubbleTex(txt){const c=document.createElement('canvas'),x=c.getContext('2d'),f='600 44px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';const L=[];let l='';x.font=f;for(const ch of txt){if(x.measureText(l+ch).width>440){L.push(l);l='';}l+=ch;}L.push(l);const w=Math.max(120,...L.map(q=>x.measureText(q).width))+64,h=L.length*56+44;c.width=w;c.height=h+30;x.font=f;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=7;x.strokeStyle='#33291b';x.fillStyle='#fffdf7';const r=30,a=5,b=5,e=w-5,g=h-3;
 x.beginPath();x.moveTo(a+r,b);x.arcTo(e,b,e,g,r);x.arcTo(e,g,a,g,r);x.lineTo(w/2+20,g);x.lineTo(w/2-6,g+28);x.lineTo(w/2-14,g);x.arcTo(a,g,a,b,r);x.arcTo(a,b,e,b,r);x.closePath();x.stroke();x.fill();x.fillStyle='#2e2416';L.forEach((q,i)=>x.fillText(q,w/2,b+22+28+i*56));const t=new G.CanvasTexture(c);t.minFilter=G.LinearFilter;return{t,w:c.width,h:c.height};}
function speak(k,txt){const old=bubbles.get(k);if(old)dropBubble(k);const mk=s=>{const q=bubbleTex(s),m=new G.Sprite(new G.SpriteMaterial({map:q.t,transparent:true,depthTest:false,fog:false}));m.scale.set(q.w*.0074,q.h*.0074,1);m.center.set(.5,0);m.renderOrder=30;scene.add(m);return m;};bubbles.set(k,{a:mk(txt),b:mk('……'),end:performance.now()+4500+txt.length*190});}
function dropBubble(k){const b=bubbles.get(k);if(!b)return;for(const m of [b.a,b.b]){scene.remove(m);m.material.map.dispose();m.material.dispose();}bubbles.delete(k);}
function bubblesTick(t){for(const [k,b] of bubbles){const g=k===-1?hero:mates.get(k);if(!g||t>b.end){dropBubble(k);continue;}const p=g.position,d=k===-1?0:Math.hypot(p.x-P.x,p.z-P.y);b.a.visible=d<=HEAR;b.b.visible=d>HEAR;for(const m of [b.a,b.b])m.position.set(p.x,p.y+(k===-1?1.95:2.25),p.z);}}
Net.on.say=(k,s)=>{speak(k,String(s));const m=mates.get(k);if(m&&Math.hypot(m.position.x-P.x,m.position.z-P.y)<=HEAR)tone(420+k*45,.07,'triangle',.12,0,520+k*45);};
function openTalk(){if(!playing||modalOpen)return;if(!$('talk').hidden)return closeTalk();document.body.classList.add('talking');$('talk').hidden=false;$('talkIn').value='';$('talkIn').focus();for(const k in keys)keys[k]=false;}
function closeTalk(){document.body.classList.remove('talking');$('talk').hidden=true;$('talkIn').blur();lastInput=performance.now();}
$('talk').addEventListener('submit',async e=>{e.preventDefault();const s=Net.cleanName($('talkIn').value,30);closeTalk();if(!s)return;speak(-1,s);if(!(await Net.say('say',s)))toast('連線中斷了，沒有人聽到。');});
$('talkIn').addEventListener('keydown',e=>{if(e.key==='Escape')closeTalk();e.stopPropagation();});

/* ---------------- 對講機：一開始 10 句，用完要手搖充電，5 秒 1 句 ---------------- */
const RADIO=10,heard=[];let crank=0,crankOn=false;
function radioCard(){SFX.ui();if(Net.mode!=='online')return openModal(head('對講機')+'<p style="margin:0">轉開開關，只有沙沙的雜音。這片海上沒有別人。</p>');openModal(head('對講機')+`<p class="muted" style="margin:0 0 8px">短距離對講機，這片海上的同伴都聽得到，但聽不出你在哪裡。</p><div class="cells" id="cells"></div><form id="rf" class="row"><input id="rin" maxlength="20" autocomplete="off" placeholder="一句話，最多 20 個字" oninput="$('rcnt').textContent=this.value.length+'／20'+(this.value.length>19?'　滿了':'')"><button class="btn">送出</button></form><p class="muted" id="rcnt" style="margin:-4px 0 6px">0／20</p><div class="row"><button class="btn alt" id="crank" type="button">按住，手搖充電</button><span class="muted" id="crT">搖 5 秒可以講 1 句</span></div><div class="lab">剛才聽到的</div><div id="rlog"></div>`,()=>{crankOn=false;crank=0;P.act=0;});drawRadio();
 $('rf').onsubmit=async e=>{e.preventDefault();const s=Net.cleanName($('rin').value,20);if(!s)return;if(S.rad<1)return toast('沒電了，搖一搖把手充電。');S.rad--;drawRadio();$('rin').value='';$('rcnt').textContent='0／20';if(!(await Net.say('radio',s))){S.rad++;drawRadio();return toast('連線中斷了，沒有送出去。');}SFX.zap();heardAdd(Net.slot,s);store();};
 const c=$('crank'),on=e=>{e.preventDefault();if(S.rad>=RADIO)return toast('電已經滿了。');crankOn=true;},off=()=>{crankOn=false;};c.onpointerdown=on;c.onpointerup=c.onpointerleave=c.onpointercancel=off;c.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)on(e);};c.onkeyup=off;c.oncontextmenu=e=>e.preventDefault();}
function drawRadio(){if($('cells'))$('cells').innerHTML=Array.from({length:RADIO},(_,i)=>`<i class="${i<S.rad?'on':''}"></i>`).join('')+`<span>還能講 ${S.rad} 句</span>`;if($('rlog'))$('rlog').innerHTML=heard.length?heard.map(h=>`<div class="hd"><b>${esc(h.n)}</b>：${esc(h.s)}</div>`).join(''):'<span class="muted">還沒有聲音。</span>';}
function heardAdd(k,s){heard.unshift({n:(Net.members[k]||{}).n||'？',s});heard.length=Math.min(heard.length,8);drawRadio();}
Net.on.radio=(k,s)=>{if(k===Net.slot||!playing)return;s=String(s);heardAdd(k,s);noise(.18,.16,2400,1.5);tone(900,.05,'square',.05,.16);const d=document.createElement('div');d.textContent='📻 '+((Net.members[k]||{}).n||'？')+'：'+s;$('rfeed').appendChild(d);while($('rfeed').children.length>4)$('rfeed').firstChild.remove();setTimeout(()=>d.remove(),14000);};
function crankTick(dt){if(!crankOn||!$('crT'))return;lastInput=performance.now();crank+=dt;P.act=performance.now()+200;if(Math.floor(crank*4)!==Math.floor((crank-dt)*4))noise(.05,.12,700,2);if(crank>=5){crank=0;S.rad=Math.min(RADIO,S.rad+1);SFX.react();drawRadio();store();if(S.rad>=RADIO)crankOn=false;}$('crT').textContent=crankOn?'充電中 '+Math.floor(crank/5*100)+'%':'搖 5 秒可以講 1 句';}

/* ---------------- 筆記：目標、發現、嘗試紀錄 ---------------- */
const KNOW={
 flake:['石頭裡的刀刃','敲擊讓質地細密的石頭沿著弧面裂開，邊緣薄得像刀。','這是物理變化：石頭還是石頭，只是換了形狀。人類用敲出來的石片當刀，用了三百多萬年。'],
 axe:['複合工具','石片、木柄、藤蔓綁在一起，揮起來比單拿石片有力得多。','柄讓手離得更遠，揮動的速度更快，敲下去的力道就更大。'],
 obs_smoke:['濕葉子的濃煙','濕的葉子丟進火裡，冒出又濃又白的煙，直直往上竄。','水分把溫度拉低，葉子燒不完全，就冒出一大堆小水滴和沒燒完的微粒。'],};
const got=id=>!!(S.found[id]||S.known[id]);
function learn(id){if(got(id))return;if(C.RMAP[id]){S.found[id]=true;SFX.discover();setTimeout(()=>toast('📓 筆記多了一頁：'+C.RMAP[id].name),900);return;}S.known[id]=1;if(KNOW[id]){SFX.discover();setTimeout(()=>toast('📓 筆記多了一頁：'+KNOW[id][0]),900);}}
const GOALS=[
 ['撿兩塊石頭','「海邊的石頭，拿在手上沉甸甸的。」',()=>S.known.flake||(S.inv.stone||0)>=2],
 ['把兩塊石頭互敲看看','「石頭敲開來，邊緣說不定很利。」畫面下方有按鈕，也可以按 F。',()=>S.known.flake],
 ['用石片割藤蔓','「徒手拉不斷的東西，割看看。」',()=>S.known.vine],
 ['做一把石斧','「石片綁在木柄上，才使得上力。船的碎片漂得到處都是。」打開「做東西」。',()=>S.tool.axe],
 ['砍樹，蒐集 3 個木頭','「天黑以前，一定要先有火。」',()=>S.known.fire||(S.inv.wood||0)>=3],
 ['找一塊空地，堆一座營火','「木頭堆好了，還要有柴，才點得起來。」',()=>S.known.fire],
 ['替營火添柴、點火','「柴越多，火越旺。看著溫度，試試放 2 根和放 6 根差多少。」',()=>got('tech_fire')],
 ['做出能裝水、又能放在火上煮的容器','「池塘邊的泥巴捏得出形狀，可是一泡水就化開。要讓它永遠不再是泥巴。」',()=>got('pottery')],
 ['從海水裡取出食鹽','「海水是鹹的。鹽在裡面，水也在裡面。讓其中一個離開就好。」有了陶罐，就能到海邊裝水。',()=>got('evap')],
 ['在沙灘上造一艘木筏','「要浮得起來，要有不會壞的食物，還要有能喝的水。」',()=>S.known.raft||S.known.sail],
 ['划到別的島看看','「站在沙灘上往遠處看。有人生火的地方，就會有煙。」',()=>Object.keys(S.seen||{}).length>1],
 /* ---- 第二章 ---- */
 ['划到西北方的綠岩島','「那座島大得多，山壁露出灰白和翠綠的顏色。」',()=>S.seen[6],2],
 ['敲開露出顏色的岩石','「石斧太薄，砍下去只會缺角。要又重又鈍的東西，靠重量把石頭敲開。」',()=>S.known.broke],
 ['讓火的熱留得住','「營火的熱都散到空氣裡了。用泥巴做一個外殼，把火包起來。」',()=>has('kiln')],
 ['把灰白色的石頭燒成別的東西','「灰白色礦脈的石頭，和貝殼是同一種東西。火要夠熱，它才會變質。多熱？自己試。」',()=>got('calcine')],
 ['看看燒過的石頭碰到水會怎樣','「燒過的石頭很『渴』。小心燙。」先做一張實驗桌。',()=>got('slake')],
 ['調出能把磚石黏在一起的灰泥','「羅馬人用燒過的石頭、沙和水，把整座城黏起來。」',()=>got('mortar')],
 ['做出比木頭更好的燃料','「木頭直接燒只會變成灰。如果只給它熱、不給它空氣呢？」',()=>got('charcoal')],
 ['蓋一座能把風灌進去的爐子','「窯再熱，也只能到一千度左右。要更熱，就要讓火大口呼吸。」',()=>has('furnace')],
 ['從帶綠色的石頭裡取出金屬','「綠色的石頭燒過會變黑，那還不是金屬。要有東西把黑色粉末裡的氧搶走。」',()=>got('smelt_cu')],
 ['從深褐色的石頭裡取出另一種金屬','「做法和剛才一樣，溫度低一點就行。」',()=>got('smelt_sn')],
 ['讓兩種軟金屬變硬','「銅太軟，錫也太軟。奇怪的是，兩種軟的東西熔在一起……」',()=>got('bronze')],
 ['做一套金屬工具','「有了硬的金屬，才敲得開更硬的石頭，也才能把木頭削平。」',()=>S.abil.bronze_tools],
 /* ---- 第三章 ---- */
 ['造一艘能抵抗大浪的船','「東邊的海又深又急，木筏一進去就被推回來。船身要高，還要有一張大帆。」',()=>S.abil.sail||S.seen[7],3],
 ['航向東方會冒煙的火山島','「東邊的海往北走到底，有一座會冒煙的山。」',()=>S.seen[7]],
 ['從紅褐色或黑色的石頭裡煉出金屬','「道理和煉銅一樣，但這種金屬抓氧抓得更緊，火要更熱。」',()=>got('smelt_fe')||got('smelt_fe2')],
 ['把爐子裡那團海綿一樣的東西變結實','「全是孔，一敲就碎，雜質還混在裡面。趁它燒紅，拿到石砧上用力打。」兩塊才打得出一塊。',()=>got('forge')],
 ['打造更硬的工具','「太純的鐵反而軟。把刀刃埋在炭火裡燒過，再放進水裡。」',()=>S.abil.iron_tools],
 ['挖開火山灰裡的遺跡','「島的南邊，灰堆裡露出一截石柱。那不是天然的石頭。」',()=>libStage()>0],
 ['做出透明的石頭','「沙子自己很難熔。湖邊那種白色的東西，能讓它在比較低的溫度熔化。可是那樣做出來的泡水會壞，還得再加一樣。」',()=>got('glass')],
 ['把遺跡修好','「牆要用灰泥補，窗要用玻璃擋風。這裡從前放的，好像都是書。」',()=>libStage()>2],
 ['蓋一間不怕風吹雨打的屋子','「精細的器材要放在屋子裡。有了金屬工具，原木才接得牢。」',()=>has('cabin')],
 ['在屋裡裝一套能接住蒸氣的器材','「燒瓶、彎彎的管子、接收瓶。玻璃 3、銅 1。」走進木屋安裝。',()=>S.abil.distill],
 ['從藍綠色的結晶裡做出「礬油」','「煉金術士叫它礬油。把結晶加熱，冒出來的氣體要有水接住。」',()=>got('h2so4')],
 ['做出藍色的溶液，再放一塊鐵進去','「煉銅時見過的黑色粉末，遇到礬油會變色。看看鐵的表面長出什麼。」',()=>got('fe_cuso4')],
 ['做一個永遠指著同一個方向的東西','「黑色、會吸鐵的石頭。針太軟就留不住磁，先讓它在炭火裡變硬。」',()=>S.abil.compass],
 /* ---- 第四章 ---- */
 ['造一艘什麼浪都不怕的船','「東南方的天邊，每到夜裡就一閃一閃。那裡的浪，帆船過不去。」',()=>S.abil.ship||S.seen[8],4],
 ['航向東南方的雷鳴島','「看不到陸地的時候，就看指針。」',()=>S.seen[8]],
 ['把烏黑發亮的石頭變成能煉鐵的燃料','「直接拿它煉鐵，鐵會脆得一敲就碎。想想木頭是怎麼變成木炭的。」',()=>got('coke')],
 ['蓋一座更高、更熱的爐子','「爐身越高，熱越留得住。可是太高會裂開，要用鐵箍起來。」',()=>has('blast')],
 ['煉出像水一樣流動的鐵','「除了鐵礦和新的燃料，還要加一種石頭，把礦石裡的砂帶走。那種石頭很早就見過。」',()=>got('pig_iron')],
 ['把又硬又脆的鐵變成鋼','「脆，是因為碳太多。空氣裡有什麼，能把碳帶走？這次爐料裡別放燃料的粉。」',()=>got('steel')||got('steel_o2')],
 ['從淺藍色的石頭裡留住一種會飄走的金屬','「前半和煉銅很像。但它還沒熔成一灘就變成蒸氣，蒸氣又怕空氣。會鼓風的爐子不行。」',()=>got('smelt_zn')],
 ['蓋一間乾燥、不怕火的屋子','「有些器材一受潮就不能用了。泥土燒硬以後，既不怕水也不怕火。」',()=>has('brickhouse')],
 ['把兩種金屬疊起來，看看會發生什麼','「一片鋅、一片銅，中間夾一塊泡過鹽水的布。用舌頭碰一下兩端，麻麻的。」鋅 2、銅 2、食鹽 1、藤蔓纖維 1，走進磚瓦屋安裝。',()=>S.abil.elec],
 ['用電把水拆開','「只有淡水，幾乎不通電。想想什麼東西能幫水導電。電不夠就疊高一點。」',()=>got('electro_water')],
 ['讓電穩定下來','「銅片上一積滿氣泡，電就弱了。如果泡著銅片的，本來就是含銅的藍色溶液呢？鋅那一邊，也泡在含鋅的溶液裡。」',()=>S.abil.daniell],
 ['點亮山頂的塔','「塔上只剩空空的燈座。要導線、燈罩、燈架，還要一根燒不壞的細絲。」',()=>towerOn()],
 /* ---- 第五章 ---- */
 ['讓閃電打在你指定的地方','「這座島的雷打個不停。閃電是電。如果給它一條比空氣好走的路呢？」',()=>has('rod'),5],
 ['用雷電做出磁鐵','「避雷針底下的銅線繞成一圈一圈，把一根金屬棒放進去，然後等。太軟的鐵留不住磁。」',()=>S.known._magnet],
 ['讓流水替你發電','「電流過的地方會留下磁。反過來，讓磁動起來呢？這座島上有一條小河。」先蓋水車，再裝上磁鐵和線圈。',()=>S.abil.gen],
 ['讓木炭長出更多的孔','「木炭會吸味道，但還不夠。滾燙的水蒸氣能在上面蛀出更多小孔。要很熱，又不能讓它燒起來。」',()=>got('actcarbon')],
 ['戴著面具走近火山口，看看裡面有什麼','「火山島正中央冒著嗆人的煙，走近一點就喘不過氣。」',()=>S.known._acid],
 ['把玻璃磨成透鏡','「什麼東西比玻璃還硬，可以一點一點把它磨成弧形？你腳下到處都是。」',()=>got('lens')],
 ['做一支望遠鏡，看看西南方的海平線','「那邊有一團雲，風再大也不散。」越靠近西南邊的島，看得越清楚。做好以後按 V，或點 🔭。',()=>S.known._peak||S.seen[9]],
 ['造一個能載人的東西，飛過去','「四周都是暗礁，沒有船過得去。煙為什麼總是往上飄？」',()=>S.seen[9]||S.known.b_balloon],
 ['降落在雲裡的那座島','「木頭燒得快，木炭耐燒得多。出發前多帶一點。」',()=>S.seen[9]],
 ['敲開亮得像鏡子的石頭','「斷面是整整齊齊的方塊。用細金屬絲輕輕碰它，電只肯往一個方向走。」',()=>S.known.r_galena],
 ['做出一顆能把電變成聲音的晶體','「綠岩島有野葡萄。釀酒的罐子，內壁會結一層粗粗的東西，別刷掉。它是酸的，拿白色的鹼去溶，慢慢加熱。」手要先用肥皂洗乾淨。',()=>got('rochelle')],
 ['造一台無線電發報機','「波不需要路，也不怕暗礁。」銅 6、方鉛礦 1、酒石晶體 1、玻璃 1、木頭 4。',()=>has('radio'),6],
 ['送出訊號','「這片海的外面，一定還有人在聽。」',()=>S.known._sent],
 ['搭上來接你的船','「船會在岸邊等一天。想留下來也可以，隨時能再叫一艘。」',()=>S.known._home]];
const has=t=>S.known['b_'+t]||[...things.values()].some(o=>o.type===t);
let goalNo=-1;
function progress(){if(!playing||!S)return;invWatch();syncFound();let i=GOALS.findIndex(g=>!g[2]());if(i<0)i=GOALS.length;const g=GOALS[i];$('gch').textContent=(Net.mode==='online'?Net.wname:'單機模式')+'　'+'第'+'一二三四五六'[Math.max(1,...GOALS.slice(0,i+1).map(x=>x[3]||1))-1]+'章';$('gtx').textContent=g?g[0]:'自由探索';chapSet(Math.max(1,...GOALS.slice(0,i+1).map(x=>x[3]||1)),goalNo<0);if(goalNo>=0&&i>goalNo)SFX.done();goalNo=i;
 const b=$('ctx');const st=(S.inv.stone||0)>=2&&!B&&!S.tool.axe;for(const o of things.values())if(o.kind==='st'&&!S.known['b_'+o.type]&&Math.hypot(o.x-P.x,o.y-P.y)<9)S.known['b_'+o.type]=1;
 b.innerHTML=(st?'<button data-act="knap">🪨 敲石頭（連敲幾下）<i>F</i></button>':'')+(B?`${!iSteer()&&performance.now()-boatStill>15000?'<button data-act="helm">接手掌舵</button>':''}<button data-act="off">下船<i>空白鍵</i></button>`:'').replace('下船',myBoat()&&isFly(myBoat())?'降落':'下船').replace('接手掌舵',myBoat()&&isFly(myBoat())?'接手操控':'接手掌舵');}
let nbTab='goal';
function notes(){SFX.page();const done=GOALS.filter(g=>g[2]()).length,cur=GOALS[done]&&GOALS.find(g=>!g[2]()),kn=[...Object.keys(KNOW).filter(k=>S.known[k]).map(k=>({name:KNOW[k][0],kind:k==='obs_smoke'?'obs':'tech',phen:KNOW[k][1],use:KNOW[k][2]})),...C.REACTIONS.filter(r=>S.found[r.id])],L=S.log||[];
 const body=nbTab==='goal'?(cur?`<div class="page"><b>${cur[0]}</b><br>${cur[1]}</div>`:'<div class="page">目前的事都做完了。</div>')+`<p class="muted">知識分數 ${myScore()}</p>`+sideText()+GOALS.filter(g=>g[2]()).map(g=>`<div class="hd">✓ ${g[0]}</div>`).join('')
  :nbTab==='know'?((Object.keys(S.heard||{}).filter(id=>!S.found[id]).map(id=>`<div class="page heard"><b>聽說：${C.RMAP[id].name}</b><br>${C.fh(C.recipeOf(C.RMAP[id]))}<br><span class="muted">還沒親手驗證。</span></div>`).join(''))+kn.reverse().map(entry).join('')||false?(Object.keys(S.heard||{}).filter(id=>!S.found[id]).map(id=>`<div class="page heard"><b>聽說：${C.RMAP[id].name}</b><br>${C.fh(C.recipeOf(C.RMAP[id]))}<br><span class="muted">還沒親手驗證。</span></div>`).join(''))+kn.map(entry).join(''):'<p>還是空白的。</p>')
  :(L.length?`<p class="muted" style="margin:0 0 8px">沒有變化，不代表不會變。溫度、時間都可能有關係，也可能是少了一樣東西。</p>`+L.map(l=>`<div class="page log ${l.ok?'ok':''}"><b>${l.k.split('+').map(nameOf).join('＋')}</b>　${l.w}${l.T!=null?'，最高 '+l.T+' °C':''}<br>${l.r}${l.c>1?`<span class="muted">（試了 ${l.c} 次）</span>`:''}</div>`).join(''):'<p>還沒有任何嘗試。成功的要記，失敗的更要記。</p>');
 openModal(head('漂流筆記')+`<div class="tabs">${[['goal','要做的事'],['know','學到的事 '+kn.length],['log','試過的事 '+L.length]].map(t=>`<button data-nb="${t[0]}" aria-pressed="${nbTab===t[0]}">${t[1]}</button>`).join('')}</div>${nbTab==='know'&&kn.length?'<div class="row" style="margin:0 0 10px"><button class="btn" data-exp="card">依單元整理，匯出化學筆記</button></div>':''}<div class="nbk">${body}</div>`);}

/* ---------------- 接到遊戲的動作 ---------------- */
function nearThing(){let b=null,bd=9;if(!B&&HOME.on&&Math.hypot(HOME.x-P.x,HOME.y-P.y)<7.5)return HOME;if(!B&&Math.hypot(LIB.x-P.x,LIB.y-P.y)<4.4)return LIB;const tw=B?9:Math.hypot(TOWER.x-P.x,TOWER.y-P.y);if(tw<4&&![...things.values()].some(o=>o.kind==='st'&&Math.hypot(o.x-P.x,o.y-P.y)-ST[o.type].r<tw-1.8))return TOWER;for(const o of things.values()){if(o.kind==='boat'&&B)continue;const d=Math.hypot(o.x-P.x,o.y-P.y),r=o.kind==='boat'?4.4:o.kind==='st'?2.3:1.9;if(d<r&&d<bd){bd=d;b=o;}}return b;}
function useThing(o){P.ang=Math.atan2(o.x-P.x,o.y-P.y);if(o.kind==='boat')return board(o);if(o.kind==='home')return homeShip();if(o.type==='wheel')return wheelCard(o);if(o.type==='rod')return rodCard(o);if(o.type==='radio')return keyCard(o);if(o.type==='table')return tableCard();if(o.kind==='st'&&ST[o.type].house)return houseCard(o);if(o.kind==='lib')return libCard();if(o.kind==='tower')return towerCard();fireCard(o);}
const nearSea=()=>{for(const q of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3],[1,1],[-1,-1],[1,-1],[-1,1]])if(tileAt(P.x+q[0],P.y+q[1])===SEA)return true;return false;};
const nearLake=()=>{for(const q of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3],[1,1],[-1,-1],[1,-1],[-1,1]])if(tileAt(P.x+q[0],P.y+q[1])===LAKE)return true;return false;};
const nearAcid=()=>{const I=ISLANDS[7];return Math.hypot(P.x-I.cx,P.y-I.cy)<I.crater+2.2;};
const canDip=()=>got('pottery')&&S.inv.ceramic>0?nearAcid()?'acidlake':nearSea()?'seawater':nearLake()?'water':null:null;
function dipWater(){const w=canDip();if(!w)return false;P.act=performance.now()+320;SFX.water();give(w,w==='acidlake'?2:4);if(w==='acidlake'&&!S.known._acid){S.known._acid=1;learn('tech_acidlake');}toast('用陶罐裝了'+(w==='acidlake'?' 2 份酸湖水':' 4 份'+(w==='water'?'淡水':'海水')));progress();store();return true;}
function chapterClick(b,d){if(d.mix&&mixFx)return;if(d.make)return make(d.make);if(d.nb){nbTab=d.nb;return notes();}
 if(d.box){return boxDo(d.box);}if(d.home){return homeDo(d.home);}if(d.lib)return libDo(d.lib);if(d.tower)return towerDo();if(d.c5)return c5Do(d.c5);
 if(d.mix==='clear'){mixSel=[];mixRes=null;SFX.ui();return drawMix();}if(d.mix){const i=mixSel.indexOf(d.mix);mixRes=null;if(i>=0)mixSel.splice(i,1);else if(mixSel.length<3)mixSel.push(d.mix);else toast('最多選 3 樣');return drawMix();}
 if(!FS)return;const {o,f,shared}=FS;
 if(d.pan){if(shared&&d.pan==='wood'){S.inv.wood--;SFX.place();return changeFire(FS.o,x=>{if(x.fuel>=20)return false;x.fuel+=1;}).then(ok=>{if(!ok){give('wood',1);toast('柴堆已經滿了。');}else toast('木頭疊進柴堆裡，跟著一起燒。');store();if(FS){FS.key='';drawFire();}});}const n=Math.min(S.inv[d.pan]||0,WET.includes(d.pan)||C.ORG.has(d.pan)&&d.pan!=='wood'?1:d.pan==='wood'?4:b.dataset.one?1:2);if(!n)return;if((f.charge[d.pan]||0)+n>16)return toast('放不下了。');S.inv[d.pan]-=n;f.charge[d.pan]=(f.charge[d.pan]||0)+n;FS.put=[...new Set([...(FS.put||[]),d.pan])];SFX.place();return drawFire();}
 const [act,id,cnt]=String(d.fire).split(':');
 if(act==='back'){const n=Math.floor(f.charge[id]+1e-6);if(f.T>80&&f.peak>120)return toast('太燙了，要一起拿出來。');f.charge[id]=0;give(id,n);FS.put=(FS.put||[]).filter(k=>k!==id);return drawFire();}
 if(act==='out'){finishFire();return drawFire();}if(act==='clear'){closeModal();Net.put('b',o.id,null);return toast('清掉了。');}
 if(act==='fast'){FS.fast=FS.fast||!canFast()?null:going();SFX.ui();return drawFire();}
 if(act==='cond'){S.cond=f.cond=!f.cond;SFX.ui();return drawFire();}
 if(act==='blow'){f.bell=Math.min(1,f.bell+.28);return SFX.pump();}
 if(act==='light'){if(!shared){if(fuelSum(f)<1)return;f.lit=true;SFX.ignite();lockSt(o,40000);return drawFire();}b.disabled=true;return changeFire(o,x=>{if(x.fuel<1||x.lit)return false;x.lit=1;}).then(ok=>{if(ok){SFX.ignite();learn('tech_fire');S.abil.fire=true;S.known.fire=1;setTimeout(()=>{learn('ash');},4000);progress();store();}else toast('沒有點燃，再試一次。');if(FS)drawFire();});}
 if(act==='add'){const n=Math.min(+cnt,S.inv[id]||0);if(n<1)return;S.inv[id]-=n;if(!shared){if(fuelSum(f)+n>24){give(id,n);return toast('放不下了。');}f.fuel[id]+=n;SFX.place();return drawFire();}
  b.disabled=true;return changeFire(o,x=>{if(x.fuel+n>20)return false;x.fuel+=n;}).then(ok=>{if(!ok){give(id,n);toast(Net.connected||Net.mode==='solo'?'柴堆已經放滿了。':'連線中斷了，等重新連上再試。');}else{SFX.place();store();}if(FS)drawFire();});}}
function chapterTick(t,dt){artTick(t);boatsTick(t,dt);firesTick(t,dt);bubblesTick(t);crankTick(dt);if(FS)fireTickUI(dt);}

/* ---------------- 房子：倉庫（公共箱、個人箱）與室內實驗室 ---------------- */
const boxView=()=>modalOpen&&!!$('modal').querySelector('[data-box^="tab:"]');
let homeSt=null,boxTab='pub';
const boxGet=id=>{const o={};String(shared.c.get(id)||'').split(';').forEach(q=>{const [k,n]=q.split(':');if(k&&+n>0)o[k]=+n;});return o;},boxStr=o=>Object.keys(o).filter(k=>o[k]>0).map(k=>k+':'+o[k]).join(';');
/* 屋裡的器材大家共用，寫在屋子那一筆的最後一格：1 蒸餾器、2 電池與電解槽、4 丹尼耳電池、×16 層數、×256 鋅片還能用幾次 */
const labOf=o=>{const v=o&&o.lab||0;return{still:v&1,cell:v>>1&1,dan:v>>2&1,wire:v>>3&1,n:v>>4&15,life:v>>8};},labNum=q=>(q.still?1:0)|(q.cell?2:0)|(q.dan?4:0)|(q.wire?8:0)|(Math.min(15,q.n)<<4)|(Math.max(0,q.life)<<8);
const labAdd=(o,fn)=>Net.change('b',o.id,stStr(o,o.user,o.until,o.on),v=>{const q=v.split(','),L=labOf({lab:+q[6]||0});if(fn(L)===false)return undefined;q[6]=labNum(L);return q.join(',');});
const pileIn=o=>{const L=labOf(o);S.pile=L.cell?{n:L.n,life:L.life,dan:!!L.dan}:null;if(L.cell)S.abil.elec=true;if(L.dan)S.abil.daniell=true;if(L.still)S.abil.distill=true;S.hydro=!!L.wire;if(L.wire)S.abil.gen=true;return L;};
/* 裝器材：背包不夠的，從這間屋子的公共箱補 */
const inBox=k=>homeSt?boxGet('h'+homeSt.id)[k]||0:0,homeTxt=n=>Object.keys(n).map(k=>nameOf(k)+' '+((S.inv[k]||0)+inBox(k))+'／'+n[k]).join('、');
async function fetchBox(n){const lack={};for(const k in n){const m=n[k]-(S.inv[k]||0);if(m>0)lack[k]=m;}const ks=Object.keys(lack);if(!ks.length||ks.some(k=>inBox(k)<lack[k]))return;const id='h'+homeSt.id;boxBusy=true;const ok=await Net.change('c',id,shared.c.get(id)||'-',v=>{const o=boxParse(v);if(ks.some(k=>(o[k]||0)<lack[k]))return undefined;ks.forEach(k=>o[k]-=lack[k]);return boxStr(o)||'-';});boxBusy=false;if(ok){ks.forEach(k=>give(k,lack[k]));store();}}
const homeNeed=(a,o)=>{const L=labOf(o),m=L.dan?20:5;return a==='mkstill'?got('glass')&&{glass:3,copper:1}:a==='mkcell'?CELLN:a==='wash'?{soap:1,water:1}:a==='pileadd'?{zinc:1,copper:1}:a==='pilefix'?{zinc:Math.ceil((L.n*m-L.life)/m),salt:1,water:1}:a==='piledan'?{cuso4:1,znso4:1,ceramic:1}:a==='wire'&&wireOf(o)?{copper:wireOf(o)}:null;};
const needTxt=n=>Object.keys(n).map(k=>nameOf(k)+' '+(S.inv[k]||0)+'／'+n[k]).join('、'),enoughOf=n=>Object.keys(n).every(k=>(S.inv[k]||0)>=n[k]);
const CELLN={zinc:2,copper:2,salt:1,fiber:1};
function houseCard(o){homeSt=o;SFX.ui();const lab=o.type!=='hut',dry=ST[o.type].dry,L=pileIn(o),z=L.cell?Math.ceil((L.n*(L.dan?20:5)-L.life)/(L.dan?20:5)):0;progress();openModal(head(ST[o.type].n)+`${LABART?`<canvas id="ha" class="art" style="aspect-ratio:420/186" role="img" aria-label="${ST[o.type].n}裡面"></canvas>`:''}<p class="muted" style="margin:${LABART?'8px':'0'} 0 ${LABART?'8px':'14px'}">${dry?'屋裡又乾又穩，精細的器材也放得住。':lab?'屋裡擋得住風雨，可以做怕風吹日曬的實驗。':'幾根木頭搭的骨架，鋪上藤蔓和葉子。可以放東西。'}</p>
 <div class="stack" style="margin-top:0"><button class="btn" data-home="store">倉庫</button>${lab?'<p class="muted" style="margin:0">安裝器材時，背包不夠的材料會從這間屋子的公共箱拿。</p>':''}${lab?`<button class="btn" data-home="table">室內實驗桌</button>${(S.inv.soap||0)+inBox('soap')>0?`<button class="btn alt" data-home="wash">用肥皂洗手　${homeTxt({soap:1,water:1})}</button>`:''}${S.clean>0?`<p class="muted" style="margin:0">手很乾淨，還能做 ${S.clean} 次怕雜菌的實驗。</p>`:''}${L.still?'<button class="btn" data-home="still">蒸餾器</button>':`<button class="btn alt" data-home="mkstill">安裝蒸餾器　${homeTxt({glass:3,copper:1})}</button>`}`:''}
 ${!dry||!(S.abil.distill&&got('smelt_zn')||L.cell)?'':L.cell?`<button class="btn" data-home="cell">電解槽</button><p class="muted" style="margin:0">${L.wire?'銅線一路接到水力發電機，電用不完。':(L.dan?'丹尼耳電池':'伏打堆')+' '+L.n+' 層，鋅片還能用 '+L.life+' 次。'}</p>${L.wire?'':wireOf(o)?`<button class="btn alt" data-home="wire">從水力發電機拉銅線過來　${homeTxt({copper:wireOf(o)})}</button>`:''}${L.wire?'':(L.n<8?`<button class="btn alt" data-home="pileadd">再疊一層　${homeTxt({zinc:1,copper:1})}</button>`:'')+(z>0?`<button class="btn alt" data-home="pilefix">換鋅片　${homeTxt({zinc:z,salt:1,water:1})}</button>`:'')+(L.dan?'':`<button class="btn alt" data-home="piledan">改裝：兩邊各泡自己的溶液，中間用陶片隔開</button>`)}`:`<button class="btn alt" data-home="mkcell">把鋅片和銅片疊起來　${homeTxt(CELLN)}</button>`}</div>`);}
async function pileDo(a){const o=homeSt;pileIn(o);if(!S.pile)return;const inv={...S.inv},p={...S.pile},ab=S.abil.daniell,r=C[a](S);if(r.err)return toast(r.err);const q={...S.pile},ok=await labAdd(o,L=>{if(a==='pileDan'){if(L.dan)return false;L.dan=1;L.life=L.n*20;}else{L.n=Math.min(8,L.n+q.n-p.n);L.life=Math.min(L.n*(L.dan?20:5),L.life+q.life-p.life);}});if(!ok){S.inv=inv;S.abil.daniell=ab;return toast('沒有成功，再試一次。');}SFX.done();if(a==='pileDan')toast('📓 筆記多了一頁：'+C.RMAP.tech_daniell.name);progress();store();setTimeout(()=>{if(modalOpen)houseCard(o);},500);}
async function homeDo(a){const o=homeSt;if(!o||boxBusy)return;const nd=homeNeed(a,o);if(nd)await fetchBox(nd);if(a==='store'){boxTab='pub';sortReset();return drawBox();}if(a==='table')return tableCard(true);if(a==='still')return fireCard(o,'still');
 if(a==='wash'){if(!enoughOf({soap:1,water:1}))return toast('要肥皂 1、淡水 1。');S.inv.soap--;S.inv.water--;S.clean=5;SFX.water();learn('tech_wash');store();return houseCard(o);}if(a==='wire')return pullWire(o);if(a==='cell'){pileIn(o);return tableCard(true,'cell');}if(a==='pileadd')return pileDo('pileAdd');if(a==='pilefix')return pileDo('pileFix');if(a==='piledan')return pileDo('pileDan');
 if(a==='mkcell'){if(!enoughOf(CELLN))return toast('材料還不夠。');for(const k in CELLN)S.inv[k]-=CELLN[k];if(!(await labAdd(o,L=>{if(L.cell)return false;L.cell=1;L.n=2;L.life=10;}))){for(const k in CELLN)give(k,CELLN[k]);return toast('沒有裝好，再試一次。');}S.abil.elec=true;learn('tech_elec');SFX.zap();toast('疊好了。兩端接上導線，碰一下就迸出火花。');progress();store();return setTimeout(()=>{if(modalOpen&&homeSt)houseCard(homeSt);},500);}
 if(a==='mkstill'){if(!got('glass'))return toast('還不會做玻璃。');if((S.inv.glass||0)<3||(S.inv.copper||0)<1)return toast('要玻璃 3、銅 1。');S.inv.glass-=3;S.inv.copper--;if(!(await labAdd(o,L=>{if(L.still)return false;L.still=1;}))){give('glass',3);give('copper',1);return toast('沒有裝好，再試一次。');}S.abil.distill=true;learn('tech_distill');SFX.done();toast('蒸餾器裝好了，大家都可以用。');progress();store();setTimeout(()=>{if(modalOpen&&homeSt)houseCard(homeSt);},400);}}
function drawBox(){findKeep(drawBox0);}
function drawBox0(){if(!homeSt)return;const pub=boxTab==='pub',b=pub?boxGet('h'+homeSt.id):S.box||{},mine=Object.keys(S.inv).filter(k=>S.inv[k]>0),inB=Object.keys(b).filter(k=>b[k]>0);
 openModal(head('倉庫')+`<div class="tabs"><button data-box="tab:pub" aria-pressed="${pub}">公共箱</button><button data-box="tab:me" aria-pressed="${!pub}">我的箱子</button></div><p class="muted" style="margin:0 0 8px">${pub?'放在這裡的東西，每個人都能拿。每間屋子的公共箱是分開的。':'只有你打得開。在哪一間屋子都是同一個箱子。'}</p><div class="row" style="margin:0 0 6px"><span class="muted">點一下搬</span>${[1,5,99].map(n=>`<button class="opt" data-box="qty:${n}" aria-pressed="${boxQ===n}">${n>9?'全部':n+' 個'}</button>`).join('')}</div>
 ${sortBar('bag')}<div class="lab">箱子裡</div>${inB.length?sortList(inB,'bag',k=>`<button class="opt" data-box="get:${k}">${icon(k)} ${nameOf(k)} ×${b[k]}</button>`,'',b).replace(/<p class="muted" id="find0".*?<\/p>/,''):'<span class="muted">空的。</span>'}<div class="lab">背包</div>${mine.length?sortList(mine,'bag',k=>`<button class="opt" data-box="put:${k}">${icon(k)} ${nameOf(k)} ×${S.inv[k]}</button>`):'<span class="muted">空的。</span>'}`,houseBack);}
let boxBusy=false,boxQ=5;
async function boxDo(x){const [a,k]=x.split(':');if(a==='tab'){boxTab=k;held={};return drawBox();}if(a==='qty'){boxQ=+k;return drawBox();}if(boxBusy)return;const id='h'+homeSt.id,pub=boxTab==='pub';if(!pub)S.box=S.box||{};
 if(a==='put'){const n=Math.min(boxQ,S.inv[k]||0);if(!n)return;S.inv[k]-=n;if(!pub)S.box[k]=(S.box[k]||0)+n;else{boxBusy=true;const ok=await Net.change('c',id,shared.c.get(id)||'-',v=>{const o=boxParse(v);if(Object.keys(o).length>45&&!o[k])return undefined;o[k]=Math.min(999,(o[k]||0)+n);return boxStr(o)||'-';});boxBusy=false;if(!ok){give(k,n);return toast('沒有放進去，再試一次。');}}}
 else{const have=pub?boxGet(id)[k]||0:S.box[k]||0,n=Math.min(boxQ,have,BAGCAP-(S.inv[k]||0));if(n<1)return toast('背包放不下了。');if(!pub)S.box[k]-=n;else{let took=0;boxBusy=true;const ok=await Net.change('c',id,shared.c.get(id)||'-',v=>{const o=boxParse(v);took=Math.min(n,o[k]||0);if(!took)return undefined;o[k]-=took;return boxStr(o)||'-';});boxBusy=false;if(!ok)return toast('被同伴先拿走了。');give(k,took);SFX.place();store();return boxView()&&drawBox();}give(k,n);}
 SFX.place();store();if(boxView())drawBox();}
const boxParse=v=>{const o={};String(v||'').split(';').forEach(q=>{const [k,n]=q.split(':');if(k&&+n>0)o[k]=+n;});return o;};

/* ---------------- 圖書館遺址：挖開、補牆、裝窗，之後大家在這裡交換知識 ---------------- */
const LIB=(()=>{const I=ISLANDS[7];let b=null,bd=1e9;for(let y=I.cy+16;y<I.cy+34;y++)for(let x=I.cx-14;x<I.cx+14;x++){let ok=true;for(let dy=-3;dy<=3&&ok;dy++)for(let dx=-4;dx<=4;dx++)if([SEA,LAKE,ACID].includes(tileAt(x+dx,y+dy))){ok=false;break;}if(!ok)continue;const d=Math.abs(x-I.cx)+Math.abs(y-I.cy-22),h=Math.abs(hAt(x+3,y)-hAt(x-3,y))+Math.abs(hAt(x,y+3)-hAt(x,y-3));if(d+h*6<bd){bd=d+h*6;b={x:x+.5,y:y+.5};}}return{kind:'lib',id:'lib',...b};})();
{const g=ruinModel();let lo=9;for(const q of [[-3,-2],[3,-2],[-3,2],[3,2],[0,0]])lo=Math.min(lo,hAt(LIB.x+q[0],LIB.y+q[1]));g.position.set(LIB.x,lo-.05,LIB.y);scene.add(g);LIB.g=g;for(const n of nodes)if(Math.hypot(n.x-LIB.x,n.y-LIB.y-1.5)<6.2){n.dead=true;n.ready=Infinity;drawNode(n,0);}}
const LNEED={dig:8,mortar:6,glass:4},libState=()=>{const o=boxParse(shared.c.get('lib'));return{dig:o.dig||0,mortar:o.mortar||0,glass:o.glass||0};},libStage=()=>{const s=libState();return s.dig<LNEED.dig?0:s.mortar<LNEED.mortar?1:s.glass<LNEED.glass?2:3;};
function drawRuin(){if(!LIB.g)return;const s=libState(),k=libStage();LIB.g.a.visible=k===0;LIB.g.a.scale.y=1-.65*s.dig/LNEED.dig;LIB.g.b.visible=k>=1;LIB.g.c.visible=k>=3;}
function libCard(){SFX.ui();const k=libStage(),s=libState();if(k<3){const T=[['火山灰裡的遺跡','灰堆裡露出一截石柱，上面刻著看不懂的字。火山灰壓得很實，要硬的工具才挖得動。',`挖開（${s.dig}／${LNEED.dig}）`,'dig'],['挖出來的遺跡','是一棟石頭蓋的房子，書架還在，牆裂了大縫。要用灰泥補起來。',`補牆　灰泥 ${s.mortar}／${LNEED.mortar}（背包有 ${S.inv.mortar||0}）`,'mortar'],['補好牆的遺跡','只剩窗戶是空的，風一吹，灰就飄進來。',`裝窗　玻璃 ${s.glass}／${LNEED.glass}（背包有 ${S.inv.glass||0}）`,'glass']][k];
  return openModal(head(T[0])+`<p style="margin-top:0">${T[1]}</p><p class="muted">大家可以一起修，誰有材料誰就放。</p><div class="row"><button class="btn" data-lib="${T[3]}">${T[2]}</button></div>`);}
 const have=[...shared.l.keys()],mine=Object.keys(S.found).filter(id=>C.RMAP[id]),put=mine.filter(id=>!shared.l.has(id)),get=have.filter(id=>C.RMAP[id]&&!S.found[id]&&!(S.heard||{})[id]);
 openModal(head('圖書館')+`<p style="margin-top:0">架上有 <b>${have.length}</b> 筆知識。放進來的人不必在場，後來的人隨時可以讀。敲石頭、綁繩子這類一動手就會的事，不用放進來。</p><div class="row"><button class="btn" data-lib="put" ${put.length?'':'disabled'}>放入我的知識（${put.length} 筆）</button><button class="btn" data-lib="get" ${get.length?'':'disabled'}>讀架上的新知識（${get.length} 筆）</button></div><p class="muted">讀來的只是「聽說」，記在筆記裡。自己做成功，才算「已驗證」。</p>
 ${have.slice(-40).reverse().map(id=>{const r=C.RMAP[id];if(!r)return '';const f=shared.k.get(id);return `<div class="hd"><b>${r.name}</b>　<span class="muted">${f!=null&&Net.members[f]?'最早發現：'+esc(Net.members[f].n):''}　${S.found[id]?'已驗證':(S.heard||{})[id]?'聽說':'還沒讀'}</span></div>`;}).join('')}`);}
async function libDo(a){if(a==='dig'||a==='mortar'||a==='glass'){if(a==='dig'&&!S.abil.iron_tools)return toast(S.abil.bronze_tools?'青銅鏟子挖沒幾下，邊緣就捲起來了。要更硬的工具。':'火山灰壓得像石頭一樣硬，挖不動。');if(a!=='dig'&&!(S.inv[a]>0))return toast('背包裡沒有'+nameOf(a)+'。');if(a!=='dig')S.inv[a]--;
  const ok=await Net.change('c','lib',shared.c.get('lib')||'-',v=>{const o=boxParse(v);if((o[a]||0)>=LNEED[a])return undefined;o[a]=(o[a]||0)+1;return boxStr(o);});if(!ok){if(a!=='dig')give(a,1);return toast('沒有成功，再試一次。');}a==='dig'?SFX.dig():SFX.place();progress();store();if(libStage()===3){SFX.done();return storyCard('ruin','修好的圖書館，燈亮著','圖書館','最後一片玻璃裝好，風吹不進來了，灰也不再飄進來。\n\n有人點起燈。空了很久的書架，正等著第一本筆記。\n\n一個人記得的事有限。寫下來放在這裡，就變成大家的。','走進去',()=>setTimeout(libCard,0));}return libCard();}
 if(a==='put'){const L=Object.keys(S.found).filter(id=>C.RMAP[id]&&!shared.l.has(id));let n=0;for(const id of L)if(await Net.put('l',id,mySlot()))n++;SFX.page();toast('放進了 '+n+' 筆知識。');return libCard();}
 if(a==='get'){S.heard=S.heard||{};let n=0;for(const id of shared.l.keys())if(C.RMAP[id]&&!S.found[id]&&!S.heard[id]){S.heard[id]=1+(shared.l.get(id)|0);n++;}SFX.page();toast('讀了 '+n+' 筆，記在筆記的「聽說」裡。');store();return libCard();}}

/* ---------------- 誰先發現：首位 3、獨立發現 2、聽說後驗證 1 ---------------- */
let syncing=false;
async function syncFound(){if(syncing||!S)return;S.how=S.how||{};const L=Object.keys(S.found).filter(id=>C.RMAP[id]&&!S.how[id]);if(!L.length)return;syncing=true;try{for(const id of L){if(Net.mode==='solo'){S.how[id]=3;continue;}if(!Net.connected)break;const f=shared.k.get(id);let first=f===Net.slot;if(f==null)first=await Net.put('k',id,Net.slot);S.how[id]=first?3:(S.heard||{})[id]?1:2;}}finally{syncing=false;}store();publish();}
const PTS={chem:10,phys:10,tech:15,obs:5},myScore=()=>Object.keys(S.how||{}).reduce((a,id)=>a+PTS[C.RMAP[id].kind]*S.how[id],0);

/* ---------------- 排行：個人（在單一世界裡的最高分）、世界（全隊知識的聯集，同一項只算一次） ---------------- */
const worldScore=()=>[...shared.k.keys()].reduce((a,id)=>a+(C.RMAP[id]?PTS[C.RMAP[id].kind]:0),0);
let pubT=0;function publish(){if(Net.mode!=='online'||!Net.connected)return;clearTimeout(pubT);pubT=setTimeout(()=>{if(!playing||Net.mode!=='online')return;const g=shared.c.has('test');if(!S.test&&!g&&!lbOn())Net.rank('p',myScore());if(!g)Net.rank('w',worldScore());},1500);}
function usedTest(){if(!S.test){S.test=1;store();}if(Net.mode==='online'&&!shared.c.has('test'))Net.put('c','test','x:1');}

/* ---------------- 雷鳴島：山頂的訊號塔、天邊的閃電 ---------------- */
const TOWER=(()=>{const I=ISLANDS[8];let b=null,bh=-1;for(let y=I.cy-12;y<I.cy+12;y++)for(let x=I.cx-12;x<I.cx+12;x++){const h=hAt(x+.5,y+.5);if(h>bh){bh=h;b={x:x+.5,y:y+.5};}}return{kind:'tower',id:'tower',...b};})(),TNEED={copper:3,glass:1,filament:1,steel:2};
{const g=towerModel();let lo=99;for(const q of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]])lo=Math.min(lo,hAt(TOWER.x+q[0],TOWER.y+q[1]));g.position.set(TOWER.x,lo-.1,TOWER.y);scene.add(g);TOWER.g=g;for(const n of nodes)if(Math.hypot(n.x-TOWER.x,n.y-TOWER.y)<3.4){n.dead=true;n.ready=Infinity;drawNode(n,0);}}
const towerOn=()=>shared.c.has('tower');
function drawTower(){if(!TOWER.g)return;const on=towerOn(),g=TOWER.g;g.bulb.material.color.set(on?'#fff3c4':'#6b7278');g.halo.visible=g.beam.visible=on;}
drawTower();
function towerCard(){SFX.ui();if(towerOn())return openModal(head('訊號塔')+'<p style="margin:0">碳絲在玻璃罩裡亮得發白。光柱慢慢掃過海面，夜裡在很遠的地方也看得到。</p>');const L=S.abil.daniell;openModal(head('沒有亮過的塔')+`<p style="margin-top:0">鋼架還站得住，燈座是空的，導線早就爛掉了。</p>${L?`<p class="muted">導線、燈罩、燈絲、燈架：${needTxt(TNEED)}</p><div class="row"><button class="btn" data-tower="1" ${enoughOf(TNEED)?'':'disabled'}>裝上去</button></div>`:'<p class="muted">就算裝了燈，也還沒有撐得住一整夜的電。</p>'}`);}
async function towerDo(){if(towerOn()||!enoughOf(TNEED)||!S.abil.daniell)return;for(const k in TNEED)S.inv[k]-=TNEED[k];if(!(await Net.put('c','tower','on:1'))){for(const k in TNEED)give(k,TNEED[k]);return toast('連線中斷了，沒有裝好。');}S.abil.beacon=true;learn('tech_beacon');SFX.done();closeModal();toast('塔亮了。整片海都看得到。');progress();store();}
/* 閃電只讓天空微微變亮，不做強烈閃爍 */
let boltT=0,boltK=0,boltAt=0;const boltEl=document.createElement('div');boltEl.style.cssText='position:fixed;inset:0;background:#dfe6ff;pointer-events:none;opacity:0;z-index:3';document.body.appendChild(boltEl);
function stormTick(t){if(TOWER.g.beam.visible){const n=ENV.n||0;TOWER.g.beam.rotation.y=t/2600;TOWER.g.beam.children.forEach(b=>b.material.opacity=.03+.13*n);TOWER.g.halo.material.opacity=.35+.6*n;TOWER.g.halo.scale.setScalar(5+n*7);}
 const I=ISLANDS[8],d=Math.hypot(P.x-I.cx,P.y-I.cy);if(!boltT)boltT=t+9000;if(t>boltT&&d<190&&!modalOpen){boltT=t+14000+Math.random()*20000;boltK=1;boltAt=t;const v=Math.max(.05,1-d/190);setTimeout(()=>{if(playing)noise(2.2,.34*v,110,.6,'lowpass');},300+d*22);}
 if(boltK>0){boltK=Math.max(0,1-(t-boltAt)/700);boltEl.style.opacity=(boltK*Math.max(.06,.22*(1-d/190))*(.5+.5*(ENV.n||0))).toFixed(3);}}
