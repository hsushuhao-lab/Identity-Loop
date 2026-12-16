import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {people} from '../src/story/NightInterviews.js';
import {conversation,settleWitness,arrivalMode,files} from '../src/story/WardWitnesses.js';
import {startTape,tapeScene,wardOutcome,rules} from '../src/story/WardTape.js';

assert.equal(rules.length,7);
const roles=['ZHANG','LI','ZHOU','CHEN'];
const traces=new Set(),endings=new Set(),speakers=new Set();
let paths=0;
for(const role of roles){
 const m=IdentityManager.createForTest(role);
 assert.equal(m.route.filter(x=>x==='M2').length,1);
 assert(m.route.indexOf('M2')<m.route.indexOf('B2'));
 const last=getIdentityRouteScene('M2',role).length-1;
 const binding=IdentityRouteDirector.prototype.bindingFor.call({manager:m,step:'M2',beatIndex:last,beats:getIdentityRouteScene('M2',role)});
 assert.equal(binding.id,'IDENTITY_4F_CLINICAL_CART');
 assert.equal(IdentityRouteDirector.prototype.bindingFor.call({manager:m,step:'M2',beatIndex:last-1,beats:getIdentityRouteScene('M2',role)}).completeFlag,'BED33_RESOLVED');
 for(const runSeed of [0,128]){
   const e=runSeed?{'4b:lift':{},'4b:cooler':{},'4b:news':{}}:{};
   const walk=(t,depth)=>{
     assert(depth<19);
     if(t.stage==='done'){
       assert(t.mother);assert.equal(typeof t.send,'boolean');
       const o=wardOutcome({wardTape:t,evidence:e});
       assert(o.guard&&o.reply&&o.ending);
       endings.add(o.ending);paths++;return;
     }
     const scene=tapeScene(t,role,e);
     assert(scene.title&&scene.body&&scene.choices.length);
     if(t.stage==='order')traces.add(scene.choices[2].label);
     if(t.stage==='ring')assert.equal(scene.choices.some(c=>c.change.audio),!!e['4b:lift']);
     for(const c of scene.choices)walk({...t,...c.change,stage:c.next},depth+1);
   };
   walk(startTape({runSeed}),0);
 }
 const storage={setItem(k,v){this.json=v;},getItem(){return this.json;}};
 const saved=IdentityManager.createForTest(role,storage);
 saved.runSave.wardTape={stage:'under',blue:true,mother:'search'};
 saved.save();
 const loaded=new IdentityManager(storage);
 assert.deepEqual(loaded.runSave.wardTape,saved.runSave.wardTape);
 assert.equal(tapeScene(loaded.runSave.wardTape,role,{}).time,'02:16');
}
assert.equal(traces.size,4);
assert(endings.size>=9);
for(const [index,zone] of Object.keys(people).entries()){
 const m=IdentityManager.createForTest('ZHANG');
 const p=conversation(zone,m.runSave);
 assert.equal(arrivalMode(7<<(index*3),index,true),'startle');
 assert.equal(arrivalMode(7<<(index*3),index,false),'late');
 assert.equal(arrivalMode(0,index,true),'fixed');
 settleWitness(p,'silence',m);
 assert(!conversation(zone,m.runSave).options.some(([,key])=>key==='ally'));
 for(const file in files)m.recordEvidence({id:'4b:'+file});
 assert(conversation(zone,m.runSave).options.some(([,key])=>key==='ally'));
 settleWitness(p,'ally',m);
 m.runSave.wardTape={stage:'done',send:true,signed:true};
 assert(conversation(zone,m.runSave).options.some(([,key])=>key==='call'));
 const before=wardOutcome(m.runSave);
 m.runSave.wardTape.partner=p.id;
 assert(!conversation(zone,m.runSave).options.some(([,key])=>key==='call'));
 const after=wardOutcome(m.runSave);
 assert.notEqual(after.ending,before.ending);
 assert.match(after.ending,/重新立案/);
 assert.match(after.ending,new RegExp(p.name));
 const scene={manager:m,step:'B2',worldRouter:{},beats:getIdentityRouteScene('B2','ZHANG'),placeBeat(){},renderObjective(){}};
 await IdentityRouteDirector.prototype.onArriveTargetZone.call(scene);
 assert(scene.beats[0].lines.some(l=>l.text===after.backup.text));
 speakers.add(after.backup.speaker);
}
assert.equal(speakers.size,7);
console.log('PASS 4 roles, '+paths+' 4B branch combinations, '+endings.size+' epilogues before testimony, 7 B2 witnesses, resume and opt-out');
