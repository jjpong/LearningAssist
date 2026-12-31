/* ================= 聲音：沿用第二版的音效與音樂，全部即時合成，沒有外部檔案 ================= */
const now=()=>performance.now()/1000;
const AU={ctx:null,sfx:true,bgm:true,mood:0};
try{const p=JSON.parse(localStorage.getItem('island_audio')||'{}');if(p.sfx===false)AU.sfx=false;if(p.bgm===false)AU.bgm=false;}catch(e){}
function audioInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended'){try{AU.ctx.resume().catch(()=>{});}catch(e){}}return;}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.ctx=new C();
  AU.sg=c.createGain();AU.sg.gain.value=AU.sfx?.55:0;AU.sg.connect(c.destination);
  AU.mg=c.createGain();AU.mg.gain.value=AU.bgm?.5:0;AU.mg.connect(c.destination);
  AU.mIn=c.createGain();AU.mIn.connect(AU.mg);const dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();dl.delayTime.value=.39;fb.gain.value=.3;wet.gain.value=.4;AU.mIn.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(AU.mg);
  const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;AU.nbuf=buf;
  const loop=(freq,type)=>{const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;src.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;src.connect(f);f.connect(g);g.connect(AU.sg);src.start();return{g,f};};
  const sea=loop(520,'lowpass');AU.seaG=sea.g;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.13;lg.gain.value=260;lfo.connect(lg);lg.connect(sea.f.frequency);lfo.start();   /* 海浪 */
  AU.roarG=loop(380,'lowpass').g;                                                                                                                                 /* 火的低鳴 */
  if(c.state==='suspended'){try{c.resume().catch(()=>{});}catch(e){}}
 }catch(e){AU.ctx=null;}
}
['pointerdown','pointerup','click','keydown'].forEach(ev=>addEventListener(ev,audioInit,true));
function audioToggle(k){audioInit();AU[k]=!AU[k];try{localStorage.setItem('island_audio',JSON.stringify({sfx:AU.sfx,bgm:AU.bgm}));}catch(e){}
 if(AU.ctx){AU.sg.gain.value=AU.sfx?.55:0;AU.mg.gain.value=AU.bgm?.5:0;}audioBtns();if(AU.sfx)SFX.ui();}
function audioBtns(){document.querySelectorAll('[data-au]').forEach(b=>b.classList.toggle('off',!AU[b.dataset.au]));}
function tone(f,dur,type,vol,when,slide){const c=AU.ctx;if(!c||!AU.sfx||c.state!=='running')return;try{const t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol||.3,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.sg);o.start(t);o.stop(t+dur+.03);}catch(e){}}
function noise(dur,vol,freq,q,type,when,slide){const c=AU.ctx;if(!c||!AU.sfx||c.state!=='running')return;try{const t=c.currentTime+(when||0),src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=AU.nbuf;src.loop=true;
 f.type=type||'bandpass';f.frequency.setValueAtTime(freq,t);if(slide)f.frequency.exponentialRampToValueAtTime(slide,t+dur);f.Q.value=q||1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.connect(f);f.connect(g);g.connect(AU.sg);src.start(t,Math.random());src.stop(t+dur+.03);}catch(e){}}
const SFX={
 chop(){noise(.08,.5,900,1);tone(150,.12,'triangle',.5,0,75);},                         /* 砍樹 */
 fall(){noise(.4,.4,500,.6,'lowpass',.02,150);tone(95,.35,'sine',.45,.05,45);},         /* 樹倒下 */
 rock(){noise(.045,.5,2800,2.5);tone(560,.05,'square',.12,0,320);},                     /* 敲石頭 */
 crack(){noise(.28,.6,1500,.7,'bandpass',0,500);tone(210,.22,'triangle',.4,0,60);},     /* 石頭裂開 */
 pick(){tone(660,.07,'triangle',.25);tone(990,.1,'triangle',.25,.06);},                 /* 撿到東西 */
 water(){noise(.32,.4,600,1.2,'bandpass',0,1900);tone(300,.12,'sine',.15,.05,700);},    /* 裝水 */
 step(){noise(.035,.1,260+Math.random()*120,1.2,'lowpass');},                           /* 腳步 */
 ui(){tone(540,.045,'sine',.14);},
 page(){noise(.18,.14,2200,.8,'bandpass',0,900);},                                      /* 翻筆記 */
 deny(){tone(170,.16,'sawtooth',.14,0,115);},
 place(){tone(180,.1,'triangle',.35,0,120);noise(.1,.3,500,1,'lowpass');},              /* 放上材料 */
 done(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.28,i*.09));},          /* 蓋好了 */
 discover(){[659,784,988,1319,1568].forEach((f,i)=>tone(f,.38,'sine',.26,i*.085));},    /* 新發現 */
 react(){tone(880,.12,'sine',.22);tone(1320,.22,'sine',.18,.08);},
 ignite(){noise(.55,.45,300,.7,'bandpass',0,2600);},
 boom(){noise(.9,1,700,.4,'lowpass',0,60);tone(80,.6,'sine',.9,0,28);},                     /* 爆炸 */                                    /* 點火 */
 pump(){noise(.38,.4,420,.8,'bandpass',0,1500);},                                       /* 風箱 */
 out(){noise(.7,.25,1200,.6,'lowpass',0,150);},                                         /* 火熄了 */
 bubble(){for(let i=0;i<7;i++){const f=350+Math.random()*500;tone(f,.07,'sine',.16,i*.11+Math.random()*.05,f*1.7);}},
 hiss(){noise(.8,.25,5000,.8,'highpass');},                                             /* 放熱的嘶嘶聲 */
 zap(){tone(95,.3,'sawtooth',.16);noise(.22,.2,4200,3);},                               /* 通電 */
 moo(){tone(150,.5,'sawtooth',.14,0,105);tone(110,.55,'sine',.2,.03,90);},
 cluck(){[0,.1,.19].forEach((w,i)=>tone(760+i*90,.06,'square',.07,w,520));},
 dig(){noise(.12,.3,380,1,'lowpass');},
 arrive(){[392,523,659].forEach((f,i)=>tone(f,.4,'triangle',.25,i*.12));}
};
/* 背景音樂：每座島一首主題曲，出海時換成海的主題。旋律寫成音階上的第幾個音，_ 是休止 */
const SCL={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]},_=null;
const THEMES={
 0:{name:'出生島',bpm:76,spb:8,root:48,sc:SCL.maj,ch:[0,5,3,4,0,5,4,0],lead:'triangle',lv:.085,     /* C 大調，安靜的家 */
  mel:[4,_,2,_,4,5,4,_, 2,_,0,_,2,4,2,_, 5,_,7,_,5,4,2,_, 1,_,4,_,1,_,_,_, 4,_,2,_,4,5,7,_, 9,_,7,_,5,_,4,_, 5,4,2,1,_,2,1,_, 0,_,_,_,_,_,_,_]},
 1:{name:'綠岩島',bpm:96,spb:8,root:53,sc:SCL.maj,ch:[0,3,0,4,0,3,4,0],lead:'triangle',lv:.08,bell:1,   /* F 大調，輕快的勞動歌，帶打鐵的叮噹聲 */
  mel:[0,2,4,_,4,2,4,_, 5,_,3,_,5,7,5,_, 4,2,0,_,2,4,7,_, 6,_,4,_,1,_,_,_, 0,2,4,_,4,2,4,_, 5,7,9,_,7,5,3,_, 4,6,8,_,6,4,1,_, 7,_,_,_,7,_,_,_]},
 2:{name:'火山島',bpm:66,spb:8,root:50,sc:SCL.min,ch:[0,5,3,4,0,5,3,0],lead:'sine',lv:.11,drone:1,     /* D 小調，緩慢、低沉 */
  mel:[4,_,_,_,2,_,0,_, 5,_,_,_,4,_,2,_, 3,_,_,4,3,_,1,_, 4,_,_,_,_,_,_,_, 7,_,_,_,6,_,4,_, 5,_,_,4,2,_,0,_, 3,_,2,_,1,_,0,_, 0,_,_,_,_,_,_,_]},
 3:{name:'雷鳴島',bpm:104,spb:8,root:52,sc:SCL.min,ch:[0,5,2,6,0,5,2,6],lead:'square',lv:.04,arp:'square',  /* E 小調，急促的分解和弦，像電流 */
  mel:[0,_,4,_,7,_,4,_, 5,_,7,_,9,_,7,_, 4,_,6,_,9,_,6,_, 8,_,6,_,3,_,_,_, 7,_,_,9,7,_,4,_, 5,_,_,7,5,_,2,_, 4,_,2,_,4,6,9,_, 8,_,7,_,6,_,8,_]},
 sea:{name:'海',bpm:84,spb:6,root:50,sc:SCL.maj,ch:[0,3,0,4,5,3,4,0],lead:'sine',lv:.11,arp:'triangle',   /* D 大調，六八拍，像浪一樣搖 */
  mel:[4,_,_,2,_,4, 5,_,_,3,_,5, 4,_,2,0,_,2, 1,_,_,_,_,_, 7,_,_,5,_,7, 5,_,3,5,_,7, 8,_,6,4,_,1, 0,_,_,_,_,_]}
};
const noteOf=(T,deg,oct)=>T.root+oct*12+T.sc[((deg%7)+7)%7]+12*Math.floor(deg/7);
let mNext=0,mStep=0;
function mNote(midi,t,dur,vol,type,att){try{const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.015));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.mIn);o.start(t);o.stop(t+dur+.05);}catch(e){}}
function musicStep(T,step,t){const sd=60/T.bpm/2,bar=Math.floor(step/T.spb)%T.ch.length,st=step%T.spb,c=T.ch[bar];
 if(st===0){[0,2,4].forEach(k=>mNote(noteOf(T,c+k,0),t,sd*T.spb*1.05,.07,'sine',.3));mNote(noteOf(T,c,-1),t,sd*T.spb*.55,.14,'sine',.05);if(T.drone&&bar%2===0)mNote(noteOf(T,0,-1),t,sd*T.spb*2,.025,'sawtooth',.6);}   /* 和弦與低音 */
 if(st===T.spb/2)mNote(noteOf(T,c,-1),t,sd*T.spb*.4,.09,'sine',.05);
 if(T.arp)mNote(noteOf(T,c+[0,2,4,2,4,2][st%6],1),t,sd*1.3,T.arp==='square'?.018:.04,T.arp,.01);                                                                      /* 分解和弦 */
 if(T.bell&&(st===2||st===6))mNote(noteOf(T,c+4,2),t,.3,.028,'sine',.004);                                                                                           /* 叮噹 */
 const m=T.mel[step%T.mel.length];if(m!=null){let k=1;while(k<6&&T.mel[(step+k)%T.mel.length]==null)k++;mNote(noteOf(T,m,1),t,sd*k*1.1,T.lv,T.lead,.03);}}            /* 主旋律 */
function musicTick(){const c=AU.ctx;if(!c||!AU.bgm||c.state!=='running'){mNext=0;return;}if(mNext<c.currentTime)mNext=c.currentTime+.12;
 while(mNext<c.currentTime+.5){let T=THEMES[AU.cur];
  if(!T||(AU.want!==AU.cur&&mStep%T.spb===0)){AU.cur=THEMES[AU.want]?AU.want:0;T=THEMES[AU.cur];mStep=0;}   /* 換場景時，等這一小節結束再換曲子 */
  musicStep(T,mStep,mNext);mNext+=60/T.bpm/2;mStep++;}}
setInterval(musicTick,150);
let auT=0;
/* scene：0 出生島；sea 海上。sea 是 0～1，離海越近浪聲越大 */
function audioTick(scene,sea,muted){const c=AU.ctx;if(!c||c.state!=='running')return;const tn=now();if(tn<auT)return;auT=tn+.25;AU.want=scene;AU.seaG.gain.setTargetAtTime(muted?.02:.02+sea*.11,c.currentTime,.5);}
