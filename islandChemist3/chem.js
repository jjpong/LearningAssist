/* ================= 化學核心：從《荒島化學家 2》原封不動搬過來（物質、反應、火的模型、混合規則、物質圖示） ================= */
/* 這個檔案由第二版自動抽出，不要直接改內容；第三版自己的東西寫在 play.js。用法：C.REACTIONS、C.mixReact(...) */
const C=(()=>{
const NODES={};   /* 第二版用來算分數的資源表，第三版另有自己的 */
const ITEMS={
 actcarbon:{n:'活性碳',f:'C',c:'#2a2a2e',d:'用水蒸氣在高溫下把木炭「蛀」出無數小孔。孔的表面積大得驚人，能把有毒的氣體抓住。'},
 magnet:{n:'磁鐵',f:'',c:'#b33a3a',d:'被雷擊磁化的鋼棒。一端吸、一端斥，能吸起鐵屑。'},
 lens:{n:'透鏡',f:'SiO2',c:'#cfeaf2',d:'磨成中間厚、邊緣薄的玻璃。光通過它會折射、聚在一起。'},
 filament:{n:'碳絲',f:'C',c:'#3a3a3a',d:'隔絕空氣悶燒過的植物纖維。細、黑、能導電，通電會發亮。'},
 tartar:{n:'酒石',f:'',c:'#d9c7b0',d:'釀葡萄酒的罐子內壁結出來的粗糙結晶。成分是酒石酸氫鉀：鉀來自土壤，酒石酸來自葡萄。'},
 rochelle:{n:'酒石晶體',f:'',c:'#eaf4f7',d:'酒石酸鉀鈉的透明大晶體。擠壓它會產生電，通電它會振動——可以把電變成聲音。'},
 caramel:{n:'焦糖',f:'',c:'#7a3d12',d:'糖加熱到一百七十度左右，分解成褐色、帶苦香的混合物。'},
 cola:{n:'可樂',f:'',c:'#3d1c0a',d:'焦糖加碳酸水。冒著泡、甜中帶苦——這個世界的第一瓶汽水。'},
 galena:{n:'方鉛礦',f:'PbS',c:'#8d949c',d:'鉛灰色、有金屬光澤的立方體結晶。用細金屬絲輕觸它的表面，電只能朝一個方向通過。'},
 wood:{n:'木頭',f:'',c:'#a0703c',d:'主要成分是纖維素，由碳、氫、氧組成。可以當燃料。'},
 fiber:{n:'藤蔓纖維',f:'',c:'#5aa85a',d:'可以搓成繩索、編成帆布。'},
 seawater:{n:'海水',f:'',c:'#2f7fc1',d:'溶有食鹽等多種鹽類的混合物。'},
 water:{n:'淡水',f:'H2O',c:'#8fd0f2',d:'從湖裡取得的水。'},
 caco3:{n:'石灰石／貝殼',f:'CaCO3',c:'#e2dfd2',d:'主要成分都是碳酸鈣。大理石、蛋殼也是。'},
 sand:{n:'石英砂',f:'SiO2',c:'#e0c98a',d:'沙的主要成分是二氧化矽，熔點高達 1700 °C。'},
 quartz:{n:'石英',f:'SiO2',c:'#eef4f7',d:'無色透明的六角柱狀晶體，硬到能在玻璃上刮出痕跡。成分是二氧化矽，敲碎了就是石英砂。'},
 clay:{n:'黏土',f:'',c:'#a9713f',d:'岩石風化成的細泥，濕的時候可以塑形，燒過會變硬。沉積在湖邊：貝殼島最多，其他島的湖邊也有一點。工具越好，一處能挖到的越多。'},
 ceramic:{n:'陶器（磚瓦）',f:'',c:'#c9703c',d:'燒硬的黏土。鍋子、罐子、磚和瓦，都是同一種東西。'},
 grain:{n:'穀物',f:'',c:'#d9b84a',d:'野生的穀粒。可以吃，也可以當種子種回田裡。'},
 flour:{n:'麵粉',f:'',c:'#f3ead6',d:'磨碎的穀物，主要成分是澱粉。'},
 dough:{n:'麵糰',f:'',c:'#e6d5ac',d:'麵粉加水揉成的。直接烤會又硬又扁。'},
 risen:{n:'發好的麵糰',f:'',c:'#efe0b8',d:'放了一陣子的麵糰，脹成兩倍大，裡面都是小氣孔。'},
 bread:{n:'麵包',f:'',c:'#c98d4a',d:'外皮金黃、裡面鬆軟。'},
 compost:{n:'堆肥',f:'',c:'#4a3a26',d:'腐爛的植物。富含氮，是很好的肥料。'},
 guano:{n:'鳥糞石',f:'',c:'#dcd8c8',d:'海鳥的糞便經年累月堆積成的石頭，富含磷和氮。十九世紀時，各國曾為了搶它而打仗。'},
 vinegar:{n:'醋',f:'CH3COOH',c:'#e9d9a0',d:'酒放久了變成的酸液，主要成分是醋酸，弱酸。'},
 milk:{n:'牛奶',f:'',c:'#fbfaf2',d:'含有水、脂肪、乳糖和蛋白質的混合物。'},
 curd:{n:'起司',f:'',c:'#f2d98a',d:'牛奶裡的蛋白質凝固後瀝乾的東西。'},
 egg:{n:'雞蛋',f:'',c:'#f3e3cf',d:'蛋殼是碳酸鈣，蛋白幾乎都是水和蛋白質。'},
 boiledegg:{n:'熟蛋',f:'',c:'#fff7e0',d:'加熱後凝固的蛋。回不去了。'},
 cement:{n:'水泥',f:'',c:'#9a9c98',d:'灰色的粉末，主要是矽酸鈣。加水以後會發生化學反應，硬得像石頭。'},
 concrete:{n:'混凝土',f:'',c:'#b4b6b2',d:'水泥、沙和水拌在一起，凝固以後非常耐壓。'},
 cabbage:{n:'紫色高麗菜',f:'',c:'#7a3fa0',d:'葉子裡的花青素會隨酸鹼改變顏色。'},
 ash:{n:'草木灰',f:'K2CO3',c:'#b9b4aa',d:'木頭燒完剩下的灰，含有碳酸鉀，溶於水呈鹼性。'},
 salt:{n:'食鹽',f:'NaCl',c:'#ffffff',d:'氯化鈉，白色晶體。可以醃漬保存食物。'},
 charcoal:{n:'木炭',f:'C',c:'#33302c',d:'主要成分是碳。當燃料比木頭熱，也能把金屬氧化物裡的氧「搶走」。'},
 quicklime:{n:'生石灰',f:'CaO',c:'#f3efe2',d:'氧化鈣。遇水劇烈放熱。'},
 slaked:{n:'熟石灰',f:'Ca(OH)2',c:'#eeeadb',d:'氫氧化鈣，微溶於水，水溶液呈鹼性。'},
 limewater:{n:'澄清石灰水',f:'Ca(OH)2',c:'#d8ecef',d:'氫氧化鈣的水溶液，無色透明，鹼性。'},
 co2:{n:'二氧化碳',f:'CO2',c:'#c9c9c9',d:'無色無味的氣體。爐火裡生成的會直接散掉；在實驗桌上冒出來的，可以用罐子倒扣在水裡接住。'},
 mortar:{n:'灰泥',f:'',c:'#cfc8b4',d:'熟石灰加沙加水。乾了以後會吸收空氣中的二氧化碳，慢慢變回堅硬的碳酸鈣。'},
 indicator:{n:'紫色高麗菜指示劑',f:'',c:'#8e44ad',d:'紫色液體。遇酸偏紅、遇鹼偏綠。'},
 carbonic:{n:'碳酸水',f:'H2CO3',c:'#dff3ee',d:'二氧化碳溶於水，弱酸性。'},
 lye:{n:'草木灰水',f:'K2CO3',c:'#d9d2bd',d:'草木灰泡水過濾出來的液體，含碳酸鉀，摸起來滑滑的。'},
 koh:{n:'氫氧化鉀溶液',f:'KOH',c:'#e9e4f5',d:'強鹼，有腐蝕性。古人叫它「苛性鉀」。'},
 coconut:{n:'椰子',f:'',c:'#7a5a3a',d:'果肉含有大量油脂。'},
 camphorwood:{n:'樟木片',f:'',c:'#c9a46a',d:'樟樹削下來的木片，聞起來有一股衣櫃裡的味道——那就是樟腦。'},
 camphor:{n:'樟腦',f:'C10H16O',c:'#f7f7f2',d:'白色、半透明的結晶，有很衝的清涼香味。放著不管會慢慢變小：它會直接從固體變成氣體。'},
 citronella:{n:'香茅',f:'',c:'#a9c95a',d:'一叢一叢的長葉子，揉一揉有檸檬的香味。'},
 citroil:{n:'香茅油',f:'',c:'#f0e08a',d:'淡黃色的精油，有濃濃的檸檬草香。不溶於水，蚊子不喜歡這個味道。'},
 vanilla:{n:'香草莢',f:'',c:'#3a2a18',d:'香草蘭的果莢，曬乾、發酵過後變成黑褐色，香氣才出來。'},
 vanillaext:{n:'香草精',f:'',c:'#b07a3a',d:'香草莢泡在酒精裡萃取出來的琥珀色液體，主要的香味分子叫香草醛。'},
 pig_red:{n:'鐵紅',f:'Fe2O3',c:'#a3402c',d:'磨得細細的赤鐵礦粉。最古老的紅色顏料，洞穴壁畫的紅就是它。'},
 pig_yellow:{n:'鐵黃',f:'FeO(OH)',c:'#c99a32',d:'黃褐色的鐵的化合物粉末。黃土和赭石的黃，就是它。'},
 pig_green:{n:'石綠',f:'Cu2(OH)2CO3',c:'#2f9a6a',d:'磨得細細的孔雀石粉。中國山水畫裡的青綠色。'},
 pig_blue:{n:'埃及藍',f:'CaCuSi4O10',c:'#2f6fb8',d:'銅、鈣和石英在窯裡燒成的藍色晶體，磨成粉就是顏料。人類最早的人造顏料。'},
 pig_black:{n:'碳黑',f:'C',c:'#2c2b2a',d:'磨得極細的木炭粉。和膠調在一起，就是墨。'},
 dye_pink:{n:'粉紅色染液',f:'',c:'#d0679a',d:'紫色高麗菜汁加了醋，變成粉紅色。花青素在酸裡偏紅。'},
 grape:{n:'葡萄',f:'',c:'#5a2a6a',d:'一串一串紫黑色的野葡萄，又酸又甜。果皮上那層白白的粉裡，住著天然的酵母菌。'},
 grapejuice:{n:'葡萄汁',f:'',c:'#7a2f6a',d:'壓碎葡萄擠出來的紫紅色果汁，含有很多糖，還有葡萄特有的酒石酸。'},
 grapewine:{n:'葡萄酒',f:'',c:'#7a1f3a',d:'葡萄汁發酵成的酒。含有少量酒精，也溶著酒石酸。'},
 oil:{n:'椰子油',f:'',c:'#f3e7a8',d:'油脂，不溶於水。'},
 soap:{n:'肥皂',f:'',c:'#f6efd8',d:'一端親水、一端親油，所以能把油汙帶進水裡。'},
 malachite:{n:'孔雀石',f:'Cu2(OH)2CO3',c:'#27a56f',d:'翠綠色的含銅礦石。'},
 cuo:{n:'氧化銅',f:'CuO',c:'#1c1c1c',d:'黑色粉末。'},
 copper:{n:'銅',f:'Cu',c:'#c8743a',d:'紅色有光澤的金屬，導電性很好。熔點 1085 °C。'},
 cassiterite:{n:'錫石',f:'SnO2',c:'#6a4a3a',d:'深褐色的含錫礦石。'},
 tin:{n:'錫',f:'Sn',c:'#c9ced2',d:'銀白色的軟金屬，熔點只有 232 °C。'},
 bronze:{n:'青銅',f:'',c:'#b08d57',d:'銅和錫的合金，比純銅硬得多。'},
 hematite:{n:'赤鐵礦',f:'Fe2O3',c:'#a13f2e',d:'紅褐色的鐵礦，主要成分是三氧化二鐵。'},
 magnetite:{n:'磁鐵礦',f:'Fe3O4',c:'#26272b',d:'黑色、天然帶有磁性的鐵礦，主要成分是四氧化三鐵。'},
 sponge:{n:'海綿鐵',f:'Fe',c:'#6f767c',d:'鼓風爐煉出來的鐵。爐溫不夠讓鐵熔化，鐵和爐渣混成一團多孔的東西，一敲就碎，還不能拿來做東西。'},
 iron:{n:'熟鐵',f:'Fe',c:'#8b949b',d:'把海綿鐵燒紅、反覆鍛打，擠掉爐渣後得到的鐵。幾乎不含碳，軟而有韌性，可以打成各種形狀。在潮濕的空氣中容易生鏽。'},
 coal:{n:'煤',f:'C',c:'#15151a',d:'古代植物埋在地底變成的黑色石頭，主要成分是碳，但還含有硫和其他雜質。燒起來比木頭熱、也燒得久。'},
 coke:{n:'煤焦',f:'C',c:'#6a6a70',d:'把煤隔絕空氣悶燒後留下的東西。幾乎是純碳，多孔又堅硬，是最猛的燃料。也叫焦炭。'},
 pigiron:{n:'生鐵',f:'Fe',c:'#4f5357',d:'高爐流出來的鐵水凝成的鐵，含碳量高（約 4%），很硬但很脆。量大、不必鍛打，是煉鋼的原料。'},
 steel:{n:'鋼',f:'Fe',c:'#cfd6dc',d:'把生鐵裡多餘的碳燒掉後得到的鐵碳合金，又硬又韌。'},
 badiron:{n:'脆鐵（含硫）',f:'',c:'#6b6558',d:'用煤直接煉出來的鐵。裡面混進了硫，燒紅時一敲就裂，做不了工具。'},
 natron:{n:'天然鹼',f:'Na2CO3',c:'#f6eee8',d:'鹽湖邊結晶出來的碳酸鈉，俗稱蘇打。'},
 sodawater:{n:'鹼湖水',f:'',c:'#a9d6cf',d:'火山島湖裡的水，溶著大量碳酸鈉，摸起來滑滑的，嚐起來又苦又澀。不是淡水。'},
 acidlake:{n:'酸湖水',f:'',c:'#9fdcc9',d:'火山口舀來的混合酸：硫酸、鹽酸都有，還溶著鐵和硫磺。'},
 sulfur:{n:'硫磺',f:'S',c:'#e3cf3a',d:'火山口噴氣孔旁結出來的黃色結晶。容易燃燒，燒起來有刺鼻的臭味。'},
 so2:{n:'二氧化硫',f:'SO2',c:'#ece8c4',d:'無色、有刺鼻臭味的有毒氣體。是造成酸雨的元兇之一。'},
 h2so3:{n:'亞硫酸',f:'H2SO3',c:'#f1efd2',d:'二氧化硫溶在水裡形成的弱酸，很不穩定，一加熱就把二氧化硫吐回來。'},
 glass:{n:'玻璃',f:'',c:'#bfe6e6',d:'透明、不怕酸鹼，是做化學實驗器材的好材料。'},
 vitriol:{n:'綠礬',f:'FeSO4',c:'#5fc9b0',d:'藍綠色的晶體，硫酸亞鐵。古代煉金術士用它製造硫酸。'},
 h2so4:{n:'稀硫酸',f:'H2SO4',c:'#f5efc0',d:'強酸，有腐蝕性。現實中必須戴護目鏡與手套。'},
 hcl:{n:'鹽酸',f:'HCl',c:'#eef5c8',d:'氯化氫的水溶液，強酸。胃酸的主要成分。'},
 cuso4:{n:'硫酸銅溶液',f:'CuSO4',c:'#2f8fe0',d:'漂亮的藍色溶液。'},
 sugarcane:{n:'甘蔗',f:'',c:'#b9c95a',d:'莖裡含有大量的糖。'},
 juice:{n:'甘蔗汁',f:'',c:'#d8d58a',d:'糖水。放著不管會有事情發生。'},
 wine:{n:'甘蔗酒',f:'',c:'#d9b56a',d:'含有少量酒精的混合物。'},
 ethanol:{n:'酒精',f:'C2H5OH',c:'#eaf3f7',d:'乙醇，無色、易燃、沸點 78 °C。'},
 smithsonite:{n:'菱鋅礦',f:'ZnCO3',c:'#9fc6e6',d:'含鋅的礦石，主要成分是碳酸鋅。'},
 zno:{n:'氧化鋅',f:'ZnO',c:'#f7f7f2',d:'白色粉末。'},
 zinc:{n:'鋅',f:'Zn',c:'#aab4bd',d:'銀灰色金屬，活性比鐵和銅都大。沸點只有 907 °C。'},
 potassium:{n:'鉀',f:'K',c:'#c6c2d6',d:'銀白色、軟得可以用刀切的金屬。活性極大，碰到水就起火，平常要泡在油裡保存。'},
 sodium:{n:'鈉',f:'Na',c:'#d9dde0',d:'銀白色的軟金屬，和鉀是同一族。碰到水會劇烈反應。'},
 znso4:{n:'硫酸鋅溶液',f:'ZnSO4',c:'#e8eef2',d:'無色溶液。'},
 brine:{n:'食鹽水',f:'NaCl',c:'#cfe6f5',d:'食鹽溶於水形成的溶液，可以導電。'},
 naoh_s:{n:'氫氧化鈉（固體）',f:'NaOH',c:'#f4f2f7',d:'白色、半透明的固體，俗稱燒鹼、苛性鈉。會吸收空氣中的水氣變得濕黏，溶進水裡會大量放熱。熔點 318 °C。'},
 koh_s:{n:'氫氧化鉀（固體）',f:'KOH',c:'#f1eef7',d:'白色的固體，俗稱苛性鉀。比燒鹼更會吸水，溶進水裡會大量放熱。熔點約 360 °C。'},
 naoh:{n:'氫氧化鈉溶液',f:'NaOH',c:'#e4dff0',d:'強鹼，有腐蝕性。'},
 h2:{n:'氫氣',f:'H2',c:'#f2d5d5',d:'最輕的氣體，可燃。'},
 o2:{n:'氧氣',f:'O2',c:'#d5e6f2',d:'助燃的氣體。'},
 cl2:{n:'氯氣',f:'Cl2',c:'#d6e38a',d:'黃綠色、有刺激性臭味的有毒氣體。現實中只能在通風櫥中由專業人員處理。'},
 clwater:{n:'氯水',f:'',c:'#eef3be',d:'氯氣溶在水裡，淡淡的黃綠色。含有鹽酸和次氯酸，能漂白、能殺菌。'},
 bleach:{n:'漂白水',f:'NaClO',c:'#f3f6e2',d:'次氯酸鈉溶液。強力殺菌、漂白。絕對不能和酸性的清潔劑混用。'}
};
const LIQ=new Set(['cola','vinegar','milk','seawater','water','limewater','indicator','carbonic','lye','koh','oil','h2so4','hcl','cuso4','juice','wine','ethanol','znso4','brine','naoh','clwater','bleach','sodawater','acidlake','h2so3','citroil','vanillaext','dye_pink','grapejuice','grapewine']);
const GAS=new Set(['co2','h2','o2','cl2','so2']);
/* 會燒焦的東西：放在火上卻沒有發生該有的反應，超過 300 °C 就毀了 */
const ORG=new Set(['wood','fiber','cabbage','coconut','sugarcane','grape','camphorwood','citronella','vanilla','grain','flour','dough','risen','bread','egg','boiledegg','curd','compost','soap']);
/* 背包的分類 */
const CATS=[['燃料',['wood','charcoal','coal','coke']],['採集來的材料',['fiber','clay','cabbage','coconut','sugarcane','grape','camphorwood','citronella','vanilla','water','seawater']],
 ['礦物',['caco3','sand','quartz','natron','sulfur','malachite','cassiterite','hematite','magnetite','vitriol','smithsonite','galena']],['金屬',['copper','tin','bronze','sponge','iron','pigiron','steel','zinc','badiron','potassium','sodium']],
 ['農牧產品',['grain','flour','dough','risen','bread','egg','boiledegg','milk','curd','vinegar','compost','guano']],['固體產物',['ceramic','ash','salt','quicklime','slaked','mortar','cement','concrete','cuo','zno','glass','soap','actcarbon','filament','lens','magnet','tartar','rochelle','caramel','naoh_s','koh_s','camphor']],['溶液與液體',['limewater','indicator','carbonic','lye','koh','oil','juice','wine','ethanol','brine','h2so4','hcl','cuso4','znso4','naoh','cola','clwater','bleach','sodawater','acidlake','h2so3','citroil','vanillaext','grapejuice','grapewine']],['顏料與染料',['pig_red','pig_yellow','pig_green','pig_blue','pig_black','dye_pink']],['氣體',['co2','h2','o2','cl2','so2']]];
/* 實驗畫面裡的材料，照化學上物質分類的習慣排：元素 → 化合物（氧化物、酸、鹼、鹽、有機）→ 混合物。以主要成分為準 */
const CHEM=[['金屬（元素）',['copper','tin','sponge','iron','zinc','potassium','sodium','magnet']],['非金屬（元素）',['sulfur','charcoal','coke','actcarbon','filament','pig_black','h2','o2','cl2']],
 ['氧化物',['water','co2','so2','quicklime','cuo','zno','sand','quartz','cassiterite','hematite','magnetite','pig_red','pig_yellow']],
 ['酸',['carbonic','h2so3','vinegar','hcl','h2so4']],['鹼',['slaked','limewater','koh','naoh','koh_s','naoh_s']],
 ['鹽',['salt','bleach','brine','caco3','natron','ash','lye','malachite','smithsonite','vitriol','cuso4','znso4','guano','galena','tartar','rochelle','pig_green']],
 ['有機化合物',['ethanol','oil','soap','camphor']],['合金（混合物）',['bronze','pigiron','steel','badiron']],
 ['溶液（混合物）',['seawater','clwater','sodawater','acidlake','indicator','juice','wine','milk','cola','citroil','vanillaext','dye_pink','grapejuice','grapewine']],['矽酸鹽材料',['clay','ceramic','glass','lens','mortar','cement','concrete','pig_blue']],
 ['生物材料',['wood','coal','fiber','cabbage','coconut','sugarcane','grape','camphorwood','citronella','vanilla','grain','flour','dough','risen','bread','egg','boiledegg','curd','compost','caramel']]];
const KIND={chem:'化學變化',phys:'物理變化',obs:'觀察紀錄',tech:'科技原理'};
const AT={heat:'用火加熱',table:'實驗桌（常溫）',still:'蒸餾器',cell:'電解槽'};

/* ---------- 設施：蓋在世界裡，要把材料一樣一樣搬過去 ---------- */
const BUILD=[
 {id:'campfire',n:'營火',icon:'🔥',era:'約 40 萬年前',req:[],need:{wood:3},d:'把木頭堆起來。之後走過去添柴、點火，就能燒東西。'},
 {id:'kiln',n:'陶窯',icon:'🏺',era:'約 2 萬年前',req:['pottery'],need:{clay:6},d:'用黏土砌成的窯。窯壁能把熱留住，比營火熱得多；窯室是封閉的，可以隔絕空氣。',entry:'tech_kiln'},
 {id:'table',n:'實驗桌',icon:'🧫',era:'',req:['pottery'],need:{wood:4},d:'擺上陶缽、陶罐和一塊石砧：混合、溶解、過濾、研磨、敲打都在這裡做。'},
 {id:'raft',n:'木筏',icon:'🛶',era:'約 1 萬年前',dock:1,req:['pottery'],need:{wood:8,fiber:4,salt:2},grant:'raft',d:'要蓋在沙灘上。造好後會停在岸邊，走過去才能上船；可以渡過淺海。鹽用來醃糧食，陶罐用來裝淡水。',entry:'tech_raft'},
 {id:'furnace',n:'鼓風爐',icon:'⚒️',era:'約西元前 5000 年',req:['f:charcoal'],need:{clay:4,mortar:2,wood:2,fiber:2},d:'高高的爐身加上風箱。一邊燒一邊鼓風，可以超過 1200 °C。爐裡空氣充足，適合冶煉；要隔絕空氣悶東西，得用陶窯。',entry:'tech_furnace'},
 {id:'bucket',n:'木桶',icon:'🪣',era:'約西元前 2500 年',craft:1,req:['bronze_tools'],need:{wood:4,fiber:2},grant:'bucket',d:'把木板削得服服貼貼，再用纖維箍緊，就不會漏水。提一桶水抵得上跑好幾趟——一次可以裝 5 份。',entry:'tech_bucket'},
 {id:'bronze_tools',n:'青銅工具',icon:'⛏️',era:'約西元前 3300 年',craft:1,req:['f:bronze'],need:{bronze:3,wood:2},grant:'bronze_tools',d:'敲得開更硬的石頭，也能把木頭加工成船板。',entry:'tech_bronze'},
 {id:'sail',n:'帆船',icon:'⛵',era:'約西元前 3000 年',dock:1,req:['bronze_tools','raft'],need:{wood:10,fiber:6,bronze:2},grant:'sail',d:'要蓋在沙灘上。可以航行到更遠的海域，淺海也進得去。',entry:'tech_sail'},
 {id:'iron_tools',n:'鐵製工具',icon:'🔨',era:'約西元前 1200 年',craft:1,req:[],need:{iron:3,wood:2,charcoal:1},grant:'iron_tools',d:'熟鐵打成的工具。刀刃埋在燒紅的木炭裡吸了碳，再放進水裡淬火，變得又硬又利，敲得開最堅硬的岩石。',entry:'tech_iron'},
 {id:'still',n:'玻璃蒸餾器',icon:'⚗️',era:'約西元 800 年',inLab:1,req:['f:glass'],need:{glass:3,copper:1},grant:'distill',d:'燒瓶、冷凝管和接收瓶：把東西混合以後加熱，再把跑出來的蒸氣接住。要裝在屋裡的實驗室（木屋以上）。有了它，陶窯也能接上冷凝管，把金屬蒸氣接住。',entry:'tech_distill'},
 {id:'compass',n:'指南針',icon:'🧭',era:'約西元 1100 年',craft:1,req:[],need:{magnetite:1,iron:1,charcoal:1},grant:'compass',d:'看不到陸地也不會迷航。',entry:'tech_compass'},
 {id:'ship',n:'遠洋帆船',icon:'🚢',era:'約西元 1500 年',dock:1,req:['compass','sail'],need:{wood:12,fiber:6,iron:4},grant:'ship',d:'要蓋在海夠深的沙灘上（火山島）。可以穿越風浪最大的外海；但船身大、吃水深，進淺海會擱淺，所以原來的帆船要留著用。',entry:'tech_ship'},
 {id:'blast',n:'高爐',icon:'🏭',era:'西元 1709 年',req:['f:coke'],need:{clay:6,mortar:4,iron:4,fiber:2},d:'更高的爐身、用鐵箍加固。燒煤焦並持續鼓風，可以超過 1500 °C，讓鐵熔成鐵水流出來。',entry:'tech_blast'},
 {id:'cell',n:'伏打堆與電解槽',icon:'⚡',era:'西元 1800 年',inLab:2,req:['distill'],need:{zinc:2,copper:2,salt:1,fiber:1},grant:'elec',d:'一片鋅、一片銅、一塊浸了鹽水的布，疊起來就有電。先疊兩層，之後可以再往上加：疊得越高，電壓越高。電極怕受潮，要裝在磚瓦屋以上的實驗室裡。',entry:'tech_elec'},
 {id:'wheel',n:'水車',icon:'🎡',era:'約西元前 100 年',river:1,req:['iron_tools'],need:{wood:10,fiber:4,iron:2},d:'要蓋在河邊。流水推著輪子轉，輪子拉動風箱——附近的鼓風爐和高爐不用再自己踩風箱了。',entry:'tech_wheel'},
 {id:'rod',n:'避雷針',icon:'🌩️',era:'西元 1752 年',isl:3,req:['iron_tools'],need:{iron:3,copper:2,wood:2},d:'只能立在雷鳴島。一根高高的鐵桿，用銅線接到地下，銅線在底下繞成一圈一圈。把鋼棒放進線圈，等雷打下來。',entry:'tech_rod'},
 {id:'generator',n:'水力發電機',icon:'🌀',era:'西元 1831 年',craft:1,req:['elec','f:tech_wheel'],need:{magnet:1,copper:3,wood:2},grant:'gen',d:'裝在水車上。流水帶著磁鐵在銅線圈旁邊轉，線圈裡就有電。同一座島上的屋子拉銅線過來，電壓又高又穩，從此不必再換鋅片。',entry:'tech_gen'},
 {id:'motor',n:'電動鼓風機',icon:'💨',era:'西元 1834 年',craft:1,req:['gen'],need:{magnet:1,copper:3,iron:2},grant:'motor',d:'把發電機倒過來用：通了電的線圈在磁鐵旁邊自己轉起來。接上風扇，再拉銅線到水力發電機，離河再遠的鼓風爐和高爐也不用踩風箱了。',entry:'tech_motor'},
 {id:'mask',n:'活性碳面具',icon:'😷',era:'西元 1915 年',craft:1,req:['f:actcarbon'],need:{actcarbon:2,fiber:3,glass:1},grant:'mask',d:'一層活性碳、一層布，加上玻璃護目鏡。戴上它，才進得了火山口。',entry:'tech_mask'},
 {id:'scope',n:'望遠鏡',icon:'🔭',era:'西元 1608 年',craft:1,req:['f:lens'],need:{lens:2,copper:1,wood:1},grant:'scope',d:'兩片透鏡裝在圓筒的兩端。遠方看不清楚的東西，會被拉到眼前。',entry:'tech_scope'},
 {id:'balloon',n:'熱氣球',icon:'🎈',era:'西元 1783 年',req:['scope'],need:{fiber:12,wood:4,ceramic:1},grant:'balloon',d:'纖維織成的大氣囊，底下吊著一個陶火盆。燒柴把氣囊裡的空氣燒熱，熱空氣變輕，就把吊籃帶上天。燃料燒完就得降落。',entry:'tech_balloon'},
 {id:'airship',n:'氫氣飛船',icon:'🛩️',era:'西元 1884 年',req:['balloon','motor','daniell'],need:{fiber:16,wood:4,h2:8,copper:2},d:'長長的氣囊灌滿氫氣，不必燒任何東西就浮得起來；吊艙上裝著電動機和螺旋槳，靠電池推著走，想去哪裡就去哪裡。',entry:'tech_airship'},
 {id:'radio',n:'無線電發報機',icon:'📡',era:'西元 1895 年',req:['gen','beacon'],need:{copper:6,galena:1,rochelle:1,glass:1,wood:4},grant:'radio',d:'線圈和天線把電火花變成看不見的波送出去；方鉛礦和酒石晶體，把回來的波變成聽得見的聲音。',entry:'tech_radio'},
 {id:'field',n:'農田',icon:'🌾',era:'約 1 萬年前',req:[],need:{wood:2,fiber:2},d:'翻鬆一塊地、圍上籬笆。種子、水、肥料和土壤的酸鹼，都會決定收成。',entry:'tech_field'},
 {id:'hut',n:'草棚',icon:'⛺',era:'約 1 萬年前',house:1,lab:0,maxF:1,req:[],need:{wood:4,fiber:4},d:'幾根木頭搭起骨架，鋪上藤蔓和葉子。屋裡有倉庫，可以把背包放不下的東西存起來。',entry:'tech_hut'},
 {id:'cabin',n:'木屋',icon:'🏠',era:'約西元前 3000 年',house:1,lab:1,maxF:2,req:['bronze_tools'],need:{wood:12,fiber:2},floor:{wood:8},d:'有了金屬工具，才能把原木削平、開出榫頭接起來。屋裡多了室內實驗桌：釀酒、做醋、發麵糰這些怕風吹日曬的事，要在這裡做。最高 2 層。',entry:'tech_cabin'},
 {id:'brickhouse',n:'磚瓦屋',icon:'🏡',era:'約西元前 2500 年',house:1,lab:2,maxF:3,req:['f:mortar'],need:{ceramic:8,mortar:3,wood:4},floor:{ceramic:6,mortar:2},d:'燒過的磚瓦不怕火也不怕雨，用灰泥黏起來。屋裡多了爐灶，可以烤麵包。最高 3 層。',entry:'tech_brick'},
 {id:'highrise',n:'鋼筋混凝土樓房',icon:'🏢',era:'西元 1870 年代',house:1,lab:3,maxF:8,req:['f:concrete','f:steel'],need:{concrete:6,steel:2,glass:2},floor:{concrete:4,steel:1,glass:1},d:'混凝土耐壓、鋼筋耐拉，兩個合在一起才蓋得高。屋裡是完整的實驗室：實驗桌、爐灶、蒸餾器、電解槽都在同一個地方。最高 8 層。',entry:'tech_rc'},
 {id:'tower',n:'電燈訊號塔',icon:'💡',era:'西元 1879 年',fixed:1,req:['daniell'],need:{copper:3,glass:1,filament:1,steel:2},grant:'beacon',d:'雷鳴島山頂的塔。需要銅線、玻璃燈罩、碳絲（悶燒過的植物纖維），和撐起燈座的鋼架。',entry:'tech_beacon'}
];
const BMAP={};BUILD.forEach(b=>BMAP[b.id]=b);
const hasReq=(s,q)=>q.startsWith('f:')?!!s.found[q.slice(2)]:!!s.abil[q];
const reqName=q=>q.startsWith('f:')?'學會「'+RMAP[q.slice(2)].name+'」':q==='pottery'?'燒出陶器':q==='daniell'?'把伏打堆改裝成丹尼耳電池':'完成「'+BUILD.find(b=>b.id===q||b.grant===q).n+'」';

/* ---------- 火的模型：溫度由「同時在燒的燃料量 × 燃料種類 × 空氣」決定 ---------- */
/* 燃料：hv＝每份的火力；cap＝這種燃料的火焰最高能到幾度；life＝一份能燒多久。依冶金史的順序：木頭 < 木炭 ≈ 煤 < 煤焦 */
const FUEL={wood:{hv:1,cap:1000,life:40},charcoal:{hv:1.35,cap:1350,life:60},coal:{hv:1.3,cap:1300,life:75},coke:{hv:1.5,cap:2000,life:85}},FUELS=Object.keys(FUEL);
/* 蒸餾器的燒瓶也能當鍋子用：凡是「用鍋子煮」的反應（pot），在實驗室的蒸餾器上一樣做得成 */
const atOK=(d,r)=>(r.at===(d.at||'heat')&&!(r.pot&&!d.pot))||(d.at==='still'&&r.at==='heat'&&!!(r.pot||r.lab));   /* lab：實驗桌的爐火上也做得到（氣體和金屬的反應） */   /* 鍋子放不進窯和冶煉爐 */
const STN={
 campfire:{G:105,maxBurn:6,cap:700,scale:800,pot:true,fuel:'柴堆',charge:'火上'},
 kiln:{G:125,maxBurn:8,cap:1050,scale:1200,closed:true,fuel:'爐膛（燃料）',charge:'窯室（材料）'},
 furnace:{G:115,maxBurn:8,cap:1380,scale:1500,bellows:true,fuel:'燃料',charge:'爐料（礦石等）'},
 blast:{G:120,maxBurn:10,cap:1900,scale:2000,bellows:true,fuel:'燃料',charge:'爐料（鐵礦、煤焦、石灰石）'},
 still:{G:90,maxBurn:6,cap:650,scale:700,closed:true,at:'still',pot:true,fuel:'爐火（燃料）',charge:'燒瓶'},
 stove:{G:80,maxBurn:5,cap:420,scale:500,pot:true,fuel:'灶膛（燃料）',charge:'烤盤與鍋子'}
};

/* at：在哪裡做；T：需要的最低溫度（°C）；closed：需要隔絕空氣；pot：需要陶器；needs：需要的器材；eq 會被程式檢查是否平衡 */
const REACTIONS=[
 /* ===== 用火 ===== */
 {id:'ash',name:'燃燒木頭',kind:'chem',at:'fuel',inputs:[],out:{},eqx:'木頭 + 氧氣 → 二氧化碳 + 水蒸氣 + 草木灰',
  phen:'火焰、濃煙，最後只剩下一小撮灰白色的灰。',use:'燃燒是劇烈的氧化。木頭大部分變成氣體飄走了，留下的灰含有碳酸鉀。',note:''},
 {id:'pottery',name:'把黏土燒成陶',kind:'chem',at:'heat',T:600,not:['caco3','quicklime'],inputs:[['clay']],out:{ceramic:1},grant:'pottery',eqx:'黏土 —(600 °C 以上)→ 陶',
  phen:'陶坯由灰褐色變成磚紅色，敲起來鏗鏘作響，泡水也不會再化開。',use:'高溫讓黏土顆粒失去結晶水並互相熔結，變成新的物質——這是化學變化，回不去了。從此你有了鍋子和罐子。',note:'最早的陶器就是直接在火堆裡燒出來的。'},
 {id:'evap',name:'煮海水取鹽',kind:'phys',at:'heat',T:100,pot:1,defer:['distill_sea'],inputs:[['seawater'],['brine']],out:{salt:1},eqx:'海水 → 食鹽 + 水蒸氣',
  phen:'水沸騰、越來越少，鍋底出現白色晶體。',use:'水變成水蒸氣離開，食鹽留下來，沒有產生新物質。',note:'真實的海水含鹽約 3.5%，要煮掉很多水才有一點鹽。'},
 {id:'indicator',name:'萃取紫色高麗菜指示劑',kind:'phys',at:'heat',T:80,pot:1,inputs:[['cabbage','water']],out:{indicator:3},eqx:'紫色高麗菜 + 熱水 → 紫色汁液（萃取）',
  phen:'熱水漸漸被染成紫色。',use:'花青素溶進熱水裡，就成了天然的酸鹼指示劑。',note:''},
 {id:'oil',name:'熬煮椰子肉取油',kind:'phys',at:'heat',T:100,pot:1,inputs:[['coconut']],out:{oil:1},eqx:'椰子肉 → 椰子油（分離）',
  phen:'鍋面浮出一層清澈的油。',use:'油的密度比水小，而且不溶於水，所以會浮在上面。',note:''},
 {id:'soap',name:'皂化反應',kind:'chem',at:'heat',T:90,pot:1,inputs:[['oil','koh'],['oil','naoh']],out:{soap:1},eqx:'油脂 + 強鹼（氫氧化鉀／氫氧化鈉）→ 脂肪酸鹽（肥皂）+ 甘油',
  phen:'邊煮邊攪，油和鹼液漸漸變成濃稠的糊狀，冷卻後凝成軟軟的皂。',use:'油脂和強鹼反應生成肥皂。肥皂分子一端親油、一端親水，能把油汙帶進水裡沖走。',note:'用氫氧化鉀做的是軟皂；用氫氧化鈉做的才是硬的肥皂塊。'},
 {id:'soap_soda',name:'用天然鹼做肥皂',kind:'chem',at:'heat',T:90,pot:1,inputs:[['oil','natron','water'],['oil','sodawater']],out:{soap:1},eqx:'油脂 + 碳酸鈉溶液 → 脂肪酸鈉（肥皂）+ 甘油',
  phen:'天然鹼溶進水裡，和油一起煮了很久，慢慢變稠；冷卻後凝成一塊比較硬的皂。',use:'碳酸鈉溶於水也是鹼性，同樣能讓油脂皂化。古埃及和兩河流域的人，就是用鹽湖邊的天然鹼和油脂做肥皂。',note:'鈉皂比鉀皂硬，可以切成塊；鹼性比氫氧化鈉弱，所以要煮比較久。'},
 {id:'obs_casoap',name:'用石灰水煮油',kind:'obs',at:'heat',T:90,pot:1,lose:['oil','limewater','slaked'],inputs:[['oil','limewater'],['oil','slaked','water']],out:{},eqx:'油脂 + 氫氧化鈣 → 脂肪酸鈣（鈣皂，不溶於水）+ 甘油',
  phen:'鍋裡結出一團灰白色、滑膩的東西，沉在水底。拿來洗手，一點泡沫也搓不出來。',use:'氫氧化鈣也是鹼，油脂一樣被皂化了；但生成的脂肪酸鈣不溶於水，起不了泡，洗不掉油。能當肥皂的，是溶於水的鈉皂和鉀皂。',note:'用含鈣、鎂多的「硬水」洗澡，肥皂會變成一層洗不掉的皂垢，就是同一種東西。'},
 {id:'soap_ash',name:'用草木灰水做肥皂',kind:'chem',at:'heat',T:90,pot:1,inputs:[['oil','lye'],['oil','ash','water']],out:{soap:1},eqx:'油脂 + 草木灰水（碳酸鉀溶液）→ 脂肪酸鉀（肥皂）+ 甘油',
  phen:'油和灰水一起煮很久，慢慢乳化變稠，冷卻後成了黃白色的軟皂。',use:'草木灰水含碳酸鉀，水解後是鹼性，也能讓油脂皂化。古人就是這樣用灰和動植物油做肥皂的。',note:'碳酸鉀的鹼性比氫氧化鉀弱，所以要煮得比較久；做出來的也是軟皂。'},
 {id:'malachite',lab:1,name:'加熱孔雀石',kind:'chem',at:'heat',T:350,inputs:[['malachite']],out:{cuo:2,co2:1},eq:'Cu2(OH)2CO3 -> 2CuO + H2O + CO2',
  phen:'翠綠色的石頭漸漸變成黑色。',use:'分解反應：一種物質變成三種。黑色的是氧化銅。',note:''},
 {id:'zn_calc',lab:1,name:'加熱菱鋅礦',kind:'chem',at:'heat',T:300,inputs:[['smithsonite']],out:{zno:1,co2:1},eq:'ZnCO3 -> ZnO + CO2',
  phen:'礦石變成白色粉末，並放出氣體。',use:'碳酸鹽受熱分解成金屬氧化物和二氧化碳，和燒貝殼是同一類反應。',note:''},
 {id:'charcoal',name:'悶燒木頭成木炭',kind:'chem',at:'heat',T:300,closed:1,inputs:[['wood']],out:{charcoal:1},eqx:'木頭 —(隔絕空氣加熱)→ 木炭 + 水蒸氣 + 可燃氣體',
  phen:'窯口冒出白煙，窯室裡的木頭變黑、變輕，卻沒有燒成灰。',use:'同樣是加熱木頭：爐膛裡空氣充足，燒成灰；窯室裡隔絕空氣，留下碳。',note:'真實製炭要悶上好幾天。'},
 {id:'calcine',name:'煅燒石灰石（貝殼）',kind:'chem',at:'heat',T:850,defer:['egypt_blue'],inputs:[['caco3']],out:{quicklime:1,co2:1},eq:'CaCO3 -> CaO + CO2',
  phen:'變得更白、更輕、一捏就碎，並放出氣體。',use:'分解反應。人類在一萬年前就會燒石灰來塗牆。',note:'真實需要約 900 °C 持續加熱數小時。'},
 {id:'smelt_sn',name:'木炭還原錫石',kind:'chem',at:'heat',T:1000,inputs:[['cassiterite','charcoal'],['cassiterite','coke'],['cassiterite','coal']],out:{tin:2,co2:1},eq:'SnO2 + C -> Sn + CO2',
  phen:'爐底流出銀白色的液態金屬。',use:'用碳把氧搶走，和煉銅是同一個原理。',note:''},
 {id:'smelt_cu',name:'木炭還原氧化銅',kind:'chem',at:'heat',T:1100,inputs:[['cuo','charcoal'],['cuo','coke'],['cuo','coal']],out:{copper:2,co2:1},eq:'2CuO + C -> 2Cu + CO2',
  phen:'黑色粉末中流出紅色、有金屬光澤的銅！',use:'氧化還原：碳搶走氧化銅的氧（碳被氧化），氧化銅失去氧變成銅（被還原）。',note:'放 1 份氧化銅和 1 份木炭就煉得出來；真正的比例要看反應式：兩份氧化銅才配一份碳。煤焦和煤的主要成分也是碳，一樣可以當還原劑。它們搶氧的能力和木炭差不多，真正的優勢是燒得更熱、更耐壓。'},
 {id:'bronze',name:'熔合銅與錫',kind:'phys',at:'heat',T:950,inputs:[['copper','tin']],out:{bronze:2},eqx:'銅 + 錫 → 青銅（合金）',
  phen:'兩種金屬熔在一起，冷卻後變成金褐色、敲起來很硬的金屬。',use:'合金是混合物，沒有固定的化學式。但性質可以比原本的金屬更好：青銅比銅硬、比銅容易熔鑄。',note:'青銅大約含 10% 的錫。'},
 {id:'smelt_fe',name:'木炭還原赤鐵礦',kind:'chem',at:'heat',T:1200,sulfur:1,defer:['pig_iron'],inputs:[['hematite','charcoal'],['hematite','coke'],['hematite','coal']],out:{sponge:2,co2:1},eq:'2Fe2O3 + 3C -> 4Fe + 3CO2',
  phen:'爐中得到一團灰黑色、海綿狀的鐵塊。',use:'鐵的活性比銅大，更難還原，需要更高的溫度，所以人類晚了三千多年才進入鐵器時代。',note:'高爐裡實際搶走氧的主要是一氧化碳：Fe₂O₃ + 3CO → 2Fe + 3CO₂。'},
 {id:'smelt_fe2',name:'木炭還原磁鐵礦',kind:'chem',at:'heat',T:1200,sulfur:1,defer:['pig_iron'],inputs:[['magnetite','charcoal'],['magnetite','coke'],['magnetite','coal']],out:{sponge:3,co2:1},eq:'Fe3O4 + 2C -> 3Fe + 2CO2',
  phen:'黑色的礦石變成灰黑色的鐵塊。',use:'磁鐵礦和赤鐵礦都是鐵的氧化物，只是鐵和氧的比例不同，都能用碳還原成鐵。',note:'木炭換成煤焦也行。直接用生煤也能把氧搶走，可是煤裡的硫會跟著混進鐵裡。'},
 {id:'glass',name:'熔製玻璃',kind:'chem',at:'heat',T:1000,inputs:[['sand','natron','caco3'],['sand','natron','quicklime'],['quartz','natron','caco3'],['quartz','natron','quicklime']],out:{glass:2},eqx:'石英砂 + 天然鹼 + 石灰石 → 玻璃 + 二氧化碳',
  phen:'沙粒熔成一團發紅的黏稠液體，冷卻後變得透明。',use:'天然鹼讓石英砂的熔點從 1700 °C 降到 1000 °C 左右（助熔劑），石灰讓玻璃不溶於水。',note:'玻璃沒有固定的熔點，是「非晶質」。'},
 {id:'coke',name:'把煤悶成煤焦',kind:'chem',at:'heat',T:1000,closed:1,not:['hematite','magnetite'],inputs:[['coal']],out:{coke:1},eqx:'煤 —(隔絕空氣加熱)→ 煤焦 + 煤氣 + 煤溚（煤焦油）',
  phen:'窯口噴出黃色的濃煙和可以點燃的氣體，有一股刺鼻的臭味。留下來的東西變成銀灰色、佈滿小孔、敲起來鏗鏘作響。',use:'和悶木炭是同一個道理：隔絕空氣加熱，讓硫和容易跑掉的雜質先變成氣體離開，留下幾乎純的碳。跑出來的煤氣後來被拿去點路燈。',note:'1709 年英國的達比用煤焦煉鐵成功。那時英國的森林快被燒木炭砍光了，煤焦讓煉鐵不再受木材限制。中國在宋代就已經用煤焦煉鐵。'},
 {id:'pig_iron',name:'高爐煉鐵',kind:'chem',at:'heat',T:1400,sulfur:1,inputs:[['hematite','coke','caco3'],['hematite','coke','quicklime'],['magnetite','coke','caco3'],['magnetite','coke','quicklime']],out:{pigiron:3,co2:1},eq:'Fe2O3 + 3CO -> 2Fe + 3CO2',
  phen:'爐底流出亮得刺眼的橘白色鐵水，上面浮著一層像玻璃的熔渣。',use:'煤焦先燒成一氧化碳，一氧化碳再把鐵礦裡的氧搶走。溫度高到鐵整個熔化，可以直接流出來鑄造。石灰石負責把礦石裡的泥沙（二氧化矽）變成熔渣浮在上面，和鐵水分開。',note:'流出來的是含碳很多的生鐵。真實歷史上木炭高爐也煉得出生鐵（中國在兩千多年前就會了），但煤焦便宜又堅硬，撐得起更高的爐子；在這座島上，只有煤焦撐得起這麼高的爐子。'},
 {id:'steel',name:'鼓風煉鋼',kind:'chem',at:'heat',T:1500,air:1,fresh:1,not:['coke','charcoal','coal','hematite','magnetite','o2'],inputs:[['pigiron']],out:{steel:1},eq:'C + O2 -> CO2',
  phen:'空氣吹進熔化的生鐵，爐口噴出一大片火花，像放煙火。火花漸漸變少，就是碳快燒完了。',use:'生鐵太脆，是因為裡面的碳太多。鼓進去的空氣裡有氧，碳比鐵更容易和氧結合，先被燒成二氧化碳帶走。剩下含碳量剛好的就是鋼——又硬又韌。',note:'這一爐的爐料裡不能放煤焦：旁邊有碳，鐵裡的碳就燒不掉。中國漢代的「炒鋼」把生鐵加熱攪拌，讓空氣把碳燒掉；1856 年柏賽麥的轉爐直接把空氣吹進鐵水，幾十分鐘就能把幾噸生鐵變成鋼。'},
 {id:'steel_o2',name:'吹氧煉鋼',kind:'chem',at:'heat',T:1500,inputs:[['pigiron','o2']],out:{steel:1},eq:'C + O2 -> CO2',
  phen:'氧氣吹進鐵水，爐口噴出的火花比鼓風時更猛。',use:'用純氧代替空氣，碳燒得更快、更乾淨。',note:'現代煉鋼廠吹的就是純氧。'},
 {id:'cement',name:'燒製水泥',kind:'chem',at:'heat',T:1400,inputs:[['caco3','clay'],['quicklime','clay']],out:{cement:2},eqx:'石灰石 + 黏土 —(1450 °C)→ 水泥 + 二氧化碳',
  phen:'石灰和黏土燒成一顆顆灰黑色的硬塊，磨碎以後是灰色的粉末。',use:'石灰裡的鈣和黏土裡的矽、鋁在高溫下結合成新的化合物（主要是矽酸鈣）。這些化合物遇水會起反應、變硬。',note:'1824 年英國人阿斯普丁發明。因為硬化後的顏色像波特蘭島的石頭，所以叫卜特蘭水泥（也譯成波特蘭水泥）。'},
 {id:'smelt_zn',name:'木炭還原氧化鋅',kind:'chem',at:'heat',T:950,closed:1,needs:'distill',inputs:[['zno','charcoal'],['zno','coke'],['zno','coal']],out:{zinc:2},eq:'ZnO + C -> Zn + CO',
  phen:'爐裡冒出的金屬蒸氣，在冷凝管裡凝成銀灰色的鋅。',use:'鋅在 907 °C 就沸騰，一煉出來就變成蒸氣跑掉，必須冷卻下來才收集得到。蒸氣一碰到空氣又會燒回氧化鋅，所以要在封閉的窯裡煉，不能用鼓風爐。所以鋅比鐵晚了兩千多年才被煉出來。',note:'產生的一氧化碳有毒。'},
 {id:'bread',name:'烤麵包',kind:'chem',at:'heat',T:180,indoor:1,inputs:[['risen']],out:{bread:1},eqx:'發好的麵糰 —(180 °C 以上)→ 麵包',phen:'麵糰表面變成金黃色，飄出香味。',use:'高溫讓澱粉吸水糊化、蛋白質凝固，把氣孔的形狀固定下來；表面的糖和蛋白質反應，產生褐色和香氣。',note:''},
 {id:'boiledegg',name:'把蛋加熱',kind:'chem',at:'heat',T:70,inputs:[['egg']],out:{boiledegg:1},eqx:'蛋白質 —(加熱)→ 凝固',phen:'透明的蛋白變成不透明的白色固體。',use:'蛋白質受熱後形狀改變、互相纏在一起。冷卻也變不回去，所以是化學變化。',note:''},
 {id:'burn_ethanol',name:'酒精燃燒',kind:'chem',at:'heat',T:100,air:1,defer:['ester'],inputs:[['ethanol']],out:{co2:1},eq:'C2H5OH + 3O2 -> 2CO2 + 3H2O',phen:'淡藍色的火焰，幾乎沒有煙。',use:'酒精燈的原理。燃燒完全，所以火焰乾淨。',note:''},
 {id:'burn_h2',name:'氫氣燃燒',kind:'chem',at:'heat',T:300,air:1,defer:['burn_h2_o2','h2_cl2','h2_cuo','h2_fe'],inputs:[['h2']],out:{water:1},eq:'2H2 + O2 -> 2H2O',phen:'「啵！」一聲爆鳴，杯壁上出現水珠。',use:'氫和氧化合變成水——所以水不是元素，是化合物。',note:'氫氣和空氣混合遇火會爆炸，現實中只能用極少量做爆鳴測試。'},
 {id:'burn_c',lab:1,name:'木炭在氧氣中燃燒',kind:'chem',at:'heat',T:300,inputs:[['charcoal','o2'],['coke','o2'],['coal','o2']],out:{co2:1},eq:'C + O2 -> CO2',phen:'木炭在純氧中發出耀眼的白光！',use:'氧氣濃度越高，燃燒越劇烈。',note:''},
 {id:'cu_o2',lab:1,name:'銅在氧氣中加熱',kind:'chem',at:'heat',T:300,inputs:[['copper','o2']],out:{cuo:1},eq:'2Cu + O2 -> 2CuO',phen:'紅色的銅表面變黑。',use:'金屬的氧化。黑色的氧化銅可以再用木炭還原回銅。',note:''},
 {id:'fe_o2',lab:1,name:'鐵在氧氣中燃燒',kind:'chem',at:'heat',T:500,fresh:1,inputs:[['iron','o2'],['sponge','o2'],['steel','o2']],out:{magnetite:1},eq:'3Fe + 2O2 -> Fe3O4',phen:'火星四射！留下黑色的固體。',use:'鐵在純氧中可以燃燒，產物是四氧化三鐵——和磁鐵礦是同一種物質。',note:'把鋼絲絨點著了伸進氧氣瓶，會燒得像仙女棒一樣火花四射。'},
 /* ===== 蒸餾器 ===== */
 {id:'distill_wine',name:'蒸餾酒',kind:'phys',at:'still',T:78,inputs:[['wine'],['grapewine']],out:{ethanol:1},eqx:'酒 → 酒精蒸氣 → 凝結成酒精',phen:'還沒到水的沸點，就有透明液體滴進接收瓶，一點就著。',use:'酒精的沸點（78 °C）比水（100 °C）低，會先被蒸出來。',note:''},
 {id:'distill_sea',name:'蒸餾海水',kind:'phys',at:'still',T:100,inputs:[['seawater']],out:{water:1,salt:1},eqx:'海水 → 水蒸氣 → 凝結成淡水',phen:'燒瓶裡的海水沸騰，冷凝管另一端滴出清澈的水，嚐起來不鹹。',use:'利用沸點不同來分離混合物：水先變成氣體跑出去，鹽留在原地。',note:''},
 {id:'hcl',name:'食鹽加硫酸製鹽酸',kind:'chem',at:'still',T:150,inputs:[['salt','h2so4']],out:{hcl:1},eq:'NaCl + H2SO4 -> NaHSO4 + HCl',phen:'冒出刺鼻的白霧，通入水中就成了鹽酸。',use:'「鹽酸」這個名字，就是因為它是從食鹽做出來的酸。',note:'氯化氫氣體有強烈刺激性。'},
 {id:'h2so4',name:'乾餾綠礬製硫酸',kind:'chem',at:'still',T:480,inputs:[['vitriol','water']],out:{h2so4:1,hematite:1},eq:'2FeSO4 + H2O -> Fe2O3 + SO2 + H2SO4',
  phen:'藍綠色的晶體變白、再變成紅褐色粉末；冷凝管滴出油狀的液體，還有刺鼻的氣味。',use:'這是八世紀煉金術士發現的方法，硫酸因此被叫做「礬油」。留下的紅色粉末就是三氧化二鐵。',note:'二氧化硫有毒、有刺激性。現代工業改用硫磺和接觸法製硫酸。'},
 /* ===== 實驗桌 ===== */
 {id:'slake',name:'生石灰加水',kind:'chem',at:'table',hot:1,inputs:[['quicklime','water']],out:{slaked:1},eq:'CaO + H2O -> Ca(OH)2',phen:'嘶嘶作響、冒出水蒸氣，塊狀裂開成白色粉末——好燙！',use:'化合反應，而且放熱。加熱式便當、食品乾燥劑都利用了它。',note:'現實中會燙傷，不能用手碰。'},
 {id:'limewater',name:'配製澄清石灰水',kind:'phys',at:'table',inputs:[['slaked','water']],out:{limewater:1},eqx:'熟石灰 + 水 → 澄清石灰水（溶解）',phen:'攪拌後液體混濁，靜置後取上層澄清液。',use:'氫氧化鈣只微溶於水，所以要取上層澄清的部分。',note:''},
 {id:'breath',name:'對石灰水吹氣',kind:'chem',at:'table',ppt:1,inputs:[['limewater']],out:{caco3:1},eq:'Ca(OH)2 + CO2 -> CaCO3 + H2O',phen:'用一根空心的草莖，對著澄清的石灰水慢慢吹氣。吹著吹著，水變得白白濁濁的。',use:'你呼出來的氣體裡有二氧化碳，它和石灰水反應，生成不溶於水的碳酸鈣——和貝殼、石灰石是同一種東西。',note:'燒石灰石時從爐口散掉的，也是二氧化碳。吸進去的空氣裡很少，呼出來的卻變多了：身體裡也在進行某種「燃燒」。'},
 {id:'limewater_co2',name:'二氧化碳通入石灰水',kind:'chem',at:'table',ppt:1,inputs:[['limewater','co2']],out:{caco3:1},eq:'Ca(OH)2 + CO2 -> CaCO3 + H2O',phen:'澄清的石灰水變成白色混濁！',use:'這是檢驗二氧化碳的方法。白色沉澱就是碳酸鈣——和貝殼是同一種物質，繞了一圈又回來了。',note:''},
 {id:'mortar',name:'調製灰泥',kind:'phys',at:'table',inputs:[['slaked','sand','water'],['quicklime','sand','water']],out:{mortar:2},eqx:'熟石灰 + 石英砂 + 水 → 灰泥（混合）',phen:'攪成黏稠的灰白色泥漿。',use:'調的時候只是混合。但抹到牆上之後，熟石灰會吸收空氣中的二氧化碳，慢慢變回堅硬的碳酸鈣——那就是化學變化了。',note:'羅馬人和古代中國的城牆都用它。'},
 {id:'crush',name:'把石英敲碎',kind:'phys',at:'table',inputs:[['quartz']],out:{sand:2},eqx:'石英 → 石英砂（敲碎）',phen:'透明的晶體碎成一堆白色的細砂。',use:'只是顆粒變小，成分還是二氧化矽——沒有產生新物質，這是物理變化。',note:''},
 {id:'forge',name:'鍛打海綿鐵',kind:'phys',at:'table',n:{sponge:2},inputs:[['sponge']],out:{iron:1},eqx:'海綿鐵 —(燒紅、反覆鍛打)→ 熟鐵 + 擠出來的爐渣',phen:'趁海綿鐵還燒得通紅，放在石砧上用力敲。每敲一下，就有火星和黑色的爐渣噴出來；鐵塊越打越小、越打越結實。',use:'爐子的溫度不夠讓鐵熔化，鐵和爐渣混成一團多孔的海綿。把它燒紅反覆鍛打，爐渣被擠出來，鐵被壓成緻密的一塊，才成為能用的熟鐵。兩塊海綿鐵只打得出一塊。',note:'世界上大多數地方，最早的鐵都是這樣一鎚一鎚打出來的。中國很早就把爐子蓋高、把風鼓足，讓鐵熔成鐵水直接流出來，走上了另一條路。'},
 {id:'concrete',name:'拌混凝土',kind:'chem',at:'table',hot:1,inputs:[['cement','sand','water']],out:{concrete:2},eqx:'水泥 + 水 → 水合矽酸鈣（硬化）',phen:'灰色的泥漿慢慢變稠、發熱，最後硬得像石頭，再泡水也不會散。',use:'水泥不是「乾了」才變硬，而是和水發生化學反應（水化），所以在水裡也能凝固。這和灰泥不一樣——灰泥是靠吸收空氣中的二氧化碳。',note:'反應會放熱。大型水壩灌漿時，還得埋冷卻水管幫它降溫。'},
 {id:'flour',name:'把穀物磨成粉',kind:'phys',at:'table',inputs:[['grain']],out:{flour:1},eqx:'穀物 → 麵粉（磨碎）',phen:'穀粒在石頭上磨成白色的細粉。',use:'只是顆粒變小，成分沒有變——物理變化。',note:''},
 {id:'dough',name:'揉麵糰',kind:'phys',at:'table',inputs:[['flour','water']],out:{dough:1},eqx:'麵粉 + 水 → 麵糰',phen:'粉和水揉成一團有彈性的麵糰。',use:'麵粉裡的蛋白質吸水後互相拉在一起，形成有彈性的網（麵筋）。',note:''},
 {id:'rise',name:'麵糰發酵',kind:'chem',at:'table',indoor:1,clean:1,inputs:[['dough']],out:{risen:1,co2:1},eq:'C6H12O6 -> 2C2H5OH + 2CO2',phen:'麵糰放著放著，脹成兩倍大，切開來裡面都是小洞。',use:'空氣裡的酵母菌吃掉麵糰裡的糖，放出二氧化碳，氣體被麵筋包住，就把麵糰撐大了。和釀酒是同一個反應。',note:'產生的少量酒精在烤的時候會蒸發掉。'},
 {id:'vinegar',name:'酒變成醋',kind:'chem',at:'table',indoor:1,clean:1,inputs:[['wine'],['grapewine']],out:{vinegar:1},eq:'C2H5OH + O2 -> CH3COOH + H2O',phen:'沒蓋好的酒放了幾天，聞起來變酸了。',use:'空氣中的醋酸菌讓酒精和氧氣反應，變成醋酸。這是人類最早得到的酸。',note:'現實中要等上好幾天。'},
 {id:'ind_vinegar',name:'指示劑檢驗醋',kind:'chem',at:'table',col:'#c8508f',inputs:[['indicator','vinegar']],out:{dye_pink:1},eqx:'紫色 → 粉紅色（弱酸性）',phen:'紫色的指示劑變成粉紅色。',use:'醋是弱酸，顏色變化介於碳酸水和硫酸之間。',note:'這杯粉紅色的汁液，也可以拿來染布。'},
 {id:'caco3_vinegar',name:'貝殼泡醋',kind:'chem',at:'table',inputs:[['caco3','vinegar']],out:{co2:1},eq:'CaCO3 + 2CH3COOH -> Ca(CH3COO)2 + H2O + CO2',phen:'貝殼表面慢慢冒出細小的氣泡。',use:'醋雖然是弱酸，一樣能和碳酸鈣反應放出二氧化碳，只是比鹽酸慢得多。',note:''},
 {id:'egg_vinegar',name:'雞蛋泡醋',kind:'chem',at:'table',inputs:[['egg','vinegar']],out:{co2:1},eq:'CaCO3 + 2CH3COOH -> Ca(CH3COO)2 + H2O + CO2',phen:'蛋殼冒著泡慢慢消失，最後剩下一顆軟軟的、半透明的「無殼蛋」。',use:'蛋殼是碳酸鈣，會被醋溶掉；裡面那層薄膜不是碳酸鈣，所以留了下來。',note:'現實中要泡一兩天。'},
 {id:'curd',name:'牛奶加酸',kind:'chem',at:'table',ppt:1,inputs:[['milk','vinegar'],['milk','hcl']],out:{curd:1},eqx:'牛奶裡的蛋白質 + 酸 → 凝固',phen:'牛奶裡出現一團一團白色的凝塊，剩下的水變得清清的。',use:'牛奶裡的蛋白質（酪蛋白）遇到酸，形狀會改變、互相黏在一起沉下來。把凝塊瀝乾就是最簡單的起司。',note:'換成鹽酸也一樣。胃酸就是鹽酸，所以喝下去的牛奶，到了胃裡也會先凝成一塊一塊。'},
 {id:'compost',name:'堆肥',kind:'chem',at:'table',inputs:[['fiber','water'],['cabbage','water']],out:{compost:1},eqx:'植物殘渣 —(微生物分解)→ 腐植質 + 二氧化碳',phen:'草葉堆在一起澆了水，慢慢發熱、變黑、變鬆，聞起來像森林裡的土。',use:'微生物把植物分解成植物能再吸收的養分。分解會放熱，所以堆肥堆的中心是燙的。',note:'現實中要幾個星期到幾個月。'},
 {id:'carbonic',name:'二氧化碳溶於水',kind:'chem',at:'table',inputs:[['co2','water']],out:{carbonic:1},eq:'CO2 + H2O -> H2CO3',phen:'氣體溶進水裡，外觀沒有明顯變化。',use:'汽水的原理。看不出來的變化，可以用指示劑檢驗。',note:'真實情況下只有一小部分二氧化碳會變成碳酸。'},
 {id:'neutral',name:'碳酸水加石灰水',kind:'chem',at:'table',ppt:1,inputs:[['carbonic','limewater']],out:{caco3:1},eq:'H2CO3 + Ca(OH)2 -> CaCO3 + 2H2O',phen:'混合後產生白色混濁。',use:'酸鹼中和：酸 + 鹼 → 鹽類 + 水。這裡的「鹽類」是難溶的碳酸鈣。',note:''},
 {id:'ind_base',name:'指示劑檢驗石灰水',kind:'chem',at:'table',col:'#3fa35a',inputs:[['indicator','limewater'],['indicator','slaked'],['indicator','quicklime']],out:{},eqx:'紫色 → 綠色（鹼性）',phen:'紫色的指示劑變成綠色！',use:'石灰水是鹼性溶液。',note:''},
 {id:'ind_lye',name:'指示劑檢驗草木灰水',kind:'chem',at:'table',col:'#3f9a8a',inputs:[['indicator','lye']],out:{},eqx:'紫色 → 藍綠色（鹼性）',phen:'紫色的指示劑變成藍綠色。',use:'草木灰水是鹼性的，所以古人用它洗衣服。',note:''},
 {id:'ind_acid',name:'指示劑檢驗碳酸水',kind:'chem',at:'table',col:'#b0457f',inputs:[['indicator','carbonic']],out:{},eqx:'紫色 → 紫紅色（弱酸性）',phen:'紫色的指示劑偏向紫紅色。',use:'碳酸是弱酸，顏色只改變一點點。',note:''},
 {id:'ind_koh',name:'指示劑檢驗強鹼',kind:'chem',at:'table',col:'#b7c23a',inputs:[['indicator','koh'],['indicator','naoh']],out:{},eqx:'紫色 → 黃綠色（強鹼性）',phen:'紫色的指示劑變成黃綠色！',use:'強鹼讓顏色變化得比石灰水更明顯。',note:''},
 {id:'ind_h2so4',name:'指示劑檢驗強酸',kind:'chem',at:'table',col:'#e0393e',inputs:[['indicator','h2so4'],['indicator','hcl']],out:{},eqx:'紫色 → 紅色（強酸性）',phen:'紫色的指示劑變成鮮紅色！',use:'強酸讓指示劑變成紅色。',note:''},
 {id:'lye',name:'草木灰泡水',kind:'phys',at:'table',inputs:[['ash','water']],out:{lye:1},eqx:'草木灰 + 水 → 草木灰水（溶解、過濾）',phen:'灰沉到底部，上層的水略帶黃色，摸起來滑滑的。',use:'灰裡的碳酸鉀溶進水裡，不溶的雜質留下來。',note:''},
 {id:'causticize',name:'草木灰水加石灰水',kind:'chem',at:'table',ppt:1,inputs:[['lye','limewater'],['lye','slaked'],['ash','limewater'],['ash','slaked','water']],out:{koh:1,caco3:1},eq:'K2CO3 + Ca(OH)2 -> 2KOH + CaCO3',phen:'混合後出現白色沉澱，上層液體摸起來更滑，腐蝕性也更強。',use:'沉澱是碳酸鈣；留在水裡的氫氧化鉀是比原來強得多的鹼。這是古人製造強鹼的方法。',note:'氫氧化鉀有腐蝕性。'},
 {id:'juice',name:'榨甘蔗汁',kind:'phys',at:'table',inputs:[['sugarcane','water']],out:{juice:1},eqx:'甘蔗 + 水 → 糖水（溶解）',phen:'得到一罐甜甜的黃綠色汁液。',use:'糖溶在水裡，形成溶液。',note:''},
 {id:'ferment',name:'糖水發酵',kind:'chem',at:'table',indoor:1,clean:1,inputs:[['juice']],out:{wine:1,co2:1},eq:'C6H12O6 -> 2C2H5OH + 2CO2',phen:'靜置幾天，液面不斷冒出小氣泡，聞起來有酒味。',use:'空氣中的酵母菌把糖分解成酒精和二氧化碳。',note:'甘蔗裡的蔗糖會先被分解成葡萄糖和果糖（都是 C₆H₁₂O₆）再發酵。現實中要等上好幾天。'},
 {id:'caco3_hcl',name:'石灰石加鹽酸',kind:'chem',at:'table',inputs:[['caco3','hcl'],['caco3','acidlake']],out:{co2:1},eq:'CaCO3 + 2HCl -> CaCl2 + H2O + CO2',phen:'石頭表面冒出大量氣泡，慢慢變小。',use:'碳酸鹽遇到酸會放出二氧化碳。這也是實驗室製造二氧化碳的方法。',note:''},
 {id:'cuo_acid',name:'氧化銅加稀硫酸',kind:'chem',at:'table',inputs:[['cuo','h2so4']],out:{cuso4:1},eq:'CuO + H2SO4 -> CuSO4 + H2O',phen:'黑色粉末消失，溶液變成漂亮的藍色！',use:'金屬氧化物 + 酸 → 鹽類 + 水。藍色來自銅離子。',note:'稍微加熱會反應得更快。'},
 {id:'fe_cuso4',name:'鐵放進硫酸銅溶液',kind:'chem',at:'table',col:'#bfe0c8',inputs:[['iron','cuso4'],['sponge','cuso4'],['pigiron','cuso4'],['steel','cuso4']],out:{copper:1,vitriol:1},eq:'Fe + CuSO4 -> FeSO4 + Cu',phen:'鐵的表面長出一層紅色的銅，藍色溶液漸漸變成淺綠色。',use:'鐵的活性比銅大，把銅從溶液裡「趕」了出來。古人叫它「膽水煉銅」。',note:''},
 {id:'cu_hot_acid',name:'銅加硫酸加熱',kind:'chem',at:'heat',T:200,pot:1,inputs:[['copper','h2so4']],out:{cuso4:1},eq:'Cu + 2H2SO4 -> CuSO4 + SO2 + 2H2O',
  phen:'一開始什麼事也沒有。水越煮越少，酸越來越濃，銅片表面開始冒出刺鼻的氣體，溶液慢慢變成藍色。',use:'冷的稀硫酸拿銅沒辦法；但加熱把水趕走以後，又濃又熱的硫酸能直接把銅氧化，生成硫酸銅，同時放出二氧化硫。',note:'這和「金屬把酸裡的氫趕出來」是不同的反應——冒出來的不是氫氣，是有毒的二氧化硫。現實中必須在通風櫥裡做。'},
 {id:'actcarbon',name:'用水蒸氣活化木炭',kind:'chem',at:'heat',T:800,closed:1,inputs:[['charcoal','water']],out:{actcarbon:1},eq:'C + H2O -> CO + H2',phen:'悶在窯室裡的木炭被滾燙的水蒸氣一點一點「蛀」掉，剩下的部分佈滿了看不見的小孔，變得又輕又脆。',use:'高溫的水蒸氣會和碳反應，把一部分的碳變成氣體帶走。留下來的碳像海綿一樣全是孔洞——一小撮的表面積就有好幾座籃球場大，能把氣體和雜質牢牢吸在表面。',note:'這叫「吸附」，是物理變化。淨水器、口罩、冰箱除臭劑裡的黑色顆粒，都是活性碳。'},
 {id:'obs_actc_cold',name:'溫度不夠的木炭和水',kind:'obs',at:'heat',T:150,failOf:'actcarbon',lose:['water'],inputs:[['charcoal','water']],out:{},eqx:'（水只是蒸發了）',phen:'水燒乾了，木炭還是原來的木炭。',use:'水蒸氣要夠燙，才咬得動碳。',note:''},
 {id:'filament',name:'把纖維悶成碳絲',kind:'chem',at:'heat',T:800,closed:1,needs:'pottery',inputs:[['fiber']],out:{filament:1},eqx:'植物纖維 —(隔絕空氣加熱)→ 碳絲 + 水蒸氣 + 可燃氣體',phen:'把纖維埋在炭粉裡、封進有蓋的陶罐再燒。細細的纖維沒有燒掉，而是整條變黑、變硬，還保持著原來的形狀。',use:'和悶木炭是同一件事，只是要燒得更熱，碳絲才導得了電：沒有氧氣，纖維裡的氫和氧先跑掉，留下一條細細的碳。碳能導電，又耐高溫，是最早的燈絲。',note:'愛迪生試了六千多種材料，最後用的是日本京都的竹子悶成的碳絲，可以亮一千多個小時。'},
 {id:'lens',name:'把玻璃磨成透鏡',kind:'phys',at:'table',inputs:[['glass','sand']],out:{lens:1},eqx:'玻璃 —(用細沙研磨)→ 透鏡',phen:'玻璃片在沾濕的細沙上一圈一圈地磨。磨了很久很久，中間厚、邊緣薄，對著太陽能把光聚成一個亮點。',use:'石英砂比玻璃硬，所以磨得動玻璃。光從空氣進到玻璃會折射；把玻璃磨成弧面，就能讓光線往中間集中。',note:'十七世紀的磨鏡師傅磨一片好透鏡要好幾天。'},
 {id:'rochelle',name:'製作酒石晶體',kind:'chem',at:'heat',T:80,pot:1,inputs:[['tartar','natron','water'],['tartar','sodawater'],['tartar','naoh']],out:{rochelle:1},eqx:'酒石（酒石酸氫鉀）+ 含鈉的鹼（碳酸鈉或氫氧化鈉）→ 酒石酸鉀鈉',phen:'酒石在溫熱的鹼水裡冒著細泡溶掉了。放涼以後，杯底慢慢長出一顆透明的大晶體。',use:'酒石是一種酸式鹽，遇到碳酸鈉會冒二氧化碳，生成更容易溶解、也更容易長成大晶體的酒石酸鉀鈉。這種晶體一被擠壓就產生電，一通電就振動。',note:'這叫「壓電效應」。早期的麥克風、耳機和唱針，用的就是這種晶體。'},
 {id:'caramel',name:'把糖水熬成焦糖',kind:'chem',at:'heat',T:170,pot:1,inputs:[['juice']],out:{caramel:1},eqx:'蔗糖 —(約 170 °C)→ 焦糖 + 水',phen:'水先煮乾，糖漿從透明變成金黃、再變成深褐色，冒出又甜又苦的香氣。',use:'糖受熱到一百七十度左右會分解、互相結合，變成幾百種有顏色、有香氣的新物質。這是化學變化——焦糖再也變不回白糖。',note:'再燒下去就只剩黑色的碳了：糖是碳、氫、氧組成的。'},
 {id:'cola',name:'調一瓶可樂',kind:'phys',at:'table',inputs:[['caramel','carbonic']],out:{cola:1},eqx:'焦糖 + 碳酸水 → 可樂（混合）',phen:'褐色的糖漿在冒泡的水裡化開。喝一口——氣泡在舌頭上炸開，甜中帶一點苦。',use:'汽水的「氣」就是溶在水裡的二氧化碳。打開瓶子壓力變小，二氧化碳就跑出來。',note:'真正的可樂還加了磷酸和香料。配方是商業機密。'},
 {id:'unslake',lab:1,name:'加熱熟石灰',kind:'chem',at:'heat',T:520,inputs:[['slaked']],out:{quicklime:1},eq:'Ca(OH)2 -> CaO + H2O',phen:'白色粉末冒出水氣，變得更乾、更輕。',use:'熟石灰加熱到五百多度會把水吐出來，變回生石灰。加水變熟石灰、加熱變回生石灰——這個反應可以來回走。',note:'所以灰泥砌的爐子，內壁其實一直在失水、吸水之間循環。'},
 {id:'dry_lime',name:'煮乾石灰水',kind:'phys',at:'heat',T:100,pot:1,not:['oil'],inputs:[['limewater']],out:{slaked:1},eqx:'澄清石灰水 → 水蒸氣 + 熟石灰（析出）',phen:'水煮乾了，鍋底留下一層薄薄的白色粉末。',use:'石灰水是熟石灰溶在水裡。把水趕走，溶質就留下來——和煮海水得到食鹽是同一個道理。',note:'氫氧化鈣很難溶，所以留下來的粉末只有一點點。'},
 {id:'roast_vitriol',name:'在火上直接燒綠礬',kind:'chem',at:'heat',T:480,inputs:[['vitriol']],out:{hematite:1},eqx:'硫酸亞鐵 —(加熱)→ 氧化鐵 + 二氧化硫 + 三氧化硫',phen:'藍綠色的晶體先變白，再變成紅褐色的粉末，同時冒出嗆鼻的白煙，一下就散掉了。',use:'綠礬受熱分解，留下的紅色粉末是氧化鐵（鐵紅），和赤鐵礦是同一種東西。真正值錢的是那陣白煙——可惜在敞開的火上，它全跑掉了。',note:'如果能把那陣煙接住、讓它溶進水裡呢？'},
 {id:'carb_acid',name:'碳酸鹽遇到酸',kind:'chem',at:'table',inputs:[['natron','vinegar'],['natron','hcl'],['natron','h2so4'],['lye','vinegar'],['lye','hcl'],['lye','h2so4'],['sodawater','vinegar'],['sodawater','hcl'],['sodawater','h2so4'],['ash','vinegar'],['ash','hcl'],['ash','h2so4'],['natron','h2so3'],['sodawater','h2so3'],['lye','h2so3'],['natron','acidlake'],['lye','acidlake'],['ash','acidlake']],out:{co2:1},eqx:'碳酸鹽 + 酸 → 鹽類 + 水 + 二氧化碳',phen:'一碰到酸就嘶嘶作響，冒出大量氣泡。',use:'天然鹼和鹼湖水裡是碳酸鈉，草木灰和草木灰水裡是碳酸鉀，貝殼是碳酸鈣——名字裡有「碳酸」的，遇到酸都會放出二氧化碳。',note:'這是檢驗碳酸鹽最簡單的方法。'},
 {id:'obs_caco3_h2so4',name:'石灰石加稀硫酸',kind:'obs',at:'table',inputs:[['caco3','h2so4']],out:{},eqx:'CaCO₃ + H₂SO₄ → CaSO₄（微溶，包住表面）+ H₂O + CO₂',phen:'冒了幾個氣泡，很快就停了。石頭表面蓋上一層白白的東西。',use:'反應生成的硫酸鈣很難溶於水，像一層殼包住石灰石，酸碰不到裡面，反應就停了。換成鹽酸或醋就不會這樣。',note:'所以實驗室製二氧化碳用的是鹽酸，不用硫酸。'},
 {id:'neutral3',name:'酸鹼中和',kind:'chem',at:'table',hot:1,inputs:[['h2so4','limewater'],['hcl','limewater'],['vinegar','limewater'],['h2so4','koh'],['hcl','koh'],['vinegar','koh'],['h2so4','naoh'],['vinegar','naoh'],['slaked','h2so4'],['slaked','hcl'],['slaked','vinegar'],['quicklime','hcl'],['quicklime','h2so4'],['quicklime','vinegar'],['h2so3','naoh'],['h2so3','koh'],['acidlake','naoh'],['acidlake','koh'],['acidlake','limewater'],['acidlake','slaked']],out:{},eqx:'酸 + 鹼 → 鹽類 + 水',phen:'兩種液體倒在一起，杯子微微發熱。看起來還是一杯水，但酸不再酸、鹼不再滑了。',use:'酸和鹼會互相抵消，生成鹽類和水，並放出熱。先滴幾滴紫色高麗菜指示劑再混合，可以看到顏色一路變回紫色。',note:'硫酸加石灰水會出現白色混濁，那是難溶的硫酸鈣（石膏）。'},
 {id:'metal_hcl',name:'金屬與稀鹽酸',kind:'chem',at:'table',inputs:[['iron','hcl'],['sponge','hcl'],['zinc','hcl'],['pigiron','hcl'],['steel','hcl'],['tin','hcl'],['iron','acidlake'],['sponge','acidlake'],['pigiron','acidlake'],['zinc','acidlake']],out:{h2:1},eqx:'活性大的金屬 + 鹽酸 → 金屬的氯化物 + 氫氣',phen:'金屬表面冒出氣泡，慢慢變小。鋅冒得比鐵快得多。',use:'和稀硫酸一樣，鹽酸裡的氫也會被活性比氫大的金屬趕出來。',note:'錫也會冒泡，只是比鐵慢。銅放進鹽酸裡，一樣沒有動靜。'},
 {id:'mal_acid',name:'孔雀石加稀硫酸',kind:'chem',at:'table',inputs:[['malachite','h2so4']],out:{cuso4:2,co2:1},eq:'Cu2(OH)2CO3 + 2H2SO4 -> 2CuSO4 + CO2 + 3H2O',phen:'綠色的石頭冒著氣泡溶進酸裡，溶液變成漂亮的藍色。',use:'孔雀石是鹼式碳酸銅：有「碳酸」，所以遇酸冒二氧化碳；有銅，所以溶液變藍。不必先燒成氧化銅，酸可以直接把銅「泡」出來。',note:'現代的銅礦場有一大部分就是用酸把銅從礦石裡溶出來，再用電把銅鍍回來。'},
 {id:'obs_ash_heat',name:'把草木灰再燒一次',kind:'obs',at:'heat',T:600,alone:1,inputs:[['ash']],out:{},eqx:'（碳酸鉀很耐熱，沒有分解）',phen:'灰還是灰。燒得通紅，冷了以後一點也沒變。',use:'草木灰的主要成分是碳酸鉀。同樣是碳酸鹽，貝殼裡的碳酸鈣八百多度就分解了，碳酸鉀卻要到一千兩百度以上——不是每一種碳酸鹽都燒得動。',note:'天然鹼（碳酸鈉）也一樣耐熱。'},
 {id:'obs_seawater',name:'用海水代替淡水',kind:'obs',at:'none',inputs:[],out:{},eqx:'（反應照樣發生，但鹽留在成品裡）',phen:'看起來和用淡水做的差不多。可是乾了以後，表面浮出一層白白的鹽霜，摸起來潮潮的。',use:'海水每一百份裡大約有三份半的鹽。水參加反應或蒸發以後，鹽全留在成品裡：灰泥會吸收濕氣、變得鬆散，溶液不純，吃的東西鹹得不能入口。',note:'生石灰加海水一樣會發熱變成熟石灰，只是裡面混了鹽，不能用了。化學實驗講究「純」，就是這個原因。'},
 {id:'fe_acid',name:'鐵加稀硫酸',kind:'chem',at:'table',col:'#cfe6d0',inputs:[['iron','h2so4'],['sponge','h2so4'],['pigiron','h2so4'],['steel','h2so4']],out:{vitriol:1,h2:1},eq:'Fe + H2SO4 -> FeSO4 + H2',phen:'鐵的表面冒出氣泡，溶液變成淺綠色。',use:'活性大的金屬能把酸裡的氫趕出來，變成氫氣。',note:'1766 年卡文迪西就是這樣發現氫氣的。'},
 {id:'zn_acid',name:'鋅加稀硫酸',kind:'chem',at:'table',inputs:[['zinc','h2so4']],out:{znso4:1,h2:1},eq:'Zn + H2SO4 -> ZnSO4 + H2',phen:'鋅的表面劇烈冒泡，比鐵快得多。',use:'鋅的活性比鐵更大，所以反應更快。實驗室常用這個方法製造氫氣。',note:''},
 {id:'zn_cuso4',name:'鋅放進硫酸銅溶液',kind:'chem',at:'table',inputs:[['zinc','cuso4']],out:{copper:1,znso4:1},eq:'Zn + CuSO4 -> ZnSO4 + Cu',phen:'鋅的表面長出紅色的銅，藍色溶液褪成無色。',use:'鋅的活性比銅大。金屬活性：鋅 > 鐵 > 銅。',note:''},
 {id:'brine',name:'配製食鹽水',kind:'phys',at:'table',inputs:[['salt','water']],out:{brine:1},eqx:'食鹽 + 水 → 食鹽水（溶解）',phen:'白色晶體消失在水中。',use:'食鹽在水中解離成鈉離子和氯離子，所以能導電，是電解質。',note:''},
 {id:'neutral2',name:'鹽酸加氫氧化鈉',kind:'chem',at:'table',hot:1,inputs:[['hcl','naoh']],out:{salt:1},eq:'HCl + NaOH -> NaCl + H2O',phen:'混合後溫度上升，把水蒸乾，留下白色晶體——是食鹽。',use:'酸鹼中和：酸 + 鹼 → 鹽類 + 水，並且放熱。兩種有腐蝕性的東西，變成了可以吃的鹽。',note:''},
 {id:'clwater',name:'氯氣溶進水裡',kind:'chem',at:'table',inputs:[['cl2','water']],out:{clwater:1},eq:'Cl2 + H2O -> HCl + HClO',phen:'黃綠色的氣體慢慢溶進水裡，水變成淡淡的黃綠色，聞起來像游泳池。',use:'氯氣有一部分和水反應，變成鹽酸和次氯酸。這個反應可以倒回去，所以水裡同時有氯氣、鹽酸和次氯酸。次氯酸能漂白、能殺菌。',note:'自來水加氯消毒，就是利用這個反應。'},
 {id:'ind_clwater',name:'指示劑遇到氯水',kind:'chem',at:'table',col:'#f2efe6',inputs:[['indicator','clwater'],['indicator','bleach'],['indicator','cl2']],out:{},eqx:'先變色，接著褪成無色',phen:'紫色的汁液先變了色，幾秒鐘後顏色越來越淡，最後幾乎變成透明的水。',use:'一般的酸或鹼只會讓指示劑「變色」，換個酸鹼就能變回來。次氯酸卻是把色素分子拆壞了，顏色再也回不來——這就是「漂白」。',note:'所以用氯水或漂白水測酸鹼，是測不準的。'},
 {id:'bleach',name:'製作漂白水',kind:'chem',at:'table',inputs:[['cl2','naoh'],['clwater','naoh']],out:{bleach:1},eq:'Cl2 + 2NaOH -> NaClO + NaCl + H2O',phen:'黃綠色的氣體通進氫氧化鈉溶液，顏色消失了，溶液帶著一股熟悉的消毒水味。',use:'氯氣和鹼反應，生成次氯酸鈉，就是家用漂白水的主要成分。電解食鹽水正好同時得到氯氣和氫氧化鈉——兩個產物湊在一起，就是一瓶漂白水。',note:'回屋裡用它消毒發酵罐，比洗手更能防止雜菌汙染。'},
 {id:'bleach_acid',name:'漂白水遇到酸',kind:'chem',at:'table',inputs:[['bleach','hcl'],['bleach','vinegar'],['bleach','h2so4'],['bleach','acidlake']],out:{cl2:1},eq:'NaClO + 2HCl -> NaCl + Cl2 + H2O',phen:'溶液冒出氣泡，一股刺鼻的黃綠色氣體湧了出來！',use:'漂白水碰到酸，次氯酸根會變回氯氣跑出來。氯氣有毒，吸進去會傷害呼吸道。',note:'⚠️ 家裡的漂白水絕對不能和浴廁清潔劑（含鹽酸）混用，每年都有人因此中毒。'},
 /* ===== v2.19 補齊的反應 ===== */
 {id:'causticize_na',name:'天然鹼加石灰水',kind:'chem',at:'table',ppt:1,inputs:[['natron','limewater'],['sodawater','limewater'],['natron','slaked','water'],['sodawater','slaked']],out:{naoh:1,caco3:1},eq:'Na2CO3 + Ca(OH)2 -> 2NaOH + CaCO3',phen:'混合後出現白色沉澱，上層的液體摸起來更滑，腐蝕性也更強。',use:'和草木灰水加石灰水是同一個反應，只是把鉀換成鈉：沉下去的是碳酸鈣，留在水裡的是氫氧化鈉。十九世紀的工廠就是這樣把蘇打變成燒鹼，後來才改用電解食鹽水。',note:'氫氧化鈉有強腐蝕性，現實中要戴手套和護目鏡。'},
 {id:'ore_acid',name:'碳酸鹽礦石遇到酸',kind:'chem',at:'table',inputs:[['malachite','hcl'],['malachite','vinegar'],['smithsonite','hcl'],['smithsonite','vinegar'],['egg','hcl'],['egg','acidlake']],out:{co2:1},eqx:'碳酸鹽 + 酸 → 鹽類 + 水 + 二氧化碳',phen:'表面冒出一串串氣泡。泡孔雀石的那杯，溶液染成了藍綠色。',use:'孔雀石、菱鋅礦、蛋殼，成分裡都有「碳酸」，遇到酸都會放出二氧化碳。銅的化合物溶在水裡，大多帶著藍綠色。',note:'用醋的話冒得慢很多——醋是弱酸。'},
 {id:'smith_acid',name:'菱鋅礦加稀硫酸',kind:'chem',at:'table',inputs:[['smithsonite','h2so4']],out:{znso4:1,co2:1},eq:'ZnCO3 + H2SO4 -> ZnSO4 + H2O + CO2',phen:'礦石冒著氣泡溶進酸裡，留下一杯無色的溶液。',use:'不必先把鋅煉出來，酸就能直接把礦石裡的鋅溶出來，得到硫酸鋅。',note:'現代的鋅大多是這樣先溶成硫酸鋅，再用電把鋅鍍出來。'},
 {id:'zno_acid',name:'氧化鋅加稀硫酸',kind:'chem',at:'table',inputs:[['zno','h2so4']],out:{znso4:1},eq:'ZnO + H2SO4 -> ZnSO4 + H2O',phen:'白色粉末慢慢溶掉，留下無色的溶液。',use:'金屬氧化物 + 酸 → 鹽類 + 水，和氧化銅加稀硫酸是同一類反應。鋅的鹽類沒有顏色，不像銅那麼藍。',note:''},
 {id:'zno_hcl',name:'氧化鋅加鹽酸',kind:'chem',at:'table',inputs:[['zno','hcl']],out:{},eq:'ZnO + 2HCl -> ZnCl2 + H2O',phen:'白色粉末溶掉了，溶液清澈無色。',use:'金屬氧化物 + 酸 → 鹽類 + 水。生成的是氯化鋅。',note:''},
 {id:'cuo_hcl',name:'氧化銅加鹽酸',kind:'chem',at:'table',col:'#3fb39a',inputs:[['cuo','hcl']],out:{},eq:'CuO + 2HCl -> CuCl2 + H2O',phen:'黑色粉末溶掉，溶液變成藍綠色。',use:'和氧化銅加稀硫酸一樣，是金屬氧化物和酸反應。換成氯化銅，顏色偏綠一些。',note:''},
 {id:'rust_acid',name:'用酸洗掉鐵鏽',kind:'chem',at:'table',col:'#d9b23a',inputs:[['hematite','hcl'],['magnetite','hcl'],['hematite','h2so4'],['magnetite','h2so4']],out:{},eq:'Fe2O3 + 6HCl -> 2FeCl3 + 3H2O',phen:'紅褐色的粉末慢慢溶掉，溶液變成黃色。',use:'鐵鏽是鐵的氧化物，會被酸溶掉。工廠在鐵件上漆或鍍鋅之前，會先把它泡進酸裡「酸洗」除鏽。',note:'泡太久，酸會連底下的鐵一起吃掉，冒出氫氣。'},
 {id:'acid_rain',name:'石灰石泡亞硫酸',kind:'chem',at:'table',inputs:[['caco3','h2so3']],out:{co2:1},eq:'CaCO3 + H2SO3 -> CaSO3 + H2O + CO2',phen:'石灰石表面慢慢冒出細小的氣泡，摸起來粗粗的，被蝕出一個個小坑。',use:'燒煤、燒硫冒出的二氧化硫溶在雨水裡，就是酸雨。大理石雕像、石灰岩建築被酸雨一點一點溶掉，就是這個反應。',note:'工業革命以後，歐洲許多古老教堂的石雕被侵蝕得面目全非。'},
 {id:'h2so3_lime',name:'亞硫酸加石灰水',kind:'chem',at:'table',ppt:1,inputs:[['h2so3','limewater']],out:{},eq:'H2SO3 + Ca(OH)2 -> CaSO3 + 2H2O',phen:'混合後出現白色混濁。',use:'酸鹼中和，生成難溶的亞硫酸鈣。發電廠的煙囪就是用石灰漿把二氧化硫抓下來，減少酸雨。',note:''},
 {id:'metal_vinegar',name:'金屬泡醋',kind:'chem',at:'table',inputs:[['iron','vinegar'],['sponge','vinegar'],['pigiron','vinegar'],['zinc','vinegar']],out:{h2:1},eq:'Zn + 2CH3COOH -> Zn(CH3COO)2 + H2',phen:'過了好一陣子，金屬表面才冒出零星的小氣泡。',use:'醋是弱酸，活性比氫大的金屬一樣能把它的氫趕出來，只是慢得多。用鐵鍋煮醋會溶出一點鐵，就是這個道理。',note:''},
 {id:'sn_cuso4',name:'錫放進硫酸銅溶液',kind:'chem',at:'table',inputs:[['tin','cuso4']],out:{copper:1},eq:'Sn + CuSO4 -> SnSO4 + Cu',phen:'銀白色的錫表面慢慢鍍上一層紅色的銅，藍色變淡了。',use:'錫的活性比銅大，也能把銅從溶液裡趕出來，只是比鐵和鋅慢。',note:''},
 {id:'zn_vitriol',name:'鋅放進綠礬溶液',kind:'chem',at:'table',inputs:[['zinc','vitriol','water']],out:{znso4:1},eq:'Zn + FeSO4 -> ZnSO4 + Fe',phen:'鋅片表面長出一層黑色的細粉，淺綠色的溶液慢慢褪成無色。',use:'鋅的活性比鐵大，把鐵從溶液裡趕了出來。析出的鐵是極細的黑色粉末，收集不起來。',note:'鍍鋅的鐵皮不容易生鏽，也是因為鋅的活性比鐵大：鋅會先被氧化，底下的鐵就受到保護。'},
 {id:'obs_no_displace',name:'活性不夠大的金屬',kind:'obs',at:'table',inputs:[['copper','znso4'],['iron','znso4'],['sponge','znso4'],['tin','znso4'],['copper','vitriol','water']],out:{},eqx:'（沒有反應）',phen:'泡了很久，金屬表面還是亮亮的，溶液顏色也沒變。',use:'金屬只能把「活性比自己小」的金屬從溶液裡趕出來。活性大小：鉀 > 鈉 > 鋅 > 鐵 > 錫 > 氫 > 銅。銅沒辦法把鋅和鐵趕出來，鐵和錫也沒辦法把鋅趕出來。',note:'材料沒有壞，撈起來還能再用。'},
 {id:'cu_oh',name:'硫酸銅加強鹼',kind:'chem',at:'table',ppt:1,col:'#4a90d9',inputs:[['naoh','cuso4'],['koh','cuso4']],out:{},eq:'CuSO4 + 2NaOH -> Cu(OH)2 + Na2SO4',phen:'藍色溶液裡立刻生成一團一團淺藍色、像棉絮一樣的沉澱。',use:'銅離子和氫氧根離子結合成不溶於水的氫氧化銅，就沉了下來。要檢驗溶液裡有沒有銅，常用這一招。',note:'把這團藍色沉澱加熱，會變成黑色的氧化銅。'},
 {id:'bordeaux',name:'調製波多混合液',kind:'chem',at:'table',ppt:1,col:'#7fb6e0',inputs:[['limewater','cuso4'],['slaked','cuso4']],out:{},eq:'CuSO4 + Ca(OH)2 -> Cu(OH)2 + CaSO4',phen:'藍色溶液變成一缸天藍色、糊糊的懸浮液。',use:'1880 年代，法國波爾多的葡萄園在路邊的葡萄上噴石灰和硫酸銅，本來是要嚇阻路人偷摘，卻發現那些葡萄沒有發霉生病。銅離子對黴菌有毒，石灰讓它黏在葉子上、不被雨沖走。這是人類最早的殺菌農藥之一，果農到現在還在用。',note:''},
 {id:'fe_oh',name:'綠礬加鹼',kind:'chem',at:'table',ppt:1,col:'#8a9a6a',inputs:[['naoh','vitriol'],['koh','vitriol'],['limewater','vitriol']],out:{pig_yellow:1},eq:'FeSO4 + 2NaOH -> Fe(OH)2 + Na2SO4',phen:'出現灰綠色的沉澱。放著放著，表面慢慢變成紅褐色。',use:'先生成灰綠色的氫氧化亞鐵；它碰到空氣裡的氧，又被氧化成紅褐色的氫氧化鐵——和鐵生鏽是同一家人。',note:'把沉澱濾出來曬乾，就是黃色的顏料「鐵黃」。'},
 {id:'zn_oh',name:'硫酸鋅加強鹼',kind:'chem',at:'table',ppt:1,col:'#f2f2ee',inputs:[['naoh','znso4'],['koh','znso4']],out:{},eq:'ZnSO4 + 2NaOH -> Zn(OH)2 + Na2SO4',phen:'無色溶液裡出現白色的沉澱。',use:'鋅離子遇到氫氧根離子，生成白色的氫氧化鋅。和銅（藍）、鐵（灰綠轉紅褐）比一比：看沉澱的顏色，就能猜出溶液裡是哪一種金屬。',note:''},
 {id:'cu_co3',name:'硫酸銅遇到碳酸鹽',kind:'chem',at:'table',ppt:1,col:'#3fae86',inputs:[['natron','cuso4'],['sodawater','cuso4'],['lye','cuso4'],['ash','cuso4']],out:{co2:1},eq:'2CuSO4 + 2Na2CO3 + H2O -> Cu2(OH)2CO3 + 2Na2SO4 + CO2',phen:'冒出一點氣泡，生成一團藍綠色的沉澱。',use:'這團沉澱是鹼式碳酸銅——和孔雀石、銅器上的銅綠是同一種東西。從礦石煉成的銅，又繞回了礦石。',note:'沉澱又細又少，撈不起來。'},
 {id:'sea_mg',name:'海水加鹼',kind:'chem',at:'table',ppt:1,col:'#eef2f2',inputs:[['seawater','limewater'],['seawater','slaked'],['seawater','naoh']],out:{},eq:'MgCl2 + Ca(OH)2 -> Mg(OH)2 + CaCl2',phen:'海水變得白白濁濁的，慢慢沉下一層白色的東西。',use:'海水裡除了食鹽，還溶著不少鎂。加了鹼，鎂就變成不溶的氫氧化鎂沉下來。1916 年起，美國就有工廠用石灰從海水裡撈出鎂，再電解成金屬鎂。',note:'這團白色沉澱又細又散，撈不起來。'},
 {id:'co2_koh',name:'氫氧化鉀吸收二氧化碳',kind:'chem',at:'table',inputs:[['co2','koh']],out:{lye:1},eq:'2KOH + CO2 -> K2CO3 + H2O',phen:'氣體被吸得一乾二淨，溶液看起來沒有任何變化。',use:'強鹼會把二氧化碳吸進去，變回碳酸鹽——氫氧化鉀又變回了草木灰水。所以強鹼要密封保存，放久了會「失效」。',note:'太空船和潛水艇裡，也是用強鹼把人呼出的二氧化碳吸掉。'},
 {id:'co2_naoh',name:'氫氧化鈉吸收二氧化碳',kind:'chem',at:'table',inputs:[['co2','naoh']],out:{natron:1},eq:'2NaOH + CO2 -> Na2CO3 + H2O',phen:'氣體被吸得一乾二淨。把溶液蒸乾，留下白色的粉末。',use:'氫氧化鈉吸收二氧化碳，變成碳酸鈉——就是天然鹼。燒鹼放久了會變成蘇打，所以要密封保存。',note:''},
 {id:'egg_ethanol',name:'雞蛋泡酒精',kind:'chem',at:'table',inputs:[['egg','ethanol']],out:{},eqx:'蛋白質 —(酒精)→ 凝固',phen:'透明的蛋白變成白色、不透明的固體。沒有加熱，蛋卻「熟」了。',use:'酒精和加熱一樣，會讓蛋白質變形、凝固。細菌也是由蛋白質組成的，所以酒精能殺菌。',note:'消毒用的酒精濃度約 75%；太濃反而只把細菌表面凝固，裡面殺不死。'},
 {id:'pidan',name:'用強鹼醃蛋',kind:'chem',at:'table',inputs:[['egg','naoh'],['egg','koh'],['egg','lye','slaked']],out:{},eqx:'蛋白質 —(強鹼)→ 凝固',phen:'泡了一陣子，蛋白變成透明的茶褐色果凍，蛋黃變成墨綠色。',use:'這就是皮蛋。強鹼和加熱、酒精一樣，能讓蛋白質變性凝固。傳統做法是用石灰、草木灰和鹽調成泥裹在蛋外面——石灰和草木灰在泥裡，就變成了氫氧化鉀。',note:'現實中要醃上一個月左右。'},
 {id:'soap_hard',name:'肥皂遇到硬水',kind:'chem',at:'table',ppt:1,inputs:[['soap','seawater'],['soap','limewater']],out:{},eqx:'肥皂（脂肪酸鈉）+ 鈣、鎂離子 → 皂垢（不溶於水）',phen:'怎麼搓都搓不出泡沫，水面浮起一層灰白色的皂垢。',use:'海水和石灰水裡有很多鈣、鎂離子，把肥皂變成不溶於水的鈣皂、鎂皂，就是浴室裡洗不掉的皂垢。含鈣、鎂多的水叫「硬水」。',note:'在海上用一般肥皂洗不乾淨，所以船上要用特製的「海水皂」。'},
 {id:'soap_acid',name:'肥皂遇到酸',kind:'chem',at:'table',inputs:[['soap','vinegar'],['soap','hcl']],out:{},eqx:'脂肪酸鈉 + 酸 → 脂肪酸（不溶於水）+ 鈉鹽',phen:'肥皂水變混濁，表面浮起一層油油的白色東西，再也搓不出泡沫。',use:'酸把肥皂變回不溶於水的脂肪酸，肥皂就失效了。肥皂水是鹼性的，碰到酸會被中和掉。',note:''},
 {id:'rust',name:'鐵泡在水裡',kind:'chem',at:'table',inputs:[['iron','water'],['sponge','water'],['iron','seawater'],['sponge','seawater'],['iron','brine']],out:{hematite:1},eq:'4Fe + 3O2 + 6H2O -> 4Fe(OH)3',phen:'放了一陣子，鐵的表面長出一層紅褐色、鬆鬆的鏽，一刮就掉。泡在鹽水裡的鏽得特別快。',use:'鐵同時碰到水和空氣裡的氧，就會生鏽。鐵鏽是含水的氧化鐵，脫了水就和赤鐵礦一樣——鐵又繞回了礦石。',note:'塗油、上漆、鍍鋅，都是為了把鐵和水、空氣隔開。現實中要放上好幾天。'},
 {id:'obs_insol',name:'放進水裡攪一攪',kind:'obs',at:'table',inputs:[['sand','water'],['quartz','water'],['caco3','water'],['sulfur','water'],['charcoal','water'],['oil','water'],['glass','water']],out:{},eqx:'（不溶於水）',phen:'攪了半天，東西還是原樣：沙和石頭沉在底下，硫磺粉和油浮在上面。',use:'不是每種東西都能溶在水裡。沙、石灰石、硫磺、木炭、油都不溶於水；食鹽、糖、天然鹼就溶得很快。能不能溶在水裡，是物質的特性之一。',note:'材料沒有壞，撈起來還能再用。'},
 {id:'obs_dissolve',name:'溶在水裡',kind:'obs',at:'table',inputs:[['natron','water'],['ethanol','water']],out:{},eqx:'（溶解，沒有產生新物質）',phen:'攪一攪，一下子就和水混在一起，只剩一杯透明的液體，再也分不出來了。',use:'溶解是物理變化：東西只是散進水裡，沒有變成新的物質。把水蒸發掉，就能拿回原來的東西。',note:'想用天然鹼溶液，就把天然鹼、淡水和其他材料一起放進陶缽。這次的材料沒有用掉。'},
 {id:'ind_neutral',name:'指示劑遇到中性的東西',kind:'chem',at:'table',col:'#8e44ad',inputs:[['indicator','water'],['indicator','brine'],['indicator','salt'],['indicator','ethanol'],['indicator','juice']],out:{},eqx:'紫色 → 紫色（中性）',phen:'紫色的指示劑一點也沒變。',use:'淡水、食鹽水、酒精、糖水都是中性的：不酸也不鹼。指示劑不變色，也是一種結果。',note:''},
 {id:'ind_carb',name:'指示劑檢驗天然鹼、草木灰',kind:'chem',at:'table',col:'#3f8f7a',inputs:[['indicator','natron'],['indicator','ash']],out:{},eqx:'紫色 → 藍綠色（鹼性）',phen:'粉末一溶進去，紫色就變成藍綠色。',use:'碳酸鈉和碳酸鉀是「鹽類」，不是鹼；但它們溶在水裡會讓水變成鹼性。所以古人拿它們來洗衣服、做肥皂。',note:''},
 {id:'ind_soap',name:'指示劑檢驗肥皂水',kind:'chem',at:'table',col:'#4fa36a',inputs:[['indicator','soap']],out:{},eqx:'紫色 → 綠色（弱鹼性）',phen:'紫色的指示劑變成綠色。',use:'肥皂是強鹼和油做的，溶在水裡是弱鹼性。用肥皂洗太多次手會乾澀，就是這個原因。',note:''},
 {id:'ind_drink',name:'指示劑檢驗酒和可樂',kind:'chem',at:'table',col:'#c8508f',inputs:[['indicator','wine'],['indicator','grapewine'],['indicator','cola']],out:{},eqx:'紫色 → 粉紅色（弱酸性）',phen:'紫色的指示劑變成粉紅色。',use:'酒放久了會變成醋，本來就帶一點酸；可樂裡溶著碳酸，也是酸的。很多飲料其實都偏酸。',note:''},
 {id:'ind_sea',name:'指示劑檢驗海水',kind:'chem',at:'table',col:'#6a5fb0',inputs:[['indicator','seawater']],out:{},eqx:'紫色 → 藍紫色（弱鹼性）',phen:'紫色只偏藍了一點點。',use:'海水是弱鹼性的。空氣中的二氧化碳越來越多，溶進海裡，海水正一點一點變酸，叫做「海洋酸化」，會讓貝殼和珊瑚長不好。',note:''},
 {id:'burn_h2_o2',lab:1,name:'氫氣在氧氣中燃燒',kind:'chem',at:'heat',T:300,inputs:[['h2','o2']],out:{water:1},eq:'2H2 + O2 -> 2H2O',phen:'淡藍色的火焰又尖又亮，瓶壁上很快凝滿水珠。',use:'在純氧裡，氫燒得更猛。氫和氧化合只生成水，沒有其他東西，所以氫被看作最乾淨的燃料。',note:'⚠️ 氫和氧事先混好再點火，會猛烈爆炸。'},
 {id:'h2_cl2',lab:1,name:'氫氣在氯氣中燃燒',kind:'chem',at:'heat',T:300,inputs:[['h2','cl2']],out:{hcl:1},eq:'H2 + Cl2 -> 2HCl',phen:'氫氣在黃綠色的氯氣裡安靜地燒，火焰是蒼白色的，瓶口冒出白霧。',use:'氫和氯化合成氯化氫，溶在水裡就是鹽酸。現代的鹽酸就是這樣做的：電解食鹽水同時得到氫氣和氯氣，再讓它們燒在一起。',note:'⚠️ 氫氣和氯氣事先混在一起，照到陽光就可能爆炸。'},
 {id:'h2_cuo',lab:1,name:'氫氣還原氧化銅',kind:'chem',at:'heat',T:300,inputs:[['cuo','h2']],out:{copper:1,water:1},eq:'CuO + H2 -> Cu + H2O',phen:'黑色粉末從邊緣開始變紅，管壁上出現水珠。',use:'氫氣和碳一樣能把氧搶走，自己變成水。被搶走氧的氧化銅還原成銅，氫氣則被氧化——這是最經典的氧化還原實驗之一。',note:'要先通一陣子氫氣把空氣趕走再加熱，否則可能爆炸。'},
 {id:'h2_fe',name:'氫氣還原鐵礦',kind:'chem',at:'heat',T:800,inputs:[['hematite','h2'],['magnetite','h2']],out:{sponge:1},eq:'Fe2O3 + 3H2 -> 2Fe + 3H2O',phen:'紅褐色的礦石變成灰黑色的海綿鐵。冒出來的不是二氧化碳，而是水蒸氣。',use:'用碳煉鐵會放出大量二氧化碳；改用氫，排出來的只有水。這就是現在各國正在試的「綠色煉鋼」。',note:'前提是氫氣得用不排碳的電來電解。'},
 {id:'na_cl2',lab:1,name:'鈉在氯氣中燃燒',kind:'chem',at:'heat',T:150,inputs:[['sodium','cl2']],out:{salt:1},eq:'2Na + Cl2 -> 2NaCl',phen:'熔化的鈉在黃綠色的氯氣裡燒出耀眼的黃色火焰，冒著白煙，瓶底積了一層白色粉末。',use:'白色粉末是氯化鈉——食鹽。一種碰到水就爆炸的金屬，加上一種有毒的氣體，變成每天吃的鹽。化合物的性質，可以和組成它的元素完全不同。',note:'現實中非常危險，只能由專業人員示範。'},
 {id:'metal_cl2',lab:1,name:'金屬在氯氣中燃燒',kind:'chem',at:'heat',T:250,inputs:[['iron','cl2'],['sponge','cl2'],['copper','cl2']],out:{},eqx:'金屬 + 氯氣 → 金屬氯化物',phen:'燒熱的金屬伸進氯氣裡就燒了起來，冒出棕黃色的濃煙。',use:'氯氣的活性很大，連活性很小的銅都能直接和它化合。鐵生成棕褐色的氯化鐵，銅生成棕黃色的氯化銅。',note:'現實中有毒，只能在通風櫥裡做。'},
 {id:'zn_o2',lab:1,name:'鋅在氧氣中燃燒',kind:'chem',at:'heat',T:420,fresh:1,inputs:[['zinc','o2']],out:{zno:1},eq:'2Zn + O2 -> 2ZnO',phen:'鋅燒出藍綠色的火焰，飄起一團團像棉絮的白色粉末。',use:'白色的是氧化鋅，煉金術士叫它「哲學家的羊毛」。鋅好不容易才從氧化鋅煉出來，一碰到氧又燒回去——所以煉鋅一定要隔絕空氣。',note:''},
 {id:'fe_s',lab:1,name:'鐵和硫一起加熱',kind:'chem',at:'heat',T:300,inputs:[['iron','sulfur'],['sponge','sulfur']],out:{},eq:'Fe + S -> FeS',phen:'混合物的一端燒紅以後，紅光自己往另一端蔓延，就算把火移開也不停。冷卻後是一塊黑色、磁鐵吸不起來的東西。',use:'鐵和硫化合成硫化亞鐵。原本鐵會被磁鐵吸、硫是黃色的；化合以後，兩種性質都不見了——這就是化合物和混合物的差別。',note:'這個反應會放熱，一點燃就能自己進行下去。'},
 {id:'cu_s',lab:1,name:'銅和硫一起加熱',kind:'chem',at:'heat',T:300,inputs:[['copper','sulfur']],out:{},eq:'2Cu + S -> Cu2S',phen:'紅色的銅在硫蒸氣裡發出紅光，變成黑色、一敲就碎的東西。',use:'銅和硫化合成硫化銅(I)。很多銅礦本來就是銅和硫的化合物，要先在空氣裡燒掉硫，才煉得出銅。',note:''},
 {id:'heat_carbonic',name:'加熱碳酸水',kind:'chem',at:'heat',T:60,pot:1,inputs:[['carbonic']],out:{co2:1,water:1},eq:'H2CO3 -> CO2 + H2O',phen:'還沒煮開，水裡就冒出一大堆氣泡；嚐一口，已經不酸了。',use:'碳酸很不穩定，溫度一高，二氧化碳就跑出來。汽水放在太陽下會沒氣，就是這樣。',note:''},
 {id:'boil_lye',name:'煮乾草木灰水',kind:'phys',at:'heat',T:100,pot:1,defer:['soap_ash','tartar_k'],inputs:[['lye']],out:{ash:1},eqx:'草木灰水 → 碳酸鉀（鉀鹼）+ 水蒸氣',phen:'水越煮越少，鍋底剩下一層灰白色的硬殼。',use:'灰水煮乾留下的，是比草木灰純得多的碳酸鉀。英文的 potash（鉀鹼）就是「鍋子（pot）裡的灰（ash）」；1807 年戴維從它裡面抓出一種新金屬，就取名叫 potassium——鉀。',note:'這份白色的粉末和草木灰的主要成分一樣，可以當草木灰用。'},
 {id:'ester',name:'酯化反應',kind:'chem',at:'heat',T:70,pot:1,inputs:[['ethanol','vinegar','h2so4']],out:{},eq:'CH3COOH + C2H5OH -> CH3COOC2H5 + H2O',phen:'燒瓶裡飄出一股甜甜的水果香，液面上浮著一層油狀的液體。',use:'酸和醇反應，生成「酯」和水。硫酸在這裡當催化劑，讓反應快一點。水果和花的香味，很多都是酯。',note:'乙酸乙酯也是去光水、膠水裡常見的溶劑。'},
 {id:'obs_soap_dry',name:'乾的鹼粉和油一起煮',kind:'obs',at:'heat',T:90,pot:1,not:['water','sodawater','lye','koh','naoh'],inputs:[['oil','natron'],['oil','ash']],out:{},eqx:'（少了水，反應起不來）',phen:'油在鍋裡滋滋作響，白色的粉末沉在鍋底，怎麼攪都只是油裡混著粉。',use:'天然鹼和草木灰要先溶在水裡，才會變成鹼性的溶液，去「咬」油脂。加一份淡水再試試。',note:''},
 {id:'tech_tepui',name:'平頂山與天使瀑布',kind:'tech',inputs:[],out:{},eqx:'整片砂岩高原 —(流水切割、侵蝕上億年)→ 四面懸崖的平頂山',phen:'雲頂島的山頂平得像一張桌子，四周是筆直的懸崖，雲就繞在半山腰。一道瀑布從平台邊緣一躍而下，還沒落到海面，就散成了一大片白霧。',use:'平頂山原本是一整片砂岩高原，被雨水和河流一點一點切開，最後只留下一座座四面都是懸崖的「桌山」。山頂和山下隔著幾百公尺的岩壁，動植物各自演化，彷彿另一個世界。瀑布落得太高，水在半空中被風吹散、蒸發，到了底下常常只剩水霧。',note:'南美洲蓋亞那高地上的平頂山，當地人叫它 tepui，意思是「神的居所」。天使瀑布從奧揚特普伊山落下約 979 公尺，是世界上落差最大的瀑布。柯南．道爾的小說《失落的世界》，靈感就來自這一帶的平頂山。'},
 {id:'tech_airship',name:'氫氣飛船',kind:'tech',inputs:[],out:{},eqx:'浮力（氫氣）＋ 推力（電動機，也就是馬達）',phen:'電動機一轉，螺旋槳把飛船推向前方。你轉動舵，它就乖乖轉向。',use:'氫氣是最輕的氣體，密度只有空氣的十四分之一，不用加熱就浮得起來。可是氣球只會隨風飄——想要往哪裡就去哪裡，得加上推力。電池推動電動機，電動機轉動螺旋槳，化學能變成電能，再變成動能。',note:'1783 年查理教授做出第一個氫氣球；1884 年法國的「法蘭西號」用電池和電動機推動，成了第一艘能飛回出發點的飛船。氫氣遇火會爆炸：1785 年羅齊耶把熱氣球和氫氣球綁在一起，飛到半空起火喪命；1937 年興登堡號飛船著火後，載人飛行就改用不會燒的氦氣。'},
 {id:'tech_bleach',name:'漂白水為什麼能殺菌',kind:'tech',inputs:[],out:{},eqx:'次氯酸根 → 破壞細菌的細胞',phen:'用稀釋的漂白水把發酵罐、木杓和桌面泡過一遍，再用清水沖乾淨。',use:'漂白水裡的次氯酸根是很強的氧化劑，會破壞細菌的細胞膜和酵素。肥皂是把細菌連同油汙一起帶走，漂白水是直接把細菌殺死，所以效果撐得更久。但它也會傷皮膚，所以拿來消毒器具，不拿來洗手。',note:'自來水廠和游泳池用的，也是含氯的消毒劑。'},
 {id:'distill_soda',name:'蒸餾鹼湖水',kind:'phys',at:'still',T:100,inputs:[['sodawater']],out:{water:1,natron:1},eqx:'鹼湖水 —(蒸餾)→ 淡水 ＋ 天然鹼（碳酸鈉）',phen:'燒瓶裡的湖水沸騰，冷凝管滴下清澈的淡水；燒瓶底留下一層白色的結晶。',use:'水會變成水蒸氣，碳酸鈉不會。蒸氣凝結回來就是淡水，碳酸鈉留在燒瓶裡——和蒸餾海水得到淡水和食鹽是同一個道理。',note:'這座湖沒有出口，水只能蒸發，鹼就越積越濃。坦尚尼亞火山腳下的納特龍湖就是這樣，「natron」這個字就從那裡來。'},
 {id:'boil_soda',name:'煮乾鹼湖水',kind:'phys',at:'heat',T:100,pot:1,defer:['distill_soda','rochelle'],inputs:[['sodawater']],out:{natron:1},eqx:'鹼湖水 → 天然鹼 ＋ 水蒸氣',phen:'水越煮越少，鍋底結出一層白色、摸起來滑滑的結晶。',use:'水蒸發掉了，溶在裡面的碳酸鈉留了下來。湖邊那一圈白色的結晶，也是太陽這樣曬出來的。',note:''},
 {id:'ind_soda',name:'指示劑檢驗鹼湖水',kind:'chem',at:'table',col:'#3f8f7a',inputs:[['indicator','sodawater']],out:{},eqx:'紫色 → 藍綠色（鹼性）',phen:'紫色的汁液變成了藍綠色。',use:'鹼湖水裡溶著碳酸鈉，是鹼性的。火山灰裡的鈉在水裡慢慢風化成碳酸鈉，湖又沒有出口，鹼就越積越多。',note:''},
 {id:'distill_acidlake',name:'蒸餾酸湖水',kind:'phys',at:'still',T:110,inputs:[['acidlake']],out:{hcl:1,h2so4:1},eqx:'酸湖水 —(蒸餾)→ 鹽酸（先揮發、在冷凝管裡接住）＋ 稀硫酸（留在燒瓶裡）',phen:'加熱沒多久，冷凝管先滴下刺鼻的液體——是鹽酸。燒瓶裡剩下的，是不太會揮發的稀硫酸。',use:'氯化氫很容易揮發，一加熱就跟著水蒸氣跑出來；硫酸幾乎不揮發，留在原地。利用沸點不同，就能把混在一起的兩種酸分開。',note:'這和「食鹽加硫酸蒸餾出鹽酸」是同一個道理：不揮發的酸留下，揮發的酸跑出來。'},
 {id:'boil_acidlake',name:'沒接冷凝管就煮酸湖水',kind:'phys',at:'heat',T:110,pot:1,defer:['distill_acidlake'],inputs:[['acidlake']],out:{h2so4:1},eqx:'酸湖水 → 稀硫酸 ＋（鹽酸散到空氣裡）',phen:'鍋子冒出刺鼻的白霧，嗆得你直咳嗽。剩下的液體比原本更酸、更黏稠。',use:'鹽酸揮發掉了，沒有冷凝管接住；硫酸不揮發，留在鍋子裡。',note:'想要連鹽酸一起留下，得接上冷凝管。'},
 {id:'ind_acidlake',name:'指示劑檢驗酸湖水',kind:'chem',at:'table',col:'#d0305a',inputs:[['indicator','acidlake']],out:{},eqx:'紫色 → 鮮紅色（強酸性）',phen:'紫色的汁液一下子變成鮮紅色。',use:'酸湖水裡有硫酸和鹽酸，都是強酸。',note:'山腳下的湖會讓同一種汁液變成藍綠色。'},
 {id:'acid_soda',name:'酸湖水倒進鹼湖水',kind:'chem',at:'table',inputs:[['acidlake','sodawater']],out:{co2:1},eqx:'硫酸、鹽酸 ＋ 碳酸鈉 → 鈉鹽 ＋ 水 ＋ 二氧化碳',phen:'兩罐湖水一碰到，就嘶嘶地冒出大量氣泡，最後變成一罐溫和的鹹水。',use:'酸遇到碳酸鹽，會放出二氧化碳，酸和鹼也互相抵消了。山頂的酸和山腳的鹼，在你手上中和了。',note:''},
 {id:'burn_s',name:'硫在空氣中燃燒',kind:'chem',at:'still',open:1,T:250,defer:['burn_s_o2','fe_s','cu_s'],inputs:[['sulfur']],out:{so2:1},eq:'S + O2 -> SO2',phen:'黃色的硫磺熔成褐色的液體，冒出淡藍色、很小的火焰，還有一股刺鼻的臭味。',use:'硫和空氣裡的氧結合，變成二氧化硫。空氣裡的氧不多，火焰又小又淡。',note:'現實中要在通風櫥裡做，二氧化硫有毒。'},
 {id:'burn_s_o2',name:'硫在氧氣中燃燒',kind:'chem',at:'still',open:1,T:250,inputs:[['sulfur','o2']],out:{so2:1},eq:'S + O2 -> SO2',phen:'硫磺一伸進氧氣裡，立刻燒出明亮的藍紫色火焰！',use:'和在空氣中燒是同一個反應，產物也一樣。氧氣越濃，燒得越劇烈、越亮。',note:'比一比木炭、鐵在空氣和氧氣中燃燒的樣子。'},
 {id:'obs_s_open',name:'在露天的火上燒硫磺',kind:'obs',at:'heat',air:1,T:250,lose:['sulfur'],inputs:[['sulfur']],out:{},eqx:'S + O₂ → SO₂（散到空氣裡）',phen:'硫磺冒出藍色的小火焰，一股刺鼻的臭味嗆得你直咳嗽，但什麼也沒接住。',use:'燒出來的二氧化硫是氣體，直接散掉了。要收集它，得在實驗桌上用燒瓶來燒。',note:''},
 {id:'sulfurous',name:'二氧化硫溶進水裡',kind:'chem',at:'table',inputs:[['so2','water']],out:{h2so3:1},eq:'SO2 + H2O -> H2SO3',phen:'刺鼻的氣體溶進水裡，水看起來沒什麼變化，但聞起來是酸的。',use:'非金屬的氧化物溶在水裡，大多會變成酸：二氧化碳變成碳酸，二氧化硫變成亞硫酸。',note:'燒煤、燒石油會放出二氧化硫，溶進雨水裡，就是酸雨。'},
 {id:'ind_h2so3',name:'指示劑檢驗亞硫酸',kind:'chem',at:'table',col:'#c23d74',inputs:[['indicator','h2so3']],out:{},eqx:'紫色 → 紅色（酸性）',phen:'紫色的汁液變成紅色，比碳酸水紅得多。',use:'亞硫酸也是弱酸，但比碳酸強一些。',note:''},
 {id:'heat_h2so3',name:'加熱亞硫酸',kind:'chem',at:'heat',T:60,pot:1,inputs:[['h2so3']],out:{so2:1,water:1},eq:'H2SO3 -> SO2 + H2O',phen:'還沒煮開，就冒出一股刺鼻的氣體。',use:'亞硫酸很不穩定，一加熱就分解回二氧化硫和水——和碳酸一加熱就放出二氧化碳一樣。',note:''},
 {id:'so2_limewater',name:'二氧化硫通進石灰水',kind:'chem',at:'table',ppt:1,inputs:[['so2','limewater']],out:{},eq:'SO2 + Ca(OH)2 -> CaSO3 + H2O',phen:'澄清的石灰水變得白白濁濁的。',use:'二氧化硫也會讓石灰水變混濁，生成不溶於水的亞硫酸鈣。',note:'所以「石灰水變混濁」只能說可能是二氧化碳。要分辨，還得聞聞看——二氧化硫有刺鼻的臭味，二氧化碳沒有。'},
 {id:'obs_sodawater',name:'用鹼湖水代替淡水',kind:'obs',at:'none',inputs:[],out:{},eqx:'（反應被鹼打亂了）',phen:'東西是混在一起了，可是摸起來滑滑的，嚐起來又苦又澀，和預期的完全不一樣。',use:'鹼湖水裡溶著大量的碳酸鈉，不是淡水。很多反應遇到鹼就走樣了。要淡水，得把鹼湖水蒸餾，或從別的島帶過來。',note:''},
 /* ===== 電解槽 ===== */
 {id:'electro_water',name:'電解水',kind:'chem',at:'cell',V:2,back:1,inputs:[['water','h2so4'],['water','naoh'],['water','koh'],['water','natron'],['water','lye'],['water','limewater'],['h2so4'],['naoh'],['koh'],['lye'],['limewater'],['water','sodawater'],['sodawater']],out:{h2:2,o2:1},eq:'2H2O -> 2H2 + O2',phen:'兩極都冒出氣泡，負極的氣體體積是正極的 2 倍。',use:'水被電分解成氫氣和氧氣，體積比 2：1。',note:'加進去的酸、鹼（或碳酸鈉）只是幫助導電，沒有被消耗，所以會還給你。但不是每種電解質都這樣——換成食鹽或鹽酸，正極出來的就不是氧氣了。1800 年，伏打堆發明後幾個星期，就有人完成了這個實驗。'},
 {id:'electro_brine',name:'電解食鹽水',kind:'chem',at:'cell',V:3,inputs:[['brine'],['seawater'],['water','salt'],['water','brine']],out:{naoh:1,h2:1,cl2:1},eq:'2NaCl + 2H2O -> 2NaOH + H2 + Cl2',phen:'兩極都冒出氣泡，其中一邊的氣體是黃綠色、有刺鼻味。',use:'鹼氯工業：漂白水、鹽酸、做肥皂用的氫氧化鈉都從這裡來。',note:'氯氣有毒！現實中只能在通風櫥裡進行。'},
 {id:'electro_cuso4',name:'電解硫酸銅溶液',kind:'chem',at:'cell',V:1,inputs:[['cuso4'],['water','cuso4']],out:{copper:1,o2:1,h2so4:1},eq:'2CuSO4 + 2H2O -> 2Cu + O2 + 2H2SO4',phen:'負極長出一層紅色的銅，正極冒出氣泡，藍色慢慢變淡。',use:'電可以把溶液裡的銅離子變回金屬銅。電鍍和精煉銅都用這個原理。',note:'這是使用碳棒電極的情況。'},
 {id:'electro_hcl',name:'電解鹽酸',kind:'chem',at:'cell',V:2,inputs:[['hcl'],['water','hcl']],out:{h2:1,cl2:1},eq:'2HCl -> H2 + Cl2',phen:'負極冒出無色的氣泡，正極冒出黃綠色、有刺鼻味的氣體。',use:'鹽酸被電拆成氫氣和氯氣，正好是「氯化氫」這個名字裡的兩種元素。',note:'和電解稀硫酸比一比：同樣是酸，硫酸根留在水裡不動，氯離子卻會在正極變成氯氣。氯氣有毒！'},
 {id:'electro_znso4',name:'電解硫酸鋅溶液',kind:'chem',at:'cell',V:3,inputs:[['znso4'],['water','znso4']],out:{zinc:1,o2:1,h2so4:1},eq:'2ZnSO4 + 2H2O -> 2Zn + O2 + 2H2SO4',phen:'負極慢慢長出一層銀灰色的鋅，也夾著一些小氣泡；正極冒出氣泡。',use:'現代的鋅大多就是這樣電解出來的，不必再把鋅燒成蒸氣。',note:'鋅的活性比氫大，照理說負極應該先冒氫氣。但氫氣在鋅的表面很難生成，所以鋅還是鍍得出來，只是效率不到百分之百。'},
 {id:'molten_koh',name:'電解熔融的氫氧化鉀',kind:'chem',at:'still',open:1,T:400,V:6,inputs:[['koh_s']],out:{potassium:1,o2:1},eq:'4KOH -> 4K + O2 + 2H2O',phen:'白色的固體熔成一灘透明的液體。接上電極，負極冒出一顆顆銀亮的小珠子，有的一碰到空氣就噗地燒出紫色的火焰。',use:'在水溶液裡，電只會把水拆開，鉀始終留在水裡。把水趕走、讓它自己熔化，電才終於把鉀抓出來。鉀的活性太大，碳搶不走它的氧，只有電辦得到。',note:'1807 年，戴維用兩百多片金屬板疊成的大電池，電解熔融的苛性鉀（氫氧化鉀），第一次看見金屬鉀。據說他高興得在實驗室裡跳起舞來。幾天後，他用同樣的方法從苛性鈉得到了鈉。'},
 {id:'molten_naoh',name:'電解熔融的氫氧化鈉',kind:'chem',at:'still',open:1,T:350,V:6,inputs:[['naoh_s']],out:{sodium:1,o2:1},eq:'4NaOH -> 4Na + O2 + 2H2O',phen:'白色的固體熔成透明的液體。接上電極，負極浮出銀亮的小珠子，偶爾竄出黃色的火焰。',use:'和鉀一樣，鈉也只能用電從熔化的化合物裡抓出來。',note:'這個方法後來成了工業製鈉的做法。現在改成電解熔融的食鹽，但那需要 800 °C 以上的爐子。'},
 {id:'alkali_acid',name:'把鈉或鉀丟進酸裡',kind:'chem',at:'table',hot:1,boom:1,inputs:[['sodium','hcl'],['sodium','h2so4'],['sodium','vinegar'],['sodium','acidlake'],['potassium','hcl'],['potassium','h2so4'],['potassium','vinegar'],['potassium','acidlake']],out:{},eq:'2Na + 2HCl -> 2NaCl + H2',phen:'金屬一碰到酸，「砰」一聲炸開！火光一閃，酸液和碎片噴得到處都是，杯子也裂了。',use:'鈉和鉀連水裡的氫都搶得走；酸裡可以搶的氫更多、更容易搶，反應快到一瞬間就放出大量的熱和氫氣，氫氣再被點燃——就成了爆炸。這兩份材料都炸飛了，什麼也沒留下。',note:'⚠️ 現實中絕對不可以這樣做！鈉、鉀碰到水或酸都可能爆炸，噴出的強鹼和酸會灼傷眼睛和皮膚。戴維一生做過許多危險的實驗，1812 年還在一次化學爆炸中傷了眼睛。'},
 {id:'dry_naoh',name:'蒸乾氫氧化鈉溶液',kind:'phys',at:'heat',T:100,pot:1,not:['bauxite'],defer:['soap','rochelle'],inputs:[['naoh']],out:{naoh_s:1},eqx:'氫氧化鈉溶液 → 氫氧化鈉（固體）＋ 水蒸氣',phen:'水越煮越少，鍋底留下一層白色、半透明的固體。',use:'和煮海水得到食鹽一樣：水跑掉了，溶在裡面的東西留下來。這就是燒鹼。要讓它熔化，還得燒到三百多度。',note:'固體燒鹼放在空氣裡會吸水變得濕黏，還會吸收二氧化碳變質，要密封保存。'},
 {id:'dry_koh',name:'蒸乾氫氧化鉀溶液',kind:'phys',at:'heat',T:100,pot:1,defer:['soap','tartar_k'],inputs:[['koh']],out:{koh_s:1},eqx:'氫氧化鉀溶液 → 氫氧化鉀（固體）＋ 水蒸氣',phen:'水越煮越少，鍋底留下一層白色的固體。',use:'水跑掉了，溶在裡面的苛性鉀留下來。要讓它熔化，還得燒到三百多度。',note:'苛性鉀比燒鹼還會吸水，放在空氣裡一下子就變得濕濕黏黏。'},
 {id:'dissolve_naoh',name:'把燒鹼溶進水裡',kind:'phys',at:'table',hot:1,inputs:[['naoh_s','water']],out:{naoh:1},eqx:'氫氧化鈉（固體）+ 水 → 氫氧化鈉溶液（放熱）',phen:'白色固體一溶進水裡，杯子馬上變得燙手。',use:'溶解是物理變化，卻可以放出大量的熱。所以稀釋強鹼要慢慢加，現實中還要戴手套和護目鏡。',note:''},
 {id:'dissolve_koh',name:'把苛性鉀溶進水裡',kind:'phys',at:'table',hot:1,inputs:[['koh_s','water']],out:{koh:1},eqx:'氫氧化鉀（固體）+ 水 → 氫氧化鉀溶液（放熱）',phen:'白色固體一溶進水裡，杯子馬上變得燙手。',use:'溶解是物理變化，卻可以放出大量的熱。所以稀釋強鹼要慢慢加，現實中還要戴手套和護目鏡。',note:''},
 /* ===== 霧裡小島的香氣 ===== */
 {id:'camphor_dist',name:'蒸餾樟木片',kind:'phys',at:'still',T:100,inputs:[['camphorwood','water']],out:{camphor:1},eqx:'樟木片 + 水蒸氣 → 樟腦（在冷凝管裡結晶）',phen:'水蒸氣帶著一股濃濃的樟腦味穿過樟木片。冷凝管的內壁和接收瓶口，慢慢結出一層雪白的晶體。',use:'這叫蒸汽蒸餾：樟腦被水蒸氣一路帶出來，到了冷的地方，沒有先變成液體，就直接凝成固體——這是「凝華」，正好是昇華倒過來。',note:'十九世紀末，臺灣的樟腦產量曾經佔全世界的大半，被稱為「樟腦王國」。樟腦是早期塑膠「賽璐珞」的原料，也拿來防蟲。'},
 {id:'citro_dist',name:'蒸餾香茅',kind:'phys',at:'still',T:100,inputs:[['citronella','water']],out:{citroil:1},eqx:'香茅 + 水蒸氣 → 香茅油 + 水（凝結後分成兩層）',phen:'接收瓶裡的液體分成兩層：底下是清水，上面浮著一層淡黃色、帶著檸檬香的油。',use:'蒸汽蒸餾：香茅油的沸點比水高、也不溶於水，卻會被水蒸氣一起帶出來。凝結以後，油比水輕，浮在上面，把上層倒出來就分開了。',note:'1950 年代，臺灣的香茅油產量是世界第一，大多拿去做香皂和防蚊液。'},
 {id:'vanilla_ext',name:'用酒精萃取香草',kind:'phys',at:'table',inputs:[['vanilla','ethanol']],out:{vanillaext:1},eqx:'香草莢 + 酒精 → 香草精（萃取）',phen:'黑褐色的香草莢泡在酒精裡，透明的酒精慢慢染成琥珀色，香味越來越濃。',use:'這叫萃取：香草的香味分子（香草醛）在酒精裡溶得比在水裡好，就被「拉」進了酒精。泡茶、泡咖啡也是萃取，只是用的是熱水。',note:'香草是一種蘭花的果莢。1841 年，留尼旺島上一個 12 歲的奴隸少年愛德蒙，發明了用手替香草蘭授粉的方法，香草才能在原產地墨西哥以外大量種植。'},
 {id:'obs_vanilla_water',name:'香草莢泡水',kind:'obs',at:'table',inputs:[['vanilla','water']],out:{},eqx:'（香味分子不太溶於水）',phen:'泡了半天，水只沾上一點點淡淡的香味，顏色幾乎沒變。',use:'香草醛在水裡溶得不多。要把香味「拉」出來，得換一種更溶得了它的液體。',note:'材料沒有壞，撈起來還能再用。'},
 {id:'obs_camphor_sub',name:'加熱樟腦',kind:'obs',at:'heat',T:60,pot:1,fresh:1,lose:['camphor'],inputs:[['camphor']],out:{},eqx:'樟腦（固體）→ 樟腦（氣體）',phen:'白色的晶體沒有熔成液體，就一縷一縷變成氣體散掉了，整間屋子都是樟腦味。',use:'這叫昇華：固體直接變成氣體。衣櫃裡的樟腦丸越放越小，也是這個道理。',note:''},
 {id:'obs_lens_quartz',name:'用整塊石英磨玻璃',kind:'obs',at:'table',inputs:[['glass','quartz']],out:{},eqx:'（磨不動）',phen:'石英在玻璃上刮出幾道細細的刮痕，可是磨了半天，玻璃還是平的。',use:'石英確實比玻璃硬，但整塊太大了，只刮得出刮痕，磨不出光滑的弧面。',note:'材料沒有壞，撈起來還能再用。'},
 /* ===== 顏料：礦物磨粉、沉澱、燒製、植物萃取 ===== */
 {id:'grind_red',name:'把赤鐵礦磨成粉',kind:'phys',at:'table',inputs:[['hematite']],out:{pig_red:1},eqx:'赤鐵礦 —(研磨)→ 鐵紅（顏料）',phen:'紅褐色的礦石在石砧上磨成細細的紅色粉末，沾到手上就洗不太掉。',use:'赤鐵礦的主要成分是氧化鐵，磨細了就是最古老的紅色顏料「鐵紅」。顏色和成分都沒變，只是顆粒變小——物理變化。',note:'三四萬年前的洞穴壁畫，紅色多半就是它。磚頭和紅土的紅，也來自氧化鐵。'},
 {id:'grind_green',name:'把孔雀石磨成粉',kind:'phys',at:'table',inputs:[['malachite']],out:{pig_green:1},eqx:'孔雀石 —(研磨)→ 石綠（顏料）',phen:'翠綠色的石頭磨成一堆柔和的綠色粉末。',use:'孔雀石不溶於水、顏色又穩定，磨細就成了綠色顏料「石綠」。磨得越細，顏色越淡。',note:'中國山水畫裡的「青綠山水」，綠色用的就是石綠。'},
 {id:'grind_black',name:'把木炭磨成粉',kind:'phys',at:'table',inputs:[['charcoal']],out:{pig_black:1},eqx:'木炭 —(研磨)→ 碳黑（顏料）',phen:'黑色的炭塊磨成極細的粉，輕輕一吹就飛起來。',use:'碳不溶於水、也不怕陽光，是最耐久的黑色。把碳黑和膠調在一起，就是墨。',note:'兩千年前的竹簡和帛書，字跡到今天還是黑的，靠的就是碳。'},
 {id:'egypt_blue',name:'燒製埃及藍',kind:'chem',at:'heat',T:850,inputs:[['sand','cuo','caco3'],['sand','cuo','quicklime'],['quartz','cuo','caco3'],['quartz','cuo','quicklime']],out:{pig_blue:1},eq:'CaCO3 + CuO + 4SiO2 -> CaCuSi4O10 + CO2',phen:'石英砂、黑色的氧化銅和石灰石一起燒了很久，冷卻後變成一團鮮豔的藍色。',use:'銅、鈣和二氧化矽在高溫下結合成矽酸銅鈣：一種很穩定、不溶於水的藍色晶體。這是人類第一種用化學反應「做」出來的顏料，古埃及人拿它畫壁畫和雕像。',note:'四千多年前就有了，後來配方失傳。1815 年，戴維分析了龐貝古城出土的藍色顏料，才知道它是銅、鈣和矽組成的。'},
 {id:'tech_paint',name:'顏料和染料',kind:'tech',inputs:[],out:{},eqx:'顏料（不溶的色粉）＋ 黏著劑 → 塗料　｜　染料（溶在水裡）→ 滲進纖維',phen:'顏料拌進灰泥、刷在牆上，乾了以後顏色牢牢黏在上面；衣服泡進染液，顏色滲進了每一根纖維。',use:'顏料是不溶於水的有色粉末，要靠灰泥、油或膠把它黏在東西表面；染料溶在水裡，能滲進布的纖維。人類最早的顏色，大多來自礦物：赤鐵礦的紅、孔雀石的綠、木炭的黑、石灰的白。植物裡也有顏色，像紫色高麗菜的花青素，但它會隨酸鹼變色，也比較容易褪。',note:'灰泥裡的熟石灰會吸收二氧化碳變回碳酸鈣，把顏料封在裡面——義大利的濕壁畫就是這樣畫的，幾百年都不褪色。'},
 /* ===== 葡萄：壓汁、發酵，罐壁才會結出酒石 ===== */
 {id:'grape_juice',name:'把葡萄壓成汁',kind:'phys',at:'table',inputs:[['grape']],out:{grapejuice:1},eqx:'葡萄 —(壓碎、擠汁)→ 葡萄汁',phen:'葡萄一壓就破，紫紅色的果汁流了出來。',use:'不必加水：葡萄本身就有很多水分和糖。和甘蔗不一樣的是，葡萄汁裡還有大量的酒石酸。',note:''},
 {id:'ferment_grape',name:'葡萄汁發酵',kind:'chem',at:'table',indoor:1,clean:1,inputs:[['grapejuice']],out:{grapewine:1,co2:1},eq:'C6H12O6 -> 2C2H5OH + 2CO2',phen:'放了幾天，紫紅色的汁液不斷冒出小氣泡，聞起來有酒香。',use:'酵母菌把糖分解成酒精和二氧化碳。葡萄皮上那層白粉裡本來就住著酵母菌，所以葡萄汁放著就會自己發酵。',note:'酒精越來越多，酒石酸氫鉀就越溶不下去，慢慢結晶在罐壁上，這就是酒石。甘蔗裡沒有酒石酸，所以甘蔗酒結不出酒石。'},
 {id:'tartar_k',name:'酒石加鉀的鹼',kind:'chem',at:'heat',T:80,pot:1,inputs:[['tartar','ash','water'],['tartar','lye'],['tartar','koh']],out:{},eqx:'酒石（酒石酸氫鉀）+ 碳酸鉀／氫氧化鉀 → 酒石酸鉀（少了鈉）',phen:'酒石一樣冒著細泡溶掉了。可是放涼以後，杯底只結出一些細碎的小結晶，長不出透明的大晶體。',use:'能把電變成聲音的大晶體是「酒石酸鉀鈉」：裡面同時要有鉀和鈉。鉀已經在酒石裡了，鈉得靠加進去的鹼。草木灰和氫氧化鉀只帶來更多的鉀，做出來的是酒石酸鉀，是另一種鹽類。',note:'要帶進鈉，可以用天然鹼、鹼湖水，或氫氧化鈉溶液。'},
 {id:'k_water',name:'把鉀丟進水裡',kind:'chem',at:'table',hot:1,inputs:[['potassium','water']],out:{koh:1,h2:1},eq:'2K + 2H2O -> 2KOH + H2',phen:'鉀浮在水面上四處亂竄，嘶嘶作響，冒出紫色的火焰！',use:'鉀的活性大到連水裡的氫都搶得出來，自己又變回氫氧化鉀。所以自然界找不到金屬鉀，只找得到它的化合物。',note:'現實中非常危險，只能用米粒大小，而且要有防護。'},
 {id:'na_water',name:'把鈉丟進水裡',kind:'chem',at:'table',hot:1,inputs:[['sodium','water']],out:{naoh:1,h2:1},eq:'2Na + 2H2O -> 2NaOH + H2',phen:'鈉熔成一顆銀色的小球，在水面上快速游動，嘶嘶冒氣，越來越小。',use:'鈉和水反應，放出氫氣，自己變成氫氧化鈉。反應比鉀溫和一些：同一族的金屬，越往下活性越大。',note:'現實中同樣危險。'},
 /* ===== 有意義的「失敗」 ===== */
 {id:'obs_clay',name:'火不夠旺的陶坯',kind:'obs',at:'heat',T:150,failOf:'pottery',inputs:[['clay']],out:{},eqx:'只是乾了',phen:'陶坯變乾、變硬了一點，但丟進水裡又化成一攤泥。',use:'只是水分蒸發（物理變化），黏土還是黏土。要讓它真的變成陶，溫度得再高——多放些木頭，讓火更旺。',note:''},
 {id:'obs_lime_fire',name:'溫度不夠的貝殼',kind:'obs',at:'heat',T:300,failOf:'calcine',inputs:[['caco3']],out:{},eqx:'沒有變化',phen:'被燻黑了，但敲開來還是原本的樣子。',use:'溫度不夠。營火的熱都散到空氣裡了——得用能把熱留住的窯，而且柴要夠多。',note:''},
 {id:'obs_cu_kiln',lose:['charcoal','coke','coal'],name:'溫度不夠的氧化銅與木炭',kind:'obs',at:'heat',T:500,failOf:'smelt_cu',inputs:[['cuo','charcoal'],['cuo','coke'],['cuo','coal']],out:{},eqx:'反應不完全',phen:'只有零星幾點紅色，大部分還是黑色粉末。',use:'溫度不夠高。需要送進更多空氣，讓火燒得更猛。',note:''},
 {id:'obs_fe_kiln',lose:['charcoal'],name:'溫度不夠的鐵礦與木炭',kind:'obs',at:'heat',T:700,failOf:'smelt_fe',inputs:[['hematite','charcoal'],['magnetite','charcoal']],out:{},eqx:'沒有變化',phen:'礦石燒得通紅，冷卻後還是原來的顏色。',use:'還原鐵的氧化物需要 1200 °C 以上，比煉銅更高。用木炭當燃料，而且鼓風不能停。',note:''},
 {id:'obs_cuo',name:'單獨加熱氧化銅',kind:'obs',at:'heat',T:700,alone:1,inputs:[['cuo']],out:{},eqx:'沒有變化',phen:'黑色粉末燒得通紅，冷卻後還是黑色。',use:'光加熱沒有用，還需要一種能把氧「搶走」的物質。',note:''},
 {id:'obs_sand',name:'單獨加熱石英砂',kind:'obs',at:'heat',T:900,alone:1,inputs:[['sand'],['quartz']],out:{},eqx:'沒有變化',phen:'沙子燒得發紅，卻一點也沒有熔化。',use:'二氧化矽的熔點高達 1700 °C。需要加入能降低熔點的東西（助熔劑）。',note:''},
 {id:'obs_coal_iron',name:'用煤直接煉鐵',kind:'obs',at:'heat',inputs:[],out:{},eqx:'鐵 + 硫 → 脆鐵',phen:'鐵是煉出來了，但燒紅後一敲就裂成碎塊。',use:'煤裡含有硫。硫混進鐵裡，鐵在高溫下就會變脆（叫做「熱脆」）。所以幾百年來，人們明知道煤比木炭便宜，卻沒辦法拿它煉鐵——直到有人想到先把煤裡的硫趕走。',note:''},
 {id:'obs_burn_air',name:'在通風的火裡悶東西',kind:'obs',at:'heat',T:300,air:1,lose:['wood','fiber','coal'],not:['hematite','magnetite','cuo','cassiterite','zno'],inputs:[['wood'],['fiber'],['coal']],out:{},eqx:'可燃物 + 氧氣 → 二氧化碳 + 灰（這是燃燒，不是乾餾）',phen:'空氣一灌進去，放在裡面的東西很快燒得一乾二淨，只剩一點灰。',use:'同樣是加熱，有沒有空氣差很多。空氣充足，東西會燒掉；隔絕空氣，氫和氧先跑掉，才會留下碳——這叫乾餾。鼓風爐和高爐不停灌進空氣，做不了乾餾；要找一個封得起來的地方。',note:'溫度太低燒不起來，溫度夠高又有氧就燒光。要留下碳，得同時做到「夠熱」和「沒有氧」。'},
 {id:'obs_zn_air',name:'在鼓風的爐子裡煉鋅',kind:'obs',at:'heat',T:950,air:1,lose:['zno','charcoal','coke','coal'],inputs:[['zno','charcoal'],['zno','coke'],['zno','coal']],out:{},eq:'2Zn + O2 -> 2ZnO',phen:'爐口竄出藍白色的火焰，四周落下一層白色的粉末。爐底什麼也沒有。',use:'鋅一煉出來就是蒸氣。鼓風爐裡到處是空氣，鋅蒸氣一碰到氧，就燒回白色的氧化鋅。煉鋅要在封閉、沒有空氣的地方，再把蒸氣引出來冷卻。',note:''},
 {id:'obs_pig_carbon',name:'和碳一起再燒的生鐵',kind:'obs',at:'heat',T:1400,fresh:1,inputs:[['pigiron','coke'],['pigiron','charcoal'],['pigiron','coal']],out:{},eqx:'沒有變化',phen:'生鐵熔了又凝固。敲一下，還是一樣脆。',use:'爐料裡還有碳，鐵水裡的碳就燒不掉，甚至吸得更多。要讓碳離開，爐料裡就不能再放碳——只留生鐵，然後用力鼓風。',note:''},
 {id:'obs_pig_low',lose:['coke'],name:'溫度不夠的高爐料',kind:'obs',at:'heat',T:900,failOf:'pig_iron',inputs:[['hematite','coke','caco3'],['hematite','coke','quicklime'],['magnetite','coke','caco3'],['magnetite','coke','quicklime']],out:{},eqx:'沒有鐵水流出來',phen:'爐料燒得通紅，卻沒有熔化。',use:'要讓鐵熔成鐵水得超過 1400 °C。舊的鼓風爐太矮、散熱太快；燃料也要用煤焦，而且風不能停。',note:''},
 {id:'obs_zn_open',lose:['zno','charcoal','coke','coal'],name:'沒有冷凝管的煉鋅',kind:'obs',at:'heat',T:950,failOf:'smelt_zn',failNeeds:1,inputs:[['zno','charcoal'],['zno','coke'],['zno','coal']],out:{},eqx:'沒有金屬留下',phen:'爐口冒出一陣藍白色的煙，爐底什麼也沒有。',use:'溫度是夠了，但鋅一生成就變成蒸氣飄走。要先學會把蒸氣冷卻、接住，再回窯裡煉。玻璃蒸餾器燒不到這麼熱。',note:'鋅在 907 °C 就會沸騰，比煉出它需要的溫度還低。'},
 {id:'obs_waterglass',name:'只加天然鹼的玻璃',kind:'obs',at:'heat',T:1000,not:['caco3','quicklime'],lose:['sand','quartz','natron'],inputs:[['sand','natron'],['quartz','natron']],out:{},eqx:'SiO₂ + Na₂CO₃ → Na₂SiO₃ + CO₂（水玻璃）',phen:'沙子真的熔了，冷卻後是一團透明的東西——可是滴上水，表面就慢慢變黏、化開。',use:'天然鹼讓二氧化矽在比較低的溫度熔化，但生成的矽酸鈉會溶於水，叫做「水玻璃」。要讓玻璃不怕水，還得加進含鈣的東西。',note:'鈉鈣玻璃的三種原料：矽砂（主體）、蘇打（助熔）、石灰石（安定）。窗戶和瓶子到今天還是這個配方。'},
 {id:'obs_potdry',name:'把鍋子放進冶煉爐',kind:'obs',at:'none',inputs:[],out:{},eqx:'太熱了：一下就煮乾、燒焦',phen:'窯和鼓風爐是用來把熱悶在裡面的。鍋子一放進去，裡面的東西劈啪亂濺，一下子就煮乾、燒焦，什麼也沒留下。',use:'加熱不是越熱越好。煮東西只需要讓水保持在沸騰附近；冶煉爐動輒上千度，適合石頭和金屬，不適合鍋子裡的東西。要煮，就用營火、爐灶，或實驗室的蒸餾器。',note:'選對加熱的工具，和選對材料一樣重要。'},
 {id:'obs_oil_cold',name:'油和鹼在常溫下混合',kind:'obs',at:'table',failOf:'soap_ash',inputs:[['oil','lye'],['oil','koh'],['oil','naoh'],['oil','natron','water'],['oil','natron'],['oil','limewater'],['oil','slaked','water'],['oil','ash','water'],['oil','sodawater'],['oil','ash']],out:{},eqx:'（反應太慢，幾乎看不出變化）',phen:'油浮在上面，清清楚楚分成兩層。用力攪一攪，變得有點混濁；放著不動，又慢慢分開了。',use:'油和鹼確實會反應，但在常溫下慢得幾乎看不出來。想讓一個反應變快，你已經知道最常用的辦法。',note:'材料沒有壞，撈起來還能再用。'},
 {id:'obs_dirty',name:'沒洗手就發酵',kind:'obs',at:'none',inputs:[],out:{},eqx:'被雜菌汙染：發霉、發臭',phen:'過了幾天，表面浮起一層灰綠色的毛，聞起來不是酒香，是餿味。整份都不能用了。',use:'手上有油汙，油汙裡藏著各種細菌和黴菌。它們跟著手進了罐子，長得比酵母菌還快。發酵的訣竅是「只讓想要的微生物長」——動手之前，先用肥皂把手洗乾淨。',note:'1847 年，醫師塞麥爾維斯發現：只要醫生接生前洗手，產婦的死亡率就大幅下降。那時還沒有人知道細菌。'},
 {id:'tech_wash',name:'肥皂為什麼洗得掉油',kind:'tech',inputs:[],out:{},eqx:'肥皂分子：親油端 ＋ 親水端',phen:'搓出泡沫，手上的油汙跟著水流走了。',use:'油和水不互溶，光用水沖不掉油。肥皂分子一端親油、一端親水：親油端插進油汙，親水端留在水裡，把油汙包成小顆粒帶走——連同躲在裡面的細菌。',note:'所以洗手要搓夠久，讓肥皂有時間把油汙包起來。'},
 {id:'obs_outdoor',name:'在戶外發酵',kind:'obs',at:'none',inputs:[],out:{},eqx:'發霉、發臭',phen:'放在露天的東西被太陽曬、被雨淋，引來一堆果蠅，表面長出一層灰綠色的黴，聞起來又酸又臭。',use:'發酵是靠特定的微生物（酵母菌、醋酸菌）慢慢工作。戶外忽冷忽熱，別的黴菌和細菌也會跑進來搶著長。要在溫度穩定、乾淨、能蓋起來的地方做——到屋子裡的實驗桌再試一次。',note:''},
 {id:'obs_bread_out',lose:['risen'],name:'在露天的火上烤麵糰',kind:'obs',at:'heat',T:180,outdoor:1,inputs:[['risen']],out:{},eqx:'外面焦了，裡面還是生的',phen:'朝火的那一面燒得焦黑，背面和中心卻還是黏黏的生麵糰。',use:'露天的火只烤得到一面，熱一下子就散掉。烤麵包需要四面八方都熱的密閉空間——屋子裡的爐灶。',note:''},
 {id:'obs_flatbread',lose:['dough'],name:'沒發酵就拿去烤',kind:'obs',at:'heat',T:180,inputs:[['dough']],out:{},eqx:'又硬又扁',phen:'烤出來的東西硬得像石頭，裡面一個洞也沒有。',use:'少了發酵產生的二氧化碳，麵糰撐不起來。先讓它放一放。',note:''},
 {id:'obs_cu_acid',name:'銅加稀硫酸',kind:'obs',at:'table',inputs:[['copper','h2so4'],['copper','hcl']],out:{},eqx:'沒有變化',phen:'銅片靜靜躺在酸裡，一顆氣泡也沒有。',use:'銅的活性比氫小，沒辦法把酸裡的氫趕出來，換成稀鹽酸也一樣。鐵和鋅可以。',note:'這是在常溫下。如果加熱呢？'},
 {id:'obs_water_elec',name:'直接電解淡水',kind:'obs',at:'cell',inputs:[['water']],out:{},eqx:'幾乎沒有變化',phen:'電極上幾乎看不到氣泡。',use:'純水幾乎不導電。需要先加入能解離出離子的物質（電解質），例如酸、鹼或鹽類。',note:''},
 {id:'obs_salt_solid',name:'電解固體食鹽',kind:'obs',at:'cell',inputs:[['salt']],out:{},eqx:'沒有變化',phen:'電極插在鹽粒裡，什麼事也沒發生。',use:'食鹽是電解質，但固體裡的離子被固定住、不能移動，所以不導電。要先溶進水裡。',note:''},
 {id:'obs_weak_elec',name:'電解醋或碳酸水',kind:'obs',at:'cell',inputs:[['vinegar'],['carbonic'],['water','vinegar'],['water','carbonic']],out:{},eqx:'氣泡又少又慢',phen:'兩極只有稀稀落落的小氣泡，比加了硫酸的水慢得多。',use:'醋酸和碳酸是弱酸，溶在水裡只有一小部分變成離子，導電能力差。這種叫弱電解質。',note:''},
 {id:'obs_nonelec',name:'電解糖水或酒精',kind:'obs',at:'cell',inputs:[['juice'],['ethanol'],['water','juice'],['water','ethanol']],out:{},eqx:'沒有變化',phen:'電極上一顆氣泡也沒有。',use:'糖和酒精溶在水裡還是一個個完整的分子，不會變成離子，所以不導電。這種叫非電解質。',note:'能不能導電，要看溶進水裡的東西會不會變成離子，和它溶不溶得進水沒有關係。'},
 {id:'obs_lowvolt',name:'電壓不夠的電解',kind:'obs',at:'cell',inputs:[],out:{},eqx:'沒有變化',phen:'電極上沒有動靜，頂多冒出一兩顆氣泡就停了。',use:'每一種物質要被電拆開，都有一個最低的電壓。電壓不夠，離子就是不肯在電極上放手。把伏打堆再疊高一些。',note:'不同的東西需要的電壓不一樣：銅離子最好說話，水和酸其次，食鹽水更高，熔化的強鹼最難。'},
 {id:'obs_no_cond',name:'沒接冷凝管就加熱',kind:'obs',at:'still',inputs:[],out:{},eqx:'蒸氣散到空氣裡',phen:'瓶口不斷冒出白煙，瓶裡的東西越來越少，卻什麼也沒接到。',use:'加熱會讓容易變成氣體的成分先跑出來。沒有冷凝管把蒸氣變回液體，它就全散到空氣裡了。',note:'蒸餾器上有「冷凝管」的開關，接上就能把蒸氣接住。'},
 {id:'obs_melt_only',name:'只加熱、不通電的強鹼',kind:'obs',at:'still',inputs:[],out:{},eqx:'熔化 → 冷卻後又凝固',phen:'白色的固體熔成透明的液體；火一熄，又凝回白色的固體。',use:'熔化只是物理變化。再怎麼加熱，它也不會自己分開。要拆開它，得靠別的力量。',note:''},
 {id:'obs_no_melt',name:'想把食鹽或草木灰燒熔',kind:'obs',at:'still',needElec:1,T:550,inputs:[['salt'],['ash'],['natron']],out:{},eqx:'沒有熔化',phen:'燒到發紅，還是一粒一粒的固體。電極插在裡面，什麼事也沒發生。',use:'食鹽要 801 °C、草木灰裡的碳酸鉀要 891 °C 才會熔化，實驗桌上的小爐子辦不到。有沒有含著同一種金屬、卻容易熔化得多的東西？',note:''},
 /* ===== 科技原理 ===== */
 {id:'tech_bucket',name:'木桶',kind:'tech',inputs:[],out:{},eqx:'木板吸水膨脹 → 縫隙密合',phen:'剛箍好的桶子會滲水。泡一陣子以後，一滴也不漏了。',use:'木頭吸了水會膨脹，板子和板子擠在一起，把縫堵死。箍得越緊越不漏。要把木板削得平整，得有金屬工具。',note:'在塑膠出現以前的幾千年，水、酒、油、醃菜，全是用木桶裝的。'},
 {id:'tech_fire',name:'燃燒三要素',kind:'tech',inputs:[],out:{},eqx:'可燃物 ＋ 助燃物（氧氣）＋ 達到燃點',phen:'快速摩擦讓木屑升溫到燃點，冒煙、起火。',use:'三個要素缺一不可。柴越多，同時在燒的木頭越多，火就越熱；柴燒完，溫度就掉下來。',note:''},
 {id:'tech_kiln',name:'為什麼窯比營火熱',kind:'tech',inputs:[],out:{},eqx:'同樣的柴，把熱留住',phen:'窯壁摸起來燙手，但裡面比外面熱得多。',use:'營火的熱大部分散到空氣裡。黏土窯壁不容易傳熱，把熱關在裡面，同樣的木頭能燒到更高的溫度。',note:''},
 {id:'tech_raft',name:'出海需要什麼',kind:'tech',inputs:[],out:{},eqx:'浮力 ＋ 淡水 ＋ 不會壞的食物',phen:'木頭綁成的筏子穩穩浮在水面上。',use:'木頭的密度比水小所以會浮。鹽能讓食物裡的微生物脫水，食物就不容易腐敗。海水不能喝，所以要用陶罐裝淡水。',note:''},
 {id:'tech_furnace',name:'為什麼鼓風能讓火更熱',kind:'tech',inputs:[],out:{},eqx:'燃料 ＋ 更多氧氣 → 更劇烈的燃燒',phen:'每壓一下風箱，炭火就由紅轉成亮黃白色。',use:'燃燒的快慢和氧氣的量有關。鼓風送進大量氧氣，溫度可以超過 1200 °C——但燃料也燒得更快。燃料也有差：木頭含有水分和一加熱就跑掉的氣體，再怎麼鼓風也只到 1000 °C 左右；幾乎是純碳的木炭才燒得更熱。',note:''},
 {id:'tech_bronze',name:'合金',kind:'tech',inputs:[],out:{},eqx:'銅 ＋ 錫 → 青銅',phen:'青銅斧頭砍樹，斧刃不會像純銅那樣捲起來。',use:'在金屬裡混入另一種金屬，原子排列被打亂，就不容易變形——所以合金通常比純金屬硬。',note:''},
 {id:'tech_sail',name:'帆',kind:'tech',inputs:[],out:{},eqx:'風的力 → 船的運動',phen:'帆一張開，船就自己動了起來。',use:'帆把風施加的力傳給船身。人類第一次用上了人力和獸力以外的動力。',note:''},
 {id:'tech_iron',name:'鐵器時代',kind:'tech',inputs:[],out:{},eqx:'鐵礦遍地都是，只是很難煉',phen:'十字鎬敲在岩壁上，火星四濺。',use:'熟鐵本身偏軟。鐵匠把刀刃埋在燒紅的木炭裡，讓表面吸進一點碳，再放進水裡急速冷卻，刀刃就變得又硬又利，工具的身體卻還保有韌性。碳的多寡決定了鐵的軟硬——這件事後面還會再遇到。',note:'最早的鐵其實不比青銅好用。鐵能取代青銅，靠的是鐵礦到處都有，不必像錫那樣千里迢迢運來。'},
 {id:'tech_blast',name:'高爐',kind:'tech',inputs:[],out:{},eqx:'更高的爐身 ＋ 煤焦 ＋ 持續鼓風',phen:'爐料從頂端一層層加進去，鐵水從底部流出來。',use:'爐身越高，熱氣往上走的時候能把上面的爐料預熱，熱量不浪費。木炭太脆，堆高了會被壓碎、把風堵住；煤焦夠硬，撐得住。',note:'高爐可以連續運轉好幾年不熄火。'},
 {id:'tech_distill',name:'蒸餾',kind:'tech',inputs:[],out:{},eqx:'加熱 → 汽化 → 冷卻 → 凝結',phen:'蒸氣通過繞成螺旋的銅管，在另一端滴成液體。',use:'沸點不同的物質會先後變成蒸氣，藉此可以把混合物分開。玻璃透明又不怕酸，從此可以安全地處理強酸。',note:''},
 {id:'tech_compass',name:'磁化',kind:'tech',inputs:[],out:{},eqx:'帶磁的磁鐵礦 ＋ 滲過碳的鐵針 → 磁針',phen:'用磁鐵礦順著同一個方向摩擦鐵針，把針懸起來，它總是指著同一個方向。',use:'熟鐵太軟，磁化了也留不住，所以先把針埋在炭火裡滲碳變硬，再拿去摩擦。地球本身就是一個大磁鐵，所以磁針會指向南北。',note:'大多數磁鐵礦只會被磁鐵吸引，自己並不帶磁。你手上這一塊卻能吸起鐵屑——它是怎麼變成磁鐵的？答案在很遠的地方。'},
 {id:'tech_ship',name:'鐵釘與生鏽',kind:'tech',inputs:[],out:{},eqx:'鐵 ＋ 氧氣 ＋ 水 → 鐵鏽',phen:'沒上油的鐵釘，泡過海水幾天就長出紅褐色的鏽。',use:'生鏽是緩慢的氧化，需要氧氣和水，鹽分會讓它更快。所以船上的鐵件要塗油，把空氣和水隔開。',note:'船越大，沉在水面下的部分（吃水）越深：浮力要等於船重，船越重就得排開越多的水。所以大船進不了淺海。'},
 {id:'tech_wheel',name:'水車',kind:'tech',inputs:[],out:{},eqx:'水的位能 → 輪子的動能 → 風箱',phen:'河水推著輪子，輪子上的凸輪一下一下壓著風箱。',use:'水從高處往低處流，帶著能量。水車把這份能量接過來，替人做重複又費力的事。爐子有了不會累的風箱，溫度才穩得住。',note:'中國在東漢就有用水車鼓風煉鐵的「水排」，比歐洲早了一千多年。'},
 {id:'tech_rod',name:'避雷針',kind:'tech',inputs:[],out:{},eqx:'閃電（電流）→ 沿金屬導入地下',phen:'一根高過所有樹的鐵桿，底下接著埋進土裡的銅線。',use:'閃電是雲和地面之間的放電。電會挑最容易走的路——又高又尖的金屬。',note:'1752 年富蘭克林的風箏實驗證明閃電就是電。那個實驗其實非常危險，千萬不要模仿。'},
 {id:'tech_magnet',name:'雷擊磁化',kind:'tech',inputs:[],out:{},eqx:'強大的電流 → 線圈裡的磁場 → 鋼被磁化',phen:'一聲巨響之後，線圈裡的鋼棒能吸起鐵屑了。',use:'電流流過的地方，周圍會有磁場。把導線繞成一圈一圈，圈裡的磁場就順著同一個方向。雷電的電流大得驚人，足以讓鋼棒裡原本亂七八糟的「小磁鐵」排成同一個方向，而且排好就不再亂掉。',note:'1820 年厄斯特發現通電的導線會讓指南針偏轉——電和磁原來是同一件事的兩面。還記得那塊自己帶磁的磁鐵礦嗎？天然磁石，就是很久以前被雷打過的磁鐵礦。'},
 {id:'obs_soft_magnet',name:'被雷打過的熟鐵',kind:'obs',at:'none',inputs:[],out:{},eqx:'磁化 → 很快消失',phen:'熟鐵棒吸起了幾粒鐵屑，才一轉眼，又全掉了下來。',use:'熟鐵幾乎不含碳，裡面的「小磁鐵」很容易排整齊，也很容易又亂掉。含碳多的鋼和生鐵比較硬，排好了就不容易亂，才能做成永久磁鐵。',note:'留不住磁也有用處：電磁鐵和電動機的鐵芯，要的就是這種一通電就有磁、一斷電就沒有的材料。'},
 {id:'tech_gen',name:'發電機',kind:'tech',inputs:[],out:{},eqx:'動能 → 電能（磁鐵與線圈相對運動）',phen:'搖動把手，磁鐵在線圈旁邊轉，接在線圈兩端的碳絲微微亮了。',use:'電流能產生磁；反過來，變動的磁也能產生電。只要磁鐵和線圈之間有相對運動，線圈裡就有電流。這就是所有發電廠的原理——不管燒的是煤、是水力還是風。',note:'1831 年法拉第發現電磁感應。有人問他這有什麼用，他說：「剛出生的嬰兒有什麼用？」'},
 {id:'tech_motor',name:'電動機',kind:'tech',inputs:[],out:{},eqx:'電能 → 動能（通電的線圈在磁場裡受力）',phen:'線圈一通電，就在磁鐵旁邊轉了起來，越轉越快。',use:'發電機是「轉動 → 電」，電動機（馬達）是「電 → 轉動」。兩者的構造幾乎一樣，只是倒過來用。水車的力氣只能用輪軸和連桿傳到旁邊；變成電以後，一條銅線就能送到遠處。',note:'水車推風箱是機械傳動，離不開河邊。電把「在哪裡產生力氣」和「在哪裡用力氣」分開了——這是電力改變世界的原因之一。'},
 {id:'tech_mask',name:'活性碳面具',kind:'tech',inputs:[],out:{},eqx:'有毒氣體 —(吸附)→ 留在活性碳表面',phen:'隔著面具吸氣，刺鼻的味道淡了很多。',use:'活性碳滿是小孔，氣體分子撞上去就被「黏」住了。空氣裡的氧和氮不太會被吸住，所以還是可以呼吸。',note:'活性碳吸滿了就沒有用了，要更換或重新加熱活化。'},
 {id:'tech_scope',name:'望遠鏡',kind:'tech',inputs:[],out:{},eqx:'物鏡聚光成像 → 目鏡放大',phen:'把鏡筒對準海平線。原本只是一抹灰影的地方，出現了樹和山壁。',use:'前面的大透鏡把遠方來的光聚成一個小小的像，後面的小透鏡再把這個像放大。',note:'1609 年伽利略把望遠鏡指向天空，看見了月球的坑洞和木星的衛星。'},
 {id:'tech_balloon',name:'熱氣球',kind:'tech',inputs:[],out:{},eqx:'空氣受熱 → 膨脹 → 密度變小 → 浮起來',phen:'火盆一燒旺，軟趴趴的氣囊慢慢鼓了起來，吊籃輕輕離開地面。',use:'空氣受熱會膨脹，同樣大小的一袋熱空氣，比外面的冷空氣輕。和船浮在水上是同一個道理：排開的空氣比氣球自己重，就會往上浮。火一熄，空氣冷下來，氣球就往下沉。木炭燒出的熱比同樣重的木頭多，又不冒煙，所以更耐飛。',note:'1783 年，法國的孟格菲兄弟在吊籃的火盆裡燒稻草和羊毛，載著兩個人飛越了巴黎。'},
 {id:'tech_acidlake',name:'火山口的酸湖',kind:'tech',inputs:[],out:{},eqx:'火山氣體（SO₂、HCl）+ 水 → 硫酸和鹽酸的混合酸',phen:'一池乳白帶綠的藍綠色湖水，冒著白煙，岸邊結著一層黃色的硫磺。把陶罐伸進去，舀上來的是一罐溫熱、刺鼻的酸。',use:'火山噴出的二氧化硫溶進湖水，再被空氣氧化成硫酸；噴出的氯化氫溶進去就是鹽酸。所以湖水是好幾種酸混在一起，還溶著鐵、鋁和硫磺。拿回屋裡用蒸餾器蒸餾：鹽酸會先揮發，要接上冷凝管才接得住；硫酸不揮發，留在燒瓶裡。',note:'印尼的伊真火山口有一座這樣的湖，酸鹼值比電池裡的電解液還低。山腳下的湖卻是鹼的——同一座火山，一酸一鹼。'},
 {id:'tech_radio',name:'無線電',kind:'tech',inputs:[],out:{},eqx:'電火花 → 電磁波 → 遠方的線圈 → 電流 → 聲音',phen:'你按下電鍵。火花劈啪一響——然後，耳機裡的晶體輕輕地答、答、答。',use:'快速變動的電流會把能量以波的形式送向四面八方，不需要導線。遠方的天線接住它，方鉛礦讓電流只能單向通過，酒石晶體把它變成振動——你就「聽見」了。',note:'1901 年馬可尼把三個點的訊號送過了大西洋。從那一天起，世界上沒有真正的孤島。'},
 {id:'tech_elec',name:'伏打堆的原理',kind:'tech',inputs:[],out:{},eqx:'負極 Zn → Zn²⁺ + 2e⁻　　電子經導線流向銅片',phen:'一片鋅、一片銅，中間夾一塊浸了鹽水的布。這樣一組一組往上疊，兩端接上導線，就有電流。',use:'鋅的活性比銅大，容易失去電子；電子經過導線流向銅片，形成電流，化學能就變成了電能。每一層大約 1 伏特，疊幾層電壓就是幾倍。鋅片會一點一點被吃掉，用久了要換；銅片不會。',note:'1800 年，伏打把鋅片、銀片和浸了鹽水的紙板疊成一堆，做出史上第一個能持續供電的電池。消息傳開後才幾個星期，就有人用它把水拆開了。'},
 {id:'tech_daniell',name:'丹尼耳電池',kind:'tech',inputs:[],out:{},eqx:'負極 Zn → Zn²⁺ + 2e⁻　　正極 Cu²⁺ + 2e⁻ → Cu',phen:'鋅片泡在硫酸鋅溶液裡，銅片泡在硫酸銅溶液裡，中間隔著一個沒上釉的陶罐。接上導線，電流又穩又久，銅片上還慢慢長出一層新的銅。',use:'伏打堆通電沒多久，銅片表面就積滿氫氣泡，電壓跟著掉下去。丹尼耳電池讓銅片泡在含銅的溶液裡：到銅片上的不再是氫氣，而是銅，所以電壓不會掉。陶罐把兩種溶液隔開，卻讓離子通得過。',note:'你之前把鋅直接丟進硫酸銅溶液，電子直接從鋅跳到銅離子上，能量全變成了熱。把兩邊隔開、逼電子繞過導線，同一個反應就變成了電。1836 年丹尼耳發明這種電池，後來的電報線路靠的就是它。'},
 {id:'tech_field',name:'農業的開始',kind:'tech',inputs:[],out:{},eqx:'採集 → 種植',phen:'把吃剩的穀粒埋進土裡，過一陣子長出了一樣的植物。',use:'大約一萬年前，人類開始自己種糧食。有了穩定的食物，才有人能專心去燒陶、煉銅。',note:''},
 {id:'farm_min',name:'最小因子定律',kind:'tech',inputs:[],out:{},eqx:'收成取決於最缺的那一樣',phen:'木桶能裝多少水，由最短的那塊木板決定。',use:'植物需要氮、磷、鉀、水和合適的酸鹼。其中一樣不夠，其他的再多也沒用。施肥前要先知道缺的是什麼。',note:'1840 年德國化學家李比希提出，現代肥料工業從這裡開始。'},
 {id:'farm_ph',name:'測量土壤的酸鹼',kind:'tech',inputs:[],out:{},eqx:'土 + 水 + 指示劑 → 顏色',phen:'把一點土泡在水裡，滴進紫色高麗菜指示劑，看顏色就知道土是酸還是鹼。',use:'大多數作物喜歡接近中性、略偏酸的土。太酸或太鹼，養分就算在土裡，根也吸收不到。',note:''},
 {id:'farm_lime',name:'用石灰改良酸性土',kind:'tech',inputs:[],out:{},eqx:'酸 + Ca(OH)₂ → 鹽類 + 水',phen:'撒過熟石灰的田，再測一次，顏色往紫色那邊回來了。',use:'酸鹼中和用在田裡。熟石灰是鹼，能把土裡過多的酸中和掉。但撒太多會變成鹼性，一樣長不好——所以要邊撒邊測。',note:'現在農民用的是比較溫和的石灰石粉或白雲石粉。'},
 {id:'farm_npk',name:'肥料三要素',kind:'tech',inputs:[],out:{},eqx:'氮 N　磷 P　鉀 K',phen:'施了肥的那一區，葉子明顯比較綠、長得比較快。',use:'氮長葉子、磷長根和果實、鉀讓莖強壯。草木灰主要補鉀，堆肥主要補氮，鳥糞石主要補磷。作物收走以後，這些養分也跟著被帶走，所以田要一直補。',note:''},
 {id:'tech_hut',name:'為什麼茅草屋冬暖夏涼',kind:'tech',inputs:[],out:{},eqx:'一層層的草 ＝ 很多不會流動的空氣',phen:'外面颳著風，棚子裡卻暖和多了。',use:'空氣是熱的不良導體。草和葉子之間夾著許多小空隙，空氣被困在裡面動不了，熱就不容易傳出去。羽絨衣、保麗龍也是同一個道理。',note:''},
 {id:'tech_cabin',name:'榫卯',kind:'tech',inputs:[],out:{},eqx:'凸的榫 ＋ 凹的卯',phen:'兩根木頭不用釘子就牢牢咬在一起。',use:'把力分散到木頭本身，而不是集中在一根釘子上。但要做出精準的榫頭，得先有夠硬的金屬工具。',note:''},
 {id:'tech_brick',name:'磚瓦與灰泥',kind:'tech',inputs:[],out:{},eqx:'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O',phen:'剛砌好的牆還有點軟，過幾個星期就硬得敲不動。',use:'磚瓦是燒過的黏土，不怕火也不怕水。磚和磚之間的灰泥會慢慢吸收空氣裡的二氧化碳，變回堅硬的碳酸鈣——你在第一章做過的那個反應，現在撐著你的房子。',note:''},
 {id:'tech_rc',name:'鋼筋混凝土',kind:'tech',inputs:[],out:{},eqx:'混凝土（耐壓）＋ 鋼筋（耐拉）',phen:'樓板上站了人也不會裂。',use:'混凝土很耐壓，但一拉就裂；鋼正好相反，很耐拉。把鋼筋埋進混凝土，兩種力都撐得住。巧的是，兩者受熱膨脹的程度幾乎一樣，所以熱脹冷縮時不會互相扯開。',note:'1867 年法國園丁莫尼埃為了做不會裂的花盆而發明。'},
 {id:'tech_beacon',name:'電燈',kind:'tech',inputs:[],out:{},eqx:'電能 → 熱 → 光',phen:'碳絲亮了起來。',use:'電流通過很細的碳絲，碳絲發熱到發光。燈泡裡不能有氧氣，不然燒到白熱的碳絲一下就燒掉了——還記得燃燒三要素嗎？',note:'1879 年愛迪生第一顆成功的燈泡，用的是碳化的棉線，亮了十幾個小時；隔年換成碳化的竹絲，可以亮一千多個小時。'}
];
const RMAP={};REACTIONS.forEach(r=>RMAP[r.id]=r);

const F=id=>s=>!!s.found[id],A=id=>s=>!!s.abil[id],V=i=>s=>!!s.seen[i],HAS=t=>s=>s.st.some(x=>x.type===t&&x.done);
const QUESTS=[
 {id:'q_wreck',ch:'第一章　火與渡海　｜　貝殼島',goal:'到沙灘上那艘破船找找有沒有能用的東西',hint:'「船就擱淺在你醒來的地方往西幾步。走到旁邊按 E（或點它）。空著手，什麼也做不了。」',done:s=>!!s.known._wreck||!!s.abil.axe,
  after:'一把鐵斧。\n\n它又舊又鈍，卻是你和這座島之間的第一樣工具——也是這片海上唯一的一塊鐵。它是怎麼從石頭變成鐵的？你知道道理，但還沒有親手做過。\n\n人類花了幾十萬年才學會把石頭綁在木棍上。你不必從那裡開始——但接下來的每一步，都得自己走。'},
 {id:'q_wood',ch:'第一章　火與渡海　｜　貝殼島',goal:'走到樹旁邊，用斧頭砍樹，蒐集 3 個木頭',hint:'「靠近樹按 E（或點它），要砍好幾下。天黑以前，一定要先有火。」',done:s=>(s.inv.wood||0)>=3||s.st.length>0},
 {id:'q_campfire',ch:'第一章　火與渡海　｜　貝殼島',goal:'打開「建造」，在空地上堆一座營火',hint:'「面向一塊空地，選營火。木頭不夠的話，之後走過去按 E 再補。」',done:HAS('campfire')},
 {id:'q_fire',ch:'第一章　火與渡海　｜　貝殼島',goal:'走到營火旁，添柴、點火',hint:'「柴越多，火越旺、燒得越久。看著溫度計，試試放 2 根和放 6 根差多少。」',done:A('fire'),
  after:'火光亮起來的那一刻，你鬆了一口氣。\n\n筆記上寫著：「人類學會用火，是四十萬年前的事。從火到電，我們走了四十萬年。你不用那麼久——但每一步都省不掉。」'},
 {id:'q_pottery',ch:'第一章　火與渡海　｜　貝殼島',goal:'到湖邊挖黏土，放進營火裡燒成陶',hint:'「火不夠旺，陶坯只會變乾，不會變硬。要燒到 600 °C 以上，而且要撐得夠久——柴一次放 8 根以上試試。」',rx:['pottery'],done:F('pottery'),
  after:'陶坯變成了磚紅色，敲起來鏗鏘作響。\n\n你有了第一個鍋子。從現在起，你可以在火上煮液體、用罐子裝氣體，也可以蓋陶窯和實驗桌了。'},
 {id:'q_evap',ch:'第一章　火與渡海　｜　貝殼島',goal:'用陶鍋在營火上煮海水，取得食鹽',hint:'「走到海邊按 E 裝海水。煮沸只需要 100 °C，一兩根柴就夠。」',rx:['evap'],done:F('evap'),
  after:'水煮乾了，鍋底留下一層白色的結晶。\n\n筆記翻到下一頁：「火、陶、鹽——活下去需要的，這座島都給你了。但它只有這些。\n\n東北方有一座更大的島，那裡的石頭裡藏著別的東西。造一艘木筏吧。」'},
 {id:'q_raft',ch:'第一章　火與渡海　｜　貝殼島',goal:'在沙灘上造一艘木筏',hint:'「站在沙灘上，建造選木筏。木頭 8、藤蔓纖維 4、食鹽 2。出發前多帶些黏土——那邊的湖邊只有一點點。黏土和石頭挖完就沒了，省著用；樹砍了會慢慢長回來。」',done:A('raft')},
 {id:'q_1',ch:'第一章　火與渡海　｜　貝殼島',goal:'划向東北方的綠岩島',hint:'「走到木筏旁邊就能上去。上岸以後它會停在原地等你。淺色的海過得去，深色的海別硬闖。」',done:V(1),
  after:'綠岩島。\n\n岸邊的石縫裡塞著一個陶罐，裡面是筆記的第二章：\n\n「這裡的石頭，敲開來有的帶綠色、有的是深褐色。裡面藏著金屬。\n\n但營火的溫度不夠。你需要一座窯、更好的燃料，和一座能把風灌進去的爐子。\n\n爐子要用灰泥砌。山壁上灰白色的石頭和貝殼是同一種東西——燒過、加水、拌沙，就是灰泥。」'},
 {id:'q_kiln',ch:'第二章　金屬　｜　綠岩島',goal:'用黏土蓋一座陶窯',hint:'「黏土 6 份。營火的熱都散掉了，窯能把熱留住。這座島湖邊的黏土不多，不夠就回貝殼島挖。」',done:HAS('kiln')},
 {id:'q_calcine',ch:'第二章　金屬　｜　綠岩島',goal:'把石灰石（或貝殼）燒成能做灰泥的「石灰」',hint:'「灰白色礦脈的石頭，和貝殼是同一種東西。火要夠熱，它才會變質——多熱？放在哪裡燒？自己試。失敗也是一種發現。」',rx:['calcine'],done:F('calcine')},
 {id:'q_slake',ch:'第二章　金屬　｜　綠岩島',goal:'蓋一張實驗桌，把燒出來的生石灰變成熟石灰',hint:'「實驗桌要 4 根木頭。生石灰很『渴』。小心燙。」',rx:['slake'],done:F('slake')},
 {id:'q_mortar',ch:'第二章　金屬　｜　綠岩島',goal:'調出能把磚石黏在一起的灰泥',hint:'「羅馬人用燒過的石頭、沙和水，把整座城黏起來。沙灘上的沙堆就是石英砂；石頭裡敲出來的石英，敲碎也行。」',rx:['mortar'],done:F('mortar')},
 {id:'q_charcoal',ch:'第二章　金屬　｜　綠岩島',goal:'做出比木頭更好的燃料：木炭',hint:'「木頭直接燒只會變成灰。如果只給它熱、不給它空氣呢？陶窯有兩個放東西的地方。」',rx:['charcoal'],done:F('charcoal')},
 {id:'q_furnace',ch:'第二章　金屬　｜　綠岩島',goal:'蓋一座鼓風爐',hint:'「黏土 4、灰泥 2、木頭 2、藤蔓纖維 2。黏土要到湖邊找：這座島只有一點，貝殼島比較多。」',done:HAS('furnace'),
  after:'爐子砌好了，旁邊接著一具風箱。\n\n筆記：「七千年前，有人把綠色的石頭和木炭一起丟進這樣的爐子，流出來的東西改變了世界。記得——風不能停。」'},
 {id:'q_smelt_cu',ch:'第二章　金屬　｜　綠岩島',goal:'從帶綠色礦脈的石頭裡煉出銅',hint:'「綠色的石頭燒過會變黑——那還不是銅。要有東西把黑色粉末裡的氧搶走。溫度要很高，風不能停。」',rx:['smelt_cu'],done:F('smelt_cu')},
 {id:'q_smelt_sn',ch:'第二章　金屬　｜　綠岩島',goal:'找到深褐色礦脈的石頭，煉出錫',hint:'「做法和煉銅一樣，溫度低一點就行。」',rx:['smelt_sn'],done:F('smelt_sn')},
 {id:'q_bronze',ch:'第二章　金屬　｜　綠岩島',goal:'做出比銅更硬的金屬',hint:'「純銅太軟，做不了斧頭。你手上有兩種金屬。」',rx:['bronze'],done:F('bronze')},
 {id:'q_bronze_tools',ch:'第二章　金屬　｜　綠岩島',goal:'在「建造」裡打造青銅工具',hint:'「青銅 3、木頭 2。」',done:A('bronze_tools'),
  after:'青銅斧一揮，樹幹應聲而斷。\n\n筆記：「有了工具，才造得出真正的船，也蓋得出像樣的房子。\n\n有了屋頂，就能做些需要耐心的事——讓看不見的小東西替你把甘蔗汁變成酒、把麵糰發起來。不過動手之前，先把手洗乾淨。記得火堆裡清出來的灰嗎？」'},
 {id:'q_sail',ch:'第二章　金屬　｜　綠岩島',goal:'在沙灘上造一艘帆船',hint:'「木頭 10、藤蔓纖維 6、青銅 2。」',done:A('sail'),
  after:'帆一張開，船就自己動了。\n\n筆記：「東南方那座冒煙的島，石頭是紅色和黑色的，湖邊結著白色的鹼。帶上黏土和灰泥，到那邊再蓋一座爐子。」'},
 {id:'q_2',ch:'第二章　金屬　｜　綠岩島',goal:'航向東南方的火山島',hint:'「現在你可以穿過比較深的海了。」',done:V(2),
  after:'火山島。黑色的沙灘，空氣裡有一點硫磺味。\n\n筆記的第三章被壓在一塊紅色的石頭下面：\n\n「鐵。玻璃。然後是酸。有了酸，化學才真正開始。」'},
 {id:'q_iron',ch:'第三章　鐵與玻璃　｜　火山島',goal:'從紅褐色或黑色礦脈的石頭裡煉出鐵',hint:'「這裡的石頭很硬，要青銅工具才敲得開。道理和煉銅一樣，但鐵抓氧抓得更緊——要更熱。」',rx:['smelt_fe','smelt_fe2'],done:s=>!!(s.found.smelt_fe||s.found.smelt_fe2)},
 {id:'q_forge',ch:'第三章　鐵與玻璃　｜　火山島',goal:'把海綿鐵打成能用的熟鐵',hint:'「爐子裡拿出來的那一團，全是孔，一敲就碎——渣還混在裡面。趁它燒紅，拿到實驗桌的石砧上用力打。兩塊才打得出一塊。」',rx:['forge'],done:F('forge')},
 {id:'q_iron_tools',ch:'第三章　鐵與玻璃　｜　火山島',goal:'打造鐵製工具',hint:'「熟鐵 3、木頭 2、木炭 1。熟鐵太軟，刀刃要埋在炭火裡燒過，再放進水裡。」',done:A('iron_tools')},
 {id:'q_glass',ch:'第三章　鐵與玻璃　｜　火山島',goal:'做出透明的玻璃',hint:'「沙子的主要成分是二氧化矽，但它自己很難熔。古埃及的工匠發現，湖邊某種白色的東西能讓沙子在比較低的溫度熔化；可是那樣做出來的玻璃泡水會壞，還得再加一樣東西。」',rx:['glass'],done:F('glass')},
 {id:'q_distill',ch:'第三章　鐵與玻璃　｜　火山島',goal:'在屋裡的實驗室裝一套玻璃蒸餾器',hint:'「玻璃 3、銅 1，銅是用來繞冷凝管的。精細的玻璃器材要放在屋子裡——先蓋一間木屋，進屋安裝。」',done:A('distill'),
  after:'透明的器皿在火光下閃閃發亮。你第一次能「看見」反應在容器裡發生。\n\n筆記：「一千兩百年前，煉金術士把一種藍綠色的晶體放進蒸餾器，得到了能溶解金屬的液體。」'},
 {id:'q_h2so4',ch:'第三章　鐵與玻璃　｜　火山島',goal:'用蒸餾器從藍綠色的礦石裡製造硫酸',hint:'「煉金術士叫它『礬油』。把藍綠色礦脈敲出來的晶體加熱，冒出來的氣體要有水接住。」',rx:['h2so4'],done:F('h2so4')},
 {id:'q_cuo_acid',ch:'第三章　鐵與玻璃　｜　火山島',goal:'做出藍色的硫酸銅溶液',hint:'「銅自己不怕稀硫酸——至少冷的、稀的不怕。銅的某種黑色粉末就不一樣了，你煉銅時見過它。」',rx:['cuo_acid','cu_hot_acid'],done:s=>!!(s.found.cuo_acid||s.found.cu_hot_acid)},
 {id:'q_fe_cuso4',ch:'第三章　鐵與玻璃　｜　火山島',goal:'把鐵放進藍色的硫酸銅溶液',hint:'「看看鐵的表面長出什麼。」',rx:['fe_cuso4'],done:F('fe_cuso4'),
  after:'鐵的表面長出了銅。\n\n沒有火，沒有爐子，一種金屬就把另一種金屬從水裡「趕」了出來。\n\n筆記在這裡畫了一個大大的問號：「為什麼是鐵趕走銅，而不是銅趕走鐵？金屬之間，有強弱之分。記住這件事。它是通往電的鑰匙。」'},
 {id:'q_compass',ch:'第三章　鐵與玻璃　｜　火山島',goal:'做一個指南針',hint:'「黑色、會吸鐵的磁鐵礦 1 份，熟鐵 1 份，木炭 1 份。熟鐵太軟，留不住磁；先讓針在炭火裡變硬。」',done:A('compass')},
 {id:'q_ship',ch:'第三章　鐵與玻璃　｜　火山島',goal:'在沙灘上造一艘遠洋帆船',hint:'「木頭 12、藤蔓纖維 6、熟鐵 4。出發前把硫酸、硫酸銅、銅、玻璃、木炭都備足。大船吃水深，回不了淺海——要回貝殼島、綠岩島，得換回帆船。」',done:A('ship'),
  after:'船造好了。\n\n筆記：「正北方，雷聲不斷的那座島。我在那裡蓋了一座塔，卻沒能點亮它。那裡的石頭裡，有最後一種你需要的金屬。」'},
 {id:'q_3',ch:'第三章　鐵與玻璃　｜　火山島',goal:'航向北方的雷鳴島',hint:'「最深的海，現在也攔不住你了。」',done:V(3),
  after:'雷鳴島。山頂矗立著一座沒有亮過的塔。\n\n筆記的最後一章：\n\n「閃電是天上的電。我想把它裝進罐子裡。\n\n我找到了那種金屬——它的活性比鐵還大。可是它一煉出來就變成煙跑掉，我用盡方法都留不住。\n\n如果你有蒸餾器，也許你做得到。」'},
 {id:'q_coke',ch:'第四章　煤與電　｜　雷鳴島',goal:'把烏黑發亮的石頭變成能煉鐵的燃料',hint:'「這座島的山壁裡夾著一種黑得發亮、點得著的石頭。直接拿它當燃料煉鐵，鐵會脆得一敲就碎——我試過了，你也可以試試。想想木頭是怎麼變成木炭的。」',rx:['coke'],done:F('coke')},
 {id:'q_blast',ch:'第四章　煤與電　｜　雷鳴島',goal:'蓋一座高爐',hint:'「黏土 6、灰泥 4、熟鐵 4、藤蔓纖維 2。鐵是用來箍住爐身的。」',done:HAS('blast'),
  after:'爐子比你還高出一倍。\n\n筆記：「1709 年，一個英國鐵匠把悶過的煤倒進這樣的爐子。從那天起，鐵不再是一塊一塊敲出來的，而是像水一樣流出來。」'},
 {id:'q_pig_iron',ch:'第四章　煤與電　｜　雷鳴島',goal:'用高爐煉出像水一樣流動的鐵',hint:'「鐵礦和煤焦之外，還要一種能把礦石裡的砂石雜質帶走的石頭——你很早就認識它了。要比以前煉鐵更熱。」',rx:['pig_iron'],done:F('pig_iron')},
 {id:'q_steel',ch:'第四章　煤與電　｜　雷鳴島',goal:'把又硬又脆的生鐵變成鋼',hint:'「生鐵脆，是因為裡面的碳太多。把生鐵取出來，單獨放回高爐再燒一次——這次爐料裡別放煤焦，只管用力鼓風。空氣裡有什麼東西，能把碳帶走？」',rx:['steel','steel_o2'],done:s=>!!(s.found.steel||s.found.steel_o2)},
 {id:'q_smelt_zn',ch:'第四章　煤與電　｜　雷鳴島',goal:'從淺藍色礦脈的石頭裡煉出鋅',hint:'「要鐵製工具才敲得開。前半和煉銅很像。但鋅很怪：還沒熔成一灘，就先變成蒸氣飄走了——得想辦法把蒸氣留下來。蒸氣還怕空氣，一碰到就燒回去，所以鼓風的爐子不行。」',rx:['smelt_zn'],done:F('smelt_zn')},
 {id:'q_zn_acid',ch:'第四章　煤與電　｜　雷鳴島',goal:'在實驗桌把鋅放進稀硫酸',hint:'「和鐵比比看，誰冒泡比較快？留下來的溶液也有用。」',rx:['zn_acid'],done:F('zn_acid')},
 {id:'q_elec',ch:'第四章　煤與電　｜　雷鳴島',goal:'在屋裡的實驗室疊一座伏打堆',hint:'「一片鋅、一片銅、一塊浸了鹽水的布，一層一層往上疊：鋅 2、銅 2、食鹽 1、藤蔓纖維 1。這麼嬌貴的東西，木屋的桌子放不了——要磚瓦屋以上：磚瓦 8、灰泥 3、木頭 4。」',done:A('elec'),
  after:'導線兩端碰在一起時，跳出了一點小小的火花。\n\n四十萬年前的那堆營火，走到了這裡。\n\n筆記：「有了電，連水都可以拆開。」'},
 {id:'q_electro_water',ch:'第四章　煤與電　｜　雷鳴島',goal:'用電解槽把水拆成氫氣和氧氣',hint:'「先直接電解淡水試試。不行的話，想想什麼東西能幫水導電。」',rx:['electro_water'],done:F('electro_water')},
 {id:'q_daniell',ch:'第四章　煤與電　｜　雷鳴島',goal:'讓電穩定下來，撐得住一整夜的燈',hint:'「伏打堆通電沒多久，銅片上就積滿氣泡，電也跟著弱下去——拿來拆水還行，要點一整夜的燈可不夠。如果銅片泡的不是鹽水，而是本來就含銅的藍色溶液呢？鋅那一邊，也給它自己的溶液。回屋裡在伏打堆旁邊改裝：硫酸銅溶液 1、硫酸鋅溶液 1、陶器 1（把兩種溶液隔開）。」',done:A('daniell')},
 {id:'q_beacon',ch:'第四章　煤與電　｜　雷鳴島',goal:'把材料帶到山頂，點亮電燈訊號塔',hint:'「走到塔旁邊按 E。銅 3（導線）、玻璃 1（燈罩）、碳絲 1（燈絲）、鋼 2（燈架）。碳絲？把細細的植物纖維封進陶罐，像悶木炭那樣悶——但要燒得比悶木炭熱得多。」',done:A('beacon'),
  after:'塔亮了。\n\n筆記的最後一頁只有一行字：\n「我沒能做完。希望撿到這本筆記的人，可以。」\n\n你等了一整夜。海面上沒有任何回應。\n\n光只能照到看得見的地方。要讓更遠的人知道你在這裡，需要一種走得比光更遠、連山和海平線都擋不住的東西。\n\n——筆記到這裡就沒有了。從現在起，每一頁都要你自己寫。'},
 {id:'q_rod',ch:'第五章　遠方',goal:'在雷鳴島立一根避雷針',hint:'「這座島的雷打個不停。閃電是電——如果能讓它乖乖打在你指定的地方呢？熟鐵 3、銅 2、木頭 2。」',done:HAS('rod')},
 {id:'q_magnet',ch:'第五章　遠方',goal:'用雷電做出一根磁鐵',hint:'「避雷針底下的銅線繞成了一圈一圈。把一根金屬棒放進圈裡，然後——等。記得站遠一點。太軟的鐵留不住磁，要用硬的。」',done:s=>!!s.known._magnet,
  after:'鐵棒還是那根鐵棒，卻能吸起地上的鐵屑了。\n\n電流過的地方，留下了磁。\n\n那麼反過來——讓磁動起來，會不會生出電？'},
 {id:'q_gen',ch:'第五章　遠方',goal:'讓河水替你發電',hint:'「先在河邊蓋一座水車。再做一台發電機裝上去：磁鐵 1、銅 3（繞成線圈）、木頭 2。電池裡的鋅片會一點一點溶掉；轉動的磁鐵不會。電要送到屋裡，就拉銅線。」',done:A('gen')},
 {id:'q_actc',ch:'第五章　遠方',goal:'把木炭變成能抓住毒氣的活性碳',hint:'「火山島的山頂冒著嗆人的煙，上次差點把你燻倒。木炭本來就會吸味道，但還不夠。如果讓滾燙的水蒸氣在木炭上蛀出更多的孔呢？要很熱，而且不能讓它燒起來。」',rx:['actcarbon'],done:F('actcarbon')},
 {id:'q_mask',ch:'第五章　遠方',goal:'做一副活性碳面具',hint:'「活性碳 2、藤蔓纖維 3、玻璃 1（護目鏡）。」',done:A('mask')},
 {id:'q_acid',ch:'第五章　遠方',goal:'戴著面具走進火山口，看看裡面有什麼',hint:'「火山島正中央，寸草不生的那一圈。」',done:s=>!!s.known._acid,
  after:'一整池的酸。不只硫酸，聞起來還有鹽酸的味道。\n\n你想起在蒸餾器前面守著一點一點滴下來的那一小瓶。\n\n大自然從來不小氣，只是把東西混在一起、放在不好拿的地方。帶回去用蒸餾器蒸餾，才分得開。'},
 {id:'q_lens',ch:'第五章　遠方',goal:'把玻璃磨成透鏡',hint:'「玻璃是透明的，但平平的玻璃只是窗戶。什麼東西比玻璃還硬，可以一點一點把它磨成弧形？你腳下到處都是。」',rx:['lens'],done:F('lens')},
 {id:'q_scope',ch:'第五章　遠方',goal:'做一支望遠鏡，看看海的另一邊',hint:'「透鏡 2、銅 1、木頭 1。」',done:A('scope'),
  after:'你把望遠鏡對準遠方的海平線。\n\n西邊那團怎麼也散不掉的雲，透過鏡片，看得清清楚楚：雲的縫隙裡，露出一道又高又直的岩壁——是一座島，山頂比雲還高。\n\n四周的海面泛著白色的碎浪：暗礁。沒有任何一艘船過得去。\n\n但如果不走海路呢？\n\n<span class="muted">（按 Q，或右上角的 🔭，可以朝你面對的方向望遠。遠方的霧會散開。）</span>'},
 {id:'q_balloon',ch:'第五章　遠方',goal:'造一個能載人的熱氣球',hint:'「藤蔓纖維 12（織氣囊）、木頭 4（吊籃）、陶器 1（火盆）。空氣燒熱了會變輕——煙為什麼總是往上飄？」',done:HAS('balloon')},
 {id:'q_4',ch:'第五章　遠方',goal:'乘熱氣球飛到雲裡的那座島',hint:'「走到熱氣球旁邊按 E，把柴火放進火盆就能升空。木頭燒得快，木炭耐燒得多。用方向鍵或點畫面操控方向，飛到陸地上空按 E 降落。燃料燒完，氣球就會往下掉——在海上的話，風把你吹到哪裡，就是哪裡。」',done:V(4),
  after:'雲頂島。\n\n沒有筆記，沒有陶罐，沒有任何人來過的痕跡。\n\n岩壁上嵌著一種鉛灰色的石頭，斷面亮得像鏡子，一塊一塊都是整齊的方塊。'},
 {id:'q_galena',ch:'第五章　遠方',goal:'敲開鉛灰色、亮得像鏡子的石頭',hint:'「要鐵製工具。」',done:s=>!!s.known.galena},
 {id:'q_rochelle',ch:'第五章　遠方',goal:'做出一顆能把電變成聲音的晶體',hint:'「綠岩島的林子邊長著野葡萄。釀過幾次葡萄酒以後，罐子內壁會結一層粗粗的東西，別刷掉。它是酸性的——拿湖邊那種白色的鹼去溶它，慢慢加熱，再放涼。」',rx:['rochelle'],done:F('rochelle')},
 {id:'q_radio',ch:'終章　回音',goal:'造一台無線電發報機，把訊號送出去',hint:'「銅 6（線圈和天線）、方鉛礦 1、酒石晶體 1、玻璃 1、木頭 4。要有發電機才推得動。蓋在哪裡都可以——波不需要路。」',done:A('radio'),
  after:'發報機架好了。天線高高地立著，線圈接上了發電機，嗡嗡地響。\n\n<b>走到發報機旁邊按 E，用電鍵把訊號送出去。</b>'},
 {id:'q_free',ch:'自由探索',goal:'把知識圖鑑補齊',hint:'「氧氣能讓什麼燒得更旺？酸和鹼碰在一起呢？甘蔗汁放著會怎樣？」',done:s=>false},
 /* ---- 支線：不做也不會卡住主線 ---- */
 {id:'s_ind',side:1,ch:'支線　石灰的循環',goal:'找出一種遇到酸鹼會變色的汁液，拿石灰水試試',hint:'「草地上紫色的菜。把顏色煮出來。熟石灰再加水，取澄清的部分就是石灰水。以後每做出一種新的液體，都可以拿它來試試。」',rx:['ind_base'],done:F('ind_base')},
 {id:'s_co2',side:1,ch:'支線　石灰的循環',goal:'把石灰水變回石頭',hint:'「石灰石燒的時候，有東西從爐口跑掉了，抓不住。但同一種氣體，你身上就有。」',rx:['breath','limewater_co2'],done:s=>!!(s.found.breath||s.found.limewater_co2),
  after:'澄清的液體變成一片白色混濁。\n\n瓶底的白色沉澱，和貝殼、石灰石是同一種東西。\n\n石頭變成氣體和粉末，粉末變成溶液，溶液又變回石頭。物質沒有消失，只是換了組合。'},
 {id:'s_koh',side:1,ch:'支線　更強的鹼',goal:'做出比草木灰水更強的鹼',hint:'「草木灰泡水是弱鹼，石灰水也是鹼。兩種倒在一起，沉下去的是什麼？留在水裡的又是什麼？」',rx:['causticize'],done:F('causticize')},
 {id:'s_airship',side:1,ch:'支線　天空',goal:'造一艘不用燒柴、想去哪就去哪的氫氣飛船',hint:'「熱氣球得一直燒柴，風往哪吹也很難違抗。如果氣囊裡裝的是最輕的那種氣體呢？再加上一台會轉的電動機和一顆穩定的電池。」',done:HAS('airship')},
 {id:'s_davy',side:1,ch:'支線　更強的鹼',goal:'把藏在強鹼裡的金屬抓出來',hint:'「那種更強的鹼，在水裡通電只會冒出氫氣和氧氣。先把水煮乾，留下白色的固體；再讓固體自己熔化，接上電極試試。電壓要很高，伏打堆得疊得比平常高得多。」',rx:['molten_koh','molten_naoh'],done:s=>!!(s.found.molten_koh||s.found.molten_naoh)},
 {id:'s_aroma',side:1,ch:'支線　霧裡的香氣',goal:'從小島的植物取得樟腦、香茅油和香草精',hint:'「霧裡還藏著幾座小島。有的樹聞起來像衣櫃，有的草聞起來像檸檬，有的藤上掛著黑色的豆莢。香氣會跟著水蒸氣跑，也溶得進酒精。」',rx:['camphor_dist','citro_dist','vanilla_ext'],done:s=>!!(s.found.camphor_dist&&s.found.citro_dist&&s.found.vanilla_ext)},
 {id:'s_sulfur',side:1,ch:'支線　火山的禮物',goal:'在火山口採到硫磺，帶回實驗室燒燒看',hint:'「火山口邊上結著一塊塊黃色的結晶。在露天的火上燒，煙一下就散了；在實驗桌上架起爐火來燒，才接得住。有氧氣的話，火焰會更漂亮。」',rx:['burn_s','burn_s_o2'],done:s=>!!(s.found.burn_s||s.found.burn_s_o2)},
 {id:'s_h2so3',side:1,ch:'支線　火山的禮物',goal:'讓燒硫磺冒出來的氣體溶進水裡',hint:'「二氧化碳溶進水裡是碳酸。那這種刺鼻的氣體呢？做出來以後，用紫色的汁液測測看。」',rx:['sulfurous'],done:F('sulfurous')},
 {id:'s_lakes',side:1,ch:'支線　火山的禮物',goal:'用指示劑比一比山頂和山腳的兩座湖',hint:'「同一座火山，一座湖在山頂的火山口裡，一座在山腳。各舀一罐，滴進紫色的汁液。」',rx:['ind_acidlake','ind_soda'],done:s=>!!(s.found.ind_acidlake&&s.found.ind_soda)},
 {id:'s_clwater',side:1,ch:'支線　氯的兩張臉',goal:'讓氯氣溶進水裡，再滴進指示劑',hint:'「電解食鹽水時冒出來的黃綠色氣體，一直沒派上用場。讓它溶進水裡，再滴幾滴紫色的汁液——這次的變化，和酸鹼不一樣。」',rx:['clwater','ind_clwater'],done:F('ind_clwater')},
 {id:'s_bleach',side:1,ch:'支線　氯的兩張臉',goal:'做出能強力殺菌的漂白水，消毒發酵罐',hint:'「電解食鹽水，同時得到黃綠色的氣體和很強的鹼。把氣體通進鹼裡。做好以後回屋裡，用它消毒發酵罐。」',rx:['bleach'],done:s=>!!s.found.tech_bleach},
 {id:'s_wheel',side:1,ch:'支線　讓河替你工作',goal:'在河邊蓋一座水車',hint:'「綠岩島和火山島各有一條從湖流到海的小河。木頭 10、藤蔓纖維 4、熟鐵 2。蓋好以後，把爐子蓋在它附近。在水車旁邊取水，一次就能裝滿。」',done:HAS('wheel')},
 /* ---- 生活線：另一條主線。發酵要靠乾淨的手 ---- */
 {id:'l_house',line:'life',ch:'生活線　發酵與衛生',goal:'蓋一間有室內實驗桌的房子（木屋以上）',hint:'「草棚只能放東西。有了青銅工具才蓋得出木屋：木頭 12、藤蔓纖維 2。」',done:s=>s.st.some(x=>x.done&&BMAP[x.type].house&&BMAP[x.type].lab>=1)},
 {id:'l_soap',line:'life',ch:'生活線　發酵與衛生',goal:'做出肥皂',hint:'「油＋鹼。沙灘上的椰子樹有油；鹼——想想火堆裡清出來的灰，或是鹽湖邊白色的結晶。不是每一種鹼都做得出能起泡的肥皂。」',rx:['soap','soap_ash','soap_soda'],done:s=>!!(s.found.soap||s.found.soap_ash||s.found.soap_soda)},
 {id:'l_wash',line:'life',ch:'生活線　發酵與衛生',goal:'進屋，用肥皂和淡水把手洗乾淨',hint:'「進屋後按「洗手」。肥皂 1、淡水 1，洗一次可以做 5 次食物實驗（發酵、做醋、發麵糰）。出了門手又會弄髒，回來要再洗。」',done:s=>!!s.known._washed,
  after:'手上的油汙被泡沫帶走了。\n\n筆記：「發酵，是請特定的微生物來工作。手沒洗乾淨，就等於把一群不請自來的雜菌一起放進罐子。」'},
 {id:'l_wine',line:'life',ch:'生活線　發酵與衛生',goal:'在室內把甘蔗變成酒',hint:'「甘蔗長在火山島的草地上。先把甜味弄進水裡，然後——等。沒洗手就動手，整罐都會發霉。」',rx:['ferment'],done:F('ferment')},
 {id:'l_vinegar',line:'life',ch:'生活線　發酵與衛生',goal:'讓酒變成醋',hint:'「酒敞著口放在室內，醋酸菌會接手。一樣要先洗手。」',rx:['vinegar'],done:F('vinegar')},
 {id:'l_bread',line:'life',ch:'生活線　發酵與衛生',goal:'做出麵包',hint:'「野生的穀粒磨碎、加水、等它脹起來，再烤。爐灶要磚瓦屋以上才有。」',rx:['bread'],done:F('bread'),
  after:'麵包出爐了。\n\n酒、醋、麵包——三種食物，都是看不見的微生物做的。而讓它們成功的關鍵，是一塊肥皂。'},
 {id:'l_cola',line:'life',ch:'生活線　發酵與衛生',goal:'做一瓶會冒泡的甜飲料',hint:'「糖水再熬下去會變成什麼？冒泡的水你早就做過了——只是當時沒想到可以喝。」',rx:['cola'],done:F('cola'),
  after:'你喝了一口。\n\n氣泡、甜味、一點點苦。\n\n這大概是整座島上最不必要的發明。但你笑了很久。'}
];
const MAINQ=QUESTS.filter(q=>!q.side&&!q.line),SIDEQ=QUESTS.filter(q=>q.side),LIFEQ=QUESTS.filter(q=>q.line==='life');

/* ---------- 反應式自動檢查（質量守恆） ---------- */
function parseFormula(f){let i=0;
 function grp(){const m={};while(i<f.length&&f[i]!==')'){let sub;
   if(f[i]==='('){i++;sub=grp();i++;}
   else{const e=/^[A-Z][a-z]?/.exec(f.slice(i));if(!e)throw new Error('bad formula '+f);i+=e[0].length;sub={[e[0]]:1};}
   const d=/^\d+/.exec(f.slice(i));const k=d?+d[0]:1;if(d)i+=d[0].length;
   for(const a in sub)m[a]=(m[a]||0)+sub[a]*k;}
  return m;}
 return grp();}
function sideAtoms(s){const t={};s.split(' + ').forEach(term=>{const m=/^(\d*)(.+)$/.exec(term.trim());const k=m[1]?+m[1]:1;const a=parseFormula(m[2]);for(const e in a)t[e]=(t[e]||0)+a[e]*k;});return t;}
function isBalanced(eq){const [l,r]=eq.split(' -> ').map(sideAtoms);const ks=new Set([...Object.keys(l),...Object.keys(r)]);for(const k of ks)if(l[k]!==r[k])return false;return true;}

/* ---------- 遊戲狀態與規則 ---------- */
function newState(){return{v:3,w312:1,name:'',pid:'',share:null,qd:{},badges:{},clean:0,rs:{},thin:{},inv:{},abil:{},found:{},seen:{0:true},known:{},gone:{},side:{},st:[],tower:{},boats:[],cur:-1,aboard:false,quest:0,px:null,py:null};}
const rkey=ids=>ids.slice().sort().join('+');
/* 任務是清單，不是單行道：任何時候達成條件就打勾。s.quest＝主線已完成幾項 */
function advanceQuests(s){const msgs=[];if(!s.qd)s.qd={};for(const q of QUESTS){if(s.qd[q.id]||!q.done(s))continue;s.qd[q.id]=1;if(q.after)msgs.push(q.after);}
 s.quest=MAINQ.filter(q=>s.qd[q.id]).length;return msgs;}
/* 畫面顯示哪一章：看「已完成的主線裡最後面的那一項」在哪一章；任務顯示該章第一個還沒做的 */
function questView(s){const qd=s.qd||{};let hi=-1;MAINQ.forEach((q,i)=>{if(qd[q.id])hi=i;});const ch=MAINQ[Math.max(hi,0)].ch;
 const cur=MAINQ.find(q=>q.ch===ch&&!qd[q.id])||MAINQ.find((q,i)=>i>hi&&!qd[q.id])||MAINQ[MAINQ.length-1],ci=MAINQ.indexOf(cur),inCh=MAINQ.filter(q=>q.ch===cur.ch);
 return{cur,done:inCh.filter(q=>qd[q.id]).length,total:inCh.length,behind:MAINQ.filter((q,i)=>i<ci&&q.ch!==cur.ch&&!qd[q.id]),life:LIFEQ.find(q=>!qd[q.id])||null};}
/* 讀檔：舊存檔沒有打勾紀錄，把已經達成的靜靜勾起來（不重播劇情） */
function loadState(j){const st=Object.assign(newState(),j);st.clean=0;   /* 讀檔時人在屋外，手要重洗 */(st.st||[]).forEach(b=>{if(b.type==='balloon'){delete b.home;delete b.away;if(b.burn==null){b.burn=50;delete b.gas;}if(b.done)st.abil.balloon=true;}});   /* 舊版的氫氣球改成熱氣球，火盆裡先放 5 份木炭 */
 st.w312=j.w312?1:0;if(st.found&&st.found.steel&&!st.found.steel_o2&&!st.v118){st.found.steel_o2=true;}if(st.abil&&st.abil.iron_tools)st.found.forge=true;st.v118=1;   /* 舊存檔：以前的鋼是吹氧煉的；已經有鐵製工具的人當作會鍛打了 */
 if(st.abil&&st.abil.elec&&!st.pile)st.pile={n:3,life:3*PLIFE};   /* 舊存檔：原本的電池換成三層的伏打堆 */
 if(st.abil&&st.abil.beacon&&!st.abil.daniell){st.abil.daniell=true;st.found.tech_daniell=true;if(st.pile&&!st.pile.dan){st.pile.dan=true;st.pile.life=st.pile.n*PLIFE*4;}}   /* 舊存檔：訊號塔已經亮了，電池直接算成丹尼耳電池 */
 if(st.abil&&st.abil.gen&&!(st.st||[]).some(w=>w.type==='wheel'&&w.done))st.legacyGen=true;   /* 舊存檔的手搖發電機：照舊到處都能用 */
 delete st.hydro;
 if(!j.badges){st.badges={};st._quietBadges=true;}if(!st.abil.axe&&(Object.keys(st.inv).length||st.st.length||st.quest>0))st.abil.axe=true;   /* 舊存檔：已經在砍樹的人，當作早就拿到斧頭了 */
 if(!j.qd){st.qd={};for(const q of QUESTS){try{if(q.done(st))st.qd[q.id]=1;}catch(e){}}st.quest=MAINQ.filter(q=>st.qd[q.id]).length;}return st;}
/* 成功以後，提示變成完整配方；成功以前，只列出「試過什麼」 */
const ATN={heat:'放在火上燒',table:'實驗桌',cell:'電解槽',still:'蒸餾器'};
function recipeOf(r){const c=[ATN[r.at]||''];if(r.closed)c.push('放進窯室（隔絕空氣）');if(r.T)c.push(r.T+' °C 以上');if(r.indoor)c.push('要在室內');if(r.clean)c.push('先洗手');
 return r.inputs.slice(0,2).map(a=>a.map(i=>ITEMS[i].n).join('＋')).join('　或　')+(r.inputs.length>2?'　…':'')+'　→　'+(Object.keys(r.out).map(o=>ITEMS[o].n).join('＋')||r.name)+'｜'+c.filter(Boolean).join('、');}
function questNotes(s,q){if(!q.rx)return{recipe:null,tried:[]};const rs=q.rx.map(id=>RMAP[id]),items=new Set(),ats=new Set();rs.forEach(r=>{ats.add(r.at);r.inputs.forEach(a=>a.forEach(i=>items.add(i)));});
 const got=rs.filter(r=>s.found[r.id]);
 const tried=REACTIONS.filter(o=>o.kind==='obs'&&s.found[o.id]&&(o.failOf?q.rx.includes(o.failOf):(o.inputs.length&&ats.has(o.at)&&o.inputs.every(a=>a.every(i=>items.has(i))))));
 return{recipe:got.length?got.map(recipeOf):null,tried};}
/* 保底：主線必需的礦物快不夠時，隔一陣子讓一處挖空的地方重新露出礦脈（量減半）。平常資源夠，就完全不會發生 */
const RESERVE={galena:2,clay:12,caco3:6,sand:6,quartz:4,malachite:4,cassiterite:4,hematite:6,magnetite:2,vitriol:4,natron:4,smithsonite:4,coal:6},RESPAWN=240;
function safetyNet(s,nodes,dt,isl){const back=[];s.rs=s.rs||{};s.thin=s.thin||{};
 for(const item in RESERVE){let have=s.inv[item]||0;for(const st of s.st)if(st.store)have+=st.store[item]||0;const goneL=[];
  nodes.forEach((n,i)=>{const d=NODES[n.type];if(d.item!==item||d.regrow)return;if(s.gone[i])goneL.push(i);else have+=Math.ceil(nodeYield(s,n.type,d.n||1)*(s.thin[i]?.5:1));});
  if(have>=RESERVE[item]||!goneL.length){delete s.rs[item];continue;}
  s.rs[item]=(s.rs[item]==null?RESPAWN:s.rs[item])-dt;
  if(s.rs[item]<=0){delete s.rs[item];let pick=goneL.find(i=>nodes[i].isl===isl);if(pick==null)pick=goneL[0];delete s.gone[pick];s.thin[pick]=1;back.push(pick);}}
 return back;}
/* 蒸餾器裝在屋裡的實驗室 */
const LABNEED={1:'木屋',2:'磚瓦屋'};
/* 伏打堆：一層（鋅＋銅＋鹽水布）約 1 伏特；每電解一次吃掉一點鋅。有發電機就不必再靠它 */
const PMAX=8,PLIFE=5,GENV=12;
const pileOf=s=>{if(s.abil.elec&&!s.pile)s.pile={n:2,life:2*PLIFE};return s.pile;};
const pcap=p=>PLIFE*(p.dan?4:1);   /* 丹尼耳電池：鋅片耐用四倍，而且電壓穩定 */
const freePower=s=>!!(s.hydro||s.legacyGen);   /* 接上水力發電機（或舊存檔的手搖發電機）：不靠電池 */
const steady=s=>freePower(s)||!!(s.pile&&s.pile.dan&&s.pile.life>0);
const wireCostOf=d=>Math.max(1,Math.ceil(d/6.5));
function voltOf(s){if(freePower(s))return GENV;const p=pileOf(s);return p&&p.life>0?p.n:0;}
function pileDan(s){const p=pileOf(s);if(!p)return{err:'還沒有伏打堆。'};if(p.dan)return{err:'已經是丹尼耳電池了。'};const need={cuso4:1,znso4:1,ceramic:1},miss=Object.keys(need).filter(k=>(s.inv[k]||0)<need[k]);
 if(miss.length)return{err:'改裝要硫酸銅溶液 1、硫酸鋅溶液 1、陶器 1。還缺 '+miss.map(k=>ITEMS[k].n).join('、')};for(const k in need)s.inv[k]-=need[k];p.dan=true;p.life=p.n*pcap(p);s.abil.daniell=true;const isNew=!s.found.tech_daniell;s.found.tech_daniell=true;return{ok:true,isNew};}
function pileUse(s){const p=pileOf(s);if(!freePower(s)&&p&&p.life>0)p.life--;}
function pileAdd(s){const p=pileOf(s);if(!p)return{err:'還沒有伏打堆。'};if(p.n>=PMAX)return{err:'最多疊 '+PMAX+' 層，再高就要倒了。'};if(!(s.inv.zinc>=1&&s.inv.copper>=1))return{err:'加一層要鋅 1、銅 1。'};s.inv.zinc--;s.inv.copper--;p.n++;p.life+=pcap(p);return{ok:true};}
function pileFix(s){const p=pileOf(s);if(!p)return{err:'還沒有伏打堆。'};const z=Math.ceil((p.n*pcap(p)-p.life)/pcap(p));if(z<=0)return{err:'鋅片都還好好的，不用換。'};
 const need={zinc:z,salt:1,water:1},miss=Object.keys(need).filter(k=>(s.inv[k]||0)<need[k]);if(miss.length)return{err:'換鋅片要鋅 '+z+'、食鹽 1、淡水 1。還缺 '+miss.map(k=>ITEMS[k].n+' ×'+(need[k]-(s.inv[k]||0))).join('、')};
 for(const k in need)s.inv[k]-=need[k];p.life=p.n*pcap(p);return{ok:true,z};}
function installLab(s,st,id){const d=BMAP[id],h=BMAP[st.type];if(st[id])return{err:'這間屋子已經有'+d.n+'了。'};if(!h||!h.house||!(h.lab>=d.inLab))return{err:'這間屋子的實驗室不夠好，放不了'+d.n+'。要'+LABNEED[d.inLab]+'以上。'};
 const mreq=d.req.filter(q=>!hasReq(s,q));if(mreq.length)return{err:'還不會做：要先'+mreq.map(reqName).join('、')+'。'};
 const miss=Object.keys(d.need).filter(k=>(s.inv[k]||0)<d.need[k]);if(miss.length)return{err:'材料不夠：還缺 '+miss.map(k=>ITEMS[k].n+' ×'+(d.need[k]-(s.inv[k]||0))).join('、')};
 for(const k in d.need)s.inv[k]-=d.need[k];st[id]=true;s.abil[d.grant]=true;pileOf(s);const isNew=!s.found[d.entry];s.found[d.entry]=true;return{ok:true,isNew};}
const installStill=(s,st)=>installLab(s,st,'still');
/* 技能樹：每一項技術要靠前面的技術才做得出來。還沒摸到邊的顯示成問號，保留探索的樂趣 */
const hasSt=(s,t)=>s.st.some(x=>x.type===t&&x.done),fnd=(s,...ids)=>ids.some(i=>s.found[i]);
const SKILLS=[
 {id:'axe',n:'舊鐵斧',i:'🪓',req:[],d:s=>s.abil.axe},{id:'fire',n:'用火',i:'🔥',req:['axe'],d:s=>s.abil.fire},{id:'pot',n:'陶器',i:'🏺',req:['fire'],d:s=>s.abil.pottery},
 {id:'salt',n:'煮鹽',i:'🧂',req:['pot'],d:s=>fnd(s,'evap')},{id:'raft',n:'木筏',i:'🛶',req:['salt'],d:s=>s.abil.raft},
 {id:'kiln',n:'陶窯',i:'🧱',req:['pot'],d:s=>hasSt(s,'kiln')},{id:'lime',n:'石灰',i:'⚪',req:['kiln'],d:s=>fnd(s,'calcine')},{id:'mortar',n:'灰泥',i:'🪣',req:['lime'],d:s=>fnd(s,'mortar')},
 {id:'char',n:'木炭',i:'⬛',req:['kiln'],d:s=>fnd(s,'charcoal')},{id:'furn',n:'鼓風爐',i:'⚒️',req:['mortar','char'],d:s=>hasSt(s,'furnace')},
 {id:'cu',n:'煉銅',i:'🟠',req:['furn'],d:s=>fnd(s,'smelt_cu')},{id:'sn',n:'煉錫',i:'⚪',req:['furn'],d:s=>fnd(s,'smelt_sn')},{id:'bronze',n:'青銅',i:'🟤',req:['cu','sn'],d:s=>fnd(s,'bronze')},
 {id:'btool',n:'青銅工具',i:'⛏️',req:['bronze'],d:s=>s.abil.bronze_tools},{id:'sail',n:'帆船',i:'⛵',req:['btool','raft'],d:s=>s.abil.sail},
 {id:'house',n:'蓋房子',i:'🏠',req:['btool'],d:s=>s.st.some(x=>x.done&&BMAP[x.type].house&&BMAP[x.type].lab>=1)},{id:'soap',n:'肥皂',i:'🧼',req:['pot'],d:s=>fnd(s,'soap','soap_ash','soap_soda')},
 {id:'wine',n:'釀酒',i:'🍶',req:['house','soap'],d:s=>fnd(s,'ferment')},{id:'bread',n:'麵包',i:'🍞',req:['wine'],d:s=>fnd(s,'bread')},
 {id:'iron',n:'煉鐵',i:'⚙️',req:['btool','sail'],d:s=>fnd(s,'smelt_fe','smelt_fe2')},{id:'itool',n:'鐵製工具',i:'🔨',req:['iron'],d:s=>s.abil.iron_tools},{id:'ship',n:'遠洋帆船',i:'🚢',req:['itool','sail'],d:s=>s.abil.ship},
 {id:'glass',n:'玻璃',i:'🔮',req:['furn','sail'],d:s=>fnd(s,'glass')},{id:'still',n:'蒸餾',i:'⚗️',req:['glass','house'],d:s=>s.abil.distill},{id:'acid',n:'硫酸',i:'🧪',req:['still'],d:s=>fnd(s,'h2so4')},
 {id:'cuso4',n:'硫酸銅',i:'🔵',req:['acid','cu'],d:s=>fnd(s,'cuo_acid','cu_hot_acid','mal_acid')},
 {id:'coke',n:'煤焦',i:'🪨',req:['ship','char'],d:s=>fnd(s,'coke')},{id:'blast',n:'高爐',i:'🏭',req:['coke','itool'],d:s=>hasSt(s,'blast')},{id:'pig',n:'生鐵',i:'🫕',req:['blast'],d:s=>fnd(s,'pig_iron')},
 {id:'zn',n:'煉鋅',i:'🔩',req:['still','itool','ship'],d:s=>fnd(s,'smelt_zn')},{id:'elec',n:'伏打堆',i:'🔋',req:['zn'],d:s=>s.abil.elec},{id:'ely',n:'電解',i:'⚡',req:['elec'],d:s=>fnd(s,'electro_water')},
 {id:'steel',n:'煉鋼',i:'🗡️',req:['pig'],d:s=>fnd(s,'steel')},{id:'fil',n:'碳絲',i:'〰️',req:['kiln'],d:s=>fnd(s,'filament')},{id:'dan',n:'丹尼耳電池',i:'🔋',req:['elec','cuso4'],d:s=>s.abil.daniell},{id:'lamp',n:'電燈',i:'💡',req:['steel','fil','glass','dan'],d:s=>s.abil.beacon},
 {id:'wheel',n:'水車',i:'🎡',req:['itool'],d:s=>hasSt(s,'wheel')},{id:'mag',n:'雷擊磁化',i:'🧲',req:['itool','ship'],d:s=>!!s.known._magnet},{id:'gen',n:'水力發電機',i:'🌀',req:['mag','elec','wheel'],d:s=>s.abil.gen},
 {id:'actc',n:'活性碳',i:'⚫',req:['char'],d:s=>fnd(s,'actcarbon')},{id:'mask',n:'防毒面具',i:'😷',req:['actc','glass'],d:s=>s.abil.mask},{id:'lake',n:'火山口酸湖',i:'🌋',req:['mask'],d:s=>!!s.known._acid},
 {id:'lens',n:'透鏡',i:'🔍',req:['glass'],d:s=>fnd(s,'lens')},{id:'scope',n:'望遠鏡',i:'🔭',req:['lens'],d:s=>s.abil.scope},{id:'ball',n:'熱氣球',i:'🎈',req:['scope'],d:s=>hasSt(s,'balloon')},{id:'zep',n:'氫氣飛船',i:'🛩️',req:['ball','gen','dan','ely'],d:s=>hasSt(s,'airship')},
 {id:'cloud',n:'雲頂島',i:'☁️',req:['ball'],d:s=>!!s.seen[4]},{id:'tart',n:'酒石晶體',i:'💎',req:['wine'],d:s=>fnd(s,'rochelle')},{id:'radio',n:'無線電',i:'📡',req:['gen','cloud','tart','lamp'],d:s=>s.abil.radio}];
const SKMAP={};SKILLS.forEach(k=>SKMAP[k.id]=k);
(function(){const dep=k=>k.t!=null?k.t:(k.t=k.req.length?1+Math.max(...k.req.map(r=>dep(SKMAP[r]))):0);SKILLS.forEach(dep);})();   /* 第幾層＝最長的前置鏈 */
function skillState(s){const o={};for(const k of SKILLS)o[k.id]=k.d(s)?'done':k.req.every(r=>SKMAP[r].d(s))?'open':k.req.some(r=>SKMAP[r].d(s))?'near':'far';return o;}
/* 徽章 */
const nFound=(s,kind)=>REACTIONS.filter(r=>r.kind===kind&&s.found[r.id]).length;
const BADGES=[
 ['fire','🔥','第一把火','學會生火',s=>s.abil.fire],['pot','🏺','陶匠','燒出第一件陶器',s=>s.abil.pottery],['sea','🛶','出海','造出木筏',s=>s.abil.raft],
 ['bronze','🟤','青銅時代','鑄出青銅',s=>s.found.bronze],['iron','⚙️','鐵器時代','煉出鐵',s=>fnd(s,'smelt_fe','smelt_fe2')],['glass','🔮','玻璃匠','熔出玻璃',s=>s.found.glass],
 ['alch','⚗️','煉金術士','蒸餾出硫酸',s=>s.found.h2so4],['elec','🔋','馴服電的人','疊出伏打堆',s=>s.abil.elec],['davy','🧨','戴維的學生','用電抓出鉀或鈉',s=>!!(s.found.molten_koh||s.found.molten_naoh)],['sulfur','🌋','硫磺礦工','在實驗室燒出二氧化硫',s=>fnd(s,'burn_s','burn_s_o2')],['bleach','🧴','消毒專家','做出漂白水',s=>s.found.bleach],['steel','🗡️','鋼鐵意志','煉出鋼',s=>s.found.steel],
 ['lamp','💡','黑夜裡的光','點亮訊號塔',s=>s.abil.beacon],['thor','🌩️','借雷的人','用雷電做出磁鐵',s=>!!s.known._magnet],['gen','🌀','法拉第的學生','做出發電機',s=>s.abil.gen],
 ['mask','🌋','火山口的訪客','從酸湖舀到硫酸',s=>!!s.known._acid],['sky','🎈','離開地面','乘氣球抵達雲頂島',s=>!!s.seen[4]],['zep','🛩️','天空的主人','造出氫氣飛船',s=>hasSt(s,'airship')],['radio','📡','回音','用無線電得到回應',s=>!!s.known._echo],['home','🏠','回家','登上回家的船',s=>!!s.known._home],['meal','🍳','營養滿分的早餐','一頓早餐吃齊主食、蛋白質、乳品和水果',s=>!!s.known._meal4],
 ['isl','🧭','探險家','踏上五座大島',s=>[0,1,2,3,4].every(i=>s.seen[i])],['islet','🏝️','霧裡的小島','找到藏在霧裡的三座小島',s=>[5,6,7].every(i=>s.seen[i])],['aroma','🌿','香氣獵人','取得樟腦、香茅油和香草精',s=>!!(s.found.camphor_dist&&s.found.citro_dist&&s.found.vanilla_ext)],['boats','⚓','船長','木筏、帆船、遠洋帆船都造過',s=>s.abil.raft&&s.abil.sail&&s.abil.ship],
 ['fail1','📝','失敗也是發現','累積 5 筆觀察紀錄',s=>nFound(s,'obs')>=5],['fail2','🧐','實驗狂','累積 15 筆觀察紀錄',s=>nFound(s,'obs')>=15],['fail3','🤯','什麼都要試一下','累積 25 筆觀察紀錄',s=>nFound(s,'obs')>=25],
 ['chem1','📗','初級化學家','發現 15 種化學反應',s=>nFound(s,'chem')>=15],['chem2','📘','資深化學家','發現 35 種化學反應',s=>nFound(s,'chem')>=35],['chem3','📕','反應大師','發現 55 種化學反應',s=>nFound(s,'chem')>=55],
 ['soap3','🧼','肥皂研究員','用三種不同的鹼做出肥皂',s=>['soap','soap_ash','soap_soda'].every(i=>s.found[i])],['clean','🙌','先洗手','洗過手再發酵成功',s=>s.known._washed&&s.found.ferment],
 ['baker','🍞','麵包師','烤出麵包',s=>s.found.bread],['cola','🥤','最不必要的發明','調出可樂',s=>s.found.cola],['wheel','🎡','讓河替你工作','蓋好水車',s=>hasSt(s,'wheel')],
 ['build','🏢','建築師','蓋出鋼筋混凝土樓房',s=>hasSt(s,'highrise')],['acidbase','🌈','酸鹼通','做過酸鹼中和，也看過指示劑變色',s=>fnd(s,'neutral','neutral2','neutral3')&&fnd(s,'ind_base','ind_acid')],
 ['life','🌾','生活家','完成整條生活線',s=>LIFEQ.every(q=>s.qd&&s.qd[q.id])],['all','👑','文明重建者','完成全部主線任務',s=>MAINQ.filter(q=>q.id!=='q_free').every(q=>s.qd&&s.qd[q.id])]
].map(b=>({id:b[0],icon:b[1],n:b[2],d:b[3],done:b[4]}));
const RANKS=[[0,'漂流者'],[3,'見習生'],[7,'學徒'],[12,'工匠'],[17,'煉金術士'],[22,'化學家'],[27,'大化學家'],[31,'文明重建者']];
const rankOf=n=>RANKS.filter(r=>n>=r[0]).pop()[1];
function checkBadges(s){s.badges=s.badges||{};const got=[];for(const b of BADGES){if(s.badges[b.id])continue;let ok=false;try{ok=!!b.done(s);}catch(e){}if(ok){s.badges[b.id]=1;got.push(b);}}return got;}
/* 避雷針：掛上鐵棒，等雷打下來就成了磁鐵 */
function rodUse(s,st){if(st.mag){const k=st.bar===true?'steel':st.bar;st.mag=false;st.bar=false;
  if(k==='iron'){s.inv.iron=(s.inv.iron||0)+1;const isNew=!s.found.obs_soft_magnet;s.found.obs_soft_magnet=true;return{soft:true,isNew};}   /* 熟鐵：磁一下就消失 */
  s.inv.magnet=(s.inv.magnet||0)+1;s.known._magnet=true;const isNew=!s.found.tech_magnet;s.found.tech_magnet=true;return{took:true,isNew,k};}
 if(st.bar)return{wait:true};const k=['steel','pigiron','iron'].find(i=>s.inv[i]>0);if(!k)return{err:'要先有一根鐵棒或鋼棒，才能放進線圈。'};s.inv[k]--;st.bar=k;return{hung:true,k};}
function rodStrike(s){let hit=0;for(const st of s.st)if(st.type==='rod'&&st.done&&st.bar&&!st.mag){st.mag=true;hit++;}return hit;}
/* 水車：同一條河邊 11 格內的鼓風爐、高爐會自動鼓風 */
function wheelNear(s,st){return !!st&&s.st.some(w=>w.type==='wheel'&&w.done&&Math.hypot(w.x-st.x,w.y-st.y)<11);}
/* 氫氣球：在雲頂島和出發地之間來回 */
/* 熱氣球：火盆裡的燃料以「可以燒幾秒」計算，最多 60 秒；木頭一份 4 秒，木炭一份 10 秒。氫氣飛船不用燃料 */
const BURN={wood:4,charcoal:10},FUELMAX=60;
const fuelOf=st=>st.type==='airship'?Infinity:(st.burn||0);
function balloonLoad(s,st,k){const ks=k?[k]:['charcoal','wood'];let n=0,used={};
 for(const it of ks)while((s.inv[it]||0)>0&&(st.burn||0)+BURN[it]<=FUELMAX+1e-6){s.inv[it]--;st.burn=(st.burn||0)+BURN[it];used[it]=(used[it]||0)+1;n++;if(k)break;}
 if(!n)return{err:(st.burn||0)+Math.min(...ks.map(i=>BURN[i]))>FUELMAX?'火盆已經放滿了。':'背包裡沒有'+ks.map(i=>ITEMS[i].n).join('或')+'。'};return{ok:true,used};}
/* 破船：第一次翻找可以拿到一點東西；線索隨時可以回來看 */
const WRECK_LOOT={wood:2,fiber:4};
/* 砍樹、敲石頭都要工具。第一把是破船上那把缺了口的小斧頭 */
const toolFor=d=>d.tool||(d.hp>1?'axe':null),TOOLN={axe:'舊鐵斧'};
const WRECK_CLUES=[['🔩 船釘','固定船板的銅釘，泡過海水的地方長出一層綠色的鏽。'],['⚓ 鐵錨','鏽成紅褐色，一碰就掉屑。原本銀灰色的鐵，放久了會變成這樣。'],['🪢 纜繩','大部分都爛了。只有長年泡在鹽水裡的那一段，還結實得很。'],
 ['🪟 舷窗碎片','透明的玻璃碎片，斷口摸起來卻和沙子一樣粗。'],['🪨 壓艙石','船底壓艙用的灰白色石頭，上面黏著貝殼——兩者的顏色和質地，幾乎分不出來。'],['📜 航海日誌的殘頁','「……東北方有一座較大的島，山壁露出灰白和翠綠的顏色。更遠的東南方，有一座會冒煙的山……」後面的字被海水泡糊了。']];
function lootWreck(s){if(s.known._wreck)return null;s.known._wreck=true;s.abil.axe=true;const got={};for(const k in WRECK_LOOT){const n=Math.min(WRECK_LOOT[k],BAGCAP-(s.inv[k]||0));if(n>0){s.inv[k]=(s.inv[k]||0)+n;got[k]=n;}}return got;}
/* 洗手：肥皂 1、淡水 1，可以做 5 次食物實驗；離開屋子就要重洗 */
function washHands(s){if(!(s.inv.soap>0))return{err:'沒有肥皂。椰子油和鹼（草木灰水或氫氧化鉀）一起煮，就是肥皂。'};if(!(s.inv.water>0))return{err:'要有淡水才能洗手。到湖邊裝一些。'};
 s.inv.soap--;s.inv.water--;s.clean=Math.max(s.clean||0,5);s.known._washed=true;const isNew=!s.found.tech_wash;s.found.tech_wash=true;return{ok:true,isNew};}
function sanitize(s){if(!(s.inv.bleach>0))return{err:'沒有漂白水。氯氣通進氫氧化鈉溶液就是漂白水。'};if(!(s.inv.water>0))return{err:'要有淡水來稀釋漂白水、沖洗器具。'};
 s.inv.bleach--;s.inv.water--;s.clean=Math.max(s.clean||0,8);const isNew=!s.found.tech_bleach;s.found.tech_bleach=true;return{ok:true,isNew};}
/* 背包：每種東西最多帶這麼多；多的要放進家裡的倉庫 */
const BAGCAP=30;
/* 黏土：工具越好挖得越深。徒手 8、青銅工具 10、鐵製工具 12 */
const toolLv=s=>s.abil.iron_tools?2:s.abil.bronze_tools?1:0;
const nodeYield=(s,type,base)=>type==='clay'?base+toolLv(s)*2:type==='tree'?base+toolLv(s):base;   /* 樹：舊斧 4、青銅 5、熟鐵 6 */
/* 要敲幾下：好工具省力。舊鐵斧 3 下、青銅工具 2 下、鐵製工具 1 下 */
const hitsNeed=(s,d)=>Math.max(1,(d.hp||1)-((d.hp||1)>1?toolLv(s):0));
/* 一次能裝多少水：徒手 1、陶罐 2、木桶 5 */
const waterYield=s=>s.abil.bucket?5:s.abil.pottery?2:1;
function stash(s,st,id,n){st.store=st.store||{};n=Math.min(n,s.inv[id]||0);if(n<=0)return 0;s.inv[id]-=n;st.store[id]=(st.store[id]||0)+n;return n;}
function unstash(s,st,id,n){st.store=st.store||{};n=Math.min(n,st.store[id]||0,Math.max(0,BAGCAP-(s.inv[id]||0)));if(n<=0)return 0;st.store[id]-=n;s.inv[id]=(s.inv[id]||0)+n;return n;}
/* 文明分數：學到的越多、科技越高，分數越高 */
const ERAS=[['電氣時代',s=>s.abil.elec],['工業時代',s=>s.found.pig_iron],['煉金術時代',s=>s.abil.distill],['鐵器時代',s=>s.found.smelt_fe||s.found.smelt_fe2],['青銅時代',s=>s.found.bronze],['銅器時代',s=>s.found.smelt_cu],['陶器時代',s=>s.abil.pottery],['用火的時代',s=>s.abil.fire],['石器時代',s=>true]];
const HOUSE_PT={hut:5,cabin:10,brickhouse:20,highrise:30};
function score(s){const p={main:Object.keys(s.qd||{}).length*20,chem:0,obs:0,tech:0,rocks:0,house:0};
 for(const r of REACTIONS)if(s.found[r.id]){if(r.kind==='obs')p.obs+=5;else if(r.kind==='tech')p.tech+=15;else p.chem+=10;}
 p.rocks=Object.keys(s.known).filter(k=>NODES[k]&&NODES[k].rock).length*5;
 for(const x of s.st)if(x.done&&HOUSE_PT[x.type])p.house+=HOUSE_PT[x.type]*(x.floors||1);
 return{parts:p,total:p.main+p.chem+p.obs+p.tech+p.rocks+p.house,era:ERAS.find(e=>e[1](s))[0]};}
const boatRank=s=>s.abil.ship?3:s.abil.sail?2:s.abil.raft?1:0;
/* 每種船能走的海域等級 [最淺, 最深]：木筏只能走淺海；帆船可以到中海；遠洋帆船吃水深，進淺海會擱淺 */
const BOATR={1:[1,1],2:[1,2],3:[2,3]}   /* 第 4 級是暗礁，沒有船過得去 */
     ,BOATN={1:'木筏',2:'帆船',3:'遠洋帆船'},BOATT={raft:1,sail:2,ship:3};
const boatOK=(r,rank)=>!!BOATR[r]&&rank>=BOATR[r][0]&&rank<=BOATR[r][1];
/* 把背包裡有的材料搬到工地上 */
const stock=(s,k)=>(s.inv[k]||0)+(k==='iron'?(s.inv.steel||0):0);
function deliver(s,st){const def=BMAP[st.type],added={},missing={};
 for(const k in def.need){const lack=def.need[k]-(st.have[k]||0);let n=Math.min(lack,s.inv[k]||0);if(n>0){s.inv[k]-=n;st.have[k]=(st.have[k]||0)+n;added[k]=n;}
  if(k==='iron'&&lack-n>0){const m=Math.min(lack-n,s.inv.steel||0);if(m>0){s.inv.steel-=m;st.have[k]=(st.have[k]||0)+m;added.steel=m;n+=m;}}   /* 鋼可以代替熟鐵 */
  if(lack-n>0)missing[k]=lack-n;}
 const done=!Object.keys(missing).length;if(done){st.done=true;if(def.grant)s.abil[def.grant]=true;if(def.entry)s.found[def.entry]=true;}
 return{added,missing,done};}
/* ---------- 農田：成長速度由「最缺的那一樣」決定（最小因子定律） ---------- */
const SOIL_PH=[5.2,6.4,4.6,5.8],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 作物：葡萄要結很多果實，特別需要鉀；也喜歡接近中性的土 */
const CROP={1:{item:'grain',n:'穀物',ph:6.5,K:.7,spd:80,sow:'把穀粒埋進土裡。'},2:{item:'grape',n:'葡萄',ph:7,K:.9,spd:100,sow:'把一串葡萄埋進土裡，旁邊插一根木棍讓藤往上爬。果實裡的種子會發芽。'}};
function farmInit(isl){return{crop:0,g:0,ph:SOIL_PH[isl]!=null?SOIL_PH[isl]:5.5,N:.42,P:.36,K:.36,w:.5,seen:null,qs:0,gs:0,last:0};}
function farmFactors(fm){const C=CROP[fm.crop]||CROP[1];return{ph:clamp(1-Math.abs(fm.ph-C.ph)/2.2,.1,1),N:clamp(fm.N/.7,.15,1),P:clamp(fm.P/.7,.15,1),K:clamp(fm.K/C.K,.15,1),w:clamp(fm.w/.5,.2,1)};}
const FARM_LABEL={ph:'土壤酸鹼',N:'氮',P:'磷',K:'鉀',w:'水'};
function farmRate(fm){const f=farmFactors(fm);return Math.min(f.ph,f.N,f.P,f.K,f.w);}
function farmLimit(fm){const f=farmFactors(fm);return Object.keys(f).sort((a,b)=>f[a]-f[b])[0];}
function farmTick(fm,dt){fm.w=Math.max(0,fm.w-dt/220);if(fm.crop&&fm.g<1){const r=farmRate(fm),dg=Math.min(1-fm.g,dt*r/((CROP[fm.crop]||CROP[1]).spd));fm.g+=dg;fm.qs+=r*dg;fm.gs+=dg;['N','P','K'].forEach(k=>fm[k]=Math.max(0,fm[k]-dg*.2));}}
const farmStage=fm=>!fm.crop?0:fm.g<.25?1:fm.g<.6?2:fm.g<1?3:4;
const phWord=ph=>ph<5.5?'紫紅色——酸性':ph<6?'偏紅的紫色——微酸':ph<=7?'紫色——接近中性':ph<=8?'藍綠色——微鹼':'綠色——鹼性';
const FARM_ACT={sow:{item:'grain',n:'種穀物'},sowgrape:{item:'grape',n:'種葡萄'},water:{item:'water',n:'澆水'},test:{item:'indicator',n:'測土'},lime:{item:'slaked',n:'撒熟石灰'},ash:{item:'ash',n:'撒草木灰'},compost:{item:'compost',n:'施堆肥'},guano:{item:'guano',n:'撒鳥糞石'}};
function farmAct(s,fm,act){const A=FARM_ACT[act],found=[];if(!A)return{msg:''};if(!(s.inv[A.item]>0))return{msg:'沒有'+ITEMS[A.item].n+'。'};
 if((act==='sow'||act==='sowgrape')&&fm.crop)return{msg:'田裡已經種東西了。'};
 s.inv[A.item]--;let msg='';const mark=id=>{if(!s.found[id]){s.found[id]=true;found.push(id);}};
 if(act==='sow'||act==='sowgrape'){fm.crop=act==='sowgrape'?2:1;fm.g=0;fm.qs=fm.gs=0;msg=CROP[fm.crop].sow;}
 if(act==='water'){fm.w=Math.min(1,fm.w+.5);msg='澆了水。';}
 if(act==='test'){fm.seen=fm.ph;msg='土壤的顏色：'+phWord(fm.ph)+'（pH 約 '+fm.ph.toFixed(1)+'）。';mark('farm_ph');}
 if(act==='lime'){if(fm.ph<6)mark('farm_lime');fm.ph=Math.min(9.5,fm.ph+.8);msg='撒了熟石灰。土壤變了多少？再測一次才知道。';}
 if(act==='ash'){fm.K=Math.min(1,fm.K+.45);fm.ph=Math.min(9.5,fm.ph+.2);msg='撒了草木灰（補鉀，也會讓土稍微偏鹼）。';mark('farm_npk');}
 if(act==='compost'){fm.N=Math.min(1,fm.N+.45);fm.P=Math.min(1,fm.P+.06);fm.K=Math.min(1,fm.K+.06);msg='施了堆肥（主要補氮）。';mark('farm_npk');}
 if(act==='guano'){fm.P=Math.min(1,fm.P+.45);fm.N=Math.min(1,fm.N+.15);msg='撒了鳥糞石（主要補磷）。';mark('farm_npk');}
 return{msg,found};}
function farmHarvest(s,fm){if(!fm.crop||fm.g<1)return null;const C=CROP[fm.crop]||CROP[1],q=fm.gs?fm.qs/fm.gs:0,n=2+Math.round(q*(fm.crop===2?4:5)),lim=farmLimit(fm),item=C.item;s.inv[item]=(s.inv[item]||0)+n;fm.crop=0;fm.g=0;const isNew=!s.found.farm_min;s.found.farm_min=true;return{n,q,lim,isNew,item};}
/* 房子加蓋一層 */
function addFloor(s,st){const def=BMAP[st.type];if(!def.house||!st.done||(st.floors||1)>=def.maxF)return null;st.fl=st.fl||{};const added={},missing={};
 for(const k in def.floor){const lack=def.floor[k]-(st.fl[k]||0),n=Math.min(lack,s.inv[k]||0);if(n>0){s.inv[k]-=n;st.fl[k]=(st.fl[k]||0)+n;added[k]=n;}if(lack-n>0)missing[k]=lack-n;}
 const done=!Object.keys(missing).length;if(done){st.floors=(st.floors||1)+1;st.fl={};}return{added,missing,done};}
const buildProgress=st=>{const d=BMAP[st.type].need;let a=0,b=0;for(const k in d){a+=st.have[k]||0;b+=d[k];}return a/b;};
/* 實驗桌、電解槽：材料組合要剛好 */
function mixReact(s,ids,at,indoor){
 if(!ids.length)return{err:'先放入材料。'};
 for(const id of ids)if(!(s.inv[id]>0))return{err:ITEMS[id].n+' 不夠了。'};
 const k=rkey(ids);let r=REACTIONS.find(r=>r.at===at&&r.inputs.some(a=>rkey(a)===k));
 if(!r&&at==='cell'&&ids.length>1&&ids.includes('water')){const k2=rkey(ids.filter(i=>i!=='water'));r=REACTIONS.find(x=>x.at==='cell'&&x.inputs.some(a=>rkey(a)===k2));}   /* 電解槽裡多加淡水只是把溶液沖淡，照原本的溶液電解 */
 if(!r&&at==='table'&&ids.includes('sodawater')&&!ids.includes('water')){const k2=rkey(ids.map(i=>i==='sodawater'?'water':i));   /* 拿鹼湖水當淡水用：整份走樣 */
  if(REACTIONS.some(x=>x.at==='table'&&x.kind!=='obs'&&x.inputs.some(a=>rkey(a)===k2))){r=RMAP.obs_sodawater;ids.forEach(id=>s.inv[id]--);const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew,lost:ids.slice()};}}
 if(!r&&at==='table'&&ids.includes('seawater')&&!ids.includes('water')){const k2=rkey(ids.map(i=>i==='seawater'?'water':i));   /* 拿海水當淡水用：反應會發生，但成品混了鹽，整份報廢 */
  if(REACTIONS.some(x=>x.at==='table'&&x.kind!=='obs'&&x.id!=='brine'&&x.inputs.some(a=>rkey(a)===k2))){r=RMAP.obs_seawater;ids.forEach(id=>s.inv[id]--);const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew,lost:ids.slice()};}}
 if(!r){const lq=at==='table'?ids.filter(i=>LIQ.has(i)&&i!=='water'):[];if(lq.length>=2){lq.forEach(i=>s.inv[i]--);return{none:true,lost:lq};}return{none:true};}   /* 兩種溶液混在一起就分不開了 */
 if(r.n)for(const id in r.n)if((s.inv[id]||0)<r.n[id])return{err:r.name+'一次要 '+r.n[id]+' 份'+ITEMS[id].n+'，你只有 '+(s.inv[id]||0)+' 份。'};
 if(at==='cell'&&r.kind!=='obs'){const v=voltOf(s);if(v<=0)return{err:pileOf(s)?'伏打堆的鋅片已經被吃光了。回屋裡換上新的鋅片再來。':'還沒有電源。'};
  if(v<(r.V||1)){const R=RMAP.obs_lowvolt,isNew=!s.found[R.id];s.found[R.id]=true;return{r:R,isNew,volt:v};}pileUse(s);}
 if(r.indoor&&!indoor){r=RMAP.obs_outdoor;ids.forEach(id=>s.inv[id]--);const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew,lost:ids.slice()};}   /* 該在室內做的事拿到戶外做：整份壞掉 */
 if(r.clean&&!(s.clean>0)){r=RMAP.obs_dirty;ids.forEach(id=>s.inv[id]--);const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew,lost:ids.slice()};}   /* 沒洗手就發酵：被雜菌汙染 */
 if(r.clean)s.clean--;
 if(r.kind!=='obs'){const keep=r.back?ids.find(i=>i!=='water'):null;ids.forEach(id=>{if(id!==keep)s.inv[id]-=(r.n&&r.n[id])||1;});for(const o in r.out)s.inv[o]=(s.inv[o]||0)+r.out[o];
  if(r.id==='ferment_grape'){s.known._ngrape=(s.known._ngrape||0)+1;if(s.known._ngrape%2===0){s.inv.tartar=(s.inv.tartar||0)+1;const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew,bonus:'tartar'};}}}   /* 每釀兩次酒，罐壁結出一份酒石 */
 const isNew=!s.found[r.id];s.found[r.id]=true;return{r,isNew};}
/* 火 */
function newFire(type,indoor){return{type,indoor:!!indoor,made:{},sulf:0,fuel:{wood:0,charcoal:0,coal:0,coke:0},charge:{},out:{},T:25,Teq:25,lit:false,bell:0,prog:{},peak:25,burned:0,did:{},power:0};}
function eligible(f){const d=STN[f.type],at=d.at||'heat',L=[];
 for(const r of REACTIONS){if(!atOK(d,r)||r.kind==='obs')continue;if(r.closed&&!d.closed)continue;if(r.indoor&&!f.indoor)continue;if(r.not&&r.not.some(i=>f.charge[i]>=1))continue;if(r.V&&!f.elec)continue;if(r.air&&d.closed)continue;if(r.fresh&&r.inputs.some(a=>a.some(i=>f.made[i])))continue;if(r.at==='still'&&!r.open&&f.cond===false)continue;if(r.inputs.some(a=>a.every(i=>f.charge[i]>=1)))L.push(r);}return L.filter(r=>!r.defer||!L.some(x=>r.defer.includes(x.id)));}
/* 燒瓶裡也會先「混合」：放進去的東西彼此一碰就反應（和實驗桌混合一樣），之後才輪到加熱。
   只算兩樣以上的混合；磨粉、鍛打、發酵這類單一動作不算。整組材料剛好是加熱配方或更大的混合配方時，讓那個配方優先。 */
const MIXF=REACTIONS.filter(r=>r.at==='table'&&r.kind!=='obs'&&!r.clean&&r.inputs.some(a=>a.length>=2));
function flaskMix(f,s){const has=(r,a)=>a.every(i=>f.charge[i]>=((r.n&&r.n[i])||1)),sup=(a,b)=>b.length>=a.length&&a.every(i=>b.includes(i));
 const C=[];for(const r of MIXF){if(r.indoor&&!f.indoor)continue;if(r.needs&&!s.abil[r.needs])continue;const a=r.inputs.find(a=>a.length>=2&&has(r,a)&&!a.some(i=>f.hm&&f.hm[i]));if(a)C.push([r,a]);}   /* 加熱蒸出來的東西流進接收瓶，不會回頭和瓶裡的東西混 */
 if(!C.length)return null;const H=eligible(f).map(r=>r.inputs.find(a=>a.every(i=>f.charge[i]>=1))).filter(Boolean);
 for(const [r,a] of C){if(H.some(b=>sup(a,b)))continue;if(C.some(([r2,b])=>r2!==r&&b.length>a.length&&sup(a,b)))continue;return[r,a];}return null;}
function fireTick(f,dt,s){const d=STN[f.type],ev=[];
 if(d.at==='still'){const m=flaskMix(f,s);if(!m)f.prog._mix=0;else{const[r,a]=m;f.prog._mix=(f.prog._mix||0)+dt/1.2;
  if(f.prog._mix>=1){f.prog._mix=0;const keep=r.back?a.find(i=>i!=='water'):null;a.forEach(i=>{if(i!==keep)f.charge[i]-=(r.n&&r.n[i])||1;});
   for(const o in r.out){const tgt=GAS.has(o)?f.out:f.charge;tgt[o]=(tgt[o]||0)+r.out[o];f.made[o]=1;}
   const isNew=!s.found[r.id];s.found[r.id]=true;f.did[r.id]=(f.did[r.id]||0)+1;ev.push({t:'react',r,isNew,mix:1});}}}
 if(f.lit){let tot=0;for(const k of FUELS)tot+=f.fuel[k];
  if(tot<1){f.lit=false;for(const k of FUELS)f.fuel[k]=0;ev.push({t:'out'});}
  else{const burn=Math.min(tot,d.maxBurn),air=d.bellows?.65+.65*f.bell:1;let hv=0,cap=0;for(const k of FUELS){const fr=f.fuel[k]/tot;hv+=fr*FUEL[k].hv;cap+=fr*FUEL[k].cap;}
   f.power=burn*hv*air;f.Teq=Math.min(d.cap,cap,25+d.G*f.power);   /* 三個上限：爐子本身、燃料種類、火力 */
   const use=dt*Math.max(burn,3)*air;for(const k of FUELS){const u=Math.min(f.fuel[k],use*(f.fuel[k]/tot)/FUEL[k].life);f.fuel[k]-=u;if(k==='wood')f.burned+=u;if(k==='coal')f.sulf+=u;}}}
 if(!f.lit){f.Teq=25;f.power=0;}
 f.T+=(f.Teq-f.T)*(1-Math.exp(-dt/(f.lit?2.5:6)));f.peak=Math.max(f.peak,f.T);f.bell=Math.max(0,f.bell-dt*.2);
 for(const r of eligible(f)){
  if(f.T<r.T||(r.needs&&!s.abil[r.needs])||(r.pot&&!s.abil.pottery)||(r.V&&voltOf(s)<r.V)){f.prog[r.id]=0;continue;}
  f.prog[r.id]=(f.prog[r.id]||0)+dt/3;
  if(f.prog[r.id]>=1){f.prog[r.id]=0;const a=r.inputs.find(a=>a.every(i=>f.charge[i]>=1));if(!a)continue;   /* 同一刻另一個反應先把材料用掉了 */
   a.forEach(i=>f.charge[i]--);if(r.V)pileUse(s);
   let R=r,out=r.out;if(r.sulfur&&(f.sulf>.3||a.includes('coal'))){R=RMAP.obs_coal_iron;out={badiron:1};}   /* 燒過生煤：硫混進鐵裡 */
   for(const o in out){if(o==='co2')continue;   /* 爐火裡生成的二氧化碳直接從爐口散掉，接不住 */
    const tgt=GAS.has(o)?f.out:f.charge;tgt[o]=(tgt[o]||0)+out[o];f.made[o]=1;(f.hm||(f.hm={}))[o]=1;}
   const isNew=!s.found[R.id];s.found[R.id]=true;f.did[r.id]=(f.did[r.id]||0)+1;if(R.grant)s.abil[R.grant]=true;ev.push({t:'react',r:R,isNew});}}
 return ev;}
/* 火熄了以後：哪些東西沒反應？為什麼？ */
function fireSummary(f,s){const d=STN[f.type],at=d.at||'heat',obs=[],hints=[],covered={},lost={},why=[];
 const kinds=Object.keys(f.charge).filter(k=>f.charge[k]>0);
 if(!d.pot&&at==='heat'&&f.peak>=120){let hit=false;for(const r of REACTIONS){if(!r.pot||r.at!=='heat')continue;const a=r.inputs.find(a=>a.every(i=>f.charge[i]>=1));if(!a)continue;hit=true;
   for(const id of a)if(f.charge[id]>0){lost[id]=(lost[id]||0)+f.charge[id];f.charge[id]=0;}}
  if(hit){const r=RMAP.obs_potdry,isNew=!s.found[r.id];s.found[r.id]=true;obs.push({r,isNew});}}   /* 把鍋子塞進窯或冶煉爐：一下就燒乾 */
 const keepL={};if(d.at==='still')for(const r of REACTIONS){if(!r.V||r.at!=='still')continue;const a=r.inputs.find(a=>a.every(i=>f.charge[i]>=1));if(!a)continue;a.forEach(i=>keepL[i]=1);   /* 強鹼煮乾了還在，不算浪費 */
  if(f.peak<r.T)continue;const R=!f.elec?RMAP.obs_melt_only:(voltOf(s)<r.V?RMAP.obs_lowvolt:null);if(R)covered[r.id]=1;if(R&&!obs.some(o=>o.r===R)){const isNew=!s.found[R.id];s.found[R.id]=true;obs.push({r:R,isNew});}}
 if(d.at==='still'&&f.cond===false){let hit=false;for(const r of REACTIONS){if(r.at!=='still'||r.open||r.V||r.kind==='obs'||f.peak<r.T)continue;const a=r.inputs.find(a=>a.every(i=>f.charge[i]>=1));if(!a)continue;hit=true;
   for(const id of a)if(f.charge[id]>0){lost[id]=(lost[id]||0)+f.charge[id];f.charge[id]=0;}}
  if(hit){const R=RMAP.obs_no_cond,isNew=!s.found[R.id];s.found[R.id]=true;obs.push({r:R,isNew});}}   /* 沒接冷凝管就加熱：蒸氣全散掉 */
 for(const r of REACTIONS){if(r.kind!=='obs'||!atOK(d,r))continue;if(r.needElec&&!f.elec)continue;if(r.air&&d.closed)continue;if(r.fresh&&r.inputs.some(a=>a.some(i=>f.made[i])))continue;
  if(!r.inputs.some(a=>a.every(i=>f.charge[i]>=1))||f.peak<r.T)continue;if(r.outdoor&&f.indoor)continue;
  if(r.alone&&kinds.length>1)continue;if(r.not&&r.not.some(i=>f.charge[i]>=1))continue;
  if(r.failOf){const R=RMAP[r.failOf];if(R.closed&&!d.closed)continue;if(r.failNeeds){if(s.abil[R.needs]||f.peak<R.T)continue;}else if(f.peak>=R.T)continue;covered[r.failOf]=1;}
  const isNew=!s.found[r.id];s.found[r.id]=true;obs.push({r,isNew});
  if(r.lose)for(const id of r.lose)if(f.charge[id]>0){lost[id]=(lost[id]||0)+f.charge[id];f.charge[id]=0;}}   /* 失敗的代價：這些材料回不來了 */
 for(const r of eligible(f)){if(covered[r.id]||(r.needs&&!s.abil[r.needs]))continue;
  const a=r.inputs.find(a=>a.every(i=>f.charge[i]>=1)).map(i=>ITEMS[i].n).join('＋');
  hints.push(f.peak<r.T?`${a}：沒有明顯變化。最高只燒到 ${Math.round(f.peak/10)*10} °C${f.peak>=d.cap-60?'，已經是這座爐子的極限了。':'——也許要更熱。'}`:`${a}：溫度到了，但撐得不夠久就降下來了。燃料再多放一些。`);}
 /* 沒有參與任何反應、卻被留在火上的東西：液體煮乾，會燒的東西燒焦 */
 if(at==='heat'){const busy=new Set();for(const r of eligible(f))r.inputs.forEach(a=>{if(a.every(i=>f.charge[i]>=1))a.forEach(i=>busy.add(i));});
  for(const id of Object.keys(f.charge)){const n=Math.floor(f.charge[id]+1e-6);if(n<=0||busy.has(id)||f.made[id]||keepL[id])continue;   /* 這次燒出來的成品不算 */
   if(LIQ.has(id)&&f.peak>=120){lost[id]=(lost[id]||0)+n;f.charge[id]=0;why.push(ITEMS[id].n+'煮乾了');}
   else if(ORG.has(id)&&f.peak>=300){lost[id]=(lost[id]||0)+n;f.charge[id]=0;why.push(ITEMS[id].n+'燒焦了（超過 300 °C）');}}}
 return{obs,hints,lost,why};}
/* 把爐子裡的東西全部拿回背包 */
function fireCollect(f,s){const got={};const add=(k,n)=>{n=Math.floor(n+1e-6);if(n>0){s.inv[k]=(s.inv[k]||0)+n;got[k]=(got[k]||0)+n;}};
 for(const k in f.charge)add(k,f.charge[k]);for(const k in f.out)add(k,f.out[k]);for(const k of FUELS)add(k,f.fuel[k]);
 if(f.burned>=1){add('ash',Math.max(1,f.burned/3));s.found.ash=true;}
 f.charge={};f.out={};for(const k of FUELS)f.fuel[k]=0;f.burned=0;return got;}

const fh=s=>s.replace(/([A-Za-z\)])(\d+)/g,'$1<sub>$2</sub>').replace(/->/g,'→');
const ICO={};
function drawItem(c,id,x,y,r){c.save();c.translate(x,y);c.scale(r/11,r/11);c.lineJoin='round';c.lineWidth=1;const dk='rgba(0,0,0,.45)';
 const poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
 const blob=(px,py,pr,fill,stroke)=>{c.beginPath();c.arc(px,py,pr,0,7);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}};
 const line=(pts,col,w)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=w||1;c.stroke();c.lineWidth=1;};
 const pile=(fill,dot)=>{c.beginPath();c.moveTo(-12,9);c.quadraticCurveTo(0,-13,12,9);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=dk;c.stroke();c.fillStyle=dot;for(let i=0;i<8;i++)c.fillRect(-7+((i*5)%13),6-((i*7)%10)*(1-Math.abs(-7+((i*5)%13))/12),1.6,1.6);};
 const ingot=(fill,hi)=>{poly([[-12,8],[-8,-5],[8,-5],[12,8]],fill,dk);poly([[-7,-3],[7,-3],[8.5,1],[-8.5,1]],hi);};
 switch(id){
  case 'wood':c.rotate(-.22);c.fillStyle='#8a5a2c';c.fillRect(-13,-5,25,10);c.strokeStyle='#4f3216';c.strokeRect(-13,-5,25,10);line([[-9,-2],[5,-2]],'#6b4423');line([[-6,2],[8,2]],'#6b4423');
   c.beginPath();c.ellipse(12,0,3.2,5,0,0,7);c.fillStyle='#dcb67e';c.fill();c.strokeStyle='#4f3216';c.stroke();c.beginPath();c.ellipse(12,0,1.4,2.4,0,0,7);c.stroke();break;
  case 'fiber':for(let i=0;i<3;i++){c.beginPath();c.moveTo(-11,-6+i*6);c.bezierCurveTo(-4,-15+i*6,3,7+i*6,11,-5+i*5);c.strokeStyle=i%2?'#3f8a45':'#58b05a';c.lineWidth=2.4;c.stroke();}c.lineWidth=1;
   [[-7,1],[5,-6],[8,6]].forEach(p=>{c.beginPath();c.ellipse(p[0],p[1],3.4,1.8,.6,0,7);c.fillStyle='#7fcf6f';c.fill();});break;
  case 'charcoal':poly([[-11,6],[-9,-6],[-1,-10],[9,-6],[11,5],[2,10]],'#232120','#000');line([[-6,-3],[1,2],[7,-2]],'#6a6460');line([[-3,7],[1,2]],'#6a6460');break;
  case 'clay':c.beginPath();c.moveTo(-11,8);c.bezierCurveTo(-15,-6,-4,-11,2,-8);c.bezierCurveTo(14,-9,13,6,10,8);c.closePath();c.fillStyle='#a9713f';c.fill();c.strokeStyle='#6b4423';c.stroke();c.beginPath();c.arc(-2,0,3.5,3.4,5.6);c.stroke();c.beginPath();c.arc(5,2,2.5,3.4,5.6);c.stroke();break;
  case 'ceramic':c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.lineTo(6,-6);c.bezierCurveTo(15,-2,11,10,5,10);c.lineTo(-5,10);c.bezierCurveTo(-11,10,-15,-2,-6,-6);c.closePath();c.fillStyle='#c9703c';c.fill();c.strokeStyle='#7a3d1c';c.stroke();line([[-10,1],[10,1]],'#7a3d1c');line([[-9,4],[9,4]],'#e9a070');break;
  case 'caco3':c.beginPath();c.moveTo(0,10);c.lineTo(-12,-2);c.quadraticCurveTo(0,-15,12,-2);c.closePath();c.fillStyle='#f3e8d8';c.fill();c.strokeStyle='#a8927a';c.stroke();[[-9,-4],[-5,-8],[0,-9],[5,-8],[9,-4]].forEach(p=>line([[0,10],p],'#c9b49a'));break;
  case 'sand':pile('#e0c98a','#fff8dc');break;
  case 'quartz':poly([[4,10],[2,-3],[7,-9],[11,-2],[10,10]],'rgba(214,232,240,.95)','#8fa8b8');poly([[-7,10],[-9,-5],[-3,-13],[3,-5],[1,10]],'rgba(244,250,253,.97)','#8fa8b8');line([[-3,-13],[-3,10]],'#b9cfdb');line([[-7,-2],[-6,8]],'#fff',1.6);line([[7,-9],[7,10]],'#b9cfdb');break;
  case 'malachite':[[-5,4,7,'#1f8f5f'],[6,3,6.5,'#27a56f'],[0,-4,7,'#2fb87a']].forEach(b=>{blob(b[0],b[1],b[2],b[3],'#0f5a3a');c.strokeStyle='#0f6f47';[4.6,2.4].forEach(q=>{c.beginPath();c.arc(b[0],b[1],q,0,7);c.stroke();});});break;
  case 'cassiterite':poly([[0,-12],[8,-3],[6,9],[-6,9],[-8,-3]],'#4a3327','#1f140e');poly([[0,-12],[8,-3],[0,-1]],'#7a5a44');line([[0,-1],[0,9]],'#2a1c14');line([[-5,-2],[-4,6]],'#b89a82',1.4);break;
  case 'hematite':blob(-5,3,7,'#7a2a20','#3f1410');blob(6,2,6.5,'#8f3326','#3f1410');blob(0,-4,6.5,'#a33c2c','#3f1410');c.strokeStyle='#e0a090';[[-5,3,4],[6,2,3.6],[0,-4,3.6]].forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],3.6,4.9);c.stroke();});break;
  case 'magnetite':poly([[0,-12],[10,0],[0,12],[-10,0]],'#1b1c20','#000');poly([[0,-12],[10,0],[0,0]],'#3d4048');line([[-10,0],[10,0]],'#55585f');for(let i=0;i<7;i++){const a=i*.9;line([[Math.cos(a)*10,Math.sin(a)*11],[Math.cos(a)*13.5,Math.sin(a)*14]],'#9a9da3',1.3);}break;
  case 'vitriol':poly([[-11,8],[-8,-4],[-2,-4],[-5,8]],'#49b89e','#1f7a66');poly([[-3,9],[1,-10],[7,-10],[3,9]],'#5fc9b0','#1f7a66');poly([[5,9],[8,-2],[12,-2],[10,9]],'#8fe0cc','#1f7a66');line([[1,-6],[0,5]],'#d6f6ee',1.3);break;
  case 'smithsonite':[[-6,4,5],[1,5,5.5],[7,2,4.5],[-2,-3,5.5],[5,-5,4]].forEach((b,i)=>{blob(b[0],b[1],b[2],i%2?'#b9d8f0':'#9fc6e6','#5f8fb5');blob(b[0]-1.5,b[1]-1.5,1.2,'#fff');});break;
  case 'sulfur':poly([[-12,7],[-8,-4],[-2,-1],[2,-11],[9,-3],[11,7]],'#e6d03c','#8a7a14');poly([[-4,5],[0,-5],[5,4]],'#fff1a0','#8a7a14');break;
  case 'natron':poly([[-12,7],[-9,-2],[-1,-5],[3,6]],'#f6eee8','#b9aaa0');poly([[-3,8],[1,-8],[9,-6],[12,7]],'#fffaf6','#b9aaa0');poly([[-6,9],[-2,2],[6,3],[8,9]],'#efe4dc','#b9aaa0');break;
  case 'quicklime':poly([[-12,8],[-10,-3],[-2,-8],[2,2],[-1,9]],'#f3efe2','#a8a08a');poly([[0,9],[3,-5],[10,-4],[12,8]],'#fbf8ee','#a8a08a');line([[-7,-1],[-3,5]],'#c9c2ae');break;
  case 'slaked':pile('#eeeadb','#ffffff');break;case 'zno':pile('#f7f7f2','#cfcfc8');break;case 'ash':pile('#b9b4aa','#e6e2da');break;case 'cuo':pile('#1c1c1c','#4a4a4a');break;case 'mortar':pile('#cfc8b4','#8f8a7a');break;
  case 'salt':[[-9,2,8],[1,-7,7],[3,3,7]].forEach(q=>{c.fillStyle='#fff';c.fillRect(q[0],q[1],q[2],q[2]);c.strokeStyle='#9aa7b0';c.strokeRect(q[0],q[1],q[2],q[2]);});break;
  case 'copper':ingot('#c8743a','#f2b48a');break;case 'tin':ingot('#c9ced2','#ffffff');break;case 'bronze':ingot('#b08d57','#e6cc96');break;case 'zinc':ingot('#9aa8b5','#dfe9f2');break;case 'potassium':ingot('#b9b3d0','#f1eeff');break;case 'sodium':ingot('#cfd4d8','#ffffff');break;
  case 'coal':poly([[-12,8],[-10,-6],[-2,-10],[10,-7],[12,6],[3,10]],'#121216','#000');[[-9,-2,8,-4],[-10,3,10,1],[-6,7,9,5]].forEach(q=>line([[q[0],q[1]],[q[2],q[3]]],'#3a3a44'));line([[-6,-6],[2,-8]],'#c9c9d6',1.6);line([[3,-1],[9,-2]],'#9a9aa8',1.4);break;
  case 'coke':poly([[-11,7],[-10,-5],[-3,-10],[8,-8],[12,2],[7,10],[-3,10]],'#77777d','#2f2f33');[[-5,-3,2.2],[2,-5,1.6],[5,2,2.4],[-3,4,1.8],[0,0,1.2],[8,-3,1.2]].forEach(h=>blob(h[0],h[1],h[2],'#35353a'));break;
  case 'pigiron':ingot('#4f5357','#7e848a');[[-6,4],[0,5],[5,3]].forEach(q=>blob(q[0],q[1],1.1,'#2a2d30'));break;
  case 'steel':ingot('#cfd6dc','#ffffff');line([[-9,5],[9,5]],'#8f9aa3');break;
  case 'badiron':ingot('#6b6558','#8a8370');line([[-4,-5],[-1,1],[-5,8]],'#1a1712',1.5);line([[4,-5],[2,2],[6,8]],'#1a1712',1.5);break;
  case 'iron':ingot('#8b949b','#c3cad0');break;
  case 'sponge':poly([[-12,6],[-10,-5],[-3,-9],[6,-8],[12,-1],[10,8],[-2,10]],'#6f767c','#2a2d30');[[-5,-2,2],[3,2,2.4],[5,-4,1.6],[-3,5,1.6]].forEach(h=>blob(h[0],h[1],h[2],'#3a3e42'));break;
  case 'glass':c.globalAlpha=.8;poly([[-10,9],[-7,-8],[3,-11],[11,2],[6,10]],'#bfe6e6','#6fa8a8');c.globalAlpha=1;line([[-5,-5],[-6,5]],'#fff',1.6);line([[2,-7],[7,2]],'#e6fbfb');break;
  case 'cabbage':blob(0,0,11,'#6a3490','#3f1d5a');c.strokeStyle='#c9a3e0';[8,5,2.5].forEach(q=>{c.beginPath();c.arc(1,1,q,2.4,5.6);c.stroke();});line([[0,10],[1,-8]],'#e6d0f2');break;
  case 'coconut':blob(0,0,11,'#7a5a3a','#3f2d1a');[[-3,-4],[3,-4],[0,1]].forEach(p=>blob(p[0],p[1],1.6,'#2a1d10'));line([[-8,5],[-4,8]],'#a8845a');line([[5,6],[8,3]],'#a8845a');break;
  case 'camphorwood':[[-6,3,-.5,'#c9a46a'],[4,-3,.35,'#d8b77e'],[2,6,-.15,'#b98f55']].forEach(q=>{c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.fillStyle=q[3];c.fillRect(-8,-3,16,6);c.strokeStyle='#6e4f2a';c.strokeRect(-8,-3,16,6);line([[-6,-.5],[5,-.5]],'#9a7442');c.restore();});break;
  case 'citronella':[[-8,-11,'#9cc45a'],[-3,-13,'#b5d36a'],[2,-12,'#88b24a'],[7,-10,'#a8cc62'],[10,-6,'#c2dc7a'],[-11,-5,'#88b24a']].forEach((q,i)=>{c.beginPath();c.moveTo(-1+i*.4,11);c.quadraticCurveTo(q[0]*.4,0,q[0],q[1]);c.strokeStyle=q[2];c.lineWidth=2.6;c.stroke();});c.lineWidth=1;poly([[-4,11],[4,11],[3,7],[-3,7]],'#7a9a44','#4a6a24');break;
  case 'grape':line([[0,-12],[1,-8]],'#6b4a26',1.6);poly([[1,-9],[9,-12],[11,-6],[5,-5]],'#5aa84a','#2f6a2a');[[-3,-5],[2,-5],[-5,0],[0,0],[5,0],[-3,5],[2,5],[0,10]].forEach(p=>blob(p[0],p[1],3.4,'#5a2a6a','#2a0f33'));[[-4,-6],[1,-1],[-2,4]].forEach(p=>blob(p[0],p[1],1,'rgba(255,255,255,.55)'));break;
  case 'vanilla':[[-6,-.5,'#3a2a18'],[0,.2,'#4a3420'],[6,.6,'#2e2012']].forEach(q=>{c.save();c.translate(q[0],0);c.rotate(q[1]);c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(3,0,0,12);c.quadraticCurveTo(-2.4,0,0,-12);c.fillStyle=q[2];c.fill();c.strokeStyle='#120c06';c.stroke();line([[.2,-9],[.8,8]],'rgba(255,240,200,.25)');c.restore();});break;
  case 'camphor':poly([[-11,8],[-8,-3],[-2,-5],[0,8]],'rgba(250,250,246,.95)','#a8b2b8');poly([[-2,9],[1,-10],[7,-8],[6,9]],'rgba(255,255,255,.97)','#a8b2b8');poly([[5,9],[8,-1],[12,1],[11,9]],'rgba(240,244,246,.95)','#a8b2b8');line([[2,-6],[3,5]],'#fff',1.5);break;
  case 'pig_red':pile('#a3402c','#d9765e');break;case 'pig_yellow':pile('#c99a32','#ead07a');break;case 'pig_green':pile('#2f9a6a','#7fd2a8');break;case 'pig_blue':pile('#2f6fb8','#8fbff0');break;case 'pig_black':pile('#2c2b2a','#6a6866');break;
  case 'naoh_s':case 'koh_s':[[-8,4,-.3],[0,-3,.4],[7,5,.1]].forEach(q=>{c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.ellipse(0,0,6,3.4,0,0,7);c.fillStyle='#f6f4fa';c.fill();c.strokeStyle='#a8a4b8';c.stroke();c.restore();});break;
  case 'sugarcane':c.rotate(-.5);c.fillStyle='#b9c95a';c.fillRect(-13,-3.5,26,7);c.strokeStyle='#6f7a2c';c.strokeRect(-13,-3.5,26,7);[-6,1,8].forEach(q=>line([[q,-3.5],[q,3.5]],'#6f7a2c',1.6));break;
  case 'soap':c.fillStyle='#f6efd8';c.strokeStyle='#b9ad88';c.beginPath();c.moveTo(-11,-3);c.quadraticCurveTo(-11,-7,-7,-7);c.lineTo(7,-7);c.quadraticCurveTo(11,-7,11,-3);c.lineTo(11,4);c.quadraticCurveTo(11,8,7,8);c.lineTo(-7,8);c.quadraticCurveTo(-11,8,-11,4);c.closePath();c.fill();c.stroke();line([[-6,-3],[2,-3]],'#fff',1.6);break;
  case 'grain':[[-6,0],[0,-2],[6,1]].forEach((q,i)=>{line([[q[0],10],[q[0]+(i-1)*2,-2]],'#8f7d2c',1.4);for(let k=0;k<4;k++){c.beginPath();c.ellipse(q[0]+(i-1)*2+(k%2?2.4:-2.4),-3-k*2.4,2.4,1.4,k%2?.6:-.6,0,7);c.fillStyle='#e3c355';c.fill();}});break;
  case 'flour':pile('#f3ead6','#ffffff');break;case 'compost':pile('#4a3a26','#7a6a4a');break;case 'guano':pile('#dcd8c8','#ffffff');break;case 'cement':pile('#9a9c98','#c9cbc7');break;
  case 'dough':blob(0,2,10,'#e6d5ac','#a8946a');line([[-4,-1],[3,-3]],'#f6ecd0',1.6);break;
  case 'risen':blob(0,0,12,'#efe0b8','#a8946a');[[-4,-2],[3,1],[-1,5],[5,-5]].forEach(q=>blob(q[0],q[1],1.5,'#cdbb8c'));break;
  case 'bread':c.beginPath();c.ellipse(0,1,12,8,0,0,7);c.fillStyle='#c98d4a';c.fill();c.strokeStyle='#7a4f22';c.stroke();[-5,0,5].forEach(q=>line([[q-2,-4],[q+2,3]],'#f0c98a',1.6));break;
  case 'egg':case 'boiledegg':c.beginPath();c.ellipse(0,0,8,10.5,0,0,7);c.fillStyle=id==='egg'?'#f3e3cf':'#fffdf5';c.fill();c.strokeStyle='#a8927a';c.stroke();if(id==='boiledegg')blob(0,2,4,'#f2c84a');else line([[-3,-5],[-4,1]],'#fff',1.5);break;
  case 'curd':poly([[-12,8],[10,8],[12,-2],[-6,-8]],'#f2d98a','#a88a3a');[[-3,2,1.6],[4,3,2],[1,-3,1.3]].forEach(q=>blob(q[0],q[1],q[2],'#d9bb5a'));break;
  case 'concrete':c.fillStyle='#b4b6b2';c.fillRect(-11,-8,22,16);c.strokeStyle='#6f716d';c.strokeRect(-11,-8,22,16);[[-5,-3],[3,2],[6,-4],[-2,4]].forEach(q=>blob(q[0],q[1],1.4,'#8a8c88'));break;
  case 'actcarbon':poly([[-11,6],[-9,-6],[-1,-10],[9,-7],[12,3],[6,10],[-4,10]],'#2a2a2e','#000');[[-5,-3,1.3],[1,-5,1],[5,1,1.4],[-3,4,1.1],[0,0,.9],[7,-3,.9],[-7,2,.8],[3,6,1],[-1,-8,.7],[8,5,.8]].forEach(h=>blob(h[0],h[1],h[2],'#8a8a92'));break;
  case 'filament':c.strokeStyle='#26262a';c.lineWidth=1.8;c.beginPath();c.moveTo(-10,9);c.bezierCurveTo(-12,-14,-2,-14,-3,2);c.bezierCurveTo(-4,12,6,12,5,-2);c.bezierCurveTo(4,-14,13,-12,10,9);c.stroke();c.lineWidth=1;blob(-10,9,1.6,'#555');blob(10,9,1.6,'#555');break;
  case 'magnet':c.lineWidth=6.5;c.lineCap='butt';c.strokeStyle='#b8bcc2';c.beginPath();c.moveTo(-7,9);c.lineTo(-7,-1);c.arc(0,-1,7,Math.PI,0);c.lineTo(7,9);c.stroke();c.strokeStyle='#c8362f';c.beginPath();c.moveTo(-7,9);c.lineTo(-7,3);c.stroke();c.strokeStyle='#2f5fc8';c.beginPath();c.moveTo(7,9);c.lineTo(7,3);c.stroke();c.lineWidth=1;line([[-12,-6],[-10,-9]],'#f2c230',1.4);line([[12,-6],[10,-9]],'#f2c230',1.4);line([[0,-13],[0,-10.5]],'#f2c230',1.4);break;
  case 'lens':c.globalAlpha=.85;c.beginPath();c.ellipse(0,0,5,11,0,0,7);c.fillStyle='#cfeef5';c.fill();c.globalAlpha=1;c.strokeStyle='#5d98a8';c.stroke();line([[-2,-6],[-2.6,3]],'#fff',1.5);line([[-13,-5],[-5,-3]],'#f2c230',1.2);line([[-13,0],[-5,0]],'#f2c230',1.2);line([[-13,5],[-5,3]],'#f2c230',1.2);line([[5,-3],[13,0]],'#f2c230',1.2);line([[5,3],[13,0]],'#f2c230',1.2);break;
  case 'tartar':poly([[-11,9],[-9,1],[-5,4],[-3,-4],[1,2],[4,-7],[7,1],[10,-2],[12,9]],'#d9c7b0','#8f7c62');line([[-5,4],[-4,9]],'#b5a288');line([[1,2],[2,9]],'#b5a288');line([[7,1],[7,9]],'#b5a288');break;
  case 'rochelle':c.globalAlpha=.9;poly([[0,-12],[8,-5],[8,5],[0,12],[-8,5],[-8,-5]],'#eaf6fa','#7fb0c0');c.globalAlpha=1;line([[0,-12],[0,12]],'#b7d9e3');line([[-8,-5],[0,-1],[8,-5]],'#b7d9e3');line([[-4,-6],[-4,2]],'#fff',1.6);break;
  case 'caramel':c.beginPath();c.moveTo(-11,3);c.bezierCurveTo(-12,-6,-3,-9,1,-5);c.bezierCurveTo(6,-10,13,-4,11,3);c.bezierCurveTo(10,10,-9,10,-11,3);c.closePath();c.fillStyle='#8a4513';c.fill();c.strokeStyle='#4a2308';c.stroke();line([[-6,-2],[-1,-3]],'#d9954a',1.8);line([[4,-3],[7,-1]],'#d9954a',1.4);break;
  case 'cola':poly([[-5,11],[-6,-2],[-3,-7],[-3,-12],[3,-12],[3,-7],[6,-2],[5,11]],'#3d1c0a','#1c0c03');poly([[-3,-12],[3,-12],[3,-10],[-3,-10]],'#c8362f');line([[-3,-2],[-3,7]],'#8a5a3a',1.4);[[1,5,1],[2,0,.8],[-1,-4,.7],[3,8,.7]].forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,7);c.strokeStyle='#e8c9a0';c.stroke();});break;
  case 'galena':poly([[-10,-2],[-2,-8],[8,-5],[8,6],[0,11],[-10,7]],'#9aa3ad','#4d545c');poly([[-10,-2],[-2,-8],[8,-5],[0,1]],'#c9d0d8','#4d545c');line([[0,1],[0,11]],'#4d545c');line([[-6,-3],[1,-6]],'#fff',1.5);poly([[3,3],[6,2],[6,6],[3,7]],'#b3bac2','#4d545c');break;
  default:blob(0,0,10,ITEMS[id].c,dk);}
 c.restore();}
function ico(id){if(!ICO[id]){const cv=document.createElement('canvas');cv.width=cv.height=56;const c=cv.getContext('2d'),col=ITEMS[id].c;
 if(LIQ.has(id)){/* 液體：燒杯 */c.lineJoin='round';c.fillStyle=col;c.beginPath();c.moveTo(15,19);c.lineTo(41,19);c.lineTo(41,44);c.quadraticCurveTo(41,49,36,49);c.lineTo(20,49);c.quadraticCurveTo(15,49,15,44);c.closePath();c.fill();
  c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1.5;c.beginPath();c.moveTo(15,19);c.lineTo(41,19);c.stroke();
  c.strokeStyle='#6b7f8a';c.lineWidth=2.6;c.beginPath();c.moveTo(11,8);c.lineTo(15,11);c.lineTo(15,44);c.quadraticCurveTo(15,49,20,49);c.lineTo(36,49);c.quadraticCurveTo(41,49,41,44);c.lineTo(41,9);c.stroke();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2.4;c.beginPath();c.moveTo(20,24);c.lineTo(20,43);c.stroke();}
 else if(GAS.has(id)){/* 氣體：集氣瓶裡的氣泡 */[[20,36,11],[36,30,9],[28,17,7]].forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,7);c.fillStyle=col;c.globalAlpha=.75;c.fill();c.globalAlpha=1;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.6;c.stroke();c.beginPath();c.arc(b[0]-b[2]*.35,b[1]-b[2]*.35,b[2]*.22,0,7);c.fillStyle='#fff';c.fill();});}
 else drawItem(c,id,28,28,22);ICO[id]=cv.toDataURL();}return `<img class="ii" alt="" src="${ICO[id]}">`;}
return {ITEMS,LIQ,GAS,ORG,CATS,CHEM,KIND,BUILD,BMAP,hasReq,FUEL,FUELS,STN,REACTIONS,RMAP,isBalanced,newState,recipeOf,mixReact,newFire,eligible,fireTick,fireSummary,fireCollect,pileAdd,pileFix,pileDan,toolLv,nodeYield,hitsNeed,waterYield,fh,ico,drawItem};
})();
