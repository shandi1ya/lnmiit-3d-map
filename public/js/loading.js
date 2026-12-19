// These are weighted setup milestones, not a timer or a count of downloaded bytes.
window.campusLoader=(()=>{
 const cover=document.getElementById('status');
 const bar=document.getElementById('loadMeter');
 const fill=document.getElementById('loadFill');
 const readout=document.getElementById('loadPercent');
 let current=0;
 function update(value){
  if(value<=current)return;
  current=value;
  bar.setAttribute('aria-valuenow',value);
  readout.textContent=value+'%';
  fill.style.transform='scaleX('+(value/100)+')'
 }
 // Deferred scripts run in document order. Count the engine and scene modules
 // before the main script starts building the model.
 const modules=document.querySelectorAll('script[defer][data-campus]');
 let ready=0;
 for(const script of modules)script.addEventListener('load',()=>update(Math.round(12*++ready/modules.length)),{once:true});

 function step(value){
  update(value);
  if(document.hidden||location.hash==='#plan')return;
  // Give the browser a paint between CPU-heavy canvas and geometry batches.
  return new Promise(resolve=>{
   const fallback=setTimeout(resolve,100);
   requestAnimationFrame(()=>{clearTimeout(fallback);setTimeout(resolve,0)})
  })
 }
 function finish(){
  update(100);
  if(document.hidden||location.hash==='#plan'||matchMedia('(prefers-reduced-motion: reduce)').matches){
   cover.remove();return
  }
  cover.classList.add('revealed');
  cover.setAttribute('aria-hidden','true');
  const clean=()=>{cover.remove();clearTimeout(timeout)};
  const timeout=setTimeout(clean,950);
  cover.addEventListener('transitionend',e=>{
   if(e.target===cover&&e.propertyName==='opacity')clean()
  })
 }
 return {step,finish}
})();
