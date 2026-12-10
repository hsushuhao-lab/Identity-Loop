import assert from 'node:assert/strict';
import {FlaskPhone} from '../src/story/FlaskPhone.js';
import {flaskCall as buildCall,flaskDocument as buildDocument} from '../src/story/FlaskRecords.js';
import {flaskProgress} from '../src/story/FlaskProgress.js';
import {withFlaskStory} from '../src/story/LoadFlaskStory.js';
import {PersistentMemory} from '../src/core/PersistentMemory.js';

const store=new Map();
const storage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)};
const memory=new PersistentMemory(storage);
const flaskCall=memory=>buildCall(memory,flaskProgress(memory));
const flaskDocument=(id,identity,memory)=>buildDocument(id,identity,memory,flaskProgress(memory));
globalThis.document=new EventTarget();
await withFlaskStory(()=>{},()=>true,()=>{});
const read=id=>flaskDocument(id,'LI',memory).onComplete();
const data={id:'316_PHONE',type:'office_phone_316'};
const lamp={material:{emissiveIntensity:0}};
const world={activeZoneId:'first_campus_3f',activeZoneInstance:{levelInstance:{phoneMesh:{userData:data},flaskLineLamp:lamp}}};
const controller={enabled:true,position:{x:5.14,z:4.98},cancelAutoMove(){}};
const rings=[],captions=[];
const ui={subtitleEl:{classList:{contains:()=>false}},showSubtitle:(name,text)=>captions.push(text),openStoryChoice(config){
  this.lastQuestion=config.body;
  this.storyChoiceHandlers={primary:config.onPrimary,secondary:config.onSecondary};
},closeStoryChoice(){controller.enabled=true;this.storyChoiceHandlers=null;}};
let reserved=false;
const phone=new FlaskPhone({world,memory,controller,ui,sound:{playPhoneRingPattern:kind=>rings.push(kind),playClick(){}},
  canExplore:()=>controller.enabled,reserved:()=>reserved});
assert.equal(flaskCall(memory),null);
assert.equal(phone.pick(data),false);
read('FLASK_316');
assert.equal(flaskCall(memory).stage,'WIRE');
controller.position.x=-8;phone.update(500);assert.equal(rings.length,0);
controller.position.x=5.14;phone.update(800);assert.deepEqual(rings,[{singlePair:true}]);
assert.match(captions[0],/黃燈/);assert(lamp.material.emissiveIntensity>0);
assert(phone.pick(data));reserved=true;phone.update(1100);
assert(!ui.storyChoiceHandlers&&controller.enabled,'a mainline call preempts the optional answer');
assert.equal(phone.pick(data),false);
assert.equal(lamp.material.emissiveIntensity,0);
assert(flaskCall(memory).pending);
reserved=false;
read('FLASK_302');
assert.match(flaskCall(memory).answer(1).response,/沒進去過/);
assert(!flaskCall(memory).pending);
read('FLASK_STATION');read('FLASK_DUTY');read('FLASK_401');
const oldSnapshot=new Map();
for(const [key,value] of store){
  const saved=JSON.parse(value);
  saved.journalNotes=saved.journalNotes.filter(note=>!note.id.startsWith('FLASK_CALL_'));
  oldSnapshot.set(key,JSON.stringify(saved));
}
for(const [side,ending,letter] of [[0,'tea','媽，茶我喝了'],[1,'message','沒畫歪']]){
  const persisted=()=>new PersistentMemory({getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)});
  for(const [k,v] of oldSnapshot)store.set(k,v);
  const restored=persisted();
  assert.equal(flaskCall(restored).stage,'FAMILY');
  assert(!flaskDocument('FLASK_302','LI',restored).stampComparison.confirmed);
  flaskDocument('FLASK_302','LI',restored).stampComparison.onConfirm();
  assert.equal(flaskCall(restored).stage,'FINAL');
  phone.memory=restored;
  assert(phone.pick(data));assert.match(ui.lastQuestion,/這裡是 316 嗎/);
  assert.doesNotMatch(ui.lastQuestion,/上次|再打|又來/);
  ui.closeStoryChoice();
  const result=flaskCall(restored).answer(side);
  assert.match(result.destination,/401/);
  const after=persisted();
  assert.equal(flaskCall(after).ending,ending);
  const card=flaskDocument('FLASK_401','LI',after);
  assert(card.pages.at(-1).includes(letter));
  assert(!after.data.journalNotes.some(n=>n.id==='FLASK_401_REVISIT'));
  card.onComplete();card.onComplete();
  assert.equal(persisted().data.journalNotes.filter(n=>n.id==='FLASK_401_REVISIT').length,1);
  assert.match(flaskCall(after).hint,/回信/);
}
console.log('PASS: local twin ring and lamp, mainline preemption, partial and corrected answers, legacy save, two distinct 401 endings and persisted revisit.');
