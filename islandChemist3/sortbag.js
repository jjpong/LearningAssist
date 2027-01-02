/* ================= 背包整理：分類、排序、釘選、搜尋 =================
   背包、倉庫、實驗桌和爐子共用。第二版的兩種分類（用途、化學）都保留，再加上其他排法 */
const addTo=(src,more,order)=>{const o=src.map(([n,l])=>[n,l.slice()]);for(const [n,l] of more){let g=o.find(x=>x[0]===n);if(!g)o.push(g=[n,[]]);l.forEach(k=>{if(!g[1].includes(k))g[1].push(k);});}return order?o.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0])):o;};
const BYUSE=addTo(C.CATS,[['燃料',['plank','peat','drypeat']],['採集來的材料',['stone','flake','shell']],['礦物',['bauxite','cryolite']],['金屬',['aluminum']],['固體產物',['chalk','alumina','aloh3','asphalt']],['溶液與液體',['aluminate','crude','naphtha','kerosene','fueloil']],['氣體',['methane']]]);
const BYCHEM=addTo(C.CHEM,[['金屬（元素）',['aluminum']],['氧化物',['alumina','bauxite']],['鹼',['aloh3']],['鹽',['shell','chalk','aluminate','cryolite']],['有機化合物',['methane']],['石油製品（有機混合物）',['crude','naphtha','kerosene','fueloil','asphalt']],['岩石（混合物）',['stone','flake']],['生物材料',['plank','peat','drypeat']]],
 ['金屬（元素）','非金屬（元素）','氧化物','酸','鹼','鹽','有機化合物','合金（混合物）','溶液（混合物）','石油製品（有機混合物）','岩石（混合物）','矽酸鹽材料','生物材料']);
const SORTS=[['use','依用途分類'],['chem','依化學分類'],['state','依固體、液體、氣體'],['new','最近拿到的在前'],['often','最常拿來做實驗的在前'],['many','數量多的在前'],['few','數量少的在前'],['stroke','依名稱筆畫']];
let sortBy={bag:'use',lab:'chem'},findT='',findIme=false;try{const o=JSON.parse(localStorage.getItem('island3_sort')||'{}');for(const k in sortBy)if(SORTS.some(s=>s[0]===o[k]))sortBy[k]=o[k];}catch(e){}
const strokeCmp=(()=>{try{return new Intl.Collator('zh-Hant-TW-u-co-stroke').compare;}catch(e){return(a,b)=>a<b?-1:1;}})();
/* 最近拿到的：定時比對背包，數量變多的排到最前面 */
let invWas=null,invOf=null;
function invWatch(){if(!S||!S.inv)return;S.got=S.got||[];if(invOf!==S){invOf=S;invWas={...S.inv};for(const k in S.inv)if(S.inv[k]>0&&!S.got.includes(k))S.got.push(k);return;}
 const up=[];for(const k in S.inv)if(S.inv[k]>(invWas[k]||0))up.push(k);if(up.length)S.got=[...up.reverse(),...S.got.filter(k=>!up.includes(k))].slice(0,140);invWas={...S.inv};}
const usedN=()=>{const o={};for(const l of S.log||[])for(const k of l.k.split('+'))o[k]=(o[k]||0)+(l.c||1);return o;};
/* 會變動的排法，在同一個視窗裡先固定住，免得點一下材料就換位置 */
let held={};const sortReset=()=>{held={};findT='';invWatch();};
function groupIds(ids,at,num){const pins=(S.pin||[]).filter(k=>ids.includes(k)),rest=ids.filter(k=>!pins.includes(k)),m=sortBy[at],out=[];if(pins.length)out.push(['★ 釘選',pins]);
 if(m==='use'||m==='chem'){const left=new Set(rest);for(const [n,l] of m==='use'?BYUSE:BYCHEM){const g=l.filter(k=>left.has(k));g.forEach(k=>left.delete(k));if(g.length)out.push([n,g]);}if(left.size)out.push(['其他',[...left]]);return out;}
 const nm=(a,b)=>strokeCmp(nameOf(a),nameOf(b));if(m==='state'){for(const [n,f] of [['固體',k=>!C.LIQ.has(k)&&!C.GAS.has(k)],['液體',k=>C.LIQ.has(k)],['氣體',k=>C.GAS.has(k)]]){const g=rest.filter(f).sort(nm);if(g.length)out.push([n,g]);}return out;}
 const key=at+m+(num?'b':'');let H=held[key];if(!H){const q=num||S.inv,u=m==='often'?usedN():0,r=k=>{const i=(S.got||[]).indexOf(k);return i<0?999:i;};H=held[key]=rest.slice().sort(m==='stroke'?nm:m==='many'?(a,b)=>q[b]-q[a]||nm(a,b):m==='few'?(a,b)=>q[a]-q[b]||nm(a,b):m==='often'?(a,b)=>(u[b]||0)-(u[a]||0)||nm(a,b):(a,b)=>r(a)-r(b)||nm(a,b));}
 for(const k of rest)if(!H.includes(k))m==='new'?H.unshift(k):H.push(k);const L=H.filter(k=>rest.includes(k));if(L.length)out.push([pins.length?'其他':'',L]);return out;}
const sortBar=at=>`<div class="sortbar"><label><span>排序</span><select data-sort="${at}">${SORTS.map(s=>`<option value="${s[0]}" ${sortBy[at]===s[0]?'selected':''}>${s[1]}</option>`).join('')}</select></label><input type="search" id="findI" autocomplete="off" aria-label="搜尋材料" placeholder="找名稱或化學式" value="${esc(findT)}"></div>`;
const findKey=id=>esc((nameOf(id)+' '+((C.ITEMS[id]||{}).f||'')).toLowerCase());
/* fn 畫出一個材料的按鈕；外面包一層，搜尋時才能整個藏起來 */
const sortList=(ids,at,fn,cls,num)=>groupIds(ids,at,num).map(([n,L])=>`<div class="sg">${n?`<h4>${n}</h4>`:''}<div class="${cls||'opts'}">${L.map(id=>`<div class="sf" data-find="${findKey(id)}">${fn(id)}</div>`).join('')}</div></div>`).join('')+'<p class="muted" id="find0" hidden>沒有找到。</p>';
function findApply(){const q=findT.trim().toLowerCase();let n=0;document.querySelectorAll('#modal .sg').forEach(g=>{let k=0;g.querySelectorAll('.sf').forEach(e=>{const ok=!q||e.dataset.find.includes(q);e.hidden=!ok;if(ok)k++;});g.hidden=!k;n+=k;});const z=$('find0');if(z)z.hidden=!q||n>0;}
/* 視窗重畫以後：套用搜尋字，游標留在原來的地方 */
function findKeep(draw){const a=document.activeElement,on=a&&a.id==='findI',p=on?a.selectionStart:0;draw();if(findT)findApply();const i=$('findI');if(on&&i){i.focus({preventScroll:true});try{i.setSelectionRange(p,p);}catch(e){}}}
function sortRedraw(){const y=$('modal').scrollTop;if($('fp'))drawFire();else if($('mp'))drawMix();else if($('bagL'))bagDraw();else if(boxView())drawBox();$('modal').scrollTop=y;}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.sort;if(!k)return;sortBy[k]=e.target.value;held={};try{localStorage.setItem('island3_sort',JSON.stringify(sortBy));}catch(x){}sortRedraw();const s=document.querySelector('#modal [data-sort]');if(s)s.focus({preventScroll:true});});
document.addEventListener('input',e=>{if(e.target.id==='findI'){findT=e.target.value;findApply();}});
document.addEventListener('compositionstart',e=>{if(e.target.id==='findI')findIme=true;});document.addEventListener('compositionend',()=>{findIme=false;});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(!b||!S)return;const k=b.dataset.pin;S.pin=S.pin||[];const on=S.pin.includes(k);S.pin=on?S.pin.filter(x=>x!==k):[...S.pin,k].slice(-24);SFX.ui();store();const y=$('modal').scrollTop;bagDraw();$('modal').scrollTop=y;const n=document.querySelector(`#modal [data-pin="${k}"]`);if(n)n.focus({preventScroll:true});});
function bagDraw(){if(!$('bagL'))return;const L=[...new Set([...Object.keys(ITEMS),...Object.keys(C.ITEMS)])].filter(id=>S.inv[id]>0);
 findKeep(()=>{$('bagL').innerHTML=sortBar('bag')+sortList(L,'bag',id=>{const c=C.ITEMS[id]||{},t=(ITEMS[id]||c).d,on=(S.pin||[]).includes(id);return `<div class="item">${icon(id)}<div><b>${nameOf(id)}</b><span class="n">× ${S.inv[id]}</span>${c.f?`<span class="muted">　${C.fh(c.f)}</span>`:''}<br>${t}</div><button class="pin" data-pin="${id}" aria-pressed="${on}" aria-label="${on?'取消釘選':'釘選'}${nameOf(id)}" title="${on?'取消釘選':'釘選，永遠排在最前面'}">${on?'★':'☆'}</button></div>`;},'items');});}
