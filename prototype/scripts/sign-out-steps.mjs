// Works the M9 sign-out screen the way a player does: real buttons, one field after the other.
import assert from 'node:assert/strict';
import {IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {CATEGORIES,CANDIDATES,OFFERED,PLACES,SIGN_OUT_TEXT,STAFF,candidate,clockAt,judgePins,notesFor,pinProblem} from '../src/story/CaseNotes.js';
import {GAPS,ODD_POINTS} from '../src/story/OddPoints.js';
import {verdictOf} from '../src/story/CoreDilemma.js';
import {ORDER_TEXT,orderAnswers} from '../src/story/BedOrders.js';
import {heardBy} from '../src/story/Xiaoman.js';

const press=(target,mobile)=>mobile?target.tap():target.click();
const truth=identity=>Object.fromEntries(GAPS.map(gap=>[gap,ODD_POINTS[identity].gaps[gap].items[0]]));
const FIELDS=['n0','n1','n2',...CATEGORIES.map(cat=>cat.id),...GAPS];
const field=id=>CATEGORIES.some(cat=>cat.id===id)?`.so-slot[data-slot="${id}"]`:`.so-box[data-box="${id}"]`;
const tonight=page=>page.evaluate(key=>{const m=window.__storyQA?.identityManager;return m?{runSave:m.runSave,metaSave:m.metaSave}:JSON.parse(localStorage.getItem(key));},IDENTITY_STORAGE_KEY);
const onDuty=page=>page.evaluate(key=>window.__storyQA?.identityManager.currentIdentity??JSON.parse(localStorage.getItem(key)).runSave.currentIdentity,IDENTITY_STORAGE_KEY);

// Everything the terminal offers, and the ways through it.
async function evidenceFor(page,identity,mobile){
  const listed={};
  // A badge says something else every night, so what a note proves is read from tonight's list.
  const night=await tonight(page);
  const written=notesFor({...night,currentIdentity:identity});
  for(const {id} of CATEGORIES){
    await press(page.locator(field(id)),mobile);
    const ids=await page.locator('.so-note').evaluateAll(notes=>notes.map(note=>note.dataset.note));
    assert(ids.length&&ids.length<=OFFERED,'four notes of a kind at most');
    listed[id]=ids.map(name=>written.find(note=>note.id===name));
    assert(listed[id].every(note=>note&&note.cat===id&&!note.scratched),'only what was written tonight');
  }
  for(const hand of listed.hand)for(const record of listed.record)for(const person of listed.person)
    if(!pinProblem(hand)&&judgePins({trueId:identity,name:candidate(identity).name,why:truth(identity),pins:{hand,record,person},round:2}).ok)return {hand,record,person};
  throw Error('tonight\'s notes do not prove '+identity);
}

/** Nobody is offered a list of names: characters to set one with, and the roll only when it is asked for. */
export async function checkCandidates(page){
  // The instructions lie on top the first time.
  await reachBoard(page);
  assert.equal(await page.locator('.sign-out input').count(),0,'nothing to tick and nothing to type');
  const shown=await page.locator('.sign-out').innerText();
  for(const {name} of CANDIDATES)assert(!shown.includes(name),'the terminal offers a name');
  for(const box of ['n0','n1','n2']){
    await press(page.locator(field(box)));
    const type=await page.locator('.so-tile').allTextContents();
    assert.deepEqual([...type].sort(),[...new Set(STAFF.map(name=>name[+box[1]]))].sort(),'the characters of everybody in the house');
  }
  await press(page.locator('.so-papers-open'));
  const roll=await page.locator('.so-roll li').allTextContents();
  assert.deepEqual([...roll].sort(),CANDIDATES.map(c=>c.name+c.id).sort(),'name and employee id, side by side');
  assert.equal(await page.locator('.so-draft').count(),4,'the four drafts from B2 can be read again');
  await press(page.locator('.so-papers-close'));
}

/** Closes the instructions and, on the last shift, puts the four people back at 02:17. */
export async function reachBoard(page,{mobile=false}={}){
  await page.locator('.sign-out').waitFor({timeout:60000});
  if(await page.locator('.sign-out').getAttribute('data-step')==='places'){
    for(const place of PLACES){
      await press(page.locator(`.so-tag[data-tag="${place.who}"]`),mobile);
      await press(page.locator(`[data-place="${place.id}"]`),mobile);
    }
    await press(page.locator('.so-place-done'),mobile);
    await press(page.locator('.so-next'),mobile);
  }
  if(await page.locator('.so-brief-close').count())await press(page.locator('.so-brief-close'),mobile);
}

/** Sets a name, character by character. */
export async function setName(page,name,{mobile=false}={}){
  const text=candidate(name)?.name||name;
  for(const [i,ch] of [...text].entries()){
    await press(page.locator(field('n'+i)),mobile);
    await press(page.locator(`.so-tile[data-tile="${ch}"]`),mobile);
    assert.equal(await page.locator(field('n'+i)).textContent(),ch);
  }
}
export async function setWhy(page,why,{mobile=false}={}){
  for(const gap of GAPS){
    await press(page.locator(field(gap)),mobile);
    await press(page.locator(`.so-tile[data-tile="${why[gap]}"]`),mobile);
    assert.equal(await page.locator(field(gap)).textContent(),why[gap]);
  }
}

/** Fills the slip for the doctor on duty, signed `name`, and presses 簽名. With the right name the last question opens. */
export async function fillSignOut(page,name,{mobile=false}={}){
  await reachBoard(page,{mobile});
  const identity=await onDuty(page);
  // Gaps are refused first, without a price.
  await press(page.locator('.so-sign'),mobile);
  assert.match(await page.locator('.so-status').innerText(),new RegExp(SIGN_OUT_TEXT.empty));
  assert.equal(await page.locator('.so-oath').count(),0);
  const before=await page.locator('.so-clock').textContent();
  const evidence=await evidenceFor(page,identity,mobile);
  await setName(page,name,{mobile});
  for(const {id} of CATEGORIES){
    await press(page.locator(field(id)),mobile);
    const note=page.locator(`.so-note[data-note="${evidence[id].id}"]`);
    // The words of the list, which follow the shift and the answers given in it.
    const words=await note.evaluate(button=>{const copy=button.cloneNode(true);copy.querySelector('small')?.remove();return copy.textContent.trim();});
    await press(note,mobile);
    assert(words.length>4&&(await page.locator(field(id)).textContent()).includes(words),id+' is not on the slip: '+words);
  }
  await setWhy(page,truth(identity),{mobile});
  for(const id of FIELDS)assert.equal(await page.locator(field(id)).evaluate(node=>node.dataset.filled),'true',id+' is empty');
  assert.equal(await page.locator('.so-clock').textContent(),before,'filling in costs no time');
  await press(page.locator('.so-sign'),mobile);
  if(name===identity)assert.match(await page.locator('.so-oath').innerText(),new RegExp(`我是${candidate(name).name}。`));
  return evidence;
}

/** What the right name is answered with: the question of the shift, the orders that fall, whoever promised to listen. */
async function answerTo(page){
  const night=await tonight(page),identity=await onDuty(page),name=candidate(identity).name,verdict=verdictOf({...night,currentIdentity:identity});
  return [...(verdict?[verdict]:[]),...(Object.keys(orderAnswers(night.runSave)).length?[ORDER_TEXT.cleared.replace('{姓名}',name)]:[]),...heardBy(night.runSave,name).map(line=>line.text)];
}
/** Signs. The right name closes the shift, and nothing is refused: []. With somebody else's name it goes on
    refusing until 04:09, and never says whose it should be; then the terminal's answer is read to the end. */
export async function confirmSignOut(page,{mobile=false}={}){
  let closing=null;
  if(await page.locator('.so-confirm').count()){closing=await answerTo(page);await press(page.locator('.so-confirm'),mobile);}
  else{
    const right=candidate(await onDuty(page)).name;
    for(let i=1;i<=9&&!await page.locator('.so-reply').count();i++){
      const said=await page.locator('.so-status').innerText();
      assert(said.includes('終端')&&!said.includes(right),'it says where it does not fit, not what would: '+said);
      assert.equal(await page.locator('.so-clock').textContent(),clockAt(i));
      await press(page.locator('.so-sign'),mobile);
    }
  }
  const next=page.locator('.so-reply .so-next');
  const lines=[];
  while(await next.count()){
    lines.splice(0,Infinity,...await page.locator('.so-reply p span').allTextContents());
    assert(lines.length<=12,'the terminal does not stop');
    await press(next,mobile);
  }
  if(closing){assert.deepEqual(lines,closing,'the shift is closed in its own words');return [];}
  return lines;
}

export async function signOut(page,name,options={}){
  await fillSignOut(page,name,options);
  return confirmSignOut(page,options);
}
