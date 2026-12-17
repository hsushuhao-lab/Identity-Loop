// Fresh mobile entry, without a QA route, save fixture, or a paused render loop.
// CDP is used because touchscreen.tap() cannot hold two fingers at once.
import {chromium,devices} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const out='qa-results/mobile-entry';
await mkdir(out,{recursive:true});
const server=await preview({preview:{host:'127.0.0.1',port:4467,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({...devices['Pixel 5'],viewport:{width:360,height:740},deviceScaleFactor:2});
  p.setDefaultTimeout(90000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:4467/');
  await p.locator('#shift-restart').tap();
  assert.equal(await p.locator('#shift-sheet li').count(),5);
  await p.locator('#shift-sheet button').tap();
  await p.waitForFunction(()=>window.worldRouter?.controller&&!document.querySelector('#asset-loading-mask'));
  const next=p.locator('#touch-continue');
  // The bridge starts an automatic call after the briefing. A controller
  // transition can be observed between the two, before the call is visible.
  let readyFrames=0;
  for(let i=0;i<30&&readyFrames<2;i++){
    if(await next.isVisible())await next.tap();
    await p.waitForTimeout(350);
    const ready=await p.evaluate(()=>worldRouter.controller.enabled&&!worldRouter.controller.tapNavigationBlocked()&&
      !document.querySelector('#subtitle-box.dialogue-clickable.visible')&&document.getElementById('touch-continue').hidden);
    readyFrames=ready?readyFrames+1:0;
  }
  assert.equal(readyFrames,2,'opening dialogue must release the joystick');
  await p.locator('#touch-interact').waitFor();
  assert.equal(await p.evaluate(()=>typeof window.__storyQA),'undefined');
  const box=await p.locator('#touch-interact').boundingBox();
  assert(box.width>=60&&box.height>=60&&box.x>225&&box.y>570);
  await p.screenshot({path:out+'/play.png'});
  const cd=await p.context().newCDPSession(p);
  const send=(type,...touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
  const point=async sel=>{
    const b=await p.locator(sel).boundingBox();
    return {id:1,x:b.x+b.width/2,y:b.y+b.height/2};
  };
  const left=await point('#touch-move'),forward={...left,y:left.y-54};
  const right={id:2,x:290,y:310},turn={id:2,x:190,y:342};
  const start=await p.evaluate(()=>{
    const c=worldRouter.controller;
    return {yaw:c.yaw,pitch:c.pitch,x:c.position.x,z:c.position.z};
  });
  await send('touchStart',left);
  await send('touchMove',forward);
  await send('touchStart',forward,right);
  await send('touchMove',forward,turn);
  await p.waitForFunction(s=>{
    const c=worldRouter.controller;
    return c.touchMove.z>.8&&Math.abs(c.yaw-s.yaw)>.1&&Math.abs(c.pitch-s.pitch)>.03&&
      Math.hypot(c.position.x-s.x,c.position.z-s.z)>.02;
  },start,{timeout:20000});
  assert(await p.locator('#touch-move span').evaluate(el=>!!el.style.transform));
  await p.screenshot({path:out+'/moving.png'});
  await send('touchEnd');
  await p.waitForFunction(()=>{
    const c=worldRouter.controller;
    return !c.touchMove.x&&!c.touchMove.z&&!c.autoMoveTarget&&!document.querySelector('#touch-move span').style.transform;
  });
  await p.locator('#touch-objective').tap();
  await p.locator('#task-panel .task-header').waitFor({timeout:10000});
  await p.screenshot({path:out+'/tasks.png'});
  assert.deepEqual(errors,[]);
  const marks=await p.evaluate(()=>Object.fromEntries(performance.getEntriesByType('mark')
    .filter(m=>m.name.startsWith('opening:')).map(m=>[m.name,Math.round(m.startTime)])));
  console.log('PASS fresh entry, simultaneous joystick and look, release and tasks',marks);
}finally{
  await browser.close();
  await server.close();
}
