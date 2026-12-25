import assert from 'node:assert/strict';
import {withLoadDeadline} from '../src/art/LoadDeadline.js';
import {fetchArt} from '../src/art/OpeningArtPack.js';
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
  assert.equal(timers.size,0);

  // A download: one chunk, then whatever the connection does.
  const originalFetch=globalThis.fetch;
  const download=()=>{
    let give,stop;
    globalThis.fetch=async(url,{signal})=>{
      const queue=[Promise.resolve({value:new Uint8Array([1])}),new Promise((done,fail)=>{give=done;stop=fail;}),Promise.resolve({done:true})];
      signal.addEventListener('abort',()=>stop(new Error('aborted')));
      return {ok:true,body:{getReader:()=>({read:()=>queue.shift()})}};
    };
    return {blob:fetchArt('trainer'),arrive:()=>give({value:new Uint8Array([2,3])})};
  };
  const settle=async()=>{for(let n=0;n<20;n++)await Promise.resolve();};
  try{
    const dead=download(),given=assert.rejects(dead.blob,/aborted/);await settle();
    for(let second=0;second<11;second++){await advance(1000);await settle();}
    assert.equal(timers.size,1,'eleven quiet seconds are not the end');
    await advance(1000);await given;assert.equal(timers.size,0);
    // The page stands still for half a minute and only then reads what had long arrived.
    const held=download();await settle();await advance(30000);held.arrive();
    assert.equal((await held.blob).size,3,'a page held up by its own frames does not cut the connection');
    assert.equal(timers.size,0);
  }finally{globalThis.fetch=originalFetch;}
  console.log('PASS asset readiness, in-game move deadline, and a download that outlives a frozen page');
}finally{globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear;}
