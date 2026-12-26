// The first time he is seen he goes away. Whoever stands and watches, walks after him or runs after him must never
// see him end at a wall: a corner, a door, a glance elsewhere or a torch that fails has to be between them. Run
// after and reached, he turns round; whoever steps back is let go. On the real floors. node scripts/test-first-sight.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController,PLAYER_WALK_SPEED:WALK,PLAYER_SPRINT_SPEED:SPRINT}=await import('../src/player/FPSController.js'),{StalkerEncounters,STALKER_SCENES}=await import('../src/story/StalkerEncounters.js');
const seeded=n=>()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;},only=process.argv[2]?.split(',');
const PLAYERS={watches:0,follows:WALK,runs:SPRINT},total={runs:0,corner:0,away:0,dark:0,turned:0,longest:0},bad=[];
for(const zoneId of STALKER_SCENES.first_sight.zones){
  if(only&&!only.includes(zoneId))continue;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone(zoneId);
  for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);scene.updateMatrixWorld(true);const home=c.position.clone(),home2={x:home.x,z:home.z};
  for(const [name,pace] of Object.entries(PLAYERS))for(let seed=1;seed<=8;seed++){
    const run={currentRouteStep:4,runEnded:false,evidence:{},stalker:{glimpsed:false,seen:{},scratches:0,escapes:0}};let torch=true;
    c.enabled=true;
    const d=new StalkerEncounters({controller:c,identityManager:{runSave:run,save(){}},audio:new Proxy({},{get:()=>()=>true}),doc:null,random:seeded(seed*31+7),isTorchOn:()=>torch,setTorch:on=>{torch=on;},routeProgress:()=>({index:4,length:16})});
    // Somewhere else on the floor each time.
    c.teleport(home2.x,1.7,home2.z,0);for(let t=0;t<.5;t+=.1)d.update(.1,zone,zoneId,camera);
    const near=d.nav.flood(home2,16,4000),at=near[Math.floor(seeded(seed*97+3)()*near.length)]||home2;c.teleport(at.x,1.7,at.z,seeded(seed)()*6.28);
    for(let t=0;t<.6;t+=.1)d.update(.1,zone,zoneId,camera);
    let ok={};for(let k=0;k<12&&!ok.ok;k++){c.yaw=k*Math.PI/6;camera.rotation.set(0,c.yaw,0);camera.position.copy(c.position);camera.updateMatrixWorld(true);ok=d.trigger('first_sight',{force:true,camera});}
    if(!ok.ok)continue;
    total.runs++;const dt=1/20;let last=null,ended=null,turned=false,plan=null,next=0,t=0;
    for(;t<70&&d.active;t+=dt){
      const b=d.brain,to=b?.position;c.speed=0;
      if(to){c.yaw=Math.atan2(c.position.x-to.x,c.position.z-to.z);last={gap:Math.hypot(to.x-c.position.x,to.z-c.position.z),seen:d.nav.lineOfSight(to,c.position),state:b.state};}
      if(b?.state==='warn'){turned=true;const n=last.gap||1,was=c.position.clone();c.moveWithCollision((c.position.x-to.x)/n*WALK*dt,(c.position.z-to.z)/n*WALK*dt);c.speed=was.distanceTo(c.position)/dt;}
      else if(pace&&b?.state==='leave'&&!turned){
        if(t>=next){next=t+.3;d.wayNav.refresh();plan=d.wayNav.findPath(c.position,to,{maxNodes:6000});}
        const goal=plan?.points?.find((p,i)=>i>0&&Math.hypot(p.x-c.position.x,p.z-c.position.z)>.25)||to,dx=goal.x-c.position.x,dz=goal.z-c.position.z,n=Math.hypot(dx,dz)||1,step=Math.min(n,pace*dt),was=c.position.clone();
        c.moveWithCollision(dx/n*step,dz/n*step);c.speed=was.distanceTo(c.position)/dt;if(c.speed<pace*.2)next=0;
      }
      const before=torch;d.update(dt,zone,zoneId,camera);if(!d.active)ended={...last,dark:before&&!torch};
      if(!torch&&d.active)torch=true;
    }
    const where=`${zoneId} ${name} #${seed}`;
    if(!ended){bad.push(where+': he never goes');d.clearActive?.({reason:'zone'});continue;}
    if(d.lastOutcome==='frenzy'||run.stalker.scratches)bad.push(where+': killed at first sight although he stepped back');
    total.longest=Math.max(total.longest,t);if(turned)total.turned++;
    if(ended.dark)total.dark++;else if(!ended.seen)total.corner++;else{total.away++;if(ended.gap<26)bad.push(`${where}: he ends in full view, ${ended.gap.toFixed(1)} m away (${ended.state})`);}
    d.clearActive?.({reason:'zone'});
  }
}
console.log=say;console.log(JSON.stringify(total));bad.forEach(b=>console.log('FAIL',b));
assert.deepEqual(bad,[]);assert(only||total.runs>=100,total.runs+' meetings');assert(only||total.dark<=total.runs*.3,'the torch fails too often');
console.log(`PASS ${total.runs} first meetings: ${total.corner} round a corner or through a door, ${total.dark} in the dark, ${total.turned} times he was reached and turned round`);process.exit(0);
