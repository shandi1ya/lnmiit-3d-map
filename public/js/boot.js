// Keep the numbered plan independent of the renderer, including on slow links.
(()=>{
 const el=id=>document.getElementById(id),loader=window.campusLoader;
 const plan=el('northSheet'),quick=el('quickPlan'),start=el('startHere'),back=el('returnCampus');
 const scripts=['vendor/three.min.js','vendor/OrbitControls.js','vendor/Sky.js',
  'vendor/FXAAShader.js','js/entrance.js','js/districts.js','js/campus.js'];
 let started=false,failed=false;
 function fallback(){
  if(failed)return;
  failed=true;
  if(el('walkSheet').open)el('walkSheet').close();
  el('campusApp').inert=true;
  el('campusApp').hidden=true;
  start.hidden=back.hidden=true;
  el('fallback').hidden=false;
  el('status')?.remove();
  plan.hidden=false;
  if(!window.campusPlan){
   el('widePlan').parentElement.hidden=true;
   el('fallback').textContent='Interactive controls are unavailable. Use the numbered plan and landmark list.'
  }
  if(location.hash!=='#plan')location.hash='plan';
  else window.dispatchEvent(new Event('hashchange'));
 }
 window.addEventListener('campusUnavailable',fallback);
 el('view').addEventListener('webglcontextlost',fallback);
 function load(){
  if(started||failed)return;
  started=true;
  el('campusApp').inert=true;
  el('status').dataset.photo='';
  start.disabled=back.disabled=true;
  if(!window.LNRegion||(!window.campusPlan&&location.hash==='#plan')){fallback();return}
  if(!window.campusPlan){quick.hidden=true;el('northPlan').hidden=true}
  let count=0;
  // Ordered classic scripts download concurrently. No URLs come from the page URL.
  for(const src of scripts){
   const script=document.createElement('script');
   script.async=false;script.src=src;
   script.onload=()=>loader?.moduleReady(++count,scripts.length);
   script.onerror=fallback;
   document.head.appendChild(script)
  }
 }
 document.addEventListener('open3D',load);
 window.addEventListener('hashchange',()=>{if(location.hash!=='#plan')load()});
 if(location.hash==='#plan'&&window.campusPlan){
  // A direct link to the plan needs no 3D assets until the visitor asks.
  start.disabled=back.disabled=false
 }else load()
})();
