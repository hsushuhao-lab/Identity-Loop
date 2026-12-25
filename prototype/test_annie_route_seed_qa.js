// 每輪抽到的編號（runSeed）會留在存檔裡，但它不改任何一句台詞。同一個人、同一輪，
// 重讀幾次都一樣；不一樣的只有「第幾輪」。安妮不在主線裡說話。
import assert from 'node:assert/strict';
import {IDENTITY_ROUTES,IdentityManager,memoryStorage,sit,play} from './scripts/story/play.mjs';
import * as scenes from './src/story/IdentityRouteScenes.js';
console.warn=console.info=()=>{};
const {getIdentityRouteScene}=scenes;
const safe=({options})=>options[0].includes('不詳')||options[0].includes('建檔')?1:0;

assert.equal(scenes.shouldShowAnnie,undefined,'the drawn cameo is gone with the script it interrupted');
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const disk=memoryStorage(),manager=new IdentityManager(disk,()=>.375);manager.startNewRun({forceIdentity:identity});
  const {runSeed}=manager.runSave;
  assert(Number.isInteger(runSeed));
  assert.equal(new IdentityManager(disk,()=>.9).runSave.runSeed,runSeed,`${identity}: event seed persists`);

  // The chapters themselves: the same every time they are read, and four versions of them.
  const rounds=[1,2,3,4].map(round=>IDENTITY_ROUTES[identity].map(step=>{
    const beats=getIdentityRouteScene(step,identity,{round});
    assert.deepEqual(beats,getIdentityRouteScene(step,identity,{round}),`${identity}/${step}/${round}: replay is deterministic`);
    assert.doesNotMatch(JSON.stringify(beats),/安妮|ANNIE/,`${identity}/${step}`);
    return beats.map(beat=>[beat.key,beat.lines.map(line=>line.text)]);
  }));
  for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
    assert.notDeepEqual(rounds[a],rounds[b],`${identity}: round ${a+1} and ${b+1} read alike`);
    assert.deepEqual(rounds[a].map(chapter=>chapter.map(([key])=>key)),rounds[b].map(chapter=>chapter.map(([key])=>key)),`${identity}: the same places in every round`);
  }

  // A whole shift under two different draws, and the first of them once more.
  const shifts=[];
  for(const draw of [.11,.83,.11]){
    const run=sit({identity,rng:()=>draw,pick:safe});await play(run);
    shifts.push({seed:run.manager.runSave.runSeed,said:run.pages.map(page=>`${page.at}｜${page.speaker}｜${page.text}`)});
  }
  assert.notEqual(shifts[0].seed,shifts[1].seed);
  assert(shifts[0].said.length>150,identity);
  assert.deepEqual(shifts[0].said,shifts[1].said,identity+': nothing in the story hangs on the draw');
  assert.deepEqual(shifts[0].said,shifts[2].said);
}
console.log('PASS the run seed persists and changes no line: replay-stable, identity-specific, different only by round');
process.exit(0);
