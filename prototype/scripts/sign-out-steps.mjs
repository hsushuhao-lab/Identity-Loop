// Works the M9 sign-out screen the way a player does: real buttons, one question after the other.
import assert from 'node:assert/strict';
import {IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {CANDIDATES,PLACES,SIGN_OUT_TEXT,WRONG_NAME_LINES,candidate,clockAt,notesFor,proofNotes,stillPossible} from '../src/story/CaseNotes.js';
import {ODD_POINTS} from '../src/story/OddPoints.js';
import {verdictOf} from '../src/story/CoreDilemma.js';
import {ORDER_TEXT,orderAnswers} from '../src/story/BedOrders.js';
import {heardBy} from '../src/story/Xiaoman.js';

const press=(target,mobile)=>mobile?target.tap():target.click();
const choice=(page,value)=>page.locator(`.so-choice[data-value="${value}"]`);
const placeOf=who=>PLACES.find(place=>place.who===candidate(who).key);
const tonight=page=>page.evaluate(key=>{const m=window.__storyQA?.identityManager;return m?{runSave:m.runSave,metaSave:m.metaSave}:JSON.parse(localStorage.getItem(key));},IDENTITY_STORAGE_KEY);
const onDuty=page=>page.evaluate(key=>window.__storyQA?.identityManager.currentIdentity??JSON.parse(localStorage.getItem(key)).runSave.currentIdentity,IDENTITY_STORAGE_KEY);
const step=page=>page.locator('.sign-out').getAttribute('data-step');

/** The terminal is there and asks its first question; nothing lies on top of it. */
export async function reachBoard(page){
  await page.locator('.sign-out').waitFor({timeout:60000});
  assert.equal(await page.locator('.so-sheet').count(),0,'something has to be closed first');
}
/** One question, at most four answers, nothing to type, no name in sight, and three notes that are tonight's. */
export async function checkCandidates(page){
  await reachBoard(page);
  assert.equal(await page.locator('.sign-out input,.sign-out textarea,.sign-out select').count(),0,'nothing to tick and nothing to type');
  assert.equal(await step(page),'where');
  assert.equal(await page.locator('.so-choice').count(),4,'one question with four places');
  assert.match(await page.locator('.so-ask').innerText(),new RegExp(SIGN_OUT_TEXT.where));
  const shown=await page.locator('.sign-out').innerText(),night=await tonight(page),identity=await onDuty(page),closed=(night.metaSave.completedGoodEnds||[]).filter(id=>id!==identity);
  for(const {name,identity:who} of CANDIDATES)if(!closed.includes(who))assert(!shown.includes(name),'the terminal offers a name');
  const view={...night,currentIdentity:identity},proof=proofNotes(view),cards=await page.locator('.so-note').evaluateAll(notes=>notes.map(note=>note.dataset.note));
  assert.deepEqual(cards,proof.map(note=>note.id));assert(cards.length===3&&cards.every(id=>notesFor(view).some(note=>note.id===id&&!note.scratched)),'three notes, found tonight');
  assert.deepEqual(stillPossible(Object.fromEntries(proof.map(note=>[note.cat,note]))),[candidate(identity).key]);
  await press(page.locator('.so-papers-open'));
  const roll=await page.locator('.so-roll li').allTextContents();
  assert.deepEqual([...roll].sort(),CANDIDATES.map(c=>c.name+c.id).sort(),'name and employee id, side by side');
  assert.equal(await page.locator('.so-draft').count(),4,'the four drafts from B2 can be read again');
  await press(page.locator('.so-papers-close'));
}

/** Answers for the doctor on duty. name is that doctor: two presses, and the oath lies there with the name in it. Another
    name: the place of that person, refused, and insisted on. Returns the three notes that lay beside the questions. */
export async function fillSignOut(page,name,{mobile=false}={}){
  await reachBoard(page);
  const identity=await onDuty(page),night=await tonight(page),proof=proofNotes({...night,currentIdentity:identity}),me=candidate(identity);
  if(name!==identity){
    const person=candidate(name);
    await press(choice(page,placeOf(name).id),mobile);
    const said=await page.locator('.so-status').innerText();
    assert(said.includes('終端')&&said.includes(WRONG_NAME_LINES[person.key][1]),'it says what speaks against it: '+said);
    assert(!said.includes(me.name)&&!said.includes(placeOf(identity).label),'and not what would be right: '+said);
    assert.equal(await choice(page,placeOf(name).id).isDisabled(),true,'crossed out');
    assert.equal(await step(page),'where','only this question is asked again');
    await press(page.locator('.so-insist'),mobile);
    assert.match(await page.locator('.so-oath').innerText(),new RegExp(`我是${person.name}。`));
    return proof;
  }
  if(await step(page)==='where'){
    await press(choice(page,placeOf(identity).id),mobile);
    assert((await page.locator('.so-status').innerText()).includes(me.name),'the terminal prints the name by itself');
    assert.equal(await page.locator('.so-slip dd[data-field="姓名"]').innerText(),me.name);
  }
  const odd=ODD_POINTS[identity];
  if(await step(page)==='why'){
    assert.equal(await page.locator('.so-choice').count(),3);
    assert.match(await page.locator('.so-ask').innerText(),new RegExp(odd.ask.replace('？','')));
    // One wrong reason on the way: it is answered, crossed out, and costs nothing but a minute.
    const wrong=odd.answers[1],before=(await tonight(page)).runSave.signOut.failedPins;
    await press(choice(page,wrong.text),mobile);
    assert((await page.locator('.so-status').innerText()).includes(wrong.reply));
    assert.equal(await page.locator('.so-clock').textContent(),clockAt(before+1));
    assert.equal(await page.locator('.so-slip dd[data-field="姓名"]').innerText(),me.name,'what was right stays');
    await press(choice(page,odd.answers[0].text),mobile);
  }else await press(page.locator('.so-sign'),mobile);
  const oath=await page.locator('.so-oath').innerText();
  assert(oath.includes(`我是${me.name}。`)&&oath.includes(odd.answers[0].text),oath);
  return proof;
}

/** What the right name is answered with: the question of the shift, the orders that fall, whoever promised to listen. */
async function answerTo(page){
  const night=await tonight(page),identity=await onDuty(page),name=candidate(identity).name,verdict=verdictOf({...night,currentIdentity:identity});
  return [...(verdict?[verdict]:[]),...(Object.keys(orderAnswers(night.runSave)).length?[ORDER_TEXT.cleared.replace('{姓名}',name)]:[]),...heardBy(night.runSave,name).map(line=>line.text)];
}
/** Signs what lies there. The right name closes the shift, and nothing is refused: []. Somebody else's name:
    the terminal's answer is read to the end, and never says whose it should have been. */
export async function confirmSignOut(page,{mobile=false}={}){
  const me=candidate(await onDuty(page)).name,right=(await page.locator('.so-oath').innerText()).includes(`我是${me}。`),closing=right?await answerTo(page):null;
  await press(page.locator('.so-confirm'),mobile);
  const next=page.locator('.so-reply .so-next'),lines=[];
  while(await next.count()){
    lines.splice(0,Infinity,...await page.locator('.so-reply p span').allTextContents());
    assert(lines.length<=12,'the terminal does not stop');
    await press(next,mobile);
  }
  if(right){assert.deepEqual(lines,closing,'the shift is closed in its own words');return [];}
  assert(!lines.join('').includes(me),'it says that it does not fit, not what would');
  return lines;
}

export async function signOut(page,name,options={}){
  await fillSignOut(page,name,options);
  return confirmSignOut(page,options);
}
