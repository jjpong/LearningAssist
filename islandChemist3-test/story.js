/* ================= 劇情插圖與章節頁 ================= */
const ART='islandChemist3-test/art/',artImg=(n,alt)=>`<img class="art" src="${ART+n}.jpg" alt="${alt||''}" width="960" height="540">`;
const artPre=(...L)=>L.forEach(n=>{new Image().src=ART+n+'.jpg';});
const storyCard=(img,alt,title,body,btn,cb)=>{SFX.page();openModal(artImg(img,alt)+(title?`<div class="chno">${title}</div>`:'')+`<div class="story">${body}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">${btn}</button></div>`,cb);};
const CHAPS={
 2:['raft','木筏漂在海上','第二章　金屬','你划著木筏，第一次離開了這座島。\n\n你有了火，有了陶罐，也有了能出海的木筏。可是光靠石頭做的工具，接下來就不夠用了。\n\n遠方那座大島的山壁上，露出一塊塊翠綠色。筆記本裡寫過：「有些石頭，不只是石頭。」'],
 3:['ship','帆船駛向一座冒煙的火山','第三章　鐵與玻璃','手裡的金屬還留著爐火的餘溫。它原本只是一塊石頭。\n\n東邊的海浪又高又急。更遠的地方，有一座正在冒煙的山。\n\n筆記本的這一頁畫著一座爐子，旁邊只寫了一句：「還不夠熱。」'],
 4:['night','夜裡的海，遠方的島上落下一道閃電','第四章　煤與電','每到夜裡，東南方的天邊就一閃一閃。那裡沒有人點燈，是閃電。\n\n那座島的山頂有一座塔，看起來從來沒有亮過。\n\n筆記本裡夾著一小段銅線，旁邊寫著：「天上的那種東西，有沒有可能自己做出來？」'],
 5:['tower','山頂的塔亮了，光照著夜裡的海','第五章　遠方','塔亮了。光柱慢慢掃過海面，照過你到過的每一座島。\n\n如果有船經過，一定看得見。可是你等了很久，海面上還是什麼都沒有。\n\n筆記本的下一頁寫著：「光只會走直線。要讓更遠的人知道，就要想別的方法。」'],
 6:['top','站在高高的岩壁上，看著整片海','第六章　回音','從這裡往下看，每一座島都變得好小。\n\n你全都認得：在哪裡生起第一堆火，在哪裡煉出第一塊金屬，又在哪裡失敗了好幾次。\n\n有一種波，看不見也摸不著，不怕暗礁，也不怕黑夜。筆記本只剩最後幾頁了。']};
let chNo=0,chapQ=0,chapT=0;
/* 進到新的一章：等手邊的事告一段落（沒開視窗、不在船上），才翻到那一頁 */
function chapSet(ch,first){if(!first&&ch>chNo&&CHAPS[ch]&&ch>(S.chs||0)){chapQ=ch;chapT=performance.now()+2200;artPre(CHAPS[ch][0]);}chNo=ch;}
function chapTick(t){if(!chapQ||t<chapT)return;if(modalOpen||B||scopeOn||tut||!$('talk').hidden){chapT=t+900;return;}const c=CHAPS[chapQ];S.chs=Math.max(S.chs||0,chapQ);store();chapQ=0;   /* 看過的章節故事記下來，重新進來時不再跳一次 */
 SFX.discover();storyCard(c[0],c[1],c[2],c[3],'繼續');}
/* 結局：文字捲到哪裡，背景就換到哪一幕 */
function endingArt(d){const L=[...new Set([...d.querySelectorAll('[data-sl]')].map(e=>e.dataset.sl))],bg=document.createElement('div');bg.className='bg';bg.innerHTML=L.map((n,i)=>`<img src="${ART+n}.jpg" alt="" data-n="${n}" class="${i?'':'on'}">`).join('');d.prepend(bg);let cur=L[0];
 const id=setInterval(()=>{if(!d.isConnected)return clearInterval(id);let n=L[0];for(const e of d.querySelectorAll('[data-sl]'))if(e.getBoundingClientRect().top<innerHeight*.8)n=e.dataset.sl;if(n!==cur){cur=n;bg.querySelectorAll('img').forEach(m=>m.classList.toggle('on',m.dataset.n===n));}},300);}
/* 介紹影片：點了才連到 YouTube */
function trailer(){if($('trailerBox'))return;const d=document.createElement('div');d.id='trailerBox';d.setAttribute('role','dialog');d.setAttribute('aria-label','介紹影片');d.innerHTML='<div class="v"><iframe src="https://www.youtube-nocookie.com/embed/zFjzYBFd-WE?autoplay=1&rel=0&playsinline=1" title="荒島化學家3 介紹影片" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="row"><a class="btn alt" href="https://www.youtube.com/watch?v=zFjzYBFd-WE" target="_blank" rel="noopener">到 YouTube 看</a><button class="btn">關閉</button></div>';
 const snd=AU.ctx&&AU.ctx.state==='running';if(snd)AU.ctx.suspend();const off=()=>{d.remove();if(snd)AU.ctx.resume();removeEventListener('keydown',esc2,true);const t=$('trailer');if(t)t.focus();},esc2=e=>{if(e.key==='Escape'){e.stopPropagation();off();}};d.onclick=e=>{if(e.target===d)off();};d.querySelector('button').onclick=off;addEventListener('keydown',esc2,true);document.body.appendChild(d);d.querySelector('button').focus();}
