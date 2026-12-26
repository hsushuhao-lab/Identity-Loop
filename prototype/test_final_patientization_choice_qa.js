import {runtimeSource} from './scripts/runtime-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PersistentMemory} from './src/core/PersistentMemory.js';
import {PATIENT_KINDS,patientPages} from './src/story/EndingScript.js';

// A name that does not hold ends in a hospital bed. The player reads it through as the
// patient; nobody recounts the fire to them, nobody asks whether they want to stay, and
// the next shift follows.
const main=runtimeSource,ui=readFileSync('./src/ui/UIManager.js','utf8'),director=readFileSync('./src/story/FinalPatientizationDirector.js','utf8'),html=readFileSync('./index.html','utf8');
const told=kind=>patientPages(kind,{}).map(page=>page.text||'').join('\n');
for(const token of ['一條手圈','不詳男','我用指節敲牆','02:17。','16:50。','右手握著一把長柄的刀','名單只能留一個'])assert(told('signed').includes(token),'final night missing: '+token);
for(const kind of PATIENT_KINDS)for(const gone of ['值班名冊被改動','八個人都沒有離開','你為什麼又成了病人','從此住院','PATIENT 409-A','TEMPORARY PATIENT RECORD'])
  assert(!told(kind).includes(gone)&&!director.includes(gone),'the recap is gone: '+gone);
assert(!/setTimeout|setInterval/.test(director),'no page turns by itself');
assert(!html.includes('loop-cutscene')&&!html.includes('final-patientization-history'));

assert(main.includes('triggerFinalPatientizationFailure'),'final failure branch missing');
assert(ui.includes("import('../story/FinalPatientizationDirector.js')"),'the film loads when it is needed');
assert(ui.includes('skippable:read'),'skippable only once it has been read through');
assert(main.includes("persistentMemory.recordOverride('FINAL')"),'final Patientization must still record the override');
assert(main.includes("playLegendOverride({kind:'signed',signed}"),'the name on the slip comes along');
assert(main.includes("({M7_HISTORICAL_PROCEDURE_PATIENTIZATION:'panel',STALKER_FRENZY:'badge'})[result.reason]||'record'"),'the three failures inside a shift open differently');
assert.equal(new Set(['record','panel','badge'].map(kind=>told(kind).split('\n')[0])).size,3);
assert(main.includes("setFlag('FINAL_ESCAPE_RETRY',true)"),'escape retry state missing');
assert(main.includes("409-A 臨時病歷已暫時改回「身分待核」"),'escape route must reopen the 316 verification window');
assert(!main.includes("loopManager.triggerLegendOverride('FINAL'"),'final failure must no longer immediately soft-reset to 17:00');

const backing=new Map();
const storage={getItem:k=>backing.get(k)||null,setItem:(k,v)=>backing.set(k,v),removeItem:k=>backing.delete(k)};
const memory=new PersistentMemory(storage);
assert.equal(memory.data.finalDisposition,null);
memory.completeHospitalizedEnding();
assert.equal(memory.data.finalDisposition,'hospitalized');
assert.equal(memory.data.gameComplete,false);
memory.beginFinalEscapeAttempt();
assert.equal(memory.data.finalDisposition,'escape_attempt');
memory.completeGame();
assert.equal(memory.data.finalDisposition,'escaped');
assert.equal(memory.data.gameComplete,true);

console.log('FINAL PATIENTIZATION QA PASS');
