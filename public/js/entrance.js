// Main entrance, facing into campus from LN Mittal College Road.
// Local metres: x points through the gate, z to a visitor's right.
// Approximate dimensions from the visible facade proportions and site plan.
window.buildEntrance = function ({T,scene,at,plan,S,ROT,angle,obstacle,tex,lin,woods,groveColors,blobGeos}) {
  const root=new T.Group();
  root.name='LNMIIT entrance';
  root.position.copy(plan(...at(0,0)));
  root.rotation.y=ROT-angle;
  scene.add(root);
  const pi=Math.PI, front=-pi/2, unit=new T.BoxGeometry(), up=new T.Vector3(0,1,0);
  const sphere=new T.SphereGeometry(1,10,7), pipe=new T.CylinderGeometry(1,1,1,9);
  const wheel=new T.TorusGeometry(1,.155,6,18), dot=new T.Object3D();
  const materials=new Map(), batches=new Map();
  const rust='#995237', red='#a65e44', dark='#723922', ochre='#c89363', sand='#e5c693';
  const bars='#292e30', brass='#dbac49', cream='#f4e9cd', wine='#922e29', glass='#374c53';
  let seed=207;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function solid(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
      color:lin(color),roughness:color===glass?.23:.84,metalness:color===bars?.32:0
    }));
    return materials.get(color)
  }
  // Group by geometry and parent. All railings, trees and vehicles share
  // just a few draw calls and can be culled when the visitor is elsewhere.
  function piece(geo,c,x,y,z,w,h,d,turn=0,parent=root,q=null){
    const key=parent.id+'/'+geo.id;
    if(!batches.has(key))batches.set(key,{parent,geo,data:[]});
    dot.position.set(x,y,z);
    dot.scale.set(w,h,d);
    if(q)dot.quaternion.copy(q);
    else dot.rotation.set(0,turn,0);
    dot.updateMatrix();
    batches.get(key).data.push([dot.matrix.clone(),lin(c)])
  }
  function box(c,x,y,z,w,h,d,turn=0,parent=root){
    piece(unit,c,x,y,z,w,h,d,turn,parent)
  }
  function post(c,x,z,r,h,b=0){
    piece(pipe,c,x,b+h/2,z,r,h,r)
  }
  function rail(c,x,y,z,X,Y,Z,r){
    const v=new T.Vector3(X-x,Y-y,Z-z),h=v.length();
    piece(pipe,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r,0,root,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  function block(x,z,w,d,turn=0){
    obstacle(...at(x,z),w/(2*S),d/(2*S),angle-turn)
  }
  function sign(x,y,z,w,h,background,ink,rows,turn=front){
    const width=w>4?2048:768, height=Math.max(128,Math.round(width*h/w));
    const map=tex(width,height,(g,W,H)=>{
      g.fillStyle=background;g.fillRect(0,0,W,H);
      const step=H/rows.length;
      rows.forEach((label,i)=>{
        g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
        g.font=(w>5?'italic ':'')+'bold '+Math.round(step*.72)+'px sans-serif';
        g.fillText(label,W/2,(i+.53)*step,W*.954)
      });
    });
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85}));
    mesh.position.set(x,y,z);mesh.rotation.y=turn;mesh.receiveShadow=true;root.add(mesh)
  }

  // Stepped jambs, contrasting inset stone, square caps and paired pedestrian bays.
  const stone=['#ae664a','#a95f40','#aa603e','#a3583e','#b16d4c','#a65f46'];
  const tile=()=>stone[Math.floor(rand()*stone.length)];
  for(const s of [-1,1]){
    for(const [x,z,h,w] of [[0,7.23,8.64,1.04],[.32,6.50,8.02,.87]]){
      box(rust,x,h/2,s*z,2.82,h,w);
      block(x,s*z,2.82,w);
      box(dark,x,h+.04,s*z,2.96,.09,w+.08);
      for(let i=0;i<15;i++)box(tile(),x-1.42,(i+.5)*h/15,s*z,.035,h/15-.012,w-.024);
      box(ochre,x-1.46,(h-.93)/2,s*z,.06,h-.93,w*.42);
      for(let i=0;i<2;i++)box(ochre,x-1.47,h-.56-.21*i,s*z,.055,.091,w*.4)
    }
    box(rust,0,2.99,s*5.34,1.2,.28,1.86);
    box(ochre,-.615,2.92,s*5.34,.07,.07,1.86);
    box('#b6947a',-.42,.06,s*5.7,3.35,.14,2.06);
    // Low wall continuing to the sides of the portal.
    box('#933e30',.4,1.42,s*22.2,.39,2.86,29.1);
    box('#c47d56',.4,2.88,s*22.2,.49,.095,29.1);
    block(.4,s*22.2,.4,29.1);
    for(let i=0;i<8;i++)box('#843e30',.34,1.46,s*(8.2+i*3.95),.56,2.93,.42)
  }
  for(const z of [-4.45,0,4.45]){
    box(rust,0,1.78,z,.65,3.56,.48);
    box(ochre,0,3.57,z,.72,.13,.54);
    piece(sphere,cream,0,3.765,z,.155,.155,.155);
    block(0,z,.65,.48)
  }
  // Faced beam with a shallow chamfer at either end of the raised crest.
  box(dark,0,5.84,0,2.72,1.9,12.84);
  box(ochre,0,4.92,0,2.86,.11,12.93);
  box(rust,0,4.82,0,2.8,.11,12.89);
  for(let row=0;row<4;row++)for(let j=0;j<14;j++){
    const z=(j-6.5)*.91;
    for(const side of [-1,1])box(tile(),side*1.385,5.21+row*.45,z,.06,.441,.902)
  }
  const outline=new T.Shape();
  outline.moveTo(-5.15,0);outline.lineTo(-4.34,.44);outline.lineTo(4.34,.44);outline.lineTo(5.15,0);outline.closePath();
  const crest=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:2.8,bevelEnabled:false}),solid(red));
  crest.rotation.y=front;crest.position.set(1.4,6.783,0);crest.castShadow=crest.receiveShadow=true;root.add(crest);
  box('#bf9165',-1.437,5.89,0,.06,.84,8.69);
  sign(-1.478,5.89,0,8.63,.79,'#c99c70','#224c66',['THE LNM INSTITUTE OF INFORMATION TECHNOLOGY']);
  for(const z of [-3.64,-2.06,0,2.06,3.64]){
    rail(bars,-1.35,7.23,z,-2.02,6.53,z,.022);
    box(bars,-2.02,6.47,z,.12,.19,.22);
    box(cream,-1.95,6.45,z,.035,.13,.17)
  }

  // Hinges swing inward as a walker approaches. Keep the two central
  // openings clear of solid collision boxes, including on guided walks.
  const wings=[];
  for(const side of [-1,1]){
    const leaf=new T.Group();leaf.position.set(.08,0,side*4.20);root.add(leaf);
    wings.push({leaf,side});
    for(let j=0;j<=18;j++){
      const z=-side*j*.22;
      box(bars,0,1.55,z,.047,2.86,j%6===0?.063:.025,0,leaf)
    }
    for(const y of [.19,.42,2.68,2.92])
      box(bars,0,y,-side*1.98,.063,y===.19?.16:.042,3.98,0,leaf);
    for(const y of [1.38,1.55,1.73])
      box(brass,-.045,y,-side*1.98,.055,.044,3.98,0,leaf);
    for(let j=0;j<4;j++)box(brass,-.042,1.55,-side*(.15+1.21*j),.06,.37,.043,0,leaf);
    // Side grilles are folded against the jambs.
    for(let j=0;j<8;j++)box(bars,j*.134,1.44,side*6.03,.024,2.7,.05);
    for(const y of [.17,1.42,2.78])box(y===1.42?brass:bars,.47,y,side*6.03,1,.055,.065);
  }

  // Concrete apron, flared kerbs and planted borders.
  const hedgePalette=['#809036','#7c9237','#91a545','#6f862e','#899b3f'];
  function hedge(x,z,r=.48){
    piece(blobGeos[1],hedgePalette[Math.floor(rand()*5)],x,.34,z,r,.34+rand()*.14,r)
  }
  for(const s of [-1,1]){
    for(let i=0;i<77;i++){
      const t=i*.535;
      const z=6.34+Math.max(0,t-34)**2*.041-Math.max(0,5-t)*.36;
      const slope=.082*Math.max(0,t-34)+(t<5?.36:0);
      box(i%2?cream:wine,-t,.073,s*z,.54*Math.hypot(1,slope),.174,.24,Math.atan(s*slope));
      if(t>4.5&&t<36)hedge(-t,s*(z+.83),.58)
    }
    for(let i=0;i<44;i++)hedge(-2-i*.61,s*13.58,.67);
    for(let i=0;i<18;i++)hedge(-1.32,s*(7.96+i*.62),.6);
    block(-20,s*7.16,31,.86);
    block(-15,s*13.58,27,1.03);
    block(-1.32,s*13.23,1,11.6)
  }
  for(let i=0;i<23;i++)box(i%2?cream:wine,-4.12,.027,(i-11)*.49,.27,.067,.484);
  // Small booth next to the left wall and shaded parking on either side.
  box('#e1d3ad',-3.63,1.29,-11,2.75,2.58,2.66);
  block(-3.63,-11,2.75,2.66);
  box(cream,-3.63,2.66,-11,3.14,.16,3.05);
  box(glass,-5.02,1.13,-11,.05,2.21,1.09);
  box(glass,-3.63,1.61,-9.65,1.93,1.09,.04);
  sign(-5.045,2.382,-11,1.67,.27,'#8c3027','#fff7df',['ATM']);
  // Short planted median and the two-arm lamp visible through the grilles.
  for(const side of [-1,1]){
    for(let j=0;j<14;j++)box(j%2?cream:wine,6.25+j*.5,.093,side*.68,.497,.195,.14);
    rail('#88877a',9.5,4.58,0,9.5,4.99,side*1.38,.047);
    box('#b1b0a0',9.5,5.02,side*1.41,.24,.105,.77);
    box(cream,9.5,4.955,side*1.41,.2,.043,.67)
  }
  block(9.5,0,7,1.53);
  post('#88877a',9.5,0,.074,4.61);
  for(let j=0;j<12;j++)hedge(6.42+j*.55,0,.565);
  // Roadside signs face traffic as it turns onto the forecourt.
  for(const [x,z,w,h,turn,bg,fg,lines] of [
    [-37,-8.22,1.88,1.2,front-.39,'#234d9b','#ffffff',['LNMIIT','⟶']],
    [-40,-8.9,1.81,1.18,front-.61,'#eeeada','#292927',['THANKS','FOR','YOUR','COOPERATION']],
    [-36,15.2,4.3,1.52,front+.49,'#302923','#f6e6c1',['L N M I I T','Deemed-to-be University','Rupa Ki Nangal, Jaipur']]
  ]){
    const y=w>4?1.28:1.84;
    box(bg,x,y,z,w,.99*h,.09,turn);
    sign(x+Math.sin(turn)*.055,y,z+Math.cos(turn)*.055,w,h,bg,fg,lines,turn);
    for(let s of [-1,1]){
      const X=x+s*w*.49*Math.cos(turn),Z=z-s*w*.49*Math.sin(turn);
      box(w>4?rust:bars,X,(y+h*.5)/2,Z,w>4?.34:.06,y+h*.5,w>4?.35:.06)
    }
    block(x,z,w,.33,turn)
  }
  // Road edge landmarks. Parked vehicles represent the mix seen in the
  // April 2026 panorama, not fixed positions.
  function vehicle(x,z,bus){
    const color=bus?'#efa91a':'#ecebe2',length=bus?8.45:3.78,width=bus?2.42:1.66;
    block(x,z,width,length);
    box(color,x,bus?1.47:.74,z,width,bus?2.39:.76,length);
    box(glass,x,bus?1.98:1.235,z,width+.03,bus?.87:.56,length-(bus?.33:1.06));
    box(color,x,bus?2.61:1.54,z,width+.05,.128,length-(bus?0:1.09));
    for(let s of [-1,1]){
      box(bars,x,.41,z+s*length/2,width,.19,.123);
      for(let side of [-1,1]){
        box(side===1?'#ae3521':cream,x+s*width*.38,.73,z+side*(length*.5+.012),.28,.16,.045);
        const a=x+side*width*.46,b=z+s*length*.336,r=bus?.455:.304;
        rail('#1a1917',a-.158,r,b,a+.158,r,b,r);
        rail('#989c9d',a-.175,r,b,a+.175,r,b,r*.55)
      }
      for(let j=0;j<(bus?10:3);j++)
        box(color,x+s*width*.51,bus?1.98:1.235,z+(bus?j*.86-3.87:j*1.23-1.23),.065,bus?.89:.59,.078)
    }
    if(bus){
      box(bars,x,1.265,z,width+.03,.136,length+.03);
      box(glass,x,1.97,z-length/2-.02,2.17,1.05,.052)
    }
  }
  vehicle(-34.6,10.58,false);
  vehicle(-37.2,30,true);
  vehicle(-37.8,43,true);
  for(const [x,z] of [[-8,-10],[-9.4,-10],[-11,-10],[-13,10],[-14,10],[-16,10],[-19,10],[-20,10],[-23,10],[-25,10]]){
    const c=rand()<.3?'#7e2422':'#272c31';
    block(x,z,.73,2);
    for(const s of [-1,1]){
      piece(wheel,bars,x,.316,z+.65*s,.27,.27,.27,pi/2);
      rail('#9e9993',x,.32,z+s*.65,x,.79,z+s*.34,.046)
    }
    box(c,x,.56,z,.41,.32,.91);
    box(bars,x,.805,z+.17,.395,.16,.73);
    rail(bars,x,.62,z-.39,x,1.06,z-.56,.045);
    rail(bars,x-.36,1.06,z-.56,x+.36,1.06,z-.56,.031);
    box(cream,x,.91,z-.587,.175,.141,.075)
  }
  // The police outpost and the small roadside building lie beyond the
  // entrance landscaping, on opposite sides of the driveway.
  for(const [x,z,w,d] of [[-31,49,7,5.5],[-26,-51,6.1,5.2]]){
    box('#cbab83',x,1.34,z,w,2.68,d);
    box('#e6d7b9',x,2.77,z,w+.42,.23,d+.42);
    block(x,z,w,d);
    box(glass,x-w/2-.021,1.13,z,.05,2.26,1.09);
    if(z===49)sign(x-w/2-.06,2.47,z,3.5,.38,'#374968','#ffffff',['LNMIIT POLICE CHOWKI'])
  }
  for(let z of [-44,-21,13,38,63]){
    post('#53524b',-40.6,z,.098,6.23);
    rail('#53524b',-40.6,6.1,z,-42.47,6.8,z,.061);
    box('#575751',-42.41,6.79,z,.78,.118,.32);
    box(cream,-42.41,6.725,z,.61,.04,.26);
    block(-40.6,z,.2,.2)
  }
  // The wooded lot and the tree lines behind the parked bikes.
  function tree(x,z,s){
    const [X,Y]=at(x,z);
    woods.push([X,Y,s,groveColors[Math.floor(rand()*groveColors.length)]])
  }
  for(const [x,z,s] of [[-6,-14,1.4],[-10,-12.5,1.17],[-8,12.5,1.63],[-15,12.8,1.69],[-22,12.4,1.18],[-29,12.1,1.46],[-32,18,1.7],[-13,18,1.4],[-23,19,1.9],[-7,22,1.7]])tree(x,z,s);
  for(let i=0;i<66;i++){
    const x=4+rand()*39, z=-(10+rand()*31);
    if(x>30&&z < -33)continue;
    tree(x,z,.97+rand()*.89)
  }
  for(let i=0;i<43;i++){
    const z=-35+i*2.36;
    tree(-55-rand()*4,z,.68+rand()*.77);
    if(i%2===0)tree(-62-rand()*5,z,1.1+rand()*.69)
  }
  for(let i=0;i<25;i++)tree(-2-rand()*23,-22-rand()*19,1.12+rand()*.7);
  for(const {parent,geo,data} of batches.values()){
    const mesh=new T.InstancedMesh(geo,solid('#ffffff'),data.length);
    data.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh)
  }
  root.updateMatrixWorld(true);
  return function updateEntrance(camera,walking,renderer){
    const p=root.worldToLocal(camera.position.clone());
    const distance=Math.hypot(p.x,p.z);
    root.visible=camera.position.y>28||distance<300;
    const t=walking?Math.max(0,Math.min(1,(19-distance)/9)):0;
    const open=t*t*(3-2*t)*pi/2;
    if(wings[0].leaf.rotation.y!==open)renderer.shadowMap.needsUpdate=true;
    for(const {leaf,side} of wings)leaf.rotation.y=-side*open
  }
};
