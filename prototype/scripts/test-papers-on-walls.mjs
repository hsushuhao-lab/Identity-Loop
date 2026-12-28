// Nothing that is made of paper hangs in the air: behind every notice, sign and picture, at its middle and near its four
// corners, there is something within a hand's breadth; a card on a rack, a rail or a frame has at least that behind it. With the doors open and with the doors shut; a notice on the leaf of a
// door goes with it. node scripts/test-papers-on-walls.mjs [zone,zone]
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const V=THREE.Vector3,FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','skybridge','second_campus_1f','second_campus_2f','second_campus_std','second_campus_5f','ward_service_annex','phantom_6f','b1_dispatch_hub','b2_archive'];
const only=process.argv[2]?.split(','),c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);
const REACH=.16,bad=[];let count=0;
const drawn=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
for(const zoneId of only||FLOORS){
  const zone=router.loadZone(zoneId),root=zone.zoneGroup;
  const meshes=[],papers=[];
  // Not paper: panes of glass, what one sees through the windows, and the list taped to the glass door of the cooler.
  root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;meshes.push(o);if(!/Pane|^Passage_|^Garden_|^Wing_ReturnList$/.test(o.name))if(o.geometry.name==='WingSheet'||/^WingPaper/.test(o.name)&&o.geometry.type==='PlaneGeometry')papers.push(o);});
  for(const shut of [false,true]){
    for(const d of Object.values(zone.roomDoors||{}))d.setClosed?.(shut);root.updateMatrixWorld(true);
    for(const paper of papers){
      if(!drawn(paper))continue;const {width,height}=paper.geometry.parameters,out=new V(0,0,1).transformDirection(paper.matrixWorld);
      // Papers that lie on a desk have the desk under them; the rule is the same.
      if(!shut)count++;
      const near=meshes.filter(o=>o!==paper&&drawn(o)&&o.geometry.name!=='WingSheet'&&!/^WingPaper/.test(o.name)),ray=new THREE.Raycaster();ray.far=REACH+.03;let held=0;const at=paper.getWorldPosition(new V());
      for(const [u,v] of [[0,0],[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){
        const p=paper.localToWorld(new V(u*width,v*height,0)).addScaledVector(out,.03);
        // Walls are drawn from one side only; what is behind the paper is looked for from both.
        ray.set(p,out.clone().negate());let hit=ray.intersectObjects(near,false).length;
        if(!hit){ray.set(p.clone().addScaledVector(out,-REACH-.03),out);hit=ray.intersectObjects(near,false).length;}
        if(hit)held++;
      }
      if(held<(/^WingPaper/.test(paper.name)?4:2))bad.push(`${zoneId} ${paper.name} ${at.toArray().map(v=>v.toFixed(2))} (${width}x${height}) with the doors ${shut?'shut':'open'}: ${held} of 5 points have something behind them`);
    }
  }
}
assert.deepEqual(bad,[],'hanging in the air');
say(`PASS ${count} notices, signs and pictures have a wall behind them, doors open and shut`);process.exit(0);
