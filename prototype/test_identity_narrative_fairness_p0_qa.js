import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B2_FIRE_BEATS,buildVictimMap} from './src/story/B2FireRecapDirector.js';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {DRAFTS,SIGN_OUT_TEXT} from './src/story/CaseNotes.js';
import {IDENTITY_PROFILES} from './src/core/IdentityManager.js';
import {IDENTITY_ROUTES,wordsOf} from './scripts/story/play.mjs';

const baseline=buildVictimMap();
for(const identity of ['LI','ZHANG','ZHOU','CHEN']){
  assert.equal(buildVictimMap(identity),baseline,`B2 map must be seed-neutral: ${identity}`);
}

for(const name of ['李承禮','張守恆','周啟文','陳柏勳']){
  assert.ok(!baseline.includes(name),`B2 must not expose physician name: ${name}`);
}
for(const employeeId of ['MED-820316','MED-870409','MED-880217','MED-890605']){
  assert.ok(!baseline.includes(employeeId),`B2 must not expose full physician employee ID: ${employeeId}`);
}
for(const maskedId of ['MED-82••••','MED-87••••','MED-88••••','MED-89••••']){
  assert.ok(baseline.includes(maskedId),`B2 must retain masked cross-check clue: ${maskedId}`);
}
for(const role of ['夜間總醫師','第一線住院醫師','第二線住院醫師','第二院區支援醫師']){
  assert.ok(baseline.includes(role),`B2 must retain physician role: ${role}`);
}

const mapBeat=B2_FIRE_BEATS.find(beat=>beat.mode==='map');
assert.ok(mapBeat);
assert.match(mapBeat.evidence,/完整姓名與完整員編未在 B2 恢復/);

const director=readFileSync(new URL('./src/story/IdentityRouteDirector.js',import.meta.url),'utf8');
assert.doesNotMatch(director,/visibleText:\s*`\$\{beat\.label\}：\$\{beat\.lines\.at\(-1\)\}`/);

const floor3=readFileSync(new URL('./src/world/zones/FirstCampus3F.js',import.meta.url),'utf8');
assert.match(floor3,/ARCHIVE_PERSONNEL_1998/,'3F must retain the independent 1998 personnel archive');
assert.match(floor3,/getCorePersonnelProfiles\(\)/,'3F personnel archive must render canonical full profiles');

// At the sign-out the player says where they were and why, never whose name it is; the notes of the night lie beside it, and one may leave.
// Nothing says who is ruled out; the roll and the drafts are there to be looked up, bare.
const panel=readFileSync(new URL('./src/ui/SignOutPanel.js',import.meta.url),'utf8');
assert.match(panel,/this\.proof=proofNotes\(this\.manager\)/);
// A name stands on an answer only when that person's shift is closed already.
assert.match(panel,/note:closed\?`\$\{person\.name\}　\$\{TEXT\.closed\}`:''/);assert.equal(panel.match(/person\.name/g).length,3);
assert.match(panel,/el\('li',\{\},el\('b',\{text:person\.name\}\),el\('span',\{text:person\.id\}\)\)/);
assert.doesNotMatch(panel,/\.role\b|\.clue\b|\.fits\b/);
assert.equal(SIGN_OUT_TEXT.defer,'還不簽');
for(const draft of DRAFTS)assert.doesNotMatch(draft.rows.join('')+draft.foot+draft.title,/總醫師|第二線|二線|支援/);

for(const identity of ['LI','ZHANG','ZHOU','CHEN']){
  // Nobody loses the ward round: both rooms are visited, and somebody holds the open order.
  const scene=getIdentityRouteScene('M2',identity),stops=scene.flatMap(beat=>beat.bind.ids);
  for(const stop of ['408C_BED_PLAQUE','BED33_409_SEALED'])assert.ok(stops.includes(stop),`${identity}: ${stop}`);
  assert.ok(stops.includes('BED33_ASSIGNMENT')||stops.includes('IDENTITY_4F_NURSE_STATION'),identity+': somebody holds the order');
  assert.match(scene.flatMap(beat=>beat.lines).map(line=>line.text).join('\n'),/0217/,identity+': and it is about the man of 0217');
  assert.ok(scene.length>=3,'Do not remove M2 gameplay while fixing P0');
  // The same for everybody: no page of the night gives the player's own number away,
  // and the only pages with the player's own name name another of the four as well.
  const own=IDENTITY_PROFILES[identity],others=Object.values(IDENTITY_PROFILES).filter(person=>person!==own).map(person=>person.name);
  for(const step of IDENTITY_ROUTES[identity].slice(0,-1))for(const line of wordsOf(identity,step).split('\n')){
    assert.ok(!line.includes(own.employeeId),`${identity}/${step}: ${line}`);
    if(line.includes(own.name))assert.ok(others.some(name=>line.includes(name)),`${identity}/${step}: ${line}`);
  }
}
console.log('PASS neutral-redacted B2 + independent 3F roster + deferrable M9 evidence review');
process.exit(0);
