assert(loadHistory.length>5 && loadHistory.every((v,i)=>v>(loadHistory[i-1]||0)));
assert.strictEqual(loadHistory.at(-1),100);
assert.strictEqual($('loadPercent').textContent,'100%');
assert.strictEqual($('loadFill').style.transform,'scaleX(1)');
assert.strictEqual($('campusApp').inert,false);
assert.strictEqual($('status')['aria-hidden'],'true');
$('status').handlers.transitionend[0]({target:$('status'),propertyName:'opacity'});
assert($('status').removed);
console.log('Loading milestones and interactive handoff passed');
// Simulate browser resizing, orientation changes and moving between displays.
function viewport(w,h,dpr=1){
 Object.assign(global,{innerWidth:w,innerHeight:h,devicePixelRatio:dpr});
 for(const handle of events.resize)handle();
 assert.strictEqual(camera.aspect,w/h);
 const ratio=renderer.getPixelRatio();
 assert(ratio<=dpr&&ratio*w*h*ratio<=(walking?1880000:4200000)+1)
}
for(const [w,h,dpr] of [[280,653,2],[320,568,2],[390,844,3],[844,390,3],[768,1024,2],[1024,768,2],[1366,768,1],[1920,1080,1],[3440,1440,1],[3840,2160,2]]){
 viewport(w,h,dpr);
 for(const k of ['drone','campus','map','aerial','top','region']){
  go(k,true);render(0);
  assert(camera.projectionMatrix.elements.every(Number.isFinite));
  assert(controls.target.clone().project(camera).length()<1);
  if(k==='campus'||k==='map')for(const [x,y] of outside){
   const pt=plan(x,y,10).project(camera);
   assert(Math.max(Math.abs(pt.x),Math.abs(pt.y))<1,k+' clipped at '+w+'x'+h)
  }
 }
 if(w<=900||h<=600)assert(bodyControls.hidden)
}
viewport(390,844,3);go('drone',true);minBtn.onclick();spinOn(true);
viewport(390,780,3);assert(!bodyControls.hidden&&controls.autoRotate);
spinOn(false);enterWalk();viewport(844,390,3);assert(walking);leaveWalk();
// Orbit damping can still change the azimuth, but the distance must fit the new screen.
const restored=view('drone');
assert(Math.abs(camera.position.distanceTo(controls.target)-restored.p.distanceTo(restored.t))<.001);
viewport(1300,800);go('drone',true);collapse(false);
console.log('Responsive cameras, controls and rendering budgets passed at 10 sizes');
assert.strictEqual(campusLabels[6].name,'GH Extension');
assert.strictEqual(campusLabels[7].name,'Girls’ Hostel (GH)');
assert(spots[6][0]>1100 && spots[7][0]<650);
assert(clearLine([654,845],[570,844]) && clearLine([654,845],[751,844]));
assert.strictEqual(campusLabels[24].name,'Hanuman Ji Temple');
assert.strictEqual(campusLabels[35].name,'Guest House Temple (approx.)');
assert(clearLine([665,921],[665,930]) && clearLine([451,623],[446,623]));
assert(!clearAt(440,623) && !clearAt(665,942) && !clearAt(581,1039));
// Looking south along the hostel spine, east is on the left.
assert(spots[24][0]>654 && clearLine([654,903],[653,965]));
assert(inSite(665,942)&&!inSite(830,1750)&&!inSite(110,811));
assert(clearLine([581,1015],[603,1015]));
scene.traverse(o=>{if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))});
assert.strictEqual(campusLabels.length,36);
assert.strictEqual(stops.length,campusLabels.length);
// The visible sun, direct light and shadow direction must agree in both cameras.
function checkLight(mode){
 const preset=LIGHTS[mode];
 assert.strictEqual(activeLight,mode);
 assert.strictEqual($('l-'+mode)['aria-pressed'],'true');
 assert.strictEqual(renderer.toneMappingExposure,preset.exposure);
 assert.strictEqual(sun.shadow.radius,preset.softness);
 assert.deepStrictEqual(grade.uniforms.look.value.toArray(),preset.grade);
 assert.strictEqual(POST.ao,walking?0:preset.ao);
 assert.strictEqual(POST.bloom,walking?0:preset.bloom);
 assert(sun.position.clone().sub(sun.target.position).normalize().distanceTo(skyU.sunPosition.value)<1e-6);
 assert(scene.fog.far>scene.fog.near);
}
checkLight('gold');
for(const mode of ['noon','grey','gold','noon']){
 $('l-'+mode).onclick();render(0);checkLight(mode)
}
assert(LIGHTS.gold.sun[1]<LIGHTS.noon.sun[1]);
assert(LIGHTS.grey.softness>LIGHTS.noon.softness);
for(let k of ['map','campus','drone','aerial','eye']){go(k,true);render(1);assert(Number.isFinite(camera.position.x))}
for(let mesh of [fringe,forks,crownBatch]){
 assert(mesh.count>0);
 assert(mesh.instanceMatrix.array.every(Number.isFinite))
}
for(let mat of [patch.material,windowM,masonry]){
 let shader={...T.ShaderLib.standard,uniforms:{}};
 mat.onBeforeCompile(shader);
 assert(shader.fragmentShader!==T.ShaderLib.standard.fragmentShader)
}
let ts=performance.now();let tick=(n=1)=>{for(let i=0;i<n;i++)frame(ts+=16)};
if(!walking)enterWalk();
tick(2);let origin=pos();
for(const mode of ['grey','gold']){
 $('timeWalk').onclick();tick(2);checkLight(mode)
}
leaveWalk();render(0);checkLight('gold');
$('l-noon').onclick();enterWalk();tick(2);checkLight('noon');
console.log('Lighting, shadow alignment and walking preset changes passed');
const evt=(name,data)=>canvas.handlers[name].at(-1)({type:name,pointerId:3,button:0,clientX:570,clientY:420,preventDefault(){},...data});
canvas.setPointerCapture=()=>{};pad.setPointerCapture=()=>{};
evt('wheel',{deltaY:-150,deltaX:0,deltaMode:0});tick(95);assert(dist2d(origin,pos())>4);console.log('trackpad',dist2d(origin,pos())*S);
let startYaw=yaw;evt('pointerdown',{});evt('pointermove',{clientX:667});evt('pointerup',{});tick(35);assert(yaw>startYaw);console.log('look',yaw-startYaw);
jumpTo(0);tick(4);evt('pointerdown',{clientX:650,clientY:528});evt('pointerup',{clientX:650,clientY:528});assert(trip);tick(500);console.log('point walk',pos());assert(dist2d(pos(),origin)>4&&!trip);
jumpTo(0);pad.onpointerdown({pointerId:6,clientX:190,clientY:12});tick(60);pad.onpointerup({pointerId:6});assert(!thumb&&dist2d(pos(),origin)>2);console.log('stick',pos());openSheet(0);$('findPlace').value='sac';filterPlaces();assert(sel===15);$('walkTo').onclick();tick(70);$('pauseTrip').onclick();assert(trip.paused);let frozen=pos();tick(25);assert(dist2d(frozen,pos())===0);$('pauseTrip').onclick();tick(60);assert(dist2d(frozen,pos())>2);endTrip();console.log('search, pause, resume passed');
for(let a of [.44,1.55,2.1]){camera.aspect=a;walkResize();for(let i=0;i<stops.length;i++){jumpTo(i);tick(3);assert(clearAt(wx,wy));let center=plan(...stops[i].slice(2),2).project(camera);assert(Math.abs(center.x)<1&&Math.abs(center.y)<1&&center.z<1);cameraMode();tick();let toe=player.localToWorld(new T.Vector3()).project(camera);if(player.visible&&toe.y< -1)console.log('foot clipped',i,a,toe.y);cameraMode();tick()}}
leaveWalk();tick(2);for(let {o,count} of localBatches)assert(o.count===count);
console.log('36 viewpoints checked at three aspect ratios');
clearTimeout(noticeTimer);
function key(code,down=true){
 for(let fn of events[down?'keydown':'keyup'])fn({code,target:{closest:()=>false},preventDefault(){}})
}
let clock=performance.now();function frames(n){for(let i=0;i<n;i++){clock+=16;frame(clock)}}
enterWalk();frames(3);let start=pos();
key('ArrowUp');frames(180);key('ArrowUp',false);frames(60);console.log('arrow movement',start,pos(),camera.position.toArray());assert(dist2d(start,pos())>6);
key('KeyC');frames(5);assert(player.visible);console.log('camera',camera.position.toArray(),'feet screen',player.localToWorld(new T.Vector3()).project(camera).toArray());
key('KeyM');assert(sheet.open);console.log('directory entries',$('placeList').children.length);sel=10;$('jump').onclick();frames(3);assert(dist2d(stops[10],pos())<1);
key('KeyH');assert(sheet.open);sheet.close();
key('Escape');frames(3);assert(!walking&&!sight.visible);enterWalk();frames(5);
console.log('mode switches passed');
let checked=0,badTrips=0,intersects=0,fails=[];
for(let i=0;i<stops.length;i++)for(let j=0;j<stops.length;j++)if(i!==j){
 jumpTo(i);startTrip(stops[j].slice(0,2),j);
 let n=0,clashes=0;
 while(trip&&n++<13000){advance(.10,clock+=100);if(!clearAt(wx,wy,.77))clashes++}
 if(trip||dist2d(pos(),stops[j])>.02||clashes){fails.push([i,j,clashes,n]);badTrips++}checked++
}
for(let [i,line] of routes.entries())for(let j=1;j<line.length;j++){
 if(!clearLine(line[j-1],line[j])){console.log('road obstruction',i,j);intersects++}
}
console.log('results',checked,'failed',badTrips,JSON.stringify(fails.slice(0,20)),'road issues',intersects);
clearTimeout(noticeTimer)

assert.strictEqual(checked,stops.length*(stops.length-1));
assert.strictEqual(badTrips,0);
assert.strictEqual(intersects,0);
for(const line of cityPaths)for(let j=1;j<line.length;j++)assert(clearLine(line[j-1],line[j]));

// Check the arrival camera and the route from the public road into campus.
leaveWalk();
go('20',true);
render(0);
assert(Math.abs(camera.position.y-2.15)<.01);
const entry=scene.getObjectByName('LNMIIT entrance');
const leaves=entry.children.filter(o=>o.isGroup);
assert.strictEqual(leaves.length,2);
assert(leaves.every(o=>o.rotation.y===0));
assert(!clearAt(...entryAt(0,0)), 'central pier must block movement');
assert(!clearAt(...entryAt(9,0)), 'median must block movement');
for(const side of [-1,1]){
 assert(clearLine(entryAt(-42,side*2.3),entryAt(14,side*2.3)), 'vehicle opening');
 assert(clearLine(entryAt(-3,side*5.31),entryAt(3,side*5.31)), 'side portal');
}
enterWalk();
follow=false;
assert(dist2d(stops[20],pos())<.01);
assert(entryLocal(...pos())[0]<-30);
key('ArrowUp');
let crossed=false;
for(let j=0;j<250;j++){
 advance(.1,clock+=100);
 let [forward,lateral]=entryLocal(...pos());
 if(Math.abs(forward)<.12){
  updateWalkCamera(false);render(1);
  assert(entry.visible);
  assert(leaves.every(o=>Math.abs(o.rotation.y)===Math.PI/2));
  assert(Math.abs(lateral)>1&&Math.abs(lateral)<4);
  crossed=true
 }
}
key('ArrowUp',false);
assert(crossed&&entryLocal(...pos())[0]>10);
jumpTo(20);updateWalkCamera(false);render(1);
assert(leaves.every(o=>o.rotation.y===0));
console.log('Entrance camera, four openings, moving gates and straight-through walk passed');
clearTimeout(noticeTimer);

// Prevent drift between north-up labels, directory entries, and arrival links.
const html=read('index.html');
const decodeName=s=>s.replaceAll('&amp;', '&');
const pins2d=Array.from(html.matchAll(/<g class="mapSpot" data-place="(\d+)" transform="translate\(([\d.-]+) ([\d.-]+)\)"[^>]+><title>([^<]+)<\/title>/g));
assert.strictEqual(pins2d.length,stops.length);
for(const [,id,x,y,title] of pins2d){
 assert.strictEqual(decodeName(title),campusLabels[id].name);
 assert(dist2d([+x,+y],spots[id])<.1);
 assert(html.includes('<option value="'+id+'">'+(+id+1)+'. '+title+'</option>'));
}
for(const [hash,i] of [['#gh',7],['#gh-extension',6],['#gate-walk',20],['#hanuman-temple',24],['#guest-house-temple',35]]){
 location.hash=hash;
 for(const fn of events.hashchange)fn();
 assert(walking&&dist2d(pos(),stops[i])<.01,hash);
}
for(const word of ['temple','mandir']){
 $('findPlace').value=word;filterPlaces();
 assert.deepStrictEqual($('placeList').children.map(b=>+b.dataset.loc).sort(),[24,35]);
}
console.log('Plan names, positions, temple searches and direct links checked');
clearTimeout(noticeTimer);

// Check one kilometre beyond each boundary extreme in the local metre scale.
const [west,north,extent]=LNRegion.bounds;
for(const [u,v] of outside.map(LNRegion.toArea)){
 const margin=Math.min(u-west,v-north,west+extent-u,north+extent-v);
 assert(margin*S*4>=1000);
}
for(const [x,y] of valley.data.houses){
 assert(!inSite(...LNRegion.toPlan([x,y]))&&!LNRegion.inside([x,y],LNRegion.reservoir));
}
for(let j=1;j<throughRoad.length;j++)assert(clearLine(throughRoad[j-1],throughRoad[j]));
leaveWalk();
// The overview has one campus anchor. The surrounding landscape stays unlabelled.
assert.deepStrictEqual(layer.children.filter(e=>!campusLabels.some(l=>l.el===e)).map(e=>e.textContent),['LNMIIT']);
for(const [i,p] of spots.entries())assert(inSite(...p),campusLabels[i].name);
assert(inSite(...LNRegion.toPlan(LNRegion.targets[0])));
assert(!place.children.some(e=>String(e.value).startsWith('area-')));
const noText=new Proxy(document.createElement('canvas').getContext('2d'),{
 get(g,key){if(key==='fillText'||key==='strokeText')return ()=>assert.fail('Off-campus map label');return g[key]}
});
LNRegion.paint(noText,1800,valley.data,true);
// At every orbit angle, the landscape must be the outermost surface.
// Test in land coordinates because the scene is rotated relative to the map.
go('region',true);render(0);
const halfSide=extent*S*2,worldToLand=valley.land.matrixWorld.clone().invert();
assert(Math.abs(valley.land.geometry.parameters.width-2*halfSide)<.001);
const relative=new T.Matrix4(),instance=new T.Matrix4(),vertex=new T.Vector3();
scene.traverseVisible(mesh=>{
 if(!mesh.isMesh||mesh===sky||mesh===clouds)return;
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
  relative.multiplyMatrices(worldToLand,mesh.matrixWorld);
  if(mesh.isInstancedMesh){mesh.getMatrixAt(i,instance);relative.multiply(instance)}
  const {min,max}=g.boundingBox.clone().applyMatrix4(relative);
  if(Math.max(max.x,max.y,-min.x,-min.y)<=halfSide+.001)continue;
  // Rotated bounding boxes can overestimate the footprint near a corner.
  for(let j=0;j<g.attributes.position.count;j++){
   vertex.fromBufferAttribute(g.attributes.position,j).applyMatrix4(relative);
   assert(Math.max(Math.abs(vertex.x),Math.abs(vertex.y))<=halfSide+.001,mesh.name||g.type)
  }
 }
});
go('campus',true);render(0);assert(!ridges.visible);
console.log('Aerial scene contained within the detailed terrain square');
for(const k of ['region','area-1','area-2','area-4','area-5']){
 go(k,true);render(0);
 assert(camera.position.distanceTo(controls.target)<camera.far);
 enterWalk();tick(2);
 assert(onHighway(pos())&&clearAt(...pos()));
 updateHUD();assert.strictEqual($('area').textContent,'Main Entrance');
 const link=navigate(pos(),stops[20].slice(0,2));
 assert(link?.length&&link.every((p,i)=>clearLine(i?link[i-1]:pos(),p)));
 leaveWalk()
}
location.hash='#bridge-walk';for(const fn of events.hashchange)fn();
assert(walking&&onHighway(pos()));
startTrip(stops[24].slice(0,2),24);assert(trip);
for(let i=0;trip&&i<16000;i++){advance(.1,clock+=100);assert(clearAt(wx,wy,.77))}
assert(!trip&&dist2d(pos(),stops[24])<.02);
console.log('1 km coverage, road continuity, aerial views and bridge-to-temple walk passed');
clearTimeout(noticeTimer);
