import assert from 'node:assert/strict';
import { IdentityEnum } from './src/core/IdentityManager.js';
import { IDENTITY_ROUTES } from './src/story/IdentityRoutes.js';
import { getIdentityRouteScene } from './src/story/IdentityRouteScenes.js';
// Before the sign-out nothing the player reads may say who he is. Other people may be
// named; his own name is only ever on the extension list, next to the other three.
const NAMES={ZHANG:'張守恆',LI:'李承禮',ZHOU:'周啟文',CHEN:'陳柏勳'};
const claims=/我是[張李周陳]|我叫[張李周陳]|你是[張李周陳]|那是我[。！」]|這是我的(?!名)|親手做/;
let read=0;
for(const identity of Object.values(IdentityEnum))for(const step of IDENTITY_ROUTES[identity].filter(step=>step!=='M9'))for(const round of [1,2,3,4]){
  for(const {speaker,text} of getIdentityRouteScene(step,identity,{round}).flatMap(beat=>beat.lines)){
    const at=`${step}/${identity} round ${round}: ${speaker}：${text}`;read++;
    assert.doesNotMatch(text,claims,at);
    if(text.includes(NAMES[identity]))for(const name of Object.values(NAMES))assert(text.includes(name),at);
  }
}
assert(read>1000,'the whole script was read, got '+read);
console.log('PASS M1-M8 identity leak gate');
