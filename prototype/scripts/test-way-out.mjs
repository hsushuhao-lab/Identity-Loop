// Every floor the script sends the player to must be one they can walk to. The other
// tests put the player there by hand, so only this one notices a room without a door.
import {readFileSync} from 'node:fs';
import {sit,play,IDENTITY_ROUTES} from './story/play.mjs';
import assert from 'node:assert/strict';
import {FIRST_FLOORS,SECOND_FLOORS,ROUTE_PORTALS,WORLD_SPAWNS} from '../src/world/shared/WorldRoutes.js';

const lifts={first:FIRST_FLOORS,second:SECOND_FLOORS};
const near=zone=>{
  const [,campus]=zone.match(/^(first|second)_campus_\d+f$/)||[];
  return [...(campus?lifts[campus].map(floor=>`${campus}_campus_${floor}f`):[]),
    ...ROUTE_PORTALS.filter(door=>door.from===zone).map(door=>WORLD_SPAWNS[door.spawn].zoneId)];
};
/** On foot, through lifts and across the bridge. */
function walk(from,to){
  const seen=new Set([from]),next=[from];
  while(next.length)for(const zone of near(next.shift()))if(!seen.has(zone)){seen.add(zone);next.push(zone);}
  return seen.has(to);
}

const router=readFileSync(new URL('../src/InteractionRouter.js',import.meta.url),'utf8');
let trips=0;
for(const identity of Object.keys(IDENTITY_ROUTES))for(const ends of [0,3]){
  const run=sit({identity,ends}),{director,gameState}=run;
  // The sixth floor may end inside the lift that takes the player away.
  let carried=null;
  director.leaveSixthFloor=()=>{carried='phantom_6f';};
  let from=null,last='';
  await play(run,({router})=>{
    const to=director.awaitingZone,here=router.activeZoneId;
    if(!to){from=here;return false;}
    const trip=[director.step,here,to].join(' ');
    if(trip===last)return false;
    last=trip;trips++;
    const at=`${identity}, ${ends} endings: ${trip}`;
    // The one-way door opens when the chapter down there is over, and leads to the next one.
    if(here==='b2_archive'){
      assert.notEqual(director.step,'B2',at);
      assert.equal(director.currentScene.zoneId,to,at);
    }
    // Or the player calls the lift: it only answers once the stethoscope has been read.
    else if(here==='phantom_6f')assert(carried===here||['FLOOR6_STETHOSCOPE_FOUND','FLOOR6_STETHOSCOPE_INSPECTED'].every(flag=>gameState.getFlag(flag)===true),at+': the lift does not answer');
    else if(here==='b1_dispatch_hub'){
      assert.equal(gameState.getFlag('CHEN_DISPATCH_LOG_VERIFIED'),true,at+': the service lift is not running');
      assert.equal(to,'first_campus_3f',at);
    }
    else if(to==='phantom_6f')assert.equal(gameState.getFlag('FLOOR6_AVAILABLE'),true,at+': the lift will not stop there');
    else if(to==='b2_archive'){
      assert(walk(here,'first_campus_1f'),at);
      assert.equal(gameState.getFlag('M7_B2_OPEN'),true,at+': the door behind the guard is still a wall');
    }
    else assert(walk(here,to),at+': no lift, no bridge');
    carried=null;
    return false;
  });
  assert(from,'the route was walked');
}
assert(trips>=60,'every change of floor was looked at, got '+trips);

// The lift in the dispatch room is not one of the public ones: it needs its own ride.
const {B1DispatchHub}=await import('../src/world/zones/B1DispatchHub.js');
const {gameState}=await import('../src/core/GameState.js');
assert.match(router,/'chen_dispatch_service_lift'\)[\s\S]{0,400}loadZone\('first_campus_3f','first_3f_lift'\)/);
assert.equal(typeof B1DispatchHub,'function');
assert.equal(gameState.getFlag('CHEN_DISPATCH_LOG_VERIFIED')===true,false);
console.log(`PASS ${trips} changes of floor on four routes, each one possible on foot`);
