// The player is told what to do next, never which kind of task it is.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url),files=['index.html','style.css','mobile.css','public/saves.html'];
const walk=folder=>{for(const entry of readdirSync(new URL(folder,root),{withFileTypes:true})){
  if(entry.isDirectory())walk(folder+entry.name+'/');else if(/\.(js|css)$/.test(entry.name))files.push(folder+entry.name);
}};
walk('src/');
const found=[];
for(const file of files){
  const text=readFileSync(new URL(file,root),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/<!--[\s\S]*?-->/g,'');
  text.split('\n').forEach((line,i)=>{
    const shown=line.replace(/(^|[^:'"`])\/\/.*$/,'$1');
    if(/主線|支線|主要任務|次要任務|選填任務|可選任務/.test(shown))found.push(`${file}:${i+1} ${line.trim().slice(0,90)}`);
  });
}
assert.deepEqual(found,[]);
assert(files.length>150);
console.log('PASS no task, choice or note is labelled as main or side ('+files.length+' files)');
