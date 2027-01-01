/* ================= 世界：島、地形、資源（純資料，不碰畫面） ================= */
const SEA=0,SAND=1,GRASS=2,FOREST=3,ROCK=4,LAKE=5,MUD=6,SALT=7,ACID=8,CLIFF=9;
const W=560,H=400,SEED=20261231;
const SPEED={walk:5.5,raft:4,sail:7,ship:10,balloon:6,airship:12,engine:14};   /* 木筏 4 格／秒：群內約 60 格＝15 秒，群與群約 120 格＝30 秒 */
/* 出生島分成 3、2、1 三群，像同一艘船的碎片漂散開來。每座都有做木筏需要的東西（COMMON），另外各有特產 */
const COMMON=[['tree',34,[FOREST]],['vine',9,[FOREST,GRASS]],['stone',14,[SAND,GRASS,ROCK]],['plank',12,[SAND]],['clay',9,[MUD]]];
const ISLANDS=[
 {name:'貝灣島',cx:150,cy:250,r:17,sx:1.2,sy:.9,rot:.5,lake:[-4,1,2.4],nodes:[['shell',12,[SAND]],['coconut',7,[SAND]],['cabbage',3,[GRASS]]]},
 {name:'白石島',cx:236,cy:222,r:16,sx:.95,sy:1.12,rot:-.3,rock:.74,lake:[4,4,2.2],nodes:[['limestone',5,[ROCK,GRASS]],['quartz',5,[ROCK,GRASS]],['coconut',4,[SAND]]]},
 {name:'穀風島',cx:207,cy:308,r:17,sx:1.1,sy:1,rot:1.1,rock:1.2,lake:[2,-4,2.5],nodes:[['wildgrain',12,[GRASS]],['cabbage',5,[GRASS]],['shell',5,[SAND]]]},
 {name:'鳥岩島',cx:367,cy:292,r:16,sx:1.15,sy:.88,rot:-.7,rock:.7,lake:[-4,-2,2.2],nodes:[['guano',7,[SAND,ROCK]],['quartz',3,[ROCK,GRASS]],['coconut',4,[SAND]]]},
 {name:'紫葉島',cx:422,cy:222,r:17,sx:.92,sy:1.15,rot:.2,rock:.9,lake:[3,-3,2.5],nodes:[['cabbage',13,[GRASS]],['wildgrain',4,[GRASS]],['limestone',2,[ROCK,GRASS]]]},
 {name:'椰沙島',cx:292,cy:112,r:16,sx:1.25,sy:.85,rot:.1,rock:1.2,sand:.4,lake:[0,3,2.3],nodes:[['coconut',14,[SAND]],['sandpile',10,[SAND]],['shell',6,[SAND]]]},
 /* 大島：big 的地形比較高，沒有出生點的配備。之後的島一律往後加，編號不會動 */
 {name:'綠岩島',big:1,cx:110,cy:110,r:37,sx:1.08,sy:.95,rot:.4,rock:.62,lake:[9,8,4.1],nodes:[['malachite',14,[ROCK]],['cassiterite',13,[ROCK]],['limestone',13,[ROCK]],['quartz',10,[ROCK]],['tree',120,[FOREST]],['coconut',14,[SAND]],['vine',20,[FOREST,GRASS]],['cabbage',7,[GRASS]],['wildgrain',8,[GRASS]],['stone',20,[SAND,ROCK]],['plank',6,[SAND]],['clay',8,[MUD]],['sandpile',8,[SAND]],['grape',8,[FOREST,GRASS]]]},
 /* deep：四周全是暗礁，船進不去（只有平頂山）；其他地方能不能去，看島在哪一片海。crater：火山口 */
 {name:'火山島',big:1,dark:1,soda:1,cx:492,cy:102,r:39,sx:1.02,sy:.98,rot:.2,rock:.58,lake:[-15,-8,4.2],crater:4.2,nodes:[['hematite',16,[ROCK]],['magnetite',10,[ROCK]],['vitriol',11,[ROCK]],['quartz',10,[ROCK]],['limestone',6,[ROCK]],['natron',13,[SALT]],['tree',105,[FOREST]],['coconut',10,[SAND]],['vine',18,[FOREST,GRASS]],['stone',18,[SAND,ROCK]],['sandpile',12,[SAND]],['clay',5,[GRASS]],['wildgrain',6,[GRASS]]]},
 {name:'雷鳴島',big:1,storm:1,river:1,cx:505,cy:330,r:30,sx:.98,sy:1.03,rot:-.3,rock:.6,lake:[12,7,3.7],nodes:[['coal',12,[ROCK]],['smithsonite',11,[ROCK]],['limestone',8,[ROCK]],['quartz',6,[ROCK]],['hematite',8,[ROCK]],['tree',80,[FOREST]],['vine',12,[FOREST,GRASS]],['stone',12,[SAND,ROCK]],['sandpile',8,[SAND]],['coconut',6,[SAND]],['cabbage',6,[GRASS]],['clay',4,[MUD]]]},
 /* tepui：平頂山，四周是攀不上去的岩壁，外圍全是暗礁，只能從天上來 */
 {name:'雲頂島',big:1,tepui:.3,deep:38,rank:9,cx:46,cy:352,r:22,rot:.4,rock:.56,lake:[1,2.5,2.2],nodes:[['galena',9,[ROCK]],['quartz',4,[ROCK]],['tree',34,[FOREST]],['vine',10,[FOREST,GRASS]],['cabbage',4,[GRASS]],['clay',4,[MUD]],['stone',5,[GRASS,ROCK]]]},
 {name:'樟樹島',big:1,low:1,cx:40,cy:225,r:11,rock:2,lake:[0,0,0],nodes:[['camphor',14,[FOREST,GRASS]],['tree',12,[FOREST]],['vine',5,[FOREST,GRASS]],['stone',4,[SAND]],['clay',3,[MUD,GRASS]]]},
 {name:'香茅島',big:1,low:1,cx:118,cy:352,r:10.5,rock:2,lake:[0,0,0],nodes:[['lemongrass',16,[GRASS,FOREST]],['tree',8,[FOREST]],['coconut',4,[SAND]],['stone',4,[SAND]],['vine',5,[FOREST,GRASS]],['clay',3,[MUD,GRASS]]]},
 {name:'香草島',big:1,low:1,cx:532,cy:225,r:11,rock:2,lake:[0,0,0],nodes:[['vanilla',12,[FOREST,GRASS]],['tree',12,[FOREST]],['coconut',5,[SAND]],['vine',4,[FOREST,GRASS]],['clay',3,[MUD,GRASS]],['stone',4,[SAND]]]},
 /* 支線三島 */
 {name:'沼澤島',big:1,low:1,wet:1,cx:212,cy:42,r:24,sx:1.15,sy:.9,rot:.3,rock:2,lake:[-3,2,5],nodes:[['peat',12,[MUD]],['bubble',7,[MUD]],['tree',30,[FOREST]],['cabbage',8,[GRASS]],['vine',10,[FOREST,GRASS]],['clay',5,[MUD]],['stone',8,[SAND]],['guano',4,[SAND]]]},
 {name:'黑油島',big:1,low:1,dark:1,cx:395,cy:42,r:24,sx:1,sy:1.05,rot:-.4,rock:.66,lake:[5,3,2.4],nodes:[['seep',9,[MUD,GRASS]],['limestone',5,[ROCK]],['sandpile',8,[SAND]],['tree',22,[FOREST]],['coconut',6,[SAND]],['stone',8,[SAND,ROCK]],['vine',6,[FOREST,GRASS]],['clay',4,[MUD]]]},
 {name:'紅土島',big:1,low:1,red:1,cx:300,cy:368,r:24,sx:1.15,sy:.85,rot:.1,rock:.62,lake:[-5,-2,2.6],nodes:[['bauxite',14,[ROCK,GRASS]],['cryolite',7,[ROCK]],['tree',34,[FOREST]],['coconut',6,[SAND]],['sandpile',6,[SAND]],['vine',8,[FOREST,GRASS]],['clay',5,[MUD]],['stone',8,[SAND]]]}
];
/* ---------------- 三片海：內海（木筏）、外海（帆船）、深海（遠洋帆船） ----------------
   界線是一條彎彎曲曲的線，把整個北邊和東北劃成外海、東南劃成深海。越過界線，水色漸漸變深、浪漸漸變高 */
const SEA2=[[158,-60],[163,30],[172,66],[212,82],[260,85],[292,82],[335,84],[388,96],[412,140],[440,172],[456,205],[456,255],[440,285],[405,318],[367,330],[300,333],[256,340],[238,366],[246,460],[640,460],[640,-60]],
 SEA3=[[456,262],[440,285],[405,318],[367,330],[300,333],[256,340],[238,366],[246,460],[640,460],[640,274],[540,272],[500,278]];
/* 到界線的距離：裡面是正的 */
const seaSd=(G0,x0,y0)=>{const x=x0+4*Math.sin(y0/13)+2.5*Math.sin(y0/5.7+x0/19),y=y0+4*Math.sin(x0/15+1)+2.5*Math.sin(x0/6.3-y0/17);let d=1e9,c=false;for(let i=0,j=G0.length-1;i<G0.length;j=i++){const [ax,ay]=G0[j],[bx,by]=G0[i],ux=bx-ax,uy=by-ay,k=Math.max(0,Math.min(1,((x-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy)));d=Math.min(d,Math.hypot(x-ax-ux*k,y-ay-uy*k));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c;}return c?d:-d;};
const seaRank0=(x,y)=>ISLANDS.some(I=>I.deep&&Math.hypot(x-I.cx,y-I.cy)<I.deep)?9:seaSd(SEA3,x,y)>0?3:seaSd(SEA2,x,y)>0?2:1;
/* 0 內海，.5 外海，1 深海，中間慢慢過渡 */
const seaDepth0=(x,y)=>{const f=d=>{const k=Math.max(0,Math.min(1,(d+20)/34));return k*k*(3-2*k);};let q=.5*f(seaSd(SEA2,x,y))+.5*f(seaSd(SEA3,x,y));for(const I of ISLANDS)if(I.deep)q=Math.max(q,Math.min(1,Math.max(0,(I.deep+4-Math.hypot(x-I.cx,y-I.cy))/9)));return q;};
/* 開場先算好一張表，航行時直接查 */
const SEAR=new Uint8Array(W*H),SEAD=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){SEAR[y*W+x]=seaRank0(x+.5,y+.5);SEAD[y*W+x]=seaDepth0(x+.5,y+.5);}
const seaAt=(A,x,y)=>A[Math.max(0,Math.min(H-1,y|0))*W+Math.max(0,Math.min(W-1,x|0))],seaRank=(x,y)=>seaAt(SEAR,x,y),seaDepth=(x,y)=>seaAt(SEAD,x,y);
const SPAWN=6;   /* 前 6 座是出生島 */
/* 之後各階段才會放進來的島，位置先保留 */
/* pick：手就能撿；need：沒有工具時的提示；regrow：幾秒後長回來 */
const HARD3='刀刃在石頭上刮出一道白痕，石頭一點事也沒有。要更硬的工具。',HARD2='這裡的石頭硬得多，石鎚敲下去只會彈回來。',HARD0='空手敲不開這塊岩石。',HARD1='石斧砍下去，只在岩石上留了一道白痕。要更重的東西。';
const NODES={
 stone:{item:'stone',label:'石頭',pick:1,regrow:180,block:0},
 plank:{item:'plank',label:'碎木條',pick:1,regrow:240,block:0},
 shell:{item:'shell',n:2,label:'貝殼',pick:1,regrow:240},
 sandpile:{item:'sand',n:3,label:'沙堆',pick:1,regrow:300},
 clay:{item:'clay',n:8,label:'黏土',pick:1,regrow:420},
 cabbage:{item:'cabbage',label:'紫色高麗菜',pick:1,regrow:180},
 coconut:{item:'coconut',label:'椰子樹',pick:1,regrow:180,block:.3},
 wildgrain:{item:'grain',n:2,label:'野生穀物',pick:1,regrow:200},
 guano:{item:'guano',n:3,label:'鳥糞石',pick:1,regrow:600},
 vine:{item:'fiber',n:2,label:'藤蔓',tool:'flake',regrow:200,need:'藤蔓很韌，拉不斷。要是有鋒利的東西就好了……海邊的石頭敲開來，邊緣好像很利。'},
 tree:{item:'wood',n:4,hp:3,label:'樹',tool:'axe',regrow:320,block:.36,need:'空手弄不倒這棵樹。得先做一把斧頭，把石頭敲出銳利的邊緣，綁在木柄上。'},
 quartz:{item:'quartz',n:4,hp:3,vein:'白色透明',label:'岩石（露出一點透明的白色）',tool:'hammer',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD1},
 limestone:{item:'caco3',n:4,hp:3,vein:'灰白色',kn:'石灰石',label:'岩石（露出一點灰白色）',tool:'hammer',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD1},
 natron:{item:'natron',n:3,label:'湖邊的白色結晶',pick:1,regrow:360},
 hematite:{item:'hematite',n:4,hp:3,vein:'紅褐色',label:'岩石（露出一點紅褐色）',tool:'bronze',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD2},
 magnetite:{item:'magnetite',n:4,hp:3,vein:'黑色',label:'岩石（露出一點黑色）',tool:'bronze',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD2},
 galena:{item:'galena',n:2,hp:3,vein:'鉛灰色、亮得像鏡子',label:'岩石（露出一點鉛灰色的亮面）',tool:'iron',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD3},
 peat:{item:'peat',n:3,label:'黑褐色的軟泥塊',pick:1,regrow:300},
 bubble:{item:'methane',n:2,stay:.8,label:'一直冒泡的泥水',tool:'pot',regrow:120,need:'氣泡一浮上來就散了。要有個罐子倒過來接。'},
 seep:{item:'crude',n:3,stay:.45,label:'又黑又稠的水窪',tool:'pot',regrow:300,need:'黏得滿手都是，還有一股刺鼻的味道。要有罐子才裝得起來。'},
 bauxite:{item:'bauxite',n:4,hp:3,vein:'磚紅色、像豆子一樣一粒一粒',label:'紅色的岩石',tool:'iron',regrow:500,block:.5,rock:1,need:HARD0,hard:HARD3},
 cryolite:{item:'cryolite',n:2,hp:3,vein:'白得像冰',label:'岩石（露出一點像冰的白色）',tool:'iron',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD3},
 grape:{item:'grape',n:2,label:'野葡萄',pick:1,regrow:240},
 camphor:{item:'camphorwood',n:2,hp:3,label:'樟樹',tool:'axe',regrow:360,block:.4,need:'空手弄不倒這棵樹。葉子揉一揉，有股清涼的味道。'},
 lemongrass:{item:'citronella',n:2,label:'香茅草',pick:1,regrow:200},
 vanilla:{item:'vanilla',label:'香草蘭',pick:1,regrow:300},
 coal:{item:'coal',n:5,hp:3,vein:'烏黑發亮',label:'岩石（露出一點烏黑發亮）',tool:'bronze',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD2},
 smithsonite:{item:'smithsonite',n:4,hp:3,vein:'淺藍色',label:'岩石（露出一點淺藍色）',tool:'iron',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD3},
 vitriol:{item:'vitriol',n:4,hp:3,vein:'藍綠色',label:'岩石（露出一點藍綠色）',tool:'bronze',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD2},
 malachite:{item:'malachite',n:4,hp:3,vein:'翠綠色',label:'岩石（露出一點翠綠色）',tool:'hammer',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD1},
 cassiterite:{item:'cassiterite',n:4,hp:3,vein:'深褐色',label:'岩石（露出一點深褐色）',tool:'hammer',regrow:600,block:.5,rock:1,need:HARD0,hard:HARD1}
};
const ITEMS={
 stone:{n:'石頭',ic:'🪨',d:'海浪磨過的石頭，沉甸甸的。兩塊互相敲敲看會怎樣？'},
 flake:{n:'石片',ic:'🔪',d:'從石頭上敲下來的薄片。邊緣很利，可以割東西。'},
 fiber:{n:'藤蔓纖維',ic:'🌿',d:'很韌，可以搓成繩索，把東西綁牢。'},
 wood:{n:'木頭',ic:'🪵',d:'主要成分是纖維素，由碳、氫、氧組成。可以當燃料。'},
 ceramic:{n:'陶器',ic:'🏺',d:'燒硬的黏土。可以當鍋子、罐子。'},
 seawater:{n:'海水',ic:'🌊',d:'溶有食鹽等多種鹽類的混合物，不能直接喝。'},
 salt:{n:'食鹽',ic:'🧂',d:'氯化鈉，白色晶體。可以醃漬保存食物。'},
 plank:{n:'碎木條',ic:'🪚',d:'船解體後漂上岸的木條，有長有短。'},
 sand:{n:'沙',ic:'⏳',d:'細細的白沙，裡面有許多透明的小顆粒。'},
 clay:{n:'黏土',ic:'🟤',d:'水塘邊挖來的，濕的時候可以捏出形狀。'},
 cabbage:{n:'紫色高麗菜',ic:'🥬',d:'葉子紫得很深，汁液會把手染上顏色。'},
 coconut:{n:'椰子',ic:'🥥',d:'搖一搖，裡面有水聲。'},
 grain:{n:'穀粒',ic:'🌾',d:'野生的穀物，顆粒很小。'},
 guano:{n:'鳥糞石',ic:'⬜',d:'海鳥的糞便長年堆積變硬的塊狀物。'}
};
const world=(()=>{
 const seed=SEED;
 const hash=(x,y,k)=>{let h=Math.imul(x*374761393+y*668265263+k*1442695041+seed,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296;};
 const sm=t=>t*t*(3-2*t);
 const noise=(x,y,k)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi);const A=hash(xi,yi,k),B=hash(xi+1,yi,k),C=hash(xi,yi+1,k),D=hash(xi+1,yi+1,k);return A+(B-A)*fx+(C-A)*fy+(A-B-C+D)*fx*fy;};
 /* 高低指數：島中心約 1，海岸 .16，外海是負的 */
 const eOf=(I,x,y)=>{const dx=x-I.cx,dy=y-I.cy,c=Math.cos(I.rot||0),s=Math.sin(I.rot||0),u=(dx*c+dy*s)/(I.sx||1),v=(-dx*s+dy*c)/(I.sy||1);return 1-Math.hypot(u,v)/I.r+(noise(x/6.5,y/6.5,1)-.5)*.34+(noise(x/3,y/3,3)-.5)*.1;};
 const hOf=e=>e<.16?Math.max(-1.6,(e-.16)*4.5):(e-.16)*(e<.36?1.9:0)+(e>=.36?.38+(e-.36)*4.2+Math.max(0,e-.62)*3.4:0);
 const tiles=new Uint8Array(W*H),owner=new Int8Array(W*H).fill(-1),hc=new Float32Array((W+1)*(H+1)).fill(-1.6),ec=new Float32Array((W+1)*(H+1)).fill(-1);
 ISLANDS.forEach((I,ii)=>{const R=Math.ceil(I.r*1.75);I.box=[Math.max(1,Math.floor(I.cx-R)),Math.max(1,Math.floor(I.cy-R)),Math.min(W-1,Math.ceil(I.cx+R)),Math.min(H-1,Math.ceil(I.cy+R))];const [x0,y0,x1,y1]=I.box;
  const lx=I.cx+I.lake[0],ly=I.cy+I.lake[1],lr=I.lake[2],lh=Math.max(.45,hOf(eOf(I,lx,ly))*.55);I.lakeH=I.tepui?lh*.35+12.5:lh;
  /* 小河：從水塘往外海蜿蜒流下去。path 是河中心的點 [x,y,水面高] */
  const rv=[];if(I.river){const L=Math.hypot(I.lake[0],I.lake[1]),ux=I.lake[0]/L,uy=I.lake[1]/L,pt=q=>{const o=Math.sin((q-lr)*.55)*.9;return[lx+ux*q-uy*o,ly+uy*q+ux*o];};let end=lr;while(end<60&&eOf(I,...pt(end))>.04)end+=.25;for(let q=lr-.8;q<=end+.6;q+=.25){const [x,y]=pt(q),k=Math.min(1,Math.max(0,(q-lr)/(end-lr)));rv.push([x,y,(lh-.03)*(1-k)+.02*k]);}}I.path=rv;I.pathN=rv.findIndex(p=>eOf(I,p[0],p[1])<.15);if(I.pathN<0)I.pathN=rv.length;const rd=(x,y)=>{let b=null,m=9;for(const p of rv){const u=Math.hypot(x-p[0],y-p[1]);if(u<m){m=u;b=p;}}return[m,b];};
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const e=eOf(I,x+.5,y+.5);let t;if(e<.16)continue;if(e<(I.sand||.33))t=SAND;else if(e>(I.rock||.8))t=ROCK;else t=noise(x/5,y/5,2)*.7+noise(x/2.6,y/2.6,4)*.3>.5?FOREST:GRASS;
   const dl=Math.hypot(x+.5-lx,y+.5-ly);if(dl<lr)t=LAKE;else if(dl<lr+1.9)t=I.soda?SALT:MUD;if(I.crater&&Math.hypot(x+.5-I.cx,y+.5-I.cy)<I.crater)t=ACID;if(rv.length&&rd(x+.5,y+.5)[0]<1)t=LAKE;if(I.tepui&&e<I.tepui)t=CLIFF;tiles[y*W+x]=t;owner[y*W+x]=ii;}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const e=eOf(I,x,y),i=y*(W+1)+x;ec[i]=e;let h=hOf(e)*(I.big&&e>.36?1+Math.min(1,(e-.36)*3)*.7:1);const dl=Math.hypot(x-lx,y-ly);if(e>.16){if(dl<lr+.7)h=lh-.12;else if(dl<lr+3){h=h+(lh-h)*(1-(dl-lr-.7)/2.3)*.85;if(dl<lr+2.3)h=Math.max(h,lh+.1);}}if(I.tepui)h=e<I.tepui-.02?h+Math.max(0,(e-.14))*22:h*.35+12.5;if(rv.length&&dl>lr+.4){const [m,b]=rd(x,y);if(m<1.25)h=Math.min(h,b[2]-.3);else if(m<2.4&&e>.17)h=Math.max(b[2]+.14,b[2]+.14+(h-b[2]-.14)*(m-1.25)/1.4);}if(I.crater){const d=Math.hypot(x-I.cx,y-I.cy),R=17,q=I.crater+.6;if(d<R)h+=d>=q?5.2*Math.pow((R-d)/(R-q),1.5):5.2-2.6*(1-(d/q)*(d/q));if(d<I.crater+.5)h=I.cH=I.cH===undefined?h:Math.min(I.cH,h);}hc[i]=h;}
  if(I.crater)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(Math.hypot(x-I.cx,y-I.cy)<I.crater+.5)hc[y*(W+1)+x]=I.cH;
  /* 四周都是陸地的角落不低於海面，沙灘中間才不會露出一塊海水 */
  for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++){const k=y*W+x,i=y*(W+1)+x;if(hc[i]<.14&&[k,k-1,k-W,k-W-1].every(q=>tiles[q]!==SEA&&tiles[q]!==LAKE&&tiles[q]!==CLIFF))hc[i]=.14;}});
 /* 資源：每座島各用自己的亂數，編號＝島×1000＋順序。之後加新的島，舊編號都不會動 */
 const nodes=[],used=new Set();
 ISLANDS.forEach((I,ii)=>{let a=(seed+ii*7919)>>>0,k=0;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const [x0,y0,x1,y1]=I.box;
  /* 醒來的地方：島南邊的沙灘 */
  let sx=I.cx,sy=I.cy;for(let y=y1-1;y>I.cy;y--)if(tiles[y*W+I.cx]===SAND&&owner[y*W+I.cx]===ii){sx=I.cx;sy=y-1;break;}I.start={x:sx+.5,y:sy+.5};
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)used.add((sx+dx)+','+(sy+dy));
  [...I.nodes,...(I.big?[]:COMMON)].forEach(([type,n,ok])=>{const c=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(owner[y*W+x]===ii&&ok.includes(tiles[y*W+x])&&!used.has(x+','+y))c.push([x,y]);
   for(let i=c.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[c[i],c[j]]=[c[j],c[i]];}
   c.slice(0,n).forEach(p=>{used.add(p[0]+','+p[1]);nodes.push({id:ii*1000+k++,type,x:p[0]+.5+(rnd()-.5)*.3,y:p[1]+.5+(rnd()-.5)*.3,isl:ii,ready:0,rot:rnd()*6.28,sc:.85+rnd()*.3});});});
  I.count=k;});
 return{tiles,owner,hc,ec,nodes,noise};
})();
const {tiles,owner,hc,ec,nodes}=world;
const tileAt=(x,y)=>(x<0||y<0||x>=W||y>=H)?SEA:tiles[Math.floor(y)*W+Math.floor(x)];
const islandAt=(x,y)=>(x<0||y<0||x>=W||y>=H)?-1:owner[Math.floor(y)*W+Math.floor(x)];
function hAt(x,y){const x0=Math.max(0,Math.min(W-1,Math.floor(x))),y0=Math.max(0,Math.min(H-1,Math.floor(y))),fx=Math.min(1,Math.max(0,x-x0)),fy=Math.min(1,Math.max(0,y-y0)),i=y0*(W+1)+x0;
 return hc[i]*(1-fx)*(1-fy)+hc[i+1]*fx*(1-fy)+hc[i+W+1]*(1-fx)*fy+hc[i+W+2]*fx*fy;}
const vhash=(x,y)=>(((x*73856093)^(y*19349663))>>>0)%1000/1000;
