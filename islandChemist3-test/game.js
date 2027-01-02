/* ================= 遊戲：開場畫面、操作、採集、介面 ================= */
const VERSION='1.4'+(CONFIG.testMode?' 測試版':''),SOLO=CONFIG.testMode?'island3_solo_test':'island3_solo_v1',BAGCAP=99;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null;                                   /* 個人進度：島、位置、背包、走過的地圖 */
const P={x:0,y:0,ang:0,mov:false,act:0};      /* 玩家現在的位置與動作 */
const cam={yaw:0,pitch:.44,dist:10.5};
let heroLk=null;
let playing=false,modalOpen=false,hero=null,heroLook='';
const mates=new Map();                        /* 位置編號 → 同伴的 3D 人物 */

/* --- 提示訊息與對話框 --- */
let lastToast='',lastToastT=0;
function toast(t){const n=performance.now();if(t===lastToast&&n-lastToastT<1800)return;lastToast=t;lastToastT=n;const d=document.createElement('div');d.className='toast';d.textContent=t;const b=$('toasts');b.appendChild(d);while(b.children.length>3)b.firstChild.remove();setTimeout(()=>d.remove(),2200+t.length*85);}
let onClose=null;
function openModal(h,closeCb){if(!modalOpen)$('modal').scrollTop=0;$('modal').innerHTML=h;$('modal').classList.toggle('nb',h.includes('class="nbk"'));$('mask').classList.add('show');modalOpen=true;onClose=closeCb||null;goTo=null;todo=null;const f=$('modal').querySelector('.btn,.x');if(f)f.focus({preventScroll:true});}
function closeModal(){$('mask').classList.remove('show');modalOpen=false;const c=onClose;onClose=null;if(c)c();}
const head=t=>`<h2><span>${t}</span><button class="x" data-act="close">關閉</button></h2>`;

/* ---------------- 開場畫面 ---------------- */
let soloName='',look=parseLook(''),afterLook=null,worldList=[];
const T=$('title');
const foot=`<p class="foot">${VERSION}<br>© 2026 小p老師，<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hant" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a></p>`;
function card(h){stopWait();T.innerHTML='<div class="card">'+h+'</div>';document.body.classList.add('intitle');document.body.classList.remove('looking');T.scrollTop=0;}
const soloSave=()=>{try{const j=JSON.parse(localStorage.getItem(SOLO)||'null');return j&&j.v===1?j:null;}catch(e){return null;}};
function home(msg){look=parseLook('');showPreview(false);const sv=soloSave();
 card(`<h1>荒島化學家3<small>船沉了，化學還在</small></h1><p>你被沖到一座荒島上，手邊什麼都沒有。想活下去，就靠你腦袋裡的化學知識。</p>
 ${lineTip()}${fullBox()}${invite&&Net.available()?'<p class="note"><b>你收到一個邀請連結。</b>按「和朋友一起玩」登入或建立帳號，就能送出申請。</p>':''}<p class="err">${esc(msg||'')}</p>
 <div class="stack"><button class="btn" data-act="online" ${Net.available()?'':'disabled'}>和朋友一起玩</button>${Net.available()?'':'<span class="muted">多人連線還沒開通。</span>'}
 ${sv?`<button class="btn alt" data-act="solo-go">繼續單機進度${sv.name?'（'+esc(sv.name)+'）':''}</button>`:''}<button class="btn alt" data-act="solo-new">${sv?'單機重新開始':'自己玩（單機，不用登入）'}</button><label class="link" style="text-align:center;cursor:pointer">讀取單機存檔<input type="file" id="soloFile" accept=".json,application/json" hidden></label>${lbOn()?'<button class="link" data-lb="home">英雄榜</button>':''}<button class="link" id="trailer">▶ 看介紹影片（1 分鐘）</button></div>${lbOn()?'<p class="foot">遊戲會計算「開始遊戲」的次數，不含名字或個人資料。</p>':''}${foot}`);
 $('trailer').onclick=trailer;$('soloFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(j.game!=='island-chemist-3-solo'||!j.state||j.state.v!==1)throw 0;localStorage.setItem(SOLO,JSON.stringify(j.state));startSolo(j.state);}catch(x){home('這個檔案不是荒島化學家3 的單機存檔。第二版的存檔不能用在這裡。');}};}
function authCard(reg,msg,nick){card(`<h2>${reg?'建立帳號':'登入'}</h2><form id="af"><label class="field">暱稱<input id="nick" maxlength="10" autocomplete="username" value="${esc(nick||'')}" placeholder="最多 10 個字"></label>
 <label class="field">密碼<input id="pw" type="password" maxlength="40" autocomplete="${reg?'new-password':'current-password'}" placeholder="${reg?'至少 6 個字':''}"></label>${reg?'<label class="field">再輸入一次密碼<input id="pw2" type="password" maxlength="40" autocomplete="new-password"></label><p class="note">請用暱稱，不要用真實姓名。<br><b>忘記密碼救不回來</b>，請自己記在安全的地方。</p>':''}
 <p class="err" id="err">${esc(msg||'')}</p><div class="row"><button class="btn" id="go">${reg?'建立帳號':'登入'}</button><button type="button" class="link" data-act="${reg?'to-login':'to-reg'}">${reg?'我已經有帳號了':'第一次玩，建立帳號'}</button></div></form><button class="link" data-act="home">回上一頁</button>`);
 $('af').onsubmit=async e=>{e.preventDefault();const n=$('nick').value,p=$('pw').value;if(reg&&p!==$('pw2').value)return $('err').textContent='兩次輸入的密碼不一樣。';busy(true);try{await (reg?Net.register(n,p):Net.login(n,p));await worldsCard();}catch(x){busy(false);if($('err'))$('err').textContent=x.message;if(x.code==='full'||x.code==='quota'){Net.logout();home(x.message);}}};
 setTimeout(()=>{const i=$(nick?'pw':'nick');if(i)i.focus();},30);}
const busy=b=>T.querySelectorAll('button').forEach(x=>x.disabled=b);
const ago=t=>{const m=Math.max(0,(Net.now()-t)/60000);return m<2?'剛剛有人在玩':m<60?Math.floor(m)+' 分鐘前有人玩':m<1440?Math.floor(m/60)+' 小時前有人玩':Math.floor(m/1440)+' 天前有人玩';};
async function worldsCard(msg){card('<h2>讀取世界清單……</h2>');try{worldList=await Net.listWorlds();}catch(e){card('<h2>讀不到世界清單</h2><p>請檢查網路後再試一次。</p><div class="row"><button class="btn" data-act="reload">再試一次</button><button class="link" data-act="logout">登出</button></div>');return;}
 if(invite&&!msg)return inviteCard();const applied=await appliedList();
 const mine=worldList.filter(w=>w.mine),oth=worldList.filter(w=>!w.mine&&!applied.some(a=>a.wid===w.wid&&a.st!=='no'));const waits=await Promise.all(mine.map(w=>Net.waiting(w.wid)));
 card(`<h2>${esc(Net.nick)}，要去哪個世界？</h2>${msg?`<p class="err">${esc(msg)}</p>`:''}${appliedHtml(applied)}${mine.length?`<div class="worlds">${mine.map((w,i)=>`<button class="world" data-world="${w.wid}"><b>${wn(w)}</b><span>${w.count}／${CONFIG.maxMembers} 人<br>${ago(w.last)}${waits[i]?`<br><strong>🙋 ${waits[i]} 人想加入</strong>`:''}</span></button>`).join('')}</div><hr class="sep">`:''}
 <form id="wf"><label class="field">加入朋友的世界<select id="wsel"><option value="">${oth.length?'選一個世界':'目前沒有其他世界'}</option>${oth.map(w=>`<option value="${w.wid}" ${w.count>=CONFIG.maxMembers?'disabled':''}>${wt(w)}（${w.count>=CONFIG.maxMembers?'已滿':w.count+'／'+CONFIG.maxMembers+' 人'}）</option>`).join('')}<option value="?">清單裡找不到，自己輸入名稱</option></select></label>
 <label class="field" id="wnw" hidden>世界名稱<input id="wname" maxlength="12"></label><label class="field">世界密碼<input id="wpw" type="password" maxlength="30" autocomplete="off" placeholder="問建立世界的朋友"></label><p class="note">第一次進別人的世界，要等對方按同意。</p><p class="err" id="err"></p>
 <div class="row"><button class="btn">送出申請</button><button type="button" class="btn alt" data-act="new-world">建立新世界</button></div></form>${lbOn()?'<button class="link" data-lb="home">英雄榜</button>':''}<button class="link" data-act="rank">${lbOn()?'世界排行':'排行榜'}</button><button class="link" data-act="logout">登出</button>`);
 $('wsel').onchange=()=>{$('wnw').hidden=$('wsel').value!=='?';};
 $('wf').onsubmit=async e=>{e.preventDefault();let wid=$('wsel').value;const pw=$('wpw').value,er=t=>{busy(false);$('err').textContent=t;};if(!wid)return er('先選一個世界。');if(!pw)return er('請輸入世界密碼。');busy(true);try{if(wid==='?'){const w=await Net.findWorld($('wname').value);if(!w)return er('找不到這個名稱的世界。');wid=w.wid;}await applyTo(wid,{pw});}catch(x){er(x.message);}};}
/* 遊戲中從選單看世界排行：不離開遊戲，自己的世界標出來 */
async function rankIn(){const back='<hr class="sep"><button class="btn alt" data-act="menu">回選單</button>',box=x=>openModal(head('世界排行')+`<div id="rkBox">${x}</div><p class="note">世界分數：全隊知道的知識，同一項只算一次。</p>`+back);box('<p class="muted">讀取中……</p>');let h;
 try{const w=await Net.top('w');h=w.length?`<ol class="rank">${w.map(x=>`<li${x.id===Net.wid?' class="me"':''}><b>${esc(x.n)}</b><span>${x.s}</span></li>`).join('')}</ol>`:'<p class="muted">還沒有紀錄。</p>';}catch(e){h='<p>讀不到排行，請等一下再試。</p>';}
 if($('rkBox'))$('rkBox').innerHTML=h;}
async function rankCard(){card('<h2>讀取排行……</h2>');try{const [p,w]=await Promise.all([lbOn()?[]:Net.top('p'),Net.top('w')]),L=(a,me)=>a.length?`<ol class="rank">${a.map(x=>`<li${me(x)?' class="me"':''}><b>${esc(x.n)}</b><span>${x.s}</span></li>`).join('')}</ol>`:'<p class="muted">還沒有紀錄。</p>';
 card(`<h2>${lbOn()?'世界排行':'排行榜'}</h2><div class="ranks">${lbOn()?'':`<div><h3>個人</h3>${L(p,x=>x.id===Net.uid)}</div>`}<div>${lbOn()?'':'<h3>世界</h3>'}${L(w,x=>Net.mine.includes(x.id))}</div></div><p class="note">${lbOn()?'':'個人分數：最先發現 3 倍、獨立發現 2 倍、聽說後驗證 1 倍。'}世界分數：全隊知道的知識，同一項只算一次。</p><button class="btn alt" data-act="reload">回世界清單</button>`);}catch(e){card('<h2>讀不到排行</h2><p>請檢查網路後再試一次。</p><button class="btn alt" data-act="reload">回世界清單</button>');}}
function newWorldCard(){card(`<h2>建立新世界</h2><p>你會是第一位成員。朋友可以用你給的邀請連結，或用名稱加密碼申請加入，你按同意他才進得來。最多 ${CONFIG.maxMembers} 人。</p><form id="nf"><label class="field">世界名稱<input id="wname" maxlength="12" placeholder="最多 12 個字"></label><label class="field">世界密碼<input id="wpw" maxlength="30" autocomplete="off" placeholder="至少 4 個字，朋友用名稱加入時要輸入"></label><p class="note">每個世界的知識分開累積，到新世界要從頭開始。</p><p class="err" id="err"></p><div class="row"><button class="btn">建立並進入</button><button type="button" class="link" data-act="reload">回世界清單</button></div></form>`);
 $('nf').onsubmit=async e=>{e.preventDefault();busy(true);const n=$('wname').value,p=$('wpw').value;try{await withLook(()=>Net.createWorld(n,p),n,p);}catch(x){busy(false);if($('err'))$('err').textContent=x.message;}};$('wname').focus();}
/* 進入世界：第一次進來先做造型 */
async function enter(wid){const r=await Net.enter(wid);afterEnter(r);}
async function withLook(fn){afterEnter(await fn());}
function afterEnter(r){lastWid=Net.wid;if(r.save&&r.save.v===1){startOnline(r.save);}else{look=parseLook(Net.look);lookCard(async()=>{await Net.setLook(lookStr(look));startOnline(null);});}}

/* --- 造型 --- */
function lookCard(done){afterLook=done;showPreview(true);const O=(k,a)=>`<div class="opts">${a.map((o,i)=>`<button class="opt${o[0]==='#'?' sw':''}" data-look="${k}:${i}" aria-pressed="${look[k]===i}" ${o[0]==='#'?`style="background:${o}" aria-label="顏色 ${i+1}"`:''}>${o[0]==='#'?'':o}</button>`).join('')}</div>`;
 card(`<h2>你的樣子</h2>${Net.mode==='online'?'':'<label class="field">你的名字<input id="sname" maxlength="10" placeholder="最多 10 個字"></label>'}<div class="lab">性別</div>${O('g',['男','女'])}<div class="lab">膚色</div>${O('s',SKIN)}<div class="lab">頭髮長度</div>${O('h',['短','中','長'])}<div class="lab">頭髮顏色</div>${O('c',HAIR)}<div class="row"><button class="btn" data-act="look-ok">就是這樣</button></div>`);document.body.classList.add('looking');}
let preview=null,previewOn=false;
function showPreview(on){previewOn=on;if(preview){scene.remove(preview);preview=null;}if(on){preview=avatar(look);const I=ISLANDS[0];preview.position.set(I.start.x,hAt(I.start.x,I.start.y),I.start.y);scene.add(preview);}}

/* ---------------- 開始、離開 ---------------- */
const newState=()=>({v:1,isl:Math.floor(Math.random()*SPAWN),inv:{},fog:'',ready:{},born:Date.now()});
let lastWid=null;
function begin(st,lk){S=st||newState();S=Object.assign(C.newState(),{seen:{}},S);S.v=1;S.inv=S.inv||{};S.ready=S.ready||{};S.born=S.born||Date.now();S.known=S.known||{};S.tool=S.tool||{};S.log=S.log||[];S.seen=S.seen||{};for(const k in S.known)if(C.RMAP[k]){S.found[k]=true;delete S.known[k];}if(S.tool.axe)S.abil.axe=true;gotAbil();S.log.forEach(l=>{if(l.w==='互敲')l.T=null;});if(S.rad==null)S.rad=RADIO;if(S.pan){let n=0;for(const k in S.pan)if(S.pan[k]>=1){give(k,Math.floor(S.pan[k]));n++;}delete S.pan;if(n)setTimeout(()=>{if(playing)toast('上次還在爐子裡的東西，幫你收回背包了。');},1500);}S.seen[S.isl]=1;goalNo=-1;clearWorld();const I=ISLANDS[S.isl]||ISLANDS[0],ok=S.x!=null&&(walkable(S.x,S.y)||tileAt(S.x,S.y)===SEA);P.x=ok?S.x:I.start.x;P.y=ok?S.y:I.start.y;P.ang=0;P.mov=false;P.act=0;goTo=null;todo=null;
 setHero(lk);cam.yaw=0;cam.pitch=.44;fogLoad(S.fog);nodes.forEach(n=>{n.ready=n.dead?Infinity:0;n.srv=0;n.raw=0;n.busy=false;drawNode(n,0);});growing.clear();covered.clear();covDirty=true;covSweep=performance.now()+20000;
 const wasFull=needFull();if(wasFull)fullState();if(S.full===1&&CONFIG.testMode)setTimeout(fullTown,Net.mode==='online'?3500:700);goalNo=-1;chapQ=0;artPre('storm','book');T.innerHTML='';showPreview(false);document.body.classList.remove('intitle','looking');playing=true;curIsl=-1;lastInput=performance.now();$('testbtn').style.display=CONFIG.testMode?'':'none';progress();who();fogReveal(true);setTimeout(resumeSea,2500);}
function setHero(lk){const r=hero&&hero.rotation.y||0;if(hero)scene.remove(hero);heroLk=lk;hero=avatar(lk,S&&S.tool&&S.tool.axe);hero.rotation.y=r;scene.add(hero);}
function startSolo(st){Net.mode='solo';const fresh=!st;st=st||{...newState(),look:lookStr(look),name:soloName||'小化學家'};begin(st,parseLook(st.look));const t=Date.now();for(const id in S.ready){const n=nodeById.get(+id);if(n&&(S.ready[id]>t||TREES[n.type]))setReady(n,S.ready[id]);else delete S.ready[id];}loadSoloWorld();if(fresh&&!S.full){intro();lbStart(Net.mode);}store(true);}
function startOnline(st){const fresh=!st;begin(st,parseLook(Net.look));syn.x=P.x;syn.y=P.y;trail.length=0;Net.pos=syn;Net.on.node=(id,v)=>{const n=nodeById.get(id);if(!n)return;if(v&&v<=Net.now()-60000&&!TREES[n.type]){Net.prune(id);v=0;}n.srv=v;if(!n.busy)setReady(n,v);};   /* 正在撿的時候先記著，等結果出來再套用 */
 Net.on.member=k=>{const m=mates.get(k);if(m){scene.remove(m);mates.delete(k);}who();if(modalOpen&&$('team'))drawTeam();};Net.on.online=who;Net.start();knockUI();if(fresh&&!S.full){intro();lbStart(Net.mode);}store(true);}
Net.on.link=c=>{$('link').classList.toggle('show',playing&&Net.mode==='online'&&!c);};
Net.on.req=()=>knockUI();
Net.on.name=old=>{if(!playing)return;progress();publish();toast('世界改名了：'+Net.wname+'（原 '+old+'）');if(modalOpen&&$('team'))drawTeam();};
Net.on.removed=()=>{const n=Net.wname;stopPlay();closeModal();worldsCard('建立者請你離開「'+n+'」了。');};
Net.on.kicked=why=>{stopPlay();home();card(`<h2>已經離線</h2><p>${esc(why)}</p><div class="row"><button class="btn" data-act="rejoin">改在這裡玩</button><button class="link" data-act="home">回首頁</button></div>`);};
Net.beforeHide=()=>store(true);
function stopPlay(){tut=null;tutArrow.visible=false;drawTut();if(scopeOn)scopeToggle();if(FS)finishFire(true);FS=null;playing=false;[...bubbles.keys()].forEach(dropBubble);clearWorld();$('talk').hidden=true;$('rfeed').innerHTML='';if(modalOpen)closeModal();$('link').classList.remove('show');mates.forEach(m=>scene.remove(m));mates.clear();if(hero){scene.remove(hero);hero=null;}nodes.forEach(n=>{n.ready=0;drawNode(n,0);});growing.clear();$('prompt').textContent='';marker.visible=false;}
async function leaveGame(){lbSend(true);store(true);const on=Net.mode==='online';if(on)Net.leave();stopPlay();if(on)await worldsCard();else{Net.mode='none';home();}}
async function rejoin(){card('<h2>正在回到世界……</h2>');try{if(!(await Net.resume()))return authCard(false,'請重新登入。');if(lastWid)await enter(lastWid);else await worldsCard();}catch(x){home(x.message);}}
function store(force){if(!S||!playing)return;panSave();S.x=+P.x.toFixed(2);S.y=+P.y.toFixed(2);S.fog=fogSave();if(Net.mode==='online'){const {ready,...o}=S;Net.save(o,force);}else if(Net.mode==='solo')try{localStorage.setItem(SOLO,JSON.stringify(S));}catch(e){}}
function intro(){const nm=esc(Net.mode==='online'?Net.nick:S.name||'小化學家');openModal(artImg("storm","暴風雨中斷成兩半的船")+`<div class="story"><b>${nm}</b>。對，你叫${nm}。

你穿越到了一座荒島上。載你來的那艘船在風暴裡解體，碎片漂得到處都是。${Net.mode==='online'?'同船的朋友也被沖散了，也許就在遠方那幾座看不清楚的島上。':'四周只有海，和遠方幾座看不清楚的島。'}

原來那個世界的東西，一樣也沒跟過來。但你腦袋裡的科學知識還在：火是怎麼燒起來的、石頭裡藏著什麼、一種物質怎樣變成另一種物質。想在這裡活下去，就要靠它。

只是——知道，和親手做出來，是兩回事。</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">站起來</button></div>`,notebook);}
/* 前人的筆記：前面是線索，後面的空白頁留給玩家記自己的實驗 */
function notebook(){SFX.page();openModal(artImg("book","沙灘上攤開的筆記本")+`<div class="story">腳邊的沙裡，半埋著一本被海水泡皺的筆記本，不是你的。封面寫著：
「一個化學家的漂流筆記」

看來在你之前，也有人到過這裡。

第一頁只有一句話：
「這片海上什麼都有。缺的只是知道怎麼把它們變成你需要的東西。」

後半本全是空白，只有頁角寫著一行小字：
「換你了。成功的要記，失敗的更要記。」</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">收起筆記本</button></div>`,()=>{SFX.page();tutAsk();});}
function who(){const w=$('who');if(!playing||Net.mode!=='online'){w.innerHTML='';return;}const k=Object.keys(Net.members).map(Number).sort((a,b)=>a-b);w.innerHTML=k.map(i=>`<span class="${i===Net.slot||Net.others.has(i)?'on':''}">${esc(Net.members[i]&&Net.members[i].n)}${i===Net.slot?'（你）':''}</span>`).join('')+`<button data-act="team">${Net.owner?'＋ 邀請朋友':'成員'}</button>`;}

/* ---------------- 走路與撞到東西 ---------------- */
const nodeById=new Map(),grid=new Map();nodes.forEach(n=>{nodeById.set(n.id,n);const k=Math.floor(n.y)*W+Math.floor(n.x);(grid.get(k)||grid.set(k,[]).get(k)).push(n);});
const walkable=(x,y)=>{const t=tileAt(x,y);return t!==SEA&&t!==LAKE&&t!==ACID&&t!==CLIFF&&(!S||S.abil.mask||Math.hypot(x-492,y-102)>8.6)&&!(Math.abs(x-LIB.x)<3.4&&Math.abs(y-LIB.y)<2.6)&&!(Math.abs(x-TOWER.x)<1.5&&Math.abs(y-TOWER.y)<1.5);};   /* 陸地 */
const flying=()=>{const o=myBoat();return !!o&&isFly(o);};
const free=(x,y)=>B?flying()?x>3&&y>3&&x<W-3&&y<H-3:seaOK(x,y,.75):walkable(x-.22,y-.22)&&walkable(x+.22,y-.22)&&walkable(x-.22,y+.22)&&walkable(x+.22,y+.22);
const blockOf=o=>o.kind==='st'?ST[o.type].r+.2:.85;
function bumpAt(nx,ny){if(B)return null;for(const o of things.values()){if(o.kind==='boat')continue;const d=Math.hypot(nx-o.x,ny-o.y);if(d<blockOf(o)&&d<Math.hypot(P.x-o.x,P.y-o.y))return o;}const tx=Math.floor(nx),ty=Math.floor(ny),t=Net.now();for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const n of grid.get((ty+dy)*W+tx+dx)||[]){const r=NODES[n.type].block;if(!r||growOf(n,t)<.4)continue;const d=Math.hypot(nx-n.x,ny-n.y);if(d<r+.25&&d<Math.hypot(P.x-n.x,P.y-n.y))return n;}return null;}   /* 只擋「越走越近」，萬一卡在裡面也走得出來 */

/* 找路：把附近切成半格的小方塊，用 A* 繞開樹、岩石、水塘和海，再把能直走的段落拉直 */
const passable=(x,y)=>{if(!free(x,y))return false;if(B)return true;for(const o of things.values())if(o.kind!=='boat'&&Math.hypot(x-o.x,y-o.y)<blockOf(o)+.02)return false;const tx=Math.floor(x),ty=Math.floor(y),t=Net.now();for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const n of grid.get((ty+dy)*W+tx+dx)||[]){const r=NODES[n.type].block;if(r&&growOf(n,t)>=.4&&Math.hypot(x-n.x,y-n.y)<r+.27)return false;}return true;};
const clear=(ax,ay,bx,by)=>{const d=Math.hypot(bx-ax,by-ay),k=Math.ceil(d/.12);for(let i=1;i<=k;i++)if(!passable(ax+(bx-ax)*i/k,ay+(by-ay)*i/k))return false;return true;};
function route(gx,gy,near){const R=48,N=R*4+1,q=.5,ox=P.x-R*q*2,oy=P.y-R*q*2,st=R*2*N+R*2,X=k=>ox+(k%N)*q,Y=k=>oy+Math.floor(k/N)*q,stop=near||0;
 if(Math.hypot(gx-P.x,gy-P.y)>R)return null;if(!stop&&clear(P.x,P.y,gx,gy))return[{x:gx,y:gy}];
 const g=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),ok=new Int8Array(N*N),H=[],up=(k,f)=>{let i=H.length;H.push([f,k]);while(i){const p=(i-1)>>1;if(H[p][0]<=f)break;H[i]=H[p];i=p;}H[i]=[f,k];},pop=()=>{const a=H[0],b=H.pop();if(H.length){let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=b[0])break;H[i]=H[c];i=c;}H[i]=b;}return a;};
 g[st]=0;up(st,0);let best=st,bh=Math.hypot(gx-P.x,gy-P.y),it=0;while(H.length&&it++<12000){const [f,k]=pop(),h=Math.hypot(X(k)-gx,Y(k)-gy);if(f>g[k]+h+.001)continue;if(h<bh){bh=h;best=k;}if(h<=Math.max(stop,.36))break;const cx=k%N,cy=Math.floor(k/N);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=N||ny>=N)continue;const n=ny*N+nx;if(!ok[n])ok[n]=passable(X(n),Y(n))?1:-1;if(ok[n]<0)continue;if(dx&&dy&&!clear(X(k),Y(k),X(n),Y(n)))continue;const c=g[k]+Math.hypot(dx,dy)*q;if(c<g[n]-1e-4){g[n]=c;from[n]=k;up(n,c+Math.hypot(X(n)-gx,Y(n)-gy));}}}
 const pts=[];for(let k=best;k!==st&&k>=0;k=from[k])pts.unshift({x:X(k),y:Y(k)});if(!stop&&bh<=.36&&passable(gx,gy))pts.push({x:gx,y:gy});
 const out=[];let ax=P.x,ay=P.y,i=0;while(i<pts.length){let j=i;for(let m=pts.length-1;m>i;m--)if(clear(ax,ay,pts[m].x,pts[m].y)){j=m;break;}out.push(pts[j]);ax=pts[j].x;ay=pts[j].y;i=j+1;}return out;}
let path=[],pathFor=null,pathNo=0;const near=o=>o.kind==='boat'?3:o.kind==='st'?1.75:o.kind?1.5:1.1;
const keys={};let goTo=null,todo=null,goT=0,curIsl=-1,stepT=0,lastInput=0,side=1,stuckT=0;
function update(dt){P.mov=false;const t=performance.now();if(P.act&&t>P.act)P.act=0;if(modalOpen||scopeOn)return;if(B&&!iSteer())return;
 let fx=(keys.arrowright?1:0)-(keys.arrowleft?1:0),fz=(keys.arrowup?1:0)-(keys.arrowdown?1:0),dx=0,dy=0;
 if(fx||fz){goTo=null;todo=null;const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);dx=fx*c-fz*s;dy=-fx*s-fz*c;lastInput=t;}
 else{if(todo&&Math.hypot(todo.x-P.x,todo.y-P.y)<(todo.kind==='boat'?3.3:todo.kind==='st'?2.2:todo.kind?1.75:1.25)){const n=todo;todo=null;goTo=null;if(n.kind==='boat')lockE=t+900;n.kind?useThing(n):use(n);return;}
  if(goTo){if(B&&!flying()&&pathFor!==goTo&&!goTo.land&&walkable(goTo.x,goTo.y))goTo=landing(goTo)||goTo;if(pathFor!==goTo){if(!goTo.leg)pathNo=0;goTo.leg=1;pathFor=goTo;let gx=goTo.x,gy=goTo.y;const D=Math.hypot(gx-P.x,gy-P.y);if(D>44){gx=P.x+(gx-P.x)*40/D;gy=P.y+(gy-P.y)*40/D;}path=route(gx,gy,todo?near(todo):0)||[goTo];}
   while(path.length&&Math.hypot(path[0].x-P.x,path[0].y-P.y)<(path.length>1?.14:.12))path.shift();
   if(B&&!path.length&&goTo.land&&Math.hypot(goTo.x-P.x,goTo.y-P.y)<1.5){lockE=t+900;return getOff();}
   if(!path.length&&Math.hypot(goTo.x-P.x,goTo.y-P.y)>1.5&&pathNo++<16){pathFor=null;goT=t;return;}
   if(!path.length||t-goT>(B?90000:40000)){goTo=null;todo=null;if(tileAt(P.x,P.y)===SAND&&pathFor&&tileAt(pathFor.x,pathFor.y)===SEA)hint('前面是海。游不遠的，得想辦法做出能浮在水上的東西。');return;}dx=path[0].x-P.x;dy=path[0].y-P.y;}}
 const L=Math.hypot(dx,dy);if(!L||P.act)return;dx/=L;dy/=L;const V=B?boatV()*rough():SPEED.walk,sp=fx||fz?V*dt:Math.min(V*dt,L);let vx=dx*sp,vy=dy*sp;const ob=bumpAt(P.x+vx,P.y+vy);
 if(ob){let nx=P.x-ob.x,ny=P.y-ob.y;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const k=vx*nx+vy*ny;vx-=k*nx;vy-=k*ny;const m=Math.hypot(vx,vy);if(m<sp*.3){vx=-ny*sp*side;vy=nx*sp*side;}else{vx*=sp/m;vy*=sp/m;}if(bumpAt(P.x+vx,P.y+vy))vx=vy=0;}
 let mv=false;if(vx&&free(P.x+vx,P.y)){P.x+=vx;mv=Math.abs(vx)>sp*.05;}if(vy&&free(P.x,P.y+vy)){P.y+=vy;mv=mv||Math.abs(vy)>sp*.05;}
 P.ang=Math.atan2(mv?vx||dx:dx,mv?vy||dy:dy);P.mov=mv;if(B&&(P.x<5||P.y<5||P.x>W-5||P.y>H-5))hint('再過去只有一望無際的海，什麼也看不到。');
 if(mv){stuckT=0;if(t>stepT){if(B){stepT=t+900;noise(.3,.12,500,1,'bandpass',0,1100);}else{stepT=t+290;SFX.step();}}}else{if(!stuckT)stuckT=t;const a=tileAt(P.x+dx*.9,P.y+dy*.9);if(B&&flying()){}else if(B){if(t-stuckT>450&&goTo&&goTo.land&&Math.hypot(goTo.x-P.x,goTo.y-P.y)<9&&shore(3)){lockE=t+900;return getOff();}if((fx||fz)&&t-stuckT>450&&shore(3.4))hint('靠岸了。按空白鍵下船。');if(deepAt(P.x+dx*2,P.y+dy*2,myBoat()&&myBoat().r))hint(seaRank(P.x+dx*2,P.y+dy*2)===9?'前面全是暗礁，船一靠近就會撞破。':myBoat()&&myBoat().r===1?'外海的浪又高又急，木筏一直被推回來。':'深海的浪比人還高，帆船差點翻了。要更大的船。');}else if(a===SEA)hint('前面是海。游不遠的，得想辦法做出能浮在水上的東西。');if(t-stuckT>500){side=-side;stuckT=t;if(goTo&&pathNo++<3)path=route(goTo.x,goTo.y,todo?near(todo):0)||[];if(a===SEA||a===LAKE||t-goT>6000){goTo=null;todo=null;}}}
 const i=islandAt(P.x,P.y);if(!B&&i>=0&&i!==curIsl)arrive(i);}
function arrive(i){curIsl=i;toast(ISLANDS[i].name);SFX.arrive();if(!S.seen[i]){S.seen[i]=1;progress();}}
/* 給同伴看的動作：用最近 0.15 秒真正走過的方向，貼著樹滑動時的小抖動就不會傳出去 */
const trail=[],syn={x:0,y:0,ang:0,m:0};
function syncState(t){syn.x=P.x;syn.y=P.y;if(B){syn.x=P.x;syn.y=P.y;syn.ang=P.ang;syn.m=iSteer()&&P.mov?3:4;trail.length=0;return;}if(P.act||!P.mov){trail.length=0;syn.m=P.act?2:0;syn.ang=P.ang;return;}trail.push([t,P.x,P.y]);while(trail.length>2&&t-trail[1][0]>150)trail.shift();
 const a=trail[0],dt=(t-a[0])/1000,dx=P.x-a[1],dy=P.y-a[2],d=Math.hypot(dx,dy);if(dt<.05){syn.m=1;syn.ang=P.ang;}else if(d/dt<SPEED.walk*.3)syn.m=0;else{syn.m=1;syn.ang=Math.atan2(dx,dy);}}
let hintT=0;function hint(t){const n=performance.now();if(n<hintT)return;hintT=n+5000;toast(t);}

/* ---------------- 採集 ---------------- */
const growing=new Set();
/* 建築物和它附近，砍掉的樹不再長回來。本來就站著的不會消失；每座島每種樹都留幾棵照常生長，木頭不會斷。
   不另外存資料：砍掉的紀錄留著（過期也不清），配上建築物的位置，每個人算出來都一樣 */
const TREES={tree:1,coconut:1,camphor:1},covered=new Set();let covDirty=true,covSweep=0;
const covR=type=>ST[type].r+1.8;
function treeGone(n){n.raw=0;if(S&&S.ready)delete S.ready[n.id];if(n.srv&&n.srv<=Net.now()){n.srv=0;Net.prune(n.id);}}
function coverTrees(){covDirty=false;const bs=[...things.values()].filter(o=>o.kind==='st'),now=new Set(),kinds=new Map();
 for(const n of nodes){if(!TREES[n.type]||n.dead)continue;const k=n.isl+n.type,g=kinds.get(k)||kinds.set(k,{all:0,c:[]}).get(k);g.all++;let m=9;for(const b of bs)m=Math.min(m,Math.hypot(n.x-b.x,n.y-b.y)/covR(b.type));if(m<1)g.c.push([m,n]);}
 for(const g of kinds.values()){const max=g.all-Math.min(6,Math.ceil(g.all/2));g.c.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id).slice(0,max).forEach(q=>now.add(q[1]));}
 const ch=[...now].filter(n=>!covered.has(n)).concat([...covered].filter(n=>!now.has(n)));covered.clear();now.forEach(n=>covered.add(n));ch.forEach(n=>{if(n.raw&&!n.busy)setReady(n,n.raw);});}
/* 蓋之前先把附近還站著的樹的舊紀錄清掉，之後進來的人才不會誤以為它被砍了 */
function standTrees(x,y,type){const t=Net.now();for(const n of nodes)if(TREES[n.type]&&n.ready<=t&&Math.hypot(n.x-x,n.y-y)<covR(type))treeGone(n);}
/* 進來一陣子、建築物都載入以後，清掉已經長回來的樹的舊紀錄 */
function sweepTrees(t){if(t<covSweep)return;covSweep=Infinity;const now=Net.now();for(const n of nodes)if(TREES[n.type]&&n.raw&&n.raw<=now-60000&&!covered.has(n)){treeGone(n);setReady(n,0);}}
function setReady(n,v){n.raw=v||0;if(v&&covered.has(n)){n.ready=Infinity;n.span=1;growing.delete(n);return drawNode(n,Net.now());}n.ready=v||0;n.span=v?Math.min((NODES[n.type].regrow||60)*1000,Math.max(1000,v-Net.now())):0;if(v>Net.now())growing.add(n);else growing.delete(n);drawNode(n,Net.now());}
function nearestNode(r){let b=null,bd=r||1.5;const t=Net.now(),tx=Math.floor(P.x),ty=Math.floor(P.y);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)for(const n of grid.get((ty+dy)*W+tx+dx)||[]){if(n.ready>t)continue;const d=Math.hypot(n.x-P.x,n.y-P.y);if(d<bd){bd=d;b=n;}}return b;}
async function use(n){const d=NODES[n.type],t=performance.now();if(n.busy||P.act||n.ready>Net.now())return;P.ang=Math.atan2(n.x-P.x,n.y-P.y);P.act=t+320;n.wob=t+260;growing.add(n);
 const has=d.pick||(d.tool==='flake'?S.inv.flake>0||S.tool.axe:d.tool==='axe'?S.tool.axe:d.tool==='pot'?got('pottery')&&S.inv.ceramic>0:d.tool==='iron'?S.abil.iron_tools:d.tool==='bronze'?S.abil.bronze_tools||S.abil.iron_tools:d.tool==='hammer'&&(S.tool.hammer||S.abil.bronze_tools||S.abil.iron_tools));
 if(!has){SFX[d.rock?'rock':'deny']();if(d.tool==='hammer'){S.known.hardrock=1;progress();}return toast(d.hard&&(d.tool!=='hammer'&&d.tool!=='pot'?S.tool.hammer||S.tool.axe:S.tool.axe)?d.hard:d.need);}
 if((S.inv[d.item]||0)>=BAGCAP)return toast('背包裡的'+nameOf(d.item)+'已經放不下了。');
 if(d.hp){P.act=t+420;d.rock?SFX.rock():SFX.chop();d.rock?sparks(n.x,n.y3+.7,n.y):burst(n.x,n.y3+.5,n.y,'#8a5634');n.hits=(n.hits||0)+1;if(n.hits<C.hitsNeed(S,d)){chopping=n;return;}n.hits=0;d.rock?SFX.crack():SFX.fall();}
 n.busy=true;/* 同一座島上同類的東西只剩這一個時，很快就長回來：不管怎麼用掉，都不會卡住 */
 const now0=Net.now(),lastOne=!nodes.some(m=>m!==n&&!m.dead&&m.isl===n.isl&&NODES[m.type].item===d.item&&m.ready<=now0),ready=now0+(lastOne?45:d.regrow*(.85+Math.random()*.3))*1000,r=await Net.claim(n.id,ready);n.busy=false;
 if(r===null)return toast('連線中斷了，等重新連上再撿。');if(!r){setReady(n,n.srv||0);SFX.deny();return toast('被同伴先拿走了。');}
 if(!playing)return;setReady(n,ready);if(Net.mode==='solo')S.ready[n.id]=Math.round(ready);const k=Math.min(C.nodeYield(S,n.type,d.n||1),BAGCAP-(S.inv[d.item]||0));S.inv[d.item]=(S.inv[d.item]||0)+k;if(n.type==='vine')S.known.vine=1;if(d.rock&&!S.known['r_'+n.type]){S.known['r_'+n.type]=1;S.known.broke=1;rockStory(n.type);}SFX.pick();burst(n.x,n.y3,n.y,{stone:'#8b8f9e',plank:'#a06a42',clay:'#a06a40',cabbage:'#7d4a9c'}[n.type]||'#f0dca8');toast('＋'+k+' '+nameOf(d.item));progress();store();}
function rockStory(t){const d=NODES[t],it=C.ITEMS[d.item];setTimeout(()=>{if(!playing||modalOpen)return;openModal(`<div class="story"><b>你把石頭敲開了。</b>

裂開的地方是${d.vein}的——

<b style="font-size:21px">${d.kn||it.n}　${C.fh(it.f)}</b>

${it.d}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">記下來</button></div>`);},700);}
const labelOf=n=>{const d=NODES[n.type];return d.rock&&S.known['r_'+n.type]?'岩石（'+(d.kn||C.ITEMS[d.item].n)+'）':d.label;};
let chopping=null;   /* 點一下樹就會一直砍到倒 */
/* 按空白鍵 會用到哪一個：從身體到東西的「邊緣」誰近就用誰（船和房子比較大）；裝水排在最後 */
let lockE=0;
function target(){if(S.abil.mask&&!S.known._acid&&canDip()==='acidlake')return null;const n=nearestNode(),o=nearThing();if(!o)return n||(canDip()?nearestNode(2.1):null);if(!n)return o;const R=o.kind==='boat'?1.9:o.kind==='st'?(ST[o.type].house?1.5:1):o.kind==='fire'?.7:3;return Math.hypot(o.x-P.x,o.y-P.y)-R<Math.hypot(n.x-P.x,n.y-P.y)?o:n;}
function interact(){if(performance.now()<lockE)return;if(B)return getOff();const g=target();if(g&&g.kind)return useThing(g);if(g)return use(g);if(dipWater())return;toast((nearSea()||nearLake())&&!got('pottery')?'水從指縫間流掉了。沒有容器可以裝。':'附近沒有可以用的東西');}

/* ---------------- 滑鼠、觸控、鍵盤 ---------------- */
const ray=new G.Raycaster(),ptr=new Map();let drag=null,pinch=0;
function pick(cx,cy){ray.setFromCamera(new G.Vector2(cx/innerWidth*2-1,1-cy/innerHeight*2),camera);const o=ray.ray.origin,d=ray.ray.direction,t0=Net.now();let hitT=null;for(let s=.5;s<130;s+=.2){const y=o.y+d.y*s,g=Math.max(0,hAt(o.x+d.x*s,o.z+d.z*s));if(y<=g){hitT=s;break;}}
 let best=null,bd=1e9;for(const n of nodes){if(n.ready>t0||Math.abs(n.x-P.x)>45||Math.abs(n.y-P.y)>45)continue;const tall=n.type==='tree'?1.6:n.type==='coconut'?1.8:n.type==='wildgrain'?.5:.25,R=n.type==='tree'?.8:n.type==='coconut'?.75:NODES[n.type].rock?.65:.5,vx=n.x-o.x,vy=n.y3+tall-o.y,vz=n.y-o.z,s=vx*d.x+vy*d.y+vz*d.z;if(s<0||(hitT!=null&&s>hitT+1.4))continue;const ex=vx-d.x*s,ey=(vy-d.y*s)*(tall>1?.55:1),ez=vz-d.z*s,q=Math.hypot(ex,ey,ez);if(q<R&&q+s*.02<bd){bd=q+s*.02;best=n;}}
 for(const o of things.values()){if(o.kind==='boat'&&B)continue;const vx=o.x-ray.ray.origin.x,vy=(o.kind==='boat'?.4:hAt(o.x,o.y)+.5)-ray.ray.origin.y,vz=o.y-ray.ray.origin.z,s=vx*d.x+vy*d.y+vz*d.z;if(s<0||(hitT!=null&&s>hitT+2.5))continue;const q=Math.hypot(vx-d.x*s,vy-d.y*s,vz-d.z*s);if(q<(o.kind==='boat'?1.4:.8)&&(!best||best.kind||q<bd)){best=o;bd=q;}}
 if(B)best=null;
 return{node:best,pt:hitT==null?null:{x:o.x+d.x*hitT,y:o.z+d.z*hitT}};}
cv.addEventListener('pointerdown',e=>{if(!playing)return;lastInput=performance.now();ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(x){}if(ptr.size===1)drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,on:e.button===2,btn:e.button};else{drag=null;pinch=0;}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom(pinch/d);pinch=d;return;}
 if(!drag||drag.id!==e.pointerId)return;if(!drag.on&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)drag.on=true;if(drag.on){cam.yaw-=(e.clientX-drag.x)*(scopeOn?.0012:.006);cam.pitch=Math.max(-.6,Math.min(1.35,cam.pitch+(e.clientY-drag.y)*.005));}drag.x=e.clientX;drag.y=e.clientY;});
const up=e=>{const was=ptr.delete(e.pointerId);if(!was||!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.on||e.type!=='pointerup'||modalOpen||scopeOn||d.btn===2)return;const h=pick(e.clientX,e.clientY);goT=performance.now();stuckT=0;chopping=null;pathFor=null;if(!h.node&&h.pt&&!B&&(tileAt(h.pt.x,h.pt.y)===SEA||tileAt(h.pt.x,h.pt.y)===LAKE)&&Math.hypot(h.pt.x-P.x,h.pt.y-P.y)<4&&dipWater())return;if(h.node){todo=h.node;goTo={x:h.node.x,y:h.node.y};}else if(h.pt){todo=null;goTo=h.pt;}else if(B){const d=ray.ray.direction,l=Math.hypot(d.x,d.z)||1;todo=null;goTo={x:P.x+d.x/l*40,y:P.y+d.z/l*40};}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
/* Q R 左右轉、W E 抬頭低頭，＋ － 拉近拉遠。字母看鍵盤位置，開著注音輸入法也能用 */
const keyOf=e=>/^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():e.code==='Space'?' ':String(e.key||'').toLowerCase();
function keyCam(dt){if(scopeOn||modalOpen)return;const x=(keys.q?1:0)-(keys.r?1:0),y=(keys.e?1:0)-(keys.w?1:0),z=(keys['-']||keys._?1:0)-(keys['=']||keys['+']?1:0);if(!x&&!y&&!z)return;lastInput=performance.now();cam.yaw+=x*dt*1.9;cam.pitch=Math.max(-.6,Math.min(1.35,cam.pitch+y*dt*1.1));if(z)zoom(Math.exp(z*dt*1.3));}
const zoom=k=>{cam.dist=Math.max(4,Math.min(26,cam.dist*k));};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011));lastInput=performance.now();},{passive:false});
addEventListener('keydown',e=>{lastInput=performance.now();if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=keyOf(e);if(e.ctrlKey||e.metaKey||e.altKey)return;if(k==='escape'&&modalOpen)return e.repeat?0:closeModal();if(!playing||modalOpen)return;if(scopeOn){if(k==='escape'||k==='v'&&!e.repeat)scopeToggle();else keys[k]=true;if(/^arrow| /.test(k))e.preventDefault();return;}keys[k]=true;
 if(k===' '){e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(!e.repeat)interact();}else if(k==='b')bag();else if(k==='f'&&!e.repeat)knap();else if(k==='c')makeCard();else if(k==='n')notes();else if(k==='enter'){e.preventDefault();openTalk();}else if(k==='v'&&!e.repeat)scopeToggle();if(/^arrow/.test(k))e.preventDefault();});
addEventListener('keyup',e=>{keys[keyOf(e)]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});

/* ---------------- 面板 ---------------- */
const GEAR=[['🪓','石斧',()=>S.tool.axe],['🔨','石鎚',()=>S.tool.hammer],['⛏️','青銅工具',()=>S.abil.bronze_tools],['🔨','鐵製工具',()=>S.abil.iron_tools],['🧭','指南針',()=>S.abil.compass],['🏮','沼氣燈',()=>S.abil.gaslamp],['😷','活性碳面具',()=>S.abil.mask],['🔭','望遠鏡',()=>S.abil.scope],['💨','電動鼓風機',()=>S.abil.motor]];
function bag(){const gr=GEAR.filter(g=>g[2]());if(tut)tut.bag=1;const L=[...Object.keys(ITEMS),...Object.keys(C.ITEMS).filter(k=>!ITEMS[k])].filter(id=>S.inv[id]>0);SFX.ui();openModal(head('背包')+(gr.length?`<div class="gear"><b>隨身裝備</b>${gr.map(g=>`<span>${g[0]} ${g[1]}</span>`).join('')}</div>`:'')+(L.length?`<div class="items">${L.map(id=>{const c=C.ITEMS[id]||{},t=(ITEMS[id]||c).d;return `<div class="item">${icon(id)}<div><b>${nameOf(id)}</b><span class="n">× ${S.inv[id]}</span>${c.f?`<span class="muted">　${C.fh(c.f)}</span>`:''}<br>${t}</div></div>`;}).join('')}</div>`:'<p>背包是空的。走近東西點一下，或按空白鍵撿起來。</p>'));}
function help(){openModal(head('操作')+`<div class="keys"><b>點地面</b><span>走過去（也可以用方向鍵）</span><b>點東西、空白鍵</b><span>走近並撿起來、使用、上下船</span><b>點海面</b><span>掌舵時往那邊划，點陸地會靠岸下船</span><b>按住 ↑</b><span>船往鏡頭看的方向一直走。用鍵盤開船時，靠岸後按空白鍵才會下船</span><b>拖曳</b><span>轉動視角。往上拖可以抬頭看天空和遠方的島</span><b>滾輪、雙指</b><span>拉近拉遠</span><b>F</b><span>兩塊石頭互敲</span><b>B、C、N</b><span>背包、做東西、筆記</span><b>Enter</b><span>講話，附近的人才看得清楚</span><b>Q、R</b><span>按住往左、往右轉視角</span><b>W、E</b><span>按住抬頭、低頭</span><b>＋、－</b><span>用鍵盤拉近拉遠</span></div><p class="muted">畫面不順時，按右上角的 ✨ 改成低畫質。</p><div class="row"><button class="btn alt" data-tut="go">再練習一次基本操作</button></div>`);}
function test(){const u=Net.usage();openModal(head('測試工具')+`<p class="muted" style="margin-top:0">只給測試用，正式開放前會拿掉。</p><div class="row"><button class="btn" data-act="kit">給我第一章的材料</button><button class="btn" data-act="kit2">給我第二章的材料</button><button class="btn" data-act="kit3">給我第三章的材料</button><button class="btn" data-act="kit4">給我第四章的材料</button><button class="btn" data-act="kit5">給我第五章的材料</button><button class="btn" data-act="kit6">給我支線三島的材料</button><button class="btn alt" data-act="clock">時間往前 5 分鐘（只有自己看得到）</button></div><div class="row"><button class="btn" data-act="kitfull">把這份進度變成全破、地圖全開</button><button class="btn alt" data-act="kitfx">敲石英等動作：${fxLong?'每次都演完整版':'做過的只演一下'}</button></div><div class="row">${ISLANDS.map((I,i)=>`<button class="btn alt" data-tele="${i}">${I.name}</button>`).join('')}</div><div class="lab">試聽音樂</div><div class="row"><select id="tuneSel" onchange="AU.pre=this.value===''?null:this.value"><option value="">跟著遊戲</option>${Object.keys(TUNES).map(k=>`<option value="${k}" ${String(AU.pre)===k?'selected':''}>${TUNES[k].name}</option>`).join('')}</select></div>${Net.mode==='online'?`<p class="muted">這次連線到現在，估計下載了 ${(u/1024).toFixed(1)} KB。</p>`:''}`);}
function menu(){openModal(head('選單')+(Net.mode==='online'?'<p style="margin-top:0">進度已經自動存好。離開以後，世界的時間還是會繼續走。</p><div class="row">'+(lbOn()?'<button class="btn alt" data-lb="card">英雄榜</button>':'')+'<button class="btn alt" data-act="rank">世界排行</button>'+'<button class="btn alt" data-exp="card">匯出化學筆記</button><button class="btn" data-act="leave">離開遊戲</button><button class="btn alt" data-act="team">'+(Net.owner?'成員與邀請':'成員')+'</button></div>':'<p style="margin-top:0">進度會自動存在這個瀏覽器裡。換電腦或清除瀏覽資料前，記得下載存檔。</p><div class="row"><button class="btn alt" data-act="dl">下載存檔</button>'+(lbOn()?'<button class="btn alt" data-lb="card">英雄榜</button>':'')+'<button class="btn alt" data-exp="card">匯出化學筆記</button><button class="btn" data-act="leave">回首頁</button></div>'));}
function download(){store(true);const d=new Date(),a=document.createElement('a'),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'island-chemist-3-solo',v:1,savedAt:d.toISOString(),state:S})],{type:'application/json'}));a.download=`荒島化學家3_單機_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast('存檔下載好了');}

document.addEventListener('click',async e=>{const b=e.target.closest('button,#mini');if(!b)return;lastInput=performance.now();if(b.id==='mini')return b.classList.toggle('big');const d=b.dataset,a=d.act;
 if(d.applied)return appliedDo(d.applied);if(d.team)return teamDo(b);if(d.au)return audioToggle(d.au);if(d.world){busy(true);try{await enter(d.world);}catch(x){worldsCard(x.message);}return;}
 if(d.look){const [k,v]=d.look.split(':');look[k]=+v;b.parentNode.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===b));SFX.ui();return showPreview(true);}
 if(d.make||d.nb||d.pan||d.fire||d.mix||d.box||d.home||d.lib||d.tower||d.c5)return chapterClick(b,d);
 if(d.tele){if(!CONFIG.testMode)return;if(B){Net.unride();B=null;delete S.bt;}const i=+d.tele,I=ISLANDS[i];P.x=I.start.x;P.y=I.start.y;closeModal();store();return;}
 if(!CONFIG.testMode&&/^(test|clock|kit\w*)$/.test(a||''))return;
 switch(a){case 'kitfull':fullState();closeModal();await fullTown();return toast('全破了，地圖也全開了。');case 'kitfx':fxLong=!fxLong;return test();case 'close':return closeModal();case 'home':if(Net.mode==='online')Net.quit();return home();case 'online':if(Net.mode==='online')return worldsCard();busy(true);try{if(await Net.resume())return worldsCard();}catch(x){return home(x.message);}return authCard(false);
  case 'to-reg':return authCard(true,'',$('nick').value);case 'to-login':return authCard(false,'',$('nick').value);case 'logout':await Net.logout();return home();case 'reload':return worldsCard();case 'new-world':return newWorldCard();
  case 'solo-go':return startSolo(soloSave());case 'solo-new':if(soloSave()&&!d.sure){d.sure=1;b.textContent='會蓋掉原本的單機進度，再按一次確定';return;}return lookCard(()=>startSolo(null));
  case 'look-ok':{if($('sname'))soloName=Net.cleanName($('sname').value,10);busy(true);const f=afterLook;try{await f();}catch(x){busy(false);toast('沒有連上，請再按一次。');}return;}
  case 'rank':return playing?rankIn():rankCard();case 'team':return teamCard();case 'rejoin':return rejoin();case 'bag':return bag();case 'make':return makeCard();case 'notes':return notes();case 'talk':return openTalk();case 'radio':return radioCard();case 'knap':return knap();case 'off':return getOff();case 'helm':return takeHelm();case 'clock':clockShift+=5;closeModal();return;case 'mixgo':return mixGo();case 'scope':return scopeToggle();case 'kit6':usedTest();for(const k of ['wood','fiber','clay','charcoal','steel','iron','copper','glass','ceramic','water','naoh','co2','h2','magnet','cabbage','guano','mortar','crude','peat','bauxite','cryolite','methane'])give(k,40);for(const k of ['axe','bronze_tools','iron_tools','raft','sail','ship','compass','distill','elec','daniell','gen','scope'])S.abil[k]=true;S.tool.axe=S.tool.hammer=1;for(const k of ['pottery','evap','mortar','charcoal','bronze','glass','forge','smelt_zn','tech_raft','tech_sail','tech_ship'])S.found[k]=true;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'kit5':usedTest();for(const k of ['wood','fiber','clay','charcoal','iron','steel','copper','glass','sand','ceramic','natron','water','soap','grape','galena','filament','coconut'])give(k,40);for(const k of ['axe','bronze_tools','iron_tools','raft','sail','ship','compass','distill','elec','daniell'])S.abil[k]=true;S.tool.axe=S.tool.hammer=1;for(const k of ['pottery','evap','mortar','charcoal','bronze','glass','forge','smelt_zn','tech_raft','tech_sail','tech_ship'])S.found[k]=true;S.seen[8]=1;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'kit4':usedTest();for(const k of ['wood','fiber','clay','charcoal','coal','iron','hematite','caco3','mortar','copper','smithsonite','h2so4','cuso4','salt','water','ceramic','glass','bronze'])give(k,40);for(const k of ['axe','bronze_tools','iron_tools','raft','sail','compass','distill'])S.abil[k]=true;S.tool.axe=S.tool.hammer=1;for(const k of ['pottery','evap','mortar','charcoal','bronze','glass','forge','tech_raft','tech_sail'])S.found[k]=true;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'kit3':usedTest();for(const k of ['wood','fiber','clay','charcoal','bronze','hematite','natron','sand','caco3','mortar','copper','vitriol','water','ceramic','cuo','magnetite'])give(k,40);for(const k of ['axe','bronze_tools'])S.abil[k]=true;S.tool.axe=S.tool.hammer=1;for(const k of ['pottery','evap','mortar','charcoal','bronze','tech_raft'])S.found[k]=true;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'kit2':usedTest();for(const k of ['wood','fiber','clay','caco3','sand','quartz','malachite','cassiterite','water','charcoal','mortar','ceramic','copper','tin'])give(k,30);S.tool.axe=S.tool.hammer=1;S.abil.axe=true;S.found.pottery=S.found.evap=true;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'kit':usedTest();for(const k of ['stone','plank','fiber','wood','clay','seawater','salt','ceramic'])give(k,20);S.found.pottery=S.found.evap=true;S.known.flake=1;gotAbil();progress();store();closeModal();return toast('材料放進背包了');case 'help':return help();case 'test':return test();case 'menu':return menu();case 'leave':closeModal();return leaveGame();case 'dl':return download();
  case 'zoomin':return zoom(.82);case 'zoomout':return zoom(1.22);case 'quality':QUAL.hi=!QUAL.hi;try{localStorage.setItem('island3_q',QUAL.hi?'hi':'lo');}catch(x){}applyQuality();b.classList.toggle('off',!QUAL.hi);return toast(QUAL.hi?'高畫質':'低畫質：關掉影子，跑起來比較順');}});
$('mask').addEventListener('click',e=>{if(e.target===$('mask'))closeModal();});

/* ---------------- 小地圖：走過的地方才會亮 ---------------- */
const FC=8,FW=Math.ceil(W/FC),FH=Math.ceil(H/FC),fog=new Uint8Array(FW*FH),mctx=$('mini').getContext('2d'),mbase=document.createElement('canvas'),mfog=document.createElement('canvas');let fogDirty=true,fogT=0;
{mbase.width=W;mbase.height=H;const c=mbase.getContext('2d'),im=c.createImageData(W,H),q=new G.Color(),sea=new G.Color('#2f86c4'),dk=new G.Color('#173f73'),sh=new G.Color('#74d0d6');for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0,t=tiles[i];if(t===SEA){const s=Math.max(0,Math.min(1,(ec[y*(W+1)+x]+.35)/.5));q.copy(sea).lerp(dk,seaDepth(x+.5,y+.5)*.85).lerp(sh,s);}else q.set(t===LAKE?'#5fc0dd':LANDC[t]);im.data[i*4]=q.r*255;im.data[i*4+1]=q.g*255;im.data[i*4+2]=q.b*255;im.data[i*4+3]=255;}c.putImageData(im,0,0);mfog.width=FW;mfog.height=FH;}
function fogLoad(s){fog.fill(0);try{const b=atob(s||'');for(let i=0;i<fog.length;i++)fog[i]=(b.charCodeAt(i>>3)>>(i&7))&1;}catch(e){}fogDirty=true;}
function fogSave(){let s='';for(let i=0;i<fog.length;i+=8){let b=0;for(let k=0;k<8;k++)if(fog[i+k])b|=1<<k;s+=String.fromCharCode(b);}return btoa(s);}
function fogReveal(){const r=20/FC,cx=P.x/FC,cy=P.y/FC;for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(FH-1,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(FW-1,cx+r);x++)if(!fog[y*FW+x]&&Math.hypot(x+.5-cx,y+.5-cy)<r){fog[y*FW+x]=1;fogDirty=true;}
 if(fogDirty){fogDirty=false;const c=mfog.getContext('2d'),im=c.createImageData(FW,FH);for(let i=0;i<fog.length;i++){im.data[i*4]=214;im.data[i*4+1]=226;im.data[i*4+2]=228;im.data[i*4+3]=fog[i]?0:255;}c.putImageData(im,0,0);}}
/* 平常只畫自己附近，點開才看整片海 */
function drawMini(){const big=$('mini').classList.contains('big'),z=big?1:2.6,vw=W/z,vh=H/z,ox=big?0:P.x-vw/2,oy=big?0:P.y-vh/2;mctx.setTransform(1,0,0,1,0,0);mctx.fillStyle='#8fa3ab';mctx.fillRect(0,0,W,H);mctx.setTransform(z,0,0,z,-ox*z,-oy*z);mctx.fillStyle='#d6e2e4';mctx.fillRect(0,0,W,H);mctx.imageSmoothingEnabled=true;mctx.drawImage(mbase,0,0);mctx.drawImage(mfog,0,0,W,H);
 /* 走過的地方才標：橘點是營火，棕色方塊是爐子和器材，紅屋頂是房子 */
 {const u=big?1.5:1.75;mctx.lineWidth=u*.7;mctx.strokeStyle='#fff';const hs=o=>o.kind==='st'&&ST[o.type].house?0:1;for(const o of [...things.values()].sort((a,b)=>hs(a)-hs(b))){if(o.kind==='boat'||!fog[(o.y/FC|0)*FW+(o.x/FC|0)])continue;mctx.beginPath();if(o.kind==='fire'){mctx.arc(o.x,o.y,u*1.5,0,7);mctx.fillStyle='#f08a24';}else if(ST[o.type].house){mctx.moveTo(o.x,o.y-u*2.8);mctx.lineTo(o.x+u*2.6,o.y);mctx.lineTo(o.x+u*1.8,o.y);mctx.lineTo(o.x+u*1.8,o.y+u*2);mctx.lineTo(o.x-u*1.8,o.y+u*2);mctx.lineTo(o.x-u*1.8,o.y);mctx.lineTo(o.x-u*2.6,o.y);mctx.closePath();mctx.fillStyle='#b8352a';}else{mctx.rect(o.x-u*1.4,o.y-u*1.4,u*2.8,u*2.8);mctx.fillStyle='#6b4423';}mctx.stroke();mctx.fill();}}
 if(HOME.g.visible){const u=big?4.5:3.2;mctx.beginPath();mctx.arc(HOME.x,HOME.y,u,0,7);mctx.fillStyle='#2f6fb5';mctx.strokeStyle='#fff';mctx.lineWidth=u*.35;mctx.fill();mctx.stroke();mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(HOME.x-u*.6,HOME.y+u*.05);mctx.lineTo(HOME.x+u*.6,HOME.y+u*.05);mctx.lineTo(HOME.x+u*.35,HOME.y+u*.5);mctx.lineTo(HOME.x-u*.35,HOME.y+u*.5);mctx.closePath();mctx.rect(HOME.x-u*.12,HOME.y-u*.55,u*.24,u*.55);mctx.fill();}
 mctx.translate(P.x,P.y);mctx.rotate(-P.ang);const k=(big?.9:2)/z;mctx.scale(k,k);mctx.fillStyle='#e0322b';mctx.strokeStyle='#fff';mctx.lineWidth=2;mctx.beginPath();mctx.moveTo(0,8);mctx.lineTo(-5.5,-5);mctx.lineTo(0,-2);mctx.lineTo(5.5,-5);mctx.closePath();mctx.fill();mctx.stroke();}

/* ---------------- 每一格畫面 ---------------- */
const dir=new G.Vector3(),look3=new G.Vector3();
function placeCam(x,y,z,yaw,pitch,dist){dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));let d=dist;const c=camera.position;c.set(x+dir.x*d,y+dir.y*d,z+dir.z*d);const g=Math.max(0,hAt(c.x,c.z))+.45;if(c.y<g)c.y=g;look3.copy(c).sub(dir);camera.lookAt(look3);}
function drawMates(dt){for(const [k,o] of Net.others){const m0=Net.members[k];if(!m0)continue;let m=mates.get(k);if(!m){m=avatar(m0.k);m.add(nameTag(m0.n||'？'));m.position.set(o.x,0,o.y);m.fresh=true;scene.add(m);mates.set(k,m);}
  let tx=o.x,ty=o.y,mv=0;if(o.near&&o.t){const age=(performance.now()-o.t)/1000;if((o.m===1||o.m===3)&&age<1.7){const q=Math.min(dt,.1)*(o.m===3?mateV(k):SPEED.walk),nx=o.x+Math.sin(o.a)*q,ny=o.y+Math.cos(o.a)*q;if((o.m===3)===(tileAt(nx,ny)===SEA)||o.m===3&&(mateV(k)===SPEED.balloon||mateV(k)===SPEED.airship)){o.x=nx;o.y=ny;}mv=o.m===1?1:0;}else if(o.m===2)mv=2;tx=o.x;ty=o.y;}else{tx=o.sx;ty=o.sy;}
  const b=m.b||(m.b={x:tx,y:ty}),p=m.position,d=Math.hypot(tx-b.x,ty-b.y);if(m.fresh||d>12){b.x=tx;b.y=ty;m.fresh=false;}else{const f=1-Math.exp(-dt*9);b.x+=(tx-b.x)*f;b.y+=(ty-b.y)*f;}p.x=b.x;p.z=b.y;p.y=Math.max(0,hAt(p.x,p.z));
  let da=((o.a-m.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;m.rotation.y+=da*(1-Math.exp(-dt*10));m.visible=Math.hypot(p.x-P.x,p.z-P.y)<ENV.far;animate(m,mv||(d>.15&&o.m<3?1:0),dt);}
 for(const [k,m] of mates)if(!Net.others.has(k)){scene.remove(m);mates.delete(k);}}
let ctxT=0;const progressSoon=t=>{if(t>ctxT){ctxT=t+700;progress();}};
let last=performance.now(),miniT=0,growT=0,saveT=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(playing){if(chopping&&!P.act&&!modalOpen&&!goTo){const n=chopping;chopping=null;if(Math.hypot(n.x-P.x,n.y-P.y)<1.6)use(n);}update(dt);const gy=B?flying()?myBoat().by||.2:.2:Math.max(0,hAt(P.x,P.y));hero.position.set(P.x,gy,P.y);let da=((P.ang-hero.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;hero.rotation.y+=da*(1-Math.exp(-dt*14));animate(hero,P.act?2:P.mov?1:0,dt);
  syncState(t);Net.tick(syn,syn.m,B?boatV():SPEED.walk);drawMates(dt);chapterTick(t,dt);stormTick(t);ch5Tick(t,dt);placeCam(P.x,gy+1.15,P.y,cam.yaw,cam.pitch,B&&flying()?Math.max(16,cam.dist):cam.dist);if(scopeOn)scopeCam(gy);camera.updateMatrixWorld();eyeHero.value.set(P.x,gy+.9,P.y).applyMatrix4(camera.matrixWorldInverse);sceneTick(t,dt,P.x,P.y);
  if(goTo&&!todo){marker.visible=true;marker.position.set(goTo.x,Math.max(0,hAt(goTo.x,goTo.y))+.06,goTo.y);marker.scale.setScalar(1+Math.sin(t/140)*.12);}else marker.visible=false;
  if(t>growT){growT=t+90;if(covDirty)coverTrees();sweepTrees(t);const n=Net.now();for(const g of growing){drawNode(g,n);if(g.ready<=n&&!(g.wob>t)){g.ready=0;g.raw=0;growing.delete(g);if(S.ready)delete S.ready[g.id];drawNode(g,n);}}}
  if(t>miniT){miniT=t+120;if(t>fogT){fogT=t+400;fogReveal();}drawMini();document.body.classList.toggle('mo',modalOpen);const nd=$('needle');nd.hidden=!S.abil.compass;nd.firstChild.style.transform='rotate('+(cam.yaw).toFixed(3)+'rad)';progressSoon(t);const g=!modalOpen&&!B&&target(),o=g&&g.kind?g:null,n=g&&!g.kind?g:null,E=matchMedia('(pointer:coarse)').matches?'':'　按空白鍵';$('prompt').textContent=o?(o.kind==='fire'?'營火':o.kind==='st'?(o.type?ST[o.type].n:'')+(o.type==='rod'?rodText(o):o.until>Net.now()&&o.user!==mySlot()?'（有人在用）':''):o.kind==='lib'?['火山灰裡的遺跡','挖出來的遺跡','補好牆的遺跡','圖書館'][libStage()]:o.kind==='home'?'來接你的船':o.kind==='tower'?(towerOn()?'訊號塔（亮著）':'沒有亮過的塔'):BN[o.r]+'（'+seats(o.id).length+'／'+CAP[o.r]+' 人）')+E:n?labelOf(n)+E:!B&&!modalOpen&&canDip()?'用陶罐裝'+(canDip()==='acidlake'?'湖裡的東西':canDip()==='water'?'淡水':'海水')+E:B&&!modalOpen?fuelText():'';let s=0;for(let r=1;r<=6&&!s;r++)for(const q of [[r,0],[-r,0],[0,r],[0,-r]])if(tileAt(P.x+q[0],P.y+q[1])===SEA){s=1-r*.14;break;}audioTick($('ending')?'ending':B?(['raft','raft','sail','sail','fly','motor','fly'][(myBoat()||{}).r]||'raft'):curIsl>=0?curIsl:S.isl,B?flying()?.15:1:s,modalOpen);}
  if(t>saveT){saveT=t+20000;store();}
 }else if(previewOn&&preview){eyeHero.value.set(0,0,-.01);const p=preview.position,m=innerWidth<=760;animate(preview,0,dt);preview.rotation.y=.25+Math.sin(t/1600)*.35;placeCam(p.x-(m?0:1.15),p.y+(m?.35:.95),p.z,0,.12,m?5.2:4.6);sceneTick(t,dt,p.x,p.z);}
 else{eyeHero.value.set(0,0,-.01);const I=ISLANDS[1],a=t/42000;placeCam(I.cx,3.5,I.cy,a,.2,33);sceneTick(t,dt,I.cx,I.cy);}
 if(!playing)audioTick('title',.45,false);
 skyTick(t,playing?clockNow():5);renderer.render(scene,camera);}
/* 太久沒動就先離線。用計時器檢查：分頁切到背景時，畫面會停，但計時器還在走 */
setInterval(()=>{if(Net.mode!=='online'||performance.now()-lastInput<CONFIG.idleMinutes*60000)return;const was=playing;store(true);Net.quit();stopPlay();
 card('<h2>休息中</h2><p>你有一陣子沒動了，先幫你離線，把連線讓給別人。'+(was?'進度都存好了。':'')+'</p><div class="row"><button class="btn" data-act="rejoin">'+(was?'回到世界':'重新連線')+'</button><button class="link" data-act="home">回首頁</button></div>');},15000);
document.querySelector('[data-act=quality]').classList.toggle('off',!QUAL.hi);audioBtns();home();requestAnimationFrame(loop);
