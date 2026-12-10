import assert from 'node:assert/strict';
import {withLoadDeadline} from '../src/art/LoadDeadline.js';
const originalSet=setTimeout,originalClear=clearTimeout;
let now=0,nextId=0;const timers=new Map();
globalThis.setTimeout=(fn,ms)=>{const id=++nextId;timers.set(id,{fn,at:now+ms});return id;};
globalThis.clearTimeout=id=>timers.delete(id);
async function advance(ms){now+=ms;for(const [id,timer] of timers)if(timer.at<=now){timers.delete(id);timer.fn();}await Promise.resolve();await Promise.resolve();}
try{
  let completed=false;
  const asset=withLoadDeadline(()=>new Promise(resolve=>setTimeout(()=>resolve('ready'),3000)),12000).then(value=>{completed=true;return value;});
  await Promise.resolve();await advance(2000);assert.equal(completed,false,'a pending asset is never readiness');
  await advance(1000);assert.equal(await asset,'ready');assert.equal(timers.size,0);
  const move=withLoadDeadline(()=>new Promise(()=>{}));
  const moveRejection=assert.rejects(move,/必要資料載入逾時/);await advance(20000);await moveRejection;
  assert.equal(timers.size,0);console.log('PASS asset readiness and in-game move deadline');
}finally{globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear;}
