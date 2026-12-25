// Builds src/story/script/{ZHANG,LI,ZHOU,CHEN,shared}.js from docs/narrative-v3.
//   node scripts/build-story.mjs           write the files
//   node scripts/build-story.mjs --check   fail when a file no longer matches the scripts
//   … --docs <folder>                      read the scripts from somewhere else
// Nothing is written when a line of the scripts cannot be read.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROUTES, StoryError, parseRoute, parseShared } from './story/parse.mjs';
import { compileRoute } from './story/compile.mjs';

const other=process.argv.indexOf('--docs');
const docs=other>0?pathToFileURL(process.argv[other+1].replace(/\/?$/,'/')):new URL('../../docs/narrative-v3/',import.meta.url),out=new URL('../src/story/script/',import.meta.url);
const read=name=>readFileSync(new URL(name,docs),'utf8');
const banner=source=>`// 產生檔，不可手改。來源：docs/narrative-v3/${source}\n// 改稿後執行 node scripts/build-story.mjs\n`;
const line=value=>JSON.stringify(value);
const note=text=>'// '+text.replace(/\s+/g,' ').replace(/\*\//g,'* /');

function routeModule(route,steps){
  const rows=[];
  for(const [id,step] of Object.entries(steps)){
    rows.push(`  ${id}: { label: ${line(step.label)}, time: ${line(step.time)},${step.leave?` leave: ${line(step.leave)},`:''} beats: [`);
    for(const beat of step.beats){
      for(const text of beat.stage)rows.push('    '+note(text));
      const head={id:beat.id,goal:beat.goal,bind:beat.bind,...(beat.bindIn?{bindIn:beat.bindIn}:{}),...(beat.skipIn?{skipIn:beat.skipIn}:{})};
      rows.push(`    { ${Object.entries(head).map(([k,v])=>`${k}: ${line(v)}`).join(', ')}, play: [`);
      for(const item of beat.play)rows.push('      '+line(item)+',');
      rows.push('    ] },');
    }
    rows.push('  ] },');
  }
  return banner(`route-${route}.md`)+`export default {\n${rows.join('\n')}\n};\n`;
}

export function buildStory(source=read){
  const problems=[];
  const shared=parseShared(source('shared.md'));
  problems.push(...shared.problems);
  const parsed=Object.fromEntries(ROUTES.map(route=>[route,parseRoute(route,source(`route-${route}.md`))]));
  const previous=Object.values(parsed).map(p=>p.previous).find(Boolean);
  if(!previous||ROUTES.some(r=>!previous[r]))problems.push('找不到 `{上一輪那一件}` 的四線對照');
  const files={};
  for(const route of ROUTES){
    try{files[route+'.js']=routeModule(route,compileRoute(route,parsed[route],shared.data));}
    catch(error){if(!(error instanceof StoryError))throw error;problems.push(...error.problems);}
  }
  if(problems.length)throw new StoryError(problems);
  const {score:_score,...data}={...shared.data,previousSight:previous};
  files['shared.js']=banner('shared.md')+Object.entries(data).map(([key,value])=>`export const ${key} = ${JSON.stringify(value,null,1)};\n`).join('');
  return files;
}

if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
  try{
    const files=buildStory(),check=process.argv.includes('--check');
    mkdirSync(out,{recursive:true});
    const stale=[];
    for(const [name,text] of Object.entries(files)){
      let now='';try{now=readFileSync(new URL(name,out),'utf8');}catch{}
      if(now===text)continue;
      if(check)stale.push(name);else writeFileSync(new URL(name,out),text);
    }
    if(stale.length){console.error('與 docs/narrative-v3 不一致，請重跑 node scripts/build-story.mjs：'+stale.join('、'));process.exit(1);}
    console.log(check?'PASS story files match the scripts':'wrote '+Object.keys(files).join(' '));
  }catch(error){
    if(!(error instanceof StoryError))throw error;
    console.error(error.problems.length+' 個地方讀不懂，沒有寫出任何檔案：\n'+error.problems.join('\n'));process.exit(1);
  }
}
