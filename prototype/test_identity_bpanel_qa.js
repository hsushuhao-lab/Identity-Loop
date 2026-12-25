import assert from 'node:assert/strict';
import { IdentityEnum } from './src/core/IdentityManager.js';
import { getIdentityRouteScene } from './src/story/IdentityRouteScenes.js';
// The text the player really reads at the panel, on every route and in every round.
for(const identity of Object.values(IdentityEnum))for(const round of [1,2,3,4]){
  const text=getIdentityRouteScene('M7',identity,{round}).flatMap(beat=>beat.lines).map(line=>line.text).join('\n'),at=`${identity} round ${round}`;
  assert.match(text,/1→3→4|1、3、4|一，三，四|拉三個/,at+': the old order');
  assert.match(text,/先開紫色|紫色先開/,at+': the handwritten warning');
}
console.log('PASS B-panel historical sequence');
