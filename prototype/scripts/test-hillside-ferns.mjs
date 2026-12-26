// What grows on the slope outside the second building: every fern and bush is rooted in the ground, none
// hangs over it, none is drawn on the landing, and the whole slope is a few meshes. Headless.
import assert from 'node:assert/strict';
import * as T from 'three';
const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {buildHillsidePreview}=await import('../src/art/LandscapeArt.js');
const root=new T.Group();buildHillsidePreview(root);root.updateMatrixWorld(true);
const terrain=root.getObjectByName('Visible hillside terrain'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const ground=(x,y,z)=>{ray.set(new T.Vector3(x,y+3,z),down);const hit=ray.intersectObject(terrain,false)[0];return hit?hit.point.y:null;};
const patches=[];root.traverseVisible(o=>{if(o.name==='HillsidePlants')patches.push(o);assert(!/^ArtAsset\/(fern|shrub)/.test(o.name),'a plant was left over: '+o.name);});
let ferns=0,bushes=0,triangles=0,worst=0;
for(const patch of patches){
  const p=patch.geometry.attributes.position,roots=patch.userData.roots,lowest=roots.map(()=>9),highest=roots.map(()=>-9);triangles+=patch.geometry.index.count/3;
  for(let i=0;i<p.count;i++){let at=0,near=9;roots.forEach(([x,,z],k)=>{const d=Math.hypot(p.getX(i)-x,p.getZ(i)-z);if(d<near){near=d;at=k;}});lowest[at]=Math.min(lowest[at],p.getY(i));highest[at]=Math.max(highest[at],p.getY(i));}
  roots.forEach(([x,y,z,kind],k)=>{
    const g=ground(x,y,z);if(kind==='fern')ferns++;else bushes++;
    assert(z<=-17,`${kind} at ${x.toFixed(1)},${z.toFixed(1)} grows on the landing`);
    if(g===null)return;const gap=y-g;worst=Math.max(worst,Math.abs(gap));
    assert(Math.abs(gap)<.12,`${kind} at ${x.toFixed(1)},${z.toFixed(1)}: its root is ${gap.toFixed(2)} m from the ground`);
    assert(lowest[k]<=g+.05,`${kind} at ${x.toFixed(1)},${z.toFixed(1)} hangs ${(lowest[k]-g).toFixed(2)} m over the ground`);
    assert(highest[k]>g+.15,`${kind} at ${x.toFixed(1)},${z.toFixed(1)} is under the ground`);
  });
}
// The fern the first version of this check was written for: seated on the cut slope, to the millimetre.
const target=patches.flatMap(o=>o.userData.roots).find(([x,,z])=>Math.abs(x-51.92075)<.01&&Math.abs(z+17.11064)<.01);
assert(target,'Expected hillside fern was not rendered');assert(Math.abs(target[1]-ground(...target))<.002,'fern origin must meet the final terrain within 2 mm');
assert(ferns>30&&bushes>60,ferns+' ferns, '+bushes+' bushes');assert(patches.length<=24,patches.length+' patches');assert(triangles<70000,'the slope has '+triangles+' triangles');
console.log(`PASS ${ferns} ferns and ${bushes} bushes rooted in the slope (worst ${(worst*100).toFixed(1)} cm), ${patches.length} meshes, ${triangles} triangles`);process.exit(0);
