// Reads one of the page films (src/story/PageFilm.js) the way a player does: E or a
// tap for every page, a press or a hold for everything the hands have to do.
import assert from 'node:assert/strict';

export const filmState=(page,film)=>page.evaluate(film=>{
  const root=document.querySelector(film);
  return root&&{state:root.dataset.state,page:Number(root.dataset.page),shot:root.dataset.shot,act:root.dataset.act||null,
    kind:root.querySelector('[data-kind]')?.dataset.kind,held:root.classList.contains('pf-held'),picture:root.dataset.picture!=='none'};
},film);

async function perform(page,film,{act,kind,page:at},mobile){
  // The next thing to do may carry the same name (M10 scrapes four characters).
  const done=()=>page.evaluate(([film,act,at])=>{const root=document.querySelector(film);return root?.dataset.act!==act||Number(root.dataset.page)!==at;},[film,act,at]);
  if(kind==='tap'){
    const marks=page.locator(film+' .pf-mark');
    for(let i=0,n=await marks.count();i<n;i++)await (mobile?marks.nth(i).tap():marks.nth(i).click());
  }else{
    const {x,y,width,height}=await page.locator(film+' [data-film-act]').boundingBox();
    await page.mouse.move(x+width/2,y+height/2);await page.mouse.down();
    for(let i=0;i<250&&!await done();i++)await page.waitForTimeout(100);
    await page.mouse.up();
  }
  for(let i=0;i<50&&!await done();i++)await page.waitForTimeout(100);
  assert(await done(),'the act does not finish: '+act);
}

/** Resolves with {pages,shots,acts} once the film is over, or when until(state) says so. */
export async function readFilm(page,film,{mobile=false,until=()=>false,onShot=async()=>{}}={}){
  await page.waitForFunction(film=>(document.querySelector(film)?.dataset.state||'loading')!=='loading',film,{timeout:90000});
  // The page itself writes down what it shows: a page that turns by itself must not be missed by a slow machine.
  await page.evaluate(film=>{
    const root=document.querySelector(film);if(!root)return;
    const shown=window.__filmPages=[Number(root.dataset.page)];
    new MutationObserver(()=>{const at=Number(root.dataset.page);if(shown.at(-1)!==at)shown.push(at);}).observe(root,{attributes:true,attributeFilter:['data-page']});
  },film);
  const read={pages:[],shots:[],acts:[]};
  for(let still=0;still<400;){
    // The last page may lead to a reload.
    const state=await filmState(page,film).catch(()=>null);
    const shown=await page.evaluate(()=>window.__filmPages||null).catch(()=>null),before=read.pages.length;
    if(shown)read.pages=shown;
    if(!state||state.held||state.state!=='playing')return read;
    if(read.pages.length===before)still++;else still=0;
    if(state.shot&&read.shots.at(-1)!==state.shot){read.shots.push(state.shot);await page.waitForTimeout(700);await onShot(state.shot,state);}
    if(until(state))return read;
    if(state.act){await perform(page,film,state,mobile);read.acts.push(state.act);continue;}
    if(mobile)await page.locator(film+' [data-film-next]').tap({timeout:12000}).catch(error=>{if(/hasTouch/.test(error.message))throw error;});
    else await page.keyboard.press('KeyE');
    await page.waitForTimeout(110);
  }
  throw Error(`${film} stands still on page ${read.pages.at(-1)}`);
}

/** Every page was on screen once, in order, none turned over by itself. */
export function assertRead({pages},least){
  assert(pages.length>=least,`only ${pages.length} pages`);
  assert.deepEqual(pages,pages.map((_,i)=>i));
}
