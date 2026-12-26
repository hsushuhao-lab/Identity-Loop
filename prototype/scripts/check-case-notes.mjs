// Compares src/story/CaseNotes.js with docs/narrative-v3/shared.md, character for
// character: the notes and who they fit (1.3), the four drafts, the instructions and
// the candidates (1.2). The other sign-out wording must still appear there (or in
// revision-notes.md, section 4), and the wording of later shifts (textByRound) there
// or in the route file. The note table at the end of each route-*.md is compared too;
// its shorter source label wins over shared.md.
// Prints every difference and exits 1.
//   node scripts/check-case-notes.mjs [path to shared.md]
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {CASE_NOTES,CANDIDATES,NOTE_FLAGS,DRAFTS,SIGN_OUT_TEXT,POSITION_PHRASES,WRONG_NAME_LINES,PLACES,CATEGORIES} from '../src/story/CaseNotes.js';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {ODD_POINTS} from '../src/story/OddPoints.js';
import {STATUS_TEXT} from '../src/story/CaseStatus.js';

const file=process.argv[2]||fileURLToPath(new URL('../../docs/narrative-v3/shared.md',import.meta.url));
const doc=readFileSync(file,'utf8');
const rules=readFileSync(new URL('../../docs/narrative-v3/revision-notes.md',import.meta.url),'utf8');
const problems=[];
const letters={張:'Z',李:'L',周:'W',陳:'C'};
const all=CANDIDATES.map(c=>c.key).join('');

function fitsOf(cell,badge){
  if(badge)return '';                       // 那個名字以外的三人: worked out when it is written down
  if(cell==='四人')return all;
  if(cell.startsWith('無'))return '';
  const keys=cell.split('、').map(name=>letters[name]);
  if(keys.some(key=>!key))return null;
  return [...all].filter(key=>keys.includes(key)).join('');
}

const section=doc.split(/^### 1\.3 .*$/m)[1]?.split(/^## /m)[0];
if(!section){console.error('shared.md has no section 1.3');process.exit(1);}
const tables={};
let route=null;
for(const line of section.split('\n')){
  const head=line.match(/^\*\*([A-Z]+)\*\*\s*$/);
  if(head){route=head[1];tables[route]=[];continue;}
  if(!route||!line.startsWith('|'))continue;
  const cells=line.split('|').slice(1,-1).map(cell=>cell.trim());
  if(cells[0]==='類'||/^-+$/.test(cells[0]))continue;
  if(cells.length!==5){problems.push(`${route}: 欄數不是 5：${line}`);continue;}
  const when=cells[2].match(/^(.*)（([^（）]*才有)）$/);
  const badge=cells[2].includes('{偏旁}');
  tables[route].push({cat:cells[0],source:cells[1],text:when?when[1]:cells[2],when:when?when[2]:null,fits:fitsOf(cells[3],badge),fitsCell:cells[3],at:cells[4]});
}

// The writers' own tables: same text and fits, chapter column free.
const routeRows={},routeText={};
for(const identity of Object.keys(CASE_NOTES)){
  let text='';
  try{text=readFileSync(new URL(`../../docs/narrative-v3/route-${identity}.md`,import.meta.url),'utf8');}catch{/* not written yet */}
  routeText[identity]=text;
  routeRows[identity]=text.split('\n').filter(line=>/^\| *(手|紀錄|人) *\|/.test(line)).map(line=>line.split('|').slice(1,-1).map(cell=>cell.trim())).filter(cells=>cells.length>=5)
    .map(([cat,source,body,fitsCell])=>({cat,source,fitsCell,text:body.replace(/（[^（）]*才有[^（）]*）$/,'').replace(/(名牌刮得只剩一個「)[^」]+/,'$1{偏旁}')}));
  if(!routeRows[identity].length)console.warn(`route-${identity}.md 沒有筆記落點表，略過`);
}

const label=Object.fromEntries(CATEGORIES.map(cat=>[cat.id,cat.label]));
for(const identity of new Set([...Object.keys(tables),...Object.keys(CASE_NOTES)])){
  const rows=tables[identity]||[],notes=[...(CASE_NOTES[identity]||[])];
  for(const row of rows){
    const key=`${identity}｜${row.cat}｜${row.source}｜${row.text}`;
    if(row.fits===null)problems.push(`${key}\n    看不懂「對得上」：${row.fitsCell}`);
    const index=notes.findIndex(note=>label[note.cat]===row.cat&&note.text===row.text&&
      (note.source===row.source||routeRows[identity].some(own=>own.text===row.text&&own.source===note.source)));
    if(index<0){problems.push(`文件有、程式沒有（或文字不同）：${key}`);continue;}
    const [note]=notes.splice(index,1);
    const differ=(name,want,have)=>{if(want!==have)problems.push(`${note.id}\n    ${name}：文件「${want}」，程式「${have}」`);};
    differ('對得上',row.fits,note.fits.join(''));
    differ('落點',row.at,note.at);
    differ('條件',row.when,note.needsFlag?NOTE_FLAGS[note.needsFlag]:null);
  }
  for(const note of notes)problems.push(`程式有、文件沒有（或文字不同）：${identity}｜${label[note.cat]}｜${note.source}｜${note.text}`);
  for(const own of routeRows[identity]){
    const note=(CASE_NOTES[identity]||[]).find(item=>label[item.cat]===own.cat&&item.source===own.source&&item.text===own.text);
    if(!note){problems.push(`route-${identity}.md 有、程式沒有（或文字不同）：${own.cat}｜${own.source}｜${own.text}`);continue;}
    const badge=own.text.includes('{偏旁}'),want=fitsOf(own.fitsCell.replace(/（.*$/,''),badge);
    if(want!==note.fits.join(''))problems.push(`${note.id}\n    route-${identity}.md 對得上「${own.fitsCell}」，程式「${note.fits.join('')}」`);
  }
  for(const note of CASE_NOTES[identity]||[])if(note.step!==null&&!IDENTITY_ROUTES[identity]?.includes(note.step))
    problems.push(`${note.id}: 路線裡沒有步驟 ${note.step}`);
}
const ids=Object.values(CASE_NOTES).flat().map(note=>note.id);
if(new Set(ids).size!==ids.length)problems.push('筆記 id 重複');

// 1.2: the four drafts, line by line and in order.
const screen=doc.split(/^### 1\.2 .*$/m)[1]?.split(/^### /m)[0]||'';
const blocks=screen.split(/^\*\*(?=[甲乙丙丁]　)/m).slice(1);
const docDrafts=blocks.map(block=>{
  const [head,...rest]=block.split('\n');
  const [,key,title]=head.match(/^(.)　(.*)\*\*\s*$/)||[];
  const rows=[];let foot='';
  for(const line of rest){
    if(!line.startsWith('- ')){if(rows.length)break;continue;}
    const text=line.slice(2).trim();
    if(text.startsWith('頁尾：'))foot=text.slice(3);else rows.push(text.replace(/^「(.*)」$/,'$1'));
  }
  return {key,title,rows,foot};
});
const same=(name,want,have)=>{if(want!==have)problems.push(`${name}：文件「${want??'沒有'}」，程式「${have??'沒有'}」`);};
same('底稿份數',docDrafts.length,DRAFTS.length);
for(const want of docDrafts){
  const have=DRAFTS.find(draft=>draft.key===want.key);
  if(!have){problems.push(`程式少了底稿${want.key}`);continue;}
  same(`底稿${want.key} 標題`,want.title,have.title);
  same(`底稿${want.key} 頁尾`,want.foot,have.foot);
  for(let i=0;i<Math.max(want.rows.length,have.rows.length);i++)same(`底稿${want.key} 第 ${i+1} 行`,want.rows[i],have.rows[i]);
}
const brief=(screen.match(/^說明.*\n((?:> .*\n)+)/m)?.[1]||'').split('\n').filter(Boolean).map(line=>line.slice(2).trim());
for(let i=0;i<Math.max(brief.length,SIGN_OUT_TEXT.brief.length);i++)same(`說明第 ${i+1} 行`,brief[i],SIGN_OUT_TEXT.brief[i]);
const people=[...screen.matchAll(/^\| *([^|]+?) *\| *(MED-\d+) *\|$/gm)].map(match=>match[1]+' '+match[2]).join('、');
same('候選人',people,CANDIDATES.map(c=>c.name+' '+c.id).join('、'));

for(const [identity,notes] of Object.entries(CASE_NOTES))for(const note of notes)for(const [round,text] of Object.entries(note.textByRound||{})){
  if(!['2','3','4'].includes(round))problems.push(`${note.id}: textByRound 沒有第 ${round} 輪`);
  if(!doc.includes(text)&&!routeText[identity].includes(text))problems.push(`${note.id} 第 ${round} 輪的文字在文件裡找不到：${text}`);
}

// Everything else is wording: it must still be somewhere in the document.
const strings=value=>typeof value==='string'?[value]:Array.isArray(value)?value.flatMap(strings):value&&typeof value==='object'?Object.values(value).flatMap(strings):[];
for(const text of strings([STATUS_TEXT,Object.values(ODD_POINTS).map(o=>[o.ask,o.facts.map(f=>f.text),Object.values(o.gaps)]),SIGN_OUT_TEXT,POSITION_PHRASES,WRONG_NAME_LINES,PLACES.map(p=>p.label),CANDIDATES.map(c=>[c.name,c.id])]))
  if(text&&!doc.includes(text)&&!rules.includes(text))problems.push(`文件裡找不到這句：${text}`);

const counts=Object.entries(tables).map(([identity,rows])=>`${identity} ${rows.length}`).join('、');
if(problems.length){
  console.error(`CaseNotes 與 shared.md 不一致，共 ${problems.length} 處：`);
  for(const problem of problems)console.error('- '+problem);
  process.exitCode=1;
}else console.log(`PASS CaseNotes 與 shared.md 1.3 逐字一致（${counts}）`);
