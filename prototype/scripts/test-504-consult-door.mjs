// Exercise the actual duty-door branch and knob in isolation. No game session.
import {explorePass} from '../src/story/ExplorationFinds.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Group,MeshBasicMaterial} from 'three';
import {KeyedKnobDoor} from '../src/world/shared/KeyedKnobDoor.js';

const code=readFileSync(new URL('../src/InteractionRouter.js',import.meta.url),'utf8');
const start=code.indexOf('const borrowedWardSpareKey=');
const end=code.indexOf("} else if (['admin_roster_3f'",start);
assert.ok(start>=0&&end>start);
const press=new vm.Script('(()=>{'+code.slice(start,end)+'})()');

for(const currentIdentity of ['ZHOU','CHEN']){
  const mat=new MeshBasicMaterial();
  const zone={zoneGroup:new Group(),colliders:[],interactables:[],gf:{materials:{doorWood:mat,wall:mat,stainless:mat}}};
  const door=new KeyedKnobDoor(zone,{id:'room_504',x:0,z:0});
  const nextDoor=new KeyedKnobDoor(zone,{id:'room_505',x:3,z:0});
  let borrowed=false,message='';
  const fixture={
    identityLoopMode:true,identityManager:{currentIdentity},
    worldRouter:{activeZoneId:'second_campus_5f',activeZoneInstance:zone},
    gameState:{isTaskComplete:()=>false,getFlag:id=>id==='SECOND_5F_CONSULT_KEY_BORROWED'&&borrowed},
    soundManager:{playClick(){}},uiManager:{showPrompt(){},showSubtitle(_,text){message=text;}},
    controller:{},interactable:door.interactionData,explorePass
  };
  const use=(target=door)=>{
    message='';fixture.interactable=target.interactionData;
    press.runInNewContext(fixture);
  };
  use();
  assert.ok(door.closed);
  assert.match(message,/先回護理站借/);
  borrowed=true;
  use(nextDoor);
  assert.ok(nextDoor.closed);
  use();
  assert.ok(!door.closed);
  if(currentIdentity==='CHEN')use(); // Also cover closing the door before bedside handoff.
  borrowed=false;
  use();
  assert.equal(message,'',currentIdentity+' returned the key after unlocking 504');
  assert.equal(door.closed,currentIdentity==='ZHOU');
  if(!door.closed)use();
  assert.doesNotMatch(door.interactionData.label,/鑰匙/);
  use();
  assert.ok(!door.closed,'504 must reopen after the key is handed back at the bedside');
  use(nextDoor);
  assert.ok(nextDoor.closed);
}
console.log('PASS: 504 requires initial consult key, can close and reopen after bedside handoff, 505 stays locked.');
