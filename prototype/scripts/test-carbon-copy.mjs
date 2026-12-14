import assert from 'node:assert/strict';
import {accounts, nextTrace, outcome, endings} from '../src/story/CarbonCopy.js';
import {chapter} from '../src/story/OpenCase.js';

for(const [role,a] of Object.entries(accounts)){
 const state={log:{},traces:[]};
 for(const id of a.ids){
   assert.equal(chapter(state.log,role).id,id);
   assert.equal(nextTrace(a,state),null);
   state.log[id]=1;
   assert.equal(nextTrace(a,state),state.traces.length);
   state.traces.push(false);
 }
 assert.equal(nextTrace(a,state),null);
 const resume={log:state.log,traces:[]};
 for(let i=0;i<3;i++){
   assert.equal(nextTrace(a,JSON.parse(JSON.stringify(resume))),i);
   resume.traces.push(true);
 }
}
const results=new Set();
for(const shared of [false,true])for(const recorded of [false,true])
 for(const signed of [false,true])for(const corrected of [false,true]){
   const id=outcome([shared,recorded,signed],corrected);
   assert(id==='bed'||endings[id]);
   if(!corrected)assert.equal(id,recorded?'intercept':'bed');
   else if(!signed)assert.equal(id,recorded?'expose':'erase');
   else assert.equal(id,shared&&recorded?'testify':'confess');
   results.add(id);
 }
assert.equal(results.size,6);
console.log('4 roles, early evidence and saved choices, 16 combinations, 6 endings OK');
