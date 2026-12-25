import assert from 'node:assert/strict';
import { IdentityEnum } from './src/core/IdentityManager.js';
import { getIdentityRouteScene } from './src/story/IdentityRouteScenes.js';
// The way back between the two campuses is the bridge: M5 ends on it, on every route.
for(const identity of Object.values(IdentityEnum))for(const round of [1,2,3,4]){
  const beats=getIdentityRouteScene('M5',identity,{round}),at=`${identity} round ${round}`;
  assert.equal(beats.at(-1).zoneId,'skybridge',at);
  for(const beat of beats)assert(['second_campus_2f','skybridge'].includes(beat.zoneId),at+': '+beat.zoneId);
  assert.doesNotMatch(JSON.stringify(beats),/pond|生態池|池塘/i,at);
}
console.log('PASS M5 skybridge-only contract');
