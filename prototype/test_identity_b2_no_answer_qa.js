import assert from 'node:assert/strict';
import { IdentityEnum, IDENTITY_PROFILES } from './src/core/IdentityManager.js';
import { DRAFTS, CANDIDATES } from './src/story/CaseNotes.js';
import { getIdentityRouteScene } from './src/story/IdentityRouteScenes.js';
import { reviewDossier } from './src/story/WardTape.js';
import { anonymousNarrative, maskIdentity } from './src/story/IdentityPrivacy.js';

// B2 hands over the evidence, never the answer. The four sheets are the same for
// whoever opens them, and nothing on that floor pairs a name with a job title.
const names=Object.values(IDENTITY_PROFILES).map(person=>person.name);
const titles=/總醫師|二線|支援/;
const sheets=DRAFTS.map(draft=>[draft.title,...draft.rows,draft.foot].join('\n'));
assert.equal(DRAFTS.length,4);
const printed=sheets.join('\n');
for(const person of CANDIDATES)assert(!printed.includes(person.id),'a sheet prints a whole employee number: '+person.id);
for(const prefix of ['MED-82','MED-87','MED-88','MED-89'])assert(printed.includes(prefix),prefix+' is on none of the sheets');
for(const line of printed.split('\n'))if(titles.test(line))for(const name of names)assert(!line.includes(name),'a name beside a job title: '+line);

let read=0;
for(const identity of Object.values(IdentityEnum)){
  maskIdentity(()=>identity);
  // The mask leaves the sheets alone: one blank among four names would point at the player.
  assert.equal(anonymousNarrative(sheets[0]),sheets[0],identity);
  for(const round of [1,2,3,4])for(const {speaker,text} of getIdentityRouteScene('B2',identity,{round}).flatMap(beat=>beat.lines)){
    read++;
    assert.doesNotMatch(text,/CURRENT SELF|我是[張李周陳]|你是[張李周陳]/,`${identity} round ${round}: ${speaker}：${text}`);
    for(const line of text.split('\n'))if(titles.test(line))for(const name of names)assert(!line.includes(name),`${identity} round ${round}: ${line}`);
  }
  const {body}=reviewDossier({currentIdentity:identity,evidence:{}});
  for(const name of names)assert(!body.includes(name),identity+': the review desk names a doctor');
}
maskIdentity(()=>null);
assert(read>100,'the whole basement was read, got '+read);
console.log('PASS B2 shows four sheets and does not auto-answer the current identity');
