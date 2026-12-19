const fs=require('fs'),assert=require('assert'),T=require('../public/vendor/three.min.js'),read=p=>fs.readFileSync(__dirname+'/../public/'+p,'utf8');
const ctx=new Proxy(()=>{},{get(o,p){return p===Symbol.toPrimitive?()=>0:ctx},apply(){return ctx},set(){return true}});
class Element{
 constructor(){this.style={removeProperty(){}};this.dataset={};this.classList=ctx;this.width=400;this.height=300;this.offsetWidth=105;this.children=[];this.value='';this.open=false;this.handlers={};this.naturalWidth=2048;this.naturalHeight=625}
 setAttribute(k,v){this[k]=v}
 getBoundingClientRect(){return {width:380,height:420,left:0,top:0,bottom:195,right:195}}
 getContext(){return ctx}
 appendChild(child){this.children.push(child);this.lastChild=child;this.firstElementChild=this.children[0];return child}
 addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
 querySelector(s){if(s.startsWith('[data-loc'))return this.children.find(v=>+v.dataset.loc===+s.match(/[0-9]+/)[0]);return ctx}
 replaceChildren(){this.children=[]}
 get childElementCount(){return this.children.length}
 blur(){}focus(){}insertAdjacentHTML(){}remove(){this.removed=true}
 close(){this.open=false;this.onclose?.()}
 showModal(){this.open=true}
 decode(){return Promise.resolve()}
}
const els={},el=id=>els[id]??=new Element(),events={};
global.addEventListener=(k,f)=>(events[k]??=[]).push(f);
global.document={createElementNS(){return new Element()},createElement(){return new Element()},getElementById:el,querySelectorAll(){return []},body:new Element(),addEventListener(){},hidden:false};
el('stick').firstElementChild=el('stick').lastElementChild=new Element();
global.location={search:'',hash:''};global.innerWidth=1300;global.innerHeight=800;global.devicePixelRatio=1;global.window=global;global.THREE=T;// Run loading paints, then drive the continuous animation manually in checks.js.
global.requestAnimationFrame=callback=>{if(callback.name!=='frame')setImmediate(callback)};global.matchMedia=()=>({matches:false});
const loadHistory=[];
el('loadMeter').setAttribute=(name,value)=>{if(name==='aria-valuenow')loadHistory.push(value)};
el('campusApp').inert=true;
eval(read('js/loading.js'));
for(const f of ['OrbitControls','Sky','FXAAShader'])eval(read('vendor/'+f+'.js'));
eval(read('js/surroundings.js'));
eval(read('js/entrance.js'));
eval(read('js/districts.js'));
let stub={capabilities:{getMaxAnisotropy:()=>8},shadowMap:{},ratio:1,setPixelRatio(r){this.ratio=r},getPixelRatio(){return this.ratio},setSize(){},getDrawingBufferSize(v){return v.set(innerWidth,innerHeight)},setRenderTarget(){},render(s,c){s.updateMatrixWorld();c.updateMatrixWorld()}};
let s=read('js/campus.js').replace(/const renderer=new T.WebGLRenderer.*?;/,'const renderer=stub;').split('})().catch')[0];

// Evaluate the assertions inside the same closure as the production scene.
s+='\n'+fs.readFileSync(__dirname+'/checks.js','utf8')+'\n})().catch(e=>{console.error(e);process.exitCode=1})';
eval(s)
