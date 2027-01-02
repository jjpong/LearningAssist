/* ================= 連線：帳號、世界、同步。遊戲程式只透過 Net 這個物件和資料庫說話 ================= */
/* 資料庫的樣子（正式版全部放在 v1/ 底下，測試版直接放在最上層）：
   online/{連線}=uid        誰在線上（數人數用）
   usage/{年-月}=位元組      這個月估計下載了多少
   users/{uid}={n 暱稱,k 造型,w:{世界:true},p:{申請中的世界:true}}
   worlds/{世界}={n 名稱,c 建立時間,l 上次有人玩,by 建立者,s:{0..5:uid}}
   worlds/{世界}/rn={n 新名,o 舊名,t 改名時間,h 新名的編號}   改過名才有；編號（世界）永遠是建立時的名字算出來的，不會變
   names/{新名的編號}=世界   用新名字也查得到，用過的名字別的世界不能再用
   worldPw/{世界}={h 密碼的雜湊,u}   誰都讀不到，只有資料庫規則會拿來比對
   join/{世界}/{uid}={h,i}  輸入密碼時寫這裡，規則比對正確才寫得進去
   members/{世界}/{位置}={n,k}
   inv/{世界}=邀請碼        只有建立者讀得到；邀請連結就靠它
   req/{世界}/{uid}={n,h 或 t,at}  加入申請（h 密碼雜湊、t 邀請碼，規則比對對了才寫得進去）
   ok/{世界}/{uid}=true     同意了，這個人才能佔位置
   no/{世界}/{uid}=暱稱     沒接受或請離開的人，建立者解除以前不能再申請
   can/{世界}/{uid}=true    建立者授權可以同意新人的成員
   live/{世界}/{位置}='x,y'         大略位置，每幾秒一次，大家都收
   fast/{世界}/{位置}='x,y,a,m'     細部動作，只有附近的人才收（省下載量）
   state/{世界}/n/{資源}=長回來的時間（毫秒）
   state/{世界}/b/{編號}=營火等設施（文字）；v/{編號}=船停在哪裡；r/{船}/{位置}=誰在船上（上船時間，最早的人掌舵）
   say/{世界}/{位置}={t,s}   面對面講話，附近的人才收；radio/{世界}/{位置}={t,s} 對講機，大家都收
   rank/p/{uid}、rank/w/{世界}={n 名字,s 分數}   排行，登入的人都看得到
   save/{世界}/{uid}=個人存檔（文字） */
const sha256=(()=>{const K=[],H0=[];let n=2;const frac=x=>((x-Math.floor(x))*4294967296)|0;while(K.length<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break;}if(p){if(H0.length<8)H0.push(frac(Math.sqrt(n)));K.push(frac(Math.cbrt(n)));}n++;}
 return str=>{const b=new TextEncoder().encode(str),L=b.length,N=((L+8)>>6)+1,w=new Uint32Array(N*16),H=H0.slice();for(let i=0;i<L;i++)w[i>>2]|=b[i]<<(24-(i%4)*8);w[L>>2]|=0x80<<(24-(L%4)*8);w[N*16-1]=L*8;w[N*16-2]=Math.floor(L/536870912);const r=(x,k)=>(x>>>k)|(x<<(32-k)),W=new Int32Array(64);
  for(let o=0;o<N;o++){for(let i=0;i<64;i++)W[i]=i<16?w[o*16+i]:(W[i-16]+(r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3))+W[i-7]+(r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10)))|0;
   let [a,c,d,e,f,g,h,j]=[H[0],H[1],H[2],H[3],H[4],H[5],H[6],H[7]];for(let i=0;i<64;i++){const t1=(j+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[i]+W[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;j=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0;}
   [a,c,d,e,f,g,h,j].forEach((v,i)=>H[i]=(H[i]+v)|0);}
  return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');};})();

class NetError extends Error{constructor(code,msg){super(msg);this.code=code;}}
const Net={
 mode:'none',        /* none｜solo｜online */
 uid:null,nick:'',look:'',wid:null,slot:-1,wname:'',connected:false,offset:0,
 members:{},others:new Map(),
 on:{},              /* 遊戲掛進來的處理：node(id,ready)、member()、online()、link(連上沒)、kicked(原因) */
 available(){return !!(CONFIG.firebase.apiKey||CONFIG.emulator);},
 now(){return Date.now()+(this.mode==='online'?this.offset:0);},
 emit(k,...a){if(this.on[k])this.on[k](...a);}
};
(()=>{
 let stale=[],app,auth,db,sid=null,subs=[],bytes=0,sentBytes=0,fastSub=new Map(),lastSlow=null,slowT=0,fastT=0,pred=null,fastOn=false,saveTimer=null,saveStr=null,lastSave='',beatT=0,quiet=false;
 const F=()=>window.FB,PRE=CONFIG.space?CONFIG.space+'/':'',R=p=>F().ref(db,p[0]==='.'?p:PRE+p);   /* PRE：正式版和測試版共用一個資料庫，各用各的區 */
 const count=(p,v)=>{bytes+=p.length+(v===null||v===undefined?4:JSON.stringify(v).length)+90;};   /* 估計這則訊息的下載量（含外層與加密） */
 const month=()=>new Date(Net.now()).toISOString().slice(0,7);
 const clip=s=>String(s||'').replace(/[<>&"'`\\\u0000-\u001f]/g,'').trim();
 const cleanName=(s,n)=>[...clip(s).replace(/\s+/g,' ')].slice(0,n).join('');
 Net.cleanName=cleanName;
 const mailOf=n=>'p'+sha256('island:'+PRE+n.toLowerCase()).slice(0,40)+'@'+(CONFIG.firebase.authDomain||'demo-island.firebaseapp.com');   /* 不收真的電子郵件：用暱稱算出一個只給系統用的地址 */
 const widOf=n=>sha256('world:'+n.toLowerCase()).slice(0,14);
 const pwOf=(wid,pw)=>sha256(wid+'|'+pw);
 function boot(){if(app)return;const f=F();
  app=f.initializeApp(CONFIG.emulator?{apiKey:'demo',projectId:'demo-island',databaseURL:'http://127.0.0.1:9000?ns=demo-island'}:CONFIG.firebase);
  auth=f.initializeAuth(app,{persistence:[f.browserSessionPersistence,f.inMemoryPersistence]});   /* 關掉分頁就登出：學校電腦是大家共用的 */
  if(CONFIG.emulator)f.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});}
 async function rest(path,q){const t=await auth.currentUser.getIdToken(),base=CONFIG.emulator?'http://127.0.0.1:9000':CONFIG.firebase.databaseURL.replace(/\/$/,'');
  const r=await fetch(base+'/'+PRE+path+'.json?auth='+encodeURIComponent(t)+(q||'')+(CONFIG.emulator?'&ns=demo-island':''));if(!r.ok)throw new NetError('quota','資料庫目前不能用，可能是這個月的免費額度用完了。單機模式還是可以玩。');return r.json();}
 /* 先用一般網頁請求問人數和用量（不佔即時連線），確定還有空位才真的連上去 */
 async function gate(){const [on,used]=await Promise.all([rest('online'),rest('usage/'+month())]);
  stale=Object.keys(on||{}).filter(k=>on[k]===Net.uid);   /* 自己以前沒清乾淨的連線紀錄，不算人數，連上後刪掉 */
  if(on&&Object.keys(on).length-stale.length>=CONFIG.maxOnline)throw new NetError('full','現在多人連線的人數已滿，請晚一點再試，或先玩單機模式。');
  if((used||0)>=CONFIG.monthBudgetGB*1e9)throw new NetError('quota','這個月的免費流量快用完了，多人連線先暫停到下個月。單機模式還是可以玩。');}
 const authErr=e=>{if(e instanceof NetError)return e;const c=e&&e.code||'';
  if(/email-already/.test(c))return new NetError('taken','這個暱稱已經有人用了，換一個。如果是你自己的，請改按「登入」。');
  if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return new NetError('bad','暱稱或密碼不對。');
  if(/too-many/.test(c))return new NetError('many','試太多次了，請等幾分鐘再試。');
  if(/network/.test(c))return new NetError('net','連不上網路，請檢查網路後再試一次。');
  if(/weak-password/.test(c))return new NetError('weak','密碼至少要 6 個字。');
  console.warn(e);return new NetError('other','登入時出了問題（'+(c||e.message||'不明')+'）。');};
 async function begin(){const f=F(),u=auth.currentUser;Net.uid=u.uid;await gate();
  if(!db){db=f.getDatabase(app);if(CONFIG.emulator)f.connectDatabaseEmulator(db,'127.0.0.1',9000);}else f.goOnline(db);
  sid=sha256(Math.random()+'|'+Date.now()+'|'+Net.uid).slice(0,16);Net.mode='online';quiet=false;
  const a=[];
  a.push(f.onValue(R('.info/serverTimeOffset'),s=>{Net.offset=s.val()||0;}));
  a.push(f.onValue(R('.info/connected'),s=>{const c=!!s.val();if(c){const o=R('online/'+sid);f.set(o,Net.uid).then(()=>f.onDisconnect(o).remove()).catch(()=>{});   /* 順序不能反：登記「斷線就刪」時，規則會先檢查這筆是不是自己的 */
    f.set(R('sess/'+Net.uid),sid).catch(()=>{});if(Net.wid)presence(true);}
   if(c!==Net.connected){Net.connected=c;Net.emit('link',c);}}));
  stale.forEach(k=>f.remove(R('online/'+k)).catch(()=>{}));stale=[];
  let first=true;a.push(f.onValue(R('sess/'+Net.uid),s=>{const v=s.val();if(v===sid)first=false;else if(v&&!first){Net.quit();Net.emit('kicked','同一個帳號在別的地方登入了，這裡先離線。');}}));
  Net._base=a;
  const me=(await f.get(R('users/'+Net.uid))).val()||{};count('users',me);Net.nick=me.n||Net.nick;Net.look=me.k||'';Net.mine=Object.keys(me.w||{});Net.applied=Object.keys(me.p||{});
  if(!me.n)await f.set(R('users/'+Net.uid+'/n'),Net.nick);}
 Net.register=async(nick,pw)=>{nick=cleanName(nick,10);if(!nick)throw new NetError('name','請先填暱稱。');if(String(pw).length<6)throw new NetError('weak','密碼至少要 6 個字。');boot();
  try{Net.nick=nick;await F().createUserWithEmailAndPassword(auth,mailOf(nick),pw);await begin();}catch(e){throw authErr(e);}};
 Net.login=async(nick,pw)=>{nick=cleanName(nick,10);if(!nick||!pw)throw new NetError('name','請填暱稱和密碼。');boot();
  try{Net.nick=nick;await F().signInWithEmailAndPassword(auth,mailOf(nick),pw);await begin();}catch(e){throw authErr(e);}};
 /* 重新整理網頁後，同一個分頁不用再輸入一次密碼 */
 Net.resume=async()=>{boot();const u=await new Promise(r=>{const off=F().onAuthStateChanged(auth,x=>{off();r(x);});});if(!u)return false;try{await begin();return true;}catch(e){throw authErr(e);}};
 Net.logout=async()=>{Net.quit();try{await F().signOut(auth);}catch(e){}Net.uid=null;};
 /* 完全離線，把連線讓出來 */
 Net.quit=()=>{Net.leave();flushUsage();(Net._base||[]).forEach(u=>u());Net._base=null;if(db){if(sid)F().remove(R('online/'+sid)).catch(()=>{});const d=db;setTimeout(()=>{if(Net.mode!=='online')F().goOffline(d);},400);}Net.mode='none';Net.connected=false;};
 Net.setLook=async k=>{Net.look=k;await F().set(R('users/'+Net.uid+'/k'),k);if(Net.wid)await F().update(R('members/'+Net.wid+'/'+Net.slot),{n:Net.nick,k});};

 /* --- 世界 --- */
 const info=(wid,w)=>({wid,name:w.rn?w.rn.n:w.n,old:w.rn?w.rn.o:'',created:w.c,last:w.l,count:Object.keys(w.s||{}).length,mine:Object.values(w.s||{}).includes(Net.uid),slots:w.s||{}});
 Net.listWorlds=async()=>{const f=F(),out=new Map();const s=await f.get(f.query(R('worlds'),f.orderByChild('l'),f.limitToLast(60)));const v=s.val()||{};count('worlds',v);for(const k in v)out.set(k,info(k,v[k]));
  for(const k of [...(Net.mine||[]),...(Net.applied||[])])if(!out.has(k)){const w=(await f.get(R('worlds/'+k))).val();count('worlds',w);if(w)out.set(k,info(k,w));}
  return [...out.values()].sort((a,b)=>b.last-a.last);};
 Net.world=async wid=>{const w=await val('worlds/'+wid);return w?info(wid,w):null;};
 Net.findWorld=async name=>{let wid=widOf(cleanName(name,12)),w=await val('worlds/'+wid);if(!w){wid=await val('names/'+wid);w=wid&&await val('worlds/'+wid);}return w?info(wid,w):null;};
 /* 改世界名：建立者和被授權的成員可以改，一天一次，由資料庫規則把關 */
 const DAY=864e5;Net.renameWait=()=>Net.rn?Math.max(0,Net.rn.t+DAY-Net.now()):0;
 Net.rename=async name=>{const f=F(),w=Net.wid;name=cleanName(name,12);if(!name)throw new NetError('name','請填新的名字。');if(name===Net.wname)throw new NetError('same','和現在的名字一樣。');
  if(Net.renameWait()>0)throw new NetError('wait','改名之後要隔一天才能再改。');const h=widOf(name),x=await Net.findWorld(name);if(x&&x.wid!==w)throw new NetError('taken','已經有世界用過這個名字了，換一個。');
  try{await f.set(R('worlds/'+w+'/rn'),{n:name,o:Net.wname,t:f.serverTimestamp(),h});}catch(e){throw new NetError('other','沒有改成。可能剛剛有人改過名字，或這個名字被用走了。');}
  if(h!==w)await f.set(R('names/'+h),w).catch(()=>{});return name;};
 Net.createWorld=async(name,pw)=>{const f=F();name=cleanName(name,12);if(!name)throw new NetError('name','請幫世界取個名字。');if(String(pw).length<4)throw new NetError('weak','世界密碼至少要 4 個字。');const wid=widOf(name);
  if(await Net.findWorld(name))throw new NetError('taken','已經有同名的世界了，換一個名字。');
  try{await f.set(R('worldPw/'+wid),{h:pwOf(wid,pw),u:Net.uid});await f.set(R('worlds/'+wid),{n:name,c:f.serverTimestamp(),l:f.serverTimestamp(),by:Net.uid});}
  catch(e){throw new NetError('taken','這個名字剛剛被別人用走了，換一個。');}
  return Net.enter(wid,pw);};
 const val=async p=>{const v=(await F().get(R(p))).val();count(p,v);return v;};
 /* 進入世界：已經是成員就直接進去；建立者、或申請通過的人，佔一個空位 */
 Net.enter=async wid=>{const f=F();let w=await val('worlds/'+wid);if(!w)throw new NetError('gone','找不到這個世界。');
  let slot=Object.keys(w.s||{}).find(k=>w.s[k]===Net.uid);const fresh=slot===undefined;
  if(fresh){if(w.by!==Net.uid&&!(await val('ok/'+wid+'/'+Net.uid)))throw new NetError('needok','要先送出申請，對方同意了才能進去。');
   for(let tries=0;tries<8&&slot===undefined;tries++){const used=new Set(Object.keys((w&&w.s)||{}));let i=0;while(i<CONFIG.maxMembers&&used.has(String(i)))i++;
    if(i>=CONFIG.maxMembers)throw new NetError('full','這個世界已經有 '+CONFIG.maxMembers+' 位成員，滿了。');
    try{await f.set(R('join/'+wid+'/'+Net.uid),{i:String(i)});}catch(e){throw new NetError('needok','現在還不能進去。請回世界清單看看申請的狀態。');}
    try{await f.set(R('worlds/'+wid+'/s/'+i),Net.uid);slot=String(i);}catch(e){w=await val('worlds/'+wid);}}   /* 剛好有人搶先佔了這一位：換下一位 */
   if(slot===undefined)throw new NetError('other','加入世界時出了問題，請再試一次。');}
  await forget(wid);if(fresh)f.remove(R('req/'+wid+'/'+Net.uid)).catch(()=>{});
  await f.set(R('users/'+Net.uid+'/w/'+wid),true);if(!Net.mine.includes(wid))Net.mine.push(wid);
  Net.wid=wid;Net.slot=+slot;Net.wname=w.rn?w.rn.n:w.n;Net.rn=w.rn||null;Net.created=w.c;Net.owner=w.by===Net.uid;
  await f.set(R('members/'+wid+'/'+slot),{n:Net.nick,k:Net.look||''});f.set(R('worlds/'+wid+'/l'),f.serverTimestamp()).catch(()=>{});
  const sv=(await f.get(R('save/'+wid+'/'+Net.uid))).val();count('save',sv);lastSave=sv||'';return{fresh,save:sv?JSON.parse(sv):null};};

 /* --- 申請、同意、請他離開 --- */
 async function forget(wid){if(!(Net.applied||[]).includes(wid))return;Net.applied=Net.applied.filter(x=>x!==wid);await F().remove(R('users/'+Net.uid+'/p/'+wid)).catch(()=>{});}
 /* 'in' 已是成員、'ok' 同意了、'no' 沒被接受、'wait' 等同意中、'' 還沒申請 */
 Net.status=async wid=>{const w=await val('worlds/'+wid);if(!w)return '';if(Object.values(w.s||{}).includes(Net.uid)||w.by===Net.uid)return 'in';
  const [o,n,q]=await Promise.all([val('ok/'+wid+'/'+Net.uid),val('no/'+wid+'/'+Net.uid),val('req/'+wid+'/'+Net.uid)]);return o?'ok':n!==null?'no':q?'wait':'';};
 /* how={pw:世界密碼} 或 {token:邀請碼}。回傳送出後的狀態 */
 Net.apply=async(wid,how)=>{const f=F(),st=await Net.status(wid);if(st==='in'||st==='ok'||st==='no')return st;
  const w=await val('worlds/'+wid);if(Object.keys((w&&w.s)||{}).length>=CONFIG.maxMembers)throw new NetError('full','這個世界已經有 '+CONFIG.maxMembers+' 位成員，滿了。');
  const q={n:Net.nick,at:f.serverTimestamp()};if(how.token)q.t=String(how.token).slice(0,32);else q.h=pwOf(wid,how.pw);
  try{await f.set(R('req/'+wid+'/'+Net.uid),q);}catch(e){throw new NetError('bad',how.token?'這個邀請連結已經失效了，請向建立世界的人再要一次。':'世界密碼不對。');}
  await f.set(R('users/'+Net.uid+'/p/'+wid),true);if(!(Net.applied||[]).includes(wid))(Net.applied=Net.applied||[]).push(wid);return 'wait';};
 Net.cancel=async wid=>{await F().remove(R('req/'+wid+'/'+Net.uid)).catch(()=>{});await F().remove(R('ok/'+wid+'/'+Net.uid)).catch(()=>{});await forget(wid);};
 /* 等待畫面用：同意或拒絕時馬上通知。回傳取消監看的函式 */
 Net.watchApply=(wid,cb)=>{const f=F(),u=[f.onValue(R('ok/'+wid+'/'+Net.uid),s=>{if(s.val())cb('ok');},()=>{}),f.onValue(R('no/'+wid+'/'+Net.uid),s=>{if(s.exists())cb('no');},()=>{})];return()=>u.forEach(x=>x());};
 Net.invite=async renew=>{let t=renew?null:await val('inv/'+Net.wid);if(!t){t=sha256(Math.random()+'|'+Date.now()+'|'+Net.uid+'|'+crypto.getRandomValues(new Uint32Array(4)).join()).slice(0,24);await F().set(R('inv/'+Net.wid),t);}return Net.wid+'.'+t;};
 /* 順序有意義：同意或拒絕那一筆要排在刪申請之前 */
 Net.approve=async uid=>{try{await F().set(R('ok/'+Net.wid+'/'+uid),true);}catch(e){throw new NetError('full','沒有成功。可能世界已經滿了，或對方取消了申請。');}};   /* 申請先留著，名單才知道他的暱稱；本人進來時會刪掉 */
 Net.unapprove=uid=>F().remove(R('ok/'+Net.wid+'/'+uid));
 /* 世界清單用：這個世界有幾個人在等同意。沒有權限看的就當 0 */
 Net.waiting=async wid=>{try{const q=await val('req/'+wid);if(!q)return 0;const o=(await val('ok/'+wid))||{};return Object.keys(q).filter(u=>!o[u]).length;}catch(e){return 0;}};
 Net.reject=async uid=>{const n=((Net.reqs||{})[uid]||{}).n||'？';await F().set(R('no/'+Net.wid+'/'+uid),n);await F().remove(R('req/'+Net.wid+'/'+uid)).catch(()=>{});};
 Net.kick=async(slot,uid,nick)=>{const f=F(),w=Net.wid,o={};
  await f.set(R('no/'+w+'/'+uid),String(nick).slice(0,10));
  await f.set(R('worlds/'+w+'/s/'+slot),null);   /* 先收回位置，他就不能再寫東西了，後面清掉的才不會又長回來 */
  await Promise.all(['members/'+w+'/'+slot,'can/'+w+'/'+uid,'ok/'+w+'/'+uid,'join/'+w+'/'+uid,'live/'+w+'/'+slot,'fast/'+w+'/'+slot,'say/'+w+'/'+slot,'radio/'+w+'/'+slot].map(p=>f.remove(R(p)).catch(()=>{})));
  const rs=await val('state/'+w+'/r');for(const b in rs||{})if(rs[b]&&rs[b][slot]!==undefined)await f.remove(R('state/'+w+'/r/'+b+'/'+slot)).catch(()=>{});};
 Net.team=async()=>{const w=await val('worlds/'+Net.wid),s=(w&&w.s)||{},[mem,can,no]=await Promise.all([val('members/'+Net.wid),val('can/'+Net.wid),Net.owner?val('no/'+Net.wid):null]);
  return{members:Object.keys(s).map(i=>({slot:+i,uid:s[i],n:((mem||{})[i]||{}).n||'？',can:!!(can||{})[s[i]],owner:s[i]===w.by})),blocked:Object.keys(no||{}).map(uid=>({uid,n:no[uid]}))};};
 Net.setCan=(uid,on)=>F().set(R('can/'+Net.wid+'/'+uid),on?true:null);
 Net.unblock=uid=>F().remove(R('no/'+Net.wid+'/'+uid));

 /* 進到遊戲畫面後才開始收同伴與資源的消息 */
 Net.start=()=>{const f=F(),w=Net.wid;Net.others.clear();Net.members={};
  const mem=s=>{const v=s.val();count('members',v);Net.members[s.key]=v;Net.emit('member',+s.key);};
  subs.push(f.onChildAdded(R('members/'+w),mem),f.onChildChanged(R('members/'+w),mem));
  const lv=s=>{const v=s.val(),k=+s.key;count('live',v);if(k===Net.slot)return;const [x,y]=String(v).split(',').map(Number);let o=Net.others.get(k);if(!o)Net.others.set(k,o={slot:k,x,y,a:0,m:0,t:0,near:false,fresh:true});o.sx=x;o.sy=y;if(!o.near||!o.t){o.x=x;o.y=y;}Net.emit('online');};
  subs.push(f.onChildAdded(R('live/'+w),lv),f.onChildChanged(R('live/'+w),lv),f.onChildRemoved(R('live/'+w),s=>{const k=+s.key;if(k===Net.slot){if(Net.wid===w&&!quiet)presence(true);return;}offFast(k);Net.others.delete(k);Net.emit('online');}));
  const nd=s=>{const v=s.val();count('state/n',v);Net.emit('node',+s.key,v);};
  subs.push(f.onChildAdded(R('state/'+w+'/n'),nd),f.onChildChanged(R('state/'+w+'/n'),nd),f.onChildRemoved(R('state/'+w+'/n'),s=>Net.emit('node',+s.key,0)));
  for(const k of ['b','v','c','k','l']){const g=s=>{const v=s.val();count('state/'+k,v);Net.emit('obj',k,s.key,v);};subs.push(f.onChildAdded(R('state/'+w+'/'+k),g),f.onChildChanged(R('state/'+w+'/'+k),g),f.onChildRemoved(R('state/'+w+'/'+k),s=>Net.emit('obj',k,s.key,null)));}
  const rd=s=>{const v=s.val();count('state/r',v);Net.emit('riders',s.key,v);};subs.push(f.onChildAdded(R('state/'+w+'/r'),rd),f.onChildChanged(R('state/'+w+'/r'),rd),f.onChildRemoved(R('state/'+w+'/r'),s=>Net.emit('riders',s.key,null)));
  const ra=s=>{const v=s.val();count('radio',v);if(v&&Net.now()-v.t<15000)Net.emit('radio',+s.key,v.s,v.t);};subs.push(f.onChildAdded(R('radio/'+w),ra),f.onChildChanged(R('radio/'+w),ra));
  subs.push(f.onChildRemoved(R('members/'+w),s=>{delete Net.members[s.key];Net.emit('member',+s.key);}));
  subs.push(f.onValue(R('worlds/'+w+'/rn'),s=>{const v=s.val();count('rn',v);if(!v||Net.wid!==w)return;const old=Net.wname;Net.rn=v;Net.wname=v.n;if(old!==v.n)Net.emit('name',old);},()=>{}));
  const me=Net.slot;subs.push(f.onValue(R('worlds/'+w+'/s/'+me),s=>{if(Net.wid===w&&s.val()!==Net.uid){quiet=true;saveStr=null;Net.leave();Net.emit('removed');}}));
  /* 可以同意新人的人（建立者、或被授權的成員）才收申請 */
  let rq=null;const watch=on=>{if(on&&!rq){let q=null,o=null;const both=()=>{if(!q||!o)return;Net.reqs={};Net.oks={};for(const u in q)if(!o[u])Net.reqs[u]=q[u];for(const u in o)Net.oks[u]=(q[u]||{}).n||'？';Net.emit('req');};
   const u1=f.onValue(R('req/'+w),s=>{q=s.val()||{};count('req',q);both();},()=>{}),u2=f.onValue(R('ok/'+w),s=>{o=s.val()||{};count('ok',o);both();},()=>{});rq=()=>{u1();u2();};subs.push(rq);}else if(!on&&rq){rq();subs=subs.filter(x=>x!==rq);rq=null;Net.reqs={};Net.oks={};Net.emit('req');}};
  Net.reqs={};Net.oks={};Net.canApprove=Net.owner;if(Net.owner)watch(true);else subs.push(f.onValue(R('can/'+w+'/'+Net.uid),s=>{Net.canApprove=!!s.val();watch(Net.canApprove);}));
  beatT=0;slowT=0;lastSlow=null;pred=null;presence(true);};
 function presence(force){if(!Net.wid||!Net.pos)return;const f=F(),p='live/'+Net.wid+'/'+Net.slot;if(force){f.onDisconnect(R(p)).remove();f.onDisconnect(R('fast/'+Net.wid+'/'+Net.slot)).remove();if(Net.riding)ride();}
  lastSlow={x:Net.pos.x,y:Net.pos.y};f.set(R(p),Net.pos.x.toFixed(1)+','+Net.pos.y.toFixed(1)).catch(()=>{});}
 Net.leave=()=>{if(!Net.wid)return;if(Net.riding)Net.unride();quiet=true;saveNow();const f=F(),w=Net.wid,k=Net.slot;subs.forEach(u=>u());subs=[];for(const i of [...fastSub.keys()])offFast(i);
  f.remove(R('live/'+w+'/'+k)).catch(()=>{});f.remove(R('fast/'+w+'/'+k)).catch(()=>{});f.set(R('worlds/'+w+'/l'),f.serverTimestamp()).catch(()=>{});Net.wid=null;Net.slot=-1;Net.others.clear();Net.members={};Net.reqs={};Net.canApprove=false;fastOn=false;setTimeout(()=>{quiet=false;},50);};

 /* --- 位置同步：遠的人只給大略位置；100 格內才互相送細部動作，而且只在「照原方向推算會走偏」時才送 --- */
 const NEAR=100,FAR=130;
 function offFast(k){const u=fastSub.get(k);if(u){u.forEach(x=>x());fastSub.delete(k);}}
 function onFast(k){if(fastSub.has(k))return;const p='fast/'+Net.wid+'/'+k;fastSub.set(k,[F().onValue(R('say/'+Net.wid+'/'+k),s=>{const v=s.val();count('say',v);if(v&&Net.now()-v.t<9000)Net.emit('say',k,v.s);}),F().onValue(R(p),s=>{const v=s.val();count(p,v);if(v===null)return;const o=Net.others.get(k);if(!o)return;const q=String(v).split(',').map(Number);o.x=q[0];o.y=q[1];o.a=q[2];o.m=q[3];o.t=performance.now();})]);}
 /* --- 世界裡的東西：單機時存在自己的存檔裡，多人時存在資料庫，遊戲程式用同一套寫法 --- */
 Net.put=async(k,id,v)=>{if(Net.mode==='solo'){Net.solo(k,id,v);return true;}if(!Net.connected)return false;try{const r=R('state/'+Net.wid+'/'+k+'/'+id);await (v===null?F().remove(r):F().set(r,v));return true;}catch(e){return false;}};
 /* 讀最新值再改（兩個人同時添柴也不會互相蓋掉）；fn 回傳 undefined＝不改 */
 Net.change=async(k,id,cur,fn)=>{if(Net.mode==='solo'){const v=fn(cur);if(v===undefined)return false;Net.solo(k,id,v);return true;}if(!Net.connected)return false;try{return (await F().runTransaction(R('state/'+Net.wid+'/'+k+'/'+id),v=>v===null?(k==='c'?fn(''):v):fn(v),{applyLocally:false})).committed;}catch(e){return false;}};
 /* 排行：規則只准分數往上加，寫不進去就算了 */
 Net.rank=(k,s)=>F().set(R('rank/'+k+'/'+(k==='p'?Net.uid:Net.wid)),{n:k==='p'?Net.nick:Net.wname,s}).catch(()=>{});
 Net.top=async k=>{const f=F(),v=(await f.get(f.query(R('rank/'+k),f.orderByChild('s'),f.limitToLast(20)))).val()||{};count('rank',v);return Object.keys(v).map(i=>({id:i,...v[i]})).sort((a,b)=>b.s-a.s);};
 function ride(){const r=R('state/'+Net.wid+'/r/'+Net.riding.id+'/'+Net.slot);return F().set(r,Net.riding.t).then(()=>F().onDisconnect(r).remove());}
 Net.ride=async(id,t)=>{Net.riding={id,t};if(Net.mode==='solo'){Net.emit('riders',id,{0:t});return true;}try{await ride();return true;}catch(e){Net.riding=null;return false;}};
 Net.unride=()=>{const x=Net.riding;Net.riding=null;if(!x)return;if(Net.mode==='solo')return Net.emit('riders',x.id,null);const r=R('state/'+Net.wid+'/r/'+x.id+'/'+Net.slot);F().onDisconnect(r).cancel().catch(()=>{});F().remove(r).catch(()=>{});};
 Net.say=async(ch,s)=>{if(Net.mode==='solo')return true;if(!Net.connected)return false;try{await F().set(R(ch+'/'+Net.wid+'/'+Net.slot),{t:F().serverTimestamp(),s});return true;}catch(e){return false;}};
 const goes=m=>m===1||m===3;   /* 1 走路、3 開船 */
 Net.tick=(P,m,speed)=>{Net.pos=P;if(Net.mode!=='online'||!Net.wid||!Net.connected)return;const t=performance.now();let near=false;
  for(const [k,o] of Net.others){const d=Math.hypot((o.near?o.x:o.sx)-P.x,(o.near?o.y:o.sy)-P.y);if(!o.near&&d<NEAR){o.near=true;onFast(k);}else if(o.near&&d>FAR){o.near=false;o.t=0;o.m=0;offFast(k);}if(o.near)near=true;}
  if(t>slowT&&lastSlow&&Math.hypot(P.x-lastSlow.x,P.y-lastSlow.y)>2){slowT=t+5000;presence(false);}else if(!lastSlow){slowT=t+5000;presence(true);}
  const fp=()=>'fast/'+Net.wid+'/'+Net.slot;
  if(!near){if(fastOn){fastOn=false;pred=null;F().remove(R(fp())).catch(()=>{});}return;}
  if(pred&&goes(pred.m)){const dt=Math.min(.1,(t-pred.at)/1000);if(t-pred.t0<1700){pred.x+=Math.sin(pred.a)*speed*dt;pred.y+=Math.cos(pred.a)*speed*dt;}pred.at=t;}
  const off=pred?Math.hypot(pred.x-P.x,pred.y-P.y):9,gap=t-fastT;
  if(!pred||(pred.m!==m&&gap>120)||(off>.6&&gap>200)||(off>.08&&gap>400&&!goes(m))||(goes(m)&&t-pred.t0>1400)){const a=((P.ang%6.2832)+6.2832)%6.2832;fastT=t;fastOn=true;pred={x:P.x,y:P.y,a,m,t0:t,at:t};F().set(R(fp()),P.x.toFixed(1)+','+P.y.toFixed(1)+','+a.toFixed(2)+','+m).catch(()=>{});}
  if(t>beatT){beatT=t+60000;flushUsage();}};
 /* 切到別的分頁時畫面會停，計時器還會走：補送一次「站住」，同伴才不會看到你一直往前滑 */
 setInterval(()=>{if(Net.mode==='online'&&Net.wid&&Net.connected&&pred&&goes(pred.m)&&performance.now()-pred.at>500)halt();},300);
 function halt(){pred.m=pred.m===3?4:0;pred.x=Net.pos.x;pred.y=Net.pos.y;F().set(R('fast/'+Net.wid+'/'+Net.slot),pred.x.toFixed(1)+','+pred.y.toFixed(1)+','+pred.a.toFixed(2)+','+pred.m).catch(()=>{});}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&pred&&goes(pred.m)&&Net.wid)halt();});
 function flushUsage(){const d=Math.round(bytes-sentBytes);if(d<2000||!db||Net.mode!=='online')return;sentBytes=bytes;F().set(R('usage/'+month()),F().increment(Math.min(d,19e6))).catch(()=>{sentBytes-=d;});}
 Net.usage=()=>bytes;

 /* --- 採資源：先跟資料庫登記「這個什麼時候長回來」。同伴搶先一步的話，規則會退回，就算沒採到 --- */
 Net.claim=async(id,ready)=>{if(Net.mode==='solo')return true;if(!Net.connected)return null;try{await F().set(R('state/'+Net.wid+'/n/'+id),Math.round(ready));return true;}catch(e){return false;}};
 Net.prune=id=>{if(Net.mode==='online'&&Net.wid&&Net.connected)F().remove(R('state/'+Net.wid+'/n/'+id)).catch(()=>{});};

 /* --- 個人存檔：最多 15 秒寫一次；離開頁面前補寫 --- */
 function saveNow(){clearTimeout(saveTimer);saveTimer=null;if(saveStr===null||saveStr===lastSave||!Net.wid)return;const s=saveStr;lastSave=s;F().set(R('save/'+Net.wid+'/'+Net.uid),s).catch(()=>{lastSave='';});}
 Net.save=(o,force)=>{saveStr=JSON.stringify(o);if(force)saveNow();else if(!saveTimer)saveTimer=setTimeout(saveNow,15000);};
 addEventListener('pagehide',()=>{if(Net.mode==='online'&&Net.wid){if(Net.beforeHide)Net.beforeHide();saveNow();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&Net.mode==='online'&&Net.wid){if(Net.beforeHide)Net.beforeHide();saveNow();}});
})();
