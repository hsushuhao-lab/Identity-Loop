// Until a shift fails nobody says who the man with the knife is: a white coat, a mask, no face.
// The mask is on his model wherever the player meets him; only the failure film takes it off.
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
// 1. What is said. Everything he, the witnesses and the notes say during a shift.
const TELLS=/另(外)?一(位|個)(值班)?醫師|也是值班醫師|上一個(我|值班醫師)|我也簽過一個名字|多的那一行是我|這個名字我簽過/;
const files=dir=>readdirSync(new URL('../src/'+dir,import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>dir+f);
const quoted=text=>[...text.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map(m=>m[2]).filter(t=>/[\u4e00-\u9fff]/.test(t));
let lines=0;
for(const file of [...files('story/'),...files('story/script/'),...files('ui/')]){
  if(/endings\.js$|NarrativeV22|LinearAct1/.test(file))continue; // endings.js: the failure film itself; the others: the retired first draft
  for(const text of quoted(read(file).replace(/^\s*\/\/.*$/gm,''))){lines++;assert(!TELLS.test(text),file+' gives him away: '+text);}
}
const {SHARED}=await import('../src/story/script/endings.js');
for(const [id,{lines:said=[]}] of Object.entries(SHARED))if(id!=='3.0')for(const text of said)if(!/^（[^（）]*V3/.test(text)&&!/^（第 2 輪的/.test(text))assert(!TELLS.test(text),'shared.md '+id+' gives him away: '+text);
assert(SHARED['3.0'].lines.some(text=>text.includes('口罩底下是我的臉')));
// 2. What is seen.
const {buildKnifeStalker}=await import('../src/art/KnifeStalker.js');
const him=buildKnifeStalker(),mask=him.root.getObjectByName('Stalker_FaceMask'),face=him.root.getObjectByName('Stalker_Face');
assert(mask&&mask.parent===him.rig.head);him.root.updateMatrixWorld(true);
for(let i=0;i<30;i++)him.pose(1/30,{speed:2.4,mode:'chase',near:1.2});him.root.updateMatrixWorld(true);
const cloth=mask.getObjectByName('Stalker_MaskCloth'),ray=new THREE.Raycaster(),from=new THREE.Vector3(),to=new THREE.Vector3();
const first=(x,y)=>{from.set(x,y,-.6);to.set(x,y,0);him.rig.head.localToWorld(from);him.rig.head.localToWorld(to);ray.set(from,to.sub(from).normalize());return ray.intersectObjects([cloth,face],false)[0]?.object.name;};
let covered=0,bare=0;for(let x=-.045;x<=.0451;x+=.01)for(let y=-.075;y<=-.0149;y+=.01){covered++;if(first(x,y)!==cloth.name)bare++;}
assert(bare<=covered*.02,`${bare} of ${covered} places of nose and mouth show through`);
assert.equal(first(.032,.012),face.name,'the eyes are over the mask');
him.pose(1/30,{mode:'stand'});him.unmask(1);him.root.updateMatrixWorld(true);assert.equal(first(0,-.053),face.name,'the mouth is bare when the mask is down');
for(const file of [...files('art/'),...files('story/')])if(!/KnifeStalker\.js$/.test(file))assert.equal(/\.unmask\(/.test(read(file)),/PatientizationScene\.js$/.test(file),file);
console.log(`PASS ${lines} sentences keep his secret; masked in play, bare only in the failure film`);process.exit(0);
