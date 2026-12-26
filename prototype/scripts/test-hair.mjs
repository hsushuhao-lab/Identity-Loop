// Everybody has his own head of hair, as on his portrait: nobody wears another's, no lock hangs over the
// eyes (their lids end at .022), no skin shows between the locks, and nobody wears glasses his portrait does not have.
import assert from 'node:assert/strict';
import * as T from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const {STYLES,BARE,hairLocks,hairShell}=await import('../src/art/HairStyles.js'),{addStaff}=await import('../src/art/NightWitnesses.js'),{people}=await import('../src/story/NightInterviews.js'),{clinicStaff}=await import('../src/story/WardWitnesses.js');
const seen=new Map();
for(const id of Object.keys(STYLES)){
  const m=hairLocks(id),p=m.geometry.attributes.position,n=m.geometry.attributes.normal,v=new T.Vector3(),key=[...p.array.slice(0,300)].map(x=>x.toFixed(3)).join();
  assert(!seen.has(key),id+' wears the hair of '+seen.get(key));seen.set(key,id);assert(p.count<2600,id+': '+p.count);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);assert(Number.isFinite(v.lengthSq())&&Number.isFinite(n.getX(i)));
    assert(!(v.z<-.085&&Math.abs(v.x)<.050&&v.y<.022),`${id}: hair over the eyes at ${v.toArray().map(q=>q.toFixed(3))}`);assert(v.length()<.24,id+': a lock flies off');}
}
// Seen from every side above the hairline a ray to the head meets hair, or the crown of the one who is bald.
for(const id of Object.keys(STYLES)){const shell=new T.Mesh(hairShell(BARE.includes(id)),new T.MeshBasicMaterial({side:T.DoubleSide}));shell.updateMatrixWorld();const ray=new T.Raycaster();
  for(let a=0;a<24;a++)for(const up of [50,70,86]){const az=a*Math.PI/12,el=up*Math.PI/180,d=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));ray.set(d.clone().multiplyScalar(.6).add(new T.Vector3(0,.012,.006)),d.clone().negate());assert(ray.intersectObject(shell).length,`${id}: bare skin at ${a*15}°, ${up}° up`);}}
const cast=[...Object.values(people).map(([id,name,job,color])=>[id,name,job,color]),...Object.entries(clinicStaff).map(([id,p])=>[id,p.name,p.job,p.color]),['office','李承禮','',1],['monitor','劉志遠','',1],['bridge','陳柏勳','',1],['second','周啟文','',1],['mother','母親','',0x6d4650],['patrol','','',1],['salon','寶珠姨','',1]];
for(const [id,name,job,color] of cast){
  const zone={zoneGroup:new T.Group(),interactables:[],colliders:[]};addStaff(zone,[id,name,job,0,0,0,color],true);const root=zone.zoneGroup,find=n=>root.getObjectByName(n);
  assert(find('Witness_HairLocks'),id+' has no hair');assert(find('Witness_Yoke'),id+' has no shoulders');
  assert.equal(!!find('Witness_ReadingGlasses'),id==='outpatient',id+': glasses');
  // Whatever is lit by the colour of its corners must have them, or it is black.
  root.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())if(m.vertexColors)assert(o.geometry.attributes.color,`${id}: ${o.name} is black`);});
}
console.log(`PASS ${seen.size} heads of hair, each its own; ${cast.length} people with shoulders and nothing black`);process.exit(0);
