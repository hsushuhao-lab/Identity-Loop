import assert from 'node:assert/strict';
import { leads, verdict, register } from '../src/story/OpenCase.js';
let count=0;
for(const a of leads)for(const b of leads)for(const c of leads){
 const log={};
 for(const lead of [a,b,c])register(log,lead.id,0);
 assert.equal(verdict(log).ready,new Set([a.kind,b.kind,c.kind]).size===3);
 register(log,a.id,1);
 assert.equal(log[a.id],0);
 if(verdict(log).ready)count++;
}
assert(count>=6);
assert(!verdict({}).ready);
assert(!verdict({'promise:ticket':1,'ward:bed':0,'seat:keep':1}).ready);
console.log(count,'valid orders, duplicate interviews and isolation OK');
