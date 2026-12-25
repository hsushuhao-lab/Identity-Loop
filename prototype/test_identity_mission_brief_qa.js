import assert from 'node:assert/strict';
import fs from 'node:fs';
import {IDENTITY_ROUTES,wordsOf} from './scripts/story/play.mjs';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {playPageSound} from './src/story/StorySounds.js';

const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const ward = read('./src/world/shared/WardFloorplan.js');
const cctv = read('./src/world/zones/SecondCampus2F.js');
const director = read('./src/story/IdentityRouteDirector.js');
const sound = read('./src/audio/SoundManager.js');

assert.match(ward, /IdentitySecond5F_NurseStationComputer/);
assert.match(ward, /使用 5F 護理站電腦/);
assert.doesNotMatch(ward, /按下護理站對講機/);
assert.match(ward, /buildSecondDutyBathroom\(this,o\)/);
assert.match(read('./src/world/shared/SecondDutyBathroom.js'), /IdentitySecond5F_DutyBathroom/);
assert.doesNotMatch(director, /對講機/);
assert.match(ward, /CHEN_GREY_BADGE.*拿取識別證/);
assert.match(cctv, /Second2F_CCTV_PhoneDesk/);
assert.match(cctv, /interactable:true,\s*id:'IDENTITY_SECOND_2F_CCTV_PHONE'/);
// The ward round always goes 408C, then 409. Only then is there a paper to talk about.
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const stops=getIdentityRouteScene('M2',identity).map(beat=>beat.bind.ids[0]);
  assert.deepEqual(stops.filter(id=>id!=='IDENTITY_4F_NURSE_STATION').slice(0,2),['408C_BED_PLAQUE','BED33_409_SEALED'],identity);
  for(const step of IDENTITY_ROUTES[identity]){
    const goals=getIdentityRouteScene(step,identity).map(beat=>beat.goal);
    assert(goals.every(goal=>goal&&goal.length<=24),`${identity}/${step}: a task is one short line: ${goals.find(goal=>goal.length>24)}`);
    // The task never tells what the lift is going to do, nor what the player will see.
    assert.doesNotMatch(goals.join('\n'),/六樓|6F|一閃而過|記住/,`${identity}/${step}`);
    if(step!=='M9')assert.doesNotMatch(wordsOf(identity,step),/轉院單|轉送醫囑單|轉送聯/,`${identity}/${step}: one name for each paper`);
  }
}
// A wall that is hit without counting sounds like it, and one that is counted does not.
const heard=text=>{const calls=[];playPageSound({speaker:'內心',text},new Proxy({ensureRunning:async()=>true},{get:(own,key)=>own[key]||(()=>calls.push(key))}));return new Promise(done=>setTimeout(()=>done(calls),0));};
assert.deepEqual(await heard('牆震了一下。床牌跟著跳。'),['playFuriousWallKnockPattern']);
assert.match(wordsOf('LI','M2'),/牆震了一下/);
assert.match(sound, /playFuriousWallKnockPattern/);
console.log('PASS Identity mission brief contracts');
process.exit(0);
