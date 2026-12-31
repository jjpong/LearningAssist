/* ================= 音樂：每座島一首，船上、天上、標題、結局各有主題。全部即時合成，沒有外部檔案 =================
   旋律寫成「音階上的第幾個音」，. 是延長或休止。A、B 兩段各 8 小節，照 FORM 排成大約兩三分鐘的曲子，
   每一輪樂器進出不同，長音偶爾加裝飾音，所以不會一直聽到一樣的東西。晚上沒有鼓，主旋律換成柔和的音色。 */
const MODE={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11]};
/* 樂器：o＝[波形,頻率倍數,音量,衰減秒數]；a 起音；s 可以持續；f 濾波；v 抖音 */
const VOICE={
 marimba:{o:[['sine',1,1,.65],['sine',3.93,.22,.09]],a:.003},kalimba:{o:[['sine',1,1,1],['sine',5.4,.12,.16],['triangle',2,.1,.4]],a:.003},
 pluck:{o:[['triangle',1,.9,.9],['sawtooth',1,.25,.5]],a:.004,f:[3200,600]},bell:{o:[['sine',1,.8,2.2],['sine',2.76,.28,1.1],['sine',5.4,.1,.5]],a:.003},
 glass:{o:[['sine',1,.9,2.4],['sine',2,.2,1.6],['sine',3.01,.06,.9]],a:.04},flute:{o:[['triangle',1,.8],['sine',2,.16]],a:.06,s:1,f:[2400,2000],v:5},
 whistle:{o:[['sine',1,.9],['sine',2,.05]],a:.05,s:1,v:7},strings:{o:[['sawtooth',.997,.3],['sawtooth',1.003,.3],['triangle',1,.3]],a:.14,s:1,f:[1500,1300],v:4},
 reed:{o:[['square',1,.28],['sawtooth',1.004,.22]],a:.05,s:1,f:[1100,900],v:4},brass:{o:[['sawtooth',1,.42],['sawtooth',1.005,.25]],a:.03,s:1,f:[1900,700]},buzz:{o:[['square',1,.3],['triangle',2,.2]],a:.006,s:1,f:[2200,1300]}};
const melOf=s=>s.split(/[\s|]+/).filter(Boolean).map(x=>x==='.'?null:+x);
const HOME_A='4 . 2 . 4 5 4 .|2 . 0 . 2 4 2 .|5 . 7 . 5 4 2 .|1 . 4 . 1 . . .|4 . 2 . 4 5 7 .|9 . 7 . 5 . 4 .|5 4 2 1 . 2 1 .|0 . . . . . . .',HOME_B='5 . 3 . 5 7 5 .|4 . . 2 4 . . .|3 . 5 . 7 . 5 .|6 . . 4 8 . . .|7 . 9 . 7 . 5 .|6 . . 4 6 . . .|5 . 4 . 3 . 5 .|4 . . . 1 . . .';
const DRIFT_A='0 . 4 . 5 4 2 .|1 . . . 4 . 1 .|2 . 4 . 5 . 7 .|5 . . 4 3 . . .|4 . 2 . 4 7 4 .|5 . . . 7 . 5 .|3 . 5 . 5 4 3 .|1 . . . 4 . . .',DRIFT_B='5 . 7 . 10 . 9 .|8 . . 7 6 . . .|6 . 9 . 9 8 6 .|7 . . 6 5 . . .|5 . 7 . 10 9 7 .|8 . 6 . 4 . 6 .|7 . . . . . . .|4 . 2 . 0 . . .';
const homeTune=(name,root,bpm,lead,arp,pat,x)=>({name,root,bpm,spb:8,sc:'maj',lead,arp,pat,cA:[0,5,3,4,0,5,4,0],cB:[3,0,3,4,5,2,3,4],A:HOME_A,B:HOME_B,...x});
const driftTune=(name,bpm,lead,x)=>({name,root:48,bpm,spb:8,sc:'maj',lead,cA:[0,4,5,3,0,5,3,4],cB:[3,4,2,5,3,4,0,0],A:DRIFT_A,B:DRIFT_B,...x});
const TUNES={
 /* 六座出生島：同一首家的曲子，六種編曲。大家的起點不同，旋律卻是同一首 */
 0:homeTune('貝灣島',48,76,'marimba','kalimba','s...s...'),1:homeTune('白石島',50,72,'pluck','glass',''),2:homeTune('穀風島',43,80,'flute','pluck','s.s.s.s.'),
 3:homeTune('鳥岩島',45,84,'whistle','marimba','w..w..w.'),4:homeTune('紫葉島',53,70,'kalimba','glass',''),5:homeTune('椰沙島',48,92,'pluck','marimba','k.s.k.ss'),
 6:{name:'綠岩島',root:53,bpm:98,spb:8,sc:'maj',lead:'marimba',ld2:'flute',arp:'pluck',pat:'k.m.k.mm',bs:2,cA:[0,3,0,4,0,3,4,0],cB:[5,3,0,4,5,3,4,4],
  A:'0 2 4 . 4 2 4 .|5 . 3 . 5 7 5 .|4 2 0 . 2 4 7 .|6 . 4 . 1 . . .|0 2 4 . 4 2 4 .|5 7 10 . 7 5 3 .|4 6 8 . 6 4 1 .|7 . . . 7 . . .',B:'5 . 7 . 9 . 7 5|5 . 3 . 7 . 5 3|4 . 4 5 4 2 0 .|1 . 4 . 6 . 4 .|7 . 9 . 7 5 4 5|3 . 5 . 7 . 10 .|8 . 6 . 8 7 6 .|4 . . 4 4 . . .'},
 7:{name:'火山島',root:50,bpm:66,spb:8,sc:'min',lead:'strings',ld2:'brass',arp:'glass',pat:'K.....k.',drone:1,cA:[0,5,3,4,0,5,3,0],cB:[3,0,5,4,3,0,4,0],
  A:'4 . . . 2 . 0 .|5 . . . 5 . 2 .|3 . . 4 3 . 0 .|4 . . . . . . .|7 . . . 7 . 4 .|5 . . 4 2 . 0 .|3 . 2 . 3 . 0 .|0 . . . . . . .',B:'3 . . . 5 . 7 .|4 . . . 2 . . .|5 . . 7 9 . 7 .|8 . . . 6 . 4 .|10 . . . 7 . 5 .|7 . . 4 2 . . .|1 . . . 4 . 1 .|0 . . . . . . .'},
 8:{name:'雷鳴島',root:52,bpm:108,spb:8,sc:'min',lead:'buzz',ld2:'strings',arp:'pluck',pat:'k.hhk.h.',bs:2,cA:[0,5,2,6,0,5,2,6],cB:[5,6,0,0,5,6,3,4],
  A:'0 . 4 . 7 . 4 .|5 . 7 . 9 . 7 .|4 . 6 . 9 . 6 .|8 . 6 . 3 . . .|7 . . 9 7 . 4 .|5 . . 7 5 . 2 .|4 . 2 . 4 6 9 .|8 . 7 . 6 . 8 .',B:'9 . 7 . 5 . 7 .|10 . 8 . 6 . 8 .|11 . 9 . 7 . 4 .|7 . . . . . 7 9|9 9 . 7 9 . 12 .|10 10 . 8 10 . 13 .|12 . 10 . 7 . 5 .|8 . . . 4 . . .'},
 9:{name:'雲頂島',root:54,bpm:58,spb:8,sc:'lyd',lead:'glass',ld2:'flute',arp:'bell',pat:'',thin:1,cA:[0,1,0,1,5,1,4,0],cB:[2,1,0,4,2,5,1,0],
  A:'4 . . . 7 . . .|8 . . . 5 . . .|9 . . 8 7 . . .|5 . . . 3 . . .|7 . . . 9 . 12 .|10 . . . 8 . . .|6 . . . 8 . 11 .|7 . . . . . . .',B:'6 . . . 9 . . .|8 . . . 10 . . .|11 . . . 9 . 7 .|8 . . . . . . .|9 . . . 13 . . .|12 . . . 9 . . .|10 . . . 8 . 5 .|4 . . . . . . .'},
 10:{name:'樟樹島',root:55,bpm:96,spb:6,sc:'maj',lead:'flute',ld2:'strings',arp:'pluck',pat:'k.s.s.',cA:[0,3,0,4,5,3,4,0],cB:[5,2,3,0,5,2,4,4],
  A:'4 . 5 . 4 .|3 . . . 5 .|7 . 4 . 2 .|1 . . . . .|5 . 7 . 9 .|7 . 5 . 3 .|4 . 6 . 8 .|7 . . . . .',B:'9 . 7 . 5 .|6 . . . 4 .|5 . 3 . 5 .|4 . . . 2 .|0 . 2 . 5 .|4 . 6 . 9 .|8 . 6 . 4 .|1 . . . . .'},
 11:{name:'香茅島',root:48,bpm:112,spb:8,sc:'maj',lead:'kalimba',ld2:'whistle',arp:'marimba',pat:'s.ws.sw.',cA:[0,0,3,0,5,5,4,4],cB:[3,4,0,5,3,4,0,0],
  A:'0 2 4 . 7 . 4 .|2 . 4 . 2 . 0 .|3 5 7 . 5 . 7 5|4 . 2 . 4 . . .|5 7 9 . 7 . 9 .|12 . 9 . 7 . 5 .|8 . 6 . 4 . 8 .|6 . . . 4 . . .',B:'10 . 9 7 5 . 7 .|8 . 6 . 4 . 6 .|7 . 9 7 4 . 2 .|5 . . 4 2 . . .|3 . 5 7 10 . 9 .|8 . 11 . 8 . 6 .|7 . 4 . 2 . 4 .|0 . . . . . . .'},
 12:{name:'香草島',root:46,bpm:84,spb:6,sc:'maj',lead:'reed',ld2:'bell',arp:'pluck',pat:'k..s.s',cA:[0,5,1,4,0,5,1,4],cB:[3,2,1,0,3,2,4,0],
  A:'4 . . 2 . 4|5 . . 7 . 5|3 . 5 8 . 5|6 . . 4 . .|7 . 6 4 . 2|9 . 7 5 . 7|8 . 5 3 . 1|4 . . 1 . .',B:'7 . 5 3 . 5|6 . . 4 . .|5 . 3 1 . 3|4 . . 0 . .|10 . 9 7 . 5|9 . 8 6 . 4|8 . 6 4 . 6|7 . . . . .'},
 13:{name:'沼澤島',root:45,bpm:70,spb:8,sc:'dor',lead:'reed',ld2:'whistle',arp:'marimba',pat:'k..b..b.',thin:1,drone:1,cA:[0,0,3,0,0,6,3,0],cB:[3,3,0,0,5,6,0,0],
  A:'0 . . 2 4 . . .|4 . . 2 0 . . .|5 . . 3 5 . 7 .|4 . . . 2 . . .|7 . . 6 4 . 2 .|6 . . 3 1 . . .|3 . 5 . 3 . 2 .|0 . . . . . . .',B:'10 . . 9 7 . . .|5 . 7 . 5 . 3 .|4 . . 2 0 . . .|. . 2 . 4 . . .|5 . . 7 9 . . .|8 . . 6 3 . . .|4 . . 2 4 . . .|0 . . . . . . .'},
 14:{name:'黑油島',root:43,bpm:94,spb:8,sc:'min',lead:'brass',ld2:'reed',arp:'',pat:'k.hsk.hm',bs:3,cA:[0,0,3,0,5,4,0,0],cB:[3,3,0,0,5,5,4,4],
  A:'0 . 2 3 4 . 2 .|0 . . . . 4 6 .|7 . 5 . 3 . 5 .|4 . 2 . 0 . . .|7 . 5 . 9 . 7 .|8 . . 6 4 . . .|7 . 4 . 2 . 0 .|0 . . . . . . .',B:'5 5 . 3 5 . 7 .|10 . . 7 5 . . .|4 4 . 2 4 . 7 .|9 . . 7 4 . . .|9 9 . 7 9 . 12 .|9 . 7 . 5 . . .|8 . 6 . 4 . 6 .|8 . . . . . . .'},
 15:{name:'紅土島',root:50,bpm:120,spb:6,sc:'mix',lead:'marimba',ld2:'flute',arp:'kalimba',pat:'K.wk.w',bs:2,cA:[0,6,3,0,0,6,3,0],cB:[3,0,6,0,3,0,6,6],
  A:'7 . 7 4 . 2|6 . 8 6 . 3|5 . 7 5 . 3|4 . 2 0 . .|7 . 9 11 . 9|10 . 8 6 . 8|7 . 5 3 . 5|4 . . 0 . .',B:'10 . 10 7 . 5|9 . 7 4 . .|8 . 8 6 . 3|7 . 4 2 . .|12 . 10 7 . 10|11 . 9 7 . 4|10 . 8 6 . 3|8 . . 6 . .'},
 raft:{name:'木筏',root:50,bpm:84,spb:6,sc:'maj',lead:'flute',ld2:'kalimba',arp:'pluck',pat:'',cA:[0,3,0,4,5,3,4,0],cB:[5,3,0,4,5,3,4,4],
  A:'4 . . 2 . 4|5 . . 3 . 5|4 . 2 0 . 2|1 . . . . .|7 . . 5 . 7|5 . 3 5 . 7|8 . 6 4 . 1|0 . . . . .',B:'9 . . 7 . 5|5 . . 3 . .|4 . 2 4 . 7|6 . . 4 . .|5 . 7 9 . 7|10 . . 7 . 5|8 . 6 4 . 6|4 . . . . .'},
 sail:{name:'揚帆',root:50,bpm:112,spb:8,sc:'maj',lead:'strings',ld2:'brass',arp:'pluck',pat:'k.s.kss.',bs:2,cA:[0,4,5,3,0,4,3,4],cB:[3,4,2,5,3,4,0,0],
  A:'0 . 0 2 4 . 7 .|6 . . 4 8 . . .|7 . 5 . 9 . 7 .|5 . . 7 10 . . .|11 . 9 . 7 . 9 .|8 . . 6 4 . 6 .|7 . 5 . 3 . 5 .|4 . . . 8 . . .',B:'10 . . 9 7 . 5 .|8 . 9 . 8 . 6 .|9 . . 8 6 . 4 .|7 . 9 . 12 . . .|10 . 9 . 7 . 10 .|11 . . 8 6 . 8 .|7 . . 9 11 . . .|7 . . . . . . .'},
 motor:{name:'引擎',root:45,bpm:132,spb:8,sc:'maj',lead:'buzz',ld2:'brass',arp:'pluck',pat:'k.hsk.hs',bs:3,cA:[0,0,5,5,3,3,4,4],cB:[3,4,0,5,3,4,0,0],
  A:'4 4 . 2 4 . 7 .|4 . 2 . 0 . . .|5 5 . 7 9 . 7 .|5 . 4 . 2 . . .|3 3 . 5 7 . 5 .|10 . 9 . 7 . . .|8 8 . 6 8 . 11 .|8 . 6 . 4 . . .',B:'7 . 5 . 10 . 7 .|8 . 6 . 11 . 8 .|9 . 7 . 4 . 7 .|9 . . 7 5 . . .|10 . 7 . 5 . 7 .|8 . 11 . 13 . 11 .|11 . . 9 7 . . .|7 . . . . . . .'},
 fly:{name:'飛行',root:53,bpm:80,spb:8,sc:'lyd',lead:'strings',ld2:'flute',arp:'glass',pat:'',cA:[0,1,0,5,0,1,4,4],cB:[5,1,2,0,5,1,4,0],
  A:'0 . . . 4 . 7 .|8 . . . 5 . . .|7 . . 9 11 . . .|9 . . . 7 . 5 .|4 . . . 7 . 11 .|12 . . . 10 . 8 .|11 . . 8 6 . . .|8 . . . . . . .',B:'9 . 7 . 12 . . .|10 . 8 . 12 . . .|11 . 9 . 13 . . .|11 . . 9 7 . . .|12 . . 9 7 . 5 .|8 . . 10 12 . . .|11 . 8 . 6 . 8 .|7 . . . . . . .'},
 title:driftTune('標題',72,'kalimba',{ld2:'flute',arp:'glass',pat:''}),
 ending:driftTune('回家',62,'strings',{ld2:'bell',arp:'pluck',pat:'',now:1})
};
const LOUD={0:2.02,1:2.09,2:1.72,3:1.36,4:2.07,5:1.88,6:1.72,7:2.04,8:1.82,9:2.21,10:1.57,11:1.72,12:2.07,13:2.16,14:1.88,15:1.15,'raft':1.72,'sail':1.82,'motor':1.58,'fly':2.07,'title':2.04,'ending':2.29};   /* 量過每首的音量，補到差不多大聲 */
for(const k in TUNES){const T=TUNES[k];T.g=LOUD[k]||1.8;T.mA=melOf(T.A);T.mB=melOf(T.B);T.iv=MODE[T.sc];T.nl=T.nl||(T.lead==='glass'?'flute':'glass');}
/* 曲式：段落與出場的樂器。c 和弦 b 低音 a 分解和弦 m 主旋律 2 換第二種音色 h 三度和聲 p 打擊 o 加裝飾音 */
const FORM=[['-','ca',4],['A','cbam',8],['A','cbampo',8],['B','cbam2p',8],['A','cbamph',8],['-','cap',4],['B','cbam2pho',8],['A','cbamo',8],['-','ca',4],['-','c',2]],FORM_NOW=FORM.slice(1);
const music={cur:null,next:0,step:0,bus:null,bars:0};
/* 每個音先算成一小段波形存起來，之後只要播放，手機才跑得動。換曲子時把用不到的清掉 */
const WAVES=new Map(),MSR=24000;
const HARM={sine:[[1,1]],triangle:[1,3,5,7,9].map(n=>[n,.81/(n*n)*(n%4===3?-1:1)]),square:[1,3,5,7,9,11,13].map(n=>[n,1.27/n*.8]),sawtooth:[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>[n,.637/n])};
VOICE.pad={o:[['triangle',1,.8],['sawtooth',1.004,.2]],s:1,f:[900,900],a:.1};
function waveOf(kind,midi){const id=kind+midi;let b=WAVES.get(id);if(b)return b;const V=VOICE[kind],f0=440*Math.pow(2,(midi-69)/12),L=V.s?3:Math.min(2.4,Math.max(...V.o.map(o=>o[3]))+V.a+.05),n=Math.floor(L*MSR),x=new Float32Array(n);
 for(const [w,mul,amp,dec] of V.o)for(const [h,ha] of HARM[w]){const f=f0*mul*h;if(f>9000)break;const lp=fc=>1/Math.sqrt(1+Math.pow(f/fc,4)),g0=V.f?lp(V.f[0]+f0):1,g1=V.f?lp(V.f[1]+f0*.6):1,k=2*Math.cos(2*Math.PI*f/MSR);let y1=-Math.sin(2*Math.PI*f/MSR),y0=0,e=1,g=g0*amp*ha;const ed=dec?Math.exp(-6.9/(dec*MSR)):1,gs=(g1-g0)*amp*ha/(.5*MSR),gn=.5*MSR,an=V.s?0:V.a*MSR;
   for(let q=0;q<n;q++){x[q]+=y0*e*g*(q<an?q/an:1);const y=k*y0-y1;y1=y0;y0=y;if(!an||q>an)e*=ed;if(q<gn)g+=gs;}}
 if(V.s){const a=Math.floor(MSR*.8),m=Math.floor(MSR*.25),z=n;for(let q=0;q<m;q++){const u=q/m;x[z-m+q]=x[z-m+q]*Math.sqrt(1-u)+x[a-m+q]*Math.sqrt(u);}}   /* 尾巴接回中段，可以一直循環 */
 b=AU.ctx.createBuffer(1,n,MSR);b.copyToChannel(x,0);WAVES.set(id,b);return b;}
function hitOf(k){const id='#'+k;let b=WAVES.get(id);if(b)return b;const L={k:.22,K:.6,s:.06,h:.035,w:.07,m:.24,b:.12}[k];if(!L)return null;const n=Math.floor(L*MSR),x=new Float32Array(n),sn=(f0,f1,dur,v)=>{let p=0;for(let q=0;q<n&&q<dur*MSR;q++){const t=q/MSR;p+=2*Math.PI*f0*Math.pow(f1/f0,Math.min(1,t/(dur*.6)))/MSR;x[q]+=Math.sin(p)*v*Math.exp(-6.9*t/dur);}},nz=(dur,v)=>{let l=0;for(let q=0;q<n&&q<dur*MSR;q++){const r=Math.random()*2-1;x[q]+=(r-l)*.6*v*Math.exp(-6.9*q/MSR/dur);l=r;}};
 if(k==='k')sn(130,52,.22,.2);else if(k==='K')sn(105,40,.6,.3);else if(k==='s')nz(.05,.04);else if(k==='h')nz(.03,.035);else if(k==='w')sn(920,760,.06,.07);else if(k==='m'){sn(2350,2330,.22,.022);sn(3710,3690,.14,.014);}else sn(300,720,.11,.07);
 b=AU.ctx.createBuffer(1,n,MSR);b.copyToChannel(x,0);WAVES.set(id,b);return b;}
/* 左右位置：同一首曲子裡共用幾個出口，不必每個音做一個 */
const panOf=p=>{const B=music.bus;B.pans=B.pans||new Map();p=Math.round((p||0)*20)/20;let o=B.pans.get(p);if(!o){if(AU.ctx.createStereoPanner){o=AU.ctx.createStereoPanner();o.pan.value=p;o.connect(B);}else o=B;B.pans.set(p,o);}return o;};
function mVoice(kind,midi,t,dur,vol,pan,soft){const c=AU.ctx,V=VOICE[kind];if(!V||!music.bus)return;try{const s=c.createBufferSource(),g=c.createGain();s.buffer=waveOf(kind,midi);s.connect(g);g.connect(panOf(pan));
 if(V.s){s.loop=true;s.loopStart=.8;s.loopEnd=3;const a=soft?dur*.3:Math.min(V.a,dur*.4),h=soft?dur*.7:Math.max(a,dur*.65),e=soft?dur*1.15:dur+.12;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+h);g.gain.linearRampToValueAtTime(.0001,t+e);
  if(V.v&&dur>.45&&s.detune){const B=music.bus;if(!B.lfo){B.lfo=c.createOscillator();B.lfo.frequency.value=5;B.lfo.start();B.lg=c.createGain();B.lg.gain.value=9;B.lfo.connect(B.lg);}B.lg.connect(s.detune);s.onended=()=>{try{B.lg.disconnect(s.detune);}catch(e){}};}
  s.start(t);s.stop(t+e+.02);}else{g.gain.value=vol;s.start(t);}}catch(e){}}
const mPad=(midi,t,dur,vol,pan)=>mVoice('pad',midi,t,dur,vol,pan,1);
function mHit(k,t){const b=hitOf(k);if(!b||!music.bus)return;try{const s=AU.ctx.createBufferSource();s.buffer=b;if(k==='b')s.playbackRate.value=.8+Math.random()*.5;s.connect(music.bus);s.start(t);}catch(e){}}
const noteOf=(T,d,oct)=>T.root+oct*12+T.iv[((d%7)+7)%7]+12*Math.floor(d/7);
function musicStep(T,step,t,night){const F=T.now?FORM_NOW:FORM,tot=F.reduce((a,s)=>a+s[2],0),sp=T.spb,sd=60/T.bpm/2,st=step%sp;let bar=Math.floor(step/sp)%tot,i=0;while(bar>=F[i][2])bar-=F[i++][2];
 const [sec,L]=F[i],ch=(sec==='B'?T.cB:T.cA)[bar%8],on=k=>L.includes(k),half=sp/2;
 if(st===0){[0,2,4].forEach((k,j)=>mPad(noteOf(T,ch+k,0),t,sd*sp,.045,[-.35,0,.35][j]));if(T.drone&&bar%2===0)mPad(noteOf(T,0,-1),t,sd*sp*2,.05,0);}
 if(on('b')||T.thin&&st===0){const lo=k=>mVoice('pluck',noteOf(T,ch+k,-1),t,sd*2,.15,0),b=night?1:T.bs||1;if(st===0)lo(0);else if(b===1&&st===half&&!T.thin)lo(4-7);else if(b===2&&(st===half-1||st===half+(sp===8?1:0)))lo(st<half?0:4-7);else if(b===3&&st%2===0)lo([0,0,-3,2][st/2]);}
 if(on('a')&&T.arp){const p=sp===6?[0,2,4,7,4,2]:[0,4,2,4,7,4,2,4];if(!(T.thin||night)||st%2===0)mVoice(T.arp,noteOf(T,ch+p[st],1),t+(st%2?.012:0),sd*1.4,T.arp==='bell'||T.arp==='glass'?.028:.042,st%2?.45:-.45);}
 if(on('p')&&T.pat&&!night)mHit(T.pat[st],t);
 if(sec!=='-'&&on('m')){const M=sec==='B'?T.mB:T.mA,j=bar%8*sp+st,m=M[j];if(m!=null){let k=1;while(k<sp+2&&j+k<M.length&&M[j+k]==null)k++;const v=night?T.nl:on('2')&&T.ld2?T.ld2:T.lead,vol=(VOICE[v].s?.085:.12)*(night?.8:1),h=t+Math.random()*.012;
   if(on('o')&&k>=4&&Math.random()<.45){mVoice(v,noteOf(T,m,1),h,sd*(k-2)*1.02,vol,.08);mVoice(v,noteOf(T,m+1,1),h+sd*(k-2),sd,vol*.75,.08);mVoice(v,noteOf(T,m,1),h+sd*(k-1),sd,vol*.8,.08);}else mVoice(v,noteOf(T,m,1),h,sd*k*1.04,vol,.08);
   if(on('h')&&k>1&&!night)mVoice(v,noteOf(T,m-2,1),h+.01,sd*k,vol*.42,-.25);}}}
function musicPlay(k){const c=AU.ctx,o=music.bus;WAVES.clear();if(o){o.gain.cancelScheduledValues(c.currentTime);o.gain.setValueAtTime(o.gain.value,c.currentTime);o.gain.linearRampToValueAtTime(0,c.currentTime+1.8);setTimeout(()=>{try{if(o.lfo)o.lfo.stop();o.disconnect();}catch(e){}},4200);}
 const g=music.bus=c.createGain(),T=TUNES[k];g.gain.setValueAtTime(o?.0001:(T.g||1),c.currentTime);if(o)g.gain.linearRampToValueAtTime(T.g||1,c.currentTime+1.6);g.connect(AU.mIn);music.cur=k;music.step=0;music.next=c.currentTime+(o?.9:.15);}
let wantT=0,wantK=null;
function musicTick(){const c=AU.ctx;if(!c||!AU.bgm||c.state!=='running'){music.next=0;return;}const t=c.currentTime,w=AU.pre!=null?AU.pre:AU.want,k=TUNES[w]?w:'title';
 if(k!==wantK){wantK=k;wantT=t;}   /* 上下船很快時不要一直換：站穩兩秒才換曲 */
 if(music.cur==null||String(k)!==String(music.cur)&&(AU.pre!=null||t-wantT>2||k==='ending'))musicPlay(k);
 const T=TUNES[music.cur],n=typeof ENV!=='undefined'&&(ENV.n||0)>.55&&!T.now&&music.cur!=='title',far=document.hidden?2.4:.55;if(music.next<t-.05)music.next=t+.1;while(music.next<t+far){musicStep(T,music.step,music.next,n);music.next+=60/T.bpm/2;music.step++;}}
setInterval(musicTick,140);
let auT=0;
/* scene：島的編號，或 raft、sail、motor、fly、title、ending。sea 是 0～1，離海越近浪聲越大 */
function audioTick(scene,sea,muted){const c=AU.ctx;if(!c||c.state!=='running')return;const tn=now();if(tn<auT)return;auT=tn+.25;AU.want=scene;AU.seaG.gain.setTargetAtTime(muted?.02:.02+sea*.11,c.currentTime,.5);}
