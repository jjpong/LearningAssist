/* ================= 邀請連結、加入申請、成員與權限 ================= */
let invite=(()=>{const m=/^([0-9a-f]{14})\.([0-9a-f]{16,32})$/.exec(new URLSearchParams(location.search).get('join')||'');return m?{wid:m[1],t:m[2]}:null;})();
function dropInvite(){invite=null;const u=new URL(location.href);if(u.searchParams.has('join')){u.searchParams.delete('join');u.searchParams.delete('openExternalBrowser');history.replaceState(null,'',u);}}
let waitOff=null;
function stopWait(){if(waitOff){waitOff();waitOff=null;}}
/* LINE 內建瀏覽器切回聊天室就可能重新載入，下載也常被擋。這個參數會讓 LINE 改用手機的瀏覽器開 */
const inLine=/\bLine\//i.test(navigator.userAgent);
function lineTip(){if(!inLine)return '';const u=new URL(location.href);u.searchParams.set('openExternalBrowser','1');return `<p class="note">你正在用 LINE 裡面的瀏覽器，切回聊天室進度可能會中斷。<a href="${esc(u.href)}"><b>改用手機的瀏覽器開啟</b></a></p>`;}
const NOTYET='對方沒有接受這次申請。';

/* ---------------- 開場畫面：申請中、等待同意、收到邀請 ---------------- */
async function appliedList(){const out=[];for(const wid of [...(Net.applied||[])]){const st=await Net.status(wid),w=worldList.find(x=>x.wid===wid);
  if(!w||st===''||st==='in'){await Net.cancel(wid);continue;}out.push({wid,name:w.name,st});}return out;}
const appliedHtml=L=>L.length?`<div class="applied">${L.map(a=>`<div><b>${esc(a.name)}</b>${a.st==='ok'?`<span>已經同意你加入</span><button type="button" class="btn" data-world="${a.wid}">進入</button>`:a.st==='wait'?`<span>等待同意中</span><button type="button" class="link" data-applied="see:${a.wid}">查看</button><button type="button" class="link" data-applied="drop:${a.wid}">取消申請</button>`:`<span>沒有被接受</span><button type="button" class="link" data-applied="drop:${a.wid}">移除</button>`}</div>`).join('')}</div><hr class="sep">`:'';
function waitCard(wid,name){card(`<h2>申請送出了</h2><p>等「${esc(name)}」的朋友按同意，你就能進去。</p><p class="note">可以先開著這個畫面，對方一同意就會自動進入。也可以先離開，下次登入時在世界清單上面看得到結果。</p><div class="row"><button class="btn alt" data-act="reload">回世界清單</button><button class="link" data-applied="drop:${wid}">取消申請</button></div>`);
 waitOff=Net.watchApply(wid,async r=>{stopWait();if(r==='no')return worldsCard(NOTYET);try{await enter(wid);}catch(x){worldsCard(x.message);}});}
async function applyTo(wid,how){const st=await Net.apply(wid,how);if(st==='in'||st==='ok')return enter(wid);if(st==='no')throw new NetError('denied','你之前的申請沒有被接受，要請建立世界的人解除以後，才能再申請。');const w=await Net.world(wid);waitCard(wid,w?w.name:'');}
async function inviteCard(){const {wid,t}=invite;card('<h2>讀取邀請……</h2>');let w,st;try{w=await Net.world(wid);if(w)st=await Net.status(wid);}catch(e){dropInvite();return worldsCard('邀請讀不出來，請再點一次連結。');}
 if(!w){dropInvite();return worldsCard('邀請連結指向的世界不存在。');}
 if(st==='in'||st==='ok'){dropInvite();try{return await enter(wid);}catch(x){return worldsCard(x.message);}}
 if(st==='no'){dropInvite();return worldsCard('你之前的申請沒有被接受，要請建立世界的人解除以後，才能再申請。');}
 if(st==='wait'){dropInvite();return waitCard(wid,w.name);}
 card(`<h2>朋友邀請你到「${esc(w.name)}」</h2><p>送出申請以後，要等對方按同意，才能進去。</p><p class="note">對方只看得到你的暱稱：<b>${esc(Net.nick)}</b></p><p class="err" id="err"></p><div class="row"><button class="btn" id="ask">送出加入申請</button><button class="link" id="noask">不要，看世界清單</button></div>`);
 $('noask').onclick=()=>{dropInvite();worldsCard();};
 $('ask').onclick=async()=>{busy(true);try{await applyTo(wid,{token:t});dropInvite();}catch(x){busy(false);if($('err'))$('err').textContent=x.message;}};}
async function appliedDo(v){const [a,wid]=v.split(':');busy(true);try{if(a==='drop'){await Net.cancel(wid);return worldsCard();}const w=await Net.world(wid);return waitCard(wid,w?w.name:'');}catch(x){worldsCard(x.message);}}

/* ---------------- 遊戲中：有人想加入、成員與權限 ---------------- */
let knocks=0;
function knockUI(){const b=$('knock'),L=Object.values(Net.reqs||{}),n=playing&&Net.mode==='online'?L.length:0;b.classList.toggle('show',n>0);if(n)b.textContent='🙋 '+(L[0].n||'？')+(n>1?' 等 '+n+' 人':'')+'想加入';
 if(n>knocks){SFX.page();}knocks=n;who();if(modalOpen&&$('team'))drawTeam();}
let teamBusy=false,teamLink='';
function teamCard(){teamLink='';openModal(head(Net.owner?'成員與邀請':'成員')+'<div id="team"><p class="muted">讀取中……</p></div>');drawTeam();}
async function drawTeam(){let t;try{t=await Net.team();}catch(e){if($('team'))$('team').innerHTML='<p>讀不到成員資料，請檢查網路。</p>';return;}
 const el=$('team');if(!el||!modalOpen)return;const reqs=Object.entries(Net.reqs||{}),pend=Object.entries(Net.oks||{}).filter(([u])=>!t.members.some(m=>m.uid===u)),full=t.members.length+pend.length>=CONFIG.maxMembers;let h='';
 if(Net.canApprove){if(reqs.length)h+=`<h3>想加入的人</h3><div class="team">${reqs.map(([u,q])=>`<div><b>${esc(q.n)}</b><button class="btn" data-team="ok:${u}" ${full?'disabled':''}>同意</button><button class="btn alt" data-team="no:${u}">不接受</button></div>`).join('')}</div><p class="note">${full?'成員加上已同意的人，已經滿 '+CONFIG.maxMembers+' 人了，沒辦法再同意。':'這裡只看得到暱稱。不認識的名字，先問清楚是誰再按同意。'}</p>`;}
 if(Net.owner)h+=`<h3>邀請朋友</h3><div class="row"><button class="btn" data-team="copy">複製邀請連結</button><button class="link" data-team="renew">換一個新連結</button></div>${teamLink?`<input id="tlink" readonly value="${esc(teamLink)}">`:''}<p class="note">朋友打開連結、登入以後會送出申請，你按同意他才進得來。連結傳錯地方的話，換一個新的，舊的就失效了。</p>`;
 h+=`<h3>成員（${t.members.length}／${CONFIG.maxMembers}）</h3><div class="team">${t.members.map(m=>`<div><b>${esc(m.n)}${m.uid===Net.uid?'（你）':''}</b>${m.owner?'<span>建立者</span>':Net.owner?`<label><input type="checkbox" data-team="can:${m.uid}" ${m.can?'checked':''}>可以同意新人</label><button class="link" data-team="kick:${m.slot}:${m.uid}">請他離開</button>`:m.can?'<span>可以同意新人</span>':''}</div>`).join('')}${Net.canApprove?pend.map(([u,n])=>`<div class="pend"><b>${esc(n)}</b><span>已同意，等他進來</span><button class="link" data-team="undo:${u}">收回同意</button></div>`).join(''):''}</div>`;
 if(Net.owner&&t.blocked.length)h+=`<h3>沒接受或請離開的人</h3><div class="team">${t.blocked.map(b=>`<div><b>${esc(b.n)}</b><button class="link" data-team="unblock:${b.uid}">解除，讓他可以再申請</button></div>`).join('')}</div>`;
 if(!Net.canApprove)h+='<p class="note">要邀請朋友，請找建立世界的人。</p>';
 el.innerHTML=h;el.dataset.names=JSON.stringify(t.members.map(m=>[m.uid,m.n]));}
async function teamDo(b){const [a,x,y]=b.dataset.team.split(':');if(teamBusy)return;
 if(a==='kick'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='確定請他離開？再按一次';return;}
 teamBusy=true;try{
  if(a==='ok'){const n=((Net.reqs||{})[x]||{}).n;await Net.approve(x);toast('同意 '+(n||'')+' 加入了，等他進來');}
  else if(a==='no'){const n=((Net.reqs||{})[x]||{}).n||'';await Net.reject(x);toast('沒有接受 '+n+' 的申請');}
  else if(a==='undo'){await Net.unapprove(x);toast('收回同意了');}
  else if(a==='can'){const on=b.checked,n=(new Map(JSON.parse($('team').dataset.names))).get(x)||'？';await Net.setCan(x,on);toast(on?n+' 可以同意新人了':n+' 不能同意新人了');}
  else if(a==='unblock'){await Net.unblock(x);toast('解除了，他可以再申請');}
  else if(a==='kick'){const n=(new Map(JSON.parse($('team').dataset.names))).get(y)||'？';await Net.kick(+x,y,n);toast(n+' 已經離開這個世界');}
  else{const u=new URL(location.href);u.searchParams.set('join',await Net.invite(a==='renew'));u.searchParams.set('openExternalBrowser','1');teamLink=u.href;let done=false;try{await navigator.clipboard.writeText(teamLink);done=true;}catch(e){}
   toast(a==='renew'?(done?'換好新連結，也複製了':'換好新連結了'):done?'連結複製好了，貼給朋友':'請自己選取下面的連結複製');}
 }catch(e){toast(e.message&&e instanceof NetError?e.message:'沒有成功，請再試一次。');}
 teamBusy=false;await drawTeam();if(a==='copy'||a==='renew'){const i=$('tlink');if(i)i.select();}}
document.addEventListener('change',e=>{const b=e.target.closest('input[data-team]');if(b)teamDo(b);});
