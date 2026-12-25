// Going from floor to floor must not build every shader program again: all floors give the
// shaders the same number of lamps, programs are kept, and the picture waits only for what it shows.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {LightSlots,LIGHT_SLOTS,shareLightLoops} from '../src/art/LightSlots.js';
import {FloorShaders,SHADER_WAIT} from '../src/art/FloorShaders.js';
import {FPSController} from '../src/player/FPSController.js';
const log=console.log;console.log=console.info=()=>{};
const context=new Proxy({measureText:text=>({width:text.length*18})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {HospitalSimulation}=await import('../src/core/HospitalSimulation.js');

// 1. The loops: still the version of three.js they were written for, and nothing lost.
const chunk=THREE.ShaderChunk.lights_fragment_begin,loops=shareLightLoops(chunk);
assert.equal((loops.match(/#pragma unroll_loop_start/g)||[]).length,(chunk.match(/#pragma unroll_loop_start/g)||[]).length-2);
for(const call of ['RE_Direct_RectArea( rectAreaLight','getPointLightInfo( pointLight','getSpotLightInfo( spotLight'])assert(loops.includes(call),call);
assert.equal((loops.match(/{/g)||[]).length,(loops.match(/}/g)||[]).length);
assert.throws(()=>shareLightLoops('void main(){}'));

// 2. Every floor of the building, one after another: the same count.
const camera=new THREE.PerspectiveCamera(68,1.6),scene=new THREE.Scene();
const torch=new THREE.SpotLight(),spill=new THREE.SpotLight();torch.castShadow=true;camera.add(torch,spill);scene.add(camera);
const controller=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,controller);
router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:'lights'});
const slots=new LightSlots(scene),counts=()=>{const n={point:0,rect:0,spot:0,shadow:0,order:[]};scene.traverseVisible(o=>{
  if(o.isPointLight){n.point++;n.order.push(o.distance<0);assert(!o.castShadow,'a lamp with point shadows needs the unrolled loop');}
  if(o.isRectAreaLight)n.rect++;if(o.isSpotLight)n[o.castShadow?'shadow':'spot']++;});return n;};
const seen=new Set();let floors=0;
for(const id of Object.keys(router.zones)){
  router.loadZone(id);const real=slots.fill(),n=counts();floors++;
  assert(real.point<=LIGHT_SLOTS.point&&real.rect<=LIGHT_SLOTS.rect&&real.shadow<=LIGHT_SLOTS.shadow&&real.spot<=LIGHT_SLOTS.spot,`${id} has more lamps than there are slots: ${JSON.stringify(real)}`);
  seen.add([n.point,n.rect,n.spot,n.shadow].join('/'));
  assert.equal(n.order.indexOf(true)===-1?0:n.order.slice(n.order.indexOf(true)).filter(x=>!x).length,0,id+': a real lamp behind an empty slot would go dark');
}
assert.deepEqual([...seen],[[LIGHT_SLOTS.point,LIGHT_SLOTS.rect,LIGHT_SLOTS.spot,LIGHT_SLOTS.shadow].join('/')]);assert(floors>=13);
const extra=new THREE.PointLight();scene.add(extra);slots.fill();assert.equal(counts().point,LIGHT_SLOTS.point,'a lamp switched on takes an empty slot');
extra.visible=false;slots.fill();assert.equal(counts().point,LIGHT_SLOTS.point);
for(const light of [...slots.points,...slots.rects,...slots.spots,...slots.shadows])assert.equal(light.intensity,0);

// 3. Waiting: only for what is seen, never for ever, once a floor.
let clock=0,parallel=true;const made=[],program=done=>{const p={done,usedTimes:1,isReady(){return this.done;}};made.push(p);return p;};
const stage=new THREE.Scene(),eye=new THREE.PerspectiveCamera(60,1,.1,50);eye.position.set(0,0,0);
const front=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()),behind=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());
front.position.z=-8;behind.position.z=20;stage.add(front,behind);
const of=new Map([[front.material,program(false)],[behind.material,program(false)]]);let compiled=0;
const renderer={getContext:()=>({isContextLost:()=>false}),getRenderTarget:()=>null,setRenderTarget(){},compile(){compiled++;return new Set(of.keys());},
  extensions:{has:()=>parallel},properties:{get:m=>({currentProgram:of.get(m)})},info:{get programs(){return made;}}};
let zone={};const veil={on:false,classList:{add(){veil.on=true;},remove(){veil.on=false;}}};globalThis.requestAnimationFrame=f=>f();
const shaders=new FloorShaders({renderer,scene:stage,camera:eye,composer:{readBuffer:{}},zone:()=>zone,veil,now:()=>clock});
assert.equal(shaders.ready(),false);assert(shaders.hold());clock=200;assert.equal(shaders.ready(),false);assert(veil.on);
of.get(front.material).done=true;assert.equal(shaders.ready(),true,'what lies behind the player is not waited for');assert(!veil.on);assert(!shaders.hold());assert.equal(compiled,1);
assert.deepEqual(made.map(p=>p.usedTimes),[2,2],'kept when the floor is taken down');assert(shaders.ready());assert.deepEqual(made.map(p=>p.usedTimes),[2,2]);
of.get(front.material).done=false;zone={};assert.equal(shaders.ready(),false);clock+=SHADER_WAIT.limit+1;assert.equal(shaders.ready(),true,'a driver that never answers does not lock the door');
parallel=false;zone={};assert.equal(shaders.ready(),true,'without side-by-side building it is drawn as before');
let settled=false;shaders.settled().then(()=>settled=true);await Promise.resolve();await Promise.resolve();assert(settled);
console.log=log;console.log(`PASS ${floors} floors share one set of light slots; programs are kept and waited for briefly`);process.exit(0);
