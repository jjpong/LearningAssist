/* ================= 第三版新增的化學：沼澤、黑油、紅土三座支線島。第二版搬來的內容在 chem.js，不動 ================= */
(()=>{
 Object.assign(C.ITEMS,{
  peat:{n:'濕泥炭',f:'',c:'#4b3622',d:'泡在沼澤裡、只腐爛了一半的植物。拿起來像海綿，一擠就出水。'},
  drypeat:{n:'乾泥炭',f:'',c:'#7a5a38',d:'乾燥的泥炭磚。燒得慢、煙多，沒有木頭熱，但很耐燒。'},
  methane:{n:'甲烷',f:'CH4',c:'#cfe3f7',d:'沼氣的主要成分，無色無味，點得著。'},
  crude:{n:'原油',f:'',c:'#1c1712',d:'又黑又稠的油，是幾百種碳氫化合物混在一起。'},
  naphtha:{n:'輕油',f:'C8H18（代表成分）',c:'#f2ecb8',d:'原油裡先跑出來的部分，揮發得很快，一點火星就燒起來。'},
  kerosene:{n:'煤油',f:'C12H26（代表成分）',c:'#e9d27a',d:'比輕油難揮發，放在燈裡燒得又穩又亮。'},
  fueloil:{n:'柴油',f:'C16H34（代表成分）',c:'#b98a35',d:'比煤油更難揮發，能量很高，適合推動引擎。'},
  asphalt:{n:'瀝青',f:'',c:'#17171a',d:'蒸餾到最後留在瓶底的東西，冷了又硬又黏，不透水。'},
  bauxite:{n:'鋁土礦',f:'Al(OH)3＋Fe2O3',c:'#b5532e',d:'紅褐色的土石。白色的氫氧化鋁裡混了很多氧化鐵，才會這麼紅。'},
  aluminate:{n:'鋁酸鈉溶液',f:'NaAlO2',c:'#e8f1f4',d:'鋁溶在強鹼裡的樣子，看起來和清水一樣。'},
  aloh3:{n:'氫氧化鋁',f:'Al(OH)3',c:'#f7f7f4',d:'白色的粉末，遇到酸會溶，遇到強鹼也會溶。'},
  alumina:{n:'氧化鋁',f:'Al2O3',c:'#ffffff',d:'白色的硬粉末，要兩千多度才會熔化。'},
  cryolite:{n:'冰晶石',f:'Na3AlF6',c:'#dff0f8',d:'放進水裡幾乎看不見的白色石頭，大約一千度就熔化。'},
  aluminum:{n:'鋁',f:'Al',c:'#d6dbe0',d:'銀白色的金屬，重量只有鐵的三分之一。'}});
 /* 石灰石、貝殼、實驗做出來的白色沉澱，成分都是碳酸鈣，反應一樣，但拿在手上是不同的東西 */
 Object.assign(C.ITEMS.caco3,{n:'石灰石',d:'灰白色的石頭，主要成分是碳酸鈣。大理石也是。'});C.ITEMS.shell={n:'貝殼',f:'CaCO3',c:'#efe3d0',d:'空的貝殼。主要成分和石灰石一樣，都是碳酸鈣。'};C.ITEMS.chalk={n:'碳酸鈣（白色粉末）',f:'CaCO3',c:'#fbfbf8',d:'從溶液裡沉澱出來的細粉，和石灰石是同一種物質。'};C.ITEMS.limeic={n:'',f:'',c:'#bdb9ab',d:''};
 for(const r of C.REACTIONS){for(const a of r.inputs.slice())if(a.includes('caco3'))for(const k of ['shell','chalk'])r.inputs.push(a.map(i=>i==='caco3'?k:i));if(r.not&&r.not.includes('caco3'))r.not.push('shell','chalk');if(r.out&&r.out.caco3){r.out.chalk=r.out.caco3;delete r.out.caco3;}}
 const ic0=C.ico;C.ico=id=>ic0(id==='shell'?'caco3':id==='caco3'?'limeic':id);
 for(const k of ['crude','naphtha','kerosene','fueloil','aluminate'])C.LIQ.add(k);C.GAS.add('methane');
 C.FUEL.drypeat={hv:.85,cap:900,life:55};C.FUELS.push('drypeat');const nf=C.newFire;C.newFire=(...a)=>{const f=nf(...a);f.fuel.drypeat=0;return f;};
 const add=[
  {id:'dry_peat',name:'把泥炭烤乾',kind:'phys',at:'heat',T:100,inputs:[['peat']],out:{drypeat:1},eqx:'濕泥炭 —(加熱)→ 乾泥炭 ＋ 水蒸氣',phen:'冒了好一陣子白色的水蒸氣，泥炭縮小、變硬，拿起來輕了很多。',use:'水要變成蒸氣得吸收很多熱。濕的燃料燒不旺，就是因為熱都拿去蒸發水了。',note:'愛爾蘭和蘇格蘭的人把泥炭切成磚、疊起來風乾，當燃料用了上千年。'},
  {id:'biogas',name:'把菜葉和糞便封起來發酵',kind:'chem',at:'table',inputs:[['cabbage','guano','water']],out:{methane:2,co2:1},eqx:'有機物 —(沒有氧氣，細菌分解)→ CH4 ＋ CO2',phen:'罐子封緊放著，裡面一直冒出小氣泡。',use:'沼澤底下沒有氧氣，細菌只好用另一種方法分解植物，產生的就是甲烷。養豬場的沼氣發酵槽，做的是同一件事。',note:'牛打嗝也會吐出甲烷。它讓地球變暖的能力比二氧化碳強得多。'},
  {id:'tech_gaslamp',name:'沼氣燈',kind:'tech',inputs:[],out:{},eq:'CH4 + 2O2 -> CO2 + 2H2O',phen:'玻璃罩裡亮起一朵安靜的藍色火焰。',use:'甲烷燃燒變成二氧化碳和水。煮飯用的天然氣，主要成分也是甲烷。',note:'甲烷本身沒有味道，家裡瓦斯的臭味是故意加進去的，漏氣時才聞得到。'},
  {id:'fraction',name:'原油分餾',kind:'phys',at:'still',T:360,inputs:[['crude']],out:{naphtha:1,kerosene:1,fueloil:1,asphalt:1},eqx:'原油 —(依沸點分開)→ 輕油、煤油、柴油 ＋ 瀝青（留在燒瓶）',phen:'溫度一路往上，先滴出來的油又清又淡，後面的越來越黃、越來越稠。燒瓶底剩下一層黑膠。',use:'原油是混合物，每種成分的沸點不同。碳鏈短的先變成蒸氣，碳鏈長的要更熱。分開接，就得到不同的油。',note:'這裡只有分開，沒有變成新的物質，所以是物理變化。煉油廠用幾十公尺高的分餾塔，一次就能分好。'},
  {id:'tech_engine',name:'柴油引擎',kind:'tech',inputs:[],out:{},eq:'2C16H34 + 49O2 -> 32CO2 + 34H2O',phen:'引擎咳了幾聲，接著噗噗噗地響個不停，船尾翻起白浪。',use:'把空氣用力壓縮，溫度就會升到讓柴油自己著火。燃燒產生的氣體膨脹，推動活塞。',note:'1897 年，狄塞爾做出第一具能用的柴油引擎。英文的柴油 diesel 就是他的名字。'},
  {id:'bayer',name:'用強鹼把鋁溶出來',kind:'chem',at:'heat',T:100,pot:1,inputs:[['bauxite','naoh']],out:{aluminate:1},eq:'Al(OH)3 + NaOH -> NaAlO2 + 2H2O',phen:'紅色的泥沉到鍋底，上面的溶液清得像水。',use:'氫氧化鋁很特別，遇到酸會溶，遇到強鹼也會溶，叫做兩性。氧化鐵不溶於鹼，所以留在紅泥裡，兩個就分開了。',note:'1888 年拜耳發明這個方法，現在的煉鋁廠還在用。工廠會加壓到一百多度，溶得更快。剩下的紅泥很鹼，處理起來是個難題。'},
  {id:'al_precip',name:'把二氧化碳通進鋁酸鈉溶液',kind:'chem',at:'table',ppt:1,inputs:[['aluminate','co2']],out:{aloh3:1},eq:'2NaAlO2 + CO2 + 3H2O -> 2Al(OH)3 + Na2CO3',phen:'清清的溶液慢慢變混濁，沉下一層雪白的粉。',use:'二氧化碳溶在水裡是弱酸，把鹼中和掉，鋁就沒辦法繼續溶在裡面了。',note:''},
  {id:'al_calcine',name:'煅燒氫氧化鋁',kind:'chem',at:'heat',T:1000,inputs:[['aloh3']],out:{alumina:1},eq:'2Al(OH)3 -> Al2O3 + 3H2O',phen:'白粉還是白粉，只是輕了一些，摸起來更粗。',use:'加熱把水趕走，留下氧化鋁。它硬得能磨玻璃，紅寶石和藍寶石的主要成分也是它。',note:''},
  {id:'obs_al_carbon',name:'用木炭煉氧化鋁',kind:'obs',at:'heat',T:1000,inputs:[['alumina','charcoal'],['alumina','coke']],out:{},eqx:'沒有變化',phen:'燒了半天，白粉還是白粉。',use:'鋁抓氧抓得太緊，這種溫度下碳搶不走。煉銅和煉鐵的老方法，到這裡行不通了。',note:'所以鋁雖然是地殼裡最多的金屬，人類到十九世紀才拿到它。'},
  {id:'obs_al_nomelt',name:'只有氧化鋁的電解',kind:'obs',at:'cell',inputs:[['alumina'],['alumina','charcoal'],['alumina','water']],out:{},eqx:'沒有變化',phen:'電極插在白粉裡，一點反應也沒有。',use:'離子要能移動才導得了電。氧化鋁不溶於水，要兩千多度才熔化。得找一種東西，讓它在比較低的溫度就能化開。',note:''},
  {id:'hall',name:'熔融電解氧化鋁',kind:'chem',at:'cell',V:12,inputs:[['alumina','cryolite','charcoal']],out:{aluminum:2,cryolite:1},eq:'2Al2O3 + 3C -> 4Al + 3CO2',phen:'電流一通，冰晶石熔成一池發亮的液體，白粉溶了進去。過一會兒，池底積了一灘銀白色的金屬。',use:'氧化鋁溶在熔化的冰晶石裡，不到一千度就能導電。鋁離子在負極得到電子變成鋁；氧在碳做的正極和碳結合，變成二氧化碳。',note:'1886 年，二十二歲的霍爾和埃魯在兩個國家各自想出這個方法。在那之前，鋁比黃金還貴。煉鋁非常耗電，所以回收鋁罐很划算，只要百分之五左右的能量。'}];
 add.push({id:'obs_claylime',name:'石灰和黏土一起燒',kind:'obs',at:'heat',T:850,failOf:'cement',inputs:[['clay','quicklime'],['clay','caco3']],out:{},eqx:'黏土 ＋ 石灰（溫度不夠，只有邊緣黏住）',phen:'石灰和黏土黏成一塊，一捏就碎。',use:'黏土混了石灰，就燒不成結實的陶。這兩樣東西要熱得多，才會真正結合成新的東西。',note:''});
 add.push({id:'ind_grape',name:'指示劑檢驗葡萄汁',kind:'chem',at:'table',inputs:[['indicator','grapejuice'],['indicator','tartar']],out:{},eqx:'紫色高麗菜指示劑 ＋ 酒石酸 → 粉紅色',phen:'紫色的指示劑變成粉紅色。',use:'葡萄汁裡有酒石酸，是弱酸。吃起來酸酸的水果，大多會讓指示劑變紅。',note:''});
 Object.assign(C.RMAP.obs_lime_fire,{name:'溫度不夠的碳酸鈣',use:'溫度還不夠高，碳酸鈣沒有分解。火要更旺，還要有地方能把熱留住。'});
 for(const r of add){C.REACTIONS.push(r);C.RMAP[r.id]=r;}
 C.EXTRA=add.map(r=>r.id);
})();
