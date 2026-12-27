// Behaviour tests for the knife stalker: navigation, state machine, capture,
// hiding and wall safety. Pure Node, no DOM. Run with:
//   node --max-old-space-size=1024 scripts/test-knife-stalker.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {StalkerNav} from '../src/art/StalkerNav.js';
import {StalkerBrain,STALKER_TUNING,STALKER_RAISE_RANGE,buildKnifeStalker,stalkerStride} from '../src/art/KnifeStalker.js';
import {StalkerEncounters,installStalkerEncounters,STALKER_PROFILE,STALKER_SCENES,STALKER_TIMING,stalkerCue,stalkerScratches} from '../src/story/StalkerEncounters.js';
import {QUOTED,caughtLine,chaseLines,stalkerShared,stalkerSlips,stalkerVoice} from '../src/story/EndingScript.js';
import {STALKER_CUES} from '../src/story/StalkerCues.js';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {occupyHall} from '../src/art/HallEncounter.js';
import {PLAYER_WALK_SPEED,PLAYER_SPRINT_SPEED} from '../src/player/FPSController.js';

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

check('tuning: a little slower than a walk, only a burst is faster, and nothing outpaces a sprint',()=>{
  const t=STALKER_TUNING;
  assert.equal(t.playerWalk,PLAYER_WALK_SPEED,'read from the controller, not copied');
  assert.equal(t.playerSprint,PLAYER_SPRINT_SPEED,'read from the controller, not copied');
  assert(t.search<t.playerWalk&&t.leave<t.playerWalk,'he can be walked away from while he searches');
  assert(t.hunt>t.playerWalk*.85&&t.hunt<t.playerWalk,'near enough to be felt, slow enough to be left behind');
  assert(t.surge>t.playerWalk&&t.surge<(t.playerWalk+t.playerSprint)/2+.01);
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
  // He walks off, runs out of hall at the far wall and stays there without defending himself.
  assert.deepEqual(run.types.filter(t=>['noticed','chase','hold','caught'].includes(t)),['noticed','chase','hold','caught']);
  const hold=run.log.find(e=>e.type==='hold'),cut=run.log.find(e=>e.type==='caught');
  assert(cut.t-hold.t>=STALKER_TUNING.holdFor[0]-.05,'a hand first, the blade only when nothing is done about it');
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

check('sprinting down a long corridor opens the gap and is never caught, bursts included',()=>{
  // At the player's real speeds the 30 m hall is over before his first burst, so this one is 150 m.
  const colliders=[box(-76,-1.7,76,-1.5),box(-76,1.5,76,1.7),box(-76.2,-1.7,-76,1.7),box(76,-1.7,76.2,1.7)];
  const nav=new StalkerNav({colliders,groundAt:(x,z)=>(x>-76&&x<76&&z>-1.7&&z<1.7)?0:null});
  const brain=new StalkerBrain({nav,random:seeded(3)});
  brain.place({x:74,z:0},{mode:'lurk'});
  const p=player(65,0);
  let startGap=null,previous=null,closed=0;
  const run=simulate(brain,nav,p,{seconds:80,until:p=>p.x<-70,move(p,dt,t,b){
    if(!b.hunting){p.speed=0;p.sprinting=false;previous=null;return;}
    const gap=Math.hypot(b.position.x-p.x,b.position.z-p.z);
    startGap??=gap;
    if(previous!==null&&gap<previous-1e-6)closed++;
    previous=gap;
    p.x-=STALKER_TUNING.playerSprint*dt;p.speed=STALKER_TUNING.playerSprint;p.sprinting=true;
  }});
  const endGap=Math.hypot(brain.position.x-p.x,brain.position.z-p.z);
  assert(!run.types.includes('caught'));
  assert(endGap>startGap+10,`gap grew from ${startGap} to ${endGap}`);
  assert.equal(closed,0,'not even a burst closes on a sprinting player');
});

check('walking away down a long hall is enough, bursts included',()=>{
  const colliders=[box(-76,-1.7,76,-1.5),box(-76,1.5,76,1.7),box(-76.2,-1.7,-76,1.7),box(76,-1.7,76.2,1.7)];
  const nav=new StalkerNav({colliders,groundAt:(x,z)=>(x>-76&&x<76&&z>-1.7&&z<1.7)?0:null});
  const brain=new StalkerBrain({nav,random:seeded(3)});
  brain.place({x:74,z:0},{mode:'pursuit'});
  const p=player(72.8,0);
  const run=simulate(brain,nav,p,{seconds:80,move(p,dt,t){if(t>1.5&&p.x>-74){p.x-=STALKER_TUNING.playerWalk*dt;p.speed=STALKER_TUNING.playerWalk;}else p.speed=0;}});
  assert(run.types.includes('surge'),'he puts on a burst of speed at least once');
  assert(!run.types.includes('hold')&&!run.types.includes('caught'));
  assert.equal(run.types.at(-1),'gone');
  assert(run.log.find(e=>e.type==='gone').t<45,'and it is over in well under a minute');
});

check('his hold: E breaks it, so does running, and he needs a moment before he comes on',()=>{
  for(const way of ['push','run']){
    const {nav}=world(),brain=new StalkerBrain({nav,random:seeded(9)});
    brain.place({x:4,z:0},{mode:'pursuit'});
    const p=player(2,0);let heldAt=null,freeAt=null,chaseAt=null,far=0;
    const run=simulate(brain,nav,p,{seconds:16,until:()=>chaseAt!==null,move(p,dt,t,b){
      p.push=false;p.speed=0;
      if(b.state==='hold'){heldAt??=t;if(t-heldAt>.8){if(way==='push')p.push=true;else{p.x-=STALKER_TUNING.playerWalk*dt;p.speed=STALKER_TUNING.playerWalk;}}}
      if(b.state==='reel'){freeAt??=t;far=Math.max(far,b.position.x-p.x);}
      if(freeAt!==null&&b.state==='chase')chaseAt=t;
    }});
    assert(heldAt!==null&&freeAt!==null,way+': he had hold and lost it');
    assert.equal(run.log.find(e=>e.type==='broke').pushed,way==='push');
    assert(chaseAt-freeAt>=STALKER_TUNING.reelFor-.05,way+': time to get away');
    assert(far>1.1,way+': he is knocked back');
    assert(!run.types.includes('caught'));
  }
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
  assert(run.log.find(e=>e.type==='hold')?.dragged,'pulled out by the coat');
  assert(run.log.find(e=>e.type==='caught')?.dragged);
});

check('hiding right under his nose fails; hiding with a few metres between, or after breaking sight, works',()=>{
  const near={id:'bed',position:{x:2,z:1.1},front:{x:2,z:.4}};
  {
    const {nav}=world();
    const brain=new StalkerBrain({nav,random:seeded(4),hideSpots:[near]});
    brain.place({x:8,z:0},{mode:'pursuit'});
    const p=player(2,.4);
    const run=simulate(brain,nav,p,{seconds:30,move(p,dt,t,b){
      if(b.state==='chase'&&!p.hidden&&b.position.x-p.x<2.6){p.hidden=true;p.spot=near;p.x=near.position.x;p.z=near.position.z;p.torchOn=false;}
    }});
    assert(run.types.includes('witnessed'));
    assert(run.log.find(e=>e.type==='hold')?.dragged,'pulled out by the coat');
    assert(run.log.find(e=>e.type==='caught')?.dragged,'dragged out');
  }
  {
    const {nav}=world();
    const brain=new StalkerBrain({nav,random:seeded(4),hideSpots:[near]});
    brain.place({x:8,z:0},{mode:'pursuit'});
    const run=simulate(brain,nav,player(2,.4),{seconds:90,move(p,dt,t,b){
      if(b.state==='chase'&&!p.hidden){p.hidden=true;p.spot=near;p.x=near.position.x;p.z=near.position.z;p.torchOn=false;}
    }});
    assert(!run.types.includes('witnessed')&&!run.types.includes('caught'),'five metres off he does not see which door closed');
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

// ---------------------------------------------------------------------------
// The director: schedule, staging, the cut, hiding and floor changes.

// What is his on the floor: the slips and the chain are not him.
const standing=zone=>zone.zoneGroup.children.filter(child=>child.name!=='StalkerProps');

function stage({identity='ZHANG',routeStep='M3',done=[],wrong={},step=5,enabled=true,zoneId='first_campus_4f',at=[-4,0],reduced=false,random=seeded(21)}={}){
  const w=world();
  const calls=[];
  const audio=new Proxy({},{get:(o,k)=>(...args)=>{calls.push(k);return true;}});
  const controller={position:new THREE.Vector3(at[0],1.7,at[1]),velocity:new THREE.Vector3(),eyeHeight:1.7,yaw:Math.PI/2,pitch:0,speed:0,
    enabled:true,teleports:[],camera:{position:new THREE.Vector3()},currentInteractable:null,
    teleport(x,y,z,yaw){this.position.set(x,y,z);this.yaw=yaw;this.teleports.push({x,z});},
    cancelAutoMove(){},resetInput(){},updateCameraRotation(){},triggerCameraJolt(){calls.push('jolt');}};
  const locker={id:'t_locker',kind:'locker',yaw:Math.PI,eye:1.52,inside:'鐵櫃裡',group:null,collider:box(-10.4,.95,-9.6,1.5,1.98),
    data:{interactable:true,id:'HIDE_t_locker',type:'hiding_spot',label:'躲進鐵櫃',spotId:'t_locker'},
    position:{x:-10,z:1.2},front:{x:-10,z:.35}};
  w.colliders.push(locker.collider);
  const zone={colliders:w.colliders,walkables:[],interactables:[],zoneGroup:new THREE.Group(),hidingSpots:[locker]};
  const identityManager={currentIdentity:identity,currentRouteStep:routeStep,metaSave:{completedGoodEnds:done,lastWrongName:wrong},
    runSave:{currentRouteStep:step,runEnded:false,evidence:{}},saves:0,save(){this.saves++;}};
  const scare={held:new Set(),log:[],suspend(r){this.held.add(r);this.log.push('suspend');},resume(r){this.held.delete(r);this.log.push('resume');}};
  const flags={enabled,blocked:false,torch:true};
  const subtitles=[],notes=[];
  const director=new StalkerEncounters({controller,identityManager,nightScareDirector:scare,audio,random,doc:null,
    uiManager:{showSubtitle:(speaker,text)=>subtitles.push({speaker,text}),showDialogue:(lines,then)=>{subtitles.push(...lines);then?.();}},
    soundManager:{playThreatResolve(){calls.push('resolve');}},
    isEnabled:()=>flags.enabled&&!identityManager.runSave.runEnded,isBlocked:()=>flags.blocked,isTorchOn:()=>flags.torch,
    routeProgress:()=>({index:identityManager.runSave.currentRouteStep,length:16}),
    journal:(id,text)=>notes.push(id),reducedMotion:()=>reduced,
    navFor:(z,floorY)=>new StalkerNav({colliders:z.colliders,groundAt:(x,zz)=>(x>-16&&x<16&&zz>-1.7&&zz<6.2)?0:null,floorY})});
  const run=(seconds,{dt=1/30,move=null,until=null}={})=>{
    for(let t=0;t<seconds;t+=dt){
      if(until?.())break;
      move?.(dt,t);
      director.update(dt,zone,zoneId,null);
      const b=director.brain;
      if(b)assert(!director.nav.blockedAt(b.position.x,b.position.z),`director walked him into a collider at ${b.position.x.toFixed(2)},${b.position.z.toFixed(2)}`);
    }
  };
  return {...w,director,controller,zone,zoneId,identityManager,scare,flags,subtitles,notes,calls,locker,run};
}

check('figure: a white coat, a scraped badge and a blade, standing on the floor at human height',()=>{
  const figure=buildKnifeStalker();
  figure.pose(.1,{speed:0,mode:'lurk'});
  figure.root.updateMatrixWorld(true);
  const size=new THREE.Box3().setFromObject(figure.root);
  assert(size.min.y>-.01&&size.min.y<.03,'feet on the floor');
  assert(size.max.y>1.66&&size.max.y<1.84,'adult height, got '+size.max.y);
  for(const name of ['Stalker_KnifeBlade','Stalker_CoatSkirt','Stalker_ScrapedBadge'])assert(figure.root.getObjectByName(name),name+' missing');
  const blade=figure.root.getObjectByName('Stalker_KnifeBlade');
  assert(blade.material.metalness>.5&&blade.material.roughness<.3&&blade.material.emissiveIntensity>0,'the blade catches light');
  for(let i=0;i<60;i++)figure.pose(1/30,{speed:STALKER_TUNING.hunt,mode:'chase',near:6});
  assert(figure.knifeTipHeight()<.75,'he runs with the blade low along his leg');
  for(let i=0;i<60;i++)figure.pose(1/30,{speed:STALKER_TUNING.hunt,mode:'chase',near:STALKER_RAISE_RANGE-.1});
  assert(figure.knifeTipHeight()>1.4,'inside two metres it comes up in front of him');
  for(let i=0;i<60;i++)figure.pose(1/30,{speed:0,mode:'chase',near:STALKER_RAISE_RANGE-.1});
  assert(figure.knifeTipHeight()>1.7,'and over his head once he stands');
  const coat=figure.root.getObjectByName('Attendant_ScrubTop').material.color;
  assert(coat.r>.6&&coat.g>.6&&coat.b>.5,'the coat is white');
  for(let i=0;i<90;i++)figure.pose(1/30,{speed:0,mode:'lurk'});
  assert(figure.knifeTipHeight()>.05&&figure.knifeTipHeight()<.5,'at rest the blade hangs beside him, clear of the floor');
});

check('gait: a foot that is down stays where it is, from a stroll to a sprint',()=>{
  for(const speed of [STALKER_TUNING.stalk,STALKER_TUNING.search,STALKER_TUNING.tired,STALKER_TUNING.hunt,STALKER_TUNING.surge]){
    const figure=buildKnifeStalker(),dt=1/60,ankle=new THREE.Vector3();
    for(let i=0;i<90;i++)figure.pose(dt,{speed,mode:'chase'});
    let before=null,slip=0,frames=0;
    for(let i=0;i<150;i++){
      figure.pose(dt,{speed,mode:'chase'});figure.root.position.z-=speed*dt;figure.root.updateMatrixWorld(true);
      figure.rig.feet[0].getWorldPosition(ankle);
      const down=figure.soles[0].down;
      if(down&&before!==null){slip+=Math.abs(ankle.z-before);frames++;}
      before=down?ankle.z:null;
    }
    assert(slip/frames<speed*dt*.06,`at ${speed.toFixed(1)} m/s the foot slides ${(slip/frames*100).toFixed(2)} cm a frame`);
    assert(stalkerStride(speed)>.6&&stalkerStride(speed)<3,'a human stride');
  }
});

check('profile: every line, cue and note is written out',()=>{
  const texts=[...Object.values(STALKER_PROFILE.lines),...Object.values(STALKER_PROFILE.cues).flat(),...Object.values(STALKER_PROFILE.notes),STALKER_PROFILE.speaker,STALKER_PROFILE.wound];
  for(const text of texts){
    assert(typeof text==='string'&&text.trim().length>=1,'empty text');
    assert(!/TODO|TBD|xxx|待補|佔位|lorem/i.test(text),'placeholder: '+text);
  }
  assert(Object.values(STALKER_SCENES).filter(s=>s.zone&&s.mode!=='glimpse').length>=3,'at least three staged chases');
});

check('story mode: with the scares switch off he never appears',()=>{
  const s=stage({enabled:false});
  s.run(600);
  assert.equal(s.director.state,'idle');
  assert.equal(standing(s.zone).length,0);
  assert(!s.calls.includes('scrape')&&!s.calls.includes('step'));
});

check('schedule: nothing while a conversation is open, nothing in the first minute, then the first sighting',()=>{
  const s=stage();
  s.flags.blocked=true;
  s.run(300);
  assert.equal(s.director.state,'idle','blocked time does not count');
  s.flags.blocked=false;
  s.run(STALKER_TIMING.firstWait-5);
  assert.equal(s.director.state,'idle');
  s.run(12,{until:()=>s.director.active});      // the player faces west, down the long arm of the corridor
  assert.equal(s.director.sceneId,'first_sight');
  assert.equal(s.director.brain.mode,'glimpse');
  assert(s.scare.held.has('knife-chase'),'the other scares are held off');
  const start={...s.director.brain.position};
  assert(Math.hypot(start.x-s.controller.position.x,start.z-s.controller.position.z)>=7,'he first stands well away');
  s.run(40,{until:()=>!s.director.active});
  assert.equal(s.director.lastOutcome,'glimpse');
  assert.equal(s.identityManager.runSave.stalker.glimpsed,true);
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  assert(!s.director.log.some(e=>e.type==='chase'||e.type==='cut'),'the first sighting is never a chase');
  assert(s.subtitles.some(l=>l.text===STALKER_PROFILE.lines.glimpse));
  assert.equal(s.scare.held.size,0,'the hold is released');
  assert.equal(standing(s.zone).length,0,'he is off the floor');
});

check('too early in the shift: no sighting before the second step',()=>{
  const s=stage({step:1});
  s.run(400);
  assert.equal(s.director.state,'idle');
  assert.equal(s.director.log.length,0);
});

function chased(options){
  const s=stage(options);
  s.identityManager.runSave.stalker={glimpsed:true,seen:{first_sight:true},scratches:0,escapes:0};
  s.run(1.5);                           // the floor's hiding places are in after the first second
  return s;
}

check('caught: one scratch, back at a safe point on the same floor, control returned, the story step untouched',()=>{
  const s=chased();
  const veil=[];
  const result=s.director.trigger('ward_4f',{force:true});
  assert(result.ok,result.reason);
  assert.equal(standing(s.zone).length,1,'the figure is on the floor');
  assert(Math.abs(standing(s.zone)[0].position.y)<1e-6,'standing on the floor');
  let disabledDuringCut=false;
  s.run(90,{until:()=>!s.director.active,move:()=>{
    if(s.director.state==='cut'||s.director.state==='wake'){veil.push({...s.director.veilLevel});if(!s.controller.enabled)disabledDuringCut=true;}
  }});
  assert.equal(s.director.lastOutcome,'caught');
  assert(disabledDuringCut,'the cut takes the controls');
  assert.equal(s.controller.enabled,true,'and gives them back');
  assert.equal(stalkerScratches(s.identityManager.runSave),1);
  assert(s.identityManager.saves>=1,'saved');
  assert.equal(s.identityManager.runSave.currentRouteStep,5,'story step unchanged');
  assert.equal(s.identityManager.runSave.runEnded,false);
  assert.equal(s.controller.teleports.length,1);
  const safe=s.controller.teleports[0];
  assert(Math.hypot(safe.x-(-4),safe.z-0)<.01,'woke where the floor was entered');
  assert(s.director.nav.canStand(safe.x,safe.z)&&Math.abs(s.controller.position.y-1.7)<1e-6,'standing height on free floor');
  assert.equal(standing(s.zone).length,0,'he is gone');
  assert(s.subtitles.some(l=>l.speaker==='他'&&l.text===caughtLine(1))&&s.subtitles.some(l=>l.text===STALKER_PROFILE.lines.woke));
  assert(s.notes.includes('STALKER_FIRST_WOUND'));
  assert(s.identityManager.runSave.stalker.seen.ward_4f,'the staged scene is spent');
  assert(s.director.cooldown>=STALKER_TIMING.afterChase[0],'a long breather follows');
  // One red pulse: it rises once, falls once, and the screen ends clear.
  let rises=0;
  for(let i=1;i<veil.length;i++)if(veil[i].red>veil[i-1].red+1e-6&&!(veil[i-1].red>veil[i-2]?.red+1e-6))rises++;
  assert.equal(rises,1,'a single red pulse, got '+rises);
  assert(Math.max(...veil.map(v=>v.black))>=1,'the cut goes to black');
  assert.deepEqual(s.director.veilLevel,{red:0,black:0});
});

check('reduced motion: the cut has no red flash and no camera jolt',()=>{
  const s=chased({reduced:true});
  assert(s.director.trigger('ward_4f',{force:true}).ok);
  let red=0;
  s.run(90,{until:()=>!s.director.active,move:()=>{red=Math.max(red,s.director.veilLevel?.red||0);}});
  assert.equal(s.director.lastOutcome,'caught');
  assert.equal(red,0);
  assert(!s.calls.includes('jolt'));
});

check('caught twice: the second scratch is counted and the third-scratch note waits its turn',()=>{
  const s=chased();
  for(const expected of [1,2]){
    assert(s.director.trigger('hunt',{force:true}).ok);
    s.run(120,{until:()=>!s.director.active});
    assert.equal(stalkerScratches(s.identityManager.runSave),expected);
    assert.equal(s.controller.enabled,true);
  }
  assert(s.subtitles.some(l=>l.text===STALKER_PROFILE.lines.wokeAgain));
  assert(!s.notes.includes('STALKER_THIRD_WOUND'));
});

check('hiding: E gets in, pins the player at a crouch inside, any E gets out in front',()=>{
  const s=chased();
  const c=s.controller;
  c.position.set(-10,1.7,-.2);
  assert.equal(s.director.handleInteract({type:'witness'}),false,'other interactions pass through');
  assert.equal(s.director.handleInteract(s.locker.data),true);
  assert(s.director.hidden,'inside');
  assert(Math.abs(c.position.x-(-10))<1e-6&&Math.abs(c.position.z-1.2)<1e-6);
  assert.equal(c.eyeHeight,1.52);
  assert(s.zone.interactables.some(i=>i.type==='hiding_spot'&&!i.isObject3D&&i.radius),'a way out is offered');
  assert.equal(s.locker.data.label,'從鐵櫃裡出來');
  c.position.x+=.4;                              // a push against the wall of the locker
  s.run(1);
  assert(Math.abs(c.position.x-(-10))<1e-6,'held in place');
  assert.equal(s.director.handleInteract({type:'witness'}),true,'any press while hidden is the way out');
  assert(!s.director.hidden);
  assert.equal(c.eyeHeight,1.7);
  assert(Math.abs(c.position.y-1.7)<1e-6&&Math.abs(c.position.z-.35)<1e-6,'standing in front of it');
  assert.equal(s.locker.data.label,'躲進鐵櫃');
  assert(!s.zone.interactables.some(i=>i.type==='hiding_spot'&&i.radius));
});

check('hidden with the torch off before he arrives: he looks, passes, leaves; no scratch',()=>{
  const s=chased();
  s.controller.position.set(-10,1.7,-.2);
  s.director.handleInteract(s.locker.data);
  s.flags.torch=false;
  assert(s.director.trigger('hunt',{force:true}).ok);
  s.run(140,{until:()=>!s.director.active});
  assert(!s.director.active,'he leaves in the end');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  assert(s.director.hidden,'the player is still inside and chooses when to come out');
  assert(['unnoticed','escaped'].includes(s.director.lastOutcome),s.director.lastOutcome);
});

check('hidden with the torch on: found, dragged out, and the crouch is undone',()=>{
  const s=chased();
  s.controller.position.set(-10,1.7,-.2);
  s.director.handleInteract(s.locker.data);
  s.flags.torch=true;
  assert(s.director.trigger('hunt',{force:true}).ok);
  s.run(160,{until:()=>!s.director.active});
  assert.equal(s.director.lastOutcome,'caught');
  assert(!s.director.hidden);
  assert.equal(s.controller.eyeHeight,1.7);
  assert.equal(s.controller.enabled,true);
});

check('behind a shut door: he comes down the hall, hammers, gives up; an escape is recorded',()=>{
  const s=chased({at:[10,4]});
  void s.director.chaseFrom({x:-2,z:-.8});
  assert(s.director.active&&Math.hypot(s.director.brain.position.x-10,s.director.brain.position.z-4)>=11);
  s.closeDoor();
  s.run(120,{until:()=>!s.director.active});
  assert.equal(s.director.lastOutcome,'escaped');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  assert.equal(s.identityManager.runSave.stalker.escapes,1);
  assert(s.calls.includes('pound'),'he was heard at the door');
  assert(s.notes.includes('STALKER_FIRST_ESCAPE'));
  assert(s.subtitles.some(l=>l.speaker==='他'&&l.text===stalkerVoice(s.identityManager).leave),'he says when he will be back');
});

check('a conversation freezes him in place; a long one sends him away without a scratch',()=>{
  const s=chased();
  assert(s.director.trigger('ward_4f',{force:true}).ok);
  s.run(12,{until:()=>s.director.brain?.state==='chase'});
  s.run(1);
  const at={...s.director.brain.position};
  s.flags.blocked=true;
  s.run(5);
  assert.deepEqual({...s.director.brain.position},at,'he does not move during a page or a conversation');
  assert.equal(s.director.state,'live');
  s.run(STALKER_TIMING.frozenLimit);
  assert.equal(s.director.state,'idle');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  assert.equal(s.scare.held.size,0);
});

check('floor change mid-chase: everything of his is cleared and nothing follows to the next floor',()=>{
  const s=chased();
  const router={beforeZoneChange:null},excursion={beforeTravel:null};
  // Same wiring the game uses.
  const hooked=installStalkerEncounters({controller:s.controller,identityManager:s.identityManager,nightScareDirector:s.scare,
    audio:s.director.audio,doc:null,random:seeded(4),navFor:s.director.navFor,isTorchOn:()=>true},{worldRouter:router,hospitalExcursion:excursion});
  hooked.update(1/30,s.zone,s.zoneId,null);
  s.controller.position.set(-10,1.7,-.2);
  // With a wall before the player and the hall at their back he does not come: he would stand behind them.
  assert.equal(hooked.trigger('ward_4f',{force:true}).ok,false);
  s.controller.yaw=-Math.PI/2;assert(hooked.trigger('ward_4f',{force:true}).ok);
  for(let i=0;i<300&&hooked.brain?.state!=='chase';i++)hooked.update(1/30,s.zone,s.zoneId,null);
  assert.equal(hooked.brain.state,'chase');
  assert.equal(standing(s.zone).length,1);
  router.beforeZoneChange();
  assert.equal(hooked.state,'idle');
  assert.equal(hooked.brain,null);
  assert.equal(standing(s.zone).length,0,'figure removed from the old floor');
  assert.equal(s.scare.held.size,0);
  assert(s.calls.includes('hush'),'the score stops');
  assert.equal(s.identityManager.runSave.stalker.escapes,1,'leaving the floor is a way out');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  // The next floor starts clean, and a hidden player is stood back up before the move.
  const next={colliders:s.zone.colliders.slice(),walkables:[],interactables:[],zoneGroup:new THREE.Group(),hidingSpots:[]};
  hooked.update(1/30,next,'first_campus_2f',null);
  assert.equal(hooked.zone,next);
  assert.equal(standing(next).length,0);
  for(let i=0;i<50;i++)hooked.update(1/30,s.zone,s.zoneId,null);
  s.controller.position.set(-10,1.7,-.2);
  hooked.handleInteract(s.locker.data);
  assert.equal(s.controller.eyeHeight,1.52);
  excursion.beforeTravel();
  assert.equal(s.controller.eyeHeight,1.7);
  assert(!hooked.hidden);
  assert(!s.zone.interactables.some(i=>i.radius));
});

check('turning the scares off mid-chase clears him at once; during the cut it still returns control',()=>{
  const s=chased();
  assert(s.director.trigger('ward_4f',{force:true}).ok);
  s.run(10,{until:()=>s.director.brain?.state==='chase'});
  s.flags.enabled=false;
  s.run(.1);
  assert.equal(s.director.state,'idle');
  s.flags.enabled=true;
  assert(s.director.trigger('hunt',{force:true}).ok);
  s.run(120,{until:()=>s.director.state==='cut'});
  assert.equal(s.director.state,'cut');
  assert.equal(s.controller.enabled,false);
  s.director.clearActive({reason:'disabled'});
  assert.equal(s.controller.enabled,true);
  assert.equal(s.director.state,'idle');
  assert.equal(s.controller.teleports.length,1,'still put back at the safe point');
  assert.equal(stalkerScratches(s.identityManager.runSave),1);
});

check('mutual exclusion: he does not start while a guard or porter has the hall',()=>{
  const s=chased();
  const guard=new THREE.Group();s.zone.zoneGroup.add(guard);
  occupyHall(s.zone,guard,false);
  assert.equal(s.director.trigger('ward_4f').reason,'blocked');
  guard.removeFromParent();
  assert(s.director.trigger('ward_4f').ok);
});

check('after a reload: scratches and spent scenes survive, the wait starts over, late chapters bring hunts',()=>{
  const s=chased();
  assert(s.director.trigger('ward_4f',{force:true}).ok);
  s.run(90,{until:()=>!s.director.active});
  const saved=JSON.parse(JSON.stringify(s.identityManager.runSave));
  const fresh=stage({step:12,random:()=>.2});
  Object.assign(fresh.identityManager.runSave,saved,{currentRouteStep:12});
  assert.equal(fresh.director.scratches,1);
  assert.equal(fresh.director.state,'idle');
  assert.equal(fresh.director.cooldown,STALKER_TIMING.firstWait);
  fresh.run(STALKER_TIMING.firstWait+10,{until:()=>fresh.director.active});
  assert.equal(fresh.director.sceneId,'hunt','ward_4f is spent, so the late-night patrol comes instead');
  const early=stage({step:4});
  Object.assign(early.identityManager.runSave,saved,{currentRouteStep:4});
  early.run(STALKER_TIMING.firstWait+60);
  assert.equal(early.director.state,'idle','no hunts before the late chapters');
});

// ---------------------------------------------------------------------------
// What he says, and the cues the route scripts call.

check('voice: each route hears another way of talking, and a wrong signature changes it',()=>{
  const heard={};
  for(const identity of ['ZHANG','CHEN','LI','ZHOU']){
    const s=stage({identity});
    s.identityManager.runSave.stalker={glimpsed:true,seen:{first_sight:true},scratches:0,escapes:0};
    s.run(1.5);
    assert(s.director.trigger('ward_4f',{force:true}).ok);
    s.run(90,{until:()=>!s.director.active});
    const said=s.subtitles.filter(l=>l.speaker==='他').map(l=>l.text);
    heard[identity]=said[0];
    assert.equal(said[0],stalkerVoice(s.identityManager).notice);
    assert(said.includes(caughtLine(1)));
    assert(!said.includes(stalkerShared('第二輪起')),'the later rounds keep their lines');
    assert(!s.subtitles.some(l=>/借過/.test(l.text))||identity==='ZHANG','「借過。」 belongs to one route');
  }
  assert.equal(new Set(Object.values(heard)).size,4,'four routes, four openings');
  const zhang=stage({identity:'ZHANG',wrong:{ZHANG:'LI'}});
  assert.equal(zhang.director.voice.as,'L');
  assert.equal(zhang.director.voice.notice,stalkerVoice(stage({identity:'ZHOU'}).identityManager).notice);
});

check('voice: a shared line is heard once a shift, the second and third rounds add theirs',()=>{
  const s=stage({identity:'LI',done:['ZHOU','CHEN']});
  const own=s.director.voice.chase,all=chaseLines(s.identityManager),said=[];
  for(let chase=0;chase<4;chase++){s.director.lineSaid={};s.director.linesSaid=0;for(let i=0;i<8;i++){const line=s.director.chaseLine();if(line)said.push(line);}}
  for(const line of all)assert(said.includes(line),'never said: '+line);
  for(const line of all.filter(line=>!own.includes(line)))assert.equal(said.filter(l=>l===line).length,1,line);
  assert(!said.includes(QUOTED.afterPanel),'「04:09 以前。」 waits for the panel');
  s.identityManager.currentRouteStep='M7';s.director.lineSaid={};s.director.linesSaid=0;
  const late=[];for(let i=0;i<8;i++)late.push(s.director.chaseLine());
  assert(late.includes(QUOTED.afterPanel));
});

check('fourth round: he comes by himself, as on the other nights',()=>{
  const s=stage({step:12,done:['ZHOU','CHEN','LI']});
  s.identityManager.runSave.stalker={glimpsed:true,seen:{first_sight:true},scratches:0,escapes:0};
  s.run(600,{until:()=>s.director.log.length>0});
  assert(s.director.log.length>0,'ten minutes and nobody comes');
});

check('slips: each place keeps the earlier rounds, the fourth leaves one, none tells the player what to press',()=>{
  const at=(done,wrong)=>place=>stalkerSlips({currentIdentity:'ZHANG',metaSave:{completedGoodEnds:done,lastWrongName:wrong||{}},runSave:{}},place);
  const [one,two,three,four]=[[],['LI'],['LI','ZHOU'],['LI','ZHOU','CHEN']].map(done=>at(done));
  assert.deepEqual([one,two,three].map(slips=>slips('office').length),[1,2,3]);
  assert.equal(four('office').length,1);
  for(const place of ['office','locker','bridge','er','b2'])assert.equal(one(place).length,1,place);
  assert.deepEqual(two('bridge').slice(0,1),one('bridge'));
  assert(at(['LI'],{ZHANG:'CHEN'})('office')[1].includes('陳柏勳'));
  assert(two('office')[1].includes('值班醫師'),'with no wrong name on record it is the four characters');
  for(const slips of [one,two,three,four])for(const place of ['office','locker','bridge','er','b2'])
    for(const line of slips(place))assert(!/按|手電筒|Shift|躲起來|不要|別跑/.test(line),line);
});

const asyncChecks=[];
const later=(name,fn)=>asyncChecks.push([name,fn]);
/** Runs the floor while a cue is under way. */
async function during(s,promise,{seconds=30,move=null}={}){
  let result;promise.then(value=>{result=value;});
  for(let t=0;t<seconds&&!result;t+=1/30){move?.(t);s.director.update(1/30,s.zone,s.zoneId,null);await null;await null;await null;}
  await null;return result;
}
const cued=options=>{const s=stage(options);s.run(1.5);return s;};

later('cues: every name the routes use is there, and none of them throws',async()=>{
  assert.deepEqual([...STALKER_CUES].sort(),['answer_for_you','b2_glass','bridge','chase','leave','m9_door','mark','panel','press_harder','reflection','roll_call','rush','scrape_line','seated','sign_for_you'].sort());
  for(const id of [...STALKER_CUES,'nothing']){
    const s=cued({enabled:false});
    const result=await during(s,s.director.cues.play(id),{seconds:4});
    assert.equal(result?.id,id);assert.equal(result.shown,false,id+' shows nothing with the scares off and no page');
    assert.equal(standing(s.zone).length,0);
  }
  const alone=await stalkerCue('nothing');
  assert.equal(alone.shown,false);
});

later('roll call: nobody answers, he turns away; the result says so and no scratch is given',async()=>{
  const s=cued();
  const result=await during(s,s.director.cues.play('roll_call',{prompt:true}),{seconds:20});
  assert.deepEqual([result.shown,result.answered],[true,false]);
  assert.equal(s.subtitles.filter(l=>l.text===stalkerVoice(s.identityManager).call).length,3,'three calls');
  assert.equal(standing(s.zone).length,1,'he is still in the hall');
  await during(s,s.director.cues.play('answer_for_you'),{seconds:5});
  assert(s.calls.includes('ownVoice'),'the voice is the player\'s');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  s.run(30,{until:()=>!s.director.active});
  assert.equal(standing(s.zone).length,0,'then he is gone');
  assert.equal(s.scare.held.size,0);
});

later('on the bridge, a long hall, he comes whichever way the player looks, never from behind, and is looked at',async()=>{
  for(let i=0;i<8;i++){
    const s=cued({at:[7,0]}),p=s.controller.position;s.controller.yaw=i*Math.PI/4;s.run(.3);
    const turned=()=>{const him=standing(s.zone)[0]?.position;return him?((him.x-p.x)*-Math.sin(s.controller.yaw)+(him.z-p.z)*-Math.cos(s.controller.yaw))/Math.hypot(him.x-p.x,him.z-p.z):null;};
    let first=null;const result=await during(s,s.director.cues.play('bridge'),{move:()=>{first??=turned();}});
    assert(result.shown,'he does not come when they look '+i*45+' degrees round');assert(first>-.15,'at their back: '+first);assert(turned()>.8,'they see him: '+turned());
    // The turn of the head ends while he is running; the story must still hear that he has come past.
    const rush=await during(s,s.director.cues.play('rush'),{seconds:12});assert(rush?.shown,'the story waits for ever when they looked '+i*45+' degrees round');
  }
});

later('mark: he does it to their face, the count is left to the caller, and he goes by himself',async()=>{
  const s=cued();
  // He is first seen in front of the player, never at their back; then he runs at them, once, and misses.
  const facing=()=>{const him=standing(s.zone)[0].position,p=s.controller.position;return ((him.x-p.x)*-Math.sin(s.controller.yaw)+(him.z-p.z)*-Math.cos(s.controller.yaw))/Math.hypot(him.x-p.x,him.z-p.z);};
  const start=s.controller.yaw;assert((await during(s,s.director.cues.play('bridge'))).shown);
  assert(facing()>.8,'in front of the player');const first=Math.hypot(standing(s.zone)[0].position.x-s.controller.position.x,standing(s.zone)[0].position.z-s.controller.position.z);assert(first>4.5,'and well away: '+first);
  let near=9;const p=s.controller.position;assert((await during(s,s.director.cues.play('rush'),{seconds:8,move:()=>{const him=standing(s.zone)[0].position;near=Math.min(near,Math.hypot(him.x-p.x,him.z-p.z));}})).shown);
  assert(near<1.2&&near>.35,'the stroke goes past them at '+near.toFixed(2));assert.equal(stalkerScratches(s.identityManager.runSave),0,'and does not touch them');
  const gone=standing(s.zone)[0].position;assert(Math.hypot(gone.x-p.x,gone.z-p.z)>1.5&&Math.hypot(gone.x-p.x,gone.z-p.z)<5,'he comes to a stop beyond them');assert(Number.isFinite(start));
  const reds=[];const result=await during(s,s.director.cues.play('mark'),{move:()=>reds.push(s.director.veilLevel.red)});
  assert(result.shown&&s.calls.includes('slash'));
  assert(Math.max(...reds)>0&&Math.max(...reds)<.5,'one dim red, no more');
  assert.equal(stalkerScratches(s.identityManager.runSave),0);
  s.run(30,{until:()=>!s.director.active});
  assert.equal(s.director.state,'idle');assert.deepEqual(s.director.veilLevel,{red:0,black:0});
  assert.equal(s.controller.enabled,true);
});

later('chase: he waits for the page to be read, then runs from where he stood; the promise ends with the chase',async()=>{
  const s=cued();
  s.controller.position.set(-12,1.7,0);
  assert((await during(s,s.director.cues.play('panel'),{seconds:8})).shown);
  const stood={...s.director.cues.actor};
  s.flags.blocked=true;
  const chase=s.director.cues.play('chase');
  await null;await null;
  assert(Math.hypot(s.director.brain.position.x-stood.x,s.director.brain.position.z-stood.z)<.01);
  s.run(40);
  assert.equal(s.director.state,'live','forty seconds of reading do not send him away');
  s.flags.blocked=false;
  const result=await during(s,chase,{seconds:60});
  assert.equal(result.outcome,'caught');
  assert.equal(stalkerScratches(s.identityManager.runSave),1,'being caught is the chase\'s own scratch');
  assert(!s.subtitles.some(l=>l.text===stalkerVoice(s.identityManager).notice),'the beat has said the first line already');
});

later('fourth round: he hunts as on every other night, on the bridge, in the hall and behind the panel',async()=>{
  const s=cued({done:['LI','ZHOU','CHEN']});s.controller.position.set(-12,1.7,0);
  assert((await during(s,s.director.cues.play('panel'),{seconds:8})).shown);
  const result=await during(s,s.director.cues.play('chase'),{seconds:60});
  assert.equal(result.outcome,'caught','he runs them down');
  const b=cued({at:[7,0],done:['LI','ZHOU','CHEN']});
  assert((await during(b,b.director.cues.play('bridge'))).shown);assert.notEqual(b.director.cues.actor.mode,'seated','nobody sits by the way');
  assert((await during(b,b.director.cues.play('rush'),{seconds:12})).shown);
  const c=cued({done:['LI','ZHOU','CHEN']});assert.equal((await during(c,c.director.cues.play('roll_call',{prompt:true}),{seconds:20})).shown,true);
  for(const role of ['LI','ZHANG','ZHOU','CHEN'])for(const step of IDENTITY_ROUTES[role])for(const beat of getIdentityRouteScene(step,role,{round:4}))for(const item of beat.play)assert.notEqual(item.cue,'seated',role+' '+step);
});

later('speak: with the scares off the shared words are still said',async()=>{
  const s=cued({enabled:false});
  for(const [id,words] of [['answer_for_you','「到。」'],['sign_for_you','我沒有簽'],['scrape_line','靠錯了'],['press_harder','你簽得太輕'],['b2_glass','隔著口罩'],['roll_call','值班醫師']]){
    s.subtitles.length=0;
    await during(s,s.director.cues.play(id,{speak:true}),{seconds:3});
    assert(s.subtitles.some(l=>l.text.includes(words)),id);
  }
  assert.equal(standing(s.zone).length,0);
});

for(const [name,fn] of asyncChecks){
  try{await fn();passed++;console.log('PASS',name);}
  catch(error){failed++;console.error('FAIL',name,'\n   ',error.stack.split('\n').slice(0,4).join('\n    '));}
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed?1:0);
