import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {ERA_POSTERS} from './src/art/PosterRegistry.js';
import {ERA_POSTER_PLACEMENTS} from './src/art/PosterPlacements.js';

const posters=Object.values(ERA_POSTERS);
assert.deepEqual(posters.map(poster=>poster.id.slice(7,9)),['01','06','08'],'only the posters whose rule was broken for 0217 stay');
for(const poster of posters){
  for(const property of ['displayTexture','inspectTexture']){
    const path=`./public/${poster[property]}`;
    assert(existsSync(path),`${property} missing for ${poster.id}`);
    assert(statSync(path).size>1000,`${property} is empty for ${poster.id}`);
  }
  const raw=`./public/assets/posters/era/raw/${poster.id}.png`;
  assert(existsSync(raw),`raw poster missing for ${poster.id}`);
}
const floors=Object.fromEntries(Object.entries(ERA_POSTER_PLACEMENTS).map(([zone,list])=>[zone,list.map(item=>item.posterId.slice(7,9))]));
assert.deepEqual(floors,{first_campus_2f:['08'],first_campus_3f:['06'],first_campus_4f:['01']},'each hangs once, on the floor it is about');
assert(Object.values(ERA_POSTER_PLACEMENTS).flat().every(item=>item.inspectable&&ERA_POSTERS[item.posterId]));
console.log('ERA POSTER ASSETS + PLACEMENTS QA PASS');
