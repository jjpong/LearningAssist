/* ================= 聲音：音效沿用第二版，全部即時合成，沒有外部檔案。音樂在 music.js ================= */
const now=()=>performance.now()/1000;
const AU={ctx:null,sfx:true,bgm:true,mood:0};
try{const p=JSON.parse(localStorage.getItem('island_audio')||'{}');if(p.sfx===false)AU.sfx=false;if(p.bgm===false)AU.bgm=false;}catch(e){}
/* 音樂的出口：直接聲 ＋ 一點點殘響，最後用壓縮器避免太大聲 */
function musicBus(c){const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=4;lim.connect(c.destination);AU.mg.connect(lim);AU.mIn=c.createGain();AU.mIn.connect(AU.mg);
 const n=Math.floor(c.sampleRate*1.9),ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const a=ir.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*.42;a[i]=y*Math.pow(1-i/n,2.6);}}const rv=c.createConvolver(),wet=c.createGain();rv.buffer=ir;wet.gain.value=.34;AU.mIn.connect(rv);rv.connect(wet);wet.connect(AU.mg);}
function audioInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended'){try{AU.ctx.resume().catch(()=>{});}catch(e){}}return;}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.ctx=new C();
  AU.sg=c.createGain();AU.sg.gain.value=AU.sfx?.55:0;AU.sg.connect(c.destination);
  AU.mg=c.createGain();AU.mg.gain.value=AU.bgm?.5:0;
  musicBus(c);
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
