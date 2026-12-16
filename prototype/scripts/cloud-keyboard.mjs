import fs from 'node:fs';
import {preview} from 'vite';
import {chromium} from 'playwright';

// No local fallback. Only the opening identity is selected by URL.
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Use a GitHub-hosted runner');
const role=process.argv[2], dir='qa-results/keyboard';
const lines=fs.readFileSync('scripts/walks/'+role+'.txt','utf8').trim().split(/\r?\n/);
fs.mkdirSync(dir,{recursive:true});
const server=await preview({configFile:false,base:'./',preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:.5});
const wait=ms=>page.waitForTimeout(ms);
const visible=sel=>page.locator(sel).first().isVisible();
const log=value=>fs.appendFileSync(dir+'/keys.jsonl',JSON.stringify([Date.now(),value])+'\n');
page.on('pageerror',e=>log(String(e)));
page.setDefaultTimeout(6500);
let x=480,y=300,lastClick=0;
async function press(k){
  log(k);
  if(k.startsWith('~'))return wait(+k.slice(1));
  if(k==='read'){
    for(let j=0;j<32&&await visible('#subtitle-box.visible #subtitle-text');j++){
      log(await page.locator('#subtitle-text').innerText());
      await page.keyboard.press('KeyE');await wait(180);
    }
    return;
  }
  if(k.startsWith('r:')){
    const [dx,dy]=k.slice(2).split(',').map(Number);
    await page.mouse.move(x+=dx,y+=dy,{steps:2});return;
  }
  if(k.startsWith('c:')||k.startsWith('b:')){
    // Single clicks only. Double clicking in the game would initiate assisted movement.
    await wait(Math.max(0,lastClick+750-Date.now()));
    if(k.startsWith('b:'))await page.getByText(k.slice(2)).filter({visible:true}).last().click();
    else{
      [x,y]=k.slice(2).split(',').map(Number);
      await page.mouse.click(x,y);
    }
    lastClick=Date.now();await wait(500);return;
  }
  const move=k.match(/^([wasdWASD]+)(\d+)$/);
  if(move){
    const keys=Array.from(move[1].toUpperCase(),c=>'Key'+c);
    if(move[1]!==move[1].toLowerCase())keys.unshift('ShiftLeft');
    for(const key of keys)await page.keyboard.down(key);
    await wait(+move[2]);
    for(const key of keys.reverse())await page.keyboard.up(key);
    return;
  }
  const [key,count]=k.split('*');
  for(let j=0;j<(count||1);j++){
    await page.keyboard.press(key.length===1?'Key'+key.toUpperCase():key);
    await wait(150);
  }
}
async function snapshot(n){
  const screen=await page.locator('body').innerText();
  log({frame:n,screen});
  console.log(n,screen.match(/夜班主線[^\n]*[\s\S]{0,55}/)?.[0]||screen.slice(-80));
  await page.screenshot({path:dir+'/'+n+'.jpg',quality:85,timeout:30000});
}
try{
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?qa=story&identity='+role,{timeout:90000});
  await page.locator('#asset-loading-mask').waitFor({state:'hidden',timeout:90000});
  await wait(1100);
  const settings=page.getByText('設定',{exact:true});
  await settings.click();
  const preset=page.getByRole('combobox',{name:'畫質模式'});
  await preset.focus();await page.keyboard.press('Home');await page.keyboard.press('Enter');
  await settings.click();
  await snapshot(0);
  for(const [i,line] of lines.entries()){
    for(const key of line.trim().split(/\s+/))await press(key);
    await wait(280);
    if(i<4||line.includes('e')||line.includes('b:')||i%6===0)await snapshot(i+1);
    if(await visible('.identity-ending-replay'))break;
  }
  if(!await visible('.identity-ending-replay'))throw Error('No visible ending for '+role);
}finally{
  await snapshot('last').catch(()=>{});
  await browser.close();server.httpServer.close();
}
