// North-up plan coordinates. The shared box batches are culled near the walker.
// Building details and wall heights are interpretations, not measured elevations.
window.buildDistricts = function ({
 T,S,ROT,M,PI,local,plan,batch,post,join,obstacle,roadDist,routes,walks,cityPaths,
 outside,woods,blocked,entryLocal,tex,lin,inst,add,tones,masonry,windowM,stoneEdge,
 shadeM,slab,metal,tin,offWhite,deep,redRoof,cream,cool,pv,heading,dist2d,scene
}){
 const half=PI/2,brick=tones[2],blue=lin('#38617a'),bronze=lin('#4b5556');
 const red=M({color:0xa22f26}),saffron=M({color:0xd77623}),white=M({color:0xf3ead5});
 const beams=[],plants=[],lettering=[],shadows=[];
 const beam=(a,b,r,m=metal)=>beams.push([a,b,r,m]);
 const box=(x,y,a)=>(m,u,v,w,d,h,b=0,c=null,t=0)=>batch(m,...local(x,y,a,u,v),w,d,h,b,a,c,t);
 const close=(x,y,r=2)=>roadDist(x,y,walks,r)||roadDist(x,y,routes,r+2.6);
 function room(x,y,r){
  if(close(x,y,r+1))return false;
  for(const [u,v,w,d,a] of blocked){
   const [i,j]=local(0,0,-a,x-u,y-v);
   if(Math.abs(i)<w+r&&Math.abs(j)<d+r)return false;
  }
  return true;
 }
 function prune(x,y,w,d,a=0){
  for(let i=woods.length-1;i>=0;i--){
   const [u,v]=local(0,0,-a,woods[i][0]-x,woods[i][1]-y);
   if(Math.abs(u)<w&&Math.abs(v)<d)woods.splice(i,1)
  }
 }
 function label(text,x,y,z,width,a=0){
  lettering.push({text,x,y,z,width,a});
 }
 // Small landscape elements share one geometry and one colour buffer.
 function hedge(x,y,X,Y,h=.87,bloom=false){
  let n=Math.ceil(Math.hypot(X-x,Y-y)/1.55);
  for(let i=0;i<=n;i++){
   const u=x+(X-x)*i/n,v=y+(Y-y)*i/n;
   if(close(u,v,2.6))continue;
   plants.push([u,v,.47*h,.67,h*.61,i%2?'#577132':'#45632c']);
   if(bloom&&i%3)plants.push([u+.28,v-.16,.95*h,.36,.29,i%2?'#ce4860':'#b73354']);
  }
 }
 function bench(x,y,a=0){
  if(!room(x,y,2.2))return;
  const b=box(x,y,a);
  for(const s of [-1,1]){
   b(slab,s*1.35,0,.36,.83,.45);
   b(metal,s*1.35,-.43,.12,.14,.86)
  }
  for(let i=-1;i<=1;i++)b(redRoof,0,i*.34,3.9,.29,.08,.43);
  for(let i=0;i<2;i++)b(redRoof,0,-.52,3.9,.15,.14,.6+i*.19);
  obstacle(x,y,1.95,.54,a)
 }
 // A façade frame faces local +y. This keeps signs, doors and overhangs aligned.
 function porch(x,y,a,width,name,h=3.45){
  const b=box(x,y,a);
  b(shadeM,0,.12,width*.68,.35,3.06);
  b(windowM,0,.38,width*.64,.32,2.78,.12,blue);
  for(let i=-2;i<=2;i++)b(tin,i*width*.154,.58,.14,.15,2.78,.12);
  for(const s of [-1,1]){
   const p=local(x,y,a,s*(width/2-.56),3.55);
   if(close(...p,1.9))continue;
   b(masonry,s*(width/2-.56),3.55,1.04,1.04,h,0,brick);
   b(stoneEdge,s*(width/2-.56),3.55,1.23,1.23,.35);
   obstacle(...p,.55,.55,a)
  }
  b(slab,0,1.89,width+1,5.62,.24,h-.16);
  b(deep,0,4.68,width+.15,.25,.82,h-.42);
  b(stoneEdge,0,4.72,width+.48,.51,.09,h+.4);
  b(slab,0,2.53,width+.2,5,.10);
  if(name)label(name,...local(x,y,a,0,4.83),h,width-.63,a);
 }
 function arcade(from,to,width,h,step=10){
  const a=heading(from,to),n=Math.ceil(dist2d(from,to)/step);
  join(...from,...to,width+.75,.24,h,slab);
  for(const side of [-1,1]){
   const offset=side*width*.5;
   const start=local(...from,a,0,offset),end=local(...to,a,0,offset);
   join(...start,...end,.62,.46,h-.24,deep);
   join(...start,...end,1.05,.12,h+.23,stoneEdge);
   for(let i=0;i<=n;i++){
    const x=start[0]+(end[0]-start[0])*i/n,y=start[1]+(end[1]-start[1])*i/n;
    if(close(x,y,1.9))continue;
    batch(masonry,x,y,.84,.88,h,0,a,brick);
    batch(stoneEdge,x,y,1.14,1.12,.25,h-.48,a);
    batch(slab,x,y,1.14,1.12,.35,0,a);
    obstacle(x,y,.46,.46,a)
   }
  }
 }
 function rails(from,to,h=1,b=0){
  let n=Math.ceil(dist2d(from,to)/3.6);
  for(let i=0;i<=n;i++)post(from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n,.034,h,b,metal);
  for(let k of [.46,1])join(...from,...to,.13,.058,b+k*h,metal)
 }
 // Boundary masonry. Break runs at the forecourt, driveways and track crossings.
 const rubble=tex(512,256,(g,w,h)=>{
  g.fillStyle='#a4947d';g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
   let u=i*64+(j%2)*32,v=j*32,k=(j*7+i*17+83)%5;
   g.fillStyle=['#826455','#936f5b','#735647','#937b64','#886656'][k];
   g.beginPath();g.moveTo(u+2,v+3);g.lineTo(u+57,v+1);g.lineTo(u+64,v+6);
   g.lineTo(u+62,v+30);g.lineTo(u+6,v+31);g.lineTo(u+1,v+21);g.fill()
  }
 });
 const wall=M({map:rubble});
 function enclosure(line,h,outer=false){
  for(let i=1;i<line.length;i++){
   const p=line[i-1],q=line[i],a=heading(p,q),n=Math.ceil(dist2d(p,q)/(outer?9.3:7.5)),w=dist2d(p,q)/n;
   for(let j=0;j<n;j++){
    const x=p[0]+(q[0]-p[0])*(j+.5)/n,y=p[1]+(q[1]-p[1])*(j+.5)/n;
    let [u,v]=entryLocal(x,y);
    // Preserve the west service opening, and join the gate wings
    // exactly. Nearby parallel roads must not punch holes in the wall.
    if(outer ? (x<175&&Math.abs(y-812)<9) : (u<10&&Math.abs(v)<42)||close(x,y,w/2+2.4))continue;
    const b=box(x,y,a);
    b(outer?wall:masonry,0,0,w+.05,.63,h,0,outer?null:tones[0]);
    b(slab,0,0,w+.06,.82,.095,h);
    b(outer?deep:redRoof,-w/2,0,.86,.92,h+.16);
    b(stoneEdge,-w/2,0,1,1.05,.098,h+.16);
    obstacle(x,y,w*.5,.39,a);
    shadows.push([x,y,a,w,h])
   }
  }
 }
 enclosure(outside,2.16,true);
 enclosure([[468,516],[478,512],[634,515],[639,544],[639,591],[637,598],[473,598],[468,516]],1.7);
 enclosure([[1152,442],[1202,471],[1290,518],[1330,466],[1326,447]],1.64);
 enclosure([[326,640],[370,632],[429,640],[441,672],[442,724],[336,729],[320,702],[326,640]],.97);
 enclosure([[474,762],[465,805],[470,905],[490,947],[632,946]],.93);
 enclosure([[672,768],[810,767],[818,780],[817,900],[806,915],[680,915]],.95);
 enclosure([[916,650],[933,642],[1041,647]],1.14);
 enclosure([[849,755],[894,760],[901,810],[860,825]],1.64);
 enclosure([[689,1095],[735,1054],[843,1088],[836,1212],[811,1248],[717,1236]],.81);
 enclosure([[591,1301],[536,1417],[582,1442]],1.23);
 // Arcade, library and academic quadrangle.
 porch(621,444,0,15,'CENTRAL LIBRARY');
 porch(856,364.5,0,18,'ACADEMIC BLOCK');
 porch(826,271,0,11,'LABS');
 porch(739,487,half,12,'LECTURE HALLS');
 for(const y of [552,588])porch(792,y,half,11,y===552?'LT 9':'LT 10');
 arcade([648,449],[649,492],8.9,3.5);
 arcade([737,448],[773,429],8.8,3.55);
 arcade([785,458],[785,516],7.7,3.6);
 arcade([777,543],[777,602],7.8,3.43);
 arcade([736,400],[770,400],7.5,4.55);
 // Recessed paved entrances and glazed corners at the lecture theatres.
 for(const [x,y,w,d] of [[798,486,17,70],[818,552,31,34],[818,588,31,34],[772,463,25,22],[772,509,26,22]]){
  const h=x===798||x===772?11.48:8.82;
  batch(slab,x,y,w+.45,d+.45,.17,h+.99);
  for(let i=-1;i<=1;i++)batch(tin,x+w*.23*i,y,.68,d,.24,h+1.15);
  batch(windowM,x-w/2-.28,y,.49,d*.6,1.45,4.71,0,bronze);
 }
 hedge(658,480,659,598);hedge(724,466,725,592,.81,true);
 hedge(705,540,705,598);hedge(660,461,719,463,.77,true);
 for(let y of [485,515,548,578])for(let x of [670,720])bench(x,y,half);
 for(let y of [480,527,595])bench(762,y);
 // The long faculty shed, shorter red roof and the research park.
 porch(1108,429,0,20,'RESEARCH & ENTREPRENEURSHIP PARK',4.65);
 porch(1007,396,0,17,'FACULTY OFFICES');
 porch(944,323,PI,14,'LABORATORIES');
 for(let i=-2;i<=2;i++)for(let side of [-1,1]){
  batch(windowM,1108+side*27.4,390+i*14,.85,11,9.55,1.5,0,blue);
  batch(stoneEdge,1108+side*28,384+i*14,2,1.2,11.6);
 }
 for(const [x,y,w,d,h] of [[1007,357,50,78,6.52],[875,419,39,54,5.82],[658,1045,34,49,9.02],[482,1536,46,25,4.04],[476,1467,25,18,4.04],[1080,609,36,30,4.04]]){
  for(let s of [-1,1]){
   const t=box(x,y,s*half);
   t(windowM,0,w/2+.13,d-2,.28,1.24,h-1.86,bronze);
   for(let i=1;i<d;i+=5)t(tin,i-d/2,w/2+.31,.35,.46,h-.23,.11);
  }
 }
 batch(redRoof,875,419,40,55,.32,6.94);
 batch(shadeM,875,419,2,33,.15,7.26);
 for(let i=0;i<14;i++)batch(redRoof,875,393+i*4,40.3,.42,.1,7.26);
 hedge(850,454,853,555,.88,true);
 hedge(1069,450,1143,442,.7,true);
 // Two distinct hostel types. The low extension has a continuous light ridge.
 const ext=28*PI/180;
 porch(...local(1238,433,ext,-71.5,0),ext+half,16,'GH EXTENSION');
 porch(633,560,-half,15,'GIRLS’ HOSTEL  (GH)');
 for(let i=-6;i<=6;i++){
  const b=box(1238,433,ext);
  for(let k of [-1,1])b(offWhite,i*10.9,k*22.4,.88,1.1,10.6);
  for(let s of [-1,1])b(tin,i*10.9,11.5*s,.22,23.3,.07,11.72,null,s*.154)
 }
 // Three sides of a typical open gallery. Keep ground-level doors and portals open.
 function gallery(x,y,a,length,levels,step=3.24){
  const b=box(x,y,a),n=Math.ceil(length/8);
  for(let k=1;k<=levels;k++){
   const z=k*step+.11;
   b(slab,0,1.36,length,3.3,.16,z);
   if(k===levels)continue;
   b(masonry,0,2.9,length,.32,.61,z+.16,brick);
   b(stoneEdge,0,2.9,length+.16,.5,.066,z+.77);
   b(metal,0,2.9,length,.105,.055,z+1.06);
  }
  for(let j=0;j<=n;j++){
   let u=(j/n-.5)*length;
   let start=close(...local(x,y,a,u,2.68),2.28)?step+.17:0;
   b(masonry,u,2.68,.62,.73,levels*step-start+.17,start,tones[3]);
   if(!start)obstacle(...local(x,y,a,u,2.68),.31,.37,a)
  }
 }
 gallery(560,524,PI,143,4);
 for(let x of [570,751]){
  const sign=x===570?'BH 1':'BH 2',side=x===570?1:-1;
  for(const s of [-1,1]){
   gallery(x,844+s*61.5,s===1?0:PI,121,3);
   for(let k of [-1,1])gallery(x+s*61.5,844+k*32,-s*half,47,3);
  }
  // Entrances open into a lawn framed by four diagonal residential bars.
  const b=box(x+side*62,844,-side*half);
  b(deep,0,.64,10,.38,.94,3.3);
  label(sign,...local(x+side*62,844,-side*half,0,.88),3.8,8,-side*half);
  for(let s of [-1,1]){
   hedge(x-10,844+s*8,x+10,844+s*8,.52,true);
   bench(x,844+s*13,s>0?PI:0);
  }
 }
 porch(937.5,668,half,15,'BH 3');
 for(let y of [659,718])gallery(986,y,y===659?PI:0,94,8,3.72);
 const tilt=.445;
 for(let s of [-1,1]){
  gallery(...local(671,1395,tilt,33.5,s*37),tilt-half,64,6);
  const p=local(634,1377,tilt,-7,s*37);
  porch(...p,tilt+half,15,s===-1?'BH 4   /   T1':'BH 4   /   T2');
 }
 // Reserve the open plot along the BH4 side. The two extra towers were tendered.
 for(let j=0;j<18;j++){
  const p=local(764,1415,tilt,0,(j-8)*6);
  if(close(...p,4))continue;
  batch(tin,...p,.35,5.93,1.93,0,tilt);
  obstacle(...p,.18,2.96,tilt)
 }
 // Mess and the two parallel food-court wings facing a shared pedestrian square.
 porch(623,670,-half,19,'MESS A   /   MESS B',3.94);
 porch(426,682,-half,15,'GUEST HOUSE');
 porch(414,582,0,10,'');
 for(const [x,y,s] of [[693,649.5,1],[691,692.5,-1]]){
  const a=s>0?0:PI,b=box(x,y,a);
  for(let j=-2;j<=2;j++){
   const u=j*7.36;
   b(shadeM,u,.26,6.83,.5,2.52,.32);
   b(windowM,u,.58,5.9,.21,1.44,1,bronze);
   b(masonry,u,.68,6.4,1.47,.92,0,brick);
   b(cream,u,1,6.57,1.7,.12,.9);
   for(let k=-3;k<=3;k++)b(k%2?redRoof:stoneEdge,u+k*1.01,1.95,1,4.56,.123,2.87,null,.18);
   b(deep,u,.7,6.9,.33,.6,3.11)
  }
  for(let j=-2;j<=2;j++)label(['CAFÉ','SNACKS','FOOD COURT','JUICE','STORE'][j+2],...local(x,y,a,j*7.36,.89),3.41,6,a);
 }
 for(let x of [677,692,707])for(let y of [659,679]){
  if(close(x,y,3))continue;
  post(x,y,.095,.79,0,metal);post(x,y,.91,.12,.75,stoneEdge);
  for(let s of [-1,1])batch(redRoof,x,y+s*2.1,2.5,.78,.42);
  obstacle(x,y,1.63,2.3)
 }
 for(let i=0;i<4;i++){
  const p=local(653,668,PI/4+i*half,0,8.7);
  batch(redRoof,...p,17.5,.49,.065,.016,PI/4+i*half)
 }
 // Open-air theatre. Keep the central apron clear and break the top rail for aisles.
 for(let i=0;i<36;i++){
  const a=-.56+i*1.24/36,b=a+1.24/36;
  const r=(angle,dist)=>local(744,668,angle,dist,0);
  join(...r(a,78),...r(b,78),1.37,1.86,0,deep);
  if(i%12>1){
   join(...r(a,78),...r(b,78),.18,.075,2.85,metal);
   post(...r(a,78),.044,1.12,1.8,metal)
  }
  if(i%12===1)for(let j=0;j<14;j++)batch(stoneEdge,...r(a,65+j*.97),1.1,2,.14+j*.121,0,a);
 }
 for(let i=0;i<3;i++)batch(stoneEdge,746+i,668,1.1,31,.33-.108*i);
 for(let y of [644,692])post(741,y,.13,5.2,0,metal);
 // Hanuman Ji Temple. The north-facing façade and measurements are estimated
 // from the hostel-side photographs linked in the README.
 {
  const x=665,y=942,a=PI,b=box(x,y,a),at=(u,v)=>local(x,y,a,u,v);
  const rose=M({color:0xcb8977}),sand=M({color:0xe1a38b}),clay=M({color:0xa35e50});
  const teak=M({color:0x702c22}),brass=M({color:0xe1ad50,metalness:.42,roughness:.36});
  const stud=[],caps=[];
  function detail(geo,m,u,v,z){
   const obj=add(new T.Mesh(geo,m));
   obj.name='Temple';
   obj.position.copy(plan(...at(u,v),z));obj.rotation.y=ROT-a;
   return obj
  }
  function turned(profile,m,u=0,v=0){
   return detail(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32),m,u,v,0)
  }
  prune(x,934,12,19);
  prune(646,942,5,6);
  // Raised terrace, stone paving joints and steps to the front gate.
  blocked.push([x,y,2.35,2.45,0]);
  obstacle(x-.4,941.2,6,6.5,0);
  obstacle(x,933.9,2.1,1,0);
  b(clay,.4,.8,12.1,13.1,.38);
  b(sand,.4,.8,12.3,13.3,.095,.38);
  for(let i=-5;i<=5;i++){
   b(rose,.4+i*1.1,.8,.022,13,.005,.475);
   b(rose,.4,.8+i*1.1,12,.022,.005,.475)
  }
  for(let i=0;i<3;i++)b(i%2?rose:sand,0,9.2-i*.69,3.95,.72,.15*(i+1));
  // Pierced stone jali. Each diagonal is clipped to its panel.
  function railing(u,v,U,V,n){
   const point=(f,h)=>[...at(u+(U-u)*f,v+(V-v)*f),h];
   for(const h of [.55,1.22])join(...at(u,v),...at(U,V),.27,.13,h,rose);
   for(let i=0;i<=n;i++){
    const t=i/n,p=point(t,1.45);
    b(rose,u+(U-u)*t,v+(V-v)*t,.41,.41,.92,.47);
    b(sand,u+(U-u)*t,v+(V-v)*t,.54,.54,.085,1.34);
    caps.push(p);
    if(i===n)break;
    for(let j=-2;j<5;j++){
     const lo=Math.max(0,j/5),hi=Math.min(1,(j+2)/5);
     if(hi<=lo)continue;
     for(const dir of [-1,1]){
      const tip=f=>point((i+f)/n,.943+dir*(f*5-j-1)*.272);
      beam(tip(lo),tip(hi),.025,sand)
     }
    }
   }
  }
  for(let u of [-5.4,6.2]){railing(u,7.1,u,-5.5,5);railing(u,7.1,Math.sign(u)*1.68,7.1,2)}
  railing(-5.4,-5.5,6.2,-5.5,5);
  inst(new T.SphereGeometry(.091,10,7),sand,caps,(o,p)=>o.position.copy(plan(...p)));
  for(let s of [-1,1]){
   for(let i=0;i<7;i++){
    const u=s*(.09+i*.225);
    b(teak,u,7.12,.108,.106,.81,.5);
    stud.push([...at(u,7.19),1.17])
   }
   for(let h of [.56,1.1,1.28])b(teak,s*.8,7.1,1.58,.16,.058,h);
   const p=at(s*4.76,6.52);
   post(...p,.036,2.64,.47,metal);post(...p,.125,.135,3.045,white);
   post(...p,.205,.049,3.18,metal)
  }
  // Recessed door, relief panels, brass bosses and carved pilasters.
  b(rose,0,0,4.66,4.8,2.62,.48);
  for(let [w,h,z,m] of [[5.2,.19,.48,clay],[4.95,.086,.67,sand],[5.02,.14,2.95,sand],
   [5.6,.1,3.09,clay],[6.35,.1,3.19,rose],[7.25,.12,3.29,sand],[7.4,.055,3.41,clay]])
   b(m,0,0,w,w,h,z);
  b(shadeM,0,2.43,2.78,.1,2.17,.68);
  for(const s of [-1,1]){
   b(teak,s*.605,2.51,1.16,.105,1.86,.71);
   for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    const u=s*(.32+i*.55),z=.92+j*.36;
    b(deep,u,2.58,.44,.055,.28,z-.14);
    b(teak,u,2.62,.35,.045,.231,z-.115);
    stud.push([...at(u,2.67),z])
   }
   for(const v of [-2.33,2.43]){
    b(clay,s*1.85,v,.79,.54,2.23,.73);
    b(sand,s*1.85,v,.52,.68,2.16,.78);
    for(const h of [.76,.97,2.47,2.69,2.84])b(rose,s*1.85,v,.82,.86,.115,h)
   }
  }
  inst(new T.SphereGeometry(.036,8,6),brass,stud,(o,p)=>o.position.copy(plan(...p)));
  const arch=new T.Shape();
  arch.moveTo(-.8,0);arch.lineTo(-.8,.68);arch.lineTo(.8,.68);arch.lineTo(.8,0);
  arch.quadraticCurveTo(.58,.05,.58,.22);arch.quadraticCurveTo(.34,.21,.32,.39);
  arch.quadraticCurveTo(.1,.38,0,.54);arch.quadraticCurveTo(-.1,.38,-.32,.39);
  arch.quadraticCurveTo(-.34,.21,-.58,.22);arch.quadraticCurveTo(-.58,.05,-.8,0);
  detail(new T.ExtrudeGeometry(arch,{depth:.11,bevelThickness:.017,bevelSize:.018,bevelSegments:1,curveSegments:5}),rose,0,2.68,2.38);
  post(...at(0,3.34),.014,.44,2.86,metal);
  turned([[0,2.59],[.175,2.59],[.172,2.63],[.119,2.67],[.09,2.81],[.043,2.86],[0,2.9]],brass,0,3.34);
  post(...at(0,3.34),.034,.083,2.527,brass);
  // The shikhara curves inward. Flute the surface between stone courses.
  const radius=t=>1.32-.27*t-.69*t*t,profile=[[0,3.45],[1.51,3.45],[1.51,3.58],[1.36,3.65]];
  for(let i=0;i<13;i++){
   const t=i/13,h=3.65+2.28*t;
   profile.push([radius(t),h],[radius(t)+.033,h+.028],[radius(t+1/13),h+.161])
  }
  profile.push([.34,5.94],[0,5.94]);
  const spire=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96);
  const vertices=spire.attributes.position;
  for(let i=0;i<vertices.count;i++){
   const k=1+.064*Math.cos(Math.floor(i/profile.length)*PI/3);
   vertices.setXYZ(i,vertices.getX(i)*k,vertices.getY(i),vertices.getZ(i)*k)
  }
  spire.computeVertexNormals();detail(spire,rose,0,0,0);
  turned([[0,5.9],[.44,5.9],[.49,6],[.44,6.075],[.27,6.1],[.31,6.16],[.22,6.22],[.12,6.27],[.15,6.37],[0,6.56]],sand);
  for(const s of [-1,1])for(const j of [-1,1]){
   turned([[0,3.45],[.35,3.45],[.32,3.83],[.24,4.08],[.11,4.28],[.16,4.31],[0,4.52]],sand,s*1.65,j*1.65)
  }
  // Raised lettering follows the tower profile without relying on a system font.
  const om=new T.ShapePath();
  om.moveTo(53,98);om.bezierCurveTo(112,47,159,113,86,134);
  om.bezierCurveTo(180,99,131,261,42,159);
  om.moveTo(124,142);om.bezierCurveTo(177,144,148,80,197,90);
  om.bezierCurveTo(257,102,206,225,161,155);
  om.moveTo(125,39);om.quadraticCurveTo(157,79,203,43);
  om.moveTo(163,18);om.lineTo(163,29);
  for(const path of om.subPaths){
   let previous;
   for(const p of path.getPoints(12)){
    const u=(p.x-128)*.004,z=4.42+(128-p.y)*.004;
    const r=radius((z-3.65)/2.28)*1.064+.04;
    const point=[...at(u/S,Math.sqrt(r*r-u*u)/S),z];
    if(previous)beam(previous,point,.034,white);
    previous=point
   }
  }
  post(x,y,.021,1.37,6.35,brass);
  const pennant=new T.Shape();
  pennant.moveTo(0,0);pennant.lineTo(1.13,-.21);pennant.lineTo(0,-.48);
  detail(new T.ShapeGeometry(pennant),M({color:0xe65015,side:T.DoubleSide}),0,0,7.67);
  // Open shade pavilion on the opposite side of the hostel path.
  const shade=box(646,942,0);
  shade(rose,0,0,5.8,5.8,.05);
  shade(sand,0,0,6.25,6.25,.145,2.45);
  shade(clay,0,0,6.32,6.32,.065,2.595);
  for(const u of [-2.15,2.15])for(const v of [-2.15,2.15]){
   shade(rose,u,v,.37,.37,2.4,.05);
   shade(sand,u,v,.61,.61,.42,.05);
   shade(sand,u,v,.63,.63,.19,2.26);
   obstacle(646+u,942+v,.31,.31)
  }
  hedge(674,931,674,947,.8,true);hedge(659,950,672,950,.66,true)
 }
 // Unverified candidate by the Guest House lawn. Only the roof footprint
 // is visible from above. Keep the pavilion simple until a photo is available.
 {
  const x=440,y=623,a=-half-.09,b=box(x,y,a);
  prune(x,y,9,9);
  blocked.push([x,y,3.7,3.85,a]);
  b(redRoof,0,0,7.6,7.8,.26);
  b(stoneEdge,0,0,7.78,7.96,.09,.26);
  b(slab,0,4.35,3.6,.78,.176);
  b(cream,0,-1.67,5.36,3.3,2.49,.35);
  b(deep,0,.07,2.5,.23,2.06,.36);
  const slope=.34;
  b(stoneEdge,0,.2,3.13,.34,.16,2.42);
  b(redRoof,0,.24,2.88,.32,.076,2.35);
  for(const s of [-1,1]){
   b(redRoof,s*.56,.23,1.065,.115,1.95,.39);
   b(stoneEdge,s*1.36,.16,.24,.32,2.01,.35);
   for(let j=0;j<3;j++){
    b(deep,s*.56,.309,.88,.055,.515,.49+.625*j);
    b(redRoof,s*.56,.347,.73,.04,.445,.525+.625*j)
   }
   b(saffron,s*.16,.395,.063,.087,.22,1.22);
   for(const v of [3.04,-3.04]){
    b(stoneEdge,s*3.05,v,.55,.55,2.51,.35);
    for(const h of [.35,2.52])b(redRoof,s*3.05,v,.78,.78,.21,h)
   }
   // The two roof planes meet over an open, shaded porch.
   b(cream,0,s*3.3,7.4,.42,.22,2.66);
   b(cream,s*3.07,0,.5,6.6,.22,2.66);
   b(redRoof,s*3.07,1.45,.36,3,.15,.94);
   for(let i=0;i<6;i++)b(stoneEdge,s*3.07,.28+i*.43,.18,.18,.59,.35);
   b(stoneEdge,0,s*4.18,8.6,.18,.1,2.775);
   b(red,0,s*2.15,8.6,4.62,.138,3.18,null,s*slope);
   for(let i=-9;i<=9;i++){
    const p=local(x,y,a,i*.45,0),q=local(x,y,a,i*.45,s*4.3);
    beam([...p,3.72],[...q,2.91],.037,redRoof)
   }
  }
  b(cream,0,0,7.3,7.24,.085,2.845);
  b(stoneEdge,0,0,8.68,.29,.15,3.65);
  const hook=local(x,y,a,0,2.82);
  post(...hook,.014,.35,2.51,metal);
  for(let j=0;j<4;j++)post(...hook,.14-.027*j,.06,2.3+.057*j,saffron);
  hedge(434,617,444,617,.68);hedge(434,629,444,629,.68,true)
 }
 // Children’s playground, staff housing, shaded parking.
 prune(367,782,24,14);
 prune(433,681,17,12);
 prune(615,1025,13,13);
 prune(677,1000,11,5);
 prune(530,979,31,9);
 prune(631,1330,26,10,.445);
 prune(1154,406,12,15);
 for(const x of [352,366]){
  for(const s of [-1,1])for(const j of [-1,1])beam([x+s*5,781+j*2.4,0],[x+s*5,781,2.52],.062,red);
  join(x-5,781,x+5,781,.23,.13,2.46,saffron);
  for(let j of [-2.4,2.4]){
   for(let k of [-1,1])post(x+j+k*.89,781,.018,2,.53,metal);
   batch(red,x+j,781,1.95,.88,.086,.47)
  }
  obstacle(x,781,5,2.3);
 }
 batch(saffron,384,781,3,7,.21,.88,0,null,.44);
 batch(red,384,777,3.7,2,.23,1.61);
 for(let j of [-1,1])post(384+j*1.41,777,.07,2.1,0,metal);
 obstacle(384,780,1.8,4.3);
 for(const [x,y] of [[357,859],[418,859],[434,999],[356,1043],[414,1042],[390,1103]]){
  porch(x,y+6,0,9,'',3.15);hedge(x-18,y+20,x+17,y+20,.73,true);
  for(let s of [-1,1])batch(stoneEdge,x+s*18.8,y,1.12,11.9,11.22)
 }
 for(let i=0;i<3;i++)gallery(499+i*6-2.66,1230-i*13+5.4,.454,28,3,3.72);
 for(let p of [[338,774],[392,770],[378,796],[357,811],[391,810],[326,699],[437,722],[476,715],[528,712],[578,712],[685,732],[739,722],[619,987],[596,1093],[471,950],[365,947],[322,952]])bench(...p);
 function shelter(x,y,a,n){
  const b=box(x,y,a),w=6*n;
  prune(x,y,w/2+1,6,a);
  b(tin,0,0,w,10,.17,2.68,null,-.11);
  b(metal,0,-4,w,.36,.18,2.31);
  for(let i=0;i<=n;i++){
   const u=i*6-w/2;
   for(const v of [-4,4])if(!close(...local(x,y,a,u,v),1.8))post(...local(x,y,a,u,v),.068,v<0?2.36:2.87,0,metal);
   b(cool,u,0,.19,10,.1,2.8,null,-.11)
  }
 }
 shelter(528,485,0,9);shelter(605,486,0,8);
 shelter(902,675,0,8);shelter(695,734,0,8);
 shelter(885,251,half,6);shelter(620,1219,.445,7);
 // Cycle stands at hostel and faculty parking bays.
 const tyres=[];
 for(const [x,y,a,n] of [[528,485,0,9],[605,486,0,8],[902,675,0,8],[695,734,0,8],[885,251,half,6]]){
  for(let j=0;j<n*2;j++){
   if((j+n)%5===0)continue;
   const p=local(x,y,a,3*(j-n+.5),.25*Math.cos(j*3)),dir=a+.18*Math.cos(j*4.8);
   if(close(...p,3.2))continue;
   const point=(v,h,u=0)=>[...local(...p,dir,u,v),h];
   const frame=[red,cool,saffron,metal][j%4];
   for(const s of [-1,1]){
    tyres.push([...point(s*1.06,.326),dir]);
    beam(point(s*1.06,.326),point(-.14,.44),.022,metal);
    beam(point(s*1.06,.326),point(s*.69,.84),.018,frame)
   }
   beam(point(-.69,.84),point(-.14,.44),.022,frame);
   beam(point(.69,.84),point(-.14,.44),.026,frame);
   beam(point(-.69,.84),point(.69,.84),.021,frame);
   beam(point(.69,.84),point(.58,1.05),.021,metal);
   beam(point(.58,1.05,-.52),point(.58,1.05,.52),.02,metal);
   batch(shadeM,...local(...p,dir,0,-.69),.37,.46,.095,.84,dir);
   obstacle(...p,.42,1.61,dir)
  }
 }
 inst(new T.TorusGeometry(.302,.03,4,14),shadeM,tyres,(o,[x,y,z,a])=>{
  o.position.copy(plan(x,y,z));o.rotation.y=ROT-a+half
 });
 // Medical block, ambulance bay and SAC.
 porch(688,969,PI,12,'MEDICAL CENTRE',3.1);
 porch(619,1012,half,13,'SAC');
 batch(deep,651,1070,15,.46,1.14,5.52);
 label('SPORTS COMPLEX',651,1070.25,6.07,13);
 batch(red,688,968.56,1.4,.18,1.86,4.18);
 batch(red,688,968.48,3.5,.18,.72,4.76);
 prune(713,990,9,7);
 const van=box(711,990,0);
 van(white,0,0,9.1,3.65,2.01,.32);van(white,4.93,0,1.2,3.65,.91,.32);
 van(windowM,4.58,0,.14,3.45,.86,1.29,bronze);
 for(let s of [-1,1]){
  van(red,0,s*1.84,9.12,.07,.23,.8);
  van(windowM,3.35,s*1.86,2.1,.075,.78,1.31,blue);
  van(red,-1.5,s*1.84,1.6,.08,.24,1.48);van(red,-1.5,s*1.84,.46,.08,.82,1.2);
  for(let t of [-1,1])beam([.5+711+t*3,990+1.57*s,.39],[.5+711+t*3,990+1.97*s,.39],.38,shadeM)
 }
 van(red,3,0,.66,2.19,.16,2.33);obstacle(711,990,5.6,1.96);
 // Openings at each court entrance. One net texture with alpha-cut wire.
 const meshTex=tex(128,128,g=>{
  g.strokeStyle='#36423e';g.lineWidth=3;
  for(let a=-128;a<256;a+=32)for(let s of [-1,1]){
   g.beginPath();g.moveTo(a,0);g.lineTo(a+s*128,128);g.stroke()
  }
 },4,3,false);
 const wire=M({map:meshTex,side:T.DoubleSide,alphaTest:.31,roughness:1});
 const screens=[];
 function net(x,y,X,Y,h,b=0,solid=false){
  const w=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x),n=Math.ceil(w/9);
  for(let i=0;i<n;i++){
   const p=local(x,y,a,w*(i+.5)/n,0);
   screens.push([...p,w/n,h,b,a]);
   if(solid)post(...local(x,y,a,w*i/n,0),.061,h,b,metal)
  }
  join(x,y,X,Y,.15,.075,h+b,solid?metal:white);
  if(solid){
   post(X,Y,.061,h,b,metal);
   obstacle((x+X)/2,(y+Y)/2,w/2,.1,a)
  }
 }
 for(let line of [[503,987,581,987],[581,987,581,1010],[581,1021,581,1050],[581,1050,581,1077],
 [581,1090,581,1117],[581,1117,503,1117],[503,1117,503,1051],[503,1051,503,987],[503,1051,581,1051]])
  net(...line,3.45,0,true);
 for(const x of [524,560])for(const s of [-1,1]){
  const y=1019+s*29.8;
  post(x,y,.098,3.71,0,metal);batch(white,x,y-s*2.28,3.46,.21,1.13,2.92);
  batch(shadeM,x,y-s*2.42,1.22,.07,.41,3.13);
  batch(white,x,y-s*2.50,.98,.06,.32,3.19);
  beam([x,y,2.43],[x,y-s*2.25,3.3],.071);
  let rim=add(new T.Mesh(new T.TorusGeometry(.235,.023,6,20),red));
  rim.position.copy(plan(x,y-s*3.02,3.05));rim.rotation.x=half;
  for(let i=0;i<8;i++){
   let a=PI*i/4;
   beam([x+.43*Math.cos(a),y-s*3.02+.43*Math.sin(a),3.05],
        [x+.27*Math.cos(a+.34),y-s*3.02+.27*Math.sin(a+.34),2.68],.009,white)
  }
 }
 for(let [x,y,w,b,h] of [[522,1084,25,0,.99],[561,1070,20,1.43,1],[561,1100,20,1.43,1]]){
  const across=b===0;
  if(across)net(x-w/2,y,x+w/2,y,h,b);else net(x,y-w/2,x,y+w/2,h,b);
  for(let s of [-1,1])post(across?x+s*w/2:x,across?y:y+s*w/2,.075,h+b+.09,0,metal);
  obstacle(x,y,w*.5,.08,across?0:half)
 }
 for(let i=0;i<4;i++){
  batch(redRoof,497-i,1021,1.32,49,.18+i*.21);
  batch(stoneEdge,497-i,1021,1.38,49,.061,.18+i*.21);
 }
 // Playing fields and long sheltered edge west of the cricket ground.
 for(let s of [-1,1]){
  const origin=local(192,1604,.46,0,s*99);
  const pt=(u,v)=>local(...origin,.46,u,s*v);
  net(...pt(-7.1,3),...pt(7.1,3),2.47);
  for(let j of [-1,1]){
   net(...pt(j*7.1,0),...pt(j*7.1,3),2.45);
   beam([...pt(j*7.1,0),2.47],[...pt(j*7.1,3),2.47],.054,white);
   const flag=local(192,1604,.46,j*60,s*99);
   post(...flag,.025,1.52,0,white);batch(saffron,...local(...flag,.46,.4,0),.82,.04,.38,1.16,.46);
  }
  for(let k=-1;k<=1;k++)post(...local(50,1533,.52,k*.18,s*18.9),.019,.716,0,cream);
  batch(cream,...local(50,1533,.52,0,s*18.9),.45,.05,.031,.716,.52)
 }
 const fenceBatch=inst(new T.PlaneGeometry(1,1),wire,screens,(o,[x,y,w,h,b,a])=>{
  o.position.copy(plan(x,y,b+h/2));o.scale.set(w*S,h,1);o.rotation.y=ROT-a;
 });
 fenceBatch.castShadow=false;
 for(let i=0;i<5;i++){
  const p=local(-99,1466,2.125,(i-2)*27,0);
  shelter(...p,2.125,4);
  for(let j=-1;j<=1;j++)bench(...local(...p,2.125,j*6,0),2.125+PI)
 }
 // LICAI. The aerial footprint determines the two wings. The glazing and
 // inclined steelwork interpret the published architectural concept.
 function curtain(x,y,a,w,floors){
  const b=box(x,y,a),h=floors*3.72,n=Math.ceil(w/5);
  b(windowM,0,1.04,w,.23,h-.4,.44,blue);
  for(let i=0;i<=n;i++)b(tin,-w/2+i*w/n,1.24,.23,.33,h+.2,.25);
  for(let i=0;i<floors;i++){
   b(offWhite,0,1.5,w+.28,.8,.33,i*3.72+.34);
   b(cool,0,1.3,w,.35,.66,i*3.72+.66);
   b(tin,0,1.25,w,.31,.083,i*3.72+2.88)
  }
  b(white,0,1.6,w+.75,3.6,.42,h);
  for(let j=0;j<n-1;j+=4){
   const u=-w/2+(j+2)*w/n;
   if(x===260 && Math.abs(u+4)<12)continue;
   for(let s of [-1,1])beam([...local(x,y,a,u,3),.07],[...local(x,y,a,u+s*w/n*1.6,3),7.6],.24,white);
  }
 }
 curtain(184,1120,half,206,5);
 curtain(260,1144,-half,241,4);
 curtain(127,1283.5,0,112,5);
 curtain(70,1256,half,50,5);
 curtain(213,965,PI,55,5);
 for(let k=0;k<7;k++){
  const y=1018+k*31;
  batch(pv,208,y,38,19,.14,20.16,0,null,.09);
  for(let s of [-1,1])batch(tin,190+s*2,y,.36,19,1.02,19.18)
 }
 for(let k=0;k<13;k++){
  let y=1000+k*19;
  beam([179,y,18.75],[202,y,22.23],.16,white);
  beam([202,y,22.23],[236,y,19.62],.16,white);
  beam([180,y,18.77],[235,y,19.6],.1,tin);
  beam([199,y,19.18],[202,y,22.23],.11,white)
 }
 batch(tin,202,1114,.66,229,.45,22.04);
 porch(261.32,1140,-half,22,'LICAI',5.2);
 arcade([262,961],[262,989],9,4.33);
 // Pump buildings, water storage and appliance doors along the southern road.
 porch(1041,583.5,PI,13,'');
 for(let i=-1;i<=1;i++){
  const p=local(476,1467,tilt,i*7.72,-9.21);
  batch(red,...p,6.83,.26,3.44,.1,tilt);
  for(let k=0;k<8;k++)batch(k===5?cool:deep,...local(...p,tilt,0,-.17),6.81,.12,k===5?.38:.051,.26+k*.4,tilt)
 }
 label('FIRE STATION',...local(476,1467,tilt,0,-9.44),4.15,17,PI+tilt);
 for(let [x,y] of [[886,776],[888,791],[490,1500],[501,1506]]){
  post(x,y,2.23,2.4,0,cool);post(x,y,2.31,.18,2.36,slab);
  for(let k=0;k<3;k++)post(x,y,2.27,.092,.34+k*.78,metal)
 }
 for(let [x,y] of [[875,802],[882,802],[897,802],[514,1529],[524,1534]]){
  batch(tin,x,y,5,7,2.28);batch(deep,x,y,5.14,7.13,.14,2.26);obstacle(x,y,2.5,3.5)
 }
 // Pole-mounted lamps, short seat walls, and intersection paving.
 const nodes=[[649,466],[650,501],[651,532],[653,604],[696,470],[696,532],[697,607],[734,472],[733,529],[733,613],[718,666],[716,713],[653,724],[654,845],[654,903],[733,447]];
 for(const [x,y] of nodes){
  for(let s of [-1,1])for(let j of [-1,1]){
   const u=x+s*5.3,v=y+j*5.3;
   if(!room(u,v,.62))continue;
   batch(masonry,u,v,1.25,1.25,.52,0,0,brick);
   batch(stoneEdge,u,v,1.47,1.47,.084,.52);
   if(s===1&&j===1){
    post(u,v,.066,3.61,.53,metal);post(u,v,.31,.15,4.04,cream);
    post(u,v,.37,.083,4.19,metal)
   }
  }
 }
 const edging=[];
 for(const path of walks)for(let i=1;i<path.length;i++){
  const a=heading(path[i-1],path[i]),l=dist2d(path[i-1],path[i]),n=Math.ceil(l/9);
  for(let j=0;j<n;j++)for(let s of [-1,1]){
   const p=local(...path[i-1],a,l*(j+.5)/n,2.63*s);
   if(p[1]<165||Math.hypot(p[0]-715,p[1]-328)<77||close(...p,1.94))continue;
   edging.push([...p,a,l/n]);
  }
 }
 for(const [x,y,a,w] of edging)batch(slab,x,y,w-.05,.34,.054,-.013,a);
 // Shared atlas for building names. Render only one combined set of triangles.
 const atlas=tex(1024,128*lettering.length,(g,w,h)=>{
  g.fillStyle='#603027';g.fillRect(0,0,w,h);
  g.fillStyle='#fff2cd';g.textAlign='center';g.textBaseline='middle';
  lettering.forEach(({text,width},i)=>{
   const size=Math.min(98,Math.floor(1190/width));
   g.font='bold '+size+'px sans-serif';
   g.fillText(text,w/2,i*128+65,w*.94)
  });
 });
 atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;
 const verts=[],uv=[];
 lettering.forEach(({x,y,z,a,width},i)=>{
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const p=plan(...local(x,y,a,(s-.5)*width,.036),z+(t-.5)*.69);
   verts.push(p.x,p.y,p.z);uv.push(s,1-(i+.98-.96*t)/lettering.length)
  }
 });
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 const signs=add(new T.Mesh(geometry,M({map:atlas})),false);
 signs.name='Building names';
 inst(new T.IcosahedronGeometry(1,1),M({color:0xffffff}),plants,(o,[x,y,z,r,h])=>{
  o.position.copy(plan(x,y,z));o.scale.set(r,h,r*.86);o.rotation.y=x+y
 },p=>lin(p[5]));
 for(const m of new Set(beams.map(v=>v[3]))){
  const up=new T.Vector3(0,1,0);
  inst(new T.CylinderGeometry(1,1,1,10),m,beams.filter(v=>v[3]===m),(o,[a,b,r])=>{
   const p=plan(...a),q=plan(...b),dir=q.clone().sub(p);
   o.position.lerpVectors(p,q,.5);o.scale.set(r,dir.length(),r);
   o.quaternion.setFromUnitVectors(up,dir.normalize())
  })
 }
 // Draw courtyards under walks, then add contact shadows and play markings.
 function ground(g,stroke,area,turn,blotch){
  for(let [x,y,w,d,a,c] of [[366,782,86,41,0,'#9c9857'],[692,669,58,62,0,'#c59475'],
   [772,667,77,73,0,'#ad9066'],[692,986,72,38,0,'#c3aa87'],[652,1041,84,83,0,'#c0a784'],
   [249,1129,79,284,0,'#b4a490'],[912,682,62,38,0,'#a79786'],[665,938,15,24,0,'#bc9682'],[440,623,11,11,-.09,'#c7aa8c'],
   [1178,417,54,52,.49,'#b4a082'],[721,578,160,52,0,'#7c914a'],[912,364,207,95,0,'#b3a183'],
   [638,431,97,41,0,'#c4a27d'],[509,1500,82,96,tilt,'#ac9a7e']]){
   turn(x,y,a,()=>{g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d)})
  }
  for(const x of [570,751])blotch(x,844,25,'#789143');
  for(const [x,y] of nodes)blotch(x,y,7,'#ac8263');
  for(const [x,y] of [[563,560],[606,560],[856,330],[752,488]])blotch(x,y,11,'#748543');
  for(let i=0;i<6;i++)stroke([[700+i*17,1110+i*4],[678+i*17,1187+i*4]],'#93754a',3);
 }
 function finish(g,stroke,area,turn,blotch){
  for(const [x,y,a,w,h] of shadows)turn(x,y,a,()=>{
   g.fillStyle='rgba(57,39,33,.28)';g.fillRect(-w/2,-h,w,2*h)
  });
  // Light joints on the pedestrian paving and red earth on the western track.
  for(const path of walks){
   if(path.some(p=>p[0]<-110)||path.some(p=>p[0]===311&&p[1]===591)){
    stroke(path,'#b27a59',4.6);continue
   }
   for(let i=1;i<path.length;i++){
    const p=path[i-1],a=heading(p,path[i]);
    for(let j=1.3;j<dist2d(p,path[i]);j+=2.5){
     const q=local(...p,a,j,0);
     if(roadDist(...q,routes,6)||q[1]>1400||q[1]<379)continue;
     stroke([local(...q,a,0,2.42),local(...q,a,0,-2.42)],'rgba(88,55,38,.43)',.22)
    }
   }
  }
  for(const [x,y] of nodes){
   g.strokeStyle='#93634d';g.lineWidth=.46;g.strokeRect(x-4.3,y-4.3,8.6,8.6);
   g.strokeStyle='#f0d7b5';g.strokeRect(x-3.6,y-3.6,7.2,7.2)
  }
  for(const x of [570,751]){
   blotch(x,844,21,'#819454');stroke([[x-23,844],[x+23,844]],'#ccb48b',4);
   for(let s of [-1,1])stroke([[x,844],[x,844+s*17]],'#bba67e',3);
  }
  for(let i=0;i<7;i++)stroke([[681,656+5*i],[703,656+5*i]],'rgba(124,81,61,.46)',.28);
  g.fillStyle='#50748c';g.fillRect(504,1052,37,65);g.fillStyle='#bb9465';g.fillRect(541,1052,39,65);
  g.strokeStyle='#f4edcf';g.lineWidth=.51;
  g.strokeRect(511.7,1061.7,20.6,44.6);g.strokeRect(514.3,1061.7,15.4,44.6);
  g.strokeRect(514.3,1072,15.4,24);stroke([[522,1072],[522,1096]],'#f4edcf',.51);
  for(let y of [1070,1100]){
   g.strokeRect(544.1,y-8.45,33.8,16.9);
   // Volleyball nets run across the short dimension.
   for(let k of [-1,1])stroke([[561+k*5.63,y-8.45],[561+k*5.63,y+8.45]],'#f4edcf',.51)
  }
  for(const s of [-1,1])turn(192,1604,.46,()=>{
   blotch(0,s*78,.79,'#e9e0bf');
   g.lineWidth=.55;g.strokeStyle='#eadebf';g.beginPath();
   g.arc(0,s*78,17,s===1?PI*1.2:.2*PI,s===1?PI*1.8:.8*PI);g.stroke()
  });
 }
 return {ground,finish,walls:shadows};
};
