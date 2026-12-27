import {runtimeSource} from './scripts/runtime-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openAt,cardOf,wordsOf,IDENTITY_ROUTES} from './scripts/story/play.mjs';
console.warn=console.info=()=>{};

const ui=readFileSync('./src/ui/UIManager.js','utf8');
const css=readFileSync('./style.css','utf8');
const panel=readFileSync('./src/ui/IdentityLoopPanel.js','utf8');
const sound=readFileSync('./src/audio/SoundManager.js','utf8');
const director=readFileSync('./src/story/IdentityRouteDirector.js','utf8');
const floor3=readFileSync('./src/world/zones/FirstCampus3F.js','utf8');
const ward=readFileSync('./src/world/shared/WardFloorplan.js','utf8');
const main=runtimeSource;

// Bureaucratic temptation is visibly marked as the standard workflow, but requires a second confirmation.
assert.match(ui,/systemTrap=null/);
assert.match(ui,/STANDARD WORKFLOW/);
assert.match(ui,/storyChoiceArmedSide/);
assert.match(ui,/再次確認/);
assert.match(css,/story-system-choice/);
assert.match(css,/his-standard-action/);
assert.match(css,/his-confirm-armed/);
assert.match(css,/SYSTEM|STANDARD|attr\(data-workflow\)/);

// LI gets three sensorimotor/procedural-memory cues without a name reveal.
assert.match(wordsOf('LI','M1'),/拇指和食指上有紅色，洗不掉/);
assert.match(wordsOf('LI','LI_DUTY_CALL_2000'),/拇指壓在自己的錶殼上/);
assert.match(wordsOf('LI','LI_2117_PATROL'),/我的手一直想從另一頭起筆/);
// He may read lists that name all four doctors. No page names him alone, and none gives his number.
for(const step of IDENTITY_ROUTES.LI.slice(0,-1))for(const line of wordsOf('LI',step).split('\n')){
  assert.doesNotMatch(line,/MED-820316/,step);
  if(line.includes('李承禮'))assert.match(line,/張守恆|周啟文|陳柏勳/,`${step}: ${line}`);
}

// 21:17 environmental drift is tied to state and has both 3F and 4F manifestations.
const patrol=await openAt('LI','LI_2117_PATROL');
assert.notEqual(patrol.gameState.getFlag('LI_2117_ENV_DRIFT'),true,'nothing has drifted before 21:17');
await patrol.screen.begin();await patrol.screen.finish(()=>1);await patrol.screen.begin();await patrol.screen.finish(()=>1);
assert.equal(patrol.director.step,'LI_RETURN_DUTY_0033');assert.equal(patrol.gameState.getFlag('LI_2117_ENV_DRIFT'),true);
assert.match(floor3,/Phase3_2117_WetFootprints/);
assert.match(floor3,/LI_2117_ENV_DRIFT/);
assert.match(ward,/LI_2117_ENV_DRIFT/);
assert.match(ward,/dutyPhoneHandset/);

// The paper has one name wherever the player meets it; the wording of the first draft must not return.
for(const step of IDENTITY_ROUTES.LI)if(step!=='M9')assert.doesNotMatch(wordsOf('LI',step),/轉院單/,step);
for(const text of [director,main,ward])assert.doesNotMatch(text,/轉院單/);
assert.match(cardOf('LI','M2','LI_M2_FOLLOW_ORDER').title,/^0217 轉送單/);
assert.match(cardOf('LI','M4','LI_M4_EXECUTED_COUNTERSIGNED').title,/^0217 送達聯/);

// Signing for the delivery makes the ward lights dip: twice, slower than three a second.
// With the scares switched off, or reduced motion asked for, they only dim once.
const dips=async({scares=true,calm=false})=>{
  const light={isLight:true,intensity:2},seen=[];let value=2;
  Object.defineProperty(light,'intensity',{get:()=>value,set:next=>{value=next;seen.push([performance.now(),next]);}});
  const run=await openAt('LI','M4',{beat:2,floor:{zoneGroup:{traverse:look=>look(light)}}}),{getElementById}=document;
  document.getElementById=id=>id==='rounds-scares'?{checked:scares}:null;globalThis.matchMedia=()=>({matches:calm});
  try{run.director.playCurrentZoneLightFlicker();await new Promise(done=>setTimeout(done,760));}finally{document.getElementById=getElementById;delete globalThis.matchMedia;}
  assert.equal(value,2,'the lights come back');assert.equal(run.gameState.getFlag('LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN'),true);
  return seen.filter(([,next])=>next<2);
};
const flicker=await dips({});
assert.equal(flicker.length,2);assert(flicker[1][0]-flicker[0][0]>1000/3,'slower than three flashes a second');
for(const comfort of [{scares:false},{calm:true}]){const once=await dips(comfort);assert.equal(once.length,1);assert(once[0][1]>=1,'and never dark');}

// M9: the player says where they were and explains one thing; three notes lie beside it, roll and drafts can be looked up.
const signOut=readFileSync('./src/ui/SignOutPanel.js','utf8');
assert.doesNotMatch(signOut,/type:'radio'|stillPossible|data-out/,'nobody is offered, and nobody goes dark');
assert.doesNotMatch(panel+signOut,/m9-employee|selected\.employee/);
assert.match(panel,/onPass:identity=>this\.commit\(identity\)/);
assert.match(signOut,/proofNotes\(this\.manager\)/,'three notes, not the whole night');
assert.match(signOut,/openPapers\(\)/,'the roll and the drafts of B2 can be read again');
assert.doesNotMatch(panel+signOut,/STAFF ID NOT RECOGNIZED — RETRY|normalize\('NFKC'\)/);
assert.match(signOut,/sign\(\)\{\s*if\(this\.done\|\|this\.step!=='sign'\)return;/,'one signature per shift, and only after both answers');
assert.match(signOut,/signWrong\(person\)\{\s*if\(this\.done\)return;/);
assert.match(sound,/playTerminalKey\(\)/);
assert.match(sound,/playTerminalFanHold\(duration=1\.2\)/);


const er=readFileSync('./src/world/zones/FirstCampus2FER.js','utf8');
const second2=readFileSync('./src/world/zones/SecondCampus2F.js','utf8');
assert.doesNotMatch(ward,/Identity4F_Intercom/);
assert.match(ward,/Identity4F_NurseStationComputer/);
assert.match(ward,/使用護理站電腦聯絡晚班護理師/);
assert.match(er,/ER_DOCTOR_CHARTING/);
assert.match(floor3,/Annie_2117_GuardCheckpoint_Seated/);
assert.match(second2,/LI_GUARD_LOUNGE_CCTV_CLUE/);
assert.match(main,/ARCHIVE_ROOM_ENTERED/);
const archive=await openAt('LI','LI_3F_EVIDENCE');
assert.notEqual(archive.gameState.getFlag('ARCHIVE_ROOM_ENTERED'),true);
await archive.screen.begin();await archive.screen.finish();
assert.equal(archive.gameState.getFlag('ARCHIVE_ROOM_ENTERED'),true);assert.equal(archive.director.step,'M9');

console.log('PASS LI_POLISH: fair system temptation, procedural body memory, environmental drift, medical-order wording, and M9 terminal polish');
process.exit(0);
