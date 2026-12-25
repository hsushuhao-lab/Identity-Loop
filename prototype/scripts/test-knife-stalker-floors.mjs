// The knife stalker on the real floors: every staged scene finds a place for
// him to stand, he never steps into a wall, the hiding places fit, and a catch
// puts the player back on free floor. Headless: the floors are built without
// a renderer. Run with:
//   node --max-old-space-size=1024 scripts/test-knife-stalker-floors.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const quiet=console.log;console.log=()=>{};console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController,PLAYER_WALK_SPEED,PLAYER_SPRINT_SPEED}=await import('../src/player/FPSController.js');
const {StalkerEncounters,STALKER_SCENES,stalkerScratches}=await import('../src/story/StalkerEncounters.js');
const {STALKER_TUNING}=await import('../src/art/KnifeStalker.js');
const {HIDE_KINDS}=await import('../src/art/HidingSpots.js');

let passed=0,failed=0;
function check(name,fn){
  try{fn();passed++;quiet('PASS',name);}
  catch(error){failed++;console.error('FAIL',name,'\n   ',error.message);}
}
function seeded(seed=7){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};}

check('his speeds are tuned against the player\'s real walk and sprint',()=>{
  const t=STALKER_TUNING;
  assert.equal(t.playerWalk,PLAYER_WALK_SPEED,'playerWalk drifted from FPSController');
  assert.equal(t.playerSprint,PLAYER_SPRINT_SPEED,'playerSprint drifted from FPSController');
  assert(t.hunt<PLAYER_WALK_SPEED&&t.surge>PLAYER_WALK_SPEED&&t.surge<PLAYER_SPRINT_SPEED);
  assert(t.tired<PLAYER_WALK_SPEED&&t.search<PLAYER_WALK_SPEED);
});

const FLOORS=[
  // The ward has been badged open by the time this scene can run; the lift lobby alone is too small for it.
  ['ward_4f','first_campus_4f','m3_4f_ward_gate',true],
  ['er_2f','first_campus_2f','first_2f_lift'],
  ['bridge','skybridge','bridge_from_first'],
  ['ward_5f','second_campus_5f','second_5f_lift'],
  ['hunt','first_campus_3f','first_3f_lift']
];

function open(sceneId,zoneId,spawn,wardOpen=false){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
  const controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
  const router=new WorldRouter(scene,camera,controller);
  const zone=router.loadZone(zoneId,spawn);
  if(wardOpen){
    for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed(false);
    zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);
  }
  scene.updateMatrixWorld(true);
  const run={currentRouteStep:9,runEnded:false,evidence:{},stalker:{glimpsed:true,seen:{first_sight:true},scratches:0,escapes:0}};
  const audio=new Proxy({},{get:()=>()=>true});
  const director=new StalkerEncounters({controller,identityManager:{runSave:run,save(){}},audio,doc:null,random:seeded(sceneId.length*13),
    isTorchOn:()=>true,routeProgress:()=>({index:9,length:16})});
  const step=(seconds,{until=null,move=null}={})=>{
    for(let t=0;t<seconds;t+=1/30){
      if(until?.())return true;
      move?.(1/30);
      director.update(1/30,zone,zoneId,camera);
      const b=director.brain;
      if(b&&director.state==='live')assert(!director.nav.blockedAt(b.position.x,b.position.z),`${zoneId}: he is inside a collider at ${b.position.x.toFixed(2)},${b.position.z.toFixed(2)} (${b.state})`);
    }
    return !!until?.();
  };
  return {zone,zoneId,controller,director,run,step,sceneId};
}

// A reflection drawn behind the thing it is reflected in is never seen by anybody.
for(const [surface,zoneId,spawn,find] of [
  ['photo','first_campus_8f',null,'IdentityHistoryGroupPhoto'],['window','first_campus_2f','first_2f_lift','Stalker_NightPane'],
  ['window','first_campus_4f',null,'Stalker_NightPane'],['lift','second_campus_5f','second_5f_lift',[72.15,1.2,9.7]]
])check(`${zoneId}: his reflection lies on the ${surface}, in plain sight`,()=>{
  const f=open('ward_5f',zoneId,spawn),{controller:c,director:d,zone}=f;d.doc=globalThis.document;f.step(1);
  const at=new THREE.Vector3();
  if(typeof find==='string')zone.zoneGroup.getObjectByName(find).getWorldPosition(at);else at.set(...find);
  let shown=null;
  for(let i=0;i<64&&!shown;i++){
    const a=i*Math.PI/32,x=at.x+Math.sin(a)*2.2,z=at.z+Math.cos(a)*2.2;
    if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
    c.teleport(x,1.7,z,Math.atan2(x-at.x,z-at.z));
    d.cues.play('reflection',{surface,round:1});
    const pane=zone.zoneGroup.getObjectByName('Stalker_Reflection');assert(pane,'he is drawn');
    zone.zoneGroup.updateMatrixWorld(true);
    const ray=new THREE.Raycaster(),to=pane.getWorldPosition(new THREE.Vector3()),from=new THREE.Vector3(x,1.7,z);
    ray.set(from,to.clone().sub(from).normalize());
    const first=ray.intersectObject(zone.zoneGroup,true).find(hit=>hit.object.visible&&hit.object.material?.opacity!==0||hit.object===pane);
    if(first?.object===pane)shown=true;
  }
  assert(shown,'something solid is in front of him');
});

for(const [sceneId,zoneId,spawn,wardOpen] of FLOORS){
  check(`${zoneId}: ${sceneId} stages, he keeps to the floor, and a catch ends on free floor`,()=>{
    const f=open(sceneId,zoneId,spawn,wardOpen);
    f.step(1.5);
    const c=f.controller,d=f.director;
    assert(d.nav,'the floor can be read');
    for(const spot of d.spots){
      const kind=HIDE_KINDS[spot.kind];
      assert(d.nav.canStand(spot.front.x,spot.front.z),`${spot.id}: nobody can stand in front of it`);
      assert(d.nav.blockedAt(spot.position.x,spot.position.z),`${spot.id}: it is solid`);
      assert(kind.eye<=kind.height,'eye height fits inside');
    }
    if(sceneId==='bridge'){
      // Walk in from the door before he follows.
      const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw);
      f.step(8,{move:dt=>c.moveWithCollision(fx*STALKER_TUNING.playerWalk*dt,fz*STALKER_TUNING.playerWalk*dt)});
      assert(Math.hypot(c.position.x-d.entry.x,c.position.z-d.entry.z)>=STALKER_SCENES.bridge.travel,'walked onto the bridge');
    }
    const result=d.trigger(sceneId,{force:sceneId!=='bridge'});
    assert(result.ok,`no staging: ${result.reason}`);
    const [min]=STALKER_SCENES[sceneId].range;
    assert(result.spawn.distance>=min,'he starts at a distance');
    assert(d.nav.canStand(result.spawn.x,result.spawn.z),'on free floor');
    assert(Math.abs(d.figure.root.position.y-d.floorY)<1e-6,'feet on the floor');
    // The player does nothing at all. He must arrive on his own feet and make the cut.
    const before=c.position.clone();
    const done=f.step(150,{until:()=>!d.active});
    assert(done,`still going after 150 s (${d.state}/${d.brain?.state})`);
    assert.equal(d.lastOutcome,'caught',`outcome ${d.lastOutcome}`);
    assert.equal(stalkerScratches(f.run),1);
    assert.equal(c.enabled,true);
    assert(!c.checkCollision(c.position.x,c.position.z),'the player wakes on free floor');
    assert(c.supportedHeight(c.position.x,c.position.z)!==null,'with ground underfoot');
    assert(d.nav.findPath(c.position,before)?.complete,'and can walk back to where they were');
    assert.equal(f.run.currentRouteStep,9);
  });
}

check('first_campus_4f: the lobby hiding places are reachable and hiding works against the real colliders',()=>{
  const f=open('ward_4f','first_campus_4f','first_4f_lift');
  f.step(1.5);
  const c=f.controller,d=f.director;
  assert(d.spots.length>=2,'at least two places to hide on the first chase floor, got '+d.spots.length);
  // The one in the added room lies behind the ward doors; test-floor-wings walks to it with them open.
  const lobby=d.spots.filter(spot=>!spot.wing);assert(lobby.length>=2);
  for(const spot of lobby)assert(d.nav.findPath(c.position,spot.front)?.complete,spot.id+' cannot be walked to from the lift');
  const spot=d.spots[0];
  c.position.set(spot.front.x,c.position.y,spot.front.z);
  assert.equal(d.handleInteract(spot.data),true);
  assert(d.hidden);
  const held=c.position.clone();
  c.moveWithCollision(.3,0);c.moveWithCollision(0,.3);
  assert(c.position.distanceTo(held)<1e-6,'the player cannot walk while inside');
  f.step(.6);
  d.handleInteract(spot.data);
  assert(!d.hidden);
  assert(!c.checkCollision(c.position.x,c.position.z),'steps out onto free floor');
});

check('first_campus_4f: with the ward still locked the lift lobby is too small, so no chase is staged there',()=>{
  const f=open('ward_4f','first_campus_4f','first_4f_lift');
  f.step(1.5);
  assert.equal(f.director.trigger('ward_4f',{force:true}).reason,'no place to stand');
  assert.equal(f.director.state,'idle');
});

quiet(`\n${passed} passed, ${failed} failed`);
process.exit(failed?1:0);

