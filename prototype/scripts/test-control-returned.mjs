// Whoever puts a paper down can walk on. Every kind of paper is opened with the real interaction and closed with the real
// button code; afterwards the player moves again, or a scene has taken over and gives the control back at its end.
// Headless. node scripts/test-control-returned.mjs
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent("export async function resolve(s,c,n){return s.endsWith('.css')?{url:'data:text/javascript,',shortCircuit:true}:n(s,c);}"));
const node=()=>new Proxy(function(){},{get:(t,k)=>k==='classList'?(t.cl??={s:new Set(),add(...c){c.forEach(x=>this.s.add(x));},remove(...c){c.forEach(x=>this.s.delete(x));},toggle(c,on){on?this.s.add(c):this.s.delete(c);},contains(c){return this.s.has(c);}}):k==='dataset'?(t.ds??={}):k==='style'?(t.st??={}):k===Symbol.toPrimitive?()=>'':k==='then'?undefined:k in t&&!['name','length'].includes(k)?t[k]:()=>node(),set:(t,k,v)=>{t[k]=v;return true;}});
const byId=new Map();
globalThis.window={location:{search:''},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false})};globalThis.location=window.location;
globalThis.document={hidden:false,body:node(),head:node(),documentElement:node(),activeElement:null,querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>{if(!byId.has(id))byId.set(id,node());return byId.get(id);},addEventListener(){},removeEventListener(){},exitPointerLock(){},createElement:()=>node(),createTextNode:()=>node()};
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {installInteractions}=await import('../src/InteractionRouter.js'),{UIManager}=await import('../src/ui/UIManager.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{TRACES}=await import('../src/story/Xiaoman.js'),{FINDS}=await import('../src/story/UpperFloors.js');
const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(typeof k==='symbol'||k==='then'?undefined:()=>undefined),set:(t,k,v)=>{t[k]=v;return true;}});
function game(){
  const manager=IdentityManager.createForTest('LI'),controller=soft({enabled:true,position:{x:0,y:0,z:0}}),modal=node(),ui=Object.create(UIManager.prototype);let scene=null;
  Object.assign(ui,{archiveModal:modal,archiveTitleEl:node(),archivePageEl:node(),archiveIndicatorEl:node(),dialogueSequence:null,showSubtitle(){},showDialogue(lines,done){scene=done;},onTerminalClose(){controller.enabled=true;}});
  const runtime=soft({identityLoopMode:true,scene:{add(){},remove(){}},exploring:false,identityManager:manager,controller,uiManager:ui,cinematicDirector:{activeId:null},worldRouter:soft({activeZoneId:'first_campus_1f',activeZoneInstance:soft({interactables:[],exploration:null}),scene:{add(){},remove(){}}}),identityRouteDirector:soft({busy:false,step:'M1',side:soft({holdsOrder:()=>false}),handleInteract:()=>false,allowWorldInteraction:()=>true,matchesBinding:()=>false,bindingFor:()=>({})}),hospitalExcursion:{},sightings:null,persistentMemory:soft({data:{journalNotes:[]}}),stalkerEncounters:null,ownHands:null,rounds:null});
  installInteractions(runtime,soft({}));
  return {controller,async read(data){scene=null;await controller.onInteract(data);assert(modal.classList.contains('active'),data.id+' does not open');assert.equal(controller.enabled,false,data.id+': the player walks while reading');ui.closeArchiveDocument();if(scene){assert.equal(controller.enabled,false,data.id+': a scene is on and the player walks');scene();}assert.equal(controller.enabled,true,data.id+': the paper is put down and the player cannot move');}};
}
let papers=0;
{const g=game();for(const trace of TRACES){await g.read({type:'x17_trace',id:'X17_'+trace.id,traceId:trace.id});papers++;}
 // Once more, now that it is in the notebook.
 await g.read({type:'x17_trace',id:'X17_'+TRACES[0].id,traceId:TRACES[0].id});papers++;}
{const g=game();for(const item of FINDS){await g.read({type:'upper_find',id:'UPPER_'+item.id,find:item.id});papers++;}}
{const g=game();await g.read({type:'archive_document',id:'1F_SHOP_TAB',documentTitle:'t',pages:['p','q']});papers++;}
say(`PASS ${papers} papers are put down and the player can walk`);process.exit(0);
