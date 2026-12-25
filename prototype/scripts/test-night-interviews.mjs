import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {inspectCopy} from '../src/story/CabinetCopies.js';
import {IdentityLoopPanel} from '../src/ui/IdentityLoopPanel.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {wardrobe,archiveSlide,toggleCabinet,animateCabinets} from '../src/art/NightCabinets.js';
import {sealDesign,paperCharm} from '../src/art/LiftLanding.js';
import {addStaff} from '../src/art/NightWitnesses.js';
import {people,interview,interviewLead,interviewEnding,testimony} from '../src/story/NightInterviews.js';
import {basementVoices,guardRemarks} from '../src/story/SideReplies.js';

for(const id of ['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f','b1_dispatch_hub']){
  assert.notEqual(sealDesign(id),paperCharm);
}
assert.equal(sealDesign('first_campus_3f',true),paperCharm);
for(const id of ['phantom_6f','b2_archive'])assert.equal(sealDesign(id),paperCharm);
const openingGuide=IdentityRouteDirector.prototype.taskGuide.call({
  step:'ZHANG_OPEN_4F',worldRouter:{activeZoneId:'first_campus_4f'}
},{id:'IDENTITY_4F_NURSE_STATION'},{});
assert.match(openingGuide,/低頭/);
assert.doesNotMatch(openingGuide,/身後|直線約/);
const cabinets={interactables:[]},root=new Group();
for(const id of ['west','east','er'])wardrobe(cabinets,root,id,id,[0,0,0],[1,1,1],0);
for(const id of ['W1','W2','E1','E2'])archiveSlide(cabinets,root,id);
assert.equal(cabinets.interactables.length,7);
for(const c of cabinets.nightCabinets){
  assert.ok(toggleCabinet(cabinets,c.object.userData));
  animateCabinets(cabinets,1);
  assert.ok(Math.abs(c.door.position.x+c.travel)<.001);
  assert.match(c.object.userData.label,/關上/);
  assert.equal(toggleCabinet(cabinets,c.object.userData),false);
  animateCabinets(cabinets,1);
  assert.ok(Math.abs(c.door.position.x)<.001);
}
for(const [id,name,job,color] of Object.values(people)){
  assert.ok(existsSync('public/assets/characters/witnesses/'+id+'.webp'));
  const zone={zoneGroup:new Group(),interactables:[],colliders:[]};
  const tick=addStaff(zone,[id,name,job,0,0,0,color],true);
  const face=zone.zoneGroup.getObjectByName('WitnessFace_'+id);
  const g=face.geometry;
  assert.ok(g.attributes.position.count>2000);
  assert.ok(g.attributes.uv.array.every(n=>n>=0&&n<=1));
  assert.ok(g.attributes.normal.getZ(24+49*24)<-.8);
  const peak=[0,0,0];
  for(let i=0;i<320;i++){
    tick(.02,new Vector3(1,1,-1),i>20,i>90);
    face.morphTargetInfluences.forEach((v,k)=>peak[k]=Math.max(peak[k],v));
  }
  assert.ok(peak.every(value=>value>.45));
  assert.equal(zone.interactables[0].userData.type,'witness');
  zone.zoneGroup.updateMatrixWorld();
  zone.zoneGroup.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
}
// The witness is heard at the review desk in B2, never inside the main story's own lines,
// and again on the final panel.
async function renderedAccount(manager){
  const role=manager.currentIdentity;
  const scene={manager,step:'B2',worldRouter:{},beats:getIdentityRouteScene('B2',role),placeBeat(){},renderObjective(){}};
  const script=JSON.stringify(scene.beats[0].lines);
  await IdentityRouteDirector.prototype.onArriveTargetZone.call(scene);
  assert.equal(JSON.stringify(scene.beats[0].lines),script);
  assert.deepEqual(basementVoices(manager.runSave)[0],testimony(role,manager.runSave.evidence));
  const nodes=[],root={classList:{add(){}},querySelector:()=>({replaceChildren(){},append:n=>nodes.push(n)})};
  const original=globalThis.document;
  globalThis.document={createElement:()=>({addEventListener(){}})};
  try{
    IdentityLoopPanel.prototype.showEnding.call({manager,root},{identity:role,type:'GOOD_END'});
  }finally{globalThis.document=original;}
  assert.equal(nodes.find(n=>n.className==='night-letter')?.textContent,'證人後續　'+interviewEnding(role,manager.runSave.evidence));
}
const stories=new Set();
for(const currentIdentity of ['LI','ZHANG','ZHOU','CHEN']){
  const endings=new Set();
  for(const first of Object.keys(people)){
    for(const option of ['onPrimary','onSecondary']){
      const manager={currentIdentity,currentRouteStep:'M2',runSave:{currentIdentity,evidence:{}},enterB2(){},recordEvidence(item){this.runSave.evidence[item.id]=item;}};
      const ui={showDialogue(lines,done){assert.ok(lines.length);done();},onTerminalClose(){},openStoryChoice(data){this.choice=data;}};
      const visit=zone=>interview(zone,manager,ui,{playPaperSign(){}},()=>{});
      assert.equal(interviewEnding(currentIdentity,{}),'');
      visit(first);
      manager.runSave=JSON.parse(JSON.stringify(manager.runSave));
      const e=manager.runSave.evidence;
      stories.add(e['interview:'+first].visibleText.split('｜')[1]);
      const lead=interviewLead(first,currentIdentity,e);
      const next=Object.keys(people).find(z=>lead.includes(people[z][2]));
      assert.ok(next&&next!==first);
      visit(next);
      assert.ok(ui.choice);
      assert.match(interviewEnding(currentIdentity,e),/還沒找到/);
      ui.choice[option]();
      const after=interviewLead(first,currentIdentity,e);
      if(option==='onSecondary'&&['first_campus_2f','first_campus_4f','second_campus_5f'].includes(first))assert.match(after,/副本/);
      else assert.equal(after,'');
      assert.match(testimony(currentIdentity,e).text,option==='onPrimary'?/傳喚/:/名字/);
      const ending=interviewEnding(currentIdentity,e);
      endings.add(ending.split('。').slice(1).join('。'));
      ui.choice=null;visit(next);assert.equal(ui.choice,null);
      assert.equal(interviewEnding(currentIdentity,e),ending);
      const guard=()=>{const [line]=guardRemarks(manager.runSave);assert.equal(line.speaker,'王世榮');return line.text;};
      const original=guard(),phone=testimony(currentIdentity,e).text;
      await renderedAccount(manager);
      for(const cabinet of cabinets.interactables)assert.doesNotMatch(inspectCopy(cabinet.userData,manager),/undefined/);
      const saved=JSON.parse(JSON.stringify(e));
      assert.equal(new Set(cabinets.interactables.map(c=>inspectCopy(c.userData,manager))).size,7);
      await renderedAccount({...manager,runSave:{currentIdentity,evidence:saved}});
      assert.notEqual(testimony(currentIdentity,saved).text,phone);
      assert.equal(interviewLead(first,currentIdentity,saved),'');
      if(option==='onSecondary'){
        assert.match(original,/退回/);
        assert.match(guard(),/複寫聯/);
        assert.notEqual(interviewEnding(currentIdentity,saved),ending);
        assert.match(interviewEnding(currentIdentity,saved),/匿名件沒有拆封/);
      }else assert.equal(interviewEnding(currentIdentity,saved),ending);
    }
  }
  // Whoever was there tells it differently: two witnesses, signed or anonymous.
  assert.equal(endings.size,4);
}
assert.equal(stories.size,4);
console.log('PASS 7 witness rigs, 7 sliding cabinets, seal zones, 56 interview paths with and without copies, 12 witness outcomes');
