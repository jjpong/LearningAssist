/* ================= 加熱時的即時觀察：看得到、聞得到的變化，當下就說 =================
   只描述現象，不說該怎麼做。要冷卻、敲開、泡水才知道的結果，還是得拿出來才看得到。 */
const SEEN_AT={   /* 材料：[溫度, 看到的事, 條件] */
 clay:[[120,'泥巴冒出水氣，慢慢變乾，顏色變淡了。']],caco3:[[300,'石頭表面被燻黑了。'],[780,'石頭越來越白，邊緣開始掉粉。']],shell:[[300,'貝殼被燻黑了。'],[780,'貝殼越來越白，邊緣開始掉粉。']],chalk:[[780,'白粉好像變得更鬆了。']],
 malachite:[[190,'綠色越來越深，邊緣開始發黑。']],smithsonite:[[240,'表面失去光澤，變得粉粉的。']],natron:[[110,'結晶冒出水氣，塌成一堆白粉。']],vitriol:[[120,'藍綠色褪掉了，變成灰白的粉。'],[440,'冒出刺鼻的白煙，粉末開始發紅。']],
 sand:[[900,'沙子燒得發亮，還是一粒一粒的。','alone']],quartz:[[900,'石英燒得發亮，還是硬邦邦的。','alone']],oil:[[160,'油冒出一絲一絲的煙。']],juice:[[102,'汁液越煮越濃，好像變黏稠了。'],[160,'顏色變成琥珀色，聞起來香香的。']],grapejuice:[[102,'汁液越煮越濃，好像變黏稠了。']],milk:[[80,'牛奶表面結了一層皮。']],
 cabbage:[[120,'葉子軟掉，顏色變暗了。']],fiber:[[160,'纖維變黃，開始冒煙。']],coconut:[[100,'果肉滲出一層油。']],coal:[[380,'煤冒出黃黃的濃煙，味道很嗆。']],plank:[[180,'碎木條變黑，冒出煙來。']],wood:[[240,'窯口冒出濃濃的白煙。','closed']],
 sulfur:[[116,'硫磺熔成黃色的液體。'],[175,'液體變成暗紅色，而且越來越黏稠。']],tin:[[232,'錫熔成亮亮的一灘。']],zinc:[[420,'鋅熔成亮亮的一灘。']],copper:[[1085,'銅熔成一灘橘紅色的液體。']],bronze:[[960,'青銅熔化了。']],aluminum:[[660,'鋁熔成銀白色的一灘。']],
 glass:[[700,'玻璃軟掉了，可以拉成細絲。']],iron:[[900,'鐵燒成亮橘色，變軟了。']],steel:[[900,'鋼燒成亮橘色，變軟了。']],sponge:[[900,'那團海綿一樣的東西燒成亮橘色。']],pigiron:[[1200,'生鐵熔成一灘鐵水。']],salt:[[801,'鹽熔成透明的液體。']],
 seawater:[[104,'鍋邊結出一圈白白的東西。']],brine:[[104,'鍋邊結出一圈白白的東西。']],cuso4:[[100,'藍色越來越深。']],acidlake:[[100,'冒出刺鼻的白霧，嗆得睜不開眼。']],vinegar:[[80,'一股酸味直衝鼻子。']],h2so4:[[110,'液體越煮越少，變得有點稠。']],
 bauxite:[[260,'冒出一點水氣，紅色變得更深。']],peat:[[70,'泥炭一直冒白色的水氣。']],aloh3:[[280,'白粉冒出水氣。']],crude:[[110,'先滴出來的油又清又淡。','still'],[250,'滴下來的油變黃、變稠了。','still']],grain:[[180,'飄出烤穀物的香味。']],dough:[[120,'麵糰表面變乾，鼓起小泡。']],risen:[[110,'麵糰膨起來了。']],
 camphorwood:[[70,'飄出一股清涼的味道。']],citronella:[[70,'飄出檸檬一樣的香味。']],tartar:[[400,'粗粗的粉末燒焦了，有焦糖的味道。']]};
const SEEN_MIX=[   /* 幾樣東西一起：[任選一組…], 溫度, 看到的事 */
 [[['sand','quartz'],['natron']],800,'沙粒的邊緣軟化了，一粒一粒黏在一起，變得很黏稠。'],[[['sand','quartz'],['natron'],['caco3','shell','chalk']],900,'黏稠的東西裡冒出好多小泡泡。'],
 [[['oil'],['lye','koh','naoh','sodawater']],70,'油和水不再分開，攪起來越來越黏稠。'],[[['oil'],['natron','ash'],['water']],70,'油和水不再分開，攪起來越來越黏稠。'],[[['cabbage'],['water']],80,'水慢慢變成紫色。'],
 [[['cuo'],['charcoal','coke','coal']],650,'黑色的粉裡冒出一點一點的紅色。'],[[['cassiterite'],['charcoal','coke','coal']],900,'石頭縫裡滲出銀亮的小珠子。'],[[['hematite','magnetite'],['charcoal','coke','coal']],850,'礦石縫裡竄出藍色的小火苗。'],
 [[['tartar'],['natron','sodawater']],55,'冒出一串小氣泡，粉末慢慢不見了。'],[[['bauxite'],['naoh']],80,'鍋裡變成一片混濁的紅色。'],[[['copper'],['h2so4']],150,'溶液開始變藍，有一股刺鼻的味道。']];
const LIVE_OBS=['obs_casoap','obs_s_open','obs_camphor_sub','obs_burn_air','obs_zn_air','obs_zn_open','obs_bread_out'];
function see(txt,id){if(!FS)return false;if(LABART&&FS.f.type==='still')txt=txt.replace(/鍋/g,'瓶');FS.saw=FS.saw||new Set();if(FS.saw.has(id||txt))return false;FS.saw.add(id||txt);(FS.log=FS.log||[]).push([Math.round(FS.f.T/10)*10,txt]);SFX.bubble();drawSeen();return true;}
/* 反應說明裡「冷卻以後、敲開以後」的部分，拿出來才會知道，這裡先不說 */
const nowOnly=t=>t.replace(/(，|。)(冷卻後|冷了以後|敲起來|敲一下|拿來洗手).*$/,'。');
function drawSeen(){const e=$('seen');if(!e||!FS)return;const L=FS.log||[];e.innerHTML=L.map((l,i)=>`<div class="${i===L.length-1?'new':''}"><i>${LABART&&FS.f.type==='still'?'爐火 ':''}${l[0]} °C</i>${l[1]}</div>`).join('')||'<div class="none">火上有變化時，會寫在這裡。</div>';e.scrollTop=9999;}
function observe(d){FS.saw=FS.saw||new Set();const f=FS.f,q=FS.dw=FS.dw||{},T=f.T,st=C.STN[f.type],still=f.type==='still',ids=Object.keys(f.charge).filter(k=>f.charge[k]>=1);if(!d||!ids.length||!f.lit&&T<60)return;
 const hold=(k,on,s)=>{q[k]=on?(q[k]||0)+d:0;return q[k]>=s;},has=k=>f.charge[k]>=1,liq=ids.filter(k=>C.LIQ.has(k));
 if(liq.length){if(hold('b1',T>=60,.8))see('鍋底冒出小小的氣泡。','b1');if(hold('b2',T>=98,.8))see('滾了，一直冒出白色的水氣。','b2');if(still&&f.cond===false&&hold('b3',T>=100,2))see('瓶口的白煙全散到空氣裡，什麼也沒接到。','b3');}
 for(const id of ids)if(!f.made[id])for(const [t,txt,c] of SEEN_AT[id]||[])if((!c||c==='alone'&&ids.length===1||c==='closed'&&st.closed||c==='still'&&still)&&hold(id+t,T>=t,.8))see(txt,id+t);
 SEEN_MIX.forEach(([g,t,txt],i)=>{if(hold('m'+i,T>=t&&g.every(a=>a.some(has)),1))see(txt,'m'+i);});
 const el=C.eligible(f),busy=new Set();for(const r of el)for(const a of r.inputs)if(a.every(has))a.forEach(i=>busy.add(i));
 if(ids.some(k=>!C.LIQ.has(k)&&!C.ORG.has(k)&&!['iron','steel','sponge','plank'].includes(k))){if(hold('g1',T>=620,1))see('裡面的東西燒得暗紅。','g1');if(hold('g2',T>=1000,1))see('亮得像橘色的燈，不能盯著看。','g2');}
 /* 會消失的，當下就消失 */
 if(!still)for(const id of ids){if(busy.has(id)||f.made[id])continue;const n=nameOf(id);
  if(C.LIQ.has(id)&&hold('dry'+id,T>=112,7)){f.charge[id]=0;q['dry'+id]=0;(FS.why=FS.why||[]).push(n+'煮乾了');FS.saw.delete('d'+id);see(n+'煮乾了。','d'+id);FS.key='';}
  else if(C.ORG.has(id)&&id!=='wood'&&hold('bn'+id,T>=300,4)&&!C.REACTIONS.some(r=>LIVE_OBS.includes(r.id)&&liveOK(r))){f.charge[id]=0;q['bn'+id]=0;(FS.why=FS.why||[]).push(n+'燒焦了');FS.saw.delete('d'+id);see(n+'燒焦了，只剩一團黑的。','d'+id);FS.key='';}}
 for(const r of C.REACTIONS)if(LIVE_OBS.includes(r.id)&&hold(r.id,liveOK(r)&&T>=(r.failNeeds?C.RMAP[r.failOf].T:r.T),4)){q[r.id]=0;const isNew=!S.found[r.id];S.found[r.id]=true;spared(f,()=>{for(const i of r.lose||[])f.charge[i]=0;});FS.saw.delete(r.id);see(nowOnly(r.phen),r.id);(FS.now=FS.now||new Set()).add(r);FS.res=FS.res.filter(x=>x!==r);FS.res.push(r);if(isNew){SFX.discover();toast('📓 筆記多了一頁：'+r.name);}FS.key='';}
 /* 火力到頂了，溫度卻還不夠 */
 if(!el.some(r=>T>=r.T)&&hold('top',f.lit&&Math.abs((f.Teq||0)-T)<14&&T>120,6)){q.top=-25;see((T>=st.cap-60?'已經是這座爐子的極限了，停在 ':'溫度停在 ')+Math.round(T/10)*10+' °C 左右'+(T>=st.cap-60?'。':'，上不去了。'),'top'+Math.round(T/60));}}
/* 這個「失敗的觀察」現在會不會發生（和第二版熄火後的判斷同一套條件） */
function liveOK(r){const f=FS.f,d=C.STN[f.type],at=d.at||'heat';if(r.at!==at&&!(at==='still'&&r.pot))return false;if(r.pot&&!d.pot&&at!=='still')return false;if(r.air&&d.closed)return false;if(!r.inputs.some(a=>a.every(i=>f.charge[i]>=1)))return false;if(r.outdoor&&f.indoor)return false;if(r.alone&&Object.keys(f.charge).filter(k=>f.charge[k]>0).length>1)return false;if(r.not&&r.not.some(i=>f.charge[i]>=1))return false;if(r.fresh&&r.inputs.some(a=>a.some(i=>f.made[i])))return false;if(r.failOf){const R=C.RMAP[r.failOf];if(R.closed&&!d.closed)return false;if(r.failNeeds&&S.abil[R.needs])return false;}return true;}
