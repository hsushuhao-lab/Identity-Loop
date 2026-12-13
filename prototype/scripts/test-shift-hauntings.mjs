import assert from 'node:assert/strict';
import {areaAt,drawHaunt} from '../src/art/ShiftHauntings.js';
const zone={planOrigin:72,roomAreas:[{id:'504',kind:'ward',rect:[64,-22,69,-16]}]};
const area=(x,z)=>areaAt(zone,'second_campus_5f',{x,z});
assert.equal(area(67,-19),'504');
assert.equal(area(82,7),'duty');
assert.equal(area(72,-3),'station');
assert.equal(areaAt({},'first_campus_2f',{x:3,z:1}),'er');
const draw=(identity='LI',time='18:00',evidence={},last='',r=0)=>drawHaunt('504',identity,time,evidence,last,r);
assert.equal(new Set(['LI','ZHOU','ZHANG','CHEN'].map(id=>draw(id))).size,4);
assert.notEqual(draw('LI','00:33',{},'',.32),draw('LI','18:00',{},'',.32));
assert.notEqual(draw('LI','00:33',{'promise:secret':true}),draw('LI','00:33',{'promise:watch':true}));
for(const r of [0,.23,.51,.73,.99]){
  const first=draw('ZHOU','03:00',{},'',r);
  assert.notEqual(first,draw('ZHOU','03:00',{},first,r));
}
console.log('PASS ward areas, four identities, clock, choices and no consecutive repeat');
