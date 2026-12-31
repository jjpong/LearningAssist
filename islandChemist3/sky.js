/* ================= 晝夜與星空：整個世界共用同一個時間 ================= */
/* 白天 15 分、晚上 10 分；世界建立後 5 分鐘第一次天黑。clock：0～15 白天，15～25 晚上 */
const DAY=15,NIGHT=10,CYCLE=DAY+NIGHT,LAT=25*Math.PI/180;   /* 緯度取 25 度（和臺灣差不多）：北極星就在正北方、離海面 25 度高 */
const worldBorn=()=>Net.mode==='online'?Net.created||0:S&&S.born||Date.now();
let clockShift=0;   /* 測試用 */
const clockNow=()=>{const m=(Net.now()-worldBorn())/60000+DAY-5+clockShift;return((m%CYCLE)+CYCLE)%CYCLE;};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const nightOf=c=>c<DAY?Math.max(1-smooth(-.2,1.1,c),smooth(DAY-1.4,DAY+.2,c)):1-smooth(CYCLE-1.1,CYCLE+.6,c)*.55;
/* 亮星的真實位置：赤經（時）、赤緯（度）、亮度。北斗七星、仙后座都在北極星附近打轉 */
const STARS=[[2.53,89.26,2.0,'N'],[11.06,61.75,1.8],[11.03,56.38,2.4],[11.9,53.69,2.4],[12.26,57.03,3.3],[12.9,55.96,1.8],[13.4,54.93,2.2],[13.79,49.31,1.9],[.15,59.15,2.3],[.68,56.54,2.2],[.95,60.72,2.4],[1.43,60.24,2.7],[1.91,63.67,3.4],[14.85,74.16,2.1],[15.35,71.83,3],[5.92,7.41,.5],[5.24,-8.2,.1],[5.42,6.35,1.6],[5.8,-9.67,2.1],[5.53,-.3,2.2],[5.6,-1.2,1.7],[5.68,-1.94,1.8],[6.75,-16.72,-1.5],[7.66,5.22,.4],[7.58,31.89,1.6],[7.75,28.03,1.1],[4.6,16.51,.9],[5.28,46,.1],[18.62,38.78,0],[19.85,8.87,.8],[20.69,45.28,1.3],[20.37,40.26,2.2],[19.51,27.96,3.1],[16.49,-26.43,1],[14.26,19.18,-.1],[13.42,-11.16,1],[10.14,11.97,1.4],[11.82,14.57,2.1],[22.96,-29.62,1.2],[3.41,49.86,1.8],[2.12,23.46,2],[.14,29.09,2.1],[23.08,15.21,2.5],[23.06,28.08,2.4],[.22,15.18,2.8],[3.79,24.1,2.9],[17.58,12.56,2.1],[17.94,51.49,2.2]];
const starG=new G.Group(),starM=new G.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,uniforms:{o:{value:0},t:{value:0},px:{value:1}},vertexShader:'attribute float s;varying float v;uniform float px,t;void main(){v=s;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*px*(1.+.12*sin(t*2.+position.x*3.));}',fragmentShader:'uniform float o;varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d);gl_FragColor=vec4(1.,.97,.9,a*o*clamp(.3+v*.16,0.,1.));}'});
{/* 面向北方看：赤經往順時針方向增加，星星隨時間逆時針轉 */
 const pos=[],sz=[],R=560,put=(ra,de,m)=>{const a=ra/12*Math.PI,d=de*Math.PI/180;pos.push(R*Math.cos(d)*Math.cos(a),R*Math.sin(d),-R*Math.cos(d)*Math.sin(a));sz.push(m);};
 STARS.forEach(q=>put(q[0],q[1],q[3]?6.2:Math.max(3.4,6-q[2]*.75)));let a=77;const r=()=>{a=(a*16807)%2147483647;return a/2147483647;};for(let i=0;i<1700;i++)put(r()*24,Math.asin(r()*2-1)*180/Math.PI,1.5+r()*r()*1.5);
 const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(pos,3));g.setAttribute('s',new G.Float32BufferAttribute(sz,1));const p=new G.Points(g,starM);p.frustumCulled=false;p.renderOrder=-9;
 /* 內層繞著天軸轉，外層把天軸扳向北方（-z）、仰角 25 度 */
 starG.spin=new G.Group();starG.spin.add(p);starG.add(starG.spin);starG.rotation.x=-(Math.PI/2-LAT);scene.add(starG);}
const moon=new G.Mesh(new G.IcosahedronGeometry(17,2),new G.MeshBasicMaterial({color:'#fdf6df',fog:false,transparent:true}));moon.renderOrder=-8;scene.add(moon);
const TONE={fog:['#bfe3ee','#1b2a45','#f2b488'],zenith:['#4fa3dc','#070d20','#4d6fa8'],deep:['#1d64a8','#0a1d38','#27507f'],mid:['#2f8fca','#12335a','#4a7fa3'],shallow:['#7ddbd6','#2a5f78','#a9bfae']};
for(const k in TONE)TONE[k]=TONE[k].map(c=>new G.Color(c));
const hemiD=new G.Color(0xf4fbff),hemiN=new G.Color(0x7f9bd6),hemiGD=new G.Color(0x8d8a6a),hemiGN=new G.Color(0x2c3650),sunD=new G.Color(0xffe9c4),sunW=new G.Color(0xffa766),sunN=new G.Color(0x9db8f0),cloudMat=clouds.children[0].material;
let wasNight=null,chirpT=0;
function skyTick(t,c){const n=nightOf(c),w=Math.max(0,1-Math.abs(c-(DAY-.35))/1.5,1-Math.abs(c-.5)/1.3)*(n<.98?1:0),glow=w*(1-n*.55);   /* glow：日出日落的橘光 */
 ENV.night=n>.6;ENV.n=n;for(const k in TONE)ENV[k].copy(TONE[k][0]).lerp(TONE[k][1],n).lerp(TONE[k][2],glow*(k==='fog'?.85:.4));
 scene.fog.color.copy(ENV.fog);
 /* 太陽東昇西落、中午偏南；晚上換成月光 */
 const a=Math.PI*Math.max(.09,Math.min(.91,(c+.2)/(DAY+.4))),up=n<.62;if(up)ENV.sunDir.set(Math.cos(a),Math.sin(a)*.95+.12,.42).normalize();else{const b=Math.PI*Math.max(.12,Math.min(.88,(c-DAY)/NIGHT));ENV.sunDir.set(Math.cos(b)*.9,Math.sin(b)*.8+.25,.5).normalize();}
 const edge=Math.min(1,Math.abs(n-.62)*5);sun.intensity=(up?.62:.36)*(.15+.85*edge);sun.color.copy(up?sunD:sunN);if(up)sun.color.lerp(sunW,glow*.8);hemi.intensity=.56-.14*n;hemi.color.copy(hemiD).lerp(hemiN,n);hemi.groundColor.copy(hemiGD).lerp(hemiGN,n);
 seaMat.uniforms.lit.value=1-.22*n;cloudMat.color.setRGB(1,1,1).lerp(TONE.fog[1],n*.85).lerp(TONE.fog[2],glow*.5);cloudMat.opacity=.86-.3*n;
 starM.uniforms.o.value=Math.max(0,(n-.35)/.65);starM.uniforms.t.value=t/1000;starM.uniforms.px.value=renderer.getPixelRatio()*Math.max(1,innerHeight/760);starG.visible=n>.35;starG.position.copy(camera.position);starG.spin.rotation.y=-c/CYCLE*Math.PI*2;
 moon.visible=n>.3;if(moon.visible){moon.material.opacity=Math.min(1,(n-.3)*2);const b=Math.PI*Math.max(-.02,Math.min(1.02,(c-DAY+.6)/(NIGHT+1.2)));moon.position.set(camera.position.x+Math.cos(b)*400,camera.position.y+Math.sin(b)*330+20,camera.position.z+300);}
 sky.material.uniforms.k.value=up?1-n:0;
 if(playing){if(wasNight!==null&&ENV.night!==wasNight)toast(ENV.night?'天黑了':'天亮了');wasNight=ENV.night;if(ENV.night&&!B&&t>chirpT){chirpT=t+1800+Math.random()*4200;for(let i=0;i<4;i++)tone(3900+Math.random()*250,.035,'sine',.035,i*.07);}}else wasNight=null;}
