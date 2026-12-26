// Keeps src/story/script/endings.js and docs/narrative-v3/shared.md word for word the same.
//
//   node scripts/check-shared-text.mjs            compare; prints every difference, exits 1
//   node scripts/check-shared-text.mjs --write    copy the document's text into the module
//
// Only spoken lines, marked conditions and tables are taken. The writers' notes to
// the team stay in the document. After --write, run scripts/test-endings.mjs: it
// fails when a changed sentence was one the staging or a condition depended on.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const MODULE=fileURLToPath(new URL('../src/story/script/endings.js',import.meta.url));
const DOCUMENT=fileURLToPath(new URL('../../docs/narrative-v3/shared.md',import.meta.url));
const SECTIONS=['2','3.0','3.1','3.2','4','4.1','4.2','4.3','4.4','5','6.1','6.2','6.3','6.4','6.5','6.6','7.1'];

/** The text of one numbered section, up to the next heading of any level. */
function sectionOf(doc,id){
  const lines=doc.split('\n');
  const start=lines.findIndex(line=>new RegExp('^#{2,3} '+id.replace('.','\\.')+'(?:[.、　 ]|$)').test(line));
  if(start<0)return null;
  const end=lines.findIndex((line,i)=>i>start&&/^(#{2,3} |---\s*$)/.test(line));
  return lines.slice(start+1,end<0?undefined:end);
}

const SPOKEN=/^(（[^（）]+）.|［.+］|〔.+〕|若 .+：$|- .+|[^：「」，。（]{1,12}(?:（[^（）]+）)?：「)/;
/** A whole line in brackets is a stage direction, or a writers' note when it explains something. */
const isDirection=line=>/^（[^（）]*(?:（[^（）]*）[^（）]*)*）$/.test(line);
const isNote=line=>isDirection(line)&&/V3|舊稿|見 |路線表/.test(line);

export function readShared(doc){
  const out={};
  for(const id of SECTIONS){
    const body=sectionOf(doc,id);
    if(!body)throw new Error('shared.md 沒有第 '+id+' 節');
    const lines=[],tables=[];let table=null;
    for(const raw of body){
      const line=raw.replace(/^[　 ]+|\s+$/g,'');
      if(line.startsWith('|')){
        const cells=line.split('|').slice(1,-1).map(cell=>cell.trim());
        if(cells.every(cell=>/^:?-+:?$/.test(cell)))continue;
        if(!table)tables.push(table=[]);
        table.push(cells);
        continue;
      }
      table=null;
      if(!line||isNote(line))continue;
      const heading=line.match(/^\*\*([^*]+)\*\*(.*)$/);
      // A bold lead-in names the lines under it; the note that follows it on the same line is not kept.
      if(heading){lines.push('＃'+heading[1]);continue;}
      if(SPOKEN.test(line)||isDirection(line))lines.push(line);
    }
    out[id]={...(lines.length?{lines}:{}),...(tables.length?{tables}:{})};
  }
  return out;
}

function moduleText(shared){
  const body=Object.entries(shared).map(([id,{lines,tables}])=>{
    const parts=[];
    if(lines)parts.push('    lines:[\n'+lines.map(line=>'      '+JSON.stringify(line)).join(',\n')+'\n    ]');
    if(tables)parts.push('    tables:[\n'+tables.map(rows=>'      [\n'+rows.map(row=>'        '+JSON.stringify(row)).join(',\n')+'\n      ]').join(',\n')+'\n    ]');
    return '  '+JSON.stringify(id)+':{\n'+parts.join(',\n')+'\n  }';
  }).join(',\n');
  return `// The shared text of the four routes: docs/narrative-v3/shared.md sections 2 to 7.1.
// Written by \`node scripts/check-shared-text.mjs --write\`. Edit the document, not this file.
// How the lines become pages, conditions and staging is in ../EndingScript.js.
export const SHARED=Object.freeze({
${body}
});
`;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const shared=readShared(readFileSync(DOCUMENT,'utf8'));
  if(process.argv.includes('--write')){
    writeFileSync(MODULE,moduleText(shared));
    console.log('endings.js 已更新');
  }
  const problems=[];
  const module=existsSync(MODULE)?(await import('../src/story/script/endings.js?'+Date.now())).SHARED:{};
  for(const id of new Set([...Object.keys(shared),...Object.keys(module)])){
    const flat=section=>[...(section?.lines||[]),...(section?.tables||[]).flat().map(row=>row.join('｜'))];
    const want=flat(shared[id]),have=flat(module[id]);
    for(let i=0;i<Math.max(want.length,have.length);i++)
      if(want[i]!==have[i])problems.push(`第 ${id} 節第 ${i+1} 行\n    文件：${want[i]??'（沒有）'}\n    程式：${have[i]??'（沒有）'}`);
  }
  if(!problems.length){
    // Single sentences quoted inside the document's prose, kept as constants by the script module.
    const doc=readFileSync(DOCUMENT,'utf8');
    const {QUOTED}=await import('../src/story/EndingScript.js');
    for(const [name,text] of Object.entries(QUOTED))if(!doc.includes(text))problems.push(`文件裡找不到這句（EndingScript.js 的 ${name}）：${text}`);
  }
  if(problems.length){
    console.error(`endings.js 與 shared.md 不一致，共 ${problems.length} 處：`);
    for(const problem of problems)console.error('- '+problem);
    process.exitCode=1;
  }else console.log(`PASS endings.js 與 shared.md 逐字一致（${Object.keys(shared).length} 節）`);
}
