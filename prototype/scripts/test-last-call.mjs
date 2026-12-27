import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WorldRouter } from '../src/world/WorldRouter.js';
import { FPSController } from '../src/player/FPSController.js';
import { firstWorldSurface } from '../src/player/TapDestination.js';
import { CORE_ORIGINS } from '../src/world/shared/VerticalCore.js';
import { IdentityRouteDirector } from '../src/story/IdentityRouteDirector.js';
import { getIdentityRouteScene } from '../src/story/IdentityRouteScenes.js';
import { IdentityManager } from '../src/core/IdentityManager.js';
import { callLead, callState, callWitness, guardRecording, inspectCall } from '../src/story/LastCall.js';
import { basementVoices, guardRemarks } from '../src/story/SideReplies.js';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context})};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(scene,camera,c);
function sight(zone,id,from,aim){
  const target=zone.interactables.find(o=>o.userData?.id===id);
  assert(target,id);
  const origin=new THREE.Vector3(...from);
  const at=aim?new THREE.Vector3(...aim):new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());
  const hit=firstWorldSurface(c,new THREE.Raycaster(origin,at.sub(origin).normalize(),0,c.raycaster.far));
  assert.equal(hit?.object?.userData.id,id,id+' obstructed by '+hit?.hit?.object?.name);
}
for(const id of [...Object.keys(CORE_ORIGINS).filter(id=>id!=='second_campus_std'),'b1_dispatch_hub','phantom_6f']){
  const zone=router.loadZone(id);
  scene.updateMatrixWorld(true);
  const bins=zone.zoneGroup.getObjectByName('LandingWaste');
  assert(bins,id+' needs waste disposal');
  const bounds=new THREE.Box3().setFromObject(bins);
  assert(Math.abs(bounds.min.y)<.002);
  assert(zone.colliders.some(box=>box.containsPoint(bounds.getCenter(new THREE.Vector3()))));
  if(zone.verticalCore){
    const [x,z]=zone.verticalCore.origin;
    assert(zone.zoneGroup.getObjectByName('LandingHeader'));
    const path=new THREE.Box3(new THREE.Vector3(x-.94,0,z-3.7),new THREE.Vector3(x+.94,2.1,z+3));
    for(const item of ['LandingWaste','LandingService']){
      const mesh=zone.zoneGroup.getObjectByName(item);
      if(mesh)assert(!path.intersectsBox(new THREE.Box3().setFromObject(mesh)),id+' '+item);
    }
    sight(zone,id+'_elevator',[x+1.65,1.7,z+2.25]);
    if(['first_campus_4f','first_campus_2f','second_campus_5f'].includes(id)){const from=[x-(id==='first_campus_2f'?5:3),1.7,z-1.87];assert(!c.checkCollision(from[0],from[2])&&c.supportedHeight(from[0],from[2])!==null,id+': nobody can stand before the bench');sight(zone,'call:'+id,from);} // on 2F the bench stands two metres further west, by the wall
  }
  if(id==='first_campus_1f'){
    for(const name of ['BillingWindows','WaitingBoard','ClinicPrioritySeats'])assert(zone.zoneGroup.getObjectByName(name),name);
    sight(zone,'call:desk',[3,1.7,4]);
    sight(zone,'call:bag',[9.3,1.7,-1.42]);
    for(const [z,key] of [[-4,'1F_PHARM_GATE'],[4,'1F_OPD_GATE']]){
      const aisle=new THREE.Box3(new THREE.Vector3(12.5,.12,z-.6),new THREE.Vector3(19.2,1.9,z+.6));
      assert(!zone.colliders.some(box=>box.intersectsBox(aisle)),key+' blocked entrance');
      assert(zone.walkables.some(floor=>new THREE.Box3().setFromObject(floor).expandByScalar(.001).containsPoint(new THREE.Vector3(18.5,0,z))),key+' floor');
      for(const id of [key,z<0?'CLINIC_RX':'CLINIC_CHART'])assert(!zone.interactables.some(o=>o.userData?.id===id),id+' tells another story');
    }
    const bag=zone.interactables.find(o=>o.userData?.id==='call:bag');
    zone.showLastCall('answer');assert.equal(bag.visible,false);
    zone.showLastCall('echo');assert.equal(bag.visible,true);
  }
}
console.log('PASS lift approaches, cashier, waiting room and physical picking');

const signatures=new Set();
for(const role of ['LI','ZHANG','ZHOU','CHEN']){
  for(const first of ['onPrimary','onSecondary'])for(const second of ['onPrimary','onSecondary']){
    const storage={getItem(){return this.value},setItem(_,v){this.value=v}};
    const manager=IdentityManager.createForTest(role,storage);
    const e=manager.runSave.evidence,start=manager.currentRouteStep;
    let choice,display,notes,finished=0;
    const ui={openStoryChoice(c){choice=c},showDialogue(lines,cb){assert(lines[0].text);cb()},onTerminalClose(){finished++}};
    const sound={playPaperSign(){},playComputerBeep(){},playIntercomBurst(){},playCallSignal(...t){notes=t}};
    const inspect=id=>inspectCall('call:'+id,manager,ui,sound,()=>{display=callState(e)});
    assert.equal(callWitness(e),undefined);
    assert.equal(callLead('first_campus_3f',e),'');
    if(first==='onPrimary'){
      for(const floor of ['first_campus_4f','second_campus_5f','first_campus_2f']){
        assert.match(callLead(floor,e),/錄音機/);
        inspect(floor);choice[second]();
        assert.equal(callLead(floor,e),'');
      }
      inspect('bag');signatures.add(e['call:bag'].visibleText);
      assert.match(callLead('first_campus_1f',e),/02/);
      assert.match(callWitness(e).text,/書包/);
    }
    inspect('desk');choice[first]();
    assert.equal(callState(e),'','a single key must not commit');
    choice[second]();
    const correct=first==='onPrimary'&&second==='onSecondary';
    assert.deepEqual(notes,[first,second].map(key=>key==='onPrimary'?'long':'short'));
    assert.equal(display,correct?'answer':'echo');
    assert.equal(manager.currentRouteStep,start);
    const loaded=new IdentityManager(storage).runSave.evidence;
    assert.equal(callLead('first_campus_1f',loaded),'');
    assert.equal(callState(loaded),display);
    assert.match(guardRecording(loaded),correct?/作業/:/麥克風/);
    assert.match(callWitness(loaded).text,correct?/書包/:/409/);
    // Both are really heard: at the guard's desk, and at the review desk in B2.
    assert(guardRemarks({evidence:loaded}).some(line=>line.speaker.startsWith('王世榮')&&line.text===guardRecording(loaded)));
    assert(basementVoices(new IdentityManager(storage).runSave).some(line=>line.text===callWitness(loaded).text));
    const before=JSON.stringify(e);
    inspect('desk');
    assert.equal(JSON.stringify(e),before);
    assert.equal(finished,first==='onPrimary'?6:2);
  }
}
assert.equal(signatures.size,4);
const manager=IdentityManager.createForTest('ZHOU');
const worldRouter={activeZoneId:'first_campus_2f'};
let board;
const director=new IdentityRouteDirector({manager,worldRouter,gameState:{},panel:{render(){}},uiManager:{renderTaskBoard(_,items){board=items}}});
director.step=manager.currentRouteStep;
director.beats=getIdentityRouteScene(director.step,'ZHOU');
director.renderObjective();
assert.match(board[0].text,/合照.*（第一院區 8F）/);
assert.match(board.find(item=>item.id==='seventeen').text,/照片/,'what number seventeen left has a line of its own');
assert.match(board.find(item=>item.id==='night-last-call').text,/紅色錄音機/);
assert.doesNotMatch(board.find(item=>item.id==='night-last-call').text,/017|支線/);
assert.match(board.find(item=>item.id==='night-interview').text,/急診醫師/);
worldRouter.activeZoneId='first_campus_8f';
director.renderObjective();
assert.match(board[0].text,/合照/);
assert.doesNotMatch(board[0].text,/第一院區|（/,'a floor is named only from another one');
assert.deepEqual(board.slice(1).map(item=>item.id),['night-interview','seventeen','four-hands'],'no lead points at a paper that is gone');
assert.doesNotMatch(board[1].text,/支線|病友畫廊|失物匣/);
console.log('PASS 4 roles × 4 page patterns, tape sides, optional leads, persistence and B2 responses');
