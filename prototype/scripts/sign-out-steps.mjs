// Works the M9 sign-out screen the way a player does: real buttons, real tabs.
import assert from 'node:assert/strict';
import {IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {CATEGORIES,CANDIDATES,PLACES,SIGN_OUT_TEXT,candidate,judgePins,notesFor,pinProblem} from '../src/story/CaseNotes.js';

const press=(target,mobile)=>mobile?target.tap():target.click();

// Three notes from the list on screen that leave only this person.
async function evidenceFor(page,identity,mobile){
  const listed={};
  // A badge says something else every night, so what a note proves is read from tonight's list.
  const night=await page.evaluate(key=>{const m=window.__storyQA?.identityManager;return m?{runSave:m.runSave,metaSave:m.metaSave}:JSON.parse(localStorage.getItem(key));},IDENTITY_STORAGE_KEY);
  const written=notesFor({...night,currentIdentity:identity});
  for(const {id} of CATEGORIES){
    const ids=await page.locator(`.so-kind[data-kind="${id}"] .so-note`).evaluateAll(notes=>notes.map(note=>note.dataset.note));
    listed[id]=ids.map(name=>written.find(note=>note.id===name)).filter(note=>note?.fits.length&&!pinProblem(note));
    assert(ids.length&&ids.length<=2,'six notes at most, two of a kind');
    assert.equal(listed[id].length,ids.length,'a note that proves nothing under '+id);
  }
  for(const hand of listed.hand)for(const record of listed.record)for(const person of listed.person)
    if(judgePins({trueId:identity,name:identity,pins:{hand,record,person},round:2}).ok)return {hand,record,person};
  throw Error('tonight\'s notes do not prove '+identity);
}

/** The four names are offered bare, in any order, with nothing chosen. */
export async function checkCandidates(page){
  assert.equal(await page.locator('.sign-out input[type=radio]').count(),4,'M9 offers only four names');
  assert.equal(await page.locator('.sign-out input:checked').count(),0);
  assert.equal(await page.locator('.sign-out input:not([type=radio])').count(),0,'nothing to type');
  const cards=await page.locator('.so-card').allTextContents();
  assert.deepEqual([...cards].sort(),CANDIDATES.map(c=>c.name+c.id+SIGN_OUT_TEXT.out).sort(),'name and employee id, and the word that is hidden until he is ruled out');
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

/** Pins three notes for the doctor on duty, chooses `name` and opens the last question. */
export async function fillSignOut(page,name,{mobile=false}={}){
  await reachBoard(page,{mobile});
  const identity=await page.evaluate(key=>window.__storyQA?.identityManager.currentIdentity??JSON.parse(localStorage.getItem(key)).runSave.currentIdentity,IDENTITY_STORAGE_KEY);
  // Gaps are refused first, without a price.
  await press(page.locator('.so-sign'),mobile);
  assert.match(await page.locator('.so-status').innerText(),new RegExp(SIGN_OUT_TEXT.empty));
  assert.equal(await page.locator('.so-oath').count(),0);
  const evidence=await evidenceFor(page,identity,mobile);
  for(const {id} of CATEGORIES){
    const note=page.locator(`.so-note[data-note="${evidence[id].id}"]`);
    await press(note,mobile);
    assert.equal(await note.getAttribute('aria-pressed'),'true');
    // The words of the list, which follow the shift and the answers given in it.
    const words=await note.evaluate(button=>{const copy=button.cloneNode(true);copy.querySelector('small')?.remove();return copy.textContent.trim();});
    assert(words.length>4&&(await page.locator(`.so-slot[data-slot="${id}"]`).textContent()).includes(words),id+' is not pinned: '+words);
  }
  assert.equal(await page.locator('.so-note[aria-pressed="true"]').count(),3,'all three stay marked in the list');
  // With one of each pinned everybody else has gone dark.
  assert.deepEqual(await page.locator('.so-card[data-out="false"]').evaluateAll(cards=>cards.map(card=>card.dataset.person)),[identity]);
  await press(page.locator(`.so-card[data-person="${name}"]`),mobile);
  assert(await page.locator(`input[name="m9-name"][value="${name}"]`).isChecked());
  await press(page.locator('.so-sign'),mobile);
  assert.match(await page.locator('.so-oath').innerText(),new RegExp(`我是${candidate(name).name}。`));
  return evidence;
}

/** Signs. After a wrong name, reads the terminal's answer to the end. */
export async function confirmSignOut(page,{mobile=false}={}){
  await press(page.locator('.so-confirm'),mobile);
  const next=page.locator('.so-reply .so-next');
  const lines=[];
  while(await next.count()){
    lines.splice(0,Infinity,...await page.locator('.so-reply p span').allTextContents());
    assert(lines.length<=12,'the terminal does not stop');
    await press(next,mobile);
  }
  return lines;
}

export async function signOut(page,name,options={}){
  await fillSignOut(page,name,options);
  return confirmSignOut(page,options);
}
