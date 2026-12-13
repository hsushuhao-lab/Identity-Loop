import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {askAtEmergency,applyEmergencyReply} from '../src/story/EmergencyConversations.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';

for(const [identity,step,next,index,cues] of [
  ['CHEN','CHEN_2F_HANDOFF_RECEIPT','CHEN_4F_DESTINATION_CHECK',0,['paper','wheel']],
  ['ZHANG','ZHANG_2F_PRESENCE_CHECK','ZHANG_4F_WITNESS_RETURN',0,['knock','paper']],
  ['ZHOU','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN',0,['shutter','line']],
  ['LI','LI_ER_0033','LI_316_ARCHIVE',1,['knock','line']]
]){
  const replies=new Set(),events=new Set();
  for(const [i,side] of ['onPrimary','onSecondary'].entries()){
    const storage={getItem(){return this.value},setItem(_,value){this.value=value}};
    const manager=IdentityManager.createForTest(identity,storage);
    const run=manager.runSave;
    run.currentRouteStep=manager.route.indexOf(step);
    run.completedStoryModules=manager.route.slice(0,run.currentRouteStep);
    run.currentMilestone=step;
    let continued=0;
    const ui={openStoryChoice(choice){choice[side]()},showDialogue(lines,done){replies.add(lines.at(-1).text);done()}};
    assert(askAtEmergency(step,manager,ui,()=>continued++));
    const saved=new IdentityManager(storage);
    assert.equal(saved.currentRouteStep,step);
    assert(askAtEmergency(step,saved,{showDialogue:ui.showDialogue},()=>continued++));
    assert.equal(continued,2);
    assert(saved.completeRouteStep(step));
    const restored=new IdentityManager(storage);
    assert.equal(restored.currentRouteStep,next);
    const scene=getIdentityRouteScene(next,identity);
    applyEmergencyReply(next,scene,restored.runSave.evidence);
    assert.equal(scene[index].erCue,cues[i]);
    events.add(scene[index].lines[0].text);
    const old=getIdentityRouteScene(next,identity);
    applyEmergencyReply(next,old,{});
    assert.equal(old[index].erCue,undefined);
    assert.equal(manager.runSave.runEnded,false);
  }
  assert.equal(replies.size,2);assert.equal(events.size,2);
  console.log('PASS',identity,'both replies persist, both later events distinct, previous saves unchanged');
}
