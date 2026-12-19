const stopsByHash={'#gh':7,'#gh-extension':6,'#gate-walk':20,'#hanuman-temple':24,'#guest-house-temple':35};
(async()=>{
const loader=window.campusLoader;
if(!window.THREE||!THREE.Sky||!THREE.FXAAShader)throw new Error('Could not load the 3D library.');
const hero=document.getElementById('hero');
if(document.getElementById('campusApp').hidden)return;
await loader?.step(16);
const T=THREE, PI=Math.PI, D2R=PI/180;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};

/* ---------- renderer, scene, camera ---------- */
const canvas=document.getElementById('view');
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();
scene.fog=new T.Fog(0xd6a47f,160,1500);
const camera=new T.PerspectiveCamera(45,1,0.3,6500);
camera.position.set(6,46,80);
const controls=new T.OrbitControls(camera,canvas);
controls.target.set(0,2,-6);controls.enableDamping=true;controls.dampingFactor=.08;
controls.maxPolarAngle=PI/2-0.03;controls.minDistance=3;controls.maxDistance=16000;controls.screenSpacePanning=false;controls.autoRotateSpeed=0.6;

await loader?.step(20);
/* ---------- textures ---------- */

// Draw in the original coordinate system so reducing atlas memory never
// shifts a road, changes UVs or alters the procedural random sequence.
const smallGPU=Math.min(innerWidth,innerHeight)<640||window.navigator?.deviceMemory<=4||window.navigator?.hardwareConcurrency<=4;
function tex(w,h,draw,rx=1,ry=1,color=true){
 const c=document.createElement('canvas');
 const cap=Math.min(renderer.capabilities.maxTextureSize||4096,w===4096?2048:smallGPU?1024:2048);
 const scale=Math.min(1,cap/Math.max(w,h));
 c.width=Math.round(w*scale);c.height=Math.round(h*scale);
 const g=c.getContext('2d',{willReadFrequently:true});
 if(scale!==1)g.scale(c.width/w,c.height/h);
 draw(g,w,h);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=Math.min(smallGPU?2:4,renderer.capabilities.getMaxAnisotropy());if(color)t.encoding=T.sRGBEncoding;return t}

function grain(g,w,h,n,a,sz=1.6){const shades=Array.from({length:32},(_,i)=>(i<16?"rgba(255,235,210,":"rgba(40,15,8,")+(a*((i%16)+.5)/16)+")");for(let i=0;i<n;i++){const l=rnd()<.5;g.fillStyle=shades[(l?0:16)+Math.floor(rnd()*16)];g.fillRect(rnd()*w,rnd()*h,sz,sz)}}

const stamps=new Map();
function shade(g,x,y,r,c,a){
 const key=c+'-'+a;
 let stamp=stamps.get(key);
 if(!stamp){
  stamp=document.createElement('canvas');stamp.width=stamp.height=96;
  const brush=stamp.getContext('2d',{willReadFrequently:true});
  const gr=brush.createRadialGradient(48,48,0,48,48,48);
  gr.addColorStop(0,'rgba('+c+','+a+')');gr.addColorStop(1,'rgba('+c+',0)');
  brush.fillStyle=gr;brush.fillRect(0,0,96,96);stamps.set(key,stamp)
 }
 g.drawImage(stamp,x-r,y-r,2*r,2*r)
}
function blot(g,w,h,n,r0,r1,cols,a){
 for(let i=0;i<n;i++)shade(g,rnd()*w,rnd()*h,r0+rnd()*(r1-r0),cols[Math.floor(rnd()*cols.length)],a)
}
// dressed red sandstone ashlar: 4 courses x 2 blocks, mottled, with sedimentary banding, chamfered edges and thin joints

function ashlar(bump){return (g,w,h)=>{const rows=4,cols=2,bh=h/rows,bw=w/cols;
  for(let r=0;r<rows;r++)for(let c=-1;c<cols;c++){const x=c*bw+(r%2?bw/2:0),y=r*bh,v=rnd()*24-12;
    if(bump){g.fillStyle=`rgb(${150+v},${150+v},${150+v})`;g.fillRect(x,y,bw,bh);continue}
    g.fillStyle=`rgb(${144+v},${80+v*.6},${68+v*.5})`;g.fillRect(x,y,bw,bh);
    g.save();g.beginPath();g.rect(x,y,bw,bh);g.clip();
    for(let i=0;i<10;i++){const cx=x+rnd()*bw,cy=y+rnd()*bh,rr=50+rnd()*150,lt=rnd()<.5,gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr.addColorStop(0,lt?'rgba(200,140,120,.07)':'rgba(92,44,36,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx-rr,cy-rr,2*rr,2*rr)}
    const nb=Math.floor(rnd()*3);for(let i=0;i<nb;i++){const by=y+rnd()*bh,amp=2+rnd()*5,ph=rnd()*6;g.strokeStyle=rnd()<.6?`rgba(210,160,140,${.04+rnd()*.05})`:`rgba(108,52,42,${.04+rnd()*.05})`;g.lineWidth=4+rnd()*10;g.beginPath();for(let xx=x;xx<=x+bw;xx+=8){const yy=by+Math.sin(xx*.02+ph)*amp;xx===x?g.moveTo(xx,yy):g.lineTo(xx,yy)}g.stroke()}
    g.fillStyle='rgba(236,192,172,.12)';g.fillRect(x,y+2,bw,3);g.fillStyle='rgba(60,25,18,.16)';g.fillRect(x,y+bh-5,bw,4);
    g.restore()}
  grain(g,w,h,bump?26000:90000,bump?.5:.12,bump?2:1.2);
  g.strokeStyle=bump?'#000':'rgba(72,38,30,.45)';g.lineWidth=bump?4:2;
  for(let r=0;r<=rows;r++){g.beginPath();g.moveTo(0,r*bh);g.lineTo(w,r*bh);g.stroke();for(let c=0;c<=cols;c++){const x=c*bw+(r%2?bw/2:0);g.beginPath();g.moveTo(x,r*bh);g.lineTo(x,(r+1)*bh);g.stroke()}}}}
const stoneTex=tex(1024,1024,ashlar(false),.5,.5), stoneBump=tex(1024,1024,ashlar(true),.5,.5,false);
const pillarTex=tex(1024,1024,ashlar(false),1,3), pillarBump=tex(1024,1024,ashlar(true),1,3,false);
const paveTex=tex(512,512,(g,w,h)=>{const n=4;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=rnd()*18-9;g.fillStyle=`rgb(${188+v},${126+v*.7},${106+v*.6})`;g.fillRect(i*w/n,j*h/n,w/n,h/n)}blot(g,w,h,30,20,80,['120,70,50','220,170,140'],.12);grain(g,w,h,12000,.12);g.strokeStyle='rgba(110,58,44,.45)';g.lineWidth=2;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*w/n,0);g.lineTo(i*w/n,h);g.stroke();g.beginPath();g.moveTo(0,i*h/n);g.lineTo(w,i*h/n);g.stroke()}},16,16);
const grassTex=tex(512,512,(g,w,h)=>{g.fillStyle='#5f7438';g.fillRect(0,0,w,h);blot(g,w,h,60,20,80,['150,140,70','70,100,40','110,120,60'],.16);
  for(let i=0;i<30000;i++){const v=rnd();g.strokeStyle=`rgba(${55+v*95},${85+v*85},${25+v*35},.55)`;g.lineWidth=1;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*3,y-3-rnd()*4);g.stroke()}},.4,.4);
// Resume the original texture sequence so removing the old backdrop
// leaves the procedural campus foliage and paving in their existing positions.
seed=1032504952;
await loader?.step(27);
const detailTex=tex(512,512,(g,w,h)=>{g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,w,h);for(let i=0;i<32000;i++){const v=80+rnd()*100|0;g.strokeStyle=`rgba(${v},${v},${v*.92|0},.5)`;g.lineWidth=1;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y-2-rnd()*5);g.stroke()}},1,1,false);
const asphaltTex=tex(512,512,(g,w,h)=>{g.fillStyle='#4b4845';g.fillRect(0,0,w,h);blot(g,w,h,40,20,90,['30,28,26','110,104,96'],.18);grain(g,w,h,40000,.22,2);g.strokeStyle='rgba(28,26,24,.35)';g.lineWidth=1.5;for(let i=0;i<10;i++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(rnd()-.5)*60;y+=(rnd()-.5)*60;g.lineTo(x,y)}g.stroke()}},40,40);
const flagTex=tex(1024,1024,(g,w,h)=>{g.fillStyle='#34424f';g.fillRect(0,0,w,h);const rh=64;for(let y=0;y<h;y+=rh){let x=-rnd()*80;while(x<w){const tw=56+Math.floor(rnd()*4)*28,v=rnd(),hue=205+rnd()*14,sat=10+rnd()*12,lig=31+v*14+(rnd()<.08?10:0);g.fillStyle=`hsl(${hue},${sat}%,${lig}%)`;g.fillRect(x+1.5,y+1.5,tw-3,rh-3);for(let i=0;i<50;i++){g.fillStyle=`rgba(${rnd()<.5?20:200},${rnd()<.5?30:210},${rnd()<.5?40:220},.08)`;g.fillRect(x+rnd()*tw,y+rnd()*rh,tw*.3*rnd(),2)}x+=tw}}},6,6);
const flagBump=tex(1024,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const rh=64;for(let y=0;y<h;y+=rh){let x=-rnd()*80;while(x<w){const tw=56+Math.floor(rnd()*4)*28;g.fillStyle=`rgb(${150+rnd()*40|0},150,150)`;g.fillRect(x+2,y+2,tw-4,rh-4);x+=tw}}grain(g,w,h,30000,.4,2)},6,6,false);
// leaf cluster for the tree crowns (alpha-tested cards); pale so instance colours set the hue
const leafTex=tex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<230;i++){const a0=rnd()*2*PI,rr=Math.sqrt(rnd())*w*.43,x=w/2+Math.cos(a0)*rr,y=h/2+Math.sin(a0)*rr,a=rnd()*PI*2,L=9+rnd()*11,v=rnd();
  g.fillStyle=`rgb(${168+v*60|0},${196+v*50|0},${128+v*50|0})`;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,L,L*.42,0,0,2*PI);g.fill();g.strokeStyle='rgba(60,80,30,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.stroke();g.restore()}
  g.strokeStyle='rgba(80,60,40,.6)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2+(rnd()-.5)*w*.8,h/2+(rnd()-.5)*h*.8);g.stroke()}},1,1);
leafTex.wrapS=leafTex.wrapT=T.ClampToEdgeWrapping;
// sun motif inlaid in the slate floor: maroon granite disc, cream stone ring, 16 cream rays of alternating length
const sunTex=tex(2048,2048,(g,w)=>{const c=w/2,R=c*.99;
  const stoneFill=(path,base,dv)=>{g.save();path();g.clip();for(let y=0;y<w;y+=46)for(let x=-(y%92?40:0);x<w;x+=88){const v=rnd()*dv-dv/2;g.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v*.8})`;g.fillRect(x,y,88,46)}
    grain(g,w,w,60000,.1);g.strokeStyle='rgba(120,105,85,.35)';g.lineWidth=2;for(let y=0;y<w;y+=46){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.restore()};
  const disc=r=>()=>{g.beginPath();g.arc(c,c,r,0,2*PI)};
  const rayPath=()=>{g.beginPath();for(let k=0;k<16;k++){const a=k*PI/8,len=(k%2?.78:1)*R,hw=R*.08,ca=Math.cos(a),sa=Math.sin(a);
    const pts=[[R*.4,-hw],[len,-hw],[len,hw],[R*.4,hw]].map(([x,y])=>[c+x*ca-y*sa,c+x*sa+y*ca]);g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.closePath()}g.arc(c,c,R*.56,0,2*PI)};
  stoneFill(rayPath,[224,212,188],16);
  g.strokeStyle='rgba(120,105,85,.45)';g.lineWidth=3;for(const f of [.3,.43,.56]){g.beginPath();g.arc(c,c,R*f,0,2*PI);g.stroke()}
  for(let k=0;k<48;k++){const a=k*PI/24;g.beginPath();g.moveTo(c+R*.22*Math.cos(a),c+R*.22*Math.sin(a));g.lineTo(c+R*.56*Math.cos(a),c+R*.56*Math.sin(a));g.stroke()}
  g.fillStyle='#6a5560';disc(R*.22)();g.fill();for(let i=0;i<14000;i++){const a=rnd()*2*PI,r=Math.sqrt(rnd())*R*.215;g.fillStyle=rnd()<.5?'rgba(40,25,35,.5)':'rgba(190,160,170,.45)';g.fillRect(c+r*Math.cos(a),c+r*Math.sin(a),2.5,2.5)}
  g.strokeStyle='rgba(60,40,45,.6)';g.lineWidth=4;disc(R*.22)();g.stroke()});
// building facade bay (4 m x one 3.6 m storey): stone cladding, recessed glazed window with chajja and sill, floor band

function facadeTex(rx,ry,bump){return tex(512,512,(g,w,h)=>{
  if(bump){g.fillStyle='#999';g.fillRect(0,0,w,h)}else{g.fillStyle='#9e5747';g.fillRect(0,0,w,h);blot(g,w,h,24,30,120,['190,120,100','90,44,36'],.14);grain(g,w,h,24000,.13,1.5);g.strokeStyle='rgba(70,35,28,.22)';g.lineWidth=1.5;for(let y=0;y<h;y+=h/7){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}
  const wx=w*.2,wy=h*.24,ww=w*.6,wh=h*.5;
  if(bump){g.fillStyle='#111';g.fillRect(wx-6,wy-6,ww+12,wh+12);g.fillStyle='#4a4a4a';g.fillRect(wx,wy,ww,wh);g.fillStyle='#fff';g.fillRect(wx-16,wy-24,ww+32,12)}
  else{g.fillStyle='#3a2420';g.fillRect(wx-8,wy-8,ww+16,wh+16);const gl=g.createLinearGradient(0,wy,0,wy+wh);gl.addColorStop(0,'#8a98a6');gl.addColorStop(.45,'#36414d');gl.addColorStop(1,'#1c2229');g.fillStyle=gl;g.fillRect(wx,wy,ww,wh);
    g.fillStyle='rgba(255,220,180,.10)';g.beginPath();g.moveTo(wx,wy+wh*.7);g.lineTo(wx+ww*.5,wy);g.lineTo(wx+ww*.7,wy);g.lineTo(wx+ww*.2,wy+wh);g.lineTo(wx,wy+wh);g.fill();
    g.fillStyle='#2a2a2a';g.fillRect(wx+ww/3-2,wy,4,wh);g.fillRect(wx+2*ww/3-2,wy,4,wh);g.fillRect(wx,wy+wh*.3,ww,4);
    g.fillStyle='#d8c5a2';g.fillRect(wx-16,wy-24,ww+32,12);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(wx-16,wy-12,ww+32,12);g.fillStyle='#c9b391';g.fillRect(wx-10,wy+wh+6,ww+20,8);g.fillStyle='#d6c29f';g.fillRect(0,h-14,w,10)}
},rx,ry,!bump)}

await loader?.step(34);
/* ---------- materials ---------- */
const M=(o)=>{const m=new T.MeshStandardMaterial(Object.assign({roughness:.85},o));if(!o.map)m.color.convertSRGBToLinear();return m};
// darken stone near the ground (splash grime), shared shader source so one program serves every stone material

function grime(m){m.onBeforeCompile=sh=>{sh.vertexShader='varying float vWY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvWY=(modelMatrix*wp).y;}');
  sh.fragmentShader='varying float vWY;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=1.-.24*(1.-smoothstep(0.,1.5,vWY));')};return m}
const stone=grime(M({map:stoneTex,bumpMap:stoneBump,bumpScale:.025})), pillarM=grime(M({map:pillarTex,bumpMap:pillarBump,bumpScale:.025}));
const cream=grime(M({color:0xdcc7a0,roughness:.75})), concrete=M({color:0xa9a197}), pave=M({map:paveTex,roughness:.8});
const grass=M({map:grassTex,roughness:.95}), leafM=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}), hedgeM=new T.MeshStandardMaterial({color:0xffffff,roughness:.9});
const water=M({color:0x2f6f9c,roughness:.05,metalness:.2}), solar=M({color:0x131d30,roughness:.16,metalness:.6});
const lampShade=M({color:0xffffff,emissive:0xffe2b0,emissiveIntensity:0}), metal=M({color:0x8a8680,roughness:.4,metalness:.7});
const trunkM=M({color:0x4f3b2c,roughness:.95});
/* ---------- helpers ---------- */

function add(mesh,cast=true,recv=true){mesh.castShadow=cast;mesh.receiveShadow=recv;scene.add(mesh);return mesh}
// annular sector extruded upward; angle a measured in the XZ plane (x=r cos a, z=r sin a)

function sector(r1,r2,a0,a1,y0,h,mat){const s=new T.Shape(),n=Math.max(6,Math.ceil((a1-a0)*48));
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;i?s.lineTo(r2*Math.cos(a),-r2*Math.sin(a)):s.moveTo(r2*Math.cos(a),-r2*Math.sin(a))}
  if(r1>0)for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;s.lineTo(r1*Math.cos(a),-r1*Math.sin(a))}else s.lineTo(0,0);
  const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:1});const m=new T.Mesh(geo,mat);m.rotation.x=-PI/2;m.position.y=y0;return add(m)}
const dummy=new T.Object3D();

function inst(geo,mat,list,fn,colorFn){const im=new T.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);fn(dummy,p,i);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(colorFn)im.setColorAt(i,colorFn(p,i))});return add(im)}
const polar=(r,a,y=0)=>new T.Vector3(r*Math.cos(a),y,r*Math.sin(a));
// lumpy foliage blobs: displaced spheres with smooth (radial) normals, shared by hedges, shrubs and crown cores
const blobGeos=[0,1,2,3].map(k=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const d=1+.16*Math.sin(v.x*4.1+k*1.7)*Math.sin(v.y*5.3+k)*Math.sin(v.z*3.7+k*2.3)+.07*Math.sin(v.x*11+v.z*9+k);n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,v.x*d,v.y*d,v.z*d)}return g});
const lin=c=>new T.Color(c).convertSRGBToLinear();
const leafCols=['#55682c','#647533','#4a5e27','#6f7d38','#5b6e30','#7a8340','#4f6a33'].map(lin);
const cards=[], cores=[], trunks=[], branches=[];
// a tree: trunk, three limbs, a dark core and a shell of leaf-cluster cards facing outward (so they shade like a crown)

function tree(x,z,s){const h=(2.1+rnd()*.9)*s;trunks.push([x,z,s,h]);const rx=(1.9+rnd()*.8)*s,ry=(1.45+rnd()*.5)*s,cy=h+ry*.8;
  for(let i=0;i<3;i++){const a=rnd()*2*PI,tilt=.55+rnd()*.35,len=ry*1.1;branches.push([x,h*.72,z,a,tilt,len,s])}
  for(let i=0;i<3;i++)cores.push([x+(rnd()-.5)*rx*.5,cy+(rnd()-.45)*ry*.5,z+(rnd()-.5)*rx*.5,rx*.66,ry*.6]);
  const n=Math.round(28+18*s),base=leafCols[Math.floor(rnd()*leafCols.length)];
  for(let i=0;i<n;i++){const u=rnd()*1.8-.8,th=rnd()*2*PI,q=Math.sqrt(1-u*u),dx=q*Math.cos(th),dy=u,dz=q*Math.sin(th),rr=.62+.38*Math.cbrt(rnd());
    const shade=.5+.5*(dy*.5+.5);const col=(rnd()<.25?leafCols[Math.floor(rnd()*leafCols.length)]:base).clone().multiplyScalar(shade*(.85+rnd()*.3));
    cards.push([x+dx*rx*rr,cy+dy*ry*rr,z+dz*rx*rr,dx,dy*.7+.25,dz,(1.15+rnd()*.75)*s,rnd()*PI*2,col])}}

/* ---------- ground, roads and plaza ---------- */
sector(0,40,168*D2R,382*D2R,0,.02,pave).receiveShadow=true;          // paved apron behind the building half
sector(23.5,27.5,355*D2R,410*D2R,0,.025,pave);                       // paving round the free pillars and frame
const lawnTex=tex(1024,1024,(g,w,h)=>{g.fillStyle='#66783c';g.fillRect(0,0,w,h);blot(g,w,h,120,40,200,['96,112,52','130,128,66','78,98,44','150,140,84','104,120,60'],.35);blot(g,w,h,400,10,40,['70,90,40','140,130,80'],.25);grain(g,w,h,40000,.1,2)},.02,.02);
const lawn=M({map:lawnTex,roughness:.95});lawn.onBeforeCompile=sh=>{sh.uniforms.detail={value:detailTex};sh.fragmentShader='uniform sampler2D detail;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=texture2D(detail,vUv*45.).rgb*2.;')};
sector(26.9,32,22*D2R,168*D2R,0,.03,lawn);   // open lawns on the south side
const asphalt=M({map:asphaltTex,roughness:.9});
const innerPave=new T.Mesh(new T.CircleGeometry(24,96),M({map:flagTex,bumpMap:flagBump,bumpScale:.015,roughness:.5}));innerPave.rotation.x=-PI/2;innerPave.position.y=.04;add(innerPave,false);
const plaza=new T.Mesh(new T.PlaneGeometry(22,22),M({map:sunTex,roughness:.45,transparent:true,alphaTest:.5}));plaza.rotation.x=-PI/2;plaza.position.y=.07;plaza.rotation.z=PI/16;add(plaza,false);

/* ---------- planters, hedges, pool ---------- */
const SOUTH=90*D2R, half=14*D2R;
const hedgePts=[],potPts=[];
const STAIR=225*D2R, KEEP=14*D2R;                 // staircase axis; planters keep clear of it
const POOL=360*D2R;                                  // shallow pool in front of the free-standing pillars
for(let k=1;k<8;k++){const c=SOUTH+k*45*D2R;if(Math.abs(c-STAIR)<.01)continue;
  let p0=c-half,p1=c+half;if(p1>STAIR-KEEP&&c<STAIR)p1=STAIR-KEEP;if(p0<STAIR+KEEP&&c>STAIR)p0=STAIR+KEEP;
  if(Math.abs(c-POOL)<.01){sector(12,19.5,c-half,c+half,0,.22,stone);const w=sector(12.5,19,c-half+.015,c+half-.015,.2,.03,M({color:0x4c8fae,roughness:.04,metalness:.15}));w.castShadow=false;
    for(let i=0;i<3;i++)sector(11.2-i*.6,12,c-half+.02,c+half-.02,0,.25-i*.08,stone);continue}
  sector(12,19,p0,p1,0,.45,[grass,stone]);
  for(const [r,f] of [[14,.3],[15.8,.7],[14.6,.85],[16.4,.2]])potPts.push(polar(r,p0+(p1-p0)*f));
  for(let a=p0+.03;a<p1-.02;a+=2.2*D2R)hedgePts.push([18.45,a]);
}
const hedgeCol=(p,i)=>leafCols[i%3].clone();
inst(new T.CylinderGeometry(.55,.45,.45,20),stone,potPts,(d,p)=>d.position.set(p.x,.65,p.z));
inst(blobGeos[1],hedgeM,potPts,(d,p)=>{d.position.set(p.x,.98,p.z);d.scale.set(.48,.36,.48)},hedgeCol);
inst(blobGeos[2],hedgeM,hedgePts,(d,[r,a])=>{d.position.copy(polar(r,a,.85));d.scale.set(.62,.5,.62);d.rotation.y=a*7},hedgeCol);
// low hedges along the entrance path (south)
{const hp=[];for(const x of [-4,4])for(let z=26.5;z<=34.5;z+=.7)hp.push([x,z]);inst(blobGeos[3],hedgeM,hp,(d,[x,z])=>{d.position.set(x,.45,z);d.scale.set(.5,.5,.5);d.rotation.y=z},hedgeCol)}

/* ---------- colonnade ring ---------- */
// Layout (from the aerial photo): the building colonnade is a half ring on the north side, from about 9 o'clock
// over the gateway to about 3 o'clock. East of its end stand two free-standing pillar groups and a short
// lintel frame; the whole south half is open and steps down to lawns and the fountain.
const A0=170*D2R, GAP0=355*D2R, R=24, GATE=292.5*D2R, GW=5.15*D2R;   // gateway lines up with the path between two planters
sector(23.6,25.3,A0,GAP0,0,.28,cream);                // plinth
sector(24,24.95,A0,GAP0,5.2,1.3,stone);               // curved lintel wall
sector(23.9,25.05,A0,GAP0,6.5,.14,cream);             // cream coping band
sector(24,24.95,A0,GAP0,5.05,.15,cream);              // band under lintel
sector(24.95,31,A0,GAP0,5.35,.32,concrete);           // corridor roof slab
sector(24.95,31.4,A0,GAP0,.02,.06,pave);              // corridor floor
const shadowStone=M({map:stoneTex,color:0x8f7268});   // inner face reads as the shaded corridor seen through the openings
for(const [a,b] of [[A0,GATE-GW],[GATE+GW,GAP0]])sector(31,31.6,a,b,0,5.7,[shadowStone,shadowStone]);   // outer wall, open at the gateway
for(const [a,b] of [[A0,A0+2*D2R],[GAP0-2*D2R,GAP0]])sector(24.95,31.6,a,b,0,5.35,stone);   // end walls closing the corridor
// pillars: an irregular rhythm read off the photos (widths in metres): broad piers, narrow slot windows,
// clusters of slim fins, and openings of different widths. Each stretch is scaled to fit its arc exactly.
const F3=[['P',.55],['O',.35],['P',.55],['O',.35],['P',.55]], F4=[...F3,['O',.35],['P',.55]];
const pierList=[],RAILS=[];

function colonnade(a0,a1,seq){const tot=seq.reduce((t,[,w])=>t+w,0),k=(a1-a0)*(R+.47)/tot;let a=a0;
  for(const [type,w] of seq){const da=w*k/(R+.47);
    if(type==='P'){const W=w*k,geo=new T.BoxGeometry(W,5.2,.95),uv=geo.attributes.uv;for(let v=8;v<24;v++)uv.setX(v,uv.getX(v)*W/1.55);
      pierList.push([a+da/2,W]);const m=new T.Mesh(geo,pillarM);m.position.copy(polar(R+.47,a+da/2,2.6));m.lookAt(0,2.6,0);add(m)}
    if(type==='R')RAILS.push([a+da/2,w*k]);
    a+=da}}
colonnade(A0,STAIR-5.5*D2R,[['P',2.4],['O',2.6],['P',.7],['O',.5],['P',2.2],['O',2.8],['P',.7],['O',.5],['P',2.4],['O',2.6],['P',.7],['O',.5],['P',2.0]]);
colonnade(STAIR+5.5*D2R,GATE-GW,[['P',2.6],...F3,['O',1.6],...F3,['O',1.4],['P',1.6],['O',2.4],...F4,['O',1.5],['P',2.2],['O',1.3],['P',1.9]]);
colonnade(GATE+GW,GAP0,[['P',1.8],...F3,['R',1.2],...F4,['O',2.4],['P',2.2],['O',2.6],...F3,['R',1.2],...F4,['O',.9],['P',1.6]]);
inst(new T.BoxGeometry(1,1.05,.06),M({color:0x3a3633,roughness:.5,metalness:.6}),RAILS,(d,[a,w])=>{d.position.copy(polar(R+.6,a,.8));d.lookAt(0,.8,0);d.scale.set(w,1,1)});
// two free-standing pillar groups east of the building end, no lintel, pool in front
const free=[];for(let i=0;i<3;i++)free.push((361+i*2.3)*D2R);for(let i=0;i<4;i++)free.push((370.5+i*2.3)*D2R);
inst(new T.BoxGeometry(.7,4.6,.9),pillarM,free,(d,a)=>{d.position.copy(polar(R+.47,a,2.3));d.lookAt(0,2.3,0)});
sector(23.6,25.3,360*D2R,379*D2R,0,.25,cream);
// short free-standing lintel frame further round (photo from the stair top, right of the pillars)
const FR0=25*D2R, FR1=45*D2R;
sector(24,24.95,FR0,FR1,5.2,.9,stone);sector(23.9,25.05,FR0,FR1,6.1,.14,cream);sector(24,24.95,FR0,FR1,5.05,.15,cream);
inst(new T.BoxGeometry(1.2,5.05,.95),pillarM,[FR0+1.4*D2R,FR1-1.4*D2R],(d,a)=>{d.position.copy(polar(R+.47,a,2.52));d.lookAt(0,2.52,0)});
// gateway: slender columns carrying the pergola (photo 4)
const gate=[];for(const da of [-2.6,2.6])for(const r of [26,29])gate.push(polar(r,GATE+da*D2R,0));
inst(new T.CylinderGeometry(.28,.28,5.35,16),cream,gate,(d,p)=>{d.position.set(p.x,2.67,p.z)});
// outer fins (photo 5)
const fins=[];for(let a=A0+3*D2R;a<=GAP0-3*D2R;a+=2.2*D2R){if(Math.abs(a-GATE)<GW+1*D2R)continue;fins.push(a)}
inst(new T.BoxGeometry(.32,5.6,1.3),stone,fins,(d,a)=>{d.position.copy(polar(32.2,a,2.8));d.lookAt(0,2.8,0)});
// pergola beams on the roof, overhanging both sides
const beams=[];for(let a=A0+1.5*D2R;a<=GAP0-1.5*D2R;a+=3*D2R)beams.push(a);
inst(new T.BoxGeometry(.2,.32,9.2),cream,beams,(d,a)=>{d.position.copy(polar(28.6,a,6.85));d.lookAt(0,6.85,0)});
// solar panels in two tilted rows
const panels=[];for(let a=A0+3*D2R;a<GAP0-2*D2R;a+=4.3*D2R)for(const r of [26.4,29.4])panels.push([r,a]);
inst(new T.BoxGeometry(1.75,.08,2.5),solar,panels,(d,[r,a])=>{d.position.copy(polar(r,a,7.25));d.lookAt(0,7.25,0);d.rotateX(-.26)});

/* ---------- entrance steps, path, fountain ---------- */
for(let i=0;i<3;i++)sector(23.6+i*1.1,24.8+i*1.1,44*D2R,166*D2R,0,.22-i*.07,cream);   // the open south edge steps down to the lawns
for(const [a,r] of [[50,30],[64,33],[118,31],[132,29],[150,33],[160,29.5]])tree(...polar(r,a*D2R).toArray().filter((_,i)=>i!==1),.9);
const path=new T.Mesh(new T.PlaneGeometry(7,15),M({map:paveTex.clone(),roughness:.8}));path.material.map.needsUpdate=true;path.material.map.repeat.set(2,8);path.rotation.x=-PI/2;path.position.set(0,.05,31);add(path,false);
const F=new T.Vector3(0,0,41);
const fb=add(new T.Mesh(new T.CylinderGeometry(4.8,4.8,.6,64),stone));fb.position.set(F.x,.3,F.z);
const fw=new T.Mesh(new T.CircleGeometry(4.1,64),water);fw.rotation.x=-PI/2;fw.position.set(F.x,.615,F.z);add(fw,false);
const fg=sector(0,2.3,0,2*PI,0,.75,[grass,stone]);fg.position.x=F.x;fg.position.z=F.z;
const plazaS=new T.Mesh(new T.CircleGeometry(10.6,64),pave);plazaS.rotation.x=-PI/2;plazaS.position.set(F.x,.055,F.z);add(plazaS,false);

/* ---------- staircase to the first floor: straight flight between solid sloped sandstone walls ---------- */
{const N=22,H=3.9,rise=H/N,tread=.28,run=N*tread,W=3.2,t=.85,r0=18.3-run-1.6;
 sector(24.95,31,STAIR-9*D2R,STAIR+9*D2R,H-.3,.3,concrete);   // first-floor slab behind the colonnade
 const g=new T.Group();g.position.copy(polar(r0,STAIR));g.rotation.y=-STAIR;scene.add(g);   // local +x points outward
 const stepM=M({color:0xd9bd86,roughness:.8}), buff=M({color:0xd6b673,roughness:.75,bumpMap:stoneBump,bumpScale:.01});
 for(let i=0;i<N;i++){const h=(i+1)*rise,b=new T.Mesh(new T.BoxGeometry(tread,h,W),stepM);b.position.set(i*tread+tread/2,h/2,0);b.castShadow=b.receiveShadow=true;g.add(b)}
 const land=new T.Mesh(new T.BoxGeometry(1.6,H,W),stepM);land.position.set(run+.8,H/2,0);land.castShadow=land.receiveShadow=true;g.add(land);
 const sh=new T.Shape();sh.moveTo(-.25,0);sh.lineTo(run+1.6,0);sh.lineTo(run+1.6,H+1.05);sh.lineTo(run,H+1.05);sh.lineTo(-.25,.75);sh.closePath();
 const wg=new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});
 for(const z of [-W/2-t,W/2]){const w=new T.Mesh(wg,buff);w.position.z=z;w.castShadow=w.receiveShadow=true;g.add(w);
   const cap=new T.Mesh(new T.BoxGeometry(Math.hypot(run+.25,H+.3)+.1,.1,t+.06),cream);cap.position.set((run-.25)/2,(H+1.05+.75)/2+.04,z+t/2);cap.rotation.z=Math.atan2(H+.3,run+.25);cap.castShadow=true;g.add(cap)}
 // first-floor walkway bridging from the stair landing to the colonnade
 const x0=run+1.6,x1=25.2-r0,L=x1-x0,railM=M({color:0xc9826a,roughness:.8});
 const deck=new T.Mesh(new T.BoxGeometry(L,.45,W+.4),stepM);deck.position.set(x0+L/2,H-.225,0);deck.castShadow=deck.receiveShadow=true;g.add(deck);
 const fascia=new T.Mesh(new T.BoxGeometry(L,.12,W+.5),cream);fascia.position.set(x0+L/2,H-.5,0);g.add(fascia);
 for(const z of [-(W/2+.1),W/2+.1]){
   for(const y of [H+.5,H+1.0]){const r=new T.Mesh(new T.BoxGeometry(L,.09,.12),railM);r.position.set(x0+L/2,y,z);r.castShadow=true;g.add(r)}
   for(let x=x0+.1;x<=x1-.4;x+=1.05){const pst=new T.Mesh(new T.BoxGeometry(.16,1.05,.16),railM);pst.position.set(x,H+.52,z);pst.castShadow=true;g.add(pst)}}
 for(const x of [x0+L*.45])for(const z of [-W/2+.3,W/2-.3]){const col=new T.Mesh(new T.BoxGeometry(.5,H-.45,.5),stone);col.position.set(x,(H-.45)/2,z);col.castShadow=true;g.add(col)}}

/* ---------- lamps ---------- */
const lampPts=[];for(let k=0;k<8;k++){const a=(22.5+45*k)*D2R;if(Math.abs(a-STAIR)<.01||Math.abs(a-GATE)<.01){lampPts.push(polar(11,a-15*D2R),polar(11,a+15*D2R));continue}lampPts.push(polar(10.8,a))}
for(const z of [27,33,38])for(const x of [-4.6,4.6])lampPts.push(new T.Vector3(x,0,z));
inst(new T.CylinderGeometry(.06,.09,3.6,10),metal,lampPts,(d,p)=>d.position.set(p.x,1.8,p.z));
inst(new T.OctahedronGeometry(.42,0),lampShade,lampPts,(d,p)=>{d.position.set(p.x,3.75,p.z);d.scale.set(1,.7,1)});
const haloTex=tex(128,128,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,225,170,1)');r.addColorStop(.25,'rgba(255,190,120,.45)');r.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const halos=lampPts.map(p=>{const s=new T.Sprite(new T.SpriteMaterial({map:haloTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,fog:false}));s.position.set(p.x,3.72,p.z);s.scale.set(2.2,2.2,1);scene.add(s);return s});
const lampLights=lampPts.slice(0,9).map(p=>{const l=new T.PointLight(0xffc98a,0,13,2);l.position.set(p.x,3.4,p.z);scene.add(l);return l});
let lampLevel=0;const lampOn=new Array(lampPts.length).fill(1);

function setLamps(level,per){lampLevel=level;let s=0;lampPts.forEach((p,i)=>{const v=level*(per?per[i]:1);s+=v;halos[i].material.opacity=v*.9});lampShade.emissiveIntensity=level*2.2;lampLights.forEach((l,i)=>l.intensity=level*(per?per[i]:1)*1.6)}

/* ---------- trees, shrubs ---------- */
for(const a of [118,142,38,62,328])tree(...polar(21.2,a*D2R).toArray().filter((_,i)=>i!==1),1.0);

await loader?.step(40);
/* Site study, LNMIIT Jaipur. The two map axes below run east and south.
   Units are proportional to the aerial view, heights are estimated metres.
   Survey origin is the inlaid sun. The Circle keeps its original local axes. */
const campusLabels=[], S=.5324, ROT=135*D2R, C=Math.cos(ROT), Q=Math.sin(ROT);

function delta(x,y,h=0){return new T.Vector3((C*x+Q*y)*S,h,(-Q*x+C*y)*S)}

function plan(x,y,h=0){return delta(x-715,y-328,h)}

function mark(name,x,y,h,dist=100,angle=-78,priority=2){campusLabels.push({name,pos:plan(x,y,h),dist,angle,priority})}
mark('The Circle',715,328,7,98,-135,0);
mark('Central Library',643,416,10,69,-76,1);
mark('Academic Block',851,324,11,125,-42,0);
mark('Lecture Halls',797,488,14,105,34,1);
mark('LT 9 & LT 10',810,573,10,72,-22,2);
mark('Research & Entrepreneurship Park',1110,388,13,101,135,1);
mark('GH Extension',1235,432,13,111,116,2);
mark('Girls’ Hostel (GH)',561,557,16,125,-50,2);
mark('Open-air Theatre',780,668,6,94,-40,1);
mark('Dining Hall · Mess A & B',593,676,8,72,36,2);
mark('BH 1',570,852,17,133,-53,0);
mark('BH 2',752,846,16,132,-124,0);
mark('BH 3',986,688,29,111,-141,0);
mark('BH 4',671,1395,22,119,-140,1);
mark('Basketball Courts',538,1019,3,96,-45,1);
mark('Student Activity Centre',654,1041,11,85,-150,1);
mark('Medical Centre',688,976,6,65,-119,2);
mark('Faculty Housing',386,845,10,106,55,2);
mark('LICAI',213,1142,23,216,-135,1);
mark('Cricket Ground',50,1533,3,202,-67,0);
mark('Main Entrance',594,36,8.7,104,136,2);
mark('Guest House',385,681,10,78,29);
mark('Faculty Family Park',368,783,4,82,60);
mark('Food Court',692,662,6,69,128);
mark('Hanuman Ji Temple',665,942,6.7,30,-105);
mark('Tennis & Volleyball',542,1084,4,84,35);
mark('Football Ground',192,1604,3,195,-70);
mark('Service Apartments',506,1219,13,86,-48);
mark('Fire Station',476,1467,6,72,170);
mark('LICAI Forecourt',262,894,7,91,-60);
mark('Faculty Offices',1007,357,8,89,60);
mark('Jogging Track',339,534,4,98,33);
mark('Faculty Quarters C & D',390,1047,13,104,37);
mark('BH 3 Parking',896,687,4,62,129);
mark('Water Treatment Plant',870,784,6,62,165);
mark('Guest House Temple (approx.)',440,623,4,27,-5);
// Gate origin in the north-up site grid. Use the same frame for the
// forecourt mesh, surface markings, walkable extent and visitor viewpoint.
const entryAngle=.417;
const entryAt=(x,z)=>local(592,35,entryAngle,x/S,z/S);
const entryLocal=(x,y)=>local(0,0,-entryAngle,(x-592)*S,(y-35)*S);
const entryEye=(x,z,h)=>plan(...entryAt(x,z),h);
const approach=[entryAt(-45.5,0),entryAt(-30,0),entryAt(-12,0),entryAt(0,0),
 entryAt(12,0),[630,55],[642,66],[651,79],[657,92],[660,104],[661,125],[660,150],[660,187],[661,220],[661,247]];
const apron=[[-45.6,-8.4],[-42,-6.9],[-37,-6.32],[-5,-6.32],[0,-4.54],[0,4.54],
 [-5,6.32],[-37,6.32],[-42,6.9],[-45.6,8.4]].map(p=>entryAt(...p));
// A common north-up local grid across the three overlapping campus views.
// +x east, +y south. The inlay, fountain and hostel courts are registration points.
// Clockwise starting at the north end of the entrance wing. The polygon
// ends at the other wing. Only the ground fill closes across the portal.
// Tree-obscured sections are inferred, particularly by BH4 and the track.
const outside=[
 entryAt(.4,-36.75),[648,-63],[701,-65],[724,-42],[736,23],[756,61],
 [847,110],[969,181],[1051,239],[1188,301],[1277,351],[1389,422],[1396,457],
 [1357,484],[1298,520],[1213,578],[1127,633],[1063,685],[1025,731],
 [973,779],[920,826],[855,888],[816,930],[765,981],[781,996],
 [838,1020],[866,1042],[874,1078],[865,1157],[854,1250],[865,1301],
 [898,1363],[891,1436],[869,1539],[835,1580],[803,1601],[751,1670],
 [706,1744],[669,1794],[550,1833],[356,1806],[244,1796],[104,1776],
 [22,1724],[-13,1701],[-77,1644],[-129,1596],[-193,1547],
 [-170,1496],[-128,1407],[-71,1287],[-26,1192],[37,1052],[103,914],
 [148,822],[155,805],[208,691],[277,543],[340,400],[403,266],
 [458,152],[482,99],[500,69],entryAt(.4,36.75)
];
const highway=[[395,-219],[468,-171],[510,-145],[533,-124],[540,-99],[531,-58],
 entryAt(-45.5,0),entryAt(-45.5,46),[463,111],[390,235],[329,356],
 [231,537],[169,666],[99,811],[29,948],[-61,1134],[-116,1245],[-194,1407],
 [-251,1529],[-309,1654]];
const throughRoad=LNRegion.arterial(highway).map(LNRegion.toPlan);
// Keep the centreline of the through road accessible from the entrance.
const gateJunction=throughRoad.findIndex(p=>Math.hypot(p[0]-highway[6][0],p[1]-highway[6][1])<.1);
// Only test the short run of the road at this northing during collision checks.
const byNorthing=new Map();
for(let i=1;i<throughRoad.length;i++){
 const a=throughRoad[i-1],b=throughRoad[i];
 for(let j=(Math.min(a[1],b[1])-9)>>5;j<=((Math.max(a[1],b[1])+9)>>5);j++){
  if(!byNorthing.has(j))byNorthing.set(j,[]);
  byNorthing.get(j).push([a,b])
 }
}
function nearRoad(x,y,r){
 if(x>=550&&y>=0)return false;
 const lines=byNorthing.get(y>>5);
 if(!lines)return false;
 const a=lines[0][0],b=lines[lines.length-1][1];
 if(x>Math.max(a[0],b[0])+16&&y>0)return false;
 return roadDist(x,y,lines,r)
}
function roadPoint(p){
 let best=Infinity,point,at;
 for(let j=1;j<throughRoad.length;j++){
  const [x,y]=throughRoad[j-1],[X,Y]=throughRoad[j],u=X-x,v=Y-y;
  const t=clamp(((p[0]-x)*u+(p[1]-y)*v)/(u*u+v*v)),q=[x+t*u,y+t*v],d=dist2d(p,q);
  if(d<best){best=d;point=q;at=j-1+t}
 }
 return {point,at,d:best}
}
const routes=[
 // Main gate and divided avenue.
 [entryAt(-43,-2.32),entryAt(-10,-2.32),entryAt(0,-2.32),entryAt(11,-2.32),...approach.slice(5)],
 // Western road, continuing past the family park and staff quarters.
 [[660,169],[637,179],[601,183],[571,190],[546,201],[520,218],[501,239],[486,264],[475,291],[469,324],[468,365],[463,415],[455,455],[452,501],[451,547],[450,607],[453,662],[454,745],[454,819],[454,883],[457,924],[464,964],[463,1009],[460,1043],[462,1080],[471,1109],[482,1130],[499,1146],[526,1163],[561,1182],[602,1203],[615,1208],[646,1202],[665,1165],[659,1122]],
 // Perimeter access, workshop junction, and hostel lane.
 [[660,104],[678,98],[700,96],[728,102],[760,116],[810,141],[860,169],[912,198],[948,222],[985,244],[1017,265],[1034,283],[1046,304]],
 [[912,198],[910,233],[909,270],[891,279],[878,279]],
 [[1046,304],[1085,318],[1125,335],[1176,358],[1212,377],[1270,408],[1321,436]],
 [[1176,358],[1156,399]],
 [[1046,304],[1044,339],[1043,368],[1037,418],[1022,464],[1007,499],[985,526],[958,552],[934,568],[891,600],[862,623],[846,643],[844,664],[844,705],[844,748],[843,785],[839,814],[834,843],[825,879],[822,898],[814,914],[795,928],[752,976],[720,1027],[687,1078],[659,1122]],
 [[958,552],[975,570],[992,580],[1010,582]],
 [[846,643],[832,626],[815,620],[785,620],[784,599],[784,545]],
 [[844,688],[891,688],[918,685],[930,680]],
 [[844,705],[862,708],[884,730],[907,750],[931,758],[966,755],[985,739],[1009,721]],
 // Cross-campus vehicle roads.
 [[450,607],[486,606],[548,605],[592,605],[617,605]],
 [[157,812],[169,813],[198,824],[224,817],[249,804],[268,786],[289,754],[303,742],[321,739],[349,741],[402,744],[454,745],[503,745],[554,745],[602,746],[653,747],[716,747],[779,748],[844,748]],
 [[454,819],[415,820],[367,822],[310,822]],
 [[362,956],[413,961],[464,964],[504,967],[573,966],[604,965],[653,965],[668,965]],
 [[462,1069],[432,1069],[391,1069]],
 [[604,965],[603,1015],[603,1060],[608,1081],[621,1093],[640,1099],[651,1106],[659,1122]],
 // Branches to BH4, fire station and playing fields, with no southern perimeter loop.
 [[561,1182],[550,1203],[536,1231],[511,1281],[483,1338],[445,1406],[416,1432],[386,1451],[357,1466],[336,1466],[301,1461],[285,1466],[256,1487]],
 [[536,1231],[593,1258],[643,1281],[688,1304],[751,1335],[737,1368],[726,1399]],
 [[643,1281],[621,1310],[599,1340],[590,1365]],
 [[445,1406],[462,1422],[480,1449]],
 [[499,1146],[490,1169]],
 // Access along the west side of the International Centre.
 [[198,824],[174,874],[139,950],[112,1008],[77,1073],[40,1135],[1,1197],[-32,1255],[-62,1308]],
 [[174,874],[208,888]],
 [[208,888],[207,920],[226,940],[260,948],[290,954],[322,956],[362,956]]
];
const walks=[
 // Fountain, academic arcade, library and lecture halls.
 [[661,247],[644,253],[634,271],[642,292],[659,302],[677,291],[715,328],[739,386],[740,400],[770,400],[770,429],[737,447],[734,484],[733,529],[733,613]],
 [[661,247],[679,254],[687,269],[685,281],[677,291]],
 [[649,445],[649,466],[650,501],[651,532],[653,604],[653,666],[653,747],[654,801],[654,845],[654,903],[653,965]],
 [[649,466],[696,470],[734,472]],[[651,532],[733,529],[784,529],[784,545]],
 [[617,605],[653,604],[696,608],[733,613],[784,614]],
 [[718,612],[718,666],[716,713],[716,747]],
 [[627,666],[653,666],[691,666],[716,666],[731,666]],
 [[645,428],[649,445],[685,448],[715,451],[737,447]],
 [[770,429],[781,439],[785,444]],
 [[842,444],[844,506],[844,566],[844,602],[832,626]],
 [[649,501],[627,499],[580,498],[532,494],[453,498]],
 [[695,470],[696,491],[696,532],[697,606]],
 [[716,713],[756,731],[802,733],[844,705]],
 [[478,285],[529,244],[576,219],[627,205],[660,187]],
 [[642,292],[625,306],[612,357],[596,390],[567,428],[513,436],[455,455]],
 [[934,568],[971,598],[1007,595]],
 [[454,745],[409,767],[407,837]],[[454,819],[453,869],[433,919],[402,941],[362,956]],
 [[464,964],[477,997],[479,1069],[460,1080]],
 [[604,965],[610,988],[628,999],[653,998]],[[653,965],[669,959],[702,961],[730,974],[752,976]],
 [[603,1015],[576,1015]],[[603,1015],[612,1012]],[[603,1015],[599,1032],[603,1060]],[[603,1060],[585,1109],[561,1182]],
 [[290,954],[299,1002],[295,1080],[309,1121],[312,1164],[321,1224],[310,1306],[271,1322],[244,1361],[236,1384]],
 [[256,1487],[223,1470],[181,1456],[122,1439],[70,1422],[-19,1408],[-66,1415]],
 [[310,1306],[226,1324],[145,1307],[44,1294],[-62,1308]],
 [[256,1487],[230,1522],[199,1584]],[[122,1439],[108,1489],[91,1534]],
 [[321,1224],[353,1202],[418,1195],[490,1169]],[[445,1406],[425,1375],[396,1352],[361,1342],[310,1306]],
 [[1156,399],[1153,432],[1170,449],[1218,473]],[[1153,432],[1120,446],[1070,443],[1027,448]],
 [entryAt(5,2.32),entryAt(5,12),entryAt(4,31),entryAt(3,39),[520,144],[463,264],[419,363],[311,591],[259,710],[198,824]],
 [[912,198],[884,211],[875,248],[878,279]],
 // Faculty lane, laboratory approaches, paved east forecourt and lecture hall walks.
 [[909,270],[908,300],[907,376],[907,413],[926,454],[952,501],[971,535]],
 [[907,300],[961,300],[1009,300],[1046,304]],[[998,420],[1005,410],[1007,403]],[[907,413],[960,422],[998,420],[1005,410],[1037,418]],
 [[1037,418],[1060,420],[1070,443]],[[1070,443],[1070,381],[1085,318]],
 [[1218,473],[1289,509],[1322,460],[1321,436]],[[844,506],[880,506],[916,520],[958,552]],
 [[770,429],[805,444],[842,444]],[[784,545],[771,550],[771,590],[784,599]],
 [[696,491],[707,491],[733,491],[736,487]],[[734,472],[751,472]],[[649,466],[633,463],[622,453]],[[649,445],[644,457],[631,454],[593,455],[566,464],[455,455]],
 [[636,560],[643,561],[653,560],[665,560]],[[617,605],[634,605],[643,602],[643,561],[650,554]],
 // Hostel gates and the diagonal wings enclosing the two lawns.
 [[654,845],[634,844],[570,844]],[[654,845],[682,844],[751,844]],
 [[654,903],[676,918],[719,923],[773,922],[814,914]],[[653,965],[678,965],[681,959]],
 [[454,745],[479,770],[484,836],[483,916],[504,967]],[[484,836],[507,844]],
 [[844,748],[824,771],[821,819],[825,879]],[[894,688],[916,668],[930,668]],
 [[716,666],[727,693],[754,706],[769,700]],[[716,666],[727,641],[753,634],[765,640]],
 [[716,713],[694,724],[654,724],[623,723],[555,720],[493,731],[454,745]],
 [[450,607],[492,621],[537,631],[552,669],[555,720]],
 // Guest House, park, quarters and southern residences.
 [[453,662],[432,651],[388,644],[333,651],[328,692],[353,727],[349,741]],
 [[388,644],[388,655]],[[451,679],[438,679],[433,682]],[[450,697],[436,697]],[[451,547],[434,551]],
 [[349,741],[333,766],[329,795],[367,822]],[[333,766],[365,761],[409,767]],
 [[329,795],[365,804],[407,791]],[[454,883],[406,893],[356,895],[310,884],[310,822]],
 [[362,956],[336,974],[324,1008],[327,1069],[391,1069]],
 [[324,1008],[368,1010],[410,1023],[460,1043]],[[391,1069],[432,1084],[471,1109]],
 [[604,965],[604,957],[572,957]],[[603,1060],[585,1084]],
 [[499,1146],[488,1184],[462,1242],[500,1269],[536,1231]],
 [[659,1122],[703,1153],[730,1172],[724,1213],[646,1202]],
 [[590,1365],[565,1398],[541,1441],[508,1482],[485,1517]],
 [[480,1449],[503,1457],[508,1482]],[[416,1432],[442,1468],[457,1504],[485,1517]],
 // Western running track, LICAI and outer edge of the playing fields.
 [[198,824],[177,812],[164,815],[116,909],[70,1007],[20,1114],[-36,1237],[-80,1334],[-115,1409],[-158,1509],[-138,1555],[-45,1631],[45,1696],[154,1742],[221,1744],[289,1609],[322,1512],[336,1466]],
 [[-80,1334],[-62,1308]], [[-115,1409],[-66,1415],[-104,1495],[-138,1555]],
 [[-66,1415],[-82,1480],[-54,1566],[-10,1625],[83,1662],[154,1742]],
 [[230,1522],[273,1544],[322,1512]],[[310,1306],[342,1332],[355,1379],[336,1466]],
 [[139,950],[169,957],[215,952],[260,948]],[[112,1008],[170,1010],[170,1103],[170,1215],[81,1215],[1,1197]],
 [[653.7,921],[665,921],[665,932]],[[451,623],[446,623]],
 [[309,1121],[270,1140]],[[295,1080],[271,1109],[271,1213],[321,1224]]
];
const stops=[
[675,288,715,328],[633,463,621,444],[894,279,856,313],[707,491,745,487],[740,569,794,565],
[1113,445,1107,400],[1154,409,1178,401],[665,560,633,560],[757,666,806,666],[653,666,606,673],
[649,844,614,844],[660,844,705,844],[904,688,945,669],[610,1319,650,1346],[542,966,538,1020],
[599,1032,631,1016],[654,956,688,976],[454,819,414,853],[309,1121,259,1140],[122,1439,50,1535],[...entryAt(-33,-1.95),...entryAt(0,-1.95)],
[451,679,420,682],[407,791,363,782],[672,666,693,643],[654,919,662,942],
[603,1060,543,1086],[256,1487,192,1604],[550,1203,506,1221],[445,1406,476,1467],
[208,888,262,894],[998,420,1007,380],[311,591,338,533],[460,1043,390,1043],
[844,688,900,688],[844,748,872,785],[454,627,440,623]
];
const shortNames=campusLabels.map((l,i)=>({5:'Research Park',7:'Girls’ Hostel',9:'Mess A & B',15:'SAC',25:'Tennis / Volleyball',32:'Staff Quarters'})[i]||l.name);
const invPlan=(x,z)=>[715+(C*x-Q*z)/S,328+(Q*x+C*z)/S];
const dist2d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),heading=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const cityPaths=[...routes,...walks],paths=[];
const ob=new Map(),bin=(x,y)=>(x>>4)+1024*(y>>4);

function obstacle(x,y,w,h=w,a=0,round=false){
 let c=Math.cos(a),s=Math.sin(a),l=Math.abs(c)*w+Math.abs(s)*h+2,r=Math.abs(c)*h+Math.abs(s)*w+2;
 for(let i=(x-l)>>4;i<=(x+l)>>4;i++)for(let j=(y-r)>>4;j<=(y+r)>>4;j++){
 const k=i+1024*j;if(!ob.has(k))ob.set(k,[]);ob.get(k).push({x,y,w,h,s,c,round})}
}
const disc=(x,y,r)=>obstacle(x,y,r,r,0,true);

function clearAt(x,y,pad=.78){
 let objects=ob.get(bin(x,y));if(objects)for(const o of objects){
 let u=x-o.x,v=y-o.y;
 if(o.round?u*u+v*v<(o.w+pad)**2:Math.abs(o.c*u+o.s*v)<o.w+pad&&Math.abs(o.c*v-o.s*u)<o.h+pad)return false
 }
 if(nearRoad(x,y,6.8-pad))return true;
 if(x>375&&x<750&&y<179){
  const [u,v]=entryLocal(x,y);
  if(u>=-50&&u<9&&v>-27&&v<52)return true;
  if(u<0&&v>=-27&&v<52)return false
 }
 return x>-250&&x<1400&&y>-67&&y<1839&&inSite(x,y)
}

function clearLine(a,b,pad=.78){
 // Dense sampling protects the route against clipping the corners of narrow pillars.
 let n=Math.ceil(dist2d(a,b)/.34);
 for(let k=1;k<=n;k++)if(!clearAt(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,pad))return false;return true
}

function toClear(p,limit=22,pad=1.05){
 if(clearAt(...p.slice(0,2),pad))return p.slice(0,2);
 for(let r=1;r<=limit;r+=1)for(let k=0;k<24;k++){let a=k*PI/12,x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;if(clearAt(x,y,pad))return [x,y]}
 return null
}

function buildObstacles(){
 for(let [x,y,w,h,a] of blocked)obstacle(x,y,w+.64,h+.64,a);
 for(let [x,y,r,h,b] of cones)if(b<1.6&&h>.6)disc(x,y,r/S);
 for(let [x,y,s] of woods)disc(x,y,.48*s);
 for(let [x,z,s] of trunks)disc(...invPlan(x,z),.52*s);
 for(let p of lampPts.concat(gate))disc(...invPlan(p.x,p.z),.42);
 for(let a of [...free,FR0+.025,FR1-.025]){let p=polar(24.45,a);disc(...invPlan(p.x,p.z),.99)}
 for(let [a,w] of pierList.concat(RAILS)){let p=polar(24.47,a);obstacle(...invPlan(p.x,p.z),w/2/S,.52/S,a+ROT+PI/2)}
 function arc(r1,r2,a,b,n){
  for(let j=0;j<n;j++){let t=a+(b-a)*(j+.5)/n,p=polar((r1+r2)/2,t);obstacle(...invPlan(p.x,p.z),(r2-r1)/2/S,r2*(b-a)/n/2/S+.05,t+ROT)}
 }
 arc(31,31.6,A0,GATE-GW,78);arc(31,31.6,GATE+GW,GAP0,42);
 for(let a of [A0,GAP0-.036])arc(24,31.6,a,a+.036,1);
 for(let k=1;k<8;k++){let c=SOUTH+k*PI/4;if(k!==3)arc(11.8,19.4,c-half,c+half,11)}
 let p=polar(18,STAIR);obstacle(...invPlan(p.x,p.z),7/S,2.54/S,STAIR+ROT);
 disc(...invPlan(0,41),4.85/S);
 for(let j=0;j<11;j++)disc(678+27*j/11,152+75*j/11,2.35);
 for(let j=0;j<76;j++)disc(262+36*Math.cos(j*PI/38),894+36*Math.sin(j*PI/38),3.7);
 for(let i=0;i<64;i++){let a=-.56+1.24*i/63;disc(744+71*Math.cos(a),668+71*Math.sin(a),6.8)}
 obstacle(740,668,5,18.5);

 for(let p of stops){let t=toClear(p);if(t){p[0]=t[0];p[1]=t[1]}}
}
// Weighted A* with metre-size cells. Prefer the paved network and keep exact wall tests for every shortcut.
const gridW=830,gridH=972,NN=gridW*gridH,ix=(x,y)=>Math.round((x+260)*.5)+gridW*Math.round((y+100)*.5),xy=i=>[(i%gridW)*2-260,Math.floor(i/gridW)*2-100];
const weights=new Uint8Array(NN).fill(62),passable=new Uint8Array(NN),gs=new Float32Array(NN),parentOf=new Int32Array(NN);

function weightSpot(x,y,r,c){
 for(let j=-r;j<=r;j+=2)for(let k=-r;k<=r;k+=2)if(k*k+j*j<=r*r){
 let i=ix(x+k,y+j);weights[i]=Math.min(weights[i],c+Math.round((k*k+j*j)*.28))}
}
for(let [index,line] of cityPaths.entries())for(let i=1;i<line.length;i++){
 let a=line[i-1],b=line[i],n=Math.ceil(dist2d(a,b)/1.7);
 for(let k=0;k<=n;k++)weightSpot(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,index<routes.length?8:4,index<routes.length?10:12)
}
for(let [x,y,r] of [[715,328,73],[659,272,24],[50,1533,109],[192,1604,94],[541,1044,55]])for(let u=x-r;u<=x+r;u+=2)for(let v=y-r;v<=y+r;v+=2)if(Math.hypot(u-x,v-y)<r){let i=ix(u,v);weights[i]=Math.min(weights[i],20)}

function onHighway(p){return nearRoad(p[0],p[1],6.9)}
function navigate(start,end,byRoad=true){
 const from=onHighway(start),to=onHighway(end);
 if(!from&&!to)return campusPath(start,end,byRoad);
 const gate=throughRoad[gateJunction],a=roadPoint(from?start:gate),b=roadPoint(to?end:gate);
 const segment=throughRoad.filter((_,i)=>i>Math.min(a.at,b.at)&&i<Math.max(a.at,b.at));
 if(b.at<a.at)segment.reverse();
 const prefix=from?[a.point]:campusPath(start,gate,byRoad);
 const suffix=to?[end]:campusPath(gate,end,byRoad);
 if(!prefix||!suffix)return null;
 const path=[...prefix,...segment,b.point,...suffix].filter((q,i,line)=>dist2d(q,i?line[i-1]:start)>.001);
 return path.every((q,i)=>clearLine(i?path[i-1]:start,q))?path:null
}
function campusPath(start,end,byRoad=true){
 if(dist2d(start,end)<(byRoad?18:64)&&clearLine(start,end))return [end.slice(0,2)];
 function node(p){let first=ix(...p);for(let r=0;r<6;r++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){
  let i=first+j*gridW+k,q=xy(i);if(clearAt(...q,1.15)&&clearLine(p,q))return i}return -1}
 const src=node(start),dst=node(end);if(src<0||dst<0)return null;
 gs.fill(Infinity);gs[src]=0;let heap=[],[gx,gy]=xy(dst);
 function push(i,f){
  let k=heap.length,v={i,f,g:gs[i]};while(k>0&&heap[(k-1)>>1].f>f){heap[k]=heap[(k-1)>>1];k=(k-1)>>1}heap[k]=v
 }
 function pop(){let top=heap[0],v=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let l=k*2+1;if(l+1<heap.length&&heap[l+1].f<heap[l].f)l++;if(heap[l].f>=v.f)break;heap[k]=heap[l];k=l}heap[k]=v}return top}
 const dirs=[-1,1,-gridW,gridW,gridW+1,gridW-1,-gridW-1,-gridW+1];
 function ok(i){if(i<0||i>=NN||i%gridW<1||i%gridW>=gridW-1)return false;
  if(!passable[i]){
   const q=xy(i);
   passable[i]=(!onHighway(q)||dist2d(q,throughRoad[gateJunction])<14)&&clearAt(...q,1.14)?1:2
  }return passable[i]===1}
 push(src,0);
 while(heap.length){
  let {i,g}=pop();if(g>gs[i])continue;
  if(i===dst){
   let list=[end.slice(0,2)];for(let j=i;j!==src;j=parentOf[j])list.push(xy(j));list.push(xy(src),start.slice());list.reverse();
   let result=[],k=0;
   while(k<list.length-1){
    let far=k+1,limit=Math.min(list.length-1,k+36);
    for(let j=limit;j>k+1;j--){
     let a=list[k],b=list[j];if(!clearLine(a,b,.96))continue;
     if(byRoad&&j>k+5){let onRoad=true;
      for(let f=.14;f<1;f+=.14)if(weights[ix(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)]>26){onRoad=false;break}
      if(!onRoad)continue
     }
     far=j;break
    }
    if(!clearLine(list[k],list[far],.78))return null;
    if(dist2d(list[k],list[far])>.02)result.push(list[far]);k=far
   }
   return result
  }
  for(let a=0;a<8;a++){
   let j=i+dirs[a],ng=g+(a<4?1:1.4142)*(byRoad?weights[j]:10);
   if(ng>=gs[j]||!ok(j))continue;
   if(a>=4){let side=dirs[a]>0?gridW:-gridW;if(!ok(i+side)||!ok(j-side))continue}
   let [x,y]=xy(j);gs[j]=ng;parentOf[j]=i;push(j,ng+Math.hypot(gx-x,gy-y)*5.2)
  }
 }
 return null
}
await loader?.step(45);
const woods=[],blocked=[],batches=new Map(),cones=[];

function local(x,y,a,u,v){return [x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]}

function batch(mat,x,y,w,d,h,b=0,a=0,col=null,tilt=0){
 if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push([x,y,w,d,h,b,a,col,tilt]);
}
const tones=['#ab533c','#a75139','#b96145','#a94b35','#9e4635','#bd6249','#c47754','#994532'].map(x=>lin(x).multiplyScalar(.84));
const masonry=M({color:0xffffff}),stoneEdge=M({color:0xe0c39d}),slab=M({color:0xbda994}),deep=M({color:0x633b32}),shadeM=M({color:0x442e29}), windowM=M({color:0xffffff,roughness:.25,metalness:.14}), offWhite=M({color:0xe0d8c6}),tin=M({color:0xb1b2ad,roughness:.53}),cool=M({color:0x859496,roughness:.4}), redRoof=M({color:0x934d39});
const windows=['#3e4346','#37434a','#384044','#242e34','#576369','#686557','#26383d','#35424b'].map(lin);
const pvMap=tex(256,128,(g,w,h)=>{g.fillStyle='#273b50';g.fillRect(0,0,w,h);g.fillStyle='#85919a';for(let i=0;i<9;i++)g.fillRect(i*32,0,1,h);for(let i=0;i<5;i++)g.fillRect(0,i*32,w,1);g.strokeStyle='#b7bbc0';g.lineWidth=5;g.strokeRect(0,0,w,h)});
const pv=M({map:pvMap,metalness:.24,roughness:.43});

function post(x,y,r,h,b=0,m=cream){cones.push([x,y,r,h,b,m])}

function join(x,y,X,Y,w,h,b=0,m=stoneEdge){batch(m,(x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y),w,h,b,Math.atan2(Y-y,X-x))}

function terrace(x,y,w,d,h,a=0){let n=Math.max(1,Math.floor((w-2)/4.2)),r=Math.max(1,Math.floor((d-1)/6.9));
 for(let i=0;i<n;i++)for(let j=0;j<r;j++){let p=local(x,y,a,(i-(n-1)/2)*4.18,(j-(r-1)/2)*6.8);batch(pv,...p,4.05,3.9,.095,h+.74,a,null,-.19)}
}

function wing(x,y,w,d,f=2,deg=0,type='acad',pan=false,hh=0){
 const a=deg*D2R,ht=hh||(type==='hostel'?3.24:type==='hall'?4.25:3.72),h=ht*f+.32;
 blocked.push([x,y,w/2,d/2,a]);const base=tones[(rnd()*tones.length)|0],light=type==='ivory',shed=type==='shed',tall=type==='tower',villa=type==='villa',host=type==='hostel'||tall;
 function bx(m,u,v,bw,bd,bh,b,c=null){batch(m,...local(x,y,a,u,v),bw,bd,bh,b,a,c)}
 bx(slab,0,0,w+.85,d+.85,.35,.015);bx(light?offWhite:masonry,0,0,w,d,h-.34,.34,light?null:base);
 bx(shed?tin:slab,0,0,w+.5,d+.5,.26,h);
 for(const s of [-1,1]){
  bx(light?offWhite:masonry,0,s*(d-.38)/2,w,.54,.72,h+.17,light?null:base);
  bx(light?offWhite:masonry,s*(w-.4)/2,0,.55,d,.72,h+.17,light?null:base);
  bx(stoneEdge,0,s*(d-.38)/2,w+.3,.75,.09,h+.88);
  bx(stoneEdge,s*(w-.4)/2,0,.76,d+.2,.09,h+.88);
 }
 if(shed){for(let t=-w/2+1;t<w/2;t+=2.7)bx(offWhite,t,0,.22,d+.7,.08,h+.28);return h}
 for(let j=1;j<=f;j++)if(!tall||j===f)bx(type==='hostel'?slab:stoneEdge,0,0,w+.52,d+.52,j===f?.18:.095,j*ht+.08);
 for(let k=0;k<4;k++){
  const A=a+k*PI/2,L=k%2?d:w,D=k%2?w:d;
  const n=Math.max(1,Math.floor((L-1)/(host?5.8:7.2))),p=(L-1.6)/n,ww=Math.min(p*.62,host?3.05:4.35);
  function part(m,u,v,bw,bd,bh,b,c=null){batch(m,...local(x,y,A,u,D/2+v),bw,bd,bh,b,A,c)}
  if(tall||type==='hall'||(type==='acad'&&L>24))for(let i=0;i<=n;i+=tall?2:3)part(masonry,-L/2+.8+i*p,.44,1.02,1.03,h-.02,.32,base.clone().multiplyScalar(.87));
  for(let j=0;j<f;j++)for(let i=0;i<n;i++){
   let u=(i-(n-1)/2)*p,b=j*ht+.36;
   if(j===0&&k===0&&i===Math.floor(n/2)&&L>13){part(shadeM,u,.17,ww*1.22,.48,2.82,b);part(windowM,u,.47,ww,.22,2.52,b,windows[1]);part(stoneEdge,u,1.17,ww+1.7,2.65,.2,2.98);part(slab,u,1.4,ww+1.9,3.4,.2,.14);continue}
   let wh=ht*(host?.44:.47),wy=b+ht*.27;
   part(deep,u,.05,ww+.38,.27,wh+.28,wy-.13);part(windowM,u,.23,ww,.13,wh,wy,windows[Math.floor(rnd()*windows.length)]);
   part(slab,u,.33,ww+.42,.94,.124,wy+wh+.15);
   if(!host||tall)part(stoneEdge,u,.24,ww+.24,.61,.095,wy-.085);
      // Projecting sills, deep jambs, screens and balcony rails give the
   // residential wings a different rhythm from the academic colonnades.
   if(host||villa){
    part(stoneEdge,u,.29,ww+.34,.68,.105,wy-.095);
    if(j>0&&L>22&&(villa||tall||i%3===1)){
     part(slab,u,.79,ww+.66,1.72,.145,b-.02);
     part(metal,u,1.57,ww+.48,.07,.06,b+1.03);
     part(metal,u,1.57,ww+.48,.07,.05,b+.57);
     for(let s of [-1,1])part(stoneEdge,u+s*(ww*.5+.21),.86,.14,1.47,1.08,b+.10);
    }
   }
   if(!host&&!villa){
    for(let s of [-1,1])part(stoneEdge,u+s*(ww*.5+.08),.28,.12,.45,wh+.26,wy-.10);
    if(L>35&&j>0)part(deep,u,.61,ww+.47,.12,.1,wy+wh-.12);
   }
   if(type==='acad'||type==='hall')part(deep,u,.33,.14,.13,wh,wy);
  }
 }
 // Rooftop lift rooms, ventilation strips and service pipes.
 if(!pan&&w>30&&d>14&&!villa){
  const units=Math.min(5,Math.floor(w/19));
  for(let j=0;j<units;j++){
   const u=-w*.33+j*4.1;
   bx(cool,u,-d*.28,3.1,2.14,.75,h+.29);
   bx(tin,u,-d*.28,3.24,2.22,.06,h+1.05);
   for(let n=-1;n<=1;n++)bx(deep,u,-d*.28+n*.39,2.48,.16,.05,h+1.12)
  }
  bx(tin,0,-d*.17,w*.73,.23,.16,h+.33)
 }
 if(pan)terrace(x,y,w-1,d-1,h,a);
 else if(w>15&&d>10&&!villa){let u=w*.28,v=d*.2;bx(light?offWhite:masonry,u,v,6,5.6,2.1,h+.24,light?null:base);bx(slab,u,v,6.4,6,.18,h+2.34);if(host){for(let i of [-1,1])post(...local(x,y,a,u+1.43*i,v),.64,1.15,h+2.53,i===1?offWhite:deep)}}
 return h
}

function bridge(x,y,X,Y,w=5,h=4.1){join(x,y,X,Y,w,.46,h,slab);join(x,y,X,Y,w+.35,.14,h+.45,stoneEdge);let n=Math.ceil(Math.hypot(X-x,Y-y)/10);for(let i=0;i<=n;i++){let t=i/n;post(x+(X-x)*t,y+(Y-y)*t,.33,h)}}

function around(x,y,w,d,t,f,deg,type='hostel'){
 const a=deg*D2R;for(let s of [-1,1]){wing(...local(x,y,a,0,s*(d-t)/2),w,t,f,deg,type);wing(...local(x,y,a,s*(w-t)/2,0),t,d-2*t,f,deg,type)}
}
// The two library roofs are stepped in plan. The central pergola is open underneath.
wing(621,426,37,36,2,0,'acad',true);wing(663,407,36,34,2,0,'acad',true);
bridge(638,417,647,417,7,5.1);
wing(716,431,27,23,1,0,'hall');wing(748,418,38,9,1,0,'hall');
batch(slab,730,400,98,15,.33,5.15);
for(let j=0;j<=9;j++)for(let y of [394,406])post(684+j*10,y,.31,5.15);
for(let i=0;i<15;i++)join(681+i*6.9,391,681+i*6.9,410,.65,.4,5.5,stoneEdge);
bridge(760,378,795,412,4,5.17);bridge(736,389,736,396,7,5.17);
// Narrow north and south wings run along the outer side of the arcade.
wing(787,307,12,50,2,0,'acad',true,3.2);wing(793,364,19,63,2,0,'acad',true,3.2);
wing(783,385,20,21,2,0,'acad',true,3.2);wing(796,276,15,15,2);
bridge(771,328,791,328,6,5.15);bridge(754,369,784,387,6,5.12);
wing(832,266,51,10,2,0,'acad',true);wing(851,247,15,28,2);
wing(823,251,16,19,2,0,'acad',true);wing(811,291,12,40,2);
wing(852,305,70,11,2);wing(829,331,24,40,2,0,'acad',true);wing(885,333,13,43,2);wing(856,359,72,11,2);
wing(859,293,32,13,2,0,'acad',true);wing(833,392,46,43,2,0,'acad',true);wing(835,421,13,15,2);
bridge(791,302,811,302,6,5.5);bridge(799,364,812,364,7,5.5);bridge(888,319,951,319,6,5.4);
wing(944,331,54,16,3);wing(926,355,16,32,3);wing(965,355,14,32,3);wing(945,366,12,52,2);
wing(1007,357,50,78,1,0,'shed',false,6.2);wing(875,419,39,54,1,0,'shed',false,5.5);
wing(1015,598,10,17,1,0,'villa');wing(966,406,11,10,1,8,'shed');
batch(redRoof,875,419,40,55,.32,6.17);batch(deep,875,419,3,33,.22,6.51);
wing(1108,390,54,78,3,0,'ivory');wing(1078,391,6,17,2);wing(1139,391,8,15,2);
batch(slab,1108,390,55,79,.34,11.84);
wing(1238,433,143,44,3,28,'hostel');
for(const side of [-1,1])batch(offWhite,...local(1238,433,28*D2R,0,side*11.5),146,23.3,.25,11.47,28*D2R,null,side*.154);
bridge(798,402,798,453,5,4.2);
wing(798,486,17,70,3);wing(772,463,25,22,3);wing(772,509,26,22,3);wing(749,487,20,20,2);wing(819,467,25,32,2,0,'hall');wing(819,502,25,30,2,0,'hall');
wing(797,571,10,77,2);for(const y of [552,588])wing(818,y,31,34,2,0,'hall');
bridge(777,552,777,607,4,4.4);bridge(798,518,798,535,6,4.3);
wing(1041,602,41,37,2,0,'villa');wing(1080,609,36,30,1,0,'shed');
// Residence courts, dining hall, plaza and amphitheatre.
around(560,560,146,72,12,4,0);wing(542,560,14,48,4,0,'hostel');wing(583,560,12,48,4,0,'hostel');wing(508,560,10,39,2,0,'hostel');
wing(414,565,31,34,2,0,'villa');wing(385,682,82,24,2);wing(385,665,34,10,2);wing(386,704,36,20,2);wing(424,697,15,20,1);
wing(608,670,30,65,2,0,'hall',true);wing(575,671,36,39,2,0,'hall');wing(596,638,15,11,2);
wing(693,641,40,17,1,0,'villa');wing(691,700,39,15,1,0,'villa');
{const p=plan(744,668);
 for(let i=0;i<7;i++){let row=sector(34.6+i*1.04,35.66+i*1.04,-.56,.68,0,.19+i*.24,i%3===0?stoneEdge:slab);row.position.copy(p);row.rotation.order='YXZ';row.rotation.y=ROT}
 batch(redRoof,740,668,9,37,.3);batch(slab,740,668,10,37,.13,.3)}
// Recessed courts, diagonal hostel wings and south annex.

function diamond(x,y,extension){
 for(let s of [-1,1]){
  wing(x,y+s*55.5,123,12,3,0,'hostel');
  for(let t of [-1,1])wing(x+s*55.5,y+t*27.25,12,44.5,3,0,'hostel');
  for(let offset of [38,55.5]){
   let u=x+s*offset;
   batch(masonry,u,y,13,10,6.68,3.4,0,tones[1]);
   batch(stoneEdge,u,y,14,10.6,.21,3.19);
   batch(slab,u,y,13.4,10.5,.16,10.08);
   for(let side of [-1,1])for(let floor of [4.3,7.5])
    batch(windowM,u+side*6.54,y,.19,5,1.72,floor,0,windows[1]);
  }
 }
 for(let j=0;j<4;j++){let a=j*PI/2;wing(...local(x,y,a,23,23),38,18,3,j*90-45,'hostel');if(j%2)wing(...local(x,y,a,38,0),13,14,3,j*90,'hostel');else batch(slab,x+Math.cos(a)*46,y,10,7,.32,3.24)}
 if(extension){wing(x,y+91,124,14,3,0,'hostel');for(let k of [-55,55])wing(x+k,y+73,13,23,3,0,'hostel');wing(x,y+103,14,10,2,0,'hostel')}
}
diamond(570,844,true);diamond(751,844,false);
for(let z=855;z<904;z+=7)for(let x of [648,661]){batch(tin,x,z,6.8,6.4,.13,2.47,0,null,.13);post(x,z,.1,2.5)}
for(const y of [668,709])wing(986,y,97,18,8,0,'tower');
wing(1023,688,19,23,8,0,'tower');wing(986,688,14,23,8,0,'tower');wing(948,688,11,23,7,0,'tower');
for(const x of [941,971,1000,1030])for(const y of [659,718])batch(masonry,x,y,4.3,3.5,27.7,0,0,tones[3]);
for(let i=0;i<6;i++)post(954+i*12,668,1.1,1.8,27.13,offWhite);
wing(857,733,12,25,1,0,'shed');wing(870,779,21,43,1,0,'villa');wing(879,809,30,12,1,0,'shed');
// Faculty quarters and service apartments.
for(const [x,y] of [[357,859],[418,859],[434,999],[356,1043],[414,1042],[390,1103]]){
 wing(x,y,41,12,3,0,'villa');wing(x-11,y-10,13,9,3,0,'villa');wing(x+11,y+10,13,9,3,0,'villa')
}
for(let [x,y] of [[595,1161],[588,1175],[621,1172]])wing(x,y,23,12,3,27,'villa');
wing(688,975,25,12,1,0,'villa');wing(695,988,11,14,1,0,'villa');
wing(658,1045,34,49,1,0,'shed',false,8.7);wing(650,1012,62,16,2);
for(let i=0;i<8;i++)batch(offWhite,658,1022+i*6.4,34.6,.55,.16,9.38);
for(let i=0;i<3;i++)wing(499+i*6,1230-i*13,32,11,3,26,'villa');
for(let s of [-1,1])around(...local(671,1395,.445,0,s*37),67,70,15,6,25.5);
wing(634,1377,14,145,6,25.5,'tower',false,3.24);wing(609,1358,11,10,1,25,'villa');
wing(476,1467,25,18,1,25,'shed');wing(482,1536,46,25,1,25,'shed');
wing(302,1358,39,72,1,26,'shed');for(let i=-2;i<=2;i++)batch(slab,...local(302,1358,.454,0,i*13),39,3,.45,4.36,.454);
// International Centre. The stepped east facade is aligned to the circular forecourt.
wing(213,1126,58,285,5,0,'ivory');wing(127,1256,114,55,5,0,'ivory');
wing(251,1144,18,245,4,0,'ivory');wing(222,1283,76,28,4,0,'ivory');
wing(213,974,57,19,5,0,'ivory');
for(let i=0;i<7;i++){batch(tin,227,1024+i*29,24,18,.42,19.35);if(i!==3)batch(offWhite,260,1027+i*38,4,4,14,0)}
for(let s of [-1,1]){for(let i=0;i<18;i++)batch(stoneEdge,213+s*29,1004+15*i,1.52,2.08,18.8,.06)}
{const p=plan(262,894);for(let i=0;i<4;i++){const r=sector(15+i*1.12,16.16+i*1.12,0,2*PI,0,.5+i*.39,slab);r.position.copy(p)}
for(let j=0;j<24;j++){const a=j*PI/12;post(262+36*Math.cos(a),894+36*Math.sin(a),.46,5.7,0,stoneEdge)}
let rim=sector(18.6,20.3,0,2*PI,5.65,.65,stoneEdge);rim.position.x=p.x;rim.position.z=p.z}
bridge(262,933,262,982,8,4.4);
// Gate spans across the road, perpendicular to the entrance avenue.
for(let i=0;i<11;i++){let v=i/11;batch(masonry,677+27*v,152+75*v,1.6,6,2.25,0,-.34,tones[1]);batch(stoneEdge,678+27*v,152+75*v,3,1.6,2.6,0,-.34)}

for(let [x,y] of [[495,982],[590,982],[495,1120],[590,1120],[88,1413],[290,1494],[-59,1593],[179,1735]]){post(x,y,.16,12,0,metal);batch(tin,x,y,3,.8,1.1,11.7)}
for(let y of [-1,1]){let p=local(192,1604,.46,0,y*99);for(let j of [-1,1])post(...local(...p,.46,j*7.1,0),.075,2.52,0,offWhite);batch(offWhite,...p,14.45,.3,.14,2.45,.46)}
// Landscape. Ground paint is generated locally so no satellite tiles are distributed.
const mapO=[-440,-140],mapL=2112;

function inSite(x,y){let yes=false;for(let i=0,j=outside.length-1;i<outside.length;j=i++){const [ax,ay]=outside[i],[bx,by]=outside[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)yes=!yes}return yes}

function roadDist(x,y,lines,limit){for(const r of lines)for(let i=1;i<r.length;i++){
 const [a,b]=r[i-1],[c,d]=r[i];
 if(x<Math.min(a,c)-limit||x>Math.max(a,c)+limit||y<Math.min(b,d)-limit||y>Math.max(b,d)+limit)continue;
 const dx=c-a,dy=d-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));if((x-a-t*dx)**2+(y-b-t*dy)**2<limit*limit)return true}return false}

function vacant(x,y,r){
 for(let p of stops){let a=heading(p,p.slice(2)),u=x-p[0],v=y-p[1],d=u*Math.cos(a)+v*Math.sin(a);if(d>-4&&d<Math.min(48,dist2d(p,p.slice(2)))&&Math.abs(v*Math.cos(a)-u*Math.sin(a))<r+3.6)return false}
 if((x>697&&x<854&&y>1286&&y<1472)||(x>578&&x<730&&y>627&&y<712)||(x>504&&x<818&&y>778&&y<908)||(x>674&&x<829&&y>461&&y<610))return false;
 if(!inSite(x,y)||Math.hypot(x-715,y-328)<74||Math.hypot(x-658,y-271)<27||Math.hypot(x-258,y-894)<40||(x>723&&x<827&&y>611&&y<731)||Math.hypot(x-929,y-680)<17||roadDist(x,y,[highway],18))return false;
 if(Math.hypot(x-50,y-1533)<119||(x>490&&x<596&&y>980&&y<1126)||(x>61&&x<297&&y>1290&&y<1465))return false;
 const [u,v]=local(0,0,-.46,x-192,y-1604);if(Math.abs(u)<89&&Math.abs(v)<130)return false;
 if(roadDist(x,y,routes,5+r)||roadDist(x,y,walks,2+r)||roadDist(x,y,paths,2.6+r))return false;
 for(const [a,b,w,d,t] of blocked){let [u,v]=local(0,0,-t,x-a,y-b);if(Math.abs(u)<w+r&&Math.abs(v)<d+r)return false}
 return true
}
const groveColors=['#354a24','#55642b','#566e37','#687637','#3d572c','#4f6536','#6b743b','#788346','#5c733c','#50602c','#415731'].map(lin);

function grove(x,y,s){if(!vacant(x,y,s*2.5))return;woods.push([x,y,s,groveColors[Math.floor(rnd()*groveColors.length)]])}
for(let i=0;i<4750;i++){
 let x=-235+rnd()*1560,y=rnd()*1800,near=roadDist(x,y,routes,24)||roadDist(x,y,[outside],42);
 if(!near&&(((x>850&&y>1260)||(x>308&&y>1450)||(x>850&&y<610)||(x<337&&y>862)||(x>536&&x<698&&y<415))?rnd()>.15:rnd()>.66))continue;
 grove(x,y,.91+rnd()*1.13)
}
for(const line of [...routes,outside.concat([outside[0]])])for(let j=1;j<line.length;j++){
 let [x,y]=line[j-1],[X,Y]=line[j],dx=X-x,dy=Y-y,d=Math.hypot(dx,dy);
 for(let k=7;k<d;k+=13+rnd()*7)for(let side of [-1,1]){
 let a=x+dx*k/d-dy/d*side*11,b=y+dy*k/d+dx/d*side*11;
 if(rnd()>.18)grove(a+rnd()*3,b+rnd()*3,.88+rnd()*.76)
 }}
for(let i=0;i<7;i++)for(let j=0;j<5;j++)grove(718+i*13+j*3,1103+j*16+i*4,.83);
for(let [x,y] of [[641,341],[635,307],[614,363],[597,323],[618,276],[647,221],[669,236],[706,250],[743,237],[768,222],[750,427],[679,453],[571,400],[641,451],[703,485],[931,405],[896,474],[691,546],[622,467]]){let p=plan(x,y);tree(p.x,p.z,1.2+.6*rnd())}
// Replace scattered trees around the approach with planted rows.
for(let i=woods.length-1;i>=0;i--){
 const [x,z]=entryLocal(...woods[i]);
 if(x<12&&x>-68&&z>-42&&z<55)woods.splice(i,1)
}
await loader?.step(51);
const updateEntrance=window.buildEntrance({
 T,scene,at:entryAt,plan,S,ROT,angle:entryAngle,obstacle,tex,lin,woods,groveColors,blobGeos
});
const district=window.buildDistricts({T,S,ROT,M,PI,local,plan,batch,post,join,obstacle,roadDist,
 routes,walks,cityPaths,outside,woods,blocked,entryLocal,tex,lin,inst,add,tones,masonry,windowM,
 stoneEdge,shadeM,slab,metal,tin,offWhite,deep,redRoof,cream,cool,pv,heading,dist2d,scene});
const crowns=[],stems=[];
for(let [x,y,s,c] of woods){
 const p=plan(x,y),h=3.53*s,r=2.73*s;stems.push([p.x,p.z,h,s]);
 for(let j=0;j<4;j++){let a=j*2.094+x;
 crowns.push([p.x+(j===3?0:r*.52*Math.cos(a)),h+(j===3?r*.48:(rnd()-.5)*r*.46),p.z+(j===3?0:r*.52*Math.sin(a)),r*(.62+rnd()*.31),c.clone().multiplyScalar(.8+rnd()*.47)])}
}
// Use clustered branch tips close to the viewer, with a cheaper canopy
// beyond them. A separate generator preserves tree positions and routing.
let detailSeed=51963;

function sampleDetail(){
 detailSeed=(Math.imul(1664525,detailSeed)+1013904223)>>>0;
 return detailSeed/4294967296;
}
const tips=[],limbs=[];
for(const [x,y,s,col] of woods){
 const p=plan(x,y);
 for(let j=0;j<3;j++){
  const a=x+j*PI*2/3,dx=Math.cos(a),dz=Math.sin(a);
  limbs.push([p.x,p.z,a,s]);
  for(let k=0;k<3;k++){
   const theta=a+(k-1)*.68,r=(2.6+sampleDetail()*.46)*s;
   tips.push([p.x+r*Math.cos(theta),s*(3.26+sampleDetail()*1.6),p.z+r*Math.sin(theta),theta,s*(1.99+sampleDetail()*.65),col]);
  }
 }
}
const fringe=inst(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({
 map:leafTex,alphaTest:.39,side:T.DoubleSide,roughness:.92
}),tips,(o,[x,y,z,a,s])=>{
 o.position.set(x,y,z);
 o.rotation.set(-.46,PI/2-a,a*.62,'YXZ');
 o.scale.set(s,s*.94,1)
},q=>q[5].clone().multiplyScalar(1.42));
fringe.castShadow=false;
const forks=inst(new T.CylinderGeometry(.046,.142,1,6),trunkM,limbs,(o,[x,z,a,s])=>{
 o.position.set(x+.58*s*Math.cos(a),2.70*s,z+.58*s*Math.sin(a));
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a),1.4,Math.sin(a)).normalize());
 o.scale.set(s,2.04*s,s)
});
forks.castShadow=false;

const geoLeaf=new T.IcosahedronGeometry(1,1);
const crownPoint=new T.Vector3();
for(let i=0;i<geoLeaf.attributes.position.count;i++){
 const attr=geoLeaf.attributes.position;
 const v=crownPoint.fromBufferAttribute(attr,i);
 const d=1+.13*Math.sin(6*v.x+3*v.z)*Math.cos(v.y*5+v.x*4)+.065*Math.sin(11*v.z+v.y);
 attr.setXYZ(i,v.x*d,v.y*d,v.z*d);
 geoLeaf.attributes.normal.setXYZ(i,v.x,v.y,v.z);
}

leafM.map=tex(256,128,(g,w,h)=>{
 g.fillStyle='#f1f1ed';g.fillRect(0,0,w,h);
 let state=399;function randomLeaf(){return ((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296}
 for(let i=0;i<3300;i++){
  g.fillStyle=['#54623238','#68724f48','#fffff178','#faffde86'][i%4];
  g.beginPath();g.arc(w*randomLeaf(),h*randomLeaf(),1+randomLeaf()*(i<700?5:1.7),0,2*PI);g.fill()
 }
});
// Each of the thousands of crowns uses the same non-indexed polyhedron.
 // Share identical vertices without merging UV seams or changing the silhouette.
{
 const ids=new Map(),indices=[],attrs=Object.entries(geoLeaf.attributes);
 const arrays=attrs.map(()=>[]);
 for(let i=0;i<geoLeaf.attributes.position.count;i++){
  const values=attrs.map(([,a])=>a.array.subarray(i*a.itemSize,(i+1)*a.itemSize));
  const key=values.join('|');
  if(!ids.has(key)){
   ids.set(key,ids.size);
   values.forEach((v,j)=>arrays[j].push(...v))
  }
  indices.push(ids.get(key))
 }
 attrs.forEach(([name,a],j)=>geoLeaf.setAttribute(name,new T.Float32BufferAttribute(arrays[j],a.itemSize)));
 geoLeaf.setIndex(indices)
}
const crownBatch=inst(geoLeaf,leafM,crowns,(d,[x,y,z,r])=>{d.position.set(x,y,z);d.scale.set(r,r*.86,r*1.02);d.rotation.y=x},p=>p[4]);
inst(new T.CylinderGeometry(.12,.25,1,6),trunkM,stems,(o,[x,z,h,r])=>{o.position.set(x,h/2,z);o.scale.set(r,h,r)}).castShadow=false;
await loader?.step(59);
const fieldTex=tex(4096,4096,(g,w,h)=>{
 g.fillStyle='#998860';g.fillRect(0,0,w,h);blot(g,w,h,1400,15,210,['166,135,95','122,110,72','182,164,119','133,133,80'],.52);
 g.save();g.scale(w/mapL,h/mapL);g.translate(-mapO[0],-mapO[1]);
 function stroke(r,color,n,close=false,fill=false){g.beginPath();for(let [x,y]of r)g.lineTo(x,y);if(close)g.closePath();g.lineJoin=g.lineCap='round';if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=n;g.stroke()}}
 function area(r,c){stroke(r,c,0,true,true)}
 function blotch(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function turn(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
 // Cropland, dusty tracks and roadside clearing opposite the college.
 area([[263,-138],[409,-125],[500,-56],[478,7],[404,38],[273,-35]],'#80824b');
 area([[405,-32],[506,4],[467,76],[427,113],[336,66]],'#b7945c');
 stroke([[398,-68],[425,-36],[515,-9],[566,-21],[609,-77],[681,-56],[790,28]],'#c3a477',7);
 stroke(highway,'#c0ae87',29);stroke(highway,'#676663',14);
 area(outside,'#818654');g.save();g.clip();blot(g,1440,1850,1800,8,86,['66,94,47','113,124,67','159,133,83','155,149,93','111,116,63'],.63);
 area([[710,146],[606,205],[589,303],[597,395],[646,383],[687,257]],'#7d894d');
 area([[661,449],[734,451],[725,604],[658,598]],'#828c4a');
 area([[738,619],[812,620],[830,650],[823,700],[796,726],[738,722]],'#9b8658');
 area([[852,456],[945,453],[956,529],[854,601]],'#788449');
 area([[309,750],[439,749],[443,811],[290,811]],'#718449');
 area([[690,1088],[739,1049],[836,1088],[818,1235],[668,1207]],'#a58658');
 area([[739,1307],[850,1332],[861,1469],[724,1491],[690,1463]],'#ac8e63');
 area([[299,455],[474,415],[477,440],[330,468]],'#88764e');
 for(let [x,y,w,d,a] of [[553,484,137,29,0],[936,563,86,30,-.62],[894,689,83,26,0],[882,248,38,58,0],[708,994,70,43,0],[606,1213,68,18,.445],[649,747,76,24,0]]){
  turn(x,y,a,()=>{g.fillStyle='#a6977c';g.fillRect(-w/2,-d/2,w,d);g.fillStyle='#c9b897';for(let i=0;i<w-4;i+=6)g.fillRect(i-w/2+3,-d/2,.47,9)})
 }
 for(const [x,y,w,d,a] of blocked)turn(x,y,a,()=>{g.fillStyle='#ad956f';g.fillRect(-w-2,-d-2,2*w+4,2*d+4);g.fillStyle='rgba(54,33,23,.3)';g.fillRect(-w-1,-d-1,2*w+2,2*d+2)});
 district.ground(g,stroke,area,turn,blotch);
 for(const line of walks.concat(paths))stroke(line,'#c4ae8e',5.4);
 for(const [col,sz] of [['#ae9772',16],['#d8be97',12.6],['#585858',10]])for(const r of routes.slice(1))stroke(r,col,sz);
 stroke(approach.slice(3),'#d8c29d',24);stroke(approach.slice(3),'#777571',20);
 // Faded centre dashes along the wider stretches of the approach roads.
 g.save();g.setLineDash([4.3,5.6]);
 for(const road of [routes[1],routes[2]]){
  stroke(road,'rgba(248,239,208,.8)',.32)
 }
 g.restore();
 stroke([[660,128],[660,187],[661,242]],'#798040',3);
 blotch(660,273,29,'#c7af90');blotch(660,273,21,'#bca783');blotch(660,273,12,'#ddbe97');
 blotch(262,894,45,'#b4a88d');blotch(262,894,37,'#65645c');blotch(262,894,32,'#a88967');
 blotch(926,682,14,'#ceaa87');blotch(926,682,9,'#a58972');
 for(const x of [570,751]){turn(x,845,PI/4,()=>{g.fillStyle='#b29875';g.fillRect(-23,-23,46,46);g.fillStyle='#897756';g.fillRect(-14,-14,28,28)})}
 turn(653,668,PI/4,()=>{g.fillStyle='#e2ceab';g.fillRect(-17,-17,34,34);g.fillStyle='#807648';g.fillRect(-6,-6,12,12)});
 blotch(50,1533,109,'#768345');blotch(50,1533,103,'#879456');
 turn(50,1533,.52,()=>{g.strokeStyle='#e6e0ba';g.lineWidth=.76;g.beginPath();g.ellipse(0,0,100,104,0,0,PI*2);g.stroke();
  g.fillStyle='#bc9e70';g.fillRect(-6,-21,12,42);g.fillStyle='#dfd2ae';g.fillRect(-7,-17,14,1);g.fillRect(-7,16,14,1)});
 turn(192,1604,.46,()=>{g.fillStyle='#728446';g.fillRect(-72,-110,144,220);
  for(let j=0;j<12;j++){g.fillStyle=j%2?'#708246':'#77894d';g.fillRect(-60,-99+j*16.5,120,16.5)}
  g.strokeStyle='#e4ddbb';g.lineWidth=.73;g.strokeRect(-60,-99,120,198);g.strokeRect(-60,0,120,0);g.beginPath();g.arc(0,0,17,0,2*PI);g.stroke();
  for(let k of [-1,1]){g.strokeRect(-37,k*99,74,-k*31);g.strokeRect(-17,k*99,34,-k*10)}});
 for(let x of [524,560])turn(x,1019,0,()=>{g.fillStyle='#456c72';g.fillRect(-18,-32,36,64);g.fillStyle='#b06248';g.fillRect(-14,-27,28,54);g.strokeStyle='#f6e5ca';g.lineWidth=.48;g.strokeRect(-14,-27,28,54);g.strokeRect(-14,0,28,0);g.beginPath();g.arc(0,0,3.6,0,2*PI);g.stroke();for(let s of [-1,1]){g.fillStyle='#50767a';g.fillRect(-5,s*27,10,-s*11);g.strokeRect(-5,s*27,10,-s*11);g.beginPath();g.arc(0,s*23,12.4,s===1?PI:0,s===1?2*PI:PI);g.stroke()}});
 g.fillStyle='#5d8181';g.fillRect(504,1052,37,65);g.fillStyle='#bd9366';g.fillRect(541,1052,39,65);g.strokeStyle='#f3deb9';g.lineWidth=.65;for(let x of [508,546]){g.strokeRect(x,1058,28,52);g.strokeRect(x,1084,28,0)}
 district.finish(g,stroke,area,turn,blotch);
 for(const [x,y,s] of woods)shade(g,x,y,9*s,'27,38,17',.76);
 g.restore();stroke(outside,'#aa8e68',2,true);
 const strip=(pts,c,w)=>stroke(pts.map(([x,z])=>entryAt(x,z)),c,w/S);
 area([[-46,-24],[-1,-22],[-1,30],[-23,55],[-43,57]].map(p=>entryAt(...p)),'#c2a679');
 stroke(highway.slice(0,12),'#686865',14);
 g.save();g.setLineDash([5.2,7.4]);stroke(highway.slice(0,12),'#d6cbab',.28);g.restore();
 for(let i=-6;i<=6;i++)strip([[-47.4+i*.51,-4],[-47.4+i*.51,-2]],'#d2ceba',.25);
 for(let side of [-1,1]){
  strip([[-37,7*side],[-2,7*side]],'#868448',1.9);
  strip([[-29,13.6*side],[-1,13.6*side]],'#74793d',1.6)
 }
 area(apron,'#d8c4a5');
 for(let x=-40;x<-4;x+=5.6)strip([[x,-6.3],[x,6.3]],'#b7a38a',.07);
 strip([[.4,-4.4],[.4,4.4]],'#b19b80',2.7);
 strip([[6,0],[13,0]],'#838b46',2.05);
 stroke([[659,119],[660,162]],'#76844c',4.4);
 for(const [x,z,r] of woods)if(yInEntry(x,z))blotch(x,z,r*4.1,'rgba(66,58,27,.19)');
 function yInEntry(x,y){return y<93&&x>450&&x<637}
 g.restore();grain(g,w,h,160000,.23,2.5);
 // Show the continuous outer terrain around the detailed campus inlay.
 g.save();g.scale(w/mapL,h/mapL);g.translate(-mapO[0],-mapO[1]);
 g.globalCompositeOperation='destination-in';g.beginPath();
 for(const polygon of [outside,[[-48,-57],[-48,68],[2,68],[2,-57]].reverse().map(p=>entryAt(...p))]){
  g.moveTo(...polygon[0]);for(const point of polygon.slice(1))g.lineTo(...point);g.closePath()
 }
 g.fillStyle='#fff';g.fill();g.restore()
});
await loader?.step(68);
const patch=new T.Mesh(new T.PlaneGeometry(mapL*S,mapL*S),M({map:fieldTex,roughness:1,alphaTest:.48}));
patch.rotation.order='YXZ';patch.rotation.y=ROT;patch.rotation.x=-PI/2;patch.position.copy(plan(mapO[0]+mapL/2,mapO[1]+mapL/2,-.018));add(patch,false);
for(const [mat,items] of batches){
 const obj=inst(new T.BoxGeometry(1,1,1),mat,items,(o,[x,y,w,d,h,b,a,c,t])=>{o.position.copy(plan(x,y,b+h/2));o.scale.set(w*S,h,d*S);o.rotation.set(t,ROT-a,0,'YXZ')},mat===masonry||mat===windowM?p=>p[7]||lin('#ffffff'):null);
 if(mat===windowM||mat===deep||mat===pv)obj.castShadow=false
}
for(const m of new Set(cones.map(p=>p[5]))){const list=cones.filter(p=>p[5]===m);inst(new T.CylinderGeometry(1,1,1,12),m,list,(o,[x,y,r,h,b])=>{o.position.copy(plan(x,y,b+h/2));o.scale.set(r,h,r)})}
inst(new T.CylinderGeometry(.16,.3,1,8),trunkM,trunks,(d,[x,z,s,h])=>{d.position.set(x,h/2,z);d.scale.set(s,h,s)});
inst(new T.CylinderGeometry(.06,.14,1,6),trunkM,branches,(d,[x,y,z,a,tilt,len,s])=>{const dir=new T.Vector3(Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt));d.position.set(x,y,z).addScaledVector(dir,len/2);d.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);d.scale.set(s,len,s)});
inst(blobGeos[1],hedgeM,cores,(d,[x,y,z,r,ry])=>{d.position.set(x,y,z);d.scale.set(r,ry,r)},()=>lin('#2f3f1f').multiplyScalar(.9+rnd()*.3));
{const cardMat=new T.MeshStandardMaterial({map:leafTex,alphaTest:.42,side:T.DoubleSide,roughness:.75});
 const im=inst(new T.PlaneGeometry(1,1),cardMat,cards,(d,[x,y,z,nx,ny,nz,sz,roll])=>{d.position.set(x,y,z);d.lookAt(x+nx,y+ny,z+nz);d.rotateZ(roll);d.scale.set(sz,sz,1)},(c)=>c[8]);
 im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafTex,alphaTest:.42})}
buildObstacles();
// Detail at walking scale. Edges, pavers and lamp standards follow the same lines as the map.
const streets=new T.Group();scene.add(streets);streets.visible=false;

function streetBatch(g,m,items,fn){if(!items.length)return;const o=inst(g,m,items,fn);streets.add(o);return o}
const paving=[],poles=[],zebras=[];
const crossingRoutes=routes.map((_,li)=>routes.filter((_,idx)=>idx!==li));
for(let [li,l] of [approach,...routes.slice(1)].entries())for(let j=li===0?5:1;j<l.length;j++){
 let a=l[j-1],b=l[j],len=dist2d(a,b),t=heading(a,b),wide=li===0?10.6:5.3;
 function sidePoint(i,d){return local(a[0],a[1],t,i,d)}
 for(let side of [-1,1]){
  const n=Math.floor(len/3.2);
  for(let i=0;i<n;i++){
   let q=sidePoint((i+.5)*len/n,side*wide);
   if(!clearAt(...q,.4)||roadDist(...q,crossingRoutes[li],5.5)||roadDist(...q,walks,2.4))continue;
   paving.push([...q,t,len/n-.06])
  }
 }
 if(len>42)for(let i=24;i<len-6;i+=55){
  let q=sidePoint(i,((li+j+Math.floor(i/55))%2?1:-1)*(wide+2.3));
  if(!clearAt(...q,1.3)||roadDist(...q,routes,6)||roadDist(...q,walks,3))continue;poles.push(q);disc(...q,.22)
 }
}
for(let [x,y,a] of [[654,747,0],[469,745,0],[716,747,0],[576,966,0],[493,605,0],[844,670,PI/2],[452,542,PI/2],[853,637,-.77],[584,1194,.47],[463,1028,PI/2]]){
 for(let i=-3;i<=3;i++)zebras.push([...local(x,y,a,0,i*1.34),a])
}
const edgeGeo=new T.BoxGeometry(1,1,1);
streetBatch(edgeGeo,stoneEdge,paving,(o,[x,y,a,len])=>{o.position.copy(plan(x,y,.018));o.scale.set(len*S,.095,.23);o.rotation.y=ROT-a});
streetBatch(edgeGeo,offWhite,zebras,(o,[x,y,a])=>{o.position.copy(plan(x,y,-.004));o.scale.set(2.25,.014,.33);o.rotation.y=ROT-a}).castShadow=false;
const coal=M({color:0x3b3634}),ivoryGlass=M({color:0xffedcc,emissive:0xffc88a,emissiveIntensity:.73});
for(let [r,d,h,b,m] of [[.054,.082,3.4,0,coal],[.134,.165,.42,0,coal],[.21,.14,.4,3.37,ivoryGlass],[.075,.3,.17,3.77,coal],[.21,.1,.09,3.3,coal]])
 streetBatch(new T.CylinderGeometry(r,d,h,8),m,poles,(o,[x,y])=>o.position.copy(plan(x,y,b+h*.5)));
// Use the same site texture for the plan-scale color, then add fine aggregate,
// grass and pale kerb dust in ground coordinates as the camera approaches.
patch.material.onBeforeCompile=sh=>{
 sh.uniforms.detail={value:detailTex};
 sh.uniforms.turf={value:grassTex};
 sh.uniforms.tar={value:asphaltTex};
 sh.fragmentShader='uniform sampler2D detail, turf, tar;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec3 baseTint=diffuseColor.rgb;
  float pavingMask=smoothstep(.052,.13,baseTint.r-baseTint.g)*smoothstep(.205,.4,baseTint.g);
  vec2 flags=vUv*vec2(3627.,5672.);
  float detailFade=1.-smoothstep(.08,.47,max(fwidth(flags.x),fwidth(flags.y)));
  flags.x+=.5*mod(floor(flags.y),2.);
  float mortar=smoothstep(.432,.5,max(abs(fract(flags.x)-.5),abs(fract(flags.y)-.5)));
  diffuseColor.rgb*=1.-pavingMask*detailFade*mortar*.28;
  vec2 xy=vUv*1124.43;
  float blades=smoothstep(.002,.045,baseTint.g-baseTint.r);
  float roadMask=(1.-smoothstep(.012,.042,abs(baseTint.r-baseTint.g)))*(1.-smoothstep(.15,.24,baseTint.r));
  vec3 lawn=texture2D(turf,xy*.36).rgb;
  float stoneDust=texture2D(detail,xy*.14).r;
  float aggregate=texture2D(tar,xy*.21).r;
  float coarse=texture2D(detail,xy*.019).r;
  diffuseColor.rgb*=.59+.53*stoneDust+.29*coarse;
  diffuseColor.rgb*=mix(vec3(1.),.4+.6*lawn*vec3(2.68,2.19,4.5),blades);
  diffuseColor.rgb*=mix(1.,.5+1.7*aggregate+.4*(coarse-.5),roadMask);
 `);
};

// Staggered sandstone courses with distance-filtered mortar and rain weathering.
masonry.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 wallP; varying vec3 wallN; varying float baseY;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  wallP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  wallN=normal;
  baseY=wallP.y+instanceMatrix[3].y;`);
 sh.fragmentShader='varying vec3 wallP; varying vec3 wallN; varying float baseY;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float span=wallP.x*abs(wallN.z)+wallP.z*abs(wallN.x);
  vec2 bricks=vec2(span,baseY)*vec2(1.98,4.72);
  vec2 wd=fwidth(bricks);
  bricks.x+=mod(floor(bricks.y),2.)*.5;
  vec2 div=abs(fract(bricks)-.5);
  float seam=max(smoothstep(.466,.5,div.y),smoothstep(.483,.5,div.x));
  float fade=(1.-smoothstep(.10,.75,max(wd.x,wd.y)))*(1.-abs(wallN.y));
  float v=fract(sin(dot(floor(bricks),vec2(32.14,16.6)))*1242.45);
  float rain=.5+.3*sin(span*4.+baseY*.19)+.2*sin(span*11.);
  float variation=sin(span*.61+baseY*.33)*cos(span*2.3-baseY*.8);
  diffuseColor.rgb*=.98+.043*variation+.04*rain;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.81+.34*v)+vec3(.085,.066,.05)*seam,fade);
  diffuseColor.rgb*=mix(.65,.99,smoothstep(.04,1.45,baseY+.18*rain));`);
};

// View-dependent glazing. The reflected sky and tree line are analytic
// approximations, so no extra scene capture is needed while walking.
const skyReflection={value:new T.Color()};
windowM.onBeforeCompile=sh=>{
 sh.uniforms.skyReflection=skyReflection;
 sh.vertexShader='varying vec2 glassUV; varying vec3 glassPos, glassNormal;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec2 paneSize=vec2(length(instanceMatrix[0].xyz)*abs(normal.z)+length(instanceMatrix[2].xyz)*abs(normal.x),length(instanceMatrix[1].xyz));
  vec2 panes=max(vec2(1.),floor(paneSize/vec2(2.48,3.68)+.5));
  glassUV=uv*panes;
  glassPos=(instanceMatrix*vec4(position,1.)).xyz;
  glassNormal=normalize(mat3(instanceMatrix)*normal);`);
 sh.fragmentShader='uniform vec3 skyReflection; varying vec2 glassUV; varying vec3 glassPos, glassNormal;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 eye=normalize(glassPos-cameraPosition);
  vec3 refl=reflect(eye,glassNormal);
  float grazing=pow(1.-abs(dot(eye,glassNormal)),3.);
  // Interpolate before wrapping. Wrapping at the box vertices makes every
  // pane sample its frame. Fade thin dividers as they approach a pixel.
  vec2 pane=fract(glassUV);
  float detail=1.-smoothstep(.055,.36,max(fwidth(glassUV.x),fwidth(glassUV.y)));
  float edge=max(abs(pane.x-.5),abs(pane.y-.5));
  float bars=max(1.-smoothstep(.008,.025,abs(pane.x-.5)),1.-smoothstep(.008,.025,abs(pane.y-.76)));
  float horizon=.085*sin(refl.x*17.+refl.z*21.)+.04*cos(refl.z*75.);
  vec3 panorama=mix(vec3(.054,.072,.061),skyReflection,smoothstep(horizon-.07,horizon+.11,refl.y));
  float blinds=step(.098,diffuseColor.b)*(1.-smoothstep(.01,.06,fwidth(glassUV.y)))*step(.5,fract(pane.y*24.));
  float frame=detail*max(bars,smoothstep(.454,.492,edge));
  vec3 glass=diffuseColor.rgb*(.75+detail*(.22*pane.y+.15*blinds));
  diffuseColor.rgb=mix(glass,vec3(.028,.031,.032),frame);
  totalEmissiveRadiance+=panorama*(.072+.32*grazing)*(1.-frame);`);
};

// Hand-set, double-sided street name boards with their own posts.
const signs=[];
for(let i=0;i<stops.length;i++){
 if(i===0||i===20)continue;
 let [x,y,u,v]=stops[i],a=Math.atan2(v-y,u-x);
 for(let d of [9,13,17,21,25]){let q=local(x,y,a,d,i===24?-16:6.4);
  if(roadDist(...q,walks,4.5)||!clearAt(...q,2.2)||roadDist(...q,routes,5.8))continue;
  const m=new T.MeshStandardMaterial({map:tex(768,192,(g,w,h)=>{
    g.fillStyle='#702f20';g.fillRect(0,0,w,h);g.fillStyle='#f6e7c5';g.fillRect(0,0,16,h);
    g.font='bold 31px sans-serif';g.fillText('L N M I I T   /   J A I P U R',47,54);
    g.font='bold 74px sans-serif';g.fillText(shortNames[i],43,146,688)
  }),roughness:.88});
  let board=new T.Mesh(new T.BoxGeometry(3.35,.84,.09),m);board.position.copy(plan(...q,1.46));board.lookAt(plan(x,y,1.46));board.castShadow=true;streets.add(board);
  for(let t of [-2.2,2.2])signs.push(local(...q,a,0,t));
  obstacle(...q,.22,3.2,a);break
 }
}
streetBatch(new T.CylinderGeometry(.045,.05,1.15,8),coal,signs,(o,[x,y])=>o.position.copy(plan(x,y,.55)));
// An articulated walker. +Z points ahead in the character's local space.
const player=new T.Group(),sight=new T.Group();scene.add(player,camera);camera.add(sight);player.visible=sight.visible=false;
const pose=[],basicBall=new T.SphereGeometry(1,18,12),cubeShape=new T.BoxGeometry(1,1,1);
const palette={};
for(const [k,c] of Object.entries({ink:0x20232b,skin:0xf3ac7c,palm:0xffc190,tee:0xb9e5f1,blue:0x79aec9,pants:0x485a70,pocket:0x576c80,sole:0x92a6ae,shoe:0xfbf9ed,red:0xd83238,hair:0x753c27,tuft:0x985434,light:0xb86a3c,silver:0xdce6e8})){
 const b=lin('#'+c.toString(16).padStart(6,'0'));palette[k]=new T.MeshStandardMaterial({color:b,emissive:b.clone().multiplyScalar(.17),roughness:.85})
}
const group=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};

function limb(p,g,m,x,y,z,w,h,d){
 let o=new T.Mesh(g,palette[m]||m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;p.add(o);return o
}
const egg=(p,m,...a)=>limb(p,basicBall,m,...a),boxPart=(p,m,...a)=>limb(p,cubeShape,m,...a);
const tube=(p,m,r,s,h,x,y,z,d=1)=>limb(p,new T.CylinderGeometry(r,s,h,16),m,x,y,z,1,1,d);
const hips=group(player,0,.855,0),chest=group(hips,0,0,0),head=group(chest,0,.744,0);
egg(hips,'pants',0,-.018,0,.205,.128,.135);
tube(chest,'tee',.199,.234,.47,0,.213,0,.67);egg(chest,'tee',0,.394,0,.239,.117,.131);
tube(chest,'blue',.232,.236,.018,0,-.013,0,.68);tube(chest,'skin',.081,.074,.18,0,.507,0);
tube(chest,'ink',.108,.12,.038,0,.485,0,.92);
egg(head,'skin',0,.009,0,.224,.232,.209);
egg(head,'hair',0,.091,-.063,.248,.211,.208);
tube(head,'red',.253,.25,.081,0,.111,-.014,.984);
egg(head,'hair',0,.202,-.02,.25,.127,.235);
for(let i=0;i<14;i++){
 let a=i*PI/7,r=.205,b=group(head,r*Math.cos(a),.224+(i%3)*.011,r*Math.sin(a));
 b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a+.38),.38+(i%4)*.23,Math.sin(a+.38)).normalize());
 tube(b,i%3?'hair':'tuft',.004,.087,.21,0,.018,0,.78)
}
for(let i=-2;i<=2;i++){let g=group(head,i*.07,.295,-.02);g.rotation.z=-.65;tube(g,i%2?'tuft':'hair',0,.083,.153,0,0,0)}
for(let j of [-1,1]){
 egg(head,'skin',.217*j,-.038,.007,.045,.072,.038);
 limb(head,new T.TorusGeometry(.018,.006,6,16),'silver',.227*j,-.104,.025,1,1,1);
 let tails=group(head,j*.035,.105,-.245);tails.rotation.z=.46*j;tails.rotation.x=.6;tube(tails,'red',.024,.035,.16,0,-.07,0,.5)
}
// Use the supplied face as a texture on the curved front of the head.
// The guide is only visible on foot. An image failure must not block the tour.
const faceTex=tex(512,512,g=>{g.fillStyle='#f5b284';g.fillRect(0,0,512,512)});
const faceMesh=new T.Mesh(new T.SphereGeometry(.234,32,24,.51,2.12,.51,2.33),new T.MeshBasicMaterial({map:faceTex,alphaTest:.45}));faceMesh.position.set(0,.018,.007);head.add(faceMesh);

function hand(p,s){
 egg(p,'skin',0,0,0,.052,.074,.056);egg(p,'palm',-s*.034,-.003,.03,.031,.041,.037);
 for(let k=0;k<4;k++)egg(p,'palm',-s*.013,-.036,.045-k*.029,.034,.035,.019)
}
for(let s of [-1,1]){
 const thigh=group(hips,s*.104,0,0),shin=group(thigh,0,-.385,0),foot=group(shin,0,-.359,.023);
 tube(thigh,'pants',.112,.091,.388,0,-.185,0,1.09);egg(shin,'pants',0,.008,0,.094,.095,.097);
 boxPart(thigh,'pocket',.101*s,-.17,.008,.033,.136,.131);boxPart(thigh,'pants',.111*s,-.124,.009,.035,.044,.143);
 tube(shin,'pants',.09,.088,.336,0,-.156,0,1.08);egg(shin,'pants',0,-.272,0,.101,.081,.098);
 egg(foot,'sole',0,-.075,.036,.105,.037,.171);egg(foot,'shoe',0,-.035,.038,.1,.056,.164);
 egg(foot,'shoe',0,.007,-.005,.092,.077,.104);for(let j=0;j<3;j++)boxPart(foot,'sole',0,.038-j*.012,.05+j*.023,.112,.009,.011);
 const arm=group(chest,s*.211,.397,0),fore=group(arm,0,-.268,0);
 egg(arm,'tee',0,-.038,0,.087,.106,.09);tube(arm,'tee',.086,.086,.147,0,-.094,0);tube(arm,'blue',.087,.086,.018,0,-.164,0);
 tube(arm,'skin',.06,.052,.112,0,-.219,0);egg(fore,'skin',0,0,0,.052,.055,.054);
 tube(fore,'skin',.055,.039,.233,0,-.116,0);if(s===1)tube(fore,'ink',.047,.046,.046,0,-.2,0);
 hand(group(fore,0,-.27,0),s);
 const pov=group(sight,0,0,0);
 tube(pov,'skin',.05,.077,.328,0,-.202,0);egg(pov,'tee',0,-.308,0,.101,.092,.103);tube(pov,'blue',.084,.097,.027,0,-.265,0);
 if(s===-1)tube(pov,'ink',.055,.059,.055,0,-.093,0);
 let fist=group(pov,0,.005,0);fist.rotation.x=2.6;hand(fist,s);
 pov.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.renderOrder=4}});
 pose.push({s,thigh,shin,foot,arm,fore,pov})
}

function animatePlayer(x,y,a,phase,amt,follow,run){
 let p=plan(x,y,.01),bob=(1-Math.cos(phase*2))*.016*amt;
 player.position.copy(p);player.rotation.y=ROT+PI/2-a;player.visible=follow||pitch<-.61;head.visible=follow;sight.visible=!follow;
 hips.position.y=.855+bob;chest.rotation.y=Math.sin(phase)*.112*amt;head.rotation.y=-chest.rotation.y*.73;
 for(let {s,thigh,shin,foot,arm,fore,pov} of pose){
  arm.visible=follow;
  let swing=Math.sin(phase)*s*amt,bend=Math.max(0,-s*Math.cos(phase))*amt;
  thigh.rotation.x=-swing*(run?.72:.49)-.2*bend;shin.rotation.x=.07+bend*(run?1.12:.66);foot.rotation.x=-(thigh.rotation.x+shin.rotation.x)*.61;
  arm.rotation.x=swing*(run?.8:.49);arm.rotation.z=s*.119;fore.rotation.x=-.32-amt*(run?.87:.33)-.14*swing;
  const halfF=.54*Math.tan(camera.fov*D2R*.5),edge=Math.min(.385,halfF*camera.aspect*(camera.aspect<1?.57:.5));
  pov.position.set(s*(edge-.014*swing),-halfF+.027+.024*amt+swing*(run?.088:.066),-.54-.04*swing);
  pov.rotation.set(-1.29+.12*swing,.08*s,.61*s,'YXZ')
 }
}

await loader?.step(76);
const valley=LNRegion.build({T,tex,M,add,inst,plan,S,ROT,lin,highway,outside,detailTex});
await loader?.step(85);
/* ---------- surrounding campus blocks and distant hills ---------- */
// Layered dry ridgelines around the valley. Heights are illustrative.
// Anchor this backdrop to the eye to keep the walking fog from hiding it.
const ridges=new T.Group();
scene.add(ridges);
const ridgeMats=[];
for(let tier=0;tier<3;tier++){
 const geo=new T.BufferGeometry(),xyz=[],colors=[],indices=[];
 const radius=1810-tier*260;
 for(let j=0;j<=480;j++){
  const a=2*PI*j/480,b=a+1.46*tier;
  const roll=1.2+.61*Math.sin(4*b)+.35*Math.sin(9*b)+.12*Math.sin(21*b)+.09*Math.cos(44*b)+.059*Math.sin(98*b);
  const h=radius*(.008+(.053-.011*tier)*roll);
  for(let k=0;k<=4;k++){
   const t=k*.25,r=radius*(1-.12*t*(.86+.14*Math.sin(14*b)));
   xyz.push(r*Math.cos(a),h*(1-t)-t*36,r*Math.sin(a));
   const shade=.88+.065*Math.sin(23*b+2*t)+.04*Math.sin(58*b)+.04*Math.sin(139*b)-t*.12;
   colors.push(shade,shade,shade);
   const n=j*5+k;
   if(j&&k)indices.push(n-6,n-5,n,n-6,n,n-1)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false});
 ridgeMats.push(m);
 ridges.add(new T.Mesh(geo,m))
}


/* ---------- sky, cloud layers and natural light ---------- */
const sky=new T.Sky();sky.scale.setScalar(4000);
const skyU=sky.material.uniforms;
Object.assign(skyU,{
 skyGain:{value:.5},horizonTint:{value:new T.Color()},zenithTint:{value:new T.Color()},
 sunTint:{value:new T.Color()},clarity:{value:1}
});
// Sky.js assumes a stationary observer. Remove camera translation before
// evaluating scattering, so panning the map never moves the sun relative to shadows.
sky.material.fragmentShader=sky.material.fragmentShader
 .replace('vWorldPosition - cameraPos','vWorldPosition - cameraPosition')
 .replace('uniform vec3 up;',`uniform vec3 up,horizonTint,zenithTint,sunTint;
  uniform float skyGain,clarity;`)
 .replace('vec4( retColor, 1.0 )','vec4( retColor*skyGain, 1.0 )')
 .replace('#include <encodings_fragment>',`#include <encodings_fragment>
  // Match the display-space horizon to the distant terrain after tone mapping.
  float height=max(direction.y,0.);
  float rise=1.-exp(-height*3.2);
  vec3 air=mix(horizonTint,zenithTint,rise);
  float alignment=clamp(cosTheta,0.,1.);
  float forwardScatter=.22*pow(alignment,9.)+.38*pow(alignment,120.);
  vec3 skyColor=mix(air,gl_FragColor.rgb,clarity*(.1+.23*rise));
  skyColor+=sunTint*forwardScatter*clarity;
  // Dither before the first eight-bit buffer to avoid bands in sunset gradients.
  skyColor+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;
  skyColor=mix(skyColor,vec3(1.,.994,.942),sundisk*clarity);
  gl_FragColor.rgb=mix(horizonTint,skyColor,smoothstep(-.06,.025,direction.y));`);
scene.add(sky);
const cloudU={sunDir:skyU.sunPosition,sunTint:skyU.sunTint,clarity:skyU.clarity,
 lit:{value:new T.Color()},shade:{value:new T.Color()},cover:{value:.45},opacity:{value:1}};
const clouds=new T.Mesh(new T.SphereGeometry(2200,64,24,0,2*PI,0,PI/2),new T.ShaderMaterial({
 uniforms:cloudU,side:T.BackSide,transparent:true,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 sunDir,sunTint,lit,shade;uniform float cover,opacity,clarity;varying vec3 v;
  float hs(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
  }
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){
   float s=0.,a=.5;
   for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.61,-1.23,1.23,1.61)*p+vec2(1.7,9.2);a*=.5;}
   return s;
  }
  void main(){
   vec3 d=normalize(v);if(d.y<.005)discard;
   vec2 uv=d.xz/(d.y+.135)*vec2(1.6,2.1)+vec2(3.,7.);
   float n=fbm(uv);
   float m=smoothstep(1.-cover-.10,1.-cover+.20,n);
   float sunward=fbm(uv+normalize(sunDir.xz)*.085);
   float edge=clamp(.58+(n-sunward)*3.4-.69*(n-.4),0.,1.);
   float sd=clamp(dot(d,sunDir),0.,1.);
   vec3 c=mix(shade,lit,edge)+sunTint*clarity*(.13+.3*(1.-m))*pow(sd,7.);
   float veil=smoothstep(.39,.79,fbm(uv*vec2(.57,1.87)+17.));
   float a=(m+.21*veil*(1.-m))*smoothstep(.012,.19,d.y)*opacity;
   gl_FragColor=vec4(c,a);
  }`}));
scene.add(clouds);

const hemi=new T.HemisphereLight();scene.add(hemi);
const sun=new T.DirectionalLight();sun.castShadow=true;
const SM=Math.min(renderer.capabilities.maxTextureSize||3072,smallGPU?1024:2048);
sun.shadow.mapSize.set(SM,SM);
scene.add(sun);
const fill=new T.DirectionalLight();scene.add(fill);
const sunAt=(az,el)=>[Math.cos(az*D2R)*Math.cos(el*D2R),Math.sin(el*D2R),Math.sin(az*D2R)*Math.cos(el*D2R)];
// Sun is specified in sRGB and converted for illumination. The hemisphere and
// bounce values are linear light, while sky and haze are display colours.
const LIGHTS={
 noon:{
  sun:sunAt(1,52),direct:0xfff3df,power:1.37,softness:1.25,
  upper:0xadcdf7,lower:0xa79480,ambient:.85,bounce:0xa7caef,fill:.14,
  sky:[3.1,1.6,.004,.79,.43],zenith:0x337ec4,horizon:0xd3e1e9,clarity:1,
  cloud:[.40,0xfffdf4,0xa3b5cb,.93],haze:0xc2d4df,visibility:435,
  exposure:.74,lamp:0,bloom:.055,ao:.69,
  grade:[.88,.105,.056],shadows:[.008,.021,.035],highlights:[.012,.008,-.008]
 },
 gold:{
  sun:sunAt(43,13),direct:0xffb263,power:2.07,softness:1.7,
  upper:0x9dadd7,lower:0x94766c,ambient:.82,bounce:0x9fb8ec,fill:.16,
  sky:[6,1.9,.006,.79,.37],zenith:0x627eae,horizon:0xffc797,clarity:.96,
  cloud:[.47,0xffd9a5,0x916e80,.88],haze:0xeac09f,visibility:368,
  exposure:.79,lamp:.68,bloom:.116,ao:.61,
  grade:[.87,.13,.082],shadows:[.014,.023,.049],highlights:[.052,.019,-.033]
 },
 grey:{
  sun:sunAt(30,55),direct:0xe9f2ff,power:.34,softness:3.2,
  upper:0xc7d6e6,lower:0x827468,ambient:1.07,bounce:0xc0cfde,fill:.12,
  sky:[15,.8,.009,.7,.43],zenith:0x96a7ba,horizon:0xe2e5e6,clarity:.06,
  cloud:[.83,0xe1e5ea,0x8593a6,.97],haze:0xc3cdd5,visibility:282,
  exposure:.87,lamp:.31,bloom:.036,ao:.82,
  grade:[.85,.125,.057],shadows:[.01,.018,.028],highlights:[.006,.006,.003]
 }
};
function setLight(k){
 const L=LIGHTS[k];
 activeLight=k;
 sun.position.set(...L.sun).multiplyScalar(220);
 sun.color.set(L.direct).convertSRGBToLinear();sun.intensity=L.power;
 sun.shadow.radius=L.softness;
 hemi.color.set(L.upper);hemi.groundColor.set(L.lower);hemi.intensity=L.ambient;
 fill.color.set(L.bounce);fill.position.set(-L.sun[0],.55,-L.sun[2]);fill.intensity=L.fill;
 const u=skyU;
 [u.turbidity.value,u.rayleigh.value,u.mieCoefficient.value,u.mieDirectionalG.value,u.skyGain.value]=L.sky;
 u.sunPosition.value.set(...L.sun);u.horizonTint.value.set(L.horizon);
 u.zenithTint.value.set(L.zenith);u.sunTint.value.copy(sun.color);u.clarity.value=L.clarity;
 const [cover,lit,shade,opacity]=L.cloud;
 cloudU.cover.value=cover;cloudU.lit.value.set(lit);cloudU.shade.value.set(shade);cloudU.opacity.value=opacity;
 skyReflection.value.set(L.horizon).convertSRGBToLinear();
 ridgeMats.forEach((m,i)=>m.color.copy(skyReflection.value).lerp(lin('#4c5756'),.23+i*.18));
 ivoryGlass.emissiveIntensity=L.lamp*.58;
 scene.fog.color.set(L.haze);document.body.style.background='#'+scene.fog.color.getHexString();
 setLamps(L.lamp);renderer.toneMappingExposure=L.exposure;
 grade.uniforms.look.value.fromArray(L.grade);
 grade.uniforms.shadows.value.fromArray(L.shadows);
 grade.uniforms.highlights.value.fromArray(L.highlights);
 POST.ao=walking?0:L.ao;POST.bloom=walking?0:L.bloom;
 shadowCenter=null;renderer.shadowMap.needsUpdate=true;
 press(['l-noon','l-gold','l-grey'],'l-'+k)
}

/* ---------- post-processing: SSAO, bloom, depth of field, FXAA, grading ---------- */
const POST={ao:0,bloom:0,aperture:0,focus:15};
const qCam=new T.OrthographicCamera(-1,1,1,-1,0,1),qScene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));qCam.position.z=.5;quad.frustumCulled=false;qScene.add(quad);
const mkRT=(o={})=>new T.WebGLRenderTarget(1,1,Object.assign({minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false},o));
const beautyRT=mkRT({depthBuffer:true});beautyRT.texture.encoding=T.sRGBEncoding;beautyRT.depthTexture=new T.DepthTexture();beautyRT.depthTexture.type=T.UnsignedIntType;
const aoA=mkRT(),aoB=mkRT(),blA=mkRT(),blB=mkRT(),compRT=mkRT(),fxRT=mkRT();
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LINZ='uniform float near,far;float linZ(float d){return (2.*near*far)/(far+near-(d*2.-1.)*(far-near));}';
const SM_=(u,fs)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false});
const U=()=>({near:{value:camera.near},far:{value:camera.far}});
const aoMat=SM_({tDepth:{value:beautyRT.depthTexture},proj:{value:new T.Matrix4()},projInv:{value:new T.Matrix4()},res:{value:new T.Vector2()}},`
  uniform highp sampler2D tDepth;
  uniform mat4 proj,projInv;uniform vec2 res;varying vec2 vUv;
  // Reconstruct at the sampled pixel centre. A half-resolution pass otherwise
  // sees the slope of a flat road as repeated occluders near the horizon.
  vec3 vpos(vec2 uv){
    uv=(floor(uv*res)+.5)/res;
    float d=texture2D(tDepth,uv).x;
    vec4 v=projInv*vec4(uv*2.-1.,d*2.-1.,1.);
    return v.xyz/v.w;
  }
  void main(){
    vec3 p=vpos(vUv);
    float dist=-p.z;
    if(dist>480.||dist<=0.){gl_FragColor=vec4(1.);return;}
    vec2 px=1./res;
    vec3 pr=vpos(vUv+vec2(px.x,0.)),pl=vpos(vUv-vec2(px.x,0.));
    vec3 pu=vpos(vUv+vec2(0.,px.y)),pd=vpos(vUv-vec2(0.,px.y));
    vec3 dx=abs(pr.z-p.z)<abs(p.z-pl.z)?pr-p:p-pl;
    vec3 dy=abs(pu.z-p.z)<abs(p.z-pd.z)?pu-p:p-pd;
    vec3 normal=cross(dx,dy);
    normal/=max(length(normal),1.e-8);
    float rad=mix(1.1,6.,smoothstep(15.,150.,dist));
    float angle=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec2 stepDir=vec2(cos(angle),sin(angle));
    vec2 footprint=vec2(proj[0][0],proj[1][1])*(.5*rad/dist);
    float occ=0.;
    for(int i=0;i<16;i++){
      float f=(float(i)+.5)/16.;
      vec2 uv=vUv+stepDir*footprint*(.04+.96*f*f);
      stepDir=mat2(-.73737,.67549,-.67549,-.73737)*stepDir;
      if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)continue;
      vec3 delta=vpos(uv)-p;
      float len=max(length(delta),.0001);
      float angleWeight=max(dot(normal,delta)/len-.085,0.);
      occ+=angleWeight*(1.-smoothstep(.1*rad,rad,len));
    }
    float shade=min(.68,occ*(2.6/16.))*(1.-smoothstep(245.,480.,dist));
    gl_FragColor=vec4(vec3(1.-shade),1.);
  }`);
const blurAO=SM_(Object.assign(U(),{tAO:{value:null},tDepth:{value:beautyRT.depthTexture},dir:{value:new T.Vector2()}}),`
  uniform sampler2D tAO;uniform highp sampler2D tDepth;uniform vec2 dir;varying vec2 vUv;${LINZ}
  void main(){float c=linZ(texture2D(tDepth,vUv).x);float s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 uv=vUv+dir*float(i);float z=linZ(texture2D(tDepth,uv).x);float wt=exp(-float(i*i)/9.)*clamp(1.-abs(z-c)/(.04*c+.15),0.,1.);s+=texture2D(tAO,uv).r*wt;w+=wt;}
    gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.);}`);
const bright=SM_({tDiffuse:{value:beautyRT.texture}},`uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));gl_FragColor=vec4(c*smoothstep(.72,1.,l),1.);}`);
const blur=SM_({tDiffuse:{value:null},dir:{value:new T.Vector2()}},`uniform sampler2D tDiffuse;uniform vec2 dir;varying vec2 vUv;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float wt=exp(-float(i*i)/18.);s+=texture2D(tDiffuse,vUv+dir*float(i)).rgb*wt;w+=wt;}gl_FragColor=vec4(s/w,1.);}`);
const comp=SM_(Object.assign(U(),{tBeauty:{value:beautyRT.texture},tDepth:{value:beautyRT.depthTexture},tAO:{value:aoA.texture},tBloom:{value:blA.texture},aoAmt:{value:1},bloomAmt:{value:.3},aperture:{value:0},focus:{value:15},res:{value:new T.Vector2()}}),`
  uniform sampler2D tBeauty,tAO,tBloom;uniform highp sampler2D tDepth;uniform float aoAmt,bloomAmt,aperture,focus;uniform vec2 res;varying vec2 vUv;${LINZ}
  float coc(float z){return clamp(aperture*abs(z-focus)/z,0.,1.)*9.;}
  void main(){vec3 col=texture2D(tBeauty,vUv).rgb;
    if(aperture>0.){float z=linZ(texture2D(tDepth,vUv).x);float r=coc(z);
      if(r>.6){vec3 acc=col;float ws=1.;for(int i=0;i<20;i++){float fi=float(i);float ang=fi*2.39996;float rr=sqrt((fi+.5)/20.)*r;vec2 o=vec2(cos(ang),sin(ang))*rr/res;
        float zs=linZ(texture2D(tDepth,vUv+o).x);float w=zs<z?smoothstep(rr-1.,rr+1.,coc(zs)):1.;acc+=texture2D(tBeauty,vUv+o).rgb*w;ws+=w;}col=acc/ws;}}
    col*=mix(1.,texture2D(tAO,vUv).r,aoAmt);col+=texture2D(tBloom,vUv).rgb*bloomAmt;gl_FragColor=vec4(col,1.);}`);
const fxaa=new T.ShaderMaterial({uniforms:T.UniformsUtils.clone(T.FXAAShader.uniforms),vertexShader:T.FXAAShader.vertexShader,fragmentShader:T.FXAAShader.fragmentShader,depthTest:false,depthWrite:false});
const grade=SM_({tDiffuse:{value:fxRT.texture},look:{value:new T.Vector3()},
 shadows:{value:new T.Vector3()},highlights:{value:new T.Vector3()}},`
 uniform sampler2D tDiffuse;
 uniform vec3 look,shadows,highlights;
 varying vec2 vUv;
 void main(){
  vec3 c=texture2D(tDiffuse,vUv).rgb;
  float y=dot(c,vec3(.2126,.7152,.0722));
  // Tinted toe, neutral midtones, soft highlight shoulder. Preserve fine
  // contrast in pale stone, even in direct sun.
  c=mix(vec3(y),c,look.x);
  c=mix(c,c*c*(3.-2.*c),look.y);
  c+=shadows*(1.-smoothstep(.04,.58,y))+highlights*smoothstep(.35,.94,y);
  vec3 excess=max(c-.8,vec3(0.));
  c-=excess*excess/(excess+.31);
  vec2 q=vUv-.5;
  c*=1.-look.z*smoothstep(.08,.49,dot(q,q));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  gl_FragColor=vec4(c+(noise-.5)/255.,1.);
 }`);
function pass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(qScene,qCam)}
let PW=1,PH=1;

function resizePost(w,h){PW=w;PH=h;beautyRT.setSize(w,h);compRT.setSize(w,h);fxRT.setSize(w,h);const aw=Math.ceil(w/2),ah=Math.ceil(h/2);aoA.setSize(aw,ah);aoB.setSize(aw,ah);const bw=Math.ceil(w/4),bh=Math.ceil(h/4);blA.setSize(bw,bh);blB.setSize(bw,bh);
  aoMat.uniforms.res.value.set(w,h);comp.uniforms.res.value.set(w,h);fxaa.uniforms.resolution.value.set(1/w,1/h)}

function draw(){renderer.setRenderTarget(beautyRT);renderer.render(scene,camera);
  for(const m of [blurAO,comp]){m.uniforms.near.value=camera.near;m.uniforms.far.value=camera.far}
  if(POST.ao>0){aoMat.uniforms.proj.value.copy(camera.projectionMatrix);aoMat.uniforms.projInv.value.copy(camera.projectionMatrixInverse);pass(aoMat,aoA);
    blurAO.uniforms.tAO.value=aoA.texture;blurAO.uniforms.dir.value.set(1/aoA.width,0);pass(blurAO,aoB);blurAO.uniforms.tAO.value=aoB.texture;blurAO.uniforms.dir.value.set(0,1/aoA.height);pass(blurAO,aoA)}
  if(POST.bloom>0){pass(bright,blA);for(let k=1;k<=2;k++){blur.uniforms.tDiffuse.value=blA.texture;blur.uniforms.dir.value.set(k/blA.width,0);pass(blur,blB);blur.uniforms.tDiffuse.value=blB.texture;blur.uniforms.dir.value.set(0,k/blA.height);pass(blur,blA)}}
  comp.uniforms.aoAmt.value=POST.ao;comp.uniforms.bloomAmt.value=POST.bloom;comp.uniforms.aperture.value=POST.aperture;comp.uniforms.focus.value=POST.focus;pass(comp,compRT);
  fxaa.uniforms.tDiffuse.value=compRT.texture;pass(fxaa,fxRT);pass(grade,null)}
const panel=document.getElementById('panel'),place=document.getElementById('place'),spin=document.getElementById('spin'),labelsBtn=document.getElementById('labels'),minBtn=document.getElementById('min'),layer=document.getElementById('map-labels'),bodyControls=document.getElementById('bodyControls');
const initialLight=new URLSearchParams(location.search).get('light');
let tween=null, showLabels=true, activeLight=Object.hasOwn(LIGHTS,initialLight)?initialLight:'gold',currentView='drone',dirty=1;
const viewButtons=['drone','campus','map','aerial','region'],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh=()=>{dirty=1};

function press(ids,on){for(const id of ids)document.getElementById(id).setAttribute('aria-pressed',String(id===on))}

function collapse(val){
 if(val)panel.dataset.collapsed='';else delete panel.dataset.collapsed;
 bodyControls.hidden=val;minBtn.textContent=val?'+':'−';minBtn.setAttribute('aria-expanded',String(!val));minBtn.setAttribute('aria-label',(val?'Expand':'Collapse')+' map controls');fresh()}
const smallScreen=()=>innerWidth<=900||innerHeight<=600;
let compact=smallScreen();
minBtn.onclick=()=>collapse(!bodyControls.hidden);
collapse(compact);

function view(k){
 const r=Math.max(.26,camera.aspect);
 const gaze=(x,y,h,dx,dy,dh)=>{let t=plan(x,y,h);return {t,p:t.clone().add(delta(dx,dy,dh))}};
 const aim=(p,t)=>({p:new T.Vector3(...p),t:new T.Vector3(...t)});
 if(k==='region')return gaze(570,904,0,0,850,Math.max(4090,4110/r));
 if(String(k).startsWith('area-')){
  const [u,v]=LNRegion.targets[+k.slice(5)],m=Math.max(1,.72/r);
  return gaze(...LNRegion.toPlan([u,v]),0,-155*m,295*m,146*m)
 }
 if(k==='drone'){let t=plan(752,469,3);return {p:t.clone().add(delta(-117,-439,143).multiplyScalar(Math.max(1,.85/r))),t}}
 if(k==='campus'||k==='map'){
  const t=plan(547,898,0),dir=(k==='map'?delta(0,.65,1300):r<.95?delta(0,650,1020):delta(-1075,-563,580)).normalize();
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize(),up=new T.Vector3().crossVectors(dir,right);
  let d=0;
  for(const [x,y] of outside){
   const q=plan(x,y,10).sub(t);
   d=Math.max(d,q.dot(dir)+Math.max(Math.abs(q.dot(right))/r,Math.abs(q.dot(up)))/.37)
  }
  return {t,p:t.clone().addScaledVector(dir,d)}
 }
 if(String(k)==='20'){
  const distance=clamp(25/r,24,55);
  return {p:entryEye(-distance,0,2.15),t:entryEye(0,0,4.04)}
 }
 if(k==='aerial'||k==='top'){
  const v=k==='top'?aim([0,105,.01],[0,0,0]):aim([6,46,80],[0,2,-6]);
  v.p.sub(v.t).multiplyScalar(Math.max(1,.92/r)).add(v.t);
  return v
 }
 if(k==='eye')return aim([0,1.7,19],[0,3.2,-24]);
 if(k==='stair')return {p:polar(18.4,233*D2R,5.7),t:polar(20,292*D2R,2)};
 if(k==='ahead')return {p:polar(18.6,227*D2R,5.8),t:polar(19,20*D2R,1.5)};
 const l=campusLabels[Number(k)],a=l.angle*D2R,d=l.dist*Math.min(2,Math.max(1,1.03/r)),t=l.pos.clone().multiply(new T.Vector3(1,.44,1));
 return {p:t.clone().add(delta(Math.cos(a)*d*1.47,Math.sin(a)*d*1.47,d*.64)),t}
}

function spinOn(v){controls.autoRotate=v;spin.setAttribute('aria-pressed',String(v));fresh()}

function go(k,instant=false){if(walking)leaveWalk();
 spinOn(false);
 if(k==='0')k='aerial';currentView=k;
 // Allow the arrival view to look up at the lintel. For overhead
 // views keep orbiting above the ground as before.
 controls.maxPolarAngle=String(k)==='20'?PI/2+.14:PI/2-.03;
 const v=view(k);press(viewButtons.map(a=>'v-'+a),'v-'+k);
 place.value=k==='aerial'?'0':viewButtons.includes(k)?'':k;
 if(compact||String(k)==='20')collapse(true);
 if(instant||reduce){camera.position.copy(v.p);controls.target.copy(v.t);controls.update();tween=null}
 else{const d=v.p.distanceTo(camera.position);tween={p0:camera.position.clone(),p1:v.p,t0:controls.target.clone(),t1:v.t,start:performance.now(),dur:Math.min(2050,860+d*1.24),h:Math.min(143,d*.22)}}
 fresh()
}
viewButtons.forEach(k=>document.getElementById('v-'+k).onclick=()=>go(k));
for(const k of Object.keys(LIGHTS))document.getElementById('l-'+k).onclick=()=>{setLight(k);fresh()};
spin.onclick=()=>spinOn(!controls.autoRotate);
controls.addEventListener('start',()=>{tween=null;spinOn(false);currentView='free';press(viewButtons.map(x=>'v-'+x),'');place.value='';fresh()});
controls.addEventListener('change',fresh);
const opt=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;place.appendChild(o)};
for(const [i,l] of campusLabels.entries()){
 opt(i,l.name);l.el=document.createElement('button');l.el.className='landmark';l.el.textContent=l.name;l.el.onclick=()=>go(String(i));l.el.style.visibility='hidden';layer.appendChild(l.el);
 if(i===0){opt('eye','The Circle · Eye level');opt('stair','The Circle · Stair landing');opt('ahead','The Circle · From the steps');opt('top','The Circle · Top view')}
}
place.onchange=()=>go(place.value||'drone');labelsBtn.onclick=()=>{showLabels=!showLabels;labelsBtn.setAttribute('aria-pressed',String(showLabels));fresh()};
const sorted=campusLabels.slice().sort((a,b)=>a.priority-b.priority);
// Keep only the campus anchor in the wide view.
const campusAnchor=document.createElement('button');
campusAnchor.className='landmark regional';campusAnchor.textContent='LNMIIT';
campusAnchor.style.visibility='hidden';campusAnchor.onclick=()=>go('campus');
layer.appendChild(campusAnchor);
const overviewLabels=[{el:campusAnchor,pos:plan(...LNRegion.toPlan(LNRegion.targets[0]),5)}];

function projectLabels(){if(walking){layer.hidden=true;return}
 let dist=camera.position.distanceTo(controls.target),enabled=showLabels&&dist>95;
 layer.hidden=!enabled;if(!enabled)return;
 let safe=[panel.getBoundingClientRect(),document.getElementById("walkStart").getBoundingClientRect()],count=0;
 const [cx,cy]=invPlan(controls.target.x,controls.target.z);
 const wide=currentView==='region'||String(currentView).startsWith('area-')||
  (currentView==='free'&&(dist>2150||cx< -250||cy< -100||cx>1420||cy>1850));
 for(const l of (wide?sorted:overviewLabels))l.el.style.visibility='hidden';
 for(const l of (wide?overviewLabels:sorted)){
  const p=l.pos.clone().project(camera),x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2-15,w=l.el.offsetWidth/2+5;
  const visible=p.z>-1&&p.z<1&&count<(innerWidth<640?5:currentView==="drone"?8:11)&&x>w+5&&x<innerWidth-w-5&&y>35&&y<innerHeight-19&&(!safe.some(q=>x+w>q.left-5&&x-w<q.right+5&&y+16>q.top-5&&y-30<q.bottom+5))&&(dist>170||l.pos.distanceTo(controls.target)>36);
  l.el.style.visibility=visible?'visible':'hidden';if(visible){count++;l.el.style.transform='translate3d('+Math.round(x-l.el.offsetWidth/2)+'px,'+Math.round(y-28)+'px,0)';safe.push({left:x-w,right:x+w,top:y-28,bottom:y+9})}
 }
}

function adapt(){
 let dist=camera.position.distanceTo(controls.target),f=smooth(75,590,dist),l=LIGHTS[activeLight];
 let r=clamp(dist*.89,80,745),s=sun.shadow.camera;
 if(Math.abs(r-s.right)>1){Object.assign(s,{left:-r,right:r,top:r,bottom:-r,near:.5,far:5.5*r+180});s.updateProjectionMatrix()}
 sun.target.position.copy(controls.target);sun.position.set(...l.sun).normalize().multiplyScalar(2.5*r+80).add(controls.target);
 sun.shadow.bias=-.00019;sun.shadow.normalBias=.035+f*.31;
 scene.fog.near=55+dist*.84;scene.fog.far=l.visibility*1.85+dist*1.52;
 const near=clamp(dist*.004,.25,55),far=Math.max(6500,dist+4100);
 if(Math.abs(camera.near-near)>.005||Math.abs(camera.far-far)>1){camera.near=near;camera.far=far;camera.updateProjectionMatrix()}
 sky.position.copy(camera.position);clouds.position.copy(camera.position);
}
const easeIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;

// Bound the post-processing buffers on high-density phones and large displays.
function resize(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 const ratio=Math.min(devicePixelRatio||1,walking?1.24:1.5,Math.sqrt((smallGPU?(walking?960000:1600000):(walking?1880000:4200000))/(w*h)),4096/Math.max(w,h));
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
 renderer.setSize(w,h,false);
 const v=renderer.getDrawingBufferSize(new T.Vector2());
 resizePost(v.x,v.y);camera.aspect=w/h;camera.updateProjectionMatrix();fresh()
}
function refitView(){
 if(currentView==='free')return;
 const v=view(currentView);
 tween=null;camera.position.copy(v.p);controls.target.copy(v.t);controls.update()
}
// Keep full-resolution campus data for the aerial mode, but submit nearby instances only at eye level.
const localBatches=[];
scene.traverse(o=>{
 // Entrance instances use gate-local coordinates and are culled together.
 if(!o.isInstancedMesh||o.count<100||o.parent?.name==='LNMIIT entrance')return;
 const full=o.instanceMatrix.array.slice(),col=o.instanceColor?.array.slice(),count=o.count;
 const radius=o===fringe||o===forks?103:o===crownBatch?184:o.material===masonry||o.material===offWhite||o.material===slab?340:o.material===windowM||o.material===deep?201:190;
 localBatches.push({o,full,col,count,radius})
});

function detailAround(p){
 for(let {o,full,col,count,radius} of localBatches){
  const dest=o.instanceMatrix.array,colors=o.instanceColor?.array;
  if(!p){o.count=count;dest.set(full);if(colors)colors.set(col)}
  else{
   let j=0;
   for(let i=0;i<count;i++){
    let k=i*16,dx=p.x-full[k+12],dz=p.z-full[k+14];
    if(dx*dx+dz*dz>radius*radius)continue;
    for(let l=0;l<16;l++)dest[j*16+l]=full[k+l];
    if(colors)for(let l=0;l<3;l++)colors[j*3+l]=col[i*3+l];j++
   }
   o.count=j
  }
  o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
 }
}
// A soft contact shadow follows the feet even between cached sun-shadow updates.
const footprint=new T.Mesh(new T.PlaneGeometry(1.16,.8),new T.MeshBasicMaterial({map:tex(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'rgba(30,17,6,.65)');f.addColorStop(.55,'rgba(35,20,10,.29)');f.addColorStop(1,'rgba(40,18,10,0)');g.fillStyle=f;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}));
footprint.rotation.x=-PI/2;streets.add(footprint);player.traverse(o=>o.castShadow=false);
// Walking controls and navigation
const $=id=>document.getElementById(id),sheet=$('walkSheet'),ui=$('walkUI'),radar=$('radar'),big=$('fullMap');
const icons={cam:'M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',exit:'M10 3H4v18h6m5-4 5-5-5-5m5 5H9',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',cross:'M6 6l12 12M6 18 18 6',pace:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M4 11l4-3 5 1 3 4h4m-8-4-3 6-5 5m6-6 5 2 2 5'};
for(const b of document.querySelectorAll('[data-icon]')){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',icons[b.dataset.icon]);svg.appendChild(path);b.prepend(svg)
}
function loadGuide(){
 if(hero.src)return;
 hero.src='assets/guide.webp';
 document.querySelectorAll('.portraitCopy').forEach(el=>el.src=hero.src);
 hero.decode().then(()=>{
  faceTex.image.getContext('2d').drawImage(hero,303,102,418,448,0,0,512,512);
  faceTex.needsUpdate=true;fresh()
 }).catch(()=>document.querySelectorAll('.portraitCopy').forEach(el=>el.src='assets/campus.svg'))
}
const pins=stops.map((p,i)=>{
 let e=document.createElement('button');e.className='walkPin';e.hidden=true;e.textContent=shortNames[i]+' ';e.appendChild(document.createElement('span'));e.onclick=()=>openSheet(i);$('pins').appendChild(e);return e
});
const spots=campusLabels.map(l=>invPlan(l.pos.x,l.pos.z));
let walking=false,follow=false,names=true,motion=!reduce,fast=false,restoreWalk,lastWalk=null,wx=675,wy=288,yaw=PI/4,pitch=0,sel=0,nearest=0;
let lastTime=0,phase=0,pace=0,forward=0,sideways=0,wheelMove=0,turnInput=0,lookInput=0,stickX=0,stickY=0,drag=null,thumb=null,noticeTimer,trip=null,lookUntil=0;
const keys=new Set(),pulses=new Map(),pos=()=>[wx,wy],distanceText=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m';
const damp=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt));

function notifyWalk(msg,d=2650){clearTimeout(noticeTimer);$('notice').textContent=msg;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,d)}

function setJog(active){fast=active;$('pace').setAttribute('aria-pressed',String(fast));fresh()}

function resetMove(){
 keys.clear();pulses.clear();drag=thumb=null;turnInput=lookInput=stickX=stickY=wheelMove=forward=sideways=0;
 $('stick').firstElementChild.style.removeProperty('opacity');$('stick').lastElementChild.style.transform='none';lastTime=0;fresh()
}

function jumpTo(i){
 let s=stops[i];wx=s[0];wy=s[1];yaw=heading(s,s.slice(2));pitch=i===0?.032:clamp(Math.atan2(campusLabels[i].pos.y*.42-1.6,dist2d(s,s.slice(2))*S),-.028,.24);
 resetMove();endTrip();facingGoal=null;pace=phase=0;lookUntil=0;shadowCenter=null;fresh()
}

function walkResize(){
 camera.fov=follow?(innerWidth<innerHeight?76:61):clamp(67+(1.28-camera.aspect)*22,64,84);
 camera.near=.055;camera.updateProjectionMatrix();
 if(sheet.open&&!$('choosePlace').hidden)requestAnimationFrame(drawBig);
 fresh()
}
let shadowCenter=null;

function enterWalk(){
 if(walking)return;
 loadGuide();
 restoreWalk={p:camera.position.clone(),t:controls.target.clone(),spin:controls.autoRotate,fov:camera.fov,aspect:camera.aspect};
 tween=null;spinOn(false);controls.enabled=false;walking=true;streets.visible=true;layer.hidden=true;
 document.body.classList.add('walking');if(!document.getElementById('campusApp').inert)ui.focus({preventScroll:true});
 let i=currentView==='aerial'||['top','stair','eye','ahead'].includes(currentView)?0:Number(currentView);
 if(currentView==='region'||String(currentView).startsWith('area-')){
  const [u,v]=LNRegion.targets[currentView==='region'?3:+currentView.slice(5)];
  const {point,at}=roadPoint(LNRegion.toPlan([u,v]));
  jumpTo(20);[wx,wy]=point;yaw=heading(throughRoad[Math.floor(at)],throughRoad[Math.floor(at)+1]);pitch=.01;
 }else if(Number.isInteger(i)&&stops[i])jumpTo(i);
 else if(lastWalk){[wx,wy,yaw,pitch]=lastWalk;resetMove()}
 else jumpTo(0);
 $('hintWalk').hidden=false;$('notice').hidden=true;
 if(onHighway(pos()))notifyWalk('Choose a campus stop in Places');
 if(matchMedia('(pointer: coarse)').matches)$('hintWalk').textContent='Drag the stick to walk · Swipe to look · Tap a path';
 else if(innerWidth<860)$('hintWalk').textContent='Arrows to walk · Drag to look · Tap a path';
 else $('hintWalk').textContent='↑ ↓ Walk  ·  ← → Turn  ·  Drag to look  ·  Click the ground to walk';
 POST.ao=0;POST.bloom=0;renderer.shadowMap.autoUpdate=false;shadowCenter=null;
 resize();walkResize();fresh()
}

function leaveWalk(){
 if(!walking)return;
 if(sheet.open)sheet.close();lastWalk=[wx,wy,yaw,pitch];walking=false;facingGoal=null;endTrip();resetMove();player.visible=sight.visible=streets.visible=false;
 detailAround(null);document.body.classList.remove('walking');$('walkStart').focus({preventScroll:true});let b=restoreWalk;
 controls.enabled=true;camera.position.copy(b.p);camera.fov=b.fov;controls.target.copy(b.t);
 POST.ao=LIGHTS[activeLight].ao;POST.bloom=LIGHTS[activeLight].bloom;renderer.shadowMap.autoUpdate=true;renderer.shadowMap.needsUpdate=true;
 resize();if(b.aspect!==camera.aspect)refitView();spinOn(b.spin);controls.update();fresh()
}

function cameraMode(){
 follow=!follow;$('cameraMode').querySelector('span').textContent=follow?'First person':'Follow';$('cameraMode').setAttribute('aria-label',follow?'Switch to first person':'Switch to follow camera');
 pitch=.018;shadowCenter=null;walkResize();notifyWalk(follow?'Follow camera':'First person',1250)
}
$('walkStart').onclick=enterWalk;$('exitWalk').onclick=leaveWalk;$('cameraMode').onclick=cameraMode;$('pace').onclick=()=>setJog(!fast);

function moving(){ $('hintWalk').hidden=true; if(trip&&!trip.paused){trip.paused=true;trip.changed=true;showTrip()}fresh() }

function looking(){lookUntil=performance.now()+1800;$('hintWalk').hidden=true;fresh()}
const moveKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'];
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||sheet.open||document.getElementById('campusApp').inert)return;
 if(!walking&&compact&&e.code==='Escape'&&!bodyControls.hidden){collapse(true);minBtn.focus();return}
 if(!walking&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW'].includes(e.code)&&!e.target.closest('input,select,summary'))enterWalk();
 if(!walking)return;
 if(moveKeys.includes(e.code)){
  e.preventDefault();if(!keys.has(e.code)&&!e.code.startsWith("Shift"))pulses.set(e.code,performance.now()+92);keys.add(e.code);
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')looking();else if(!e.code.startsWith('Shift'))moving();
  return
 }
 if(e.repeat)return;
 if(e.code==='Escape')leaveWalk();
 if(e.code==='KeyC')cameraMode();
 if(e.code==='KeyM')openSheet(nearest);
 if(e.code==='KeyH'||e.key==='?')$('tips').onclick();
 if(e.code==='Space'&&trip&&e.target.tagName!=='BUTTON'){e.preventDefault();pauseTrip()}
});
addEventListener('keyup',e=>keys.delete(e.code));

function halt(){if(walking){resetMove();if(trip&&!trip.paused)pauseTrip()}}
addEventListener('blur',halt);document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
canvas.addEventListener('contextmenu',e=>{if(walking)e.preventDefault()});
canvas.addEventListener('pointerdown',e=>{
 if(!walking&&compact&&!bodyControls.hidden)collapse(true);
 if(!walking||sheet.open||drag)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,n:0,start:performance.now(),click:e.button===0};
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.n+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
 if(drag.n<3)return;
 const scale=e.pointerType==='touch'?3/Math.max(400,innerWidth):.0038;
 turnInput+=dx*scale;lookInput-=dy*scale;looking()
});

function endLook(e){
 if(drag?.id!==e.pointerId)return;
 let d=drag;drag=null;
 if(e.type==='pointerup'&&d.click&&d.n<6&&performance.now()-d.start<460)tapGround(e.clientX,e.clientY)
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,endLook);
canvas.addEventListener('wheel',e=>{
 if(!walking||sheet.open)return;e.preventDefault();
 let f=e.deltaMode===1?22:e.deltaMode===2?400:1;
 if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){turnInput+=clamp(e.deltaX*f*.004,-.5,.5);looking()}
 else if(e.deltaY){wheelMove=clamp(wheelMove-e.deltaY*f*.017,-5,5);moving()}
},{passive:false});
const pad=$('stick');

function movePad(e){
 if(thumb!==e.pointerId)return;
 let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,n=Math.hypot(x,y),limit=r.width*.305;
 stickX=n<5?0:x/Math.max(limit,n);stickY=n<5?0:-y/Math.max(limit,n);
 pad.lastElementChild.style.transform='translate('+stickX*limit+'px,'+(-stickY*limit)+'px)';moving()
}
pad.onpointerdown=e=>{if(thumb!==null)return;thumb=e.pointerId;pad.setPointerCapture(thumb);movePad(e)};
pad.onpointermove=movePad;pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId===thumb){thumb=null;stickX=stickY=0;pad.lastElementChild.style.transform='none';fresh()}};

function tapGround(x,y){
 let ray=new T.Raycaster();ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera);
 let p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
 if(!p||p.distanceTo(camera.position)>85){notifyWalk('Tap a spot on the ground closer to you');return}
 let raw=invPlan(p.x,p.z),goal=toClear(raw,7);
 if(!goal){notifyWalk('Choose open ground or a path');return}
 startTrip(goal,-1)
}
// Local north-up map and campus directory
let baseMap;
function makeBaseMap(){
 baseMap=document.createElement('canvas');baseMap.width=1650;baseMap.height=1950;
 const g=baseMap.getContext('2d');g.translate(270,120);g.lineCap=g.lineJoin='round';
 function lines(list,col,w,fill=false){g.strokeStyle=g.fillStyle=col;g.lineWidth=w;for(let line of list){g.beginPath();line.forEach(([x,y])=>g.lineTo(x,y));fill?g.fill():g.stroke()}}
 lines([outside],'#bfca98',2,true);lines([outside.concat([outside[0]])],'#91a074',3);
 for(let [x,y,r] of woods){g.fillStyle='#849b6755';g.beginPath();g.arc(x,y,5*r,0,2*PI);g.fill()}
 lines([highway],'#a8947a',17);lines(walks,'#ffefbc',5.6);lines(routes.slice(1),'#ac9778',14);lines(routes.slice(1),'#fff9ec',10);lines([approach],'#fff9ec',20);
 lines([apron],'#f3d9af',1,true);
 for(const [x,z,w,d] of [[-31,49,7,5.5],[-26,-51,6.1,5.2],[-3.63,-11,2.75,2.66]]){
  g.save();g.translate(...entryAt(x,z));g.rotate(entryAngle);
  g.fillStyle='#ab5f42';g.fillRect(-w/(2*S),-d/(2*S),w/S,d/S);g.restore()
 }
 lines([[entryAt(6,0),entryAt(13,0)]],'#78884a',3);
 lines([[entryAt(0,-7.8),entryAt(0,7.8)]],'#964b38',5);
 g.save();g.translate(192,1604);g.rotate(.46);g.fillStyle='#799757';g.fillRect(-72,-110,144,220);g.strokeStyle='#fff5db';g.lineWidth=2;g.strokeRect(-60,-99,120,198);g.strokeRect(-60,0,120,0);g.restore();
 g.fillStyle='#659799';g.fillRect(503,987,77,64);g.fillRect(503,1051,38,66);
 g.fillStyle='#cc9f66';g.fillRect(541,1051,39,66);
 g.strokeStyle='#fff5db';g.lineWidth=1;
 for(const x of [524,560])g.strokeRect(x-14,992,28,54);
 g.strokeRect(512,1062,21,45);
 for(const y of [1070,1100])g.strokeRect(544,y-8.45,34,16.9);
 for(const [x,y,a,w] of district.walls)lines([[local(x,y,a,-w/2,0),local(x,y,a,w/2,0)]],'#9b785d',1.9);
 g.strokeStyle='#935031';g.lineWidth=8;g.beginPath();g.arc(744,668,71,-.56,.68);g.stroke();
 for(let [x,y,w,h,a] of blocked){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#ab5f42';g.fillRect(-w,-h,w*2,h*2);g.restore()}
 for(let [x,y,r,c] of [[715,328,52,'#a05a40'],[715,328,41,'#f2dcc0'],[715,328,14,'#ba916d'],[660,272,10,'#508a93'],[50,1533,108,'#8baa67'],[50,1533,12,'#dbbb86'],[262,894,39,'#a77558'],[262,894,31,'#e5cea8']]){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()}
}
let mapFrame;

function drawMap(c,large=false){
 if(!baseMap)makeBaseMap();
 const outsideRoad=onHighway(pos()),g=c.getContext('2d'),w=c.width,h=c.height,z=large?Math.min((w-46)/Math.max(1580,2*Math.abs(wx-540)+90),(h-48)/Math.max(1820,2*Math.abs(wy-902)+90)):w/300,
 ox=w*.5-(large?540:wx)*z,oy=h*.5-(large?902:wy)*z;
 if(large)mapFrame={ox,oy,z};
 g.fillStyle='#e9dec4';g.fillRect(0,0,w,h);if(outsideRoad){
  const [u,v,n]=LNRegion.bounds,[x,y]=LNRegion.toPlan([u,v]);
  g.drawImage(valley.land.material.map.image,ox+x*z,oy+y*z,n*4*z,n*4*z)
 }
 g.drawImage(baseMap,ox-270*z,oy-120*z,1650*z,1950*z);
 const dot=(x,y,r,c,b=3)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill();if(b){g.lineWidth=b;g.strokeStyle='#fff7e5';g.stroke()}};
 if(trip){g.beginPath();g.moveTo(ox+wx*z,oy+wy*z);for(let [x,y] of trip.path)g.lineTo(x*z+ox,y*z+oy);
 g.lineJoin='round';g.strokeStyle='#fff9de';g.lineWidth=10;g.stroke();g.lineWidth=6;g.strokeStyle='#126f77';g.stroke()}
 for(let [i,[x,y]] of spots.entries()){
  let a=ox+x*z,b=oy+y*z;
  if(!large&&(a<0||b<0||a>w||b>h))continue;
  dot(a,b,large?9:6,'#803925',2);
 }
 if(large||trip){let d=large?spots[sel]:trip.goal;dot(d[0]*z+ox,d[1]*z+oy,large?18:12,'#db5326',5)}
 g.save();g.translate(wx*z+ox,wy*z+oy);g.rotate(yaw);
 if(!large){g.fillStyle='#0b5d703a';g.beginPath();g.moveTo(0,0);g.arc(0,0,94,-.76,.76);g.fill()}
 g.beginPath();for(let [x,y] of [[21,0],[-14,-14],[-8,0],[-14,14]])g.lineTo(x,y);
 g.closePath();g.strokeStyle='white';g.lineWidth=5;g.lineJoin='round';g.stroke();g.fillStyle='#105768';g.fill();g.restore();
 dot(w-29,29,20,'#382b20',0);g.font='bold 21px sans-serif';g.textAlign='center';g.fillStyle='white';g.fillText('N',w-29,36)
}

function drawBig(){
 if(!sheet.open||$('choosePlace').hidden)return;
 const r=big.getBoundingClientRect();if(r.width<26||r.height<26)return;
 big.width=Math.round(r.width*2);big.height=Math.round(r.height*2);drawMap(big,true)
}

// The on-screen keyboard can resize the visual viewport without resizing the page.
function fitSheet(){
 const v=window.visualViewport;
 if(!sheet.open||!v)return;
 sheet.toggleAttribute('data-keyboard',v.height<innerHeight-100&&v.scale===1);
 sheet.style.setProperty('--visible',v.height+'px');
 sheet.style.setProperty('--sheet-top',v.offsetTop+'px')
}
window.visualViewport?.addEventListener('resize',fitSheet);
window.visualViewport?.addEventListener('scroll',fitSheet);
if(window.ResizeObserver)new ResizeObserver(drawBig).observe($('mapHolder'));

function selectDest(i){
 sel=i;$('targetTitle').textContent=campusLabels[i].name;
 $('targetDist').textContent='About '+distanceText(dist2d(pos(),stops[i])*S)+' away';
 for(let b of $('placeList').children)b.setAttribute('aria-pressed',String(+b.dataset.loc===i));drawBig()
}

function filterPlaces(){
 let f=$('findPlace').value.toLowerCase().replace(/\s/g,'');
 let list=$('placeList');list.replaceChildren();
 for(let i of stops.map((_,i)=>i).filter(i=>(campusLabels[i].name+' '+(['circle','library','academic','lh','lt','rep','gh extension girls hostel extension','gh girls hostel','oat','mess a mess b','','','','mess c','court','sac sports gym','health','faculty','ic international centre ai','field cricket','gate','guesthouse','playground children','cafeteria shops plaza','mandir hanumanji bh1 temple bh2 temple','courts','field soccer','housing','fire','ai centre','peb','running cycling','housing','parking','water','guest house mandir mandir near guest house temple near guest house'][i])).toLowerCase().replace(/\s/g,'').includes(f)).sort((a,b)=>dist2d(pos(),stops[a])-dist2d(pos(),stops[b]))){
 let b=document.createElement('button');b.dataset.loc=i;b.textContent=campusLabels[i].name;
 let unit=document.createElement('span');unit.textContent=distanceText(dist2d(pos(),stops[i])*S);b.appendChild(unit);b.onclick=()=>selectDest(i);list.appendChild(b)
 }
 if(!list.childElementCount){list.textContent='No matching places';$('targetRow').hidden=true;return}
 $('targetRow').hidden=false;
 selectDest(list.querySelector('[data-loc="'+sel+'"]')?sel:+list.firstElementChild.dataset.loc)
}
$('findPlace').oninput=filterPlaces;
big.onclick=e=>{
 let r=big.getBoundingClientRect(),{ox,oy,z}=mapFrame,p=[((e.clientX-r.left)*2-ox)/z,((e.clientY-r.top)*2-oy)/z];
 sel=spots.reduce((a,v,i)=>dist2d(v,p)<dist2d(spots[a],p)?i:a,0);
 $('findPlace').value='';filterPlaces();$('placeList').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
};

function openSheet(i){
 if(!walking||sheet.open)return;
 resetMove();$('hintWalk').hidden=true;$('notice').hidden=true;
 $('sheetTitle').textContent=i<0?'Walking controls':'Explore campus';$('how').hidden=i>=0;$('choosePlace').hidden=i<0;
 sheet.showModal();fitSheet();sheet.scrollTop=0;$('closeSheet').focus({preventScroll:true});
 if(i>=0){sel=i;$('findPlace').value='';filterPlaces();$('placeList').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
}
sheet.onclose=()=>{lastTime=0;fresh()};sheet.onclick=e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}};
$('closeSheet').onclick=()=>sheet.close();
$('names').onclick=()=>{names=!names;$('names').setAttribute('aria-pressed',names);fresh()};
$('sway').onclick=()=>{motion=!motion;$('sway').setAttribute('aria-pressed',motion);fresh()};
$('names').setAttribute('aria-pressed',names);$('sway').setAttribute('aria-pressed',motion);
$('timeWalk').onclick=()=>{setLight(({gold:'noon',noon:'grey',grey:'gold'})[activeLight]);$('timeWalk').textContent=$('l-'+activeLight).textContent;fresh()};
$('guideFace').onclick=$('tips').onclick=()=>{$('timeWalk').textContent=$('l-'+activeLight).textContent;openSheet(-1)};
$('places').onclick=$('zoomMap').onclick=()=>openSheet(trip&&trip.index>=0?trip.index:nearest);
$('jump').onclick=()=>{sheet.close();jumpTo(sel);notifyWalk(campusLabels[sel].name)};
$('walkTo').onclick=()=>{sheet.close();startTrip(stops[sel].slice(0,2),sel)};
const trail=new T.Group();scene.add(trail);
const dots=Array.from({length:19},(_,i)=>{
 const o=new T.Mesh(new T.RingGeometry(i===18?.33:.084,i===18?.42:.148,24),new T.MeshBasicMaterial({color:0xffe5a1,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}));o.rotation.x=-PI/2;trail.add(o);return o
});
trail.visible=false;

function showTrip(){
 $('routeBar').hidden=!trip;trail.visible=!!trip;if(!trip)return;
 $('routeName').textContent=trip.index<0?'Selected point':shortNames[trip.index];
 $('pauseTrip').textContent=trip.paused?'Resume':'Pause';fresh()
}

function updateTrail(){
 if(!trip)return;
 let d=0,a=pos(),n=0,next=3;
 for(let b of trip.path){let len=dist2d(a,b);
  while(next<d+len&&n<18){
   let t=(next-d)/len,o=dots[n++];o.visible=true;o.position.copy(plan(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.159));next+=4.5
  }
  d+=len;a=b
 }
 for(;n<18;n++)dots[n].visible=false;
 dots[18].position.copy(plan(...trip.goal,.18));
 $('remain').textContent=trip.changed?'Route paused':distanceText(d*S)+' remaining'
}

function endTrip(){trip=null;showTrip();fresh()}

function startTrip(goal,index){
 endTrip();resetMove();$('hintWalk').hidden=true;$('notice').hidden=true;
 if(dist2d(pos(),goal)<2.1){if(index>=0)jumpTo(index);notifyWalk('You’re here');return}
 const path=navigate(pos(),goal,index>=0);
 if(!path?.length){notifyWalk(index<0?'Try another spot on the path':'No clear path here. Use Places to jump there.');return}
 trip={path,goal,index,paused:false,changed:false};lookUntil=0;showTrip();updateTrail()
}

function pauseTrip(){
 if(!trip)return;
 if(trip.paused){startTrip(trip.goal,trip.index);return}
 trip.paused=true;showTrip()
}
$('pauseTrip').onclick=pauseTrip;$('stopTrip').onclick=endTrip;
let facingGoal=null,prevHUD=0;

function arrive(){
 let i=trip.index;endTrip();
 if(i>=0){facingGoal=heading(pos(),stops[i].slice(2));pitch=clamp(Math.atan2(campusLabels[i].pos.y*.4-1.6,dist2d(pos(),stops[i].slice(2))*S),-.03,.22);notifyWalk('Arrived · '+shortNames[i])}
}

function advance(dt,now){
 for(const [k,end] of pulses)if(now>=end)pulses.delete(k);
 const pressed=k=>Number(keys.has(k)||pulses.has(k)),jog=fast||keys.has('ShiftLeft')||keys.has('ShiftRight');
 const turn=pressed('ArrowRight')-pressed('ArrowLeft');
 const f=clamp(pressed('ArrowUp')-pressed('ArrowDown')+pressed('KeyW')-pressed('KeyS')+stickY,-1,1);
 const side=clamp(pressed('KeyD')-pressed('KeyA')+stickX,-1,1);
 const before=pos(),rate=(jog?4.55:1.86)/S;
 let gain=reduce?1:1-Math.exp(-dt*32);
 if(turn||drag||Math.abs(turnInput)>.002||f||side||trip)facingGoal=null;
 yaw+=turn*1.74*dt+turnInput*gain;pitch=clamp(pitch+lookInput*gain,-1.37,1.14);
 turnInput*=1-gain;lookInput*=1-gain;
 if(facingGoal!==null){
  let diff=wrapAngle(facingGoal-yaw);yaw+=diff*(reduce?1:1-Math.exp(-dt*5));
  if(Math.abs(diff)<.005)facingGoal=null
 }
 if(trip&&!trip.paused){
  let budget=dt*rate;
  while(trip&&budget>0){
   let to=trip.path[0],d=dist2d(pos(),to),r=Math.min(d,budget)/Math.max(d,1e-7);
   if(!drag&&!turn&&now>lookUntil){
    let lead=to;for(let k=1;k<trip.path.length&&dist2d(pos(),lead)<4;k++)lead=trip.path[k];
    let diff=wrapAngle(heading(pos(),lead)-yaw);yaw+=clamp(diff*(1-Math.exp(-5*dt)),-2.84*dt,2.84*dt);pitch=damp(pitch,.012,3,dt);
    if(Math.abs(diff)>1.16&&d>4)break
   }
   wx+=(to[0]-wx)*r;wy+=(to[1]-wy)*r;budget-=d;
   if(d<.001||r>=1){trip.path.shift();if(!trip.path.length)arrive()}
  }
 }else{
  let mag=Math.max(1,Math.hypot(f,side));forward=damp(forward,f/mag,12,dt);sideways=damp(sideways,side/mag,12,dt);
  let wheel=clamp(wheelMove*(1-Math.exp(-9*dt)),-dt*5.5,dt*5.5);wheelMove-=wheel;
  let v=forward*rate*dt+wheel/S,u=sideways*rate*dt;
  let dx=v*Math.cos(yaw)-u*Math.sin(yaw),dy=v*Math.sin(yaw)+u*Math.cos(yaw),n=Math.ceil(Math.hypot(dx,dy)/.39);
  for(let k=0;k<n;k++){
   let x=wx+dx/n,y=wy+dy/n;
   if(clearAt(x,y)){wx=x;wy=y}
   else if(clearAt(x,wy))wx=x;
   else if(clearAt(wx,y))wy=y
  }
 }
 const moved=dist2d(before,pos())*S;
 pace=damp(pace,Math.min(1,moved/(dt*1.62)),14,dt);phase+=moved*(jog?3.1:4.02);
 return jog
}

function updateWalkCamera(jog){
 const p=plan(wx,wy),d=delta(Math.cos(yaw),Math.sin(yaw)).normalize();
 let sway=motion?Math.sin(phase)*.018*pace:0,bob=motion?Math.sin(2*phase)*.021*pace:0;
 const focus=p.clone().add(new T.Vector3(-d.z*sway,1.67+bob,d.x*sway));
 let a=pitch;
 if(follow){
  let back=0;for(let i=.3;i<=6.9;i+=.25){if(!clearAt(wx-i*Math.cos(yaw),wy-i*Math.sin(yaw),.48))break;back=i}
  let len=back*S;focus.copy(p).addScaledVector(d,-len);focus.y=1.67+len*clamp(.25-Math.sin(pitch),-.25,.9);a=clamp(pitch-.177,-1.1,1.04);
  if(len<1.54){focus.copy(p);focus.y=1.68;a=pitch}
  animatePlayer(wx,wy,yaw,phase,pace,len>=1.54,jog)
 }else {focus.addScaledVector(d,.104);animatePlayer(wx,wy,yaw,phase,pace,false,jog)}
 camera.position.copy(focus);camera.lookAt(focus.clone().addScaledVector(d,Math.cos(a)).add(new T.Vector3(0,Math.sin(a),0)));camera.updateMatrixWorld(true);
 sky.position.copy(focus);clouds.position.copy(focus);
 if(!shadowCenter||shadowCenter.distanceTo(p)>15){
  detailAround(p);shadowCenter=p;sun.target.position.copy(p);sun.position.set(...LIGHTS[activeLight].sun).normalize().multiplyScalar(228).add(p);
  let sc=sun.shadow.camera;Object.assign(sc,{left:-64,right:64,top:64,bottom:-64,near:.25,far:460});sc.updateProjectionMatrix();
  sun.shadow.bias=-.00014;sun.shadow.normalBias=.038;renderer.shadowMap.needsUpdate=true
 }
 footprint.visible=player.visible;footprint.position.copy(p);footprint.position.y=.095;
 scene.fog.near=38;scene.fog.far=LIGHTS[activeLight].visibility;
}
// Suppress pins behind unrelated buildings. The last part of a sight line may enter its own landmark.

function obstructedView(here,end,i){
 let dist=dist2d(here,end),exit=[46,32,65,36,32,40,62,75,37,42,77,77,55,88,43,33,16,52,135,134,12,51,45,29,10,43,110,40,19,39,44,12,54,32,27,8][i];
 let dx=(end[0]-here[0])/dist,dy=(end[1]-here[1])/dist;
 for(let [x,y,w,h,a] of blocked){
  const rx=x-here[0],ry=y-here[1],t=dx*rx+dy*ry;
  if(t<2||t>dist-exit)continue;
  let offset=Math.abs(dx*ry-dy*rx),c=Math.cos(a),s=Math.sin(a);
  if(offset<Math.abs(dx*s-dy*c)*w+Math.abs(dx*c+dy*s)*h)return true
 }
 return false
}

function updateHUD(){
 drawMap(radar);const here=pos();let best=Infinity,present=[];
 for(let i=0;i<spots.length;i++){
  let d=dist2d(here,spots[i])*S,m=Math.min(d,dist2d(here,stops[i])*S+9);
  if(m<best){nearest=i;best=m}
  let el=pins[i];el.hidden=true;
  if(!names||d<7||d>102)continue;
  // Keep the real sign legible from the forecourt.
  if(i===20&&d<52)continue;
  if(d>28&&obstructedView(here,spots[i],i))continue;
  let p=campusLabels[i].pos.clone();p.y=clamp(p.y*.76,3.3,17);
  p.project(camera);
  if(p.z>1||p.z<0||Math.abs(p.x)>.99)continue;
  const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2-54;
  if(y<6||y>innerHeight-56||x<5||x>innerWidth-5)continue;
  present.push({el,d,x,y,i})
 }
 const abroad=onHighway(here);
 $('area').textContent=abroad?shortNames[20]:shortNames[nearest];
 $('areaLabel').textContent=abroad?distanceText(dist2d(here,spots[20])*S)+' from':best>34?'Nearest landmark':'Near';
 // Measure the active layout once, including the joystick, route and notices.
 const occupied=['where','actions','mapPeek','padBox','routeBar','hintWalk','notice']
  .map($).filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());
 for(const p of present){p.el.lastChild.textContent=distanceText(p.d);p.el.hidden=false}
 for(const p of present)p.half=p.el.offsetWidth/2;
 let shown=0;
 for(const {el,x,y,half} of present.sort((a,b)=>a.d-b.d)){
  const left=x-half,right=x+half,top=y,bottom=y+52;
  if(shown>=(innerWidth<690?2:4)||left<5||right>innerWidth-5||
   occupied.some(q=>left<q.right+6&&right>q.left-6&&bottom>q.top-6&&top<q.bottom+6)){
   el.hidden=true;continue
  }
  el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translateX(-50%)';
  occupied.push({left,right,top,bottom});shown++
 }
}

function walkFrame(now){
 let dt=lastTime?clamp((now-lastTime)/1000,.001,.10):1/60;lastTime=now;
 if(sheet.open||document.hidden)return;
 if(!dirty&&!keys.size&&!pulses.size&&!stickX&&!stickY&&!drag&&Math.abs(wheelMove)<.002&&Math.abs(turnInput)+Math.abs(lookInput)<.00015&&Math.abs(forward)+Math.abs(sideways)+pace<.004&&(!trip||trip.paused)&&facingGoal===null)return;
 let jog=advance(dt,now);updateWalkCamera(jog);updateTrail();
 if(dirty||now-prevHUD>=40){updateHUD();prevHUD=now}
 dirty=0;render(now/1000)
}
scene.add(sun.target);setLight(activeLight);resize();go(location.hash==='#gate'?'20':'drone',true);
addEventListener('resize',()=>{
 const lastAspect=camera.aspect;
 resize();
 if(compact!==smallScreen()){
  compact=smallScreen();
  if(compact)collapse(true)
 }
 if(walking){
  if((lastAspect<1)!==(camera.aspect<1))resetMove();
  walkResize();return
 }
 if(lastAspect!==camera.aspect)refitView()
});

function render(t){
 if(!walking)adapt();
 const close=walking||camera.position.distanceTo(controls.target)<125;
 streets.visible=close;
 footprint.visible=walking&&player.visible;
 fringe.visible=forks.visible=close;
 updateEntrance(camera,walking,renderer);
 const range=walking?0:camera.position.distanceTo(controls.target);
 valley.update(range);
 // The horizon is a walking backdrop only. Orbit views end at the map edge.
 ridges.visible=walking;
 ridges.position.copy(camera.position);
 draw();
 projectLabels()
}

function frame(now){
 if(document.getElementById('campusApp').hidden)return;
 if(document.hidden||(location.hash==='#plan'&&window.campusPlan)){requestAnimationFrame(frame);return}
 if(walking){walkFrame(now);requestAnimationFrame(frame);return}
 {
  if(tween){let u=clamp((now-tween.start)/tween.dur),e=easeIO(u);camera.position.lerpVectors(tween.p0,tween.p1,e);camera.position.y+=4*e*(1-e)*tween.h;controls.target.lerpVectors(tween.t0,tween.t1,e);if(u>=1)tween=null;fresh()}
  if(controls.maxPolarAngle>PI/2){
   const height=Math.max(0,controls.target.y-1.4);
   controls.maxPolarAngle=PI/2+Math.asin(clamp(height/Math.max(1,camera.position.distanceTo(controls.target)),0,.18))
  }
  controls.update();if(dirty>0||controls.autoRotate){dirty--;render(now/1000)}
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visitSitePoint',e=>{if(!walking)enterWalk();jumpTo(e.detail);notifyWalk(campusLabels[e.detail].name)});
{
 // The same public link works at startup and when changing hash in an open tour.
 function applyCampusLink(initial=false){
  const hash=location.hash;
  const arrival=Number(document.getElementById('campusApp').dataset.arrival);
  if(initial&&!hash&&Number.isInteger(arrival)&&stops[arrival]){
   go(String(arrival),true);enterWalk();notifyWalk(campusLabels[arrival].name)
  }else if(stopsByHash[hash]!==undefined){
   const index=stopsByHash[hash];
   go(String(index),true);enterWalk();notifyWalk(campusLabels[index].name)
  }else if(hash==='#surroundings')go('region',initial);
  else if(hash==='#bridge-walk'){go('area-4',true);enterWalk()}
  else if(hash==='#walk')enterWalk();
  else if(hash==='#gate'&&!initial)go('20');
  if(initial){
   if(hash==='#plan'&&window.campusPlan)fresh();
   else if(walking)walkFrame(performance.now());
   else{render(0);dirty=0}
  }else fresh()
 }
 await loader?.step(92);
 if(document.getElementById('campusApp').hidden)return;
 applyCampusLink(true);
 requestAnimationFrame(frame);
 document.getElementById('campusApp').inert=location.hash==='#plan'&&!!window.campusPlan;
 document.getElementById('startHere').disabled=false;
 document.getElementById('returnCampus').disabled=false;
 if(loader)loader.finish();
 else document.getElementById('status')?.remove();
 addEventListener('hashchange',()=>{if(!document.getElementById('campusApp').hidden)applyCampusLink()});
 document.getElementById('campusApp').dataset.ready='1';
 window.performance?.mark?.('campus-ready')
}
})().catch(error=>{
 console.error('Campus initialization failed',error);
 const el=id=>document.getElementById(id);
 el('startHere').hidden=el('returnCampus').hidden=true;
 el('fallback').hidden=false;
 el('status')?.remove();
 if(stopsByHash[location.hash]!==undefined)el('planIndex').value=stopsByHash[location.hash];
 if(['#surroundings','#bridge-walk'].includes(location.hash))el('northSheet').dataset.wide='1';
 window.dispatchEvent(new Event('campusUnavailable'));
});
