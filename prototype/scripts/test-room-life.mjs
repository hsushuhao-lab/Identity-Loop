// Insects: rare, the same for the same shift, on the floor or the wall and nowhere else,
// gone after a few seconds, never where the work is, and none when frights are off.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{LIFE,RoomLife,tendRooms}=await import('../src/art/RoomLife.js');
const scene=new THREE.Scene(),controller=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,controller.camera,controller);
const m=new THREE.Matrix4(),p=new THREE.Vector3(),kinds={};let calls=0,longest=0,events=0,floors=0,withEvents=0;
for(const zoneId of Object.keys(router.zones)){
  const zone=router.loadZone(zoneId),stands=(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null;controller.position.y=1.7;floors++;
  const walls=zone.colliders.filter(b=>b?.isBox3&&b.max.y>2.1&&b.min.y<.1);
  const make=seed=>new RoomLife(zone,zoneId,{seed,stands});
  assert.deepEqual(make(7).plan,make(7).plan);assert(make(7).plan.length<=LIFE.events);if(make(7).plan.length)withEvents++;
  for(const kind of ['dash','cluster','centipede']){
    const life=make(11);life.plan=[kind];life.moths=false;life.prepare();life.wait=0;life.poll=0;
    // Stand anywhere, look at every quarter: try until something is ahead.
    let state=null;
    for(const area of [...(zone.roomAreas||[]).map(r=>r.corridor||r.point),...Object.values(zone.dispensers||[]).map(d=>[d.position.x,1.7,d.position.z])].filter(Boolean)){
      for(let k=0;k<8&&!state;k++){const eye=new THREE.Vector3(area[0],1.7,area[2]);if(!stands(eye.x,eye.z))continue;const s={eye,look:{x:Math.sin(k*Math.PI/4),z:Math.cos(k*Math.PI/4)},torch:true,quiet:true,scares:true,calm:false};if(life.spot(s))state=s;}
      if(state)break;
    }
    if(!state)continue;
    const where=life.spot(state);assert.equal(life.spot({...state,torch:false}),Math.hypot(where.x-state.eye.x,where.z-state.eye.z)>LIFE.near?null:where,'in the dark they sit still until one is near');
    assert.notEqual(life.spot({...state,avoid:{x:where.x,z:where.z}}),where,'where the shift has to go on, nothing happens');
    life.update(.016,state);if(!life.busy)continue;
    events++;kinds[kind]=(kinds[kind]||0)+1;assert(life.crawlers.length<=LIFE.most);
    let time=0,drawn=0;const out=life.climber?.out;
    while(life.busy&&time<14){
      life.update(.033,state);time+=.033;
      for(let i=0;i<life.body.count;i++){life.body.getMatrixAt(i,m);p.setFromMatrixPosition(m);drawn++;assert(p.y>-.02&&p.y<.03,'off the floor: '+p.y);
        const depth=Math.max(-9,...walls.map(b=>Math.min(p.x-b.min.x,b.max.x-p.x,p.z-b.min.z,b.max.z-p.z)));assert(depth<.09,`${zoneId} ${kind}: ${depth.toFixed(2)} m inside a wall`);}
      if(life.rings)for(let i=0;i<life.rings.count;i++){life.rings.getMatrixAt(i,m);p.setFromMatrixPosition(m);drawn++;assert(p.y>=-.02&&p.y<=3.2);
        p.addScaledVector(out,-.06);p.y=Math.max(.02,Math.min(p.y,3.05));assert(zone.colliders.some(b=>b?.isBox3&&b.containsPoint(p)),`${zoneId}: a centipede climbs on air at ${p.toArray().map(v=>v.toFixed(2))}`);}
    }
    longest=Math.max(longest,time);assert(!life.busy,`${zoneId} ${kind} never ends`);assert(drawn>5,`${zoneId} ${kind} was not seen`);
    for(const mesh of life.root.children)assert.equal(mesh.count,0,'nothing is drawn afterwards');
    assert.equal(life.plan.length,0);assert(life.wait>=LIFE.between);
    // The same again with the settings that ask for less, or for nothing.
    const mild=make(11);mild.moths=false;mild.prepare();if(kind!=='centipede'&&mild[kind]({...state,calm:true}))assert(mild.crawlers.length<=2);
    const none=make(11);none.plan=[kind];none.moths=true;none.prepare();none.wait=none.poll=0;none.update(.016,{...state,scares:false});assert(!none.busy);assert.equal(none.fly.count,0);
    none.update(.016,{...state,quiet:false});assert(!none.busy,'not during a talk');
    none.update(.016,state);if(none.busy){none.update(.016,{...state,scares:false});assert(!none.busy&&none.body.count===0,'switched off, gone at once');}
  }
  // Moths keep to their lamp.
  const night=make(3);night.moths=true;night.prepare();if(night.lamp){for(let i=0;i<60;i++){night.time+=.05;night.flyRound(.05);}for(let i=0;i<night.fly.count;i++){night.fly.getMatrixAt(i,m);p.setFromMatrixPosition(m);assert(p.distanceTo(night.lamp)<.55);}}
  // A floor entered again keeps its record.
  delete zone.life;controller.yaw=0;const life=tendRooms(zone,zoneId,.016,{seed:5,controller,sound:null,quiet:true,scares:true,torch:true});assert.equal(tendRooms(zone,zoneId,.016,{seed:5,controller,sound:null,quiet:true,scares:true,torch:true}),life);
  calls=Math.max(calls,life.root.children.length);
}
assert(events>=floors,`only ${events} of them could happen on ${floors} floors`);assert(kinds.dash&&kinds.cluster&&kinds.centipede);assert(longest<11,longest);assert(calls<=6);assert(withEvents>=6&&withEvents<=floors);
say(`PASS ${events} appearances on ${floors} floors, the longest ${longest.toFixed(1)} s, at most ${calls} draws, none against the settings`);process.exit(0);
