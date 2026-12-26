// Everybody speaks from where he is. A guard who sits downstairs all night does not talk in a room on the
// second floor, and somebody at the other end of a line is called so (・電話, ・分機, ・對講機); a paper of his may lie anywhere.
import assert from 'node:assert/strict';
import {ROUTE_STEPS} from '../src/story/IdentityRoutes.js';
import {people} from '../src/story/NightInterviews.js';
const HOME={趙志成:['second_campus_1f'],王世榮:['first_campus_1f'],林婉真:['first_campus_4f'],急診護理師:['first_campus_2f'],檢傷護理師:['first_campus_2f'],劉志遠:['first_campus_2f'],
  二院護理師:['second_campus_5f'],謝玉琴:['first_campus_3f','first_campus_8f'],'408C 病人':['first_campus_4f'],'504B 病人':['second_campus_5f'],
  // The step called M5 begins on the second floor of the second building: rooms 201 and 202, where he sits.
  休班警衛:['M5']};
const bad=[];let said=0;
for(const route of ['ZHANG','LI','ZHOU','CHEN']){
  const script=(await import(`../src/story/script/${route}.js`)).default,steps=script[route]||script;
  for(const [step,{beats=[]}] of Object.entries(steps))for(const beat of beats){
    const walk=list=>{for(const page of list){
      if(page.who){const [name,line]=page.who.split('・');if(HOME[name]){said++;const zone=ROUTE_STEPS[step].zoneId,there=HOME[name].includes(zone)||HOME[name].includes(step);
        if(!there&&!/^(電話|分機|對講機|報修單)$/.test(line||''))bad.push(`${route} ${step} [${beat.goal}] ${page.who}: ${page.text.slice(0,24)}`);}}
      for(const option of page.choice?.options||[])walk(option.then||[]);
    }};
    walk(beat.play||[]);
  }
}
assert.deepEqual(bad,[]);assert(said>150,said+' lines');
assert.equal(people.second_campus_1f[1],'趙志成');assert(!Object.entries(people).some(([zone,p])=>p[1]==='趙志成'&&zone!=='second_campus_1f'));
console.log(`PASS ${said} lines, each spoken where that person is or over a line`);
