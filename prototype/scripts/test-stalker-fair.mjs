// The knife chase has to be one a player can get out of. Bots with ordinary faults are
// chased on every real floor: one only ever walks, one freezes first, one lets him come
// and then pushes him off. Headless. Run with:
//   node --max-old-space-size=1536 scripts/test-stalker-fair.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=()=>{};console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController,PLAYER_WALK_SPEED:WALK,PLAYER_SPRINT_SPEED:SPRINT}=await import('../src/player/FPSController.js');
const {StalkerEncounters}=await import('../src/story/StalkerEncounters.js');
const {STALKER_TUNING:T}=await import('../src/art/KnifeStalker.js');
const {waysOut}=await import('../src/art/NavGuide.js');

const only=process.argv[2]?.split(',');
const ZONES=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','skybridge','second_campus_1f','second_campus_2f','second_campus_5f'];
for(const id of only||[])assert(ZONES.includes(id),id+' is not one of the floors he comes to');
const BOTS={
  // Never runs, never pushes, looks round for a second and a half before going.
  walker:{react:1.5,pace:WALK,push:null},
  // Rooted to the spot at first, then runs, bumping into things. Never finds the key.
  frozen:{react:3.4,pace:(WALK+SPRINT)/2,push:null},
  // Lets him come, and needs over a second to find the key every time.
  pusher:{react:1.5,pace:WALK*.7,push:1.15}
};
function seeded(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};}

function floor(zoneId){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
  const router=new WorldRouter(scene,camera,controller),zone=router.loadZone(zoneId);
  for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);
  scene.updateMatrixWorld(true);
  return {zoneId,zone,controller,router,camera};
}

/** One chase. The player is at `at`; he starts beside them (`close`) or out of a corner. */
function chase(f,bot,at,close,seed){
  const {zone,zoneId,controller:c,router,camera}=f,run={currentRouteStep:12,runEnded:false,evidence:{},stalker:{glimpsed:true,seen:{},scratches:0,escapes:0}};
  c.enabled=true;c.teleport(at.x,1.7,at.z,seeded(seed)()*6.28);
  let torch=true;
  const d=new StalkerEncounters({controller:c,identityManager:{runSave:run,save(){}},audio:new Proxy({},{get:()=>()=>true}),doc:null,random:seeded(seed),
    isTorchOn:()=>torch,setTorch:on=>{torch=on;},exits:()=>waysOut({worldRouter:router,controller:c}),routeProgress:()=>({index:12,length:16})});
  for(let t=0;t<1.4;t+=.1)d.update(.1,zone,zoneId,camera);
  if(close){
    const beside=d.nav.nearestWalkable({x:at.x+1.2,z:at.z},1.5);
    if(!beside)return null;
    void d.chaseFrom(beside);
  }else if(!d.trigger('hunt',{force:true}).ok)return null;
  // The player is wider than he is: a way planned for his shoulders catches theirs on a door jamb.
  // The game plans both the arrows and this bot's way with the player's own width.
  const steps=d.wayNav;assert.equal(steps.radius,c.playerRadius);
  const dt=1/20;let alarm=null,plan=null,next=0,held=0,out=null,goal=null,holds=0;
  for(let t=0;t<120&&d.active;t+=dt){
    const b=d.brain;
    if(d.state==='live'&&b.hunting)alarm??=t;
    if(b?.state==='hold'){held||holds++;held+=dt;if(bot.push!==null&&held>=bot.push)d.pushed=true;}else held=0;
    c.speed=0;
    if(d.state==='live'&&!d.hidden&&alarm!==null&&t-alarm>=bot.react&&!(b.state==='hold'&&bot.push!==null)){
      if(t>=next){next=t+.4;goal=d.escapePoint();steps.refresh();plan=goal&&steps.findPath(c.position,goal,{maxNodes:7000});}
      if(goal&&Math.hypot(goal.x-c.position.x,goal.z-c.position.z)<1.3){
        const spot=d.spots.find(s=>Math.hypot(s.front.x-goal.x,s.front.z-goal.z)<.3);
        if(spot)d.handleInteract(spot.data);
        else if(b.hunting){out='exit';d.clearActive({reason:'zone'});break;}
      }
      const to=!d.hidden&&plan?.points?.find((p,i)=>i>0&&Math.hypot(p.x-c.position.x,p.z-c.position.z)>.25)||null;
      if(to){
        const dx=to.x-c.position.x,dz=to.z-c.position.z,n=Math.hypot(dx,dz),step=Math.min(n,bot.pace*dt),was=c.position.clone();
        // A door of a room that somebody left shut: its handle is within reach, and one press opens it.
        const door=steps.doorBetween({x:c.position.x,z:c.position.z},{x:c.position.x+dx/n*Math.min(n,.6),z:c.position.z+dz/n*Math.min(n,.6)})?.door;if(door){door.setClosed(false);steps.refresh();d.nav.refresh();}
        c.moveWithCollision(dx/n*step,dz/n*step);
        c.speed=was.distanceTo(c.position)/dt;c.yaw=Math.atan2(-dx,-dz);
        if(c.speed<bot.pace*.2)next=0;
      }
    }
    d.update(dt,zone,zoneId,camera);
  }
  const caught=run.stalker.scratches>0||d.lastOutcome==='frenzy'||!!d.cut?.frenzy;
  if(d.hidden)d.leaveHiding({silent:true});
  d.clearActive({reason:'zone'});
  return {caught,outcome:out||d.lastOutcome,holds,noticed:alarm!==null};
}

let failures=0;const total={};
for(const zoneId of ZONES)if(!only||only.includes(zoneId)){
  const f=floor(zoneId),random=seeded(zoneId.length*97),c=f.controller,places=[];
  const probe=new StalkerEncounters({controller:c,identityManager:{runSave:{},save(){}},audio:new Proxy({},{get:()=>()=>true}),doc:null});
  probe.attach(f.zone,zoneId);
  // The hiding places are furniture too: nobody starts out inside a stretcher.
  for(let i=0;i<14;i++)probe.update(.1,f.zone,zoneId,f.camera);
  probe.nav.refresh();
  const ground=probe.nav.flood(c.position,70,30000).filter(cell=>!c.checkCollision(cell.x,cell.z)),reach=ground.filter(cell=>probe.nav.clearance(cell,.6)>=.5);
  for(let i=0;i<6&&reach.length;i++)places.push(reach[Math.floor(random()*reach.length)]);
  // And once at the far end of every added room, where there is only one way out.
  for(const {rect:[x1,z1,x2,z2],point} of f.zone.wings||[]){
    // A narrow room has no wide place: then it is the farthest one can stand on at all.
    const farthest=cells=>cells.filter(p=>p.x>x1&&p.x<x2&&p.z>z1&&p.z<z2).sort((a,b)=>Math.hypot(b.x-point[0],b.z-point[2])-Math.hypot(a.x-point[0],a.z-point[2]))[0],far=farthest(reach)||farthest(ground);
    assert(far,zoneId+': an added room nobody can reach');places.push(far);
  }
  for(const [name,bot] of Object.entries(BOTS)){
    const seen=total[name]??={runs:0,caught:0,where:[]};
    places.forEach((at,i)=>{for(const close of [true,false]){
      const r=chase(f,bot,at,close,i*31+(close?7:3));if(!r?.noticed)continue;
      seen.runs++;if(r.caught){seen.caught++;seen.where.push(`${zoneId} ${close?'beside':'corner'} (${at.x.toFixed(1)},${at.z.toFixed(1)}) holds ${r.holds}`);}
    }});
  }
}
const check=(name,fn)=>{try{fn();say('PASS',name);}catch(error){failures++;say('FAIL',name,'\n   ',error.message);}};
check('nothing he does outpaces a sprint, and over a chase he is slower than a walk',()=>{
  assert(T.surge<SPRINT&&T.hunt<WALK);
  const every=(T.surgeEvery[0]+T.surgeEvery[1])/2;
  assert((T.hunt*every+T.surge*T.surgeFor)/(every+T.surgeFor)<WALK);
  assert(T.noticeTime>=2&&T.closeNotice>=3&&T.chaseLimit<=20&&T.holdFor.every(seconds=>seconds>=1.5));
});
for(const [name,{runs,caught,where}] of Object.entries(total))check(`${name}: got away ${runs-caught} times of ${runs}`,()=>{
  assert(runs>=(only?only.length*8:60),'only '+runs+' chases');
  // Whoever never pushes can still be cornered at the end of a ward or behind a counter.
  assert(caught<=runs*{pusher:0,frozen:.1,walker:.15}[name],'caught at\n    '+where.join('\n    '));
});
process.exit(failures?1:0);
