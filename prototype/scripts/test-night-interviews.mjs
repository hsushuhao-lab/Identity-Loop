import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {addStaff} from '../src/art/NightWitnesses.js';
import {people,interview,interviewLead,interviewEnding,testimony} from '../src/story/NightInterviews.js';

for(const [id,name,job,color] of Object.values(people)){
  assert.ok(existsSync('public/assets/characters/witnesses/'+id+'.webp'));
  const zone={zoneGroup:new Group(),interactables:[],colliders:[]};
  const tick=addStaff(zone,[id,name,job,0,0,0,color],true);
  for(let i=0;i<120;i++)tick(.02,new Vector3(1,1,-1),i>20,false);
  assert.equal(zone.interactables[0].userData.type,'witness');
  zone.zoneGroup.updateMatrixWorld();
  zone.zoneGroup.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
}
const stories=new Set();
for(const currentIdentity of ['LI','ZHANG','ZHOU','CHEN']){
  const endings=new Set();
  for(const first of Object.keys(people)){
    for(const option of ['onPrimary','onSecondary']){
      const manager={currentIdentity,currentRouteStep:'M2',runSave:{evidence:{}},recordEvidence(item){this.runSave.evidence[item.id]=item;}};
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
      assert.equal(interviewLead(first,currentIdentity,e),'');
      assert.match(testimony(currentIdentity,e).text,option==='onPrimary'?/傳喚/:/名字/);
      const ending=interviewEnding(currentIdentity,e);
      endings.add(ending.split('。').slice(1).join('。'));
      ui.choice=null;visit(next);assert.equal(ui.choice,null);
      assert.equal(interviewEnding(currentIdentity,e),ending);
    }
  }
  assert.equal(endings.size,2);
}
assert.equal(stories.size,4);
console.log('PASS 7 witness rigs, 56 identity / first contact / disclosure paths, 8 outcomes');
