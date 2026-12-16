import fs from 'node:fs';
import {preview} from 'vite';
import {chromium} from 'playwright';

// No local fallback. Only the opening identity is selected by URL.
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Use a GitHub-hosted runner');
const role=process.argv[2],dir='qa-results/keyboard',fixed=process.argv[3]==='fixed';
// Each entry marks a visible change in the recorded walkthrough. Do not play
// later-room inputs into a previous room when cloud frame times differ.
const checkpoints={
  LI:{3:/走進 316|完成 316 交班|值班簿/,12:/取得 HIS 登入卡|使用 HIS 工作站/,17:/使用 HIS 工作站|讀卡登入|電子交班系統/},
  ZHANG:{2:/到 408C 確認敲牆聲/,23:/牆的另一邊|床頭分機|確認 409/},
  ZHOU:{2:/前往第二院區 5F/,11:/跨院區封閉連通道/,17:/電梯：選擇樓層|選擇樓層|5F 病房/,25:/評估 504B|504B 胸痛/},
  CHEN:{2:/前往第二院區 5F/,8:/電梯：選擇樓層|選擇樓層|5F 病房/,16:/評估 504B|504B 胸痛/}
};
const opening=process.argv[4]==='opening';
const lines=fs.readFileSync('scripts/walks/'+role+'.txt','utf8').trim().split(/\r?\n/);
fs.mkdirSync(dir,{recursive:true});
const server=await preview({configFile:false,base:'./',preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const tab=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:.5});
const base='http://127.0.0.1:'+server.httpServer.address().port+'/';
if(fixed)await tab.clock.install({time:new Date()});
// A normal, sandboxed game frame rules out pointer capture, including after closing a document.
await tab.route(base+'walk.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><iframe name="walk" style="width:100%;height:100%;border:0" sandbox="allow-scripts allow-same-origin allow-forms" src="./?qa=story&identity='+role+'"></iframe></body>'}));
await tab.goto(base+'walk.html',{timeout:120000});
const page=tab.frame({name:'walk'});
let stepping=false;
const wait=ms=>stepping?tab.clock.fastForward(Math.max(1,Math.round(ms))):tab.waitForTimeout(ms);
const visible=sel=>page.locator(sel).first().isVisible();
const log=value=>fs.appendFileSync(dir+'/keys.jsonl',JSON.stringify([Date.now(),value])+'\n');
log({role,clock:fixed?'fixed':'realtime',scope:opening?'opening':'walkthrough'});
tab.on('pageerror',e=>log(String(e)));
tab.setDefaultTimeout(35000);
let lastClick=0;
async function press(k){
  if(k==='c:480,300')return; // Old capture gestures aren't needed when dragging.
  log(k);
  if(k.startsWith('~'))return wait(+k.slice(1));
  if(k==='read'){
    for(let j=0;j<32&&await visible('#subtitle-box.visible .subtitle-action');j++){
      log(await page.locator('#subtitle-text').innerText());
      await tab.keyboard.press('KeyE');await wait(180);
    }
    return;
  }
  if(k.startsWith('r:')){
    const [dx,dy]=k.slice(2).split(',').map(Number);
    // Use the normal click-and-drag look gesture. It has a different sensitivity
    // and does not depend on a remote OS granting pointer lock.
    const moves=Math.ceil(Math.max(Math.abs(dx)/1520,Math.abs(dy)/900))||1;
    for(let j=0;j<moves;j++){
      await tab.mouse.move(480,300);
      await tab.mouse.down();
      await tab.mouse.move(480+dx*.2625/moves,300+dy*.2625/moves,{steps:2});
      await tab.mouse.up();
    }
    return;
  }
  if(k.startsWith('c:')||k.startsWith('b:')){
    // Single clicks only. Double clicking in the game would initiate assisted movement.
    await wait(Math.max(0,lastClick+750-Date.now()));
    if(k.startsWith('b:'))await page.getByText(k.slice(2)).filter({visible:true}).last().click();
    else{
      const [x,y]=k.slice(2).split(',').map(Number);
      await tab.mouse.click(x,y);
    }
    lastClick=Date.now();await wait(500);return;
  }
  const move=k.match(/^([wasdWASD]+)(\d+)$/);
  if(move){
    const keys=Array.from(move[1].toUpperCase(),c=>'Key'+c);
    if(move[1]!==move[1].toLowerCase())keys.unshift('ShiftLeft');
    for(const key of keys)await tab.keyboard.down(key);
    if(fixed){
      let left=Number(move[2]);
      while(left>0){const step=Math.min(80,left);await wait(step);left-=step;}
    }else await wait(+move[2]);
    for(const key of keys.reverse())await tab.keyboard.up(key);
    return;
  }
  const [key,count]=k.split('*');
  for(let j=0;j<(count||1);j++){
    // Stop advancing when the dialogue closes. An extra E opens the prop behind it.
    if(key==='e'&&count&&!await visible('#subtitle-box.visible .subtitle-action'))break;
    await tab.keyboard.press(key.length===1?'Key'+key.toUpperCase():key);
    await wait(150);
  }
}
async function chooseAtBedside(i){
  const card=page.locator('dialog.ward-card[open]');
  if(!await card.isVisible())return;
  if(await card.getByRole('button',{name:/收起守則/}).isVisible()){
    await snapshot('rules-'+i);await tab.keyboard.press('KeyE');await wait(100);
  }
  const text=await card.innerText();
  log({dialog:text});
  await snapshot('choice-'+i);
  const answer=/綠色手術服/.test(text)&&/扣上門閂/.test(text)?2:
    /按住錄音鍵/.test(text)&&role==='CHEN'?2:
    /把杯把轉向左邊/.test(text)&&role==='LI'?2:
    /退三步/.test(text)&&role==='ZHOU'?2:1;
  if(!/四樓病房|原件覆核台|調查完成/.test(text))return;
  await tab.keyboard.press(String(answer));await wait(240);
  const next=card.getByRole('button',{name:/繼續查房|收好覆核聯/});
  if(await next.isVisible()){await snapshot('answer-'+i);await tab.keyboard.press('KeyE');await wait(300);}
}
async function snapshot(n){
  const screen=await page.locator('body').innerText();
  log({frame:n,screen});
  console.log(n,screen.match(/值班待辦事項[^\n]*[\s\S]{0,55}/)?.[0]||screen.slice(-80));
  await tab.screenshot({path:dir+'/'+n+'.jpg',quality:85,timeout:30000});
}
try{
  // Only the public opening selector is passed to the frame.
  await page.locator('#asset-loading-mask').waitFor({state:'hidden',timeout:90000});
  await wait(1100);
  const settings=page.locator('#quality-settings summary');
  await settings.click();
  const preset=page.getByRole('combobox',{name:'畫質模式'});
  await preset.click();await tab.keyboard.press('Home');await tab.keyboard.press('Enter');
  await settings.click();
  if(fixed){
    await tab.clock.pauseAt(new Date(Date.now()+5000));
    stepping=true;
  }
  await snapshot(0);
  const inputs=opening?lines.slice(0,role==='LI'?3:2):lines;
  for(const [i,line] of inputs.entries()){
    for(const key of line.trim().split(/\s+/)){
      if(/^[wasdWASD]+\d+$|^r:/.test(key)){
        for(const panel of ['archive','memory']){
          const close=page.locator('#'+panel+'-modal.active #btn-close-'+panel);
          if(await close.isVisible()){
            await snapshot('reader-'+i);
            log('Close '+panel);await close.click();
          }
        }
      }
      await press(key);
      if(await visible('dialog.ward-card[open]'))await chooseAtBedside(i);
    }
    await wait(280);
    if(await visible('dialog.ward-card[open]'))await chooseAtBedside(i);
    if(i<24||line.includes('e')||line.includes('b:')||i%6===0)await snapshot(i+1);
    if(await visible('.identity-ending-replay'))break;
    // In the opening bridge shot the exit sign is straight ahead. Wait for
    // the visible door prompt or zone title before attempting the recorded turn.
    if(role==='CHEN'&&i===3){
      const landed=()=>page.getByText(/第二院區 2F 連通道管制台/).filter({visible:true}).count();
      for(let n=0;n<7&&!await landed();n++){
        const prompt=page.locator('#interaction-prompt');
        if(await visible('#asset-loading-mask'))await wait(1200);
        else if(await prompt.isVisible()&&/第二院區|開門|通行/.test(await prompt.innerText()))await press('e');
        else await press('W2400');
        await wait(600);
        await snapshot('bridge-'+n);
      }
      if(!await landed())throw Error('No second campus sign');
    }
    if(role==='LI'&&i===11&&await visible('#btn-sign-log'))await press('b:簽名並加蓋值班到勤章');
    const expected=checkpoints[role][i+1];
    if(expected&&!(await page.getByText(expected).first().isVisible())){
      throw Error('Review visible checkpoint '+(i+1)+' for '+role+': '+expected);
    }
  }
  if(opening){
    if(!await visible('#identity-route-objective'))throw Error('No shift objective for '+role);
    if(role==='ZHANG'){
      const rule=page.locator('#rule-prompt');
      await rule.waitFor({state:'visible',timeout:14000});
      if(!/長按 E/.test(await rule.innerText()))throw Error('No optional bedside action');
      await tab.keyboard.press('KeyE',{delay:700});await wait(500);
      await chooseAtBedside('optional');
      await snapshot('separated');
      if(!/408C/.test(await page.locator('#identity-route-objective').innerText()))throw Error('Changed active round');
      await tab.keyboard.press('Tab');
      await page.locator('#journal-modal.active').waitFor();
      if(!/408C/.test(await page.locator('#journal-notes').textContent()))throw Error('Missing next bedside note');
      await tab.keyboard.press('Escape');
    }
    console.log('Opening checkpoint passed, not a completed playthrough.');
  }else if(!await visible('.identity-ending-replay'))throw Error('No visible ending for '+role);
}finally{
  await snapshot('last').catch(()=>{});
  await browser.close();server.httpServer.close();
}
