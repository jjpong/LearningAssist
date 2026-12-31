/* ================= 第五章與結局：避雷針、水力發電、火山口、望遠鏡、熱氣球、發報機、回家的船 ================= */
/* ---------------- 避雷針：放一根金屬棒進線圈，等雷打下來 ---------------- */
const BARS={1:'steel',2:'pigiron',3:'iron'};
const rodText=o=>!o.lab?'':o.until>Net.now()?'（線圈裡有一根棒子）':'（剛被雷打過）';
const rodStr=(o,until,k)=>o.type+':'+[o.x,o.y,(o.rot||0).toFixed(2),0,Math.round(until),0,k].join(',');
function rodCard(o){SFX.ui();const wait=o.lab&&o.until>Net.now();if(wait)return openModal(head('避雷針')+`<p style="margin:0">線圈裡放著一根${nameOf(BARS[o.lab])}棒。雷還沒打下來，站遠一點等。</p>`);
 if(o.lab)return openModal(head('避雷針')+`<p style="margin-top:0">銅線燙得發黑，空氣裡有一股刺鼻的味道。</p><div class="row"><button class="btn" data-c5="take:${o.id}">把${nameOf(BARS[o.lab])}棒拿出來</button></div>`);
 const can=[1,2,3].filter(k=>S.inv[BARS[k]]>0);openModal(head('避雷針')+`<p style="margin-top:0">鐵桿底下，銅線繞成一圈一圈。圈裡剛好放得下一根金屬棒。</p><div class="row">${can.map(k=>`<button class="btn" data-c5="hang:${o.id}:${k}">放入${nameOf(BARS[k])}棒</button>`).join('')||'<span class="muted">背包裡沒有可以做成棒子的鐵。</span>'}</div>`);}
async function rodDo(a,o,k){if(!o)return closeModal();if(a==='hang'){const it=BARS[k];if(!(S.inv[it]>0))return;S.inv[it]--;const ok=await Net.change('b',o.id,rodStr(o,o.until,o.lab),v=>(+v.split(',')[6]||0)?undefined:rodStr(o,Net.now()+9000+Math.random()*9000,k));if(!ok){give(it,1);return toast('線圈裡已經有東西了。');}closeModal();SFX.place();toast('棒子放好了。站遠一點，等雷打下來。');return store();}
 const kind=o.lab,ok=await Net.change('b',o.id,rodStr(o,o.until,o.lab),v=>(+v.split(',')[6]||0)?rodStr(o,0,0):undefined);closeModal();if(!ok)return toast('被同伴先拿走了。');
 if(BARS[kind]==='iron'){give('iron',1);learn('obs_soft_magnet');toast('棒子吸起幾粒鐵屑，一下子又全掉了。');}else{give('magnet',1);S.known._magnet=1;learn('tech_magnet');toast('＋1 磁鐵');}SFX.discover();progress();store();}
const struck=new Map();
function rodsTick(){const n=Net.now();for(const o of things.values()){if(o.type!=='rod')continue;o.g.bar.visible=!!o.lab;const was=struck.get(o.id);if(o.lab&&o.until>n)struck.set(o.id,o.until);else if(was&&n>=was){struck.delete(o.id);const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<200){boltM.geometry.dispose();boltM.geometry=boltGeo();boltM.position.set(o.x,o.g.position.y+6.2,o.y);boltM.visible=true;boltAt=performance.now();boltK=1;setTimeout(()=>{boltM.visible=false;},260);noise(1.6,.5*Math.max(.1,1-d/200),140,.6,'lowpass',d*.012);}}}}

/* ---------------- 水車與發電機 ---------------- */
const wheels=()=>[...things.values()].filter(o=>o.type==='wheel');
const wheelNear=o=>wheels().some(w=>Math.hypot(w.x-o.x,w.y-o.y)<11);
const hydro=o=>wheels().filter(w=>w.lab&&islandAt(o.x,o.y)===islandOfWheel(w)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
const islandOfWheel=w=>ISLANDS.findIndex(I=>Math.hypot(I.cx-w.x,I.cy-w.y)<I.r*1.6);
const wireOf=o=>{const w=hydro(o);return w?Math.max(1,Math.ceil(Math.hypot(w.x-o.x,w.y-o.y)/6.5)):0;};
async function makeWheel(m,pay){if(B)return toast('要在陸地上才能蓋。');const I=ISLANDS[islandAt(P.x,P.y)];let b=null,bd=4.5;if(I)I.path.forEach((p,i)=>{const d=Math.hypot(p[0]-P.x,p[1]-P.y);if(d<bd&&i>4&&i<I.pathN-3&&Math.hypot(p[0]-I.cx-I.lake[0],p[1]-I.cy-I.lake[1])>I.lake[2]+1.3&&!wheels().some(w=>Math.hypot(w.x-p[0],w.y-p[1])<3)){bd=d;b=i;}});
 if(b===null)return toast('這裡沒有流動的水。找一條小河，站到河邊再蓋。');const p=I.path[b],q=I.path[b+2]||p;closeModal();pay();if(!(await Net.put('b',newId(),'wheel:'+[p[0].toFixed(1),p[1].toFixed(1),Math.atan2(-(q[1]-p[1]),q[0]-p[0]).toFixed(2),0,0,0,0].join(',')))){for(const k in m.need)give(k,m.need[k]);return toast('連線中斷了，等重新連上再做。');}SFX.done();learn('tech_wheel');toast('水車轉起來了。附近的爐子不用再踩風箱。');progress();store();}
const GENN={magnet:1,copper:3,wood:2};
function wheelCard(o){SFX.ui();openModal(head('水車')+(o.lab?'<p style="margin:0">水車帶著磁鐵在線圈旁邊轉，線圈裡一直有電。到這座島的磚瓦屋裡，可以把銅線接過去。</p>':`<p style="margin-top:0">水流推著輪子，日夜不停地轉。</p>${S.known._magnet||S.inv.magnet>0?`<p class="muted">會轉的磁鐵、繞成圈的銅線：${needTxt(GENN)}</p><div class="row"><button class="btn" data-c5="gen:${o.id}" ${enoughOf(GENN)?'':'disabled'}>裝上去</button></div>`:'<p class="muted">這股力氣，除了鼓風，不知道還能做什麼。</p>'}`));}
async function genDo(o){if(!o||!enoughOf(GENN))return;for(const k in GENN)S.inv[k]-=GENN[k];if(!(await Net.change('b',o.id,stStr(o,0,0,0),v=>{const q=v.split(',');if(+q[6])return undefined;q[6]=1;return q.join(',');}))){for(const k in GENN)give(k,GENN[k]);return toast('沒裝成，再試一次。');}S.abil.gen=true;learn('tech_gen');SFX.zap();closeModal();toast('線圈兩端冒出一點火花。流水開始發電了。');progress();store();}
async function pullWire(o){const n=wireOf(o);if(!n||(S.inv.copper||0)<n)return toast('銅不夠。');S.inv.copper-=n;if(!(await labAdd(o,L=>{if(L.wire)return false;L.wire=1;}))){give('copper',n);return toast('沒接成，再試一次。');}S.abil.gen=true;SFX.zap();toast('銅線接好了。');store();setTimeout(()=>{if(modalOpen)houseCard(o);},500);}

/* ---------------- 望遠鏡 ---------------- */
let scopeOn=false,peakT=0;const fog0=[scene.fog.near,scene.fog.far];
function scopeSet(v){scopeOn=v;camera.fov=v?11:48;camera.updateProjectionMatrix();scene.fog.near=v?240:fog0[0];scene.fog.far=v?640:fog0[1];isleT=0;if(seaMat.uniforms.fr)seaMat.uniforms.fr.value.set(scene.fog.near,scene.fog.far);document.body.classList.toggle('scope',v);hero.visible=!v;peakT=0;}
function scopeToggle(){if(!S.abil.scope||!playing)return;SFX.ui();scopeSet(!scopeOn);if(scopeOn){cam.p0=cam.pitch;cam.pitch=0;goTo=null;}else cam.pitch=cam.p0==null?.4:cam.p0;}
function scopeCam(gy){const p=Math.max(-.14,Math.min(.14,cam.pitch*.4)),y=cam.yaw,sx=Math.sin(y),sz=Math.cos(y);camera.position.set(P.x,gy+3.2,P.y);camera.lookAt(P.x-sx*50,gy+3.2-p*50+.6,P.y-sz*50);
 const I=ISLANDS[9],dx=I.cx-P.x,dy=I.cy-P.y,d=Math.hypot(dx,dy),dot=(-sx*dx-sz*dy)/d;if(!S.known._peak&&d<330&&dot>.996){if(!peakT)peakT=performance.now();else if(performance.now()-peakT>900){S.known._peak=1;SFX.discover();scopeToggle();progress();store();openModal(head('雲的縫隙裡')+'<p>透過鏡片，雲散開了一道縫。露出來的是又高又直的岩壁，山頂比雲還高。</p><p style="margin:0">四周的海面泛著白色的碎浪，全是暗礁。船過不去。</p>');}}else peakT=0;}

/* ---------------- 支線三島 ---------------- */
const oilLeft=()=>(S.oil||0)>0||S.inv.fueloil>0;
function engineTick(o,h,dt){if(h!==mySlot()+1||B!==o.id||!P.mov)return;S.oil=(S.oil||0)-dt;if(S.oil<=0){if(S.inv.fueloil>0){S.inv.fueloil--;S.oil+=30;if(S.inv.fueloil===2)toast('柴油剩下不多了。');}else{if(S.oil>-1)toast('柴油燒完了，只能慢慢划。');S.oil=-9;}}if(S.oil<0&&!S.inv.fueloil)S.oil=-9;}
const SIDE=[[13,'沼澤島',[['把濕泥炭變成能燒的燃料','「點不著，一直冒白煙。先把裡面的水趕走。」',()=>got('dry_peat')],['接住泥水裡冒出來的氣泡','「有人說那種氣點得著。」',()=>S.inv.methane>0||S.abil.gaslamp||got('biogas')],['做一盞不怕天黑的燈','「玻璃罩住火焰，風就吹不熄。」',()=>S.abil.gaslamp],['不去沼澤，也做出同一種氣體','「沼澤底下悶著的，是爛掉的植物和糞便，沒有一點空氣。」',()=>got('biogas')]]],
 [14,'黑油島',[['把又黑又稠的油分開','「裡面不只一種東西。它們變成蒸氣的溫度不一樣。」',()=>got('fraction')],['造一艘不靠風的船','「有一種油，壓得夠緊就會自己燒起來。」',()=>S.known.b_engine]]],
 [15,'紅土島',[['把紅色的石頭洗成無色的溶液','「有一種金屬怕酸也怕鹼。鐵只怕酸。」',()=>got('bayer')],['讓溶液裡的東西沉下來','「一點點酸就夠了，連汽水裡的氣都行。」',()=>got('al_precip')],['把白粉燒透','「要像燒石灰那麼熱。」',()=>got('al_calcine')],['拿到銀白色的輕金屬','「木炭搶不走它的氧，只剩下電。可是白粉不導電，也幾乎熔不了。島上有種像冰的石頭……」電池不夠力，要接水力發電機。',()=>got('hall')],['造一架鋁骨架的飛艇','「最輕的氣體，加上最輕的骨架。」',()=>S.known.b_airship]]]];
const sideText=()=>{const L=SIDE.filter(s=>S.seen[s[0]]);if(!L.length)return'';return L.map(s=>{const g=s[2].find(g=>!g[2]());return g?`<div class="page"><span class="kd">支線　${s[1]}</span><br><b>${g[0]}</b><br>${g[1]}</div>`:`<div class="hd">✓ 支線　${s[1]}</div>`;}).join('');};
const lampG=new G.PointLight(0xcfe2ff,0,17,1.3);scene.add(lampG);
const isFly=o=>o.r===4||o.r===6;
/* ---------------- 熱氣球 ---------------- */
const FUELT={charcoal:10,wood:4},hasFuel=()=>S.inv.charcoal>0||S.inv.wood>0,fuelLeft=()=>Math.round((S.burn||0)+(S.inv.charcoal||0)*10+(S.inv.wood||0)*4);
const landFree=(x,y)=>[[.25,.25],[-.25,.25],[.25,-.25],[-.25,-.25]].every(q=>walkable(x+q[0],y+q[1]))&&!nodes.some(n=>NODES[n.type].block&&n.ready<=Net.now()&&Math.hypot(n.x-x,n.y-y)<NODES[n.type].block+.4)&&![...things.values()].some(o=>o.kind!=='boat'&&Math.hypot(o.x-x,o.y-y)<1.7);
function landSpot(){for(let r=0;r<2.6;r+=.4)for(let a=0;a<6.28;a+=r?.5:7){const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(landFree(x,y))return{x,y};}return null;}
/* 沒燃料又在海上：風把氣球吹回最近的岸（不會吹上雲頂島） */
const driftTo=(x,y)=>{let b=null,bd=1e9;ISLANDS.forEach((I,i)=>{const d=Math.hypot(I.start.x-x,I.start.y-y)+(i===9&&Math.hypot(I.cx-x,I.cy-y)>I.r?1e6:0);if(d<bd){bd=d;b=I;}});return b.start;};
let warnT=0;
function balloonTick(o,h,t,dt){const g=Math.max(0,hAt(o.x,o.y)),to=h?g+8.5:g;if(o.alt==null)o.alt=to;o.alt+=(to-o.alt)*Math.min(1,dt*(h?1.1:1.6));o.by=o.alt+(h?Math.sin(t/900)*.12:0);if(o.g.fl)o.g.fl.visible=!!h;if(h&&o.g.fl)o.g.fl.scale.setScalar(.9+Math.sin(t/70)*.15);
 if(o.g.prop)o.g.prop.rotation.z+=h?dt*22:0;if(h===mySlot()+1&&B===o.id&&o.r===4){S.burn=(S.burn||0)-dt;if(S.burn<=0){if(S.inv.charcoal>0){S.inv.charcoal--;S.burn+=10;}else if(S.inv.wood>0){S.inv.wood--;S.burn+=4;}else{S.burn=0;let p=landSpot();if(p)getOff();else{const q=driftTo(P.x,P.y);P.x=o.x=q.x;P.y=o.y=q.y-1;o.alt=null;getOff(true);toast('燃料燒完了。氣球貼著海面，被風吹回了岸邊。');}return;}}if(fuelLeft()<14&&t>warnT){warnT=t+6000;toast('燃料快燒完了，找地方降落。');}}
 /* 沒有人在上面、卻停在海上或岩壁上（掌控的人斷線了）：過一會兒飄回岸邊 */
 if(!h&&!walkable(o.sx,o.sy)){if(!o.lost)o.lost=t;else if(t-o.lost>15000&&Net.mode!=='none'){o.lost=0;const q=driftTo(o.sx,o.sy);Net.put('v',o.id,[o.r,(q.x+1.5).toFixed(1),(q.y-2).toFixed(1),0].join(','));}}else o.lost=0;}

/* ---------------- 發報機：按住電鍵送出訊號，船就會來 ---------------- */
const HOME={kind:'home',id:'home',on:false,g:rescueModel()};HOME.g.scale.setScalar(1.25);HOME.g.visible=false;scene.add(HOME.g);
const SHIPDAY=(CONFIG.dayMinutes||25)*60000,shipRec=()=>{const v=shared.c.get('ship');if(!v)return null;const [x,y,a,t0]=v.split(',').map(Number);return{x,y,a,t0};};
let key=null;
function keyCard(o){SFX.ui();const r=shipRec(),here=r&&Net.now()<r.t0+SHIPDAY;key={o,seq:[],down:0,up:0,st:'idle'};openModal(head('無線電發報機')+`<p style="margin-top:0">${here?'耳機裡規律地響著：船就在附近，正在等人上船。':'耳機裡只有沙沙的雜音。按住電鍵，火花就會響；放開就停。長按是「答——」，短按是「答」。'}</p><div class="mlog" id="mlog">${here?'':'試著按幾下，送出你的訊號。'}</div>${here?'':'<button class="btn" id="mkey" type="button">電鍵（按住）</button>'}`,()=>{key=null;});
 const k=$('mkey');if(!k)return;const on=e=>{e.preventDefault();if(key&&key.st==='idle'&&!key.down){key.down=performance.now();SFX.zap();tone(660,.12,'square',.06);}},off=()=>{if(key&&key.down){key.seq.push(performance.now()-key.down>230?1:0);key.down=0;key.up=performance.now();$('mlog').textContent=key.seq.map(s=>s?'答——':'答').join('　');}};k.onpointerdown=on;k.onpointerup=k.onpointerleave=k.onpointercancel=off;k.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)on(e);};k.onkeyup=off;k.oncontextmenu=e=>e.preventDefault();}
function keyTick(t){if(!key||!$('mlog'))return;if(key.down&&t-key.down>90&&t>(key.bz||0)){key.bz=t+90;tone(660,.1,'square',.05);}
 if(key.st==='idle'&&!key.down&&key.seq.length>2&&t-key.up>1500){key.st='wait';key.at=t+2600;$('mkey').disabled=true;$('mlog').textContent='訊號送出去了。耳機裡又只剩沙沙的雜音……';noise(2.4,.12,1700,.5,'bandpass');}
 else if(key.st==='wait'&&t>key.at){key.st='echo';let w=0;for(const s of key.seq){tone(520,s?.32:.11,'sine',.12,w);w+=s?.5:.28;}key.at=t+w*1000+700;$('mlog').textContent='傳回來了：'+key.seq.map(s=>s?'答——':'答').join('　');}
 else if(key.st==='echo'&&t>key.at){key.st='done';$('mlog').innerHTML='和你送出去的一模一樣。<b>有人聽見了。</b><br>看看海面，船很快就到。';S.known._sent=1;learn('tech_radio');SFX.discover();callShip(key.o);progress();store();}}
async function callShip(o){const r=shipRec();if(r&&Net.now()<r.t0+SHIPDAY)return;const i=islandAt(o.x,o.y),I=ISLANDS[Math.max(0,i)];landing({x:I.start.x,y:I.start.y});let b=null,bd=1e9;for(const [x,y] of I.docks){const d=Math.hypot(x-o.x,y-o.y);if(d<bd){bd=d;b=[x,y];}}if(!b)return;const L=Math.hypot(b[0]-I.cx,b[1]-I.cy)||1,ux=(b[0]-I.cx)/L,uy=(b[1]-I.cy)/L;await Net.put('c','ship',[(b[0]+ux*2.6).toFixed(1),(b[1]+uy*2.6).toFixed(1),Math.atan2(uy,-ux).toFixed(2),Math.round(Net.now())].join(','));}
function homeTick(t){const r=shipRec(),g=HOME.g,n=Net.now();if(!r||n>r.t0+SHIPDAY+22000){g.visible=HOME.on=false;return;}const a=(n-r.t0)/20000,l=(n-r.t0-SHIPDAY)/20000,k=a<1?1-Math.max(0,a):l>0?l:0,e=k*k,I=ISLANDS.reduce((b,q)=>Math.hypot(q.cx-r.x,q.cy-r.y)<Math.hypot(b.cx-r.x,b.cy-r.y)?q:b),L=Math.hypot(r.x-I.cx,r.y-I.cy)||1;HOME.x=r.x;HOME.y=r.y;HOME.on=a>=1&&l<=0;g.visible=true;g.position.set(r.x+(r.x-I.cx)/L*95*e,Math.sin(t/1100)*.07,r.y+(r.y-I.cy)/L*95*e);g.rotation.set(0,r.a,Math.sin(t/1500)*.012);}
function homeShip(){SFX.ui();openModal(head('來接你的船')+`<p style="margin-top:0">甲板上的人放下梯子，朝你揮手。「就你一個？還有別人要一起走嗎？」</p><p class="muted">上船就會看到你的結局。看完還能回到這座島繼續玩，留下的同伴不受影響。</p><div class="row"><button class="btn" data-c5="home">上船</button><button class="btn alt" data-act="close">再等一下</button></div>`);}
function ending(){closeModal();S.known._home=1;progress();store(true);const kn=Object.keys(S.found).filter(k=>C.RMAP[k]),chem=kn.filter(k=>C.RMAP[k].kind==='chem').length,fails=(S.log||[]).filter(l=>!l.ok).length,days=Math.max(1,Math.round((Date.now()-S.born)/SHIPDAY)),first=Object.keys(S.how||{}).filter(k=>S.how[k]===3).length,mates=Net.mode==='online'?Object.keys(Net.members).filter(k=>+k!==Net.slot&&Net.members[k]).map(k=>Net.members[k].n):[],me=Net.mode==='online'?Net.nick:S.name||'小化學家';
 const d=document.createElement('div');d.id='ending';d.innerHTML=`<div class="roll"><p>船離岸的時候，你站在甲板上回頭看。</p><p>山頂的塔還亮著。</p><p>剛被沖上岸的那天，<br>你手裡只有兩塊石頭。</p><p>後來有了火，有了陶罐，<br>有了青銅、鐵、玻璃，還有電。</p><p>這片海上本來就什麼都有。<br>你只是一樣一樣弄懂了，<br>怎麼把它們變成需要的東西。</p><h2>${esc(me)}的漂流筆記</h2><p>在島上過了 ${days} 天<br>親手驗證 ${kn.length} 項知識，其中 ${chem} 個化學反應<br>${mates.length&&first?'其中 '+first+' 項是你最先發現的<br>':''}記下 ${fails} 次沒有成功的嘗試</p>${fails?'<p>那些沒有成功的，<br>也都寫在筆記裡。<br>沒有它們，就走不到這裡。</p>':''}${mates.length?`<h2>同一片海上的人</h2><p>${mates.map(esc).join('<br>')}</p>`:''}<p>你沒有把筆記帶走。</p><p>它現在放在你醒來的那片沙灘上，<br>壓在兩塊石頭底下。</p><p>前半本是線索，<br>後面還留著許多空白頁。</p><p class="big">下一個人會撿到它。</p><h1>荒島化學家3</h1><p>船沉了，化學還在</p></div><div class="endbtn"><button class="btn" data-c5="back">搭船回到島上</button><button class="btn alt" data-c5="title">回到標題</button></div>`;document.body.appendChild(d);d.onclick=e=>{const b=e.target.closest('[data-c5]');if(!b)return;d.remove();if(b.dataset.c5==='title')document.querySelector('[data-act=menu]').click();else toast('你又踏上了這片沙灘。');};SFX.arrive();}
function c5Do(v){const [a,id,k]=v.split(':'),o=things.get('b'+id);if(a==='hang'||a==='take')return rodDo(a,o,+k);if(a==='gen')return genDo(o);if(a==='home')return ending();}

/* ---------------- 每格更新 ---------------- */
let c5T=0;
function ch5Tick(t,dt){lampG.intensity=S.abil.gaslamp?1.1*Math.max(0,(ENV.n||0)-.15):0;if(lampG.intensity)lampG.position.set(P.x,hero.position.y+2,P.y);rodsTick();keyTick(t);homeTick(t);for(const w of wheels()){w.g.spin.rotation.z-=dt*1.1;w.g.gen.visible=!!w.lab;}
 if(t>c5T){c5T=t+500;$('scopeBtn').hidden=!S.abil.scope;if(scopeOn&&(modalOpen||P.mov))scopeToggle();if(wheels().some(w=>w.lab))S.abil.gen=true;if(towerOn())S.abil.beacon=true;const I=ISLANDS[7];if(!B&&!S.abil.mask&&Math.hypot(P.x-I.cx,P.y-I.cy)<10)hint('火山口冒出嗆人的煙，眼睛刺痛，喘不過氣。再往前會昏倒。');}}
