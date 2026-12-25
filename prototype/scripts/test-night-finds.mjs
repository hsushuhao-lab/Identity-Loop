// The gallery-and-lost-property comparisons are over. What an earlier save settled still
// counts at the review desk; nothing on the floors starts a new one.
import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {reviewDossier,fileReview,archiveEnding,submittedFinds} from '../src/story/WardTape.js';
import {lostProperty} from '../src/art/LostProperty.js';
import {nightEntries} from '../src/story/NightPromises.js';

assert.deepEqual(Object.keys(lostProperty),['first_campus_1f','b1_dispatch_hub']);
const floors=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f','phantom_6f','b1_dispatch_hub','b2_archive'];
let paths=0;
for(const zone of [...floors,'clinic'])for(const share of [false,true]){
 const db={getItem(){return this.json},setItem(k,v){this.json=v}};
 let m=IdentityManager.createForTest('LI',db);
 for(const id of zone==='clinic'?['CLINIC_RX','CLINIC_CHART']:['found:'+zone,'stairs:'+zone]){
   m.recordEvidence({id,category:'route',visibleText:'舊存檔'});
 }
 assert(!reviewDossier(m.runSave).corroborated);
 // An older version of the shift wrote this down.
 m.recordEvidence({id:'linked:'+zone,category:share?'witness':'private',visibleText:'兩份紀錄放在一起　原件證明他還在院內。'});
 m=new IdentityManager(db);
 const run=m.runSave,e=run.evidence;
 assert.equal(submittedFinds(e).length,Number(share));
 assert.equal(reviewDossier(run).corroborated,share);
 assert.equal(reviewDossier(run).body.includes('原件證明他還在院內'),share);
 assert(nightEntries(e).some(item=>item.id==='linked:'+zone));
 fileReview(m,true);
 assert.equal(archiveEnding(run).includes('名冊已送交複查'),share);
 paths++;
}
console.log('PASS',paths,'older investigations survive a reload and nothing new is offered');
