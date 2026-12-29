// Whoever sits at a table has his hands on it and his knees under it; whoever works at something does not reach into it. With the
// real models, bent as they are in the game, against every surface of the floor. node scripts/test-people-and-things.mjs [zone,zone…]
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import * as THREE from 'three';
import {realModels,realPeople} from './real-models.mjs';
import {bonesThrough,insideOf} from './people-in-things.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};await realModels();globalThis.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),0);
await realPeople(readdirSync(new URL('../public/assets/remaster/',import.meta.url)).filter(f=>/^(person-|guard)[\w-]*\.glb$/.test(f)).map(f=>f.replace('.glb','')));
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CREW}=await import('../src/art/HospitalCrew.js');
const V=THREE.Vector3,c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),scene=new THREE.Scene(),router=new WorldRouter(scene,c.camera,c);
const zones=process.argv[2]?.split(',')||Object.keys(CREW),wait=ms=>new Promise(r=>setTimeout(r,ms)),bad=[];let people=0,tables=0,deepest=0;
const somebody=o=>{for(let p=o;p;p=p.parent)if(/^(Crew_(?!Chair|Field|Blanket)|Sleeper|Lying|NightFolk_|NightWitness_|Person_)/.test(p.name))return true;return false;};
// What gives way under whoever sits on it, and how far.
const SOFT=/chair|sofa|seat|stool|bench(?!-sono)|row-|couch|cushion|Beds|kneeler/i,GIVES=.083,TOUCH=.017;
for(const zoneId of zones){
  const zone=router.loadZone(zoneId),away=new V(-90,1.6,-90);
  // A few breaths, so that whoever moves is met in more than one position.
  for(let i=0;i<10;i++){for(const one of zone.crew?.folk||[])one.tick(.1,{});for(const one of zone.folk||[])one.tick(.1,away,false);scene.updateMatrixWorld(true);await wait(1);}
  for(const step of [0,1.3]){
    if(step)for(const one of zone.crew?.folk||[])for(let i=0;i<13;i++)one.tick(.1,{});scene.updateMatrixWorld(true);
    const models=[];scene.traverse(o=>{if(/^Person_/.test(o.name)&&!/^Person_/.test(o.parent?.name)&&o.visible)models.push(o);});
    for(const model of models){
      const root=model.parent,who=zone.crew?.folk.find(f=>f.root===root)?.who||{},got=insideOf(scene,root,{skip:somebody,step:4});if(!got)continue;if(who.covered)continue;let name='';for(let p=root;p&&!name;p=p.parent)name=p.name;if(!step)people++;
      for(const [where,{n,depth}] of Object.entries(got.found)){
        const [part,thing]=where.split(' in '),sits=/^(leg|trunk)$/.test(part)&&SOFT.test(thing);if(!sits&&n>2)deepest=Math.max(deepest,Math.min(depth,TOUCH));
        if(n>2&&depth>(sits?GIVES:TOUCH))bad.push(`${zoneId} ${name}: ${part} ${(depth*100).toFixed(1)} cm in ${thing}`);
      }
      // Through and through: an arm or the head on both sides of something thin. (Shoulders and sleeves are looked at above.)
      for(const {line,who:thing} of bonesThrough(scene,root,{skip:somebody})||[])if(/Arm|Elbow|Wrist|Neck/.test(line.split('-')[0])&&!/_floor$|^Floor/.test(thing))bad.push(`${zoneId} ${name}: ${line} goes through ${thing}`);
      if(who.top!==undefined&&root.getObjectByName('WristL')){
        if(!step)tables++;const under=['seated','nap'].includes(who.pose);
        for(const n of 'LR'){const y=root.getObjectByName('Wrist'+n).getWorldPosition(new V()).y-who.top;assert(under?y<-.02:y>0&&y<.16,`${zoneId} ${who.id}: a hand ${(y*100).toFixed(1)} cm ${under?'from the lap under':'over'} the table`);}
      }
    }
  }
}
assert.deepEqual([...new Set(bad)],[]);if(!process.argv[2])assert(people>=95&&tables>=30,`${people} people, ${tables} at work`);
say(`PASS ${people} people bent as in the game: ${tables} at a table or at work, hands on it and never in it (${(deepest*100).toFixed(1)} cm at most), nobody through anything`);process.exit(0);
