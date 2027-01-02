/* ================= 只有測試版才有：一進來就是全破、地圖全開 =================
   正式版的 testMode 是 false，這裡的東西都不會執行 */
const fullWant=()=>{if(/[?&]full=0/.test(location.search))return false;try{return CONFIG.testMode&&localStorage.getItem('island3_full')!=='off';}catch(e){return CONFIG.testMode;}};
const fullBox=()=>CONFIG.testMode?`<label class="note" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="fullOn" ${fullWant()?'checked':''}> 測試版：進去就是全破、地圖全開。想從頭玩，先取消勾選再開新的進度。</label>`:'';
document.addEventListener('change',e=>{if(e.target.id==='fullOn')try{localStorage.setItem('island3_full',e.target.checked?'on':'off');}catch(x){}});
let fxLong=CONFIG.testMode;   /* 敲石英這類動作，每次都演第一次的完整版 */
const needFull=()=>fullWant()&&S&&!S.full;
function fullState(){S.full=1;S.tut=1;S.chs=9;if(S.share==null)S.share=false;
 S.how=S.how||{};for(const id in C.RMAP){S.found[id]=true;if(!S.how[id])S.how[id]=2;}
 for(const k of ['axe','pottery','bronze_tools','iron_tools','raft','sail','ship','compass','distill','elec','daniell','gen','scope','mask','motor','gaslamp','beacon','radio'])S.abil[k]=true;for(const b of C.BUILD)if(b.craft&&b.grant)S.abil[b.grant]=true;
 S.tool.axe=S.tool.hammer=1;for(const k of ['flake','fire','raft','broke','vine','hardrock','b_engine','b_airship','b_balloon','_magnet','_acid','_peak','_sent','_home'])S.known[k]=1;for(const t in ST)S.known['b_'+t]=1;for(const t in NODES)if(NODES[t].rock)S.known['r_'+t]=1;
 ISLANDS.forEach((I,i)=>S.seen[i]=1);for(const k in C.ITEMS)if(C.ITEMS[k].n)S.inv[k]=Math.max(S.inv[k]||0,40);fog.fill(1);fogDirty=true;S.fog=fogSave();gotAbil();}
/* 出生點附近擺好一整套建築物。已經有的種類不重複蓋 */
async function fullTown(){if(!playing||!S||S.full!==1)return;for(const k in S.inv)if(!(C.ITEMS[k]||ITEMS[k]||{}).n)delete S.inv[k];   /* 早一版誤給的圖案 */
 usedTest();const has=t=>[...things.values()].some(o=>o.type===t),I=ISLANDS[S.isl]||ISLANDS[0],o0=I.start,used=[],
  spot=r=>{for(let d=4;d<26;d+=.8)for(let a=0;a<6.28;a+=.35){const x=+(o0.x+Math.sin(a)*d).toFixed(1),y=+(o0.y+Math.cos(a)*d).toFixed(1);if(used.every(u=>Math.hypot(u[0]-x,u[1]-y)>u[2]+r+1.1)&&landFree(x,y)&&[[.9,0],[-.9,0],[0,.9],[0,-.9]].every(q=>walkable(x+q[0],y+q[1]))&&!nodes.some(n=>n.ready<=Net.now()&&Math.hypot(n.x-x,n.y-y)<1.2))return used.push([x,y,r]),[x,y];}return null;};
 const lab=labNum({still:1,cell:1,dan:1,n:8,life:160});
 for(const [t,l] of [['brickhouse',lab],['cabin',labNum({still:1})],['hut',0],['table',0],['kiln',0],['furnace',0],['blast',0]]){if(has(t))continue;const p=spot(ST[t].r);if(!p||!playing)continue;standTrees(p[0],p[1],t);await Net.put('b',newId(),t+':'+[p[0],p[1],0,0,0,0,l].join(','));}
 if(libStage()<3)await Net.put('c','lib','dig:8;mortar:6;glass:4');if(!towerOn())await Net.put('c','tower','on:1');goalNo=-1;progress();store();}
