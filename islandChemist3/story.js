/* ================= 劇情插圖與章節頁 ================= */
const ART='islandChemist3/art/',artImg=(n,alt)=>`<img class="art" src="${ART+n}.jpg" alt="${alt||''}" width="960" height="540">`;
const artPre=(...L)=>L.forEach(n=>{new Image().src=ART+n+'.jpg';});
const storyCard=(img,alt,title,body,btn,cb)=>{SFX.page();openModal(artImg(img,alt)+(title?`<div class="chno">${title}</div>`:'')+`<div class="story">${body}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">${btn}</button></div>`,cb);};
const CHAPS={
 2:['raft','木筏漂在海上','第二章　金屬','木筏推離沙灘，第一次，你離開了這座島。\n\n有火，有陶，也有了能划的船。可是石頭做的工具，用到這裡就到頭了。\n\n遠方那座大島的山壁上，有一塊一塊翠綠的顏色。筆記本裡寫過：「石頭不全是石頭。」'],
 3:['ship','帆船駛向一座冒煙的火山','第三章　鐵與玻璃','手裡的金屬還帶著爐火的餘溫。它原本是一塊石頭。\n\n東邊的海又深又急，更遠的地方，有一座山在冒煙。\n\n筆記本在這裡畫了一座爐子，旁邊只寫了一句：「還不夠熱。」'],
 4:['night','夜裡的海，遠方的島上落下一道閃電','第四章　煤與電','東南方的天邊，每到夜裡就一閃一閃。沒有人點燈，那是雷。\n\n那座島的山頂有一座塔，看起來從來沒有亮過。\n\n筆記本裡夾著一小段銅線。「如果天上那種東西，也能自己做出來呢？」'],
 5:['tower','山頂的塔亮了，光照著夜裡的海','第五章　遠方','塔亮了。光柱慢慢掃過海面，照過你走過的每一座島。\n\n要是有船經過，一定看得見。可是等了很久，海面上什麼也沒有。\n\n筆記本的下一頁寫著：「光只能走直線。要讓更遠的人知道，得用別的辦法。」'],
 6:['top','站在高高的岩壁上，看著整片海','第六章　回音','從這裡往下看，所有的島都變得很小。\n\n你認得每一座：在哪裡生起第一堆火，在哪裡煉出第一塊金屬，在哪裡失敗過好幾次。\n\n有一種波看不見、也摸不著，不怕暗礁，也不怕黑夜。筆記本只剩最後幾頁了。']};
let chNo=0,chapQ=0,chapT=0;
/* 進到新的一章：等手邊的事告一段落（沒開視窗、不在船上），才翻到那一頁 */
function chapSet(ch,first){if(!first&&ch>chNo&&CHAPS[ch]){chapQ=ch;chapT=performance.now()+2200;artPre(CHAPS[ch][0]);}chNo=ch;}
function chapTick(t){if(!chapQ||t<chapT)return;if(modalOpen||B||scopeOn||tut||!$('talk').hidden){chapT=t+900;return;}const c=CHAPS[chapQ];chapQ=0;SFX.discover();storyCard(c[0],c[1],c[2],c[3],'繼續');}
/* 結局：文字捲到哪裡，背景就換到哪一幕 */
function endingArt(d){const L=[...new Set([...d.querySelectorAll('[data-sl]')].map(e=>e.dataset.sl))],bg=document.createElement('div');bg.className='bg';bg.innerHTML=L.map((n,i)=>`<img src="${ART+n}.jpg" alt="" data-n="${n}" class="${i?'':'on'}">`).join('');d.prepend(bg);let cur=L[0];
 const id=setInterval(()=>{if(!d.isConnected)return clearInterval(id);let n=L[0];for(const e of d.querySelectorAll('[data-sl]'))if(e.getBoundingClientRect().top<innerHeight*.8)n=e.dataset.sl;if(n!==cur){cur=n;bg.querySelectorAll('img').forEach(m=>m.classList.toggle('on',m.dataset.n===n));}},300);}
