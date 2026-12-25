import {runtimeSource} from './scripts/runtime-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const ui=readFileSync('./src/ui/UIManager.js','utf8');
const css=readFileSync('./style.css','utf8');
const panel=readFileSync('./src/ui/IdentityLoopPanel.js','utf8');
const sound=readFileSync('./src/audio/SoundManager.js','utf8');
const scenes=readFileSync('./src/story/IdentityRouteScenes.js','utf8');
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
assert.match(scenes,/白袍袖口[\s\S]*腕錶/);
assert.match(scenes,/醫囑單邊緣[\s\S]*頁角/);
assert.match(scenes,/右手已經先移向標著 1 的開關/);
const liPreM9=scenes.slice(scenes.indexOf('LI_ER_2005:'),scenes.indexOf('M9:'));
assert.doesNotMatch(liPreM9,/李承禮|MED-820316/);

// 21:17 environmental drift is tied to state and has both 3F and 4F manifestations.
assert.match(director,/LI_2117_ENV_DRIFT/);
assert.match(floor3,/Phase3_2117_WetFootprints/);
assert.match(floor3,/LI_2117_ENV_DRIFT/);
assert.match(ward,/LI_2117_ENV_DRIFT/);
assert.match(ward,/dutyPhoneHandset/);

// M4 is a medical order everywhere player-facing; transfer-form wording must not return.
assert.doesNotMatch(scenes,/轉院單/);
assert.doesNotMatch(director,/轉院單/);
assert.doesNotMatch(main,/轉院單/);
assert.doesNotMatch(ward,/轉院單/);
assert.match(scenes,/醫囑單/);
assert.match(director,/title:'第二院區｜醫囑單'/);
assert.match(director,/簽名核准醫囑單/);
assert.match(scenes,/lightFlicker: identity==='LI'/);
assert.match(director,/playCurrentZoneLightFlicker/);
assert.match(director,/LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN/);

// M9 has one name selection and a roster the player can consult before committing.
const signOut=readFileSync('./src/ui/SignOutPanel.js','utf8');
assert.match(signOut,/type:'radio',name:'m9-name'/);
assert.doesNotMatch(panel+signOut,/m9-employee|selected\.employee/);
assert.match(panel,/onPass:identity=>this\.commit\(identity\)/);
assert.match(signOut,/TEXT\.draftsTitle/);
assert.doesNotMatch(panel+signOut,/STAFF ID NOT RECOGNIZED — RETRY|normalize\('NFKC'\)/);
assert.match(signOut,/sign\(\)\{\s*if\(this\.done\)return;/,'one signature per shift');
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
assert.match(scenes,/嘻嘻，你又回來了/);
assert.match(director,/ADMIN_OFFICE_ENTERED/);
assert.match(director,/ARCHIVE_ROOM_ENTERED/);
assert.match(main,/ARCHIVE_ROOM_ENTERED/);

console.log('PASS LI_POLISH: fair system temptation, procedural body memory, environmental drift, medical-order wording, and M9 terminal polish');
