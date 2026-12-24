// Behaviour tests for the knife stalker: navigation, state machine, capture,
// hiding and wall safety. Pure Node, no DOM. Run with:
//   node --max-old-space-size=1024 scripts/test-knife-stalker.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {StalkerNav} from '../src/art/StalkerNav.js';
import {StalkerBrain,STALKER_TUNING} from '../src/art/KnifeStalker.js';

let passed=0,failed=0;
function check(name,fn){
  try{fn();passed++;console.log('PASS',name);}
  catch(error){failed++;console.error('FAIL',name,'\n   ',error.message);}
}
const box=(x0,z0,x1,z1,h=3)=>new THREE.Box3(new THREE.Vector3(x0,0,z0),new THREE.Vector3(x1,h,z1));
function seeded(seed=7){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};}

// A 30 m corridor (z -1.5..1.5) with a side room behind a door at x=10.
//   room: x 8..12, z 1.7..6, doorway x 9.4..10.6 in the wall z 1.5..1.7
function world(){
  const colliders=[
    box(-16,-1.7,16,-1.5),                 // south wall
    box(-16,1.5,9.4,1.7),box(10.6,1.5,16,1.7), // north wall with a doorway
    box(-16.2,-1.7,-16,1.7),box(16,-1.7,16.2,1.7),
    box(7.8,1.7,8,6),box(12,1.7,12.2,6),box(7.8,6,12.2,6.2), // room walls
    box(-2,-.4,-1,1.5)                     // a counter jutting into the corridor
  ];
  const door=box(9.4,1.5,10.6,1.7,2.35);
  const groundAt=(x,z)=>(x>-16&&x<16&&z>-1.7&&z<6.2)?0:null;
  const nav=new StalkerNav({colliders,groundAt});
  return {colliders,door,nav,
    closeDoor(){if(!colliders.includes(door))colliders.push(door);},
    openDoor(){const i=colliders.indexOf(door);if(i>=0)colliders.splice(i,1);}};
}
const player=(x,z,extra={})=>({x,z,hidden:false,spot:null,torchOn:true,speed:0,sprinting:false,looking:true,wounds:0,...extra});

/** Runs the brain against a scripted player and records what happened. */
function simulate(brain,nav,p,{seconds=60,dt=1/30,move=null,until=null}={}){
  const log=[];let steps=0,minGap=Infinity;
  for(let t=0;t<seconds&&brain.active&&brain.state!=='strike';t+=dt){
    if(until?.(p,brain))break;
    move?.(p,dt,t,brain);
    const before={x:brain.position.x,z:brain.position.z};
    for(const event of brain.update(dt,p))log.push({t:+t.toFixed(2),...event});
    assert(!nav.blockedAt(brain.position.x,brain.position.z),`inside a collider at ${brain.position.x.toFixed(2)},${brain.position.z.toFixed(2)} (${brain.state})`);
    assert(Math.hypot(brain.position.x-before.x,brain.position.z-before.z)<=STALKER_TUNING.surge*dt+1e-6,'moved faster than his top speed');
    minGap=Math.min(minGap,Math.hypot(brain.position.x-p.x,brain.position.z-p.z));
    steps++;
  }
  return {log,types:log.map(e=>e.type),steps,minGap};
}

check('tuning: faster than a walk, slower than a sprint, even when surging',()=>{
  const t=STALKER_TUNING;
  assert(t.hunt>t.playerWalk&&t.hunt<t.playerSprint);
  assert(t.surge>t.hunt&&t.surge<t.playerSprint);
  assert(t.tired<t.playerWalk);
});

check('nav: routes around furniture and never through a wall',()=>{
  const {nav}=world();
  const path=nav.findPath({x:-8,z:1},{x:6,z:1});
  assert(path.complete);
  assert(path.points.some(p=>p.z<-.4),'path should swing south of the counter');
  for(let i=1;i<path.points.length;i++)assert(nav.segmentClear(path.points[i-1],path.points[i]));
});

check('nav: a closed door ends the path at the door, reopening restores it',()=>{
  const w=world();
  assert(w.nav.findPath({x:0,z:0},{x:10,z:4}).complete);
  w.closeDoor();
  assert(w.nav.refresh(),'the new collider is noticed');
  const shut=w.nav.findPath({x:0,z:0},{x:10,z:4});
  assert(!shut.complete);
  const end=shut.points.at(-1);
  assert(end.z<1.5,'he stays on the corridor side');
  w.openDoor();
  assert(w.nav.refresh());
  assert(w.nav.findPath({x:0,z:0},{x:10,z:4}).complete);
});

check('nav: walls block sight, a low counter does not',()=>{
  const {nav}=world();
  assert(!nav.lineOfSight({x:5,z:0},{x:9,z:4}));
  assert(nav.lineOfSight({x:9.9,z:0},{x:10,z:4}));
  nav.colliders.push(box(3,-1.5,3.6,1.5,1.0));
  assert(nav.lineOfSight({x:0,z:0},{x:6,z:0}));
});

check('state machine: lurk, notice, chase, strike on a player who only walks',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded()});
  brain.place({x:12,z:0},{mode:'lurk'});
  const p=player(-4,0);
  let noticedAt=null;
  const run=simulate(brain,nav,p,{move(p,dt,t,b){
    if(b.state==='chase'||b.state==='notice'){
      noticedAt??=t;
      p.x=Math.max(-15.5,p.x-STALKER_TUNING.playerWalk*dt);p.speed=STALKER_TUNING.playerWalk;
    }
  }});
  assert.deepEqual(run.types.filter(t=>['noticed','chase','caught'].includes(t)),['noticed','chase','caught']);
  assert.equal(brain.state,'strike');
  assert(run.minGap<STALKER_TUNING.catchRange);
  const chase=run.log.find(e=>e.type==='chase'),notice=run.log.find(e=>e.type==='noticed');
  assert(chase.t-notice.t>=STALKER_TUNING.noticeTime-.05,'the player gets a head start');
});

check('capture: reaching distance alone decides it, a wall in between does not count',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded()});
  brain.place({x:9,z:1.1},{mode:'pursuit'});
  // The player stands inside the room, 0.8 m away through the wall.
  const p=player(9,1.95,{torchOn:true});
  const run=simulate(brain,nav,p,{seconds:1.2});
  assert(!run.types.includes('caught'));
});

check('sprinting down the corridor opens the gap and is never caught',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded(3)});
  brain.place({x:15,z:0},{mode:'lurk'});
  const p=player(6,0);
  let startGap=null;
  const run=simulate(brain,nav,p,{seconds:80,until:p=>p.x<-15,move(p,dt,t,b){
    if(!b.hunting){p.speed=0;p.sprinting=false;return;}
    startGap??=Math.hypot(b.position.x-p.x,b.position.z-p.z);
    p.x-=STALKER_TUNING.playerSprint*dt;p.speed=STALKER_TUNING.playerSprint;p.sprinting=true;
    if(p.x<-1&&p.x>-2.4)p.z=-1;else if(p.x<=-2.4)p.z=Math.min(0,p.z+dt*2);  // round the counter
  }});
  const endGap=Math.hypot(brain.position.x-p.x,brain.position.z-p.z);
  assert(!run.types.includes('caught'));
  assert(endGap>startGap+1,`gap grew from ${startGap} to ${endGap}`);
  assert(run.types.includes('surge'),'he puts on a burst of speed at least once');
});

check('shutting a door on him: he hammers on it, gives up and leaves',()=>{
  const w=world();
  const brain=new StalkerBrain({nav:w.nav,random:seeded(5)});
  brain.place({x:-6,z:0},{mode:'pursuit'});
  const p=player(10,4);
  w.closeDoor();
  const run=simulate(brain,w.nav,p,{seconds:60});
  assert(!run.types.includes('caught'));
  assert.equal(run.types.filter(t=>t==='pound').length,3);
  assert(run.types.includes('blocked')&&run.types.includes('gaveup')&&run.types.includes('gone'));
});

check('never crosses a closed door (every step stays on the corridor side)',()=>{
  const w=world();
  const brain=new StalkerBrain({nav:w.nav,random:seeded(9)});
  brain.place({x:2,z:0},{mode:'pursuit'});
  const p=player(10,5);
  w.closeDoor();
  for(let t=0;t<40&&brain.active;t+=1/30){
    brain.update(1/30,p);
    assert(brain.position.z<1.5,'crossed the door line');
  }
});

check('he follows through a door that stays open',()=>{
  const w=world();
  const brain=new StalkerBrain({nav:w.nav,random:seeded(2)});
  brain.place({x:0,z:0},{mode:'pursuit'});
  const run=simulate(brain,w.nav,player(10,5),{seconds:30});
  assert(run.types.includes('caught'));
  assert(brain.position.z>1.7,'he came into the room');
});

const spot={id:'locker',position:{x:-10,z:1.2},front:{x:-10,z:.45}};

check('hiding before he notices: he searches, stops at the locker, walks on and leaves',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded(11),hideSpots:[spot]});
  brain.place({x:12,z:0},{mode:'lurk'});
  const p=player(-10,1.2,{hidden:true,spot,torchOn:false});
  const run=simulate(brain,nav,p,{seconds:90});
  assert(!run.types.includes('caught'));
  assert(!run.types.includes('noticed'));
  const inspect=run.log.find(e=>e.type==='inspect');
  assert(inspect?.close,'he stood in front of the occupied locker');
  assert(run.log.some(e=>e.type==='passed'&&e.close));
  assert.equal(run.types.at(-1),'gone');
});

check('a lit torch inside the hiding place gives the player away',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded(11),hideSpots:[spot]});
  brain.place({x:12,z:0},{mode:'lurk'});
  const p=player(-10,1.2,{hidden:true,spot,torchOn:true});
  const run=simulate(brain,nav,p,{seconds:90});
  const caught=run.log.find(e=>e.type==='caught');
  assert(caught?.dragged);
});

check('hiding in front of him fails; hiding after breaking sight works',()=>{
  const near={id:'bed',position:{x:2,z:1.1},front:{x:2,z:.4}};
  {
    const {nav}=world();
    const brain=new StalkerBrain({nav,random:seeded(4),hideSpots:[near]});
    brain.place({x:8,z:0},{mode:'pursuit'});
    const p=player(2,.4);
    const run=simulate(brain,nav,p,{seconds:30,move(p,dt,t,b){
      if(b.state==='chase'&&!p.hidden){p.hidden=true;p.spot=near;p.x=near.position.x;p.z=near.position.z;p.torchOn=false;}
    }});
    assert(run.types.includes('witnessed'));
    assert(run.log.find(e=>e.type==='caught')?.dragged,'dragged out');
  }
  {
    const w=world();
    const inRoom={id:'curtain',position:{x:11.4,z:5.4},front:{x:10.6,z:5.2}};
    const brain=new StalkerBrain({nav:w.nav,random:seeded(4),hideSpots:[inRoom]});
    brain.place({x:-8,z:0},{mode:'pursuit'});
    // The player is already round the corner in the room when the chase starts.
    const p=player(10,4,{torchOn:false});
    const run=simulate(brain,w.nav,p,{seconds:90,move(p,dt,t,b){
      if(t>.5&&!p.hidden){p.hidden=true;p.spot=inRoom;p.x=inRoom.position.x;p.z=inRoom.position.z;}
    }});
    assert(!run.types.includes('witnessed'));
    assert(!run.types.includes('caught'));
    assert.equal(run.types.at(-1),'gone');
  }
});

check('torch off and holding still in a side room: he walks past the doorway',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:()=>.5});
  brain.place({x:-12,z:0},{mode:'lurk'});
  const p=player(11.4,5.2,{torchOn:false,looking:false});
  // He comes looking near the place the player was last known: the corridor outside.
  brain.lastKnown={x:9,z:0};
  const run=simulate(brain,nav,p,{seconds:90});
  assert(!run.types.includes('noticed')&&!run.types.includes('caught'));
  assert.equal(run.types.at(-1),'gone');
});

check('the same spot with the torch on is seen through the doorway',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:()=>.5});
  brain.place({x:6,z:0},{mode:'patrol',lastKnown:{x:10,z:.6}});
  const p=player(10,5,{torchOn:true});
  const run=simulate(brain,nav,p,{seconds:60});
  assert(run.types.includes('noticed'));
});

check('a glimpse only: he shows himself, turns away and is gone without a chase',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded(1)});
  brain.place({x:14,z:0},{mode:'glimpse'});
  const run=simulate(brain,nav,player(0,0),{seconds:40});
  assert.deepEqual(run.types,['glimpsed','gone']);
  assert(run.minGap>8,'he never approaches');
});

check('a chase always ends: he tires, then gives up',()=>{
  const {nav}=world();
  const brain=new StalkerBrain({nav,random:seeded(6)});
  brain.place({x:0,z:0},{mode:'pursuit'});
  // Run laps around the counter forever.
  const p=player(-6,0);
  const run=simulate(brain,nav,p,{seconds:120,move(p,dt,t,b){
    const gap=Math.hypot(b.position.x-p.x,b.position.z-p.z);
    const away=Math.sign(p.x-b.position.x)||1;
    const nx=THREE.MathUtils.clamp(p.x+away*STALKER_TUNING.playerSprint*dt,-15.4,15.4);
    if(!nav.blockedAt(nx,p.z,.35)){p.x=nx;}
    p.speed=STALKER_TUNING.playerSprint;p.sprinting=true;
    if(Math.abs(p.x)>15&&gap<4){p.x=-p.x;}  // slip past: keeps the test from cornering
  }});
  assert(run.types.includes('winded')||run.types.includes('gaveup')||run.types.includes('lost'));
  assert(!brain.active||brain.state==='strike');
});

console.log(`\n${passed} passed, ${failed} failed`);
if(failed)process.exit(1);
