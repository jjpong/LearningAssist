/* ================= 開場練習：走路、看四周、撿東西、打開背包。隨時可以跳過 ================= */
const TOUCH=()=>matchMedia('(pointer:coarse)').matches,KB=(...a)=>a.map(k=>`<kbd>${k}</kbd>`).join(' ');
const TUT=[
 {n:'走路',k:()=>`按 ${KB('↑','↓','←','→')} 走走看。點一下地面，也會走過去。`,p:()=>'點一下地面，就會走過去。',ok:q=>q.walk>2.5},
 {n:'看看四周',k:()=>`按住 ${KB('Q')} 往左轉，${KB('R')} 往右轉。拖曳畫面也行。`,p:()=>'用手指在畫面上左右滑，轉頭看看四周。',ok:q=>q.yaw>.5},
 {n:'抬頭和低頭',k:()=>`按住 ${KB('W')} 抬頭看遠方，${KB('E')} 低頭看腳邊。`,p:()=>'用手指上下滑，抬頭看看遠方，再低頭看看腳邊。',ok:q=>q.pit>.2},
 {n:'撿東西',k:()=>`轉頭找找黃色箭頭，走到它下面，按 ${KB('空白鍵')} 撿起來。`,p:()=>'轉頭找找黃色箭頭，點一下它下面的東西。',ok:q=>q.got},
 {n:'打開背包',k:()=>`按 ${KB('B')}，看看撿到了什麼。`,p:()=>'點下面的「背包」，看看撿到了什麼。',ok:q=>q.bag&&!modalOpen},
 {n:'練習完了',end:1,k:()=>`左上角寫著現在想做的事。${KB('N')} 是筆記，做過的都會記在裡面。剩下的，就靠你自己試了。`,p:()=>'左上角寫著現在想做的事。做過的都會記在「筆記」裡。剩下的，就靠你自己試了。'}];
let tut=null;
const tutArrow=new G.Mesh(new G.ConeGeometry(.2,.42,4),new G.MeshBasicMaterial({color:'#ffd23f',depthTest:false,transparent:true,fog:false}));tutArrow.rotation.x=Math.PI;tutArrow.renderOrder=25;tutArrow.visible=false;scene.add(tutArrow);
const bagSum=()=>Object.values(S.inv).reduce((a,n)=>a+n,0);
function tutAsk(){if(S.tut)return;tut={i:-1};drawTut();}
function tutStart(){closeModal();tut={i:0};tutReset();drawTut();}
function tutReset(){Object.assign(tut,{walk:0,yaw:0,pit:0,got:0,bag:0,inv:bagSum(),x:P.x,y:P.y,cy:cam.yaw,cp:cam.pitch,wait:0});}
function tutEnd(){tut=null;tutArrow.visible=false;if(S){S.tut=1;store();}drawTut();}
function drawTut(){const e=$('tut');e.hidden=!tut;$('bar').querySelector('[data-act="bag"]').classList.toggle('tutb',!!tut&&tut.i===4);if(!tut)return;
 if(tut.i<0){e.innerHTML='<b>第一次來嗎？</b><p>花一分鐘，練習走路、看四周和撿東西。</p><div class="row"><button class="btn" data-tut="go">開始練習</button><button class="btn alt" data-tut="skip">跳過</button></div>';return;}
 const s=TUT[tut.i];e.innerHTML=`<div class="tuh"><b>${s.n}</b><span>${TUT.slice(0,-1).map((_,i)=>`<i class="${i<tut.i?'on':i===tut.i?'now':''}"></i>`).join('')}</span></div><p>${TOUCH()?s.p():s.k()}</p>`+(s.end?'<button class="btn" data-tut="skip">開始探索</button>':'<button class="tusk" data-tut="skip">跳過練習</button>');}
function tutTick(t){if(!tut||tut.i<0||!playing)return;const s=TUT[tut.i],q=tut;
 q.walk+=Math.min(1,Math.hypot(P.x-q.x,P.y-q.y));q.x=P.x;q.y=P.y;q.yaw+=Math.abs(cam.yaw-q.cy);q.cy=cam.yaw;q.pit+=Math.abs(cam.pitch-q.cp);q.cp=cam.pitch;const n=bagSum();if(n>q.inv)q.got=1;q.inv=n;
 tutArrow.visible=false;if(q.i===3){let b=null,bd=60;const now=Net.now();for(const o of nodes){if(!NODES[o.type].pick||o.dead||o.ready>now||o.isl!==islandAt(P.x,P.y))continue;const d=Math.hypot(o.x-P.x,o.y-P.y)+(o.type==='stone'?0:12);if(d<bd){bd=d;b=o;}}if(b){tutArrow.visible=true;tutArrow.position.set(b.x,b.y3+1.15+Math.sin(t/230)*.12,b.y);}}
 if(!s.end&&s.ok(q)){if(!q.wait){q.wait=t+550;SFX.pick();}else if(t>q.wait){q.i++;tutReset();drawTut();}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(!b)return;SFX.ui();b.dataset.tut==='go'?tutStart():tutEnd();});
