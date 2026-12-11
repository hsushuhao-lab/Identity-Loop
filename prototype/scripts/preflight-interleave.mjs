import {preview} from 'vite';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const root='qa-results/callback-inspection';
const arg=process.argv[2],site=arg?.startsWith('https://')?arg:null;
const servers=[],cases=site?[process.argv[3]||'live']:arg==='--wheelchair'?['chair-before','chair-after']:arg==='--release'?['baseline','release']:arg==='--final'?['reference','final']:['before','after'];
const urls=site?[site]:['http://127.0.0.1:4288/','http://127.0.0.1:4289/'];
try{
  if(!site)for(const [i,outDir] of [arg==='--wheelchair'?'qa-results/wheelchair-play/reference/prototype/dist':root+'/before/prototype/dist','dist'].entries()){
    servers.push(await preview({configFile:false,base:'./',build:{outDir},preview:{host:'127.0.0.1',port:4288+i,strictPort:true}}));
  }
  const orders=['forward','ZHANG','ZHOU','reverse'];
  for(const [round,order] of orders.entries()){
    for(const name of round%2?[...cases].reverse():cases){
      const output=root+'/timing/'+name;
      await mkdir(output,{recursive:true});
      const child=spawn(process.execPath,['scripts/measure-first-frame.mjs',output+'/'+order+'.json',urls[cases.indexOf(name)],'matrix',order],{stdio:'inherit'});
      const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
      if(code!==0)throw Error(name+' '+order+' failed with '+code);
    }
  }
}finally{for(const server of servers)await server.close();}
