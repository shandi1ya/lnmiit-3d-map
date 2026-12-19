// Local north-up drawing. One landscape unit = four campus units (2.1296 m).
// Hand-interpreted, generalized shapes, no map tiles or external dependencies.
window.LNRegion=(()=>{
 const toPlan=([u,v])=>[(u-552)*4,(v-244)*4],toArea=([x,y])=>[552+x/4,244+y/4];
 const bounds=[-44,-294,1516]; // exceeds 1 km beyond all four extremes of the boundary
 // Camera targets only. Surrounding terrain has no map labels.
 const targets=[
  [704,411],[423,449],[1195,795],[539,524],[394,828],[857,17],
  [955,468],[930,830],[330,1005],[680,725],[634,307],[524,-159]
 ];
 const reservoir=[
  [412,-365],[479,-341],[532,-309],[606,-298],[647,-276],[675,-236],[695,-151],[726,-120],
  [805,-91],[861,-27],[896,8],[944,14],[1028,-13],[1071,8],[1091,48],[1081,81],[1098,145],
  [1138,183],[1150,245],[1219,276],[1234,332],[1299,417],[1320,484],[1311,558],[1288,625],
  [1313,686],[1381,744],[1510,763],[1510,1270],[755,1270],[775,1226],[741,1196],[653,1139],
  [594,1094],[567,994],[531,972],[472,929],[443,909],[425,944],[391,918],[333,853],
  [300,862],[246,844],[194,868],[113,850],[-90,885],[-90,615],[67,610],[95,544],[114,500],
  [127,431],[151,369],[170,309],[151,294],[68,250],[4,219],[-90,184],[-90,108],
  [39,161],[82,201],[141,240],[171,258],[187,295],[171,348],[160,411],[148,466],[153,503],
  [196,548],[178,607],[184,650],[231,681],[266,708],[295,761],[335,776],[394,762],[415,784],
  [455,744],[491,758],[479,780],[522,800],[525,836],[558,837],[578,850],[613,871],[642,920],
  [698,946],[725,936],[779,950],[824,1002],[866,1055],[945,1057],[975,1027],[956,975],
  [910,932],[851,896],[826,866],[818,812],[834,788],[844,854],[899,895],[986,965],
  [1007,1008],[1020,1038],[1027,974],[1047,930],[1059,867],[1118,850],[1087,835],[1030,850],
  [995,815],[1024,775],[1098,745],[1158,756],[1146,727],[1117,704],[1123,659],[1137,602],
  [1176,588],[1141,568],[1120,560],[1150,523],[1198,537],[1207,489],[1191,461],[1163,456],
  [1126,434],[1120,393],[1089,360],[1128,327],[1083,315],[1060,289],[1002,309],[1018,289],
  [1067,266],[1038,205],[998,239],[1008,193],[1052,182],[1014,154],[980,109],[998,72],
  [1045,57],[950,63],[887,48],[837,16],[810,-20],[755,-52],[712,-80],[679,-119],[664,-184],
  [642,-222],[595,-263],[541,-253],[462,-277],[396,-311]
 ];
 const roads=[
  // Local links to Rupa Ki Nangal, the tank lanes and the western bank.
  [[-74,85],[70,110],[150,144],[207,189],[247,222],[280,284],[291,324],[278,394],[310,415],[349,428],[384,424],[449,392],[518,268]],
  [[-65,448],[70,477],[173,500],[292,503],[370,503],[413,495],[522,562]],
  [[232,503],[230,560],[203,647],[218,661]],[[310,415],[290,503],[330,602],[335,639]],
  [[390,425],[389,462],[409,495],[407,546],[366,626],[349,661]],
  [[414,495],[449,392],[594,427]],[[439,418],[421,461],[395,454]],[[468,401],[452,443],[429,437]],
  [[486,632],[446,625],[429,633],[400,667]],[[443,727],[354,733],[348,748],[416,781]],
  [[495,647],[447,730],[469,744],[539,658]],[[468,744],[440,834]],
  [[367,734],[389,690],[398,674]],[[343,388],[365,366],[395,367],[397,408]],
  [[626,334],[551,292],[487,289]],[[521,267],[497,265],[494,247],[389,205],[406,154],[432,66]],
  [[571,448],[602,454]],[[499,91],[539,139],[528,185],[521,267],[553,285],[634,278]],
  [[514,478],[553,493]],[[426,495],[443,457],[471,459]],[[183,500],[200,470],[226,478],[205,406]],
  // Northern road fork, switchbacks around the bare ridge and the stream crossing.
  [[408,54],[405,-100],[388,-132],[321,-233],[256,-333]],
  [[403,-99],[440,-103],[479,-149],[534,-222],[629,-218],[634,-22],[605,29],[553,107]],
  [[405,-15],[441,-14],[491,9],[468,82]],[[420,59],[446,-23],[405,-34]],
  [[501,99],[530,7],[585,21],[601,29],[727,87],[762,112],[825,76],[862,12],[905,-85],[1016,-132],[1074,-192],[1065,-297]],
  [[505,96],[461,190],[421,209]],[[602,28],[672,-32],[687,-9]],
  [[763,112],[831,148],[781,253],[741,229],[693,210]],[[825,145],[784,164],[746,229]],
  [[932,-97],[1014,-132],[1107,-81],[1155,-171],[1264,-138],[1314,-34]],
  [[1022,-140],[995,-182],[1074,-192],[1169,-209],[1206,-301]],
  [[1140,-112],[1155,-171],[1153,-241],[1195,-235],[1249,-218],[1264,-138]],
  [[768,244],[840,290],[886,343],[933,357],[981,372],[1084,390],[1088,424],[1104,450],[1126,457],[1132,526],[1120,563],[1082,641],[1117,665],[1108,734]],
  // Dirt tracks east of the hostels and the farm belt south of the ground.
  [[931,357],[901,409],[882,450],[829,576],[848,594],[899,608],[922,710]],
  [[882,463],[970,502],[992,444],[1015,379]],[[970,502],[945,574],[898,558],[918,477]],
  [[928,386],[888,409],[796,488]],[[896,461],[849,418]],[[866,495],[785,462]],[[849,531],[813,516],[824,477]],
  [[912,602],[989,560],[1010,567],[1044,583]],[[1043,385],[1028,494],[1095,530],[1120,563],[1163,577]],
  [[786,254],[815,286],[846,296],[907,286],[986,278],[1013,203],[1007,145]],
  [[848,294],[871,226],[914,184]],[[810,143],[909,216],[987,278],[978,339]],
  [[499,627],[557,675],[579,688],[630,698],[690,711],[731,698],[805,689],[919,712],[978,721],[1035,741],[1108,734]],
  [[632,698],[604,781],[570,804]],[[692,710],[669,780]],[[767,693],[790,728],[821,777],[833,812],[790,958],[796,969],[908,1032],[950,1022]],
  [[977,720],[993,771],[1009,927],[995,957],[997,1004],[1016,1030],[1000,1031]],
  [[803,749],[778,777],[741,765]],[[745,740],[767,704]],[[866,940],[908,917],[927,954],[892,967]],
  [[938,892],[961,875],[1001,879]],[[575,686],[539,734],[526,727],[554,679]],
  [[340,947],[388,957],[432,967],[452,1002],[488,1017],[513,990],[566,1001],[555,1127],[666,1198],[638,1280]],
  [[278,874],[287,933],[340,947]],[[472,1011],[439,1142],[390,1260]],[[304,1109],[407,1058],[442,1082]],
  [[348,1206],[421,1200],[495,1141],[555,1127]],[[280,1045],[253,1021],[217,1002],[172,1009]]
 ];
 const dirt=[
  [[664,215],[669,230],[685,236],[739,263],[769,289],[810,314],[845,337],[890,356]],
  [[737,221],[756,185],[779,167],[806,168]],[[884,342],[925,317],[957,312],[979,315]],
  [[912,466],[1005,501],[1023,462],[1094,489]],[[894,549],[959,581],[1005,553],[1067,533]],
  [[1048,572],[1093,607],[1069,662],[1078,698]],[[1064,509],[1023,542],[970,606],[964,679],[927,679]],
  [[857,592],[811,567],[779,610],[760,644],[730,677]],[[590,698],[539,793],[587,814],[641,745]],
  [[645,718],[614,803],[598,852]],[[707,711],[681,805],[666,911]],[[809,739],[866,750],[919,749]],
  [[947,712],[951,769],[987,830],[994,886]],[[710,857],[773,872],[818,863]],
  [[446,594],[339,562],[310,585],[231,554]],[[183,350],[243,398],[279,396]],[[268,261],[292,249],[367,255],[402,220]],
  [[307,346],[337,337],[325,287],[396,306],[426,242]],[[315,501],[358,510],[368,543],[389,545]],
  [[505,385],[484,451],[547,481]],[[601,381],[527,347],[490,366]],[[559,140],[585,152],[566,191]],
  [[221,-116],[250,-23],[341,-5],[331,18]],[[323,-234],[202,-200],[168,-101]],
  [[813,-63],[780,34],[746,77]],[[938,66],[889,114],[858,167],[820,212]],
  [[42,351],[78,371],[131,377]],[[271,976],[317,1025],[269,1129],[192,1192]]
 ];
 // Main road ties in to the same centreline as the gate forecourt.
 function arterial(highway){
  return [[-32,-89],[95,-54],[206,-30],[309,15],[408,54],[501,96],[559,126],
   ...highway.map(toArea),[442,728],[408,787],[359,907],[316,974],[271,1082],[275,1096],[328,1128],[359,1200],[357,1210]]
 }
 const quarry=[[388,-286],[453,-325],[525,-300],[565,-245],[620,-200],[581,-156],[611,-123],[629,-86],[622,-29],[600,8],[537,-1],[469,-41],[493,-110],[434,-142],[402,-186]];
 const dry=[[755,231],[846,93],[963,67],[1017,120],[976,290],[1014,370],[924,358],[842,547],[725,519],[791,379]];
 const forest=[[-59,859],[215,815],[282,894],[310,971],[273,1074],[324,1124],[318,1235],[-59,1234]];
 // Clusters follow visible roof groups. Individual roof outlines and heights are estimates.
 const clusters=[
  [421,443,30,47,39,.43],[446,410,23,14,11,.28],[465,372,13,24,9,.44],[393,470,17,18,10,.13],
  [517,247,14,34,10,.25],[516,131,16,20,8,.4],[541,163,12,12,4,.41],[454,269,12,15,5,.28],
  [566,398,14,10,6,.28],[632,311,11,11,4,.45],[572,435,11,6,3,.27],[518,491,20,10,7,.41],
  [366,579,14,16,4,.4],[274,522,16,16,6,.1],[235,420,13,13,5,.11],[225,641,17,14,6,.21],[252,587,9,17,3,.19],
  [391,83,23,18,10,.27],[431,10,30,34,21,.34],[495,69,15,13,4,.4],[638,174,15,11,6,.45],
  [269,-110,30,29,16,.16],[175,-182,37,34,16,.35],[232,-223,30,32,15,.44],[116,78,30,30,17,.38],
  [883,532,21,39,8,.36],[981,479,16,15,5,.37],[1005,512,23,16,4,.22],[928,604,25,21,8,-.19],
  [1041,565,27,16,6,.33],[951,559,13,13,4,.37],[1015,610,15,12,5,.2],[1063,691,23,14,7,.29],
  [609,734,25,19,6,.29],[655,742,21,27,8,.28],[676,754,12,11,5,.26],[697,808,18,27,6,.34],
  [959,828,30,34,25,-.1],[934,850,24,28,16,-.18],[984,912,16,39,13,-.15],[861,919,13,24,8,.34],
  [821,934,10,16,4,.31],[1011,973,12,21,8,.1],[905,1012,13,7,4,-.27],[789,821,10,7,2,.22],
  [419,946,31,16,11,.35],[337,980,16,16,8,.35],[532,1069,27,41,13,.25],[384,1139,25,21,15,-.24],
  [448,1178,31,22,14,.2],[211,1136,24,23,12,.33],[281,1012,24,17,8,-.17],[773,180,12,12,4,.27],
  [1046,-131,24,14,5,.37],[1208,-92,27,21,9,.31],[1100,-147,19,18,6,.05]
 ];
 const inside=([x,y],poly)=>{
  let hit=false;
  for(let j=poly.length-1,i=0;i<poly.length;j=i++){
   const [a,b]=poly[i],[c,d]=poly[j];
   if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
 };
 const distance=([x,y],[a,b],[c,d])=>{
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-t*u,y-b-t*v)
 };
 function relief(x,y){
  // Only the exposed ridges receive relief. Valley roads and the campus
  // retain a flat walking surface. Heights are artistic estimates in metres.
  const mound=(u,v,w,h)=>Math.max(0,1-((x-u)/w)**2-((y-v)/h)**2)**2;
  const undulation=1+Math.sin(.071*x+.043*y)*.08+Math.sin(.11*y-.05*x)*.06;
  return -.095+undulation*(27*mound(501,-195,99,111)+12*mound(562,-81,59,78)
   +17*mound(142,1053,110,182)+7*mound(905,211,102,112)+4*mound(827,269,55,53))
 }
 // Crown radii are in metres. Coordinates on the landscape use four plan units.
 const crownScale=1.19;
 function generate(highway,outside,metresPerUnit=2.1296){
  const main=arterial(highway),site=outside.map(toArea),houses=[],trees=[],parcels=[];
  let seed=8113;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=list=>list[Math.floor(random()*list.length)];
  // Index expanded house footprints once instead of scanning the entire village
  // for every tree and building. The largest candidate radius is under six units.
  const houseGrid=new Map(),key=(x,y)=>x+1024*y;
  function nearby(x,y){return houseGrid.get(key(Math.floor(x/32),Math.floor(y/32)))}
  const corridors=[main,...roads,...dirt];
  const valid=(p,r)=>{
   const [x,y]=p;
   if(inside(p,reservoir)||inside(p,site)||inside(p,quarry))return false;
   if(x>657&&x<718&&y>216&&y<278)return false;
   for(const path of corridors){
    const safe=r+(path===main?3:path===roads[0]?1.5:1);
    for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i];
     if(x<Math.min(a[0],b[0])-safe||x>Math.max(a[0],b[0])+safe||y<Math.min(a[1],b[1])-safe||y>Math.max(a[1],b[1])+safe)continue;
     if(distance(p,a,b)<safe)return false
    }
   }
   return true
  };
  function home(x,y,w,d,a,h,roof){
   const buffer=Math.max(.5*Math.hypot(w,d)+6,(w+d)*.59);
   const bounds=[x,y,w,d];
   for(let i=Math.floor((x-buffer)/32);i<=Math.floor((x+buffer)/32);i++)
    for(let j=Math.floor((y-buffer)/32);j<=Math.floor((y+buffer)/32);j++){
     const cell=key(i,j);
     if(!houseGrid.has(cell))houseGrid.set(cell,[]);
     houseGrid.get(cell).push(bounds)
    }
   houses.push([x,y,w,d,a,h,roof||pick(['#beb4a1','#ddd5bd','#b68766','#ddd1ad','#aec2bd','#aea496']),pick(['#ae7953','#c9ab87','#e2d6b7','#c3b19e','#d7bc95'])])
  }
  // Rows of sheds opposite the west gate, roadside shops, farm compounds.
  for(let j=0;j<4;j++)home(548-j,421+j*5.5,26,4.45,.28,3.8,'#858eaa');
  for(const q of [[567,396,9,6,.29,4.2],[570,437,7,4,.39,3.8],[629,318,7.4,4,.43,3.3],
   [635,307,6,4,.45,3.5],[643,302,6.8,4,.44,3.3],[579,401,8,4,.3,4.4],[522,484,11,5,.39,3.7],
   [531,505,10,6,.4,4.1],[885,508,10,4,-1.2,4],[876,527,11,4,-1.22,4.1],[899,563,18,5,-1.2,4],
   [872,553,10,6,-1.2,4.4],[964,480,9,4,-1.17,4],[514,666,12,6,.6,4.4],
   [614,722,9,6,.25,4.5],[662,735,12,6,.19,5],[935,846,15,5,-.1,4.2],
   [419,951,11,5,.45,6],[430,956,11,5,.45,6],[533,1042,7,9,.14,5.6]])home(...q);
  for(let [cx,cy,w,h,n,a] of clusters){
   for(let j=0;j<n*7&&n>0;j++){
    const x=cx+(random()-.5)*2*w,y=cy+(random()-.5)*2*h;
    const length=3.7+random()*5,depth=2.9+random()*3.5,r=Math.hypot(length,depth)/2;
    if(!valid([x,y],r)||nearby(x,y)?.some(([u,v,l,d])=>(x-u)**2+(y-v)**2<(r+.5*Math.hypot(l,d))**2))continue;
    home(x,y,length,depth,a+(random()-.5)*.27,3.4+Math.floor(random()*1.27)*3.05);n--
   }
  }
  const farm=['#a79059','#bda064','#998251','#9a9d5b','#767d43','#949451','#b49b69','#bda774','#b38b5c','#7b8c4a','#6f8446','#60793f','#869052'];
  // Subdivide tilted field blocks along straight irrigation edges.
  function parcel(corners,depth){
   const [a,b,c,d]=corners;
   const span=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
   const w=span(a,b),h=span(a,d);
   if(depth>0&&w*h>550+random()*1250){
    const t=.34+random()*.32;
    const mix=(p,q)=>p.map((k,i)=>k+(q[i]-k)*t);
    if(w>h){const l=mix(a,b),r=mix(d,c);parcel([a,l,r,d],depth-1);parcel([l,b,c,r],depth-1)}
    else{const l=mix(a,d),r=mix(b,c);parcel([a,b,r,l],depth-1);parcel([l,r,c,d],depth-1)}
   }else parcels.push([corners,pick(farm),random()>.3])
  }
  const point=(i,j)=>[-450+i*171-j*50+Math.sin(i*14+j*57)*31,-480+i*48+j*166+Math.cos(4*i+18*j)*28];
  for(let i=0;i<16;i++)for(let j=-4;j<13;j++){
   const [x,y]=point(i,j);if(x< -280||x>1540||y< -580||y>1310)continue;
   parcel([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],7)
  }
  const canopy=['#495e32','#526632','#394f2e','#68703c','#637738','#4d6832'];
  function tree(x,y,k=1){
   if(!valid([x,y],.3)||nearby(x,y)?.some(([u,v,w,h])=>Math.abs(x-u)+Math.abs(y-v)<(w+h)*.59))return;
   trees.push([x,y,k*(1.45+random()*2.22),pick(canopy)])
  }
  for(let [poly] of parcels){
   if(random()<.58)continue;
   let [[a,b],[c,d]]=poly;
   for(let f=0;f<1;f+=.112){
    const x=a+(c-a)*f+random(),y=b+(d-b)*f+random();
    if(x>40&&x<1350&&y>-274&&y<1190&&!inside([x,y],dry))tree(x,y)
   }
  }
  for(const path of [main,...roads,site,reservoir]){
   for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[X,Y]=path[j],a=Math.atan2(Y-y,X-x),n=Math.ceil(Math.hypot(Y-y,X-x)/3.7);
    for(let i=0;i<n;i++)for(const s of [-1,1]){
     if(random()>(path===site?.95:path===main?.77:.35))continue;
     let t=i/n,r=s*(random()*3+(path===main?4.1:2));
     tree(x+t*(X-x)-Math.sin(a)*r,y+t*(Y-y)+Math.cos(a)*r,1.15)
    }
   }
  }
  for(let j=0;j<2700;j++){
   const x=55+random()*1290,y=-241+random()*1392;
   if(inside([x,y],forest)||inside([x,y],dry)||random()<.5)tree(x,y,inside([x,y],dry)?.45:1)
  }
  for(let j=0;j<900;j++)tree(70+random()*197,901+random()*253,1.35);
  // Orchard rows immediately east of the new clearings.
  for(const [u,v] of [[917,519],[797,727],[605,762],[343,771],[556,326],[473,228]])
   for(let i=0;i<6;i++)for(let j=0;j<8;j++)tree(u+i*3.4-j*1.1,v+j*3.4+i*1.1,.62);
  // Reject partial roofs across the wall or shoreline, including rotated corners.
  const onLand=houses.filter(([x,y,w,h,a])=>{
   for(const i of [-.5,.5])for(const j of [-.5,.5]){
    const q=[x+i*w*Math.cos(a)-j*h*Math.sin(a),y+j*h*Math.cos(a)+i*w*Math.sin(a)];
    if(inside(q,reservoir)||inside(q,site))return false
   }
   return true
  });
  // Shorelines and roads continue beyond the canvas. Clip their 3D trees
  // after generation so the random sequence inside the square stays stable.
  const [left,top,len]=bounds;
  const treeLayer=trees.filter(([x,y,r])=>
   Math.min(x-left,y-top,left+len-x,top+len-y)*metresPerUnit>=r*crownScale
  );
  return {main,site,houses:onLand,parcels,trees:treeLayer}
 }
 function paint(g,size,data,diagram=false){
  const [x0,y0,len]=bounds;
  let seed=14051;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const path=pts=>{g.beginPath();for(const p of pts)g.lineTo(...p)};
  const area=(p,color)=>{path(p);g.closePath();g.fillStyle=color;g.fill()};
  const line=(p,color,w)=>{path(p);g.strokeStyle=color;g.lineWidth=w;g.stroke()};
  g.save();g.scale(size/len,size/len);g.translate(-x0,-y0);g.lineCap=g.lineJoin='round';
  g.fillStyle='#948459';g.fillRect(x0,y0,len,len);
  for(const [p,c,row] of data.parcels){
   area(p,c);g.strokeStyle='#66633e';g.lineWidth=.62;g.stroke();
   if(row&&!diagram){
    const [a,b,c,d]=p,steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
    for(let j=1;j<steps;j++){
     let f=j/steps;
     line([[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],[d[0]+(c[0]-d[0])*f,d[1]+(c[1]-d[1])*f]],'#342c132e',.33)
    }
   }
  }
  area(forest,'#506333');area(dry,'#b69a67');area(quarry,'#aa937f');
  area([[439,-227],[509,-261],[579,-210],[533,-138],[468,-159]],'#c1ab94');
  area([[481,-71],[512,-127],[558,-139],[602,-53],[563,-18]],'#8c7766');
  area([[716,494],[785,384],[843,337],[940,363],[816,624],[757,579]],'#be9e6d');
  for(let [x,y,w,h,a] of [[646,738,69,22,.26],[532,683,16,9,.43],[899,521,22,31,.36],[427,941,19,11,.41],[550,1062,11,41,.12],[427,436,22,44,.46],[970,845,22,32,-.13]]){
   g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#637740';g.fillRect(-w,-h,2*w,2*h);
   g.strokeStyle='#b9ab8c';g.lineWidth=1.2;g.strokeRect(-w,-h,2*w,2*h);g.restore()
  }
  if(!diagram)for(let j=0;j<42000;j++){
   g.fillStyle=j%2?'#45251418':'#fff2cc16';
   g.fillRect(x0+rand()*len,y0+rand()*len,.4+rand()*3,.5+rand()*2)
  }
  const coast=reservoir.concat([reservoir[0]]);
  line(coast,'#5f653b',10);line(coast,'#c2ad80',4);
  area(reservoir,'#39666d');
  g.save();g.clip();
  line(coast,'#4a8080',28);line(coast,'#779884',8);
  if(!diagram)for(let j=0;j<25000;j++){
   g.fillStyle=j%2?'#d9ffff29':'#15394443';
   g.fillRect(x0+rand()*len,y0+rand()*len,rand()*9+.2,.24+rand()*.55)
  }
  g.restore();
  for(const p of dirt)line(p,'#c3aa7c',1.65);
  for(const p of roads)line(p,'#c9b08a',3.8);
  for(const [i,p] of roads.entries())line(p,diagram?'#fbf5df':i<22||i===24||i===25||i===26?'#918779':'#b69e77',2.25);
  line(data.main,'#c7ac81',7.15);line(data.main,diagram?'#fffaf2':'#575855',3.75);
  if(!diagram){g.setLineDash([1.8,2.4]);line(data.main,'#e7dfb7',.16);g.setLineDash([])}
  for(const [x,y,w,d,a,,c] of data.houses){
   g.save();g.translate(x,y);g.rotate(a);
   g.fillStyle='#352e2280';g.fillRect(-w*.5-1,-d*.5,w+1,d+1.4);
   g.fillStyle=diagram?'#bd845c':c;g.fillRect(-w*.5,-d*.5,w,d);g.restore()
  }
  for(const [x,y,r,c] of data.trees){
   g.beginPath();g.arc(x-.55,y+.4,r*.64,0,Math.PI*2);
   g.fillStyle=diagram?c:'#262d187a';g.fill()
  }
  if(diagram){
   g.fillStyle='rgba(255,246,228,.36)';g.fillRect(x0,y0,len,len);
  }
  g.restore()
 }
 function build({T,tex,M,add,inst,plan,S,ROT,lin,highway,outside,detailTex}){
  const unit=S*4,data=generate(highway,outside,unit),[x0,y0,len]=bounds;
  const base=tex(2048,2048,(g,w)=>paint(g,w,data));
  base.wrapS=base.wrapT=T.ClampToEdgeWrapping;
  const geo=new T.PlaneGeometry(len*unit,len*unit,144,144);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,relief(x0+len/2+p.getX(i)/unit,y0+len/2-p.getY(i)/unit));
  geo.computeVertexNormals();
  const land=add(new T.Mesh(geo,M({map:base})),false);
  // The blue channel identifies water in the generated land-cover texture.
  // Use anisotropic ripples for the water and fine aggregate over fields.
  land.material.onBeforeCompile=shader=>{
   shader.uniforms.grit={value:detailTex};
   shader.fragmentShader='uniform sampler2D grit;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float waterMask=smoothstep(.015,.068,diffuseColor.b-diffuseColor.r);
    float grain=texture2D(grit,vUv*351.).r;
    float wave=texture2D(grit,vUv*vec2(24.,202.)).r;
    float variation=texture2D(grit,vUv*48.).r;
    diffuseColor.rgb*=mix(.67+.47*grain+.20*variation,.38+1.22*wave,waterMask);
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.32,waterMask);`)
  };
  land.name='Kanota valley';land.rotation.set(-Math.PI/2,ROT,0,'YXZ');
  land.position.copy(plan(...toPlan([x0+len/2,y0+len/2])));
  const parts=[],detail=[];
  const box=(x,y,w,d,h,z,a,c,list=parts)=>list.push([x,y,w,d,h,z+h*.5,a,lin(c)]);
  for(const [x,y,w,d,a,h,c,wall] of data.houses){
   const z=relief(x,y);
   box(x,y,w,d,h+.21,z-.21,a,wall);
   box(x,y,w+.25,d+.25,.26,z+h,a,c);
   const part=(u,v,W,D,H,b,col)=>box(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),W,D,H,z+b,a,col,detail);
   for(const s of [-1,1]){
    part(0,s*d/2,w,.1,.44,h+.24,wall);
    part(s*w/2,0,.11,d,.44,h+.24,wall);
    for(let i=0;i<3;i++)part((i-1)*w*.29,s*d/2,Math.min(1,w/7),.09,1.43,1.04,'#484644');
    if(h>5)part(0,s*d/2,w*.65,.1,1.48,h-2.27,'#5d5752')
   }
   if(w<10){part(-w*.28,.15,.7,.7,1.15,h+.24,'#534c41');part(w*.25,-d*.24,w*.31,d*.31,1.85,h+.22,wall)}
   else for(let j=-3;j<=3;j++)part(j*w/8,0,.055,d,.095,h+.26,'#e6e0cc')
   if(x>555&&x<657&&y>279&&y<453)part(w/2+.48,0,1.24,d, .15,2.68,'#a44e29')
  }
  // Continuous paved ribbon with mitred bends. Keep the detailed gate apron
  // above the road. A repeating texture retains sharp stripes at eye level.
  const asphalt=tex(512,512,g=>{
   g.fillStyle='#555452';g.fillRect(0,0,512,512);
   for(let i=0;i<52000;i++){
    const v=(i*16807)%524287;
    g.fillStyle=i%2?'#eee3d31c':'#201a181f';
    g.fillRect(v%512,(i*1039.73)%512,1.4,1.4)
   }
   g.fillStyle='#dfd8b8';for(const u of [19,486])g.fillRect(u,0,6,512);
   g.fillRect(252,104,7,209)
  });
  const xyz=[],uv=[],idx=[];
  let run=0;
  for(let i=0;i<data.main.length;i++){
   const [x,y]=data.main[i],[a,b]=data.main[Math.max(0,i-1)],[c,d]=data.main[Math.min(i+1,data.main.length-1)];
   const f=i===0?Math.atan2(d-y,c-x):Math.atan2(y-b,x-a);
   const next=i+1<data.main.length?Math.atan2(d-y,c-x):f;
   const half=Math.atan2(Math.sin(next-f),Math.cos(next-f))/2,angle=f+half;
   run+=Math.hypot(x-a,y-b);
   for(const side of [-1,1]){
    const r=side*1.84/Math.cos(half);
    const q=plan(...toPlan([x-Math.sin(angle)*r,y+Math.cos(angle)*r]),-.055);
    xyz.push(q.x,q.y,q.z);uv.push((side+1)/2,run*unit/8)
   }
   const k=i*2;
   if(i)idx.push(k-2,k-1,k,k,k-1,k+1)
  }
  const ribbon=new T.BufferGeometry();
  ribbon.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ribbon.setIndex(idx);ribbon.computeVertexNormals();
  const drive=add(new T.Mesh(ribbon,M({map:asphalt})),false);
  drive.name='Mittal College Road';
  // Crossings over the southern and northern arms of Kanota reservoir.
  const bridge=(A,B,w)=>{
   const [x,y]=A,[X,Y]=B,a=Math.atan2(Y-y,X-x),l=Math.hypot(X-x,Y-y);
   const piece=(u,v,width,depth,h,z,c)=>box(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),width,depth,h,z,a,c);
   piece(l/2,0,l,w,.29,-.32,'#575955');
   for(let s of [-1,1]){
    piece(l/2,s*(w/2-.1),l,.15,.29,-.05,'#cfbf98');
    for(const h of [.45,.85])piece(l/2,s*(w/2-.1),l,.062,.085,h,'#e2d6be');
    for(let j=.3;j<l;j+=1.9)piece(j,s*(w/2-.1),.094,.09,.91,0,'#c5b797')
   }
   for(let j=1;j<l;j+=4)piece(j,0,1.85,.1,.012,-.024,'#ece1be')
  };
  bridge([408,787],[374.1,870],4.21);bridge([862,12],[841.5,47.7],3.4);
  // Raised field boundaries, roof rows and gate-side utility poles.
  for(let [x,y,w,d,a] of [[899,521,22,31,.36],[615,735,14,19,.28],[654,747,15,23,.28],[973,844,18,24,-.13],[530,1062,18,39,.17]]){
   for(let s of [-1,1]){
    box(x-s*d*Math.sin(a),y+s*d*Math.cos(a),2*w,.16,1.23,-.1,a,'#ae9070');
    box(x+s*w*Math.cos(a),y+s*w*Math.sin(a),.16,2*d,1.23,-.1,a,'#b7a280')
   }
  }
  for(let j=1;j<data.main.length;j++){
   let [x,y]=data.main[j-1],[X,Y]=data.main[j],a=Math.atan2(Y-y,X-x),l=Math.hypot(Y-y,X-x);
   for(let t=6;t<l;t+=17){
    let u=x+t*Math.cos(a)-4.2*Math.sin(a),v=y+t*Math.sin(a)+4.2*Math.cos(a);
    if(inside([u,v],reservoir)||(v>213&&v<279))continue;
    box(u,v,.11,.11,6.7,-.13,a,'#80715d',detail);box(u,v,.1,1, .15,6,a,'#594c3f',detail)
   }
  }
  const white=M({color:0xffffff});
  function blocks(items){
   const mesh=inst(new T.BoxGeometry(),white,items,(o,[u,v,w,d,h,z,a])=>{
    o.position.copy(plan(...toPlan([u,v]),z));o.scale.set(w*unit,h,d*unit);o.rotation.y=ROT-a
   },e=>e[7]);mesh.castShadow=false;return mesh
  }
  const buildings=blocks(parts),trim=blocks(detail);
  const crowns=inst(new T.IcosahedronGeometry(1,0),white,data.trees,(o,[u,v,r])=>{
   o.position.copy(plan(...toPlan([u,v]),relief(u,v)+r*1.09));o.scale.set(r*1.14,r,r*crownScale);o.rotation.y=u
  },e=>lin(e[3]));
  crowns.castShadow=false;buildings.name='Valley buildings and bridges';crowns.name='Farm tree belts';
  return {data,land,buildings,crowns,trim,update(distance){trim.visible=distance<690}}
 }
 return {bounds,toArea,toPlan,roads,reservoir,targets,generate,build,paint,inside,arterial}
})();
