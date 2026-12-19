
(()=>{
const el=id=>document.getElementById(id),root=el('northSheet'),drawing=el('siteDrawing'),content=el('siteContent'),index=el('planIndex'),pins=Array.from(content.querySelectorAll('.mapSpot'));
// Use the same outer roads, terrain colours and shoreline in the non-WebGL view.
// Read the registered coordinates from the static plan, including when offline.
let backdrop;
function landscape(){
 if(backdrop||!window.LNRegion)return;
 const coords=tag=>Array.from(content.querySelector(tag).points,p=>[p.x,p.y]);
 const area=LNRegion, data=area.generate(coords('polyline'),coords('polygon'));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1800;
 area.paint(canvas.getContext('2d'),canvas.width,data,true);
 const [u,v,len]=area.bounds,[l,t]=area.toPlan([u,v]);
 backdrop=document.createElementNS('http://www.w3.org/2000/svg','image');
 for(const [name,val] of Object.entries({x:l,y:t,width:4*len,height:4*len,href:canvas.toDataURL(),'pointer-events':'none'}))
  backdrop.setAttribute(name,val);
 content.prepend(backdrop)
}
function wide(){landscape();scale=.277;x=0;y=0;paint()}
let scale=1,x=0,y=0,move=new Map(),travel=0;
function paint(){let b=drawing.getBoundingClientRect(),f=Math.min(b.width/1700,b.height/1950);if(!f)return;
 if(scale<.999||Math.abs(x)>220||Math.abs(y)>220)landscape();
 el('widePlan').setAttribute('aria-pressed',String(scale<.5));
 const lx=Math.max(0,3040*scale-420),ly=Math.max(0,3040*scale-490);
 x=Math.min(lx,Math.max(-lx,x));y=Math.min(ly,Math.max(-ly,y));content.setAttribute('transform','translate('+(580+x)+' '+(910+y)+') scale('+scale+') translate(-580 -910)')}
function fit(){scale=1;x=y=0;paint()}
function pick(i,zoom=false){index.value=i;pins.forEach((p,j)=>p.classList.toggle('picked',j===Number(i)));if(zoom){let a=pins[i].transform.baseVal.getItem(0).matrix;scale=Math.max(2.1,scale);x=(580-a.e)*scale;y=(910-a.f)*scale;paint()}}
function toggle(){
 root.hidden=location.hash!=='#plan'&&el('fallback').hidden;
 if(el('status'))el('status').hidden=!root.hidden;
 const app=el('campusApp');
 app.inert=!root.hidden||!app.dataset.ready;
 if(!root.hidden){
  if(el('walkSheet').open)el('walkSheet').close();
  if(root.dataset.wide&&window.LNRegion)wide();else fit();
  pick(+index.value);
  if((window.top===window||document.hasFocus())&&!root.contains(document.activeElement))index.focus({preventScroll:true})
 }else if(!app.inert){
  const focus=document.body.classList.contains('walking')?'walkUI':el('bodyControls').hidden?'min':'northPlan';
  el(focus).focus({preventScroll:true})
 }
}
function close(){
 if(el('returnCampus').hidden||el('returnCampus').disabled)return;
 history.replaceState(null,'',location.pathname+location.search);
 toggle()
 document.dispatchEvent(new Event('open3D'));
}
function zoom(k,u=0,v=0){let z=Math.max(.25,Math.min(6,scale*k));x=u+(x-u)*z/scale;y=v+(y-v)*z/scale;scale=z;paint()}
function point(e){let b=drawing.getBoundingClientRect(),f=Math.min(b.width/1700,b.height/1950);return [(e.clientX-b.left-b.width/2)/f,(e.clientY-b.top-b.height/2)/f]}
drawing.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0019),...point(e))};
drawing.onpointerdown=e=>{if(!move.size)travel=0;move.set(e.pointerId,point(e));drawing.setPointerCapture(e.pointerId)};
drawing.onpointermove=e=>{if(!move.has(e.pointerId))return;let a=move.get(e.pointerId),p=point(e);travel+=Math.hypot(p[0]-a[0],p[1]-a[1]);if(move.size===1){x+=p[0]-a[0];y+=p[1]-a[1];paint()}else if(move.size===2){let b=Array.from(move.values()).find(v=>v!==a);
 // Move with the pinch midpoint before scaling around its new position.
 x+=(p[0]-a[0])/2;y+=(p[1]-a[1])/2;
 zoom(Math.hypot(p[0]-b[0],p[1]-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(p[0]+b[0])/2,(p[1]+b[1])/2)}move.set(e.pointerId,p)};
drawing.onpointerup=e=>{if(travel<16&&move.size===1){let pin=document.elementFromPoint(e.clientX,e.clientY)?.closest('.mapSpot');if(pin)pick(+pin.dataset.place)}move.delete(e.pointerId)};
drawing.onpointercancel=drawing.onlostpointercapture=e=>move.delete(e.pointerId);
pins.forEach((p,i)=>p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}});
index.onchange=()=>pick(+index.value,true);
el('widePlan').onclick=()=>scale<.5?fit():wide();
el('smallerPlan').onclick=()=>zoom(.72);el('largerPlan').onclick=()=>zoom(1.38);el('fitSite').onclick=fit;
el('startHere').onclick=()=>{
 const app=el('campusApp');
 if(!app.dataset.ready)app.dataset.arrival=index.value;
 else document.dispatchEvent(new CustomEvent('visitSitePoint',{detail:+index.value}));
 close()
};
el('returnCampus').onclick=close;
el('northPlan').onclick=()=>{root.dataset.wide=el('v-region').getAttribute('aria-pressed')==='true'?'1':'';location.hash='plan'};
el('quickPlan').hidden=false;
el('quickPlan').onclick=()=>{location.hash='plan'};
window.campusPlan=true;
if(!window.LNRegion)el('widePlan').hidden=true;
addEventListener('keydown',e=>{if(!root.hidden){e.stopImmediatePropagation();if(e.key==='Escape')close()}},true);
addEventListener('resize',()=>{move.clear();paint()});addEventListener('hashchange',toggle);toggle()
})();
