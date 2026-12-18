
(()=>{
const el=id=>document.getElementById(id),root=el('northSheet'),drawing=el('siteDrawing'),content=el('siteContent'),index=el('planIndex'),pins=Array.from(content.querySelectorAll('.mapSpot'));
let scale=1,x=0,y=0,move=new Map(),travel=0;
function paint(){let b=drawing.getBoundingClientRect(),f=Math.min(b.width/1700,b.height/1950);if(!f)return;
 let lx=Math.max(0,(1700*scale-b.width/f)/2+100),ly=Math.max(0,(1950*scale-b.height/f)/2+100);
 x=Math.min(lx,Math.max(-lx,x));y=Math.min(ly,Math.max(-ly,y));content.setAttribute('transform','translate('+(580+x)+' '+(910+y)+') scale('+scale+') translate(-580 -910)')}
function fit(){scale=1;x=y=0;paint()}
function pick(i,zoom=false){index.value=i;pins.forEach((p,j)=>p.classList.toggle('picked',j===Number(i)));if(zoom){let a=pins[i].transform.baseVal.getItem(0).matrix;scale=Math.max(2.1,scale);x=(580-a.e)*scale;y=(910-a.f)*scale;paint()}}
function toggle(){root.hidden=location.hash!=='#plan';document.getElementById('panel').inert=!root.hidden;document.getElementById('walkStart').inert=!root.hidden;if(!root.hidden){fit();pick(+index.value)}}
function close(){if(el('returnCampus').hidden)return;history.replaceState(null,'',location.pathname+location.search);toggle()}
function zoom(k,u=0,v=0){let z=Math.max(1,Math.min(6,scale*k));x=u+(x-u)*z/scale;y=v+(y-v)*z/scale;scale=z;paint()}
function point(e){let b=drawing.getBoundingClientRect(),f=Math.min(b.width/1700,b.height/1950);return [(e.clientX-b.left-b.width/2)/f,(e.clientY-b.top-b.height/2)/f]}
drawing.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0019),...point(e))};
drawing.onpointerdown=e=>{if(!move.size)travel=0;move.set(e.pointerId,point(e));drawing.setPointerCapture(e.pointerId)};
drawing.onpointermove=e=>{if(!move.has(e.pointerId))return;let a=move.get(e.pointerId),p=point(e);travel+=Math.hypot(p[0]-a[0],p[1]-a[1]);if(move.size===1){x+=p[0]-a[0];y+=p[1]-a[1];paint()}else if(move.size===2){let b=Array.from(move.values()).find(v=>v!==a);zoom(Math.hypot(p[0]-b[0],p[1]-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(p[0]+b[0])/2,(p[1]+b[1])/2)}move.set(e.pointerId,p)};
drawing.onpointerup=e=>{if(travel<16&&move.size===1){let pin=document.elementFromPoint(e.clientX,e.clientY)?.closest('.mapSpot');if(pin)pick(+pin.dataset.place)}move.delete(e.pointerId)};
drawing.onpointercancel=drawing.onlostpointercapture=e=>move.delete(e.pointerId);
pins.forEach((p,i)=>p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}});
index.onchange=()=>pick(+index.value,true);
el('smallerPlan').onclick=()=>zoom(.72);el('largerPlan').onclick=()=>zoom(1.38);el('fitSite').onclick=fit;
el('startHere').onclick=()=>{close();document.dispatchEvent(new CustomEvent('visitSitePoint',{detail:+index.value}))};
el('returnCampus').onclick=close;
document.addEventListener('DOMContentLoaded',()=>el('northPlan').onclick=()=>{location.hash='plan'});
addEventListener('keydown',e=>{if(!root.hidden){e.stopImmediatePropagation();if(e.key==='Escape')close()}},true);
addEventListener('resize',paint);addEventListener('hashchange',toggle);toggle()
})();
