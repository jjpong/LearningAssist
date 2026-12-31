/* ================= 3D 畫面：天空、海、島、資源、人物 ================= */
const G=THREE,$=id=>document.getElementById(id);
const cv=$('cv');let renderer;
try{renderer=new G.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){document.body.innerHTML='<p style="padding:30px;font-size:18px">這個裝置或瀏覽器無法顯示 3D 畫面（需要 WebGL）。請換用 Chrome 或 Edge 再試一次。</p>';throw e;}
const QUAL={hi:true};try{QUAL.hi=localStorage.getItem('island3_q')!=='lo';}catch(e){}
const scene=new G.Scene(),camera=new G.PerspectiveCamera(48,1,.1,900);
/* 環境色集中在這裡：之後做晝夜，只要改這幾個值 */
const ENV={fog:new G.Color('#bfe3ee'),zenith:new G.Color('#4fa3dc'),deep:new G.Color('#1d64a8'),mid:new G.Color('#2f8fca'),shallow:new G.Color('#7ddbd6'),near:85,far:270,sunDir:new G.Vector3(.52,.74,.42).normalize()};
scene.fog=new G.Fog(ENV.fog,ENV.near,ENV.far);scene.background=ENV.fog;
const hemi=new G.HemisphereLight(0xf4fbff,0x8d8a6a,.62);scene.add(hemi);
const sun=new G.DirectionalLight(0xffe9c4,.72);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});scene.add(sun,sun.target);
renderer.shadowMap.type=G.PCFSoftShadowMap;
function applyQuality(){renderer.shadowMap.enabled=QUAL.hi;sun.castShadow=QUAL.hi;renderer.setPixelRatio(QUAL.hi?Math.min(devicePixelRatio||1,1.75):1);scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});resize();}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);

/* --- 天空 --- */
const sky=new G.Mesh(new G.SphereGeometry(600,24,16),new G.ShaderMaterial({side:G.BackSide,depthWrite:false,uniforms:{a:{value:ENV.fog},b:{value:ENV.zenith},s:{value:ENV.sunDir},k:{value:1}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,s;uniform float k;void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(a,b,pow(smoothstep(0.,.75,h),.7));float q=max(0.,dot(n,normalize(s)));c+=k*vec3(1.,.85,.55)*(pow(q,900.)*1.2+pow(q,14.)*.16);gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

/* --- 海：跟著玩家走的低多邊形波浪，顏色由離岸遠近決定 --- */
const seaTex=(()=>{const d=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=ec[y*(W+1)+x],i=(y*W+x)*4;d[i]=Math.round(255*Math.max(0,Math.min(1,(e+.65)/.81)));let q=0;for(const I of ISLANDS)if(I.deep)q=Math.max(q,Math.min(1,Math.max(0,(I.deep+4-Math.hypot(x-I.cx,y-I.cy))/9)));d[i+1]=q*255;d[i+3]=255;}
 const t=new G.DataTexture(d,W,H,G.RGBAFormat);t.magFilter=t.minFilter=G.LinearFilter;t.needsUpdate=true;return t;})();
const seaMat=new G.ShaderMaterial({uniforms:{t:{value:0},map:{value:seaTex},c:{value:new G.Vector2()},deep:{value:ENV.deep},mid:{value:ENV.mid},shallow:{value:ENV.shallow},fogC:{value:ENV.fog},fr:{value:new G.Vector2(ENV.near,ENV.far)},sun:{value:ENV.sunDir},lit:{value:1}},
 vertexShader:`uniform float t;uniform vec2 c;varying vec3 w;varying float fz;
  void main(){vec4 p=modelMatrix*vec4(position,1.);float f=1.-smoothstep(60.,78.,max(abs(p.x-c.x),abs(p.z-c.y)));
  p.y+=f*(sin(p.x*.52+p.z*.21+t*1.05)*.055+sin(p.z*.63-p.x*.17+t*.85)*.05+sin((p.x+p.z)*.95+t*1.6)*.022);w=p.xyz;vec4 v=viewMatrix*p;fz=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform sampler2D map;uniform float t,lit;uniform vec3 deep,mid,shallow,fogC,sun;uniform vec2 fr;varying vec3 w;varying float fz;
  void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;vec2 uv=w.xz/vec2(${W}.,${H}.);float s=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?0.:texture2D(map,uv).r;float dp=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?0.:texture2D(map,uv).g;
  vec3 col=mix(mix(deep,deep*vec3(.62,.62,.8),dp),mid,smoothstep(.05,.55,s));col=mix(col,shallow,smoothstep(.55,.98,s));
  float d=max(0.,dot(n,normalize(sun)));col*=.80+.30*d;vec3 e=normalize(cameraPosition-w);float sp=pow(max(0.,dot(reflect(-normalize(sun),n),e)),60.);col+=vec3(1.,.93,.75)*sp*.45;
  float foam=smoothstep(.972+.02*sin(t*.9+w.x*.35+w.z*.27),1.,s);float ring=smoothstep(.012,.0,abs(s-(.86+.05*sin(t*.55+w.x*.12-w.z*.09))));col=mix(col,vec3(1.),clamp(foam*.7+ring*.26,0.,.85));
  col*=lit;gl_FragColor=vec4(mix(col,fogC,smoothstep(fr.x,fr.y,fz)),1.);}`,extensions:{derivatives:true}});
const seaG=new G.Group();{const inner=new G.PlaneGeometry(160,160,80,80);inner.rotateX(-Math.PI/2);const a=new G.Mesh(inner,seaMat);a.frustumCulled=false;seaG.add(a);
 const R=700,h=80;[[0,-(R+h)/2,R*2,R-h],[0,(R+h)/2,R*2,R-h],[-(R+h)/2,0,R-h,h*2],[(R+h)/2,0,R-h,h*2]].forEach(q=>{const g=new G.PlaneGeometry(q[2],q[3]);g.rotateX(-Math.PI/2);const m=new G.Mesh(g,seaMat);m.position.set(q[0],0,q[1]);m.frustumCulled=false;seaG.add(m);});scene.add(seaG);}

/* 樹擋在鏡頭和主角中間時，把擋住的那一塊變成網點，看得到後面的人 */
const eyeHero={value:new G.Vector3(0,0,-1e4)};
function seeThru(m){m.onBeforeCompile=sh=>{sh.uniforms.eyeHero=eyeHero;sh.fragmentShader='uniform vec3 eyeHero;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  {vec3 q=-vViewPosition;float L=length(eyeHero);vec3 u=eyeHero/L;float k=dot(q,u);if(k<L-.9){float r=length(q-u*k),R=.55+1.15*(k/L);if(r<R){float f=smoothstep(R,R*.55,r)*.92;float g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(g<f)discard;}}}`);};return m;}
/* --- 島的地面：一座島一塊，看不到的就不畫 --- */
const LANDC={[SAND]:'#edd3a0',[GRASS]:'#86c25a',[FOREST]:'#5b9f49',[ROCK]:'#98928a',[LAKE]:'#c9b183',[MUD]:'#a57a4c',[SEA]:'#dcc592',[SALT]:'#efe9dc',[ACID]:'#7f7a4a'},DARKC={[SAND]:'#8f877c',[ROCK]:'#5d5653',[GRASS]:'#76a656',[FOREST]:'#4f8743',[SEA]:'#7d776e'};
const stdMat=new G.MeshLambertMaterial({vertexColors:true,flatShading:true}),insMat=seeThru(stdMat.clone());   /* 成群畫的東西用另一份材質，省得顯示卡一直切換 */
ISLANDS.forEach((I,ii)=>{const [x0,y0,x1,y1]=I.box,c=new G.Color(),wc=new G.Color('#c9a873'),ashC=new G.Color('#463e3b'),bw=x1-x0+1;
 const tc=(x,y)=>{const t=tiles[y*W+x];c.set(I.dark&&DARKC[t]||LANDC[t]);if(I.crater){const d=Math.hypot(x+.5-I.cx,y+.5-I.cy);if(t!==LAKE&&t!==SALT&&d<19)c.lerp(ashC,Math.min(1,(19-d)/9)*.85);}if(t===SAND&&!I.dark){const e=ec[y*(W+1)+x];c.lerp(wc,.55*(1-Math.min(1,Math.max(0,(e-.14)/.07))));}c.multiplyScalar(.95+vhash(x,y)*.09);return[c.r,c.g,c.b];};
 const T=new Map(),at=(x,y)=>{const k=y*W+x;let v=T.get(k);if(!v)T.set(k,v=tc(x,y));return v;};
 const vcol=(x,y)=>{let r=0,g=0,b=0;for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const q=at(x+dx,y+dy);r+=q[0];g+=q[1];b+=q[2];}return[r/4,g/4,b/4];};
 const pos=[],col=[];const put=(x,y,q)=>{const v=vcol(x,y);pos.push(x,hc[y*(W+1)+x],y);col.push(q[0]*.45+v[0]*.55,q[1]*.45+v[1]*.55,q[2]*.45+v[2]*.55);};
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*(W+1)+x,a=hc[i],b=hc[i+1],d=hc[i+W+1],e=hc[i+W+2];if(Math.max(a,b,d,e)<-.35)continue;const q=at(x,y);
  if(Math.abs(a-e)<=Math.abs(b-d))[[x,y],[x,y+1],[x+1,y+1],[x,y],[x+1,y+1],[x+1,y]].forEach(p=>put(p[0],p[1],q));else[[x,y],[x,y+1],[x+1,y],[x+1,y],[x,y+1],[x+1,y+1]].forEach(p=>put(p[0],p[1],q));}
 const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(pos,3));g.setAttribute('color',new G.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();
 const m=new G.Mesh(g,stdMat);m.receiveShadow=true;scene.add(m);
 const pg=new G.CircleGeometry(I.lake[2]+1.1,18);pg.rotateX(-Math.PI/2);const pond=new G.Mesh(pg,new G.MeshPhongMaterial({color:I.soda?'#9cc9c0':'#5fc0dd',specular:'#ffffff',shininess:90,transparent:true,opacity:.82,flatShading:true}));pond.position.set(I.cx+I.lake[0],I.lakeH-.03,I.cy+I.lake[1]);scene.add(pond);
 if(I.crater){const a=new G.Mesh(new G.CircleGeometry(I.crater+.7,16).rotateX(-Math.PI/2),new G.MeshPhongMaterial({color:'#7ad6c0',shininess:70,flatShading:true}));a.position.set(I.cx,I.cH+.25,I.cy);scene.add(a);}});

/* --- 零件合併：一種東西合成一個幾何，畫起來才快 --- */
const at3=(g,x,y,z,rx,ry,rz,s)=>{if(s)Array.isArray(s)?g.scale(s[0],s[1],s[2]):g.scale(s,s,s);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x||0,y||0,z||0);return g;};
function merge(parts){const P=[],C=[],c=new G.Color();parts.forEach(([g,col])=>{const q=g.index?g.toNonIndexed():g,a=q.attributes.position;c.set(col);for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));C.push(c.r,c.g,c.b);}});
 const o=new G.BufferGeometry();o.setAttribute('position',new G.Float32BufferAttribute(P,3));o.setAttribute('color',new G.Float32BufferAttribute(C,3));o.computeVertexNormals();return o;}
/* 倒角方塊：人物的頭和身體用 */
function rbox(w,h,d,r,seg){const g=new G.BoxGeometry(w,h,d,seg||3,seg||3,seg||3),a=g.attributes.position,v=new G.Vector3(),n=new G.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);n.set(Math.max(-w/2+r,Math.min(w/2-r,v.x)),Math.max(-h/2+r,Math.min(h/2-r,v.y)),Math.max(-d/2+r,Math.min(d/2-r,v.z)));v.sub(n);if(v.lengthSq()>1e-9)v.setLength(r);v.add(n);a.setXYZ(i,v.x,v.y,v.z);}return g;}
/* 棕櫚葉：中間有折線、往下垂的多邊形葉片 */
function frond(len,w,droop){const rows=[[0,.12,0],[.3,.8,.12],[.62,1,-.04],[.86,.62,-.34],[1,0,-.6]],P=[],y=r=>r[2]*droop;for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],q=(r,s)=>[s*r[1]*w,y(r)-Math.abs(s)*r[1]*w*.42,r[0]*len];
  for(const s of [-1,1]){const p=[q(a,0),q(b,0),q(b,s),q(a,0),q(b,s),q(a,s)];p.forEach(k=>P.push(...k));}}
 const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(P,3));return g;}
const rockP=c=>[[at3(new G.DodecahedronGeometry(.55,0),0,.28,0,0,0,0,[1,.85,1]),'#7f8290'],[at3(new G.DodecahedronGeometry(.32,0),-.3,.18,.24,.3,.5),'#6c6f7e'],[at3(new G.OctahedronGeometry(.2,0),.28,.46,.22,.4,.2,-.3),c],[at3(new G.OctahedronGeometry(.17,0),-.22,.5,-.1,-.3,.7,.4),c],[at3(new G.OctahedronGeometry(.13,0),.05,.62,-.2,.2,-.4,.5),c]];
const PART={
 tree0:()=>[[at3(new G.CylinderGeometry(.13,.24,1.2,6),0,.6),'#7a4e2c'],[at3(new G.ConeGeometry(1,1.25,7),0,1.55),'#2c7040'],[at3(new G.ConeGeometry(.8,1.1,7),0,2.2,0,0,.4),'#378249'],[at3(new G.ConeGeometry(.52,.95,7),0,2.85,0,0,.9),'#479a55']],
 tree1:()=>[[at3(new G.CylinderGeometry(.14,.25,1.5,6),0,.75),'#80522f'],[at3(new G.CylinderGeometry(.06,.09,.7,5),.28,1.4,0,0,0,-.8),'#80522f'],[at3(new G.IcosahedronGeometry(.95,0),0,2.15,0,.2,.4,0,[1,.86,1]),'#3f8f45'],[at3(new G.IcosahedronGeometry(.66,0),.66,1.8,.2,.5,.1),'#58a84f'],[at3(new G.IcosahedronGeometry(.6,0),-.6,1.9,-.22,.1,.8),'#4b9c4a'],[at3(new G.IcosahedronGeometry(.55,0),.08,2.8,.05,.7,.2),'#6bb85a']],
 coconut:()=>{const o=[];let x=0,y=0;for(let i=0;i<5;i++){const a=.05+i*.05;o.push([at3(new G.CylinderGeometry(.13-i*.008,.17-i*.008,.56,6),x+Math.sin(a)*.26,y+.27,0,0,i,-a),i%2?'#a5754a':'#946440']);x+=Math.sin(a)*.52;y+=.51;}
  for(let i=0;i<7;i++){const f=frond(1.55+(i%2)*.2,.34,1.15);f.rotateX(-.1);f.rotateY(i*Math.PI*2/7+.2);f.translate(x,y+.02,0);o.push([f,i%2?'#3f9147':'#5bab4e']);}
  [[.15,-.1,.1],[-.13,-.12,.08],[.02,-.13,-.16]].forEach(p=>o.push([at3(new G.IcosahedronGeometry(.13,0),x+p[0],y+p[1],p[2]),'#5d3f25']));return o;},
 vine:()=>[[at3(new G.TorusGeometry(.34,.06,5,9),0,.1,0,1.45),'#2f7a3c'],[at3(new G.TorusGeometry(.24,.055,5,8),.1,.18,.05,1.2,.4),'#3f9148'],[at3(new G.IcosahedronGeometry(.17,0),.28,.2,.12,0,0,0,[1,.6,1]),'#5fb257'],[at3(new G.IcosahedronGeometry(.15,0),-.24,.18,-.16,0,0,0,[1,.6,1]),'#6fc062'],[at3(new G.IcosahedronGeometry(.13,0),-.05,.27,.26,0,0,0,[1,.6,1]),'#5fb257']],
 stone:()=>[[at3(new G.DodecahedronGeometry(.24,0),0,.1,0,.2,.4,0,[1.15,.7,.95]),'#777b8c'],[at3(new G.DodecahedronGeometry(.13,0),.26,.06,.12,.5,0,.3,[1,.7,1]),'#8b8f9e']],
 plank:()=>[[at3(new G.BoxGeometry(.2,.09,.95),0,.07,0,0,.35,.05),'#8a5634'],[at3(new G.BoxGeometry(.16,.07,.62),.16,.14,-.06,.08,-.5,0),'#a06a42'],[at3(new G.BoxGeometry(.05,.05,.2),-.1,.13,.16,0,1.2),'#6f4428']],
 shell:()=>[[at3(new G.SphereGeometry(.2,7,4,0,6.29,0,1.6),0,.02,0,0,0,0,[1,.62,.86]),'#f6d9cc'],[at3(new G.ConeGeometry(.08,.16,5),0,.05,-.18,-1.4),'#e2b19d'],[at3(new G.SphereGeometry(.11,6,3,0,6.29,0,1.6),.26,.01,.14,0,0,0,[1,.6,.9]),'#fff0e4']],
 sandpile:()=>[[at3(new G.ConeGeometry(.55,.36,8),0,.16),'#f4deac'],[at3(new G.ConeGeometry(.34,.24,7),.32,.1,.18),'#fbeabd']],
 clay:()=>[[at3(new G.IcosahedronGeometry(.36,0),0,.06,0,.3,0,0,[1.1,.5,1]),'#8a5632'],[at3(new G.IcosahedronGeometry(.22,0),.28,.05,.14,0,.6,0,[1,.55,1]),'#a06a40']],
 cabbage:()=>{const o=[];for(let i=0;i<6;i++){const f=frond(.42,.2,-.5);f.rotateY(i*1.047);f.translate(0,.04,0);o.push([f,i%2?'#5c8f55':'#719f5e']);}o.push([at3(new G.IcosahedronGeometry(.24,1),0,.22,0,0,0,0,[1,.9,1]),'#7d4a9c'],[at3(new G.IcosahedronGeometry(.15,0),.06,.34,.04),'#9561b2']);return o;},
 wildgrain:()=>{const o=[];[[0,0,.95],[.15,.09,.8],[-.13,.11,.86],[.07,-.15,.78],[-.1,-.1,.9]].forEach((p,i)=>{o.push([at3(new G.CylinderGeometry(.018,.026,p[2],4),p[0],p[2]/2,p[1],p[1]*.8,0,-p[0]*.8),'#b8a748'],[at3(new G.OctahedronGeometry(.085,0),p[0]*1.35,p[2]+.05,p[1]*1.35,0,i,0,[.8,1.9,.8]),i%2?'#e9c955':'#dcb843']);});return o;},
 guano:()=>[[at3(new G.DodecahedronGeometry(.4,0),0,.13,0,0,.3,0,[1.1,.55,1]),'#ddd8c8'],[at3(new G.DodecahedronGeometry(.24,0),.2,.26,.08,.4),'#f6f3ea']],
 quartz:()=>rockP('#f4fafc'),limestone:()=>rockP('#e4ddc9'),malachite:()=>rockP('#27b276'),cassiterite:()=>rockP('#5e3f2d'),hematite:()=>rockP('#c0402a'),magnetite:()=>rockP('#1d1f26'),vitriol:()=>rockP('#43d6ba'),coal:()=>rockP('#0c0c10'),smithsonite:()=>rockP('#a9d3f2'),
 natron:()=>[[at3(new G.DodecahedronGeometry(.3,0),0,.1,0,0,.3,0,[1.1,.5,1]),'#f1ece4'],[at3(new G.OctahedronGeometry(.16,0),.16,.2,.08,.3,.4),'#ffffff'],[at3(new G.OctahedronGeometry(.12,0),-.17,.16,-.08,-.2,.3),'#e6dfd6']]
};
/* --- 資源：每座島、每種東西一組 --- */
const M4=new G.Matrix4(),Qt=new G.Quaternion(),V3=new G.Vector3(),SC=new G.Vector3(),UP=new G.Vector3(0,1,0);
{const geoms={},by=new Map();nodes.forEach(n=>{const k=n.type==='tree'?'tree'+(n.id%3===0?0:1):n.type;n.part=k;const key=n.isl+':'+k;(by.get(key)||by.set(key,[]).get(key)).push(n);n.y3=hAt(n.x,n.y);});
 for(const [key,list] of by){const k=key.split(':')[1],g=geoms[k]=geoms[k]||merge(PART[k]());const m=new G.InstancedMesh(g,k==='coconut'||k==='cabbage'?dbl():insMat,list.length);list.forEach((n,i)=>{n.mesh=m;n.i=i;});
  const I=ISLANDS[+key.split(':')[0]];m.geometry=g.clone();m.geometry.boundingSphere=new G.Sphere(new G.Vector3(I.cx,2,I.cy),I.r*1.7);m.castShadow=!['stone','shell','vine','clay'].includes(k);m.receiveShadow=true;scene.add(m);}}
var _dbl;function dbl(){return _dbl||(_dbl=seeThru(new G.MeshLambertMaterial({vertexColors:true,flatShading:true,side:G.DoubleSide})));}
const growOf=(n,t)=>{if(!n.ready||n.ready<=t)return 1;const T=(NODES[n.type].regrow||60)*1000,k=1-(n.ready-t)/T;return k<.25?0:Math.min(.8,(k-.25)*1.07);};   /* 先消失一陣子，再從小慢慢長回來 */
function drawNode(n,t){const w=n.wob&&performance.now()<n.wob?Math.sin((n.wob-performance.now())/25)*.1:0,k=Math.max(.0001,growOf(n,t)),s=n.sc*k;V3.set(n.x,n.y3,n.y);Qt.setFromAxisAngle(UP,n.rot);SC.set(s*(1+w),s*(1-w),s*(1+w));M4.compose(V3,Qt,SC);n.mesh.setMatrixAt(n.i,M4);n.mesh.instanceMatrix.needsUpdate=true;}
nodes.forEach(n=>drawNode(n,0));

/* --- 點綴：草叢、小花、鵝卵石、船的殘骸 --- */
(()=>{const nset=new Set(nodes.map(n=>Math.floor(n.x)+','+Math.floor(n.y)));
 const tuft=merge([0,1,2,3].map(i=>[at3(new G.ConeGeometry(.05,.34,3),Math.cos(i*1.6)*.07,.15,Math.sin(i*1.6)*.07,Math.sin(i*1.6)*.4,0,-Math.cos(i*1.6)*.4),i%2?'#6fb450':'#57a045'])),
  flower=merge([[at3(new G.CylinderGeometry(.014,.018,.2,4),0,.1),'#57a045'],[at3(new G.OctahedronGeometry(.07,0),0,.23,0,0,0,0,[1,.6,1]),'#fff3c9']]),peb=merge([[at3(new G.DodecahedronGeometry(.09,0),0,.03,0,0,0,0,[1,.5,1]),'#cfbf9f']]);
 ISLANDS.forEach((I,ii)=>{const L={t:[],f:[],p:[]},[x0,y0,x1,y1]=I.box;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(owner[y*W+x]!==ii||nset.has(x+','+y))continue;const t=tiles[y*W+x],v=vhash(x*11+3,y*17+7);if(t===GRASS||t===FOREST){if(v<.3)L.t.push([x+v*3,y+vhash(y,x)]);else if(v>.93&&t===GRASS)L.f.push([x+.5,y+vhash(y,x)]);}else if(t===SAND&&v<.05)L.p.push([x+.5,y+vhash(y,x)]);}
  [[tuft,L.t],[flower,L.f],[peb,L.p]].forEach(([g,a])=>{if(!a.length)return;const g2=g.clone();g2.boundingSphere=new G.Sphere(new G.Vector3(I.cx,2,I.cy),I.r*1.7);const m=new G.InstancedMesh(g2,insMat,a.length);a.forEach((p,i)=>{V3.set(p[0],hAt(p[0],p[1]),p[1]);Qt.setFromAxisAngle(UP,vhash(i,ii)*6);SC.setScalar(.8+vhash(ii,i)*.6);M4.compose(V3,Qt,SC);m.setMatrixAt(i,M4);});m.receiveShadow=true;scene.add(m);});});
 const wreck=merge([[at3(new G.CylinderGeometry(.11,.15,3.4,7),0,.35,0,0,0,1.32),'#7c4f30'],[at3(new G.BoxGeometry(.6,.55,.6),1.1,.2,1,.25,.5,.1),'#a87445'],[at3(new G.BoxGeometry(.66,.07,.66),1.1,.46,1.05,.25,.5,.1),'#8a5a34'],[at3(new G.BoxGeometry(1.5,.05,1),-.5,.16,.55,.1,.2,.16),'#e8dfc8'],[at3(new G.BoxGeometry(.3,.09,1.9),-1.7,.12,-.4,.06,.9),'#8f5c38']]);
 ISLANDS.forEach((I,ii)=>{if(I.big)return;let best=null,bd=1e9;for(let dy=-7;dy<=3;dy++)for(let dx=-9;dx<=9;dx++){const x=I.start.x+dx,y=I.start.y+dy,d=Math.hypot(dx,dy);if(tileAt(x,y)!==SAND||d<4)continue;let nr=0;for(const n of nodes)if(n.isl===ii&&Math.hypot(n.x-x,n.y-y)<1.8)nr++;let edge=0;for(const q of [[2,0],[-2,0],[0,2],[0,-2]])if(tileAt(x+q[0],y+q[1])!==SAND)edge++;const s=d+nr*4+edge*1.5;if(s<bd){bd=s;best=[x,y];}}
  if(!best)return;const m=new G.Mesh(wreck,stdMat);m.position.set(best[0],hAt(best[0],best[1]),best[1]);m.rotation.y=vhash(ii,9)*6;m.castShadow=m.receiveShadow=true;scene.add(m);});})();
/* 雲 */
const clouds=new G.Group();{const g=merge([[at3(new G.IcosahedronGeometry(1,0),0,0,0,0,0,0,[1.5,.6,1]),'#ffffff'],[at3(new G.IcosahedronGeometry(1,0),1.3,-.08,.2,0,1,0,[1,.45,.8]),'#f4fbff'],[at3(new G.IcosahedronGeometry(1,0),-1.2,-.1,-.1,0,2,0,[1.05,.42,.8]),'#ffffff']]),m=new G.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.86,fog:false});
 for(let i=0;i<16;i++){const c=new G.Mesh(g,m),a=i*2.4,r=150+vhash(i,3)*230;c.position.set(Math.cos(a)*r,46+vhash(i,5)*46,Math.sin(a)*r);c.scale.setScalar(9+vhash(i,7)*12);c.rotation.y=a;clouds.add(c);}scene.add(clouds);}

/* --- 人物 --- */
const SKIN=['#ffdcbd','#f0c096','#c88e60','#8c5c3c'],HAIR=['#2b2526','#5b3826','#a04a2a','#dcae57'];
const parseLook=s=>{const m=/^s(\d)g(\d)h(\d)c(\d)$/.exec(s||'');return m?{s:Math.min(3,+m[1]),g:Math.min(1,+m[2]),h:Math.min(2,+m[3]),c:Math.min(3,+m[4])}:{s:1,g:0,h:0,c:1};};
const lookStr=l=>'s'+l.s+'g'+l.g+'h'+l.h+'c'+l.c;
function avatar(look,axe){const l=typeof look==='string'?parseLook(look):look,sk=SKIN[l.s],hr=HAIR[l.c],shirt='#6fb3d6',pant='#b46a36',shoe='#6b3d25',dark='#3a2a26',g=new G.Group();
 const add=(parts,x,y,z)=>{const m=new G.Mesh(merge(parts),stdMat);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const body=[[at3(rbox(.5,.46,.32,.09),0,.66),shirt],[at3(rbox(.2,.12,.2,.04,2),0,.9),sk]];
 body.push(l.g?[at3(new G.CylinderGeometry(.25,.36,.3,8),0,.42,0,0,.39,0,[1,1,.78]),pant]:[at3(rbox(.48,.22,.32,.06),0,.42),pant]);g.body=add(body);
 const H=[[at3(rbox(.7,.62,.62,.15,4),0,.3),sk],[at3(rbox(.12,.16,.12,.04,2),-.36,.26),sk],[at3(rbox(.12,.16,.12,.04,2),.36,.26),sk],[at3(new G.BoxGeometry(.075,.14,.03),-.15,.29,.305),dark],[at3(new G.BoxGeometry(.075,.14,.03),.15,.29,.305),dark],[at3(new G.BoxGeometry(.12,.025,.03),0,.13,.307),'#a8573f'],
  [at3(rbox(.78,.34,.7,.14,4),0,.5,-.02),hr],[at3(rbox(.74,.4,.2,.08),0,.34,-.27),hr],[at3(rbox(.3,.16,.1,.04,2),-.2,.47,.3,0,0,.14),hr],[at3(rbox(.36,.15,.1,.04,2),.15,.48,.3,0,0,-.1),hr]];
 if(l.h===0)H.push([at3(rbox(.1,.2,.3,.04,2),-.36,.42,-.02),hr],[at3(rbox(.1,.2,.3,.04,2),.36,.42,-.02),hr]);
 else{const L=l.h===1?.5:.62;H.push([at3(rbox(.13,L,.44,.05,2),-.37,.52-L/2,-.06),hr],[at3(rbox(.13,L,.44,.05,2),.37,.52-L/2,-.06),hr],[at3(rbox(.76,l.h===1?.56:.95,.2,.08),0,l.h===1?.2:0,-.28),hr]);}
 if(l.g)H.push([at3(new G.BoxGeometry(.07,.022,.03),-.205,.335,.306,0,0,-.45),dark],[at3(new G.BoxGeometry(.07,.022,.03),.205,.335,.306,0,0,.45),dark]);   /* 睫毛 */
 g.head=add(H,0,.93,0);
 const leg=x=>add([[at3(new G.BoxGeometry(.17,.2,.2),0,-.09),l.g?sk:pant],[at3(new G.BoxGeometry(.15,.12,.17),0,-.2),sk],[at3(rbox(.19,.12,.27,.04,2),0,-.3,.03),shoe]],x,.36,0);g.legL=leg(-.12);g.legR=leg(.12);
 const arm=x=>add([[at3(rbox(.16,.18,.18,.05,2),0,-.05),shirt],[at3(new G.BoxGeometry(.11,.24,.12),0,-.2),sk],[at3(rbox(.14,.13,.14,.04,2),0,-.34),sk]],x,.83,0);g.armL=arm(-.32);g.armR=arm(.32);
 if(axe){const m=new G.Mesh(axeGeo(),stdMat);m.position.set(0,-.34,.06);m.rotation.x=1.25;m.castShadow=true;g.armR.add(m);}
 g.t=0;g.sw=0;return g;}
let _axe;const axeGeo=()=>_axe||(_axe=merge([[at3(new G.CylinderGeometry(.03,.038,.62,6),0,.18),'#8a5634'],[at3(new G.OctahedronGeometry(.15,0),0,.42,.08,0,0,0,[.35,.8,1.15]),'#8b8f9e'],[at3(new G.TorusGeometry(.05,.022,4,7),0,.4,0,1.57),'#6fae58']]));
/* --- 營火、木筏、煙 --- */
const puffGeo=new G.IcosahedronGeometry(1,0);
let glowTex;function fireModel(){const g=new G.Group();g.logs=new G.Mesh(merge([0,1,2,3,4].map(i=>[at3(new G.CylinderGeometry(.065,.075,.95,6),0,0,.12,1.05,0,0),i%2?'#7a4a2b':'#8f5a35']).map((p,i)=>{p[0].rotateY(i*1.2566);p[0].translate(0,.2,0);return p;})),stdMat);g.logs.castShadow=true;g.add(g.logs);
 const st=new G.Mesh(merge([0,1,2,3,4,5,6].map(i=>[at3(new G.DodecahedronGeometry(.13,0),Math.cos(i*.9)*.6,.05,Math.sin(i*.9)*.6,i,i,0,[1,.75,1]),i%2?'#7f8290':'#8f92a0'])),stdMat);st.castShadow=st.receiveShadow=true;g.add(st);
 g.flame=new G.Group();[['#f0651f',.3,1.0,.9],['#f9a52b',.21,.74,.95],['#ffe37a',.12,.46,1]].forEach(([c,r,h,o])=>{const m=new G.Mesh(at3(new G.ConeGeometry(r,h,6),0,h/2+.1),new G.MeshBasicMaterial({color:c,transparent:true,opacity:o,fog:false}));g.flame.add(m);});g.add(g.flame);
 if(!glowTex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,190,90,1)');q.addColorStop(.35,'rgba(255,140,50,.45)');q.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=q;x.fillRect(0,0,64,64);glowTex=new G.CanvasTexture(c);}
 g.glow=new G.Sprite(new G.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:G.AdditiveBlending,fog:false}));g.glow.position.y=.7;g.add(g.glow);return g;}
function raftModel(){const g=new G.Group(),P=[];for(let i=0;i<7;i++)P.push([at3(new G.CylinderGeometry(.125,.135,2.5+(i%3)*.14,7),-.75+i*.25,.02,(i%2-.5)*.12,Math.PI/2),['#b0814c','#94683a','#c1925a'][i%3]]);
 [-.8,.05,.85].forEach(z=>P.push([at3(new G.BoxGeometry(1.75,.07,.13),0,.15,z),'#7d9a4e']));P.push([at3(new G.CylinderGeometry(.045,.055,1.7,6),0,.95,-1),'#7a4e2c'],[at3(new G.BoxGeometry(.95,.72,.03),0,1.4,-.97,.06),'#e8dfc8'],[at3(new G.CylinderGeometry(.13,.1,.26,8),.55,.29,.95),'#c9703c'],[at3(new G.CylinderGeometry(.08,.1,.07,8),.55,.45,.95),'#8f4a26'],[at3(new G.BoxGeometry(.34,.2,.26),-.52,.27,.95),'#a87445']);
 const m=new G.Mesh(merge(P),dbl());m.castShadow=m.receiveShadow=true;g.add(m);g.oar=new G.Mesh(merge([[at3(new G.CylinderGeometry(.03,.03,1.5,5),0,0,0,Math.PI/2),'#8a5634'],[at3(new G.BoxGeometry(.2,.04,.42),0,0,.85),'#a06a42']]),stdMat);g.oar.position.set(.95,.42,-.1);g.oar.rotation.x=.5;g.add(g.oar);g.scale.setScalar(1.12);return g;}
/* m：0 站著、1 走路、2 正在撿東西 */
function animate(g,m,dt){const k=m===1?1:0;g.w=(g.w||0)+(k-(g.w||0))*Math.min(1,dt*12);g.t+=dt*(m===1?11:2);const s=Math.sin(g.t)*.75*g.w,b=Math.sin(g.t*.9)*.02*(1-g.w);g.sw=m===2?Math.min(1,(g.sw||0)+dt*7):Math.max(0,(g.sw||0)-dt*6);
 g.legL.rotation.x=s;g.legR.rotation.x=-s;g.armL.rotation.x=-s*.8;g.armR.rotation.x=s*.8-g.sw*1.5;g.armL.rotation.z=-.1-b;g.armR.rotation.z=.1+b;g.body.rotation.x=g.sw*.35;g.head.position.y=.93+Math.abs(Math.sin(g.t))*.035*g.w+b*.6-g.sw*.07;g.head.position.z=g.sw*.26;g.head.rotation.x=g.sw*.3;}
function nameTag(text){const c=document.createElement('canvas'),x=c.getContext('2d'),f='600 34px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';x.font=f;const w=Math.ceil(x.measureText(text).width)+36;c.width=w;c.height=56;x.font=f;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(32,26,18,.62)';x.beginPath();const r=26;x.moveTo(r,2);x.arcTo(w-2,2,w-2,54,r);x.arcTo(w-2,54,2,54,r);x.arcTo(2,54,2,2,r);x.arcTo(2,2,w-2,2,r);x.fill();x.fillStyle='#fffaf0';x.fillText(text,w/2,29);
 const t=new G.CanvasTexture(c);t.minFilter=G.LinearFilter;const s=new G.Sprite(new G.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false,sizeAttenuation:true}));s.scale.set(w/56*.36,.36,1);s.position.y=1.98;s.renderOrder=20;return s;}
/* 撿東西時飛出的碎屑 */
const chips=[];for(let i=0;i<14;i++){const m=new G.Mesh(new G.TetrahedronGeometry(.09,0),new G.MeshLambertMaterial({color:'#fff',flatShading:true}));m.visible=false;m.v=new G.Vector3();m.life=0;scene.add(m);chips.push(m);}
function burst(x,y,z,col){let k=0;for(const m of chips){if(m.life>0)continue;m.position.set(x,y+.3,z);m.material.color.set(col);m.v.set((Math.random()-.5)*2.6,2.2+Math.random()*1.8,(Math.random()-.5)*2.6);m.life=.6;m.visible=true;if(++k>=6)break;}}
const marker=new G.Mesh(new G.RingGeometry(.26,.38,20),new G.MeshBasicMaterial({color:'#fffbe6',transparent:true,opacity:.9,side:G.DoubleSide,depthTest:false}));marker.rotation.x=-Math.PI/2;marker.visible=false;marker.renderOrder=5;scene.add(marker);

function sceneTick(t,dt,fx,fz){seaMat.uniforms.t.value=t/1000;const sx=Math.round(fx/2)*2,sz=Math.round(fz/2)*2;seaG.position.set(sx,0,sz);seaMat.uniforms.c.value.set(sx,sz);sky.position.copy(camera.position);clouds.position.set(camera.position.x+Math.sin(t/60000)*30,0,camera.position.z+Math.cos(t/70000)*30);
 const q=52/2048*4,lx=Math.round(fx/q)*q,lz=Math.round(fz/q)*q;sun.target.position.set(lx,0,lz);sun.position.set(lx+ENV.sunDir.x*60,ENV.sunDir.y*60,lz+ENV.sunDir.z*60);
 for(const m of chips)if(m.life>0){m.life-=dt;m.v.y-=9*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=dt*6;if(m.life<=0)m.visible=false;}}
applyQuality();

/* --- 陶窯、實驗桌、鼓風爐 --- */
const flameBit=(r,h)=>{const g=new G.Group();[['#f0651f',r,h],['#ffd35f',r*.55,h*.6]].forEach(([k,a,b])=>{const m=new G.Mesh(at3(new G.ConeGeometry(a,b,6),0,b/2),new G.MeshBasicMaterial({color:k,transparent:true,opacity:.92,fog:false}));g.add(m);});g.visible=false;return g;};
const still3=(parts,f)=>{const g=new G.Group(),m=new G.Mesh(merge(parts),stdMat);m.castShadow=m.receiveShadow=true;g.add(m);if(f){g.fire=f;g.add(f);}return g;};
function kilnModel(){const f=flameBit(.2,.5);f.position.set(0,.14,.8);return still3([[at3(new G.CylinderGeometry(.62,.95,1.15,9),0,.55),'#b9764a'],[at3(new G.IcosahedronGeometry(.64,1),0,1.1,0,0,0,0,[1,.72,1]),'#c4835a'],[at3(new G.CylinderGeometry(.17,.21,.34,7),0,1.62),'#94583a'],[at3(rbox(.5,.46,.2,.06,2),0,.28,.82),'#7f4a31'],[at3(new G.BoxGeometry(.32,.32,.08),0,.24,.93),'#2b1d17'],[at3(rbox(.4,.36,.16,.05,2),.66,.72,.42,0,1),'#94583a']],f);}
function tableModel(){return still3([[at3(new G.BoxGeometry(1.5,.1,.85),0,.72),'#a6713f'],...[[-.64,-.32],[.64,-.32],[-.64,.32],[.64,.32]].map(q=>[at3(new G.CylinderGeometry(.05,.06,.7,6),q[0],.35,q[1]),'#7c4f30']),[at3(new G.CylinderGeometry(.18,.12,.16,9),-.42,.85,.06),'#c9703c'],[at3(new G.CylinderGeometry(.1,.13,.26,8),.02,.9,-.16),'#b45f34'],[at3(new G.CylinderGeometry(.06,.08,.07,8),.02,1.06,-.16),'#8f4a26'],[at3(rbox(.34,.12,.28,.03,2),.44,.83,.06),'#8b8f9e'],[at3(new G.CylinderGeometry(.035,.05,.22,6),.44,.98,.06,.3,0,.5),'#a9adba']]);}
function furnaceModel(){const f=flameBit(.24,.6);f.position.set(0,1.98,0);return still3([[at3(new G.CylinderGeometry(.46,.86,1.95,9),0,.97),'#8d8579'],[at3(new G.CylinderGeometry(.56,.5,.2,9),0,1.95),'#6f675d'],[at3(new G.TorusGeometry(.74,.05,5,12),0,.55,0,1.57),'#7a4e2c'],[at3(new G.TorusGeometry(.6,.045,5,12),0,1.3,0,1.57),'#7a4e2c'],[at3(new G.BoxGeometry(.36,.34,.2),0,.2,.74),'#2b1d17'],[at3(new G.BoxGeometry(.52,.3,.6),1.02,.28,0,0,0,.12),'#8a5634'],[at3(new G.CylinderGeometry(.05,.05,.4,6),.74,.26,0,0,0,1.57),'#4a3a30']],f);}

/* --- 帆船、房子、圖書館遺址 --- */
function sailModel(){const g=new G.Group(),P=[[at3(rbox(1.5,.62,3.5,.24,3),0,.05,0),'#7a4a2b'],[at3(new G.ConeGeometry(.74,1.25,4),0,.06,2.15,Math.PI/2,0,0,[1,.44,1]).rotateZ(0),'#7a4a2b'],[at3(new G.BoxGeometry(1.54,.12,3.4),0,.3,0),'#a8432f'],[at3(new G.BoxGeometry(1.24,.06,3.1),0,.37,0),'#c9a06a'],[at3(new G.CylinderGeometry(.06,.08,3.5,7),0,1.95,.35),'#5a3d26'],[at3(new G.BoxGeometry(2.1,.08,.08),0,3.3,.35),'#5a3d26'],[at3(new G.BoxGeometry(2,1.9,.05),0,2.3,.42,.1),'#f3ead4'],[at3(new G.BoxGeometry(2.02,.3,.06),0,2.35,.43,.1),'#a8432f'],[at3(new G.BoxGeometry(.5,.35,.4),.35,.55,-1.25),'#8a5a34']];
 const m=new G.Mesh(merge(P),dbl());m.castShadow=m.receiveShadow=true;g.add(m);g.oar=new G.Object3D();return g;}
function hutModel(){return still3([[at3(new G.ConeGeometry(1.35,1.75,6),0,.95),'#c2a25c'],[at3(new G.ConeGeometry(1.42,.35,6),0,.42),'#a88645'],[at3(new G.ConeGeometry(.4,.95,3),0,.42,.88,-.22,0,0),'#3a2a1c'],...[0,1,2].map(i=>[at3(new G.CylinderGeometry(.035,.045,.8,5),Math.cos(i*2.1)*.12,1.9,Math.sin(i*2.1)*.12,Math.sin(i*2.1)*.5,0,-Math.cos(i*2.1)*.5),'#7a5230'])]);}
function cabinModel(){const P=[[at3(new G.BoxGeometry(2.3,.2,2),0,.1),'#7d7a72'],[at3(new G.BoxGeometry(2.05,1.25,1.75),0,.8),'#a87540'],[at3(new G.BoxGeometry(.46,.82,.08),-.35,.62,.89),'#4a321c'],[at3(new G.BoxGeometry(.44,.4,.06),.5,.85,.89),'#ffe9b0'],[at3(new G.BoxGeometry(.5,.07,.1),.5,.63,.9),'#6b4423'],[at3(new G.BoxGeometry(.3,.7,.3),.62,2,-.3),'#77736b']];for(let i=0;i<4;i++)P.push([at3(new G.BoxGeometry(2.12,.05,1.82),0,.35+i*.3),'#7b5129']);
 for(const q of [-1,1])P.push([at3(new G.BoxGeometry(2.5,.12,1.32),0,1.72,q*.52,q*.62),'#6b4423']);P.push([at3(new G.CylinderGeometry(.85,.85,2.04,3,1).rotateY(Math.PI/2).rotateZ(Math.PI/2),0,1.62,0,0,0,0,[1,.55,1]),'#96683a']);return still3(P);}
function ruinModel(){const g=new G.Group(),st='#a9a295',dk='#8b8478';g.a=new G.Mesh(merge([[at3(new G.IcosahedronGeometry(3.1,1),0,.1,-.2,0,0,0,[1.25,.62,1]),'#4a4340'],[at3(new G.IcosahedronGeometry(1.6,1),2.3,0,1.2,0,.5,0,[1,.6,1]),'#544c48'],[at3(rbox(.6,2.6,.6,.1,2),-2.3,1.2,1.3,.1,.2,.12),st],[at3(rbox(1.6,.5,.6,.1,2),1.6,1.6,.9,.2,.4,.3),dk]]),stdMat);
 g.b=new G.Mesh(merge([[at3(new G.BoxGeometry(6.4,.35,4.8),0,.17),dk],...[-2.6,-.9,.9,2.6].map(x=>[at3(new G.CylinderGeometry(.24,.3,2.5,8),x,1.6,2),st]),[at3(new G.BoxGeometry(6,2.3,.35),0,1.5,-1.9),st],[at3(new G.BoxGeometry(.35,1.6,3.8),-2.85,1.15,0),st],[at3(new G.BoxGeometry(.35,1.2,3.8),2.85,.95,0),st],[at3(new G.BoxGeometry(1.4,1.5,.3),-1.3,1.1,-1.55),'#6b4423'],[at3(new G.BoxGeometry(1.4,1.5,.3),1.3,1.1,-1.55),'#6b4423']]),stdMat);
 g.c=new G.Mesh(merge([[at3(new G.BoxGeometry(6.7,.4,5.1),0,3.05),st],[at3(new G.CylinderGeometry(2.6,3.75,1.1,4,1).rotateY(Math.PI/4),0,3.8,0,0,0,0,[1.15,1,.85]),'#a8573f'],[at3(new G.BoxGeometry(.4,2.5,4.2),-2.85,1.6,0),'#cfc7b6'],[at3(new G.BoxGeometry(.4,2.5,4.2),2.85,1.6,0),'#cfc7b6'],[at3(new G.BoxGeometry(.1,1,2.2),-3.08,1.8,0),'#bfe6f2'],[at3(new G.BoxGeometry(.1,1,2.2),3.08,1.8,0),'#bfe6f2'],...[-1.7,-1.3,-.9,.9,1.3,1.7].map((x,i)=>[at3(new G.BoxGeometry(.24,.42,.2),x,1.3+(i%2)*.45,-1.35),['#b8452f','#2f6ea8','#e0b93a'][i%3]])]),stdMat);
 for(const m of [g.a,g.b,g.c]){m.castShadow=m.receiveShadow=true;g.add(m);}return g;}

function shipModel(){const g=new G.Group(),W0='#5b3a24',W1='#8a5a34',P=[[at3(rbox(2.1,.95,5.2,.32,3),0,.1,0),W0],[at3(new G.ConeGeometry(1.03,1.9,4),0,.14,3.2,Math.PI/2,0,0,[1,.5,1]),W0],[at3(new G.BoxGeometry(2.16,.14,5.1),0,.5,0),'#e0b93a'],[at3(new G.BoxGeometry(1.8,.07,4.8),0,.6,0),'#c9a06a'],[at3(new G.BoxGeometry(2,.75,1.2),0,.85,-2.15),W1],[at3(new G.BoxGeometry(2.1,.1,1.35),0,1.26,-2.15),'#c9a06a'],[at3(new G.CylinderGeometry(.05,.07,1.7,6),0,.75,3.9,1.15),W0]];
 for(const [z,h] of [[1.3,4.2],[-.9,4.9]])P.push([at3(new G.CylinderGeometry(.07,.1,h,7),0,h/2+.4,z),W0],[at3(new G.BoxGeometry(2.7,.09,.09),0,h,z),W0],[at3(new G.BoxGeometry(2.5,h*.5,.06),0,h*.72,z+.1,.12),'#f3ead4'],[at3(new G.BoxGeometry(2.52,.26,.07),0,h*.62,z+.11,.12),'#2f6ea8']);
 const m=new G.Mesh(merge(P),dbl());m.castShadow=m.receiveShadow=true;g.add(m);g.oar=new G.Object3D();return g;}
function blastModel(){const f=flameBit(.3,.8);f.position.set(0,3.2,0);return still3([[at3(new G.CylinderGeometry(.5,.95,3.1,10),0,1.55),'#7a4f3a'],[at3(new G.CylinderGeometry(1.05,1.1,.25,10),0,.12),'#6e6b64'],[at3(new G.CylinderGeometry(.6,.55,.22,10),0,3.1),'#5d564e'],...[.8,1.6,2.4].map(y=>[at3(new G.TorusGeometry(.9-.145*y,.055,5,14),0,y,0,1.57),'#4a4f55']),[at3(new G.BoxGeometry(.42,.36,.2),0,.42,.86),'#ff9a2e'],[at3(new G.BoxGeometry(.6,.36,.7),1.25,.32,0,0,0,.12),'#8a5634'],[at3(new G.CylinderGeometry(.06,.06,.5,6),.9,.3,0,0,0,1.57),'#4a3a30']],f);}
function brickModel(){const P=[[at3(new G.BoxGeometry(2.5,.22,2.2),0,.11),'#7d7a72'],[at3(new G.BoxGeometry(2.25,1.6,1.95),0,1),'#b5613f'],[at3(new G.BoxGeometry(2.33,.1,2.03),0,1.8),'#e6dcc8'],[at3(new G.BoxGeometry(.5,.95,.08),-.45,.7,.99),'#3f5f4a'],[at3(new G.BoxGeometry(.55,.55,.06),.5,1.05,.99),'#cfeef7'],[at3(new G.BoxGeometry(.65,.08,.12),.5,.74,1),'#e6dcc8'],[at3(new G.BoxGeometry(.36,1,.36),.7,2.4,-.4),'#8a4a3a']];for(let i=0;i<5;i++)P.push([at3(new G.BoxGeometry(2.28,.025,1.98),0,.4+i*.28),'#d99a78']);
 P.push([at3(new G.CylinderGeometry(.2,1.75,.95,4,1).rotateY(Math.PI/4),0,2.3,0,0,0,0,[1.08,1,.95]),'#7d2f22']);return still3(P);}
function towerModel(){const g=new G.Group();const m=new G.Mesh(merge([[at3(new G.CylinderGeometry(1.5,1.7,.5,8),0,.25),'#8b8478'],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(q=>[at3(new G.CylinderGeometry(.08,.11,6.2,6),q[0]*.62,3.3,q[1]*.62,-q[1]*.09,0,q[0]*.09),'#5a5f66']),...[1.6,3,4.4].map((y,i)=>[at3(new G.BoxGeometry(1.75-i*.3,.09,1.75-i*.3),0,y),'#6f757d']),[at3(new G.CylinderGeometry(.75,.75,.14,10),0,6.3),'#5a5f66'],[at3(new G.ConeGeometry(.75,.6,10),0,7.7),'#a8432f']]),stdMat);m.castShadow=m.receiveShadow=true;g.add(m);
 g.bulb=new G.Mesh(new G.SphereGeometry(.42,12,10),new G.MeshBasicMaterial({color:'#6b7278'}));g.bulb.position.y=6.9;g.add(g.bulb);g.beam=new G.Group();for(const q of [0,Math.PI]){const b=new G.Mesh(new G.ConeGeometry(3.4,46,14,1,true).translate(0,-23,0).rotateX(-Math.PI/2),new G.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.13,depthWrite:false,side:G.DoubleSide,fog:false}));b.rotation.y=q;g.beam.add(b);}g.beam.position.y=6.9;g.beam.visible=false;g.add(g.beam);
 g.halo=new G.Sprite(new G.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return new G.CanvasTexture(c);})(),color:'#ffe9a8',transparent:true,depthWrite:false,fog:false,opacity:0,blending:G.AdditiveBlending}));g.halo.scale.setScalar(7);g.halo.position.y=6.9;g.add(g.halo);return g;}
