// The child's thread is closed: her drawings, her nine keepsakes and the files of the old
// ward are on no floor, nobody brings them up, and a shift saved in the middle of it loads.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {Scene,PerspectiveCamera} from 'three';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {PersistentMemory} from '../src/core/PersistentMemory.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {addShiftCast} from '../src/art/ShiftCast.js';
import {nightEntries} from '../src/story/NightPromises.js';
import {reviewDossier,archiveEnding} from '../src/story/WardTape.js';
import {DUTY} from '../src/story/DutyRules.js';
import {violations} from '../src/story/ShiftWarning.js';
import {conversation} from '../src/story/WardWitnesses.js';
import {people} from '../src/story/NightInterviews.js';

for(const file of ['art/ChalkPages','art/XiaomanKeepsakes','art/WindowSeat','art/FlaskKeepsakes','story/XiaomanKeepsakes','story/NameTrail','story/NightFinds','story/FlaskPhone','story/FlaskRecords','story/LoadFlaskStory','story/FlaskProgress','ui/FlaskStampInspection'])
 assert(!existsSync(new URL('../src/'+file+'.js',import.meta.url)),file);
const loop=readFileSync(new URL('../src/FrameLoop.js',import.meta.url),'utf8');
assert.doesNotMatch(loop,/setKeepsakes|installChalkPage/);

let json;const store={getItem:()=>json,setItem:(_,value)=>{json=value;}};
for(const role of ['LI','ZHANG','ZHOU','CHEN']){
 let m=IdentityManager.createForTest(role,store);
 m.runSave.xiaomanMistakes=3;
 m.runSave.wardTape={stage:'done',audio:true,trace:true,mother:'voice',partner:'lin',print:true};
 for(const id of ['rule:keepsake:clerk','rule:voice:clerk','rule:homecoming','rule:chalk:office','rule:chalk:ward','rule:chalk:lobby','rule:gallery:first_campus_1f',
   '4b:ring','4b:mother','4b:order','4b:board','4b:news','4b:lift','4b:cooler','ally:lin','stairs:first_campus_4f','found:first_campus_4f'])
   m.recordEvidence({id,category:'witness',milestone:m.currentRouteStep,visibleText:'舊存檔 '+id});
 const step=m.currentRouteStep,seed=m.runSave.runSeed;
 m=new IdentityManager(store);
 const run=m.runSave;
 assert.equal(run.runSeed,seed);assert.equal(m.currentRouteStep,step);
 assert(nightEntries(run.evidence).some(entry=>entry.id==='rule:voice:clerk'),'what was written down stays in the notebook');
 assert(violations(run)>=0);
 // Whoever promised to come to B2 still does, and the case can still be filed.
 const report=reviewDossier(run);
 assert(report.corroborated&&/林婉真已送達/.test(report.body));
 assert.doesNotMatch(report.body,/小滿|2018/);
 assert.equal(archiveEnding(run),'');
 for(const zone of Object.keys(people)){
   const talk=conversation(zone,run);
   assert(!talk.options.some(([,key])=>['ask','ally','silence','call'].includes(key)),zone);
   assert.doesNotMatch(talk.opening+talk.options.flat().join(''),/小滿|404/);
 }
 m.startNewRun({restart:true});
 assert(!m.runSave.xiaomanMistakes&&!m.runSave.evidence['rule:homecoming']);
}
assert(DUTY.length===5&&DUTY.every(({text})=>text.length>=10));

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={addEventListener(){},querySelector:()=>null,createElement:()=>({getContext:()=>ctx})};
for(const floor of ['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f']){
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone(floor);
 addShiftCast(zone,floor);
 for(const {userData:data} of zone.interactables)
   assert(!['keepsake','chalk_page','ward4b_file','flask_record','rain_boots'].includes(data?.type),floor+' '+data?.id);
}
// The errand of the seventh drawer went with it. Its notes stay in an old notebook, and the
// amber lamp on the 316 phone is lit by the story's own call and by nothing else.
{
 const kept=new Map(),storage={getItem:key=>kept.get(key)??null,setItem:(key,value)=>{kept.set(key,value);}};
 const first=new PersistentMemory(storage);
 for(const id of ['FLASK_316','FLASK_302','FLASK_CALL_TEA'])first.addJournalNote(id,'舊存檔');
 first.save();
 assert.deepEqual(new PersistentMemory(storage).data.journalNotes.map(note=>note.id),['FLASK_316','FLASK_302','FLASK_CALL_TEA']);
 assert.match(loop,/deskLamp\.material\.emissiveIntensity=ringing&&identityRouteDirector\?\.bindingFor\(\)\?\.id==='316_PHONE'\?pulse:0/);
}
console.log('PASS the retired thread is on no floor, in no conversation, and older saves load with their notes');
