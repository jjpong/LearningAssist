/* ================= 英雄榜：玩家同意才記錄，資料在老師自己的 Google 試算表 =================
   CONFIG.board 是 Apps Script 網路應用程式的網址；留空就完全不記錄，也不顯示英雄榜 */
const lbOn=()=>!!CONFIG.board,lbTest=CONFIG.testMode?1:0;
const LB_NOTE='會記錄你<b>取的名字</b>、單機或多人、<b>玩到哪裡</b>、<b>知識分數</b>、<b>遊玩時間</b>和最後遊玩的日期，讓老師知道有多少人在玩、大家卡在哪裡。英雄榜上，別人看到的你是一個動物代號（例如「好奇的水獺」），看不到你的名字。不會記錄密碼或其他個人資料；<b>請不要用真實的全名</b>。隨時可以在英雄榜裡關閉，關閉後紀錄會刪掉。';
function lbHash(t){let h=2166136261;t=String(t);for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const lbTag=id=>('0000000'+lbHash('tag:'+id).toString(16)).slice(-8);
const LB_ADJ=['好奇的','勤勞的','冷靜的','大膽的','細心的','愛睏的','樂觀的','認真的','害羞的','頑皮的','機靈的','沉穩的','熱血的','悠哉的','固執的','愛笑的','專注的','勇敢的','溫柔的','謹慎的','飛快的','慢吞吞的','閃亮的','神祕的'];
const LB_ANI=['水獺','石虎','黑熊','藍鵲','穿山甲','梅花鹿','獼猴','山羌','飛鼠','白鷺','海龜','章魚','企鵝','貓頭鷹','狐狸','松鼠','刺蝟','樹懶','水豚','河馬','貓熊','無尾熊','海豹','鯨魚','海豚','鸚鵡','變色龍','螃蟹','蜜蜂','螢火蟲','蝸牛','壁虎'];
const lbAlias=k=>{const h=lbHash(k);return LB_ADJ[h%LB_ADJ.length]+LB_ANI[(h>>>8)%LB_ANI.length];};
function lbPost(o){if(!lbOn())return;if(lbTest)o.test=1;try{fetch(CONFIG.board,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).catch(()=>{});}catch(e){}}
const lbStart=mode=>lbPost({start:mode});   /* 開始新遊戲的次數：只有次數，沒有名字也沒有代號 */
let lbLast=0,lbSig='',lbT=performance.now(),lbAskT=0;
function lbSend(force){if(!lbOn()||!S||!playing||S.share!==true||(S.test&&!lbTest))return;const t=performance.now(),g=GOALS[goalNo],p={id:S.pid,name:Net.mode==='online'?Net.nick:S.name||'',mode:Net.mode,ver:VERSION.slice(0,12),ch:g?chNo||1:7,goal:g?g[0]:'自由探索',score:myScore(),know:Object.keys(S.how||{}).length,min:Math.round((S.play||0)/60)},sig=p.goal+'|'+p.score+'|'+p.min;
 if(sig===lbSig||!force&&t-lbLast<(p.goal+'|'+p.score===lbSig.split('|').slice(0,2).join('|')?600000:180000))return;lbSig=sig;lbLast=t;lbPost(p);}
function lbShare(on){if(on){if(!S.pid){const a=new Uint8Array(16);crypto.getRandomValues(a);S.pid=[...a].map(b=>b.toString(16).padStart(2,'0')).join('');}S.share=true;lbSig='';lbLast=0;lbSend(true);}else{if(S.pid)lbPost({id:S.pid,del:true});S.share=false;delete S.pid;lbSig='';}store(true);}
/* 有了木筏、進到第二章（準備去綠岩島）才問一次 */
function lbAsk(){const shut=()=>{if(S&&S.share==null){S.share=false;store(true);}setTimeout(renameAsk,300);};
 openModal(`<h2 style="margin-top:0">要不要登上英雄榜？</h2><div class="story">你離開了第一座島。其他漂流到這片海的化學家，也在各自的島上努力著。要讓大家在「英雄榜」上看到你的進度嗎？</div><p class="note">${LB_NOTE}</p><div class="row" style="justify-content:flex-end"><button class="btn alt" data-lb="no">不要記錄我</button><button class="btn" data-lb="yes">好，讓我上榜</button></div>`,shut);}
setInterval(()=>{const t=performance.now(),d=Math.min(15,(t-lbT)/1000);lbT=t;if(!playing||!S)return;if(!document.hidden&&t-lastInput<90000)S.play=(S.play||0)+d;
 if(!lbOn())return;if(S.share==null&&chNo>=2&&!chapQ&&!modalOpen&&!B&&!scopeOn&&!tut&&$('talk').hidden){if(!lbAskT)lbAskT=t+4000;else if(t>lbAskT){lbAskT=0;lbAsk();}}else lbAskT=0;lbSend();},5000);
addEventListener('pagehide',()=>lbSend(true));
async function lbRead(){const r=await fetch(CONFIG.board+(CONFIG.board.includes('?')?'&':'?')+(lbTest?'test=1&':'')+'t='+Date.now());return r.json();}
function lbTable(j){const my=S&&playing&&S.share===true&&S.pid?lbTag(S.pid):'',L=j.top||[];return `<p class="muted" style="margin-top:0">目前有 ${+j.total||0} 位化學家在榜上。</p>`+(L.length?`<div class="lbw"><table class="lb"><tr><th></th><th>化學家</th><th>知識分數</th><th>學到的事</th><th>進度</th></tr>${L.map((r,i)=>`<tr${r.tag===my?' class="me"':''}><td>${i+1}</td><td>${r.tag===my?esc(Net.mode==='online'?Net.nick:S.name||'')+'（你）':lbAlias(r.tag)}</td><td>${+r.score||0}</td><td>${+r.know||0}</td><td>${+r.ch>=7?'破關':'第'+('一二三四五六'[r.ch-1]||'一')+'章'}</td></tr>`).join('')}</table></div>`:'<p>還沒有人上榜，你可以是第一個。</p>');}
/* 在遊戲裡看（可以開關紀錄） */
async function lbCard(){const sw=()=>`<hr class="sep"><p style="margin:0 0 8px"><b>${S.share===true?'你正在榜上':'你沒有上榜'}</b></p><p class="note">${LB_NOTE}</p><div class="row"><button class="btn${S.share===true?' alt':''}" data-lb="${S.share===true?'off':'on'}">${S.share===true?'關閉並刪除我的紀錄':'讓我上榜'}</button></div>`,draw=x=>{openModal(head('英雄榜')+`<div id="lbBox">${x}</div>`+sw());};
 draw('<p>讀取中……</p>');const me=$('lbBox');let h;try{h=lbTable(await lbRead());}catch(e){h='<p>讀不到英雄榜，請等一下再試一次。</p>';}if($('lbBox')===me)me.innerHTML=h;}
/* 在首頁看 */
async function lbHome(){const back=Net.mode==='online'?'<button class="btn alt" data-act="reload">回世界清單</button>':'<button class="btn alt" data-act="home">回首頁</button>';card('<h2>英雄榜</h2><p>讀取中……</p>'+back);let h;try{h=lbTable(await lbRead());}catch(e){h='<p>讀不到英雄榜，請等一下再試一次。</p>';}const c=T.querySelector('.card h2');if(c&&c.textContent==='英雄榜')card('<h2>英雄榜</h2>'+h+back);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(!b)return;const k=b.dataset.lb;if(k==='home')return lbHome();if(!S||!playing)return;if(k==='card')return lbCard();if(k==='yes'||k==='no'){onClose=null;closeModal();lbShare(k==='yes');toast(k==='yes'?'你登上英雄榜了。':'好，不會記錄你的進度。');setTimeout(renameAsk,300);return;}lbShare(k==='on');lbCard();});
