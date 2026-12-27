// 小滿 herself, in the three frights in which she stands there: what her file holds and what it does not, that she stands on
// her feet and looks at the player, that she is only ever moved in the dark, that she never comes at somebody who has
// called her father for her, and what stays behind. node scripts/test-child-figure.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const {realPeople}=await import('./real-models.mjs'),{BODY,WAYS,TALL,takeChild,childReady,walk,prints}=await import('../src/art/ChildFigure.js'),{stageScare,putBack}=await import('../src/art/ScareStagings.js'),{ScareCast}=await import('../src/art/ScareCast.js');
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// 1. The file: five ways of standing, each a gown, what shows of her, and a place for the head. Nothing that the gown covers
// is modelled at all, and nothing moves in it.
const file=readFileSync(new URL(`../public/assets/remaster/${BODY}.glb`,import.meta.url)),gltf=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
assert(file.length<500000,BODY+' is '+file.length+' bytes');assert(!gltf.skins&&!gltf.animations);
assert.deepEqual(gltf.nodes.map(n=>n.name).sort(),['Child_Body',...WAYS.flatMap(w=>['Child_'+w,'Gown_'+w,'Head_'+w,'Limbs_'+w])].sort());assert.deepEqual(gltf.materials.map(m=>m.name),['Child_Limbs','Child_Gown']);
assert.equal(childReady(),false);assert.equal(takeChild(),null);await realPeople();assert(childReady());
const points=(object,visit)=>{const p=object.geometry.attributes.position,v=V();for(let i=0;i<p.count;i++)visit(v.fromBufferAttribute(p,i).applyMatrix4(object.matrixWorld));};
{
  const child=takeChild(),box=new THREE.Box3();let tall=0;
  for(const way of WAYS){
    child.stand(way).root.updateMatrixWorld(true);const shown=[];child.root.traverseVisible(o=>{if(o.isMesh)shown.push(o.name);});
    assert.deepEqual(shown.sort(),['Child_EyeL','Child_EyeR','Child_Hair','Child_Skin','Child_Teeth','Gown_'+way,'Limbs_'+way].sort(),way+' and no other');
    const limbs=child.root.getObjectByName('Limbs_'+way),gown=child.root.getObjectByName('Gown_'+way),skin=child.root.getObjectByName('Child_Skin');
    box.setFromObject(limbs,true);assert(Math.abs(box.min.y)<.006,way+': her soles are on the floor, '+box.min.y.toFixed(3));
    const hem=new THREE.Box3().setFromObject(gown,true).min.y;let under=0,neck=[],jaw=Infinity;assert(hem>.15&&hem<.34,way+': the hem is at '+hem.toFixed(2));
    const head=child.face.getWorldPosition(V());points(limbs,v=>{if(v.y>hem+.17&&v.y<.84&&Math.abs(v.x)<.075&&Math.abs(v.z)<.08)under++;if(v.y>head.y-.17&&Math.hypot(v.x-head.x,v.z-head.z)<.13)neck.push(v.clone());});assert.equal(under,0,way+': there is nothing under the gown');
    points(skin,v=>{for(const n of neck)jaw=Math.min(jaw,n.distanceTo(v));});assert(neck.length>40&&jaw<.006,way+': her head is on her neck, '+jaw.toFixed(3));
    if(way==='still')points(skin,v=>{tall=Math.max(tall,v.y);});
  }
  assert(Math.abs(tall-TALL)<.03,'a hundred and eighteen centimetres: '+tall.toFixed(3));
  // Nobody pays for her twice: the shapes are shared, the materials are not.
  const other=takeChild();assert.equal(other.root.getObjectByName('Gown_still').geometry,child.root.getObjectByName('Gown_still').geometry);assert.notEqual(other.root.getObjectByName('Gown_still').material,child.root.getObjectByName('Gown_still').material);
  child.root.traverse(o=>{if(o.isMesh)assert(o.geometry.userData.sharedAsset&&!o.castShadow);});
}

// ---- a hall to stand in
function hall({reduced=false,torchOn=true,gentle=false,yaw=0}={}){
  const zoneGroup=new THREE.Group(),colliders=[],wall=new THREE.MeshLambertMaterial();
  for(const [a,b] of [[[2,0,-26],[2.3,3,4]],[[-2.3,0,-26],[-2,3,4]],[[-2.3,0,-26.3],[2.3,3,-26]],[[-2.3,0,4],[2.3,3,4.3]]]){const box=new THREE.Box3(V(...a),V(...b)),s=box.getSize(V()),m=new THREE.Mesh(new THREE.BoxGeometry(s.x,s.y,s.z),wall);box.getCenter(m.position);colliders.push(box);zoneGroup.add(m);}
  zoneGroup.updateMatrixWorld(true);
  const camera=new THREE.PerspectiveCamera(75,16/9,.1,100),controller={position:V(0,1.7,0),eyeHeight:1.7,yaw:0,colliders,enabled:true,jolts:0,supportedHeight:()=>0,triggerCameraJolt(){this.jolts++;},checkCollision:(x,z)=>colliders.some(b=>x>b.min.x-.28&&x<b.max.x+.28&&z>b.min.z-.28&&z<b.max.z+.28)};
  const look=(x,z,y=1.7)=>{camera.position.copy(controller.position);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);};look(Math.sin(yaw)*-9,Math.cos(yaw)*-9);
  const log={lamp:1,lamps:[],heard:[],shocks:[]},audio=new Proxy({},{get:(_,name)=>(...a)=>{log.heard.push([name,typeof a[0]==='string'?a[0]:'',log.lamp].join(' '));return true;}});
  const env={zone:{zoneGroup,colliders,interactables:[]},zoneId:'first_campus_4f',camera,controller,audio,random:()=>.4,reduced,torchOn,gentle,evidence:9,lamp:l=>{log.lamp=l;log.lamps.push(l);},shock:(...a)=>log.shocks.push(a),subtitle(){},left:new Map()};
  return {env,camera,controller,look,log,zoneGroup,zone:env.zone};
}
/** Plays it and looks at every frame: where she is, how she stands, how light it is. */
function play(id,h,each){
  const s=stageScare(id,h.env);assert(s,id+' finds room');const who=s.figure||s.child,seen=[];let last='';
  for(let t=0;t<40&&s.update(1/60);t+=1/60){
    s.root.updateMatrixWorld(true);let up=true;for(let o=who.root;o;o=o.parent)up&&=o.visible;const p=who.root.getWorldPosition(V()),now=up?who.way+(who.way==='held'&&s.figure?'':' '+p.x.toFixed(2)+' '+p.z.toFixed(2)):'';
    if(now!==last){seen.push({t,way:up?who.way:'',p,lamp:h.log.lamp,far:flat(p,h.controller.position)});last=now;}
    each?.(s,who,t,up);
  }
  return {s,who,seen};
}
const axis=V(),want=V(),looksAt=(who,at)=>Math.max(...who.eyes.map(eye=>{eye.updateWorldMatrix(true,false);axis.set(0,0,1).transformDirection(eye.matrixWorld);return axis.angleTo(want.copy(at).sub(eye.getWorldPosition(V())))*180/Math.PI;}));

// 2. At the end of the hall. Nearer every time, never seen moving, her eyes on the player; then in the arms, then gone.
{
  const h=hall();let off=0;const {s,seen}=play('corridor_lunge',h,(s,who,t,up)=>{if(up)off=Math.max(off,looksAt(who,h.camera.position));});
  assert.deepEqual(seen.map(e=>e.way),['still','step','still','reach','held',''],'as she stands from one light to the next');
  const far=seen.slice(0,5).map(e=>e.far);assert(far[0]>10&&far[1]<far[0]*.7&&far[2]<far[1]*.7&&far[3]>1.25&&far[3]<1.5&&far[4]<.5,far.map(v=>v.toFixed(2)).join(' > '));
  for(const e of seen)assert(e.lamp<.36,`she ${e.way||'goes'} at ${e.t.toFixed(2)} s, and it is ${e.lamp.toFixed(2)} light`);
  assert(off<4,'her eyes are on the player, but for '+off.toFixed(1)+' degrees');
  assert.equal(h.log.heard.filter(c=>c.startsWith('playScareCue bareFeet')).length,3,'she is heard running each time');const sting=h.log.heard.filter(c=>c.startsWith('playJumpScareSting'));assert.equal(sting.length,1);assert(+sting[0].split(' ').at(-1)>.95,'the start comes with the light');
  s.dispose();const wet=h.zone.wetPrints,p=wet.geometry.attributes.position,first=V().fromBufferAttribute(p,0),end=V().fromBufferAttribute(p,p.count-1);assert(wet.parent===h.zoneGroup);
  assert(flat(first,h.controller.position)>far[0]-.4&&Math.abs(flat(end,h.controller.position)-far[3])<.25,'from the end of the hall to the feet of the player');assert.equal(wet.geometry.drawRange.count,wet.geometry.index.count);
  // The second time the first ones have dried.
  play('corridor_lunge',h).s.dispose();let sets=0;h.zoneGroup.traverse(o=>{if(o.name==='WetPrints')sets++;});assert.equal(sets,1);
}
// Whoever walks towards her does not walk into her; whoever has turned to the wall is not given her.
{
  const h=hall();let near=Infinity;const met=play('corridor_lunge',h,(s,who,t,up)=>{h.controller.position.z-=1.9/60;h.look(0,-26);if(up&&who.way!=='held')near=Math.min(near,flat(who.root.position,h.controller.position));});assert(near>.7,'an arm\'s length: '+near.toFixed(2));for(const e of met.seen)assert(e.lamp<.36,`she ${e.way||'goes'} in the light`);assert.equal(met.seen.at(-2).way,'held');
  const w=hall(),turned=play('corridor_lunge',w,s=>{if(s.moved===3){w.controller.position.set(1.7,1.7,0);w.look(9,0);}});assert(!turned.seen.some(e=>e.way==='held'),'not into the wall');
}
// 3. Whoever has called her father for her: she waves, and is gone. Nobody comes nearer and nobody is given a start.
{
  const h=hall({gentle:true}),{s,seen}=play('corridor_lunge',h);assert.deepEqual(seen.map(e=>e.way),['wave','']);assert(seen[0].far>6&&seen[0].far<8&&seen[1].t-seen[0].t>2,'near enough and long enough to be seen for what it is');
  assert.equal(h.log.shocks.length+h.controller.jolts,0);assert(!h.log.heard.some(c=>/Sting|nearFace|bareFeet/.test(c)));s.dispose();assert.equal(h.zone.wetPrints.geometry.drawRange.count,12,'two prints where she stood');
  assert.equal(stageScare('torch_face',hall({gentle:true}).env),null);const f=hall({gentle:true});let n=0;const back=play('false_turn',f,()=>{n++;f.look(0,n>70&&n<150?9:-9);if(n>=150)f.look(0,9);if(n===150)f.look(0,-9);});assert(back.seen.every(e=>!e.way||e.way==='wave'));assert.equal(f.log.shocks.length,0);
}
// 4. For whoever asked for calm: one slow change, no nearer than two metres, never in the arms, and the light does not fail.
{const h=hall({reduced:true}),{seen}=play('corridor_lunge',h);assert.deepEqual(seen.map(e=>e.way),['still','reach','']);assert(seen[1].far>2.1&&Math.min(...h.log.lamps)>.5&&h.log.shocks.every(([,k])=>k<=.5));}

// 5. On the chair by the wall: eye to eye, until the lamp finds her. Then she comes over, and in the dark she is gone; the chair is not.
{
  const h=hall();let turned=false,eye=0,nearest=Infinity,lowest=Infinity,off=0;
  const {s,seen}=play('torch_face',h,(s,who,t,up)=>{
    if(t>1.2&&!turned){turned=true;assert.equal(s.phase,'precursor','she waits');h.look(s.spot.x,s.spot.z);}
    if(!up)return;who.root.updateMatrixWorld(true);const face=who.face.getWorldPosition(V());if(s.phase==='precursor'){eye=face.y;assert(Math.abs(who.root.position.y-.497)<1e-6,'on the seat');}nearest=Math.min(nearest,face.distanceTo(h.camera.position));if(s.phase==='payoff')lowest=Math.min(lowest,face.y);off=Math.max(off,looksAt(who,h.camera.position));
  });
  assert(Math.abs(eye-1.7)<.20,'her eyes are at '+eye.toFixed(2));assert(nearest>.5&&nearest<1.1,'her face comes to '+nearest.toFixed(2)+' m');assert(lowest>1.35,'and does not go under: '+lowest.toFixed(2));assert(off<9,off.toFixed(1)+' degrees past the player');
  assert.equal(seen.at(-1).way,'');assert(seen.at(-1).lamp<.36&&seen[0].lamp<.36);
  s.dispose();const [chair]=h.zone.leftStanding;assert.equal(chair.kind,'stool');assert(chair.object.getObjectByName('WetSeat'),'two wet feet on the seat');assert(h.zone.colliders.includes(chair.box));assert(Math.min(2-chair.box.max.x,chair.box.min.x+2)<.35,'by the wall');
  const again=hall();again.env.left=h.env.left;putBack(again.env);assert.equal(again.zone.leftStanding?.[0]?.kind,'stool');assert(!again.zone.leftStanding[0].object.getObjectByName('WetSeat'),'dry by then');
  // Not found by the lamp, she goes in the dark as well.
  const lost=play('torch_face',hall());assert.equal(lost.seen.at(-1).way,'');assert(lost.seen.at(-1).lamp<.36);
}
// 6. Behind the player: she is set down while nobody looks there, at the end of her own wet steps.
{
  const h=hall();let n=0;const {s,seen}=play('false_turn',h,s=>{n++;h.look(0,n<60?-9:!s.planted?9:n%2?-9:-9);});assert.equal(seen[0].way,'still');assert(seen[0].far>1.6&&seen[0].far<2.6);const eye=h.controller.position,p=h.zone.wetPrints.geometry.attributes.position,end=V().fromBufferAttribute(p,p.count-1);
  assert(flat(end,seen[0].p)<.25&&seen[0].p.z<eye.z,'behind whoever had turned round');assert(h.log.shocks.length>0);s.dispose();
}
// 7. A way on foot: left and right in turn, both together at the end, the big toes inwards; one draw for all of them.
{const w=walk({x:0,z:0},{x:0,z:4});assert(w.length===12&&w.every((f,i)=>i>9||f.left===(i%2===0))&&w.at(-1).left!==w.at(-2).left&&w.at(-2).x>w.at(-1).x);const m=prints(w,.006);assert.equal(m.geometry.index.count,72);const hits=[];new THREE.Raycaster(V(0,1,2),V(0,-1,0)).intersectObject(m,true,hits);assert.equal(hits.length,0);}

// 8. She is made ready after everything else, and not at all with the frights switched off.
for(const on of [true,false]){
  const cast=new ScareCast({renderer:{},enabled:()=>on,opening:{prepareBadge:()=>null},audio:{}}),done=[],queue=[];Object.assign(cast,{prepare(o){done.push(o);},prepareActor(o){done.push(o);},prepareBehind(){},idle:f=>queue.push(f)});cast.audio=new Proxy({},{get:()=>()=>{}});
  for(const n of ['guard','porter','hand','kit'])Object.defineProperty(cast,n,{value:{root:new THREE.Group(),pose:{root:new THREE.Group()}}});
  globalThis.requestAnimationFrame=f=>setTimeout(f,0);cast.zone={zoneGroup:new THREE.Group(),colliders:[]};cast.id='first_campus_4f';cast.warm();for(let i=0;i<80;i++){queue.shift()?.();await new Promise(r=>setTimeout(r,0));}
  assert.equal(!!cast.child,on);if(on)assert(done.indexOf(cast.child.root)>done.indexOf(cast.shadowHead.root));
}
console.log(`PASS 小滿: ${(file.length/1000).toFixed(0)} kB, five ways of keeping still, moved only in the dark, a wave for whoever called her father, wet prints and a chair stay`);process.exit(0);
