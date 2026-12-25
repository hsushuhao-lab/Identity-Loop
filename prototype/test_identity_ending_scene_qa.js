import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
import {FILM_ASSETS} from './src/art/FilmKit.js';
import {buildIdentityGoodEnding,ENDING_CODAS} from './src/story/IdentityGoodEndingScene.js';
import {buildPatientizationScene} from './src/story/PatientizationScene.js';
import {buildClosingScene} from './src/story/ClosingScene.js';
import {PATIENT_KINDS,closingPages,goodEndingPages,patientPages} from './src/story/EndingScript.js';
import {disposeZoneArt} from './src/art/ArtResources.js';
// Every picture the four endings, the patient's night and the last night are told over,
// built from the shipped models; only drawing on canvases is recorded instead of drawn.
const written=[];
const paint=new Proxy({measureText:text=>({width:String(text).length*18})},{get:(o,key)=>o[key]||(key==='fillText'?text=>written.push(String(text)):()=>({addColorStop(){}})),set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,style:{},getContext:()=>paint})};
const original=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const b=readFileSync(new URL('./public'+url,import.meta.url));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
try{await preloadAssetNames([...FILM_ASSETS]);}finally{GLTFLoader.prototype.loadAsync=original;}

const flags=map=>id=>map[id];
const contexts=[{scars:0,left:3,round:1,flag:()=>undefined},
  {scars:4,left:0,round:4,flag:flags({ZHANG_M2_RECEIPT_SIGNED:'A',LI_ER0033_ORDER_ISSUED:'A',LI_M1_WRITEOFF_PRESIGNED:'A',LI_M4_EXECUTED_COUNTERSIGNED:'A',LI_ER2005_TAGOUT_SIGNED:'A',
    ZHOU_ORDER_DRAFT:'TORN',ZHOU_LAST_FRAME:'BOARD',CHEN_1F_KEY_STATUS:'AMENDED',CHEN_3F_CHAIN_CONCLUSION:'WRONG_PERSON',CHEN_2F_RECEIPT:'TRUE'})}];
const props={ZHANG:['ZHANG_DischargeSlip'],LI:['LI_Roster'],ZHOU:['ZHOU_Camera','ZHOU_GuardLog'],CHEN:['CHEN_WedgedKnife','CHEN_DeliverySlip']};
let shots=0;
/** Plays a film the way PageFilm does, without a screen. Returns what moved in which shot. */
function run(film,pages,name){
  const moved=[],place=()=>{film.scene.updateMatrixWorld(true);const all=[];film.scene.traverse(o=>{if(o.visible)all.push(...o.matrixWorld.elements);});return all;};
  let shot=null,time=0;
  const roll=seconds=>{for(let t=0;t<seconds;t+=.1){time+=.1;film.update(.1,{shot,time,still:false});}};
  for(const page of pages){
    if(page.black)continue;
    if(page.shot&&page.shot!==shot){
      assert(film.shots[page.shot],`${name}: no picture 「${page.shot}」 for ${page.text||page.act?.label}`);
      shot=page.shot;film.enter(shot);shots++;
      const view=film.shots[shot];for(const at of [view.from,view.to,view.look])assert(at.length===3&&at.every(Number.isFinite),name+' '+shot);
    }
    if(page.act)for(const p of page.act.kind==='tap'?[0,...Array(page.act.count).keys()]:[0,.5,1])film.act?.(page.act.id,p,page.act);
    const before=place();
    for(const mark of [page.mark].flat().filter(Boolean))film.mark(mark);
    roll(1);
    const after=place();if(before.length!==after.length||after.some((v,i)=>Math.abs(v-before[i])>1e-4))moved.push(shot);
    assert(after.every(Number.isFinite),`${name}: something flew off in ${shot}`);
  }
  return moved;
}
const signatures=new Set();
for(const identity of Object.keys(props))for(const context of contexts){
  const film=buildIdentityGoodEnding(identity,context),name=`${identity} ${context.scars?'worn':'clean'}`;
  assert.equal(film.scene.name,'IdentityGoodEnding_'+identity);
  for(const prop of props[identity])assert(film.scene.getObjectByName(prop),name+': '+prop);
  const pages=goodEndingPages(identity,context),moved=new Set(run(film,pages,name));
  assert(new Set(pages.map(page=>page.shot).filter(Boolean)).size>=5,name+': told in at least five pictures');
  assert(moved.size>=3,`${name}: only ${[...moved]} move`);
  signatures.add(JSON.stringify([Object.keys(film.shots),ENDING_CODAS[identity]]));
  disposeZoneArt(film.scene);assert.equal(film.scene.children.length,0);
}
assert.equal(signatures.size,4);
assert(!written.some(text=>/RECORD RESTORED|親見與轉述|分列/.test(text)),'the papers of the old endings are gone');
written.length=0;
for(const kind of PATIENT_KINDS){
  const film=buildPatientizationScene();assert(run(film,patientPages(kind,{signed:'LI'}),kind).length>=2,kind);
  if(kind==='signed'){const arm=[];film.scene.traverse(o=>{if(/Knife/i.test(o.name))arm.push(o);});assert(arm.length,'the knife in the evening');}
  disposeZoneArt(film.scene);
}
assert(!written.some(text=>/PATIENT|TEMPORARY|OVERWRITE/.test(text)),'nothing on the patient\'s papers is in English');
const last=buildClosingScene();assert(run(last,closingPages(),'M10').length>=4);disposeZoneArt(last.scene);
console.log(`PASS four endings, four ways into the patient's night and M10: ${shots} pictures built, lit and moved, papers in Chinese, scenes disposed`);
