// The front page of the project and the pages of the game tell nobody what happens in it: no release notes, no
// names of the people one plays, no codes. node scripts/test-front-page.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const NOTES=/本版整理|歷次更新|前次發布|修正紀錄|更新紀錄/,TOLD=/張守恆|李承禮|周啟文|陳柏勳|林婉真|王世榮|趙志成|徐明哲|小滿|安妮|持刀|0217/;
let pages=0;
for(const p of ['README.md','prototype/index.html','prototype/saves.html']){
  if(!existsSync(new URL(p,root)))continue;pages++;
  const text=read(p).replace(/<script[\s\S]*?<\/script>/g,'');
  for(const [i,line] of text.split('\n').entries()){assert(!NOTES.test(line),`${p}:${i+1} carries release notes: ${line.slice(0,60)}`);assert(!TOLD.test(line),`${p}:${i+1} gives something away: ${line.slice(0,60)}`);}
}
assert(pages>=2);console.log(`PASS ${pages} public pages without release notes or spoilers`);
