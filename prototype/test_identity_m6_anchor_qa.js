import assert from 'node:assert/strict';
import { IdentityEnum } from './src/core/IdentityManager.js';
import { getIdentityRouteScene } from './src/story/IdentityRouteScenes.js';
// The sixth floor plays one tape of four people. On each route the player's own
// sentence is the one the tape leaves blank; the other three are heard.
const SENTENCES={ZHANG:'我來。十分鐘就好。',LI:'不用問。單子上寫了，不詳男。',ZHOU:'……我可以。',CHEN:'躺好。你哪一次是十分鐘。'};
for(const identity of Object.values(IdentityEnum)){
  const lines=getIdentityRouteScene('M6',identity).flatMap(beat=>beat.lines),tape=lines.filter(line=>line.speaker==='錄音').map(line=>line.text).join('\n');
  for(const [who,sentence] of Object.entries(SENTENCES))
    assert.equal(tape.includes(sentence),who!==identity,`${identity}: 「${sentence}」`);
  assert(lines.some(line=>line.text.includes('空白')),identity+': the gap on the tape is noticed');
  assert(lines.some(line=>/圖上(也)?沒有/.test(line.text)),identity+': a floor that is on no plan');
}
console.log('PASS M6 identity anchors');
