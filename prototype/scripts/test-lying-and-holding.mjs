// Whoever lies in a bed is one of the people who stand in the hospital too, laid down whole under his blanket; whoever holds
// something has his hand on it. With the real models, without a browser. node scripts/test-lying-and-holding.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};globalThis.ProgressEvent=class{};
const say=console.log;console.log=console.info=console.warn=()=>{};
// The game reads its models over the net; here they come from the disk, without their pictures.
globalThis.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),0);const read=new Set();
globalThis.fetch=async url=>{
  const file=String(url).match(/remaster\/([\w-]+)\.glb/)?.[1];assert(file,'asked for '+url);read.add(file);
  const b=readFileSync(new URL(`../public/assets/remaster/${file}.glb`,import.meta.url)),end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end));
  g.materials=g.materials.map(({name})=>({name}));delete g.images;delete g.textures;g.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64');g.extensionsRequired=g.extensionsRequired?.filter(name=>!/webp/.test(name));
  return new Response(JSON.stringify(g));
};
const plain=globalThis.fetch;globalThis.fetch=(url,...more)=>/^data:/.test(String(url?.url||url))?Promise.resolve(new Response(Buffer.from(String(url?.url||url).split(',')[1],'base64'))):plain(url,...more);
const V=THREE.Vector3,wait=ms=>new Promise(r=>setTimeout(r,ms)),{preloadRemaster}=await import('../src/art/RemasterAsset.js'),{addCrew}=await import('../src/art/Crew.js'),{CREW}=await import('../src/art/HospitalCrew.js'),{lookOf,pieceOf,keysOf,LyingRoom}=await import('../src/art/LyingPeople.js');
const {layDown}=await import('../src/art/Sleepers.js'),{addBedsidePatient}=await import('../src/art/BedsidePatient.js'),{buildPorter}=await import('../src/art/NightTransfer.js'),{guardBody}=await import('../src/art/GuardRounds.js'),{takeRemaster}=await import('../src/art/RemasterAsset.js');
await preloadRemaster(['person-visitorm','person-visitorf','person-crewm','person-crewf','person-grandpa','person-grandma','person-monitor','person-sleeper','person-resident','person-janitor','person-therapist','person-porter','person-rounds','guard'],60000);

// ---- in bed ---------------------------------------------------------------------------------------------------------------
const looks=[];for(let look=0;look<5;look++)for(const more of [{},{old:true},{long:true},{old:true,long:true},{cap:true},{cap:true,mask:true}])looks.push(lookOf({look,n:look,...more}));
for(const who of ['monitor','thin','youth','woman','resident'])looks.push(lookOf({who}));
assert(keysOf(looks).length<=9,'nothing is brought in for the beds alone: '+keysOf(looks));let most=0;const counts={};
const box=list=>{const b=new THREE.Box3();for(const {geometry} of list){geometry.computeBoundingBox();b.union(geometry.boundingBox);const p=geometry.attributes.position.array;for(let i=0;i<p.length;i+=7)assert(Number.isFinite(p[i]),'a point is nowhere');}return b;};
for(const look of looks){
  const bust=pieceOf('bust',look,{lids:1}),b=box(bust),name=look.kind+(look.cap?' cap':'')+(look.mask?' mask':'');
  for(const part of ['Skin','Hair','Eyes','Cloth'])assert(bust.some(one=>one.material.name.endsWith('/'+part)),`${name} has ${part}`);
  // The crown towards -z, no longer than a head and a chest; the shoulders as wide as a bed takes; nothing far under the mattress.
  assert(b.min.z<-.70&&b.min.z>-1.0,`${name}: the crown is at ${b.min.z.toFixed(2)}`);assert(b.max.z<-.20,`${name} reaches down to ${b.max.z.toFixed(2)}`);
  assert(b.max.x-b.min.x>.30&&b.max.x-b.min.x<.62,`${name} is ${(b.max.x-b.min.x).toFixed(2)} m wide`);assert(b.min.y>-.16&&b.max.y<.34,`${name} is between ${b.min.y.toFixed(2)} and ${b.max.y.toFixed(2)}`);
  // Under the edge of the blanket (z -.40) the chest is lower than the blanket is there.
  for(const {geometry,material} of bust){const p=geometry.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>-.33)assert(p.getY(i)<.150,`${name}: ${material.name} comes through the blanket at ${p.getY(i).toFixed(3)}`);}
  // His own neck joins the head to the chest: no gap between them where a pillow would be seen.
  assert(bust.neck[2]<-.44&&bust.head[2]<bust.neck[2],name+' has a neck');
  for(const side of [-1,1]){const arm=pieceOf('arm',look,{side}),a=box(arm),n=arm.reduce((s,one)=>s+one.geometry.index.count/3,0);assert(a.max.z>.46&&a.max.z<.85,`${name}: an arm of ${a.max.z.toFixed(2)} m`);
    const near=pieceOf('arm',look,{side}).find(one=>one.material.name.endsWith('/Skin'));let hand=9;const p=near.geometry.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>a.max.z-.10)hand=Math.min(hand,p.getY(i));assert(hand>-.05,`${name}: the hand sinks into the blanket, ${hand.toFixed(3)}`);assert(n<4000);}
  const n=bust.reduce((s,one)=>s+one.geometry.index.count/3,0);counts[name]=n;most=Math.max(most,n);
}
assert(most<18000,most+' triangles in one head and chest '+JSON.stringify(counts));
{ // A whole room: everybody gets a face, all that keeps still is joined, and the drawn heads are gone.
  const scene=new THREE.Scene(),zone={interactables:[],zoneGroup:scene},row=layDown(zone,scene,'test-room',[{look:0,pose:'back',arm:1},{look:1,pose:'side',old:true},{look:2,pose:'knees',voice:'or3',label:'x'}].map((o,i)=>({...o,x:i*1.2,z:0,y:.66})));
  for(let i=0;i<200&&!row.group.children.some(o=>/^Lying\//.test(o.name));i++)await wait(20);
  const made=row.group.children.filter(o=>/^Lying\//.test(o.name));assert(made.length>=5&&made.length<=16,made.length+' meshes in a room of three');
  assert(!row.group.getObjectByName('Sleepers/test-room'),'no drawn head is left beside the new ones');assert(zone.interactables.some(o=>o.userData.voice==='or3'));row.tick(.1);
  // The story's own: two arms, a band, a face that turns with the group the game turns.
  const him=new THREE.Group();him.name='Ward404A';scene.add(him);const band=addBedsidePatient(him,null,-1,null);for(let i=0;i<200&&!him.userData.portraitReady;i++)await wait(20);
  assert(him.userData.portraitReady,'404A has a face');const {face,arms}=him.userData.lying;assert(arms[1]&&arms[-1]&&band.parent===arms[-1]);const head=[];him.traverse(o=>{if(o.isBone)head.push(o);});assert.equal(head.length,3);
  him.updateMatrixWorld(true);const before=head.at(-1).getWorldQuaternion(new THREE.Quaternion());face.rotation.z+=.5;him.updateMatrixWorld(true);assert(before.angleTo(head.at(-1).getWorldQuaternion(new THREE.Quaternion()))>.4,'his head turns');
}
// Every bed on its own mattress: the numbers that were measured on the floors (y is the top of the bed).
const beds=CREW;assert.equal(beds.first_campus_7f.bedTop,.692);for(const [zone,plan] of Object.entries(beds))for(const list of Object.values(plan.beds||{}))for(const one of list)assert(!one.y||one.y>.45&&one.y<.90,zone);

// ---- in the hand ------------------------------------------------------------------------------------------------------------
const at=(root,name)=>root.getObjectByName(name).getWorldPosition(new V()),line=(p,a,b)=>new THREE.Line3(a,b).closestPointToPoint(p,true,new V()).distanceTo(p);
/** The four fingers bent round the axis of a handle, the thumb on its other side. */
const closed=(root,side,a,b,far,what)=>{
  const mid=[0,1,2,3].map(k=>line(at(root,`Digit${k}${side}b`),a,b));assert(Math.max(...mid)<far,`${what}: a finger is ${Math.max(...mid).toFixed(3)} m from it`);assert(line(at(root,`Thumb${side}c`),a,b)<far+.02,`${what}: the thumb is ${line(at(root,`Thumb${side}c`),a,b).toFixed(3)} m from it`);
  return Math.max(...mid);
};
const holders=Object.entries(CREW).flatMap(([zone,plan])=>(plan.folk||[]).filter(one=>one.holds).map(one=>({...one,zone})));assert(holders.length>=11,holders.length+' hold something');let worst=0;
const scene=new THREE.Scene(),zone={zoneGroup:scene,interactables:[],colliders:[]};
for(const who of holders){
  const one=addCrew(zone,{...who,voice:null,id:'t_'+who.id});for(let i=0;i<100&&!one.person.model;i++){scene.updateMatrixWorld(true);await wait(10);}assert(one.person.model,who.id);const {root}=one,what=`${who.zone} ${who.id}`;
  for(let t=0;t<9;t+=.05){
    one.tick(.05,{});root.updateMatrixWorld(true);if(t<.4||Math.round(t/.05)%17)continue;
    if(who.holds==='mop'){const a=one.held.localToWorld(new V(0,.05,-.02)),b=one.held.localToWorld(new V(0,1.39,-.02));for(const s of ['L','R'])worst=Math.max(worst,closed(root,s,a,b,.062,`${what} ${s} mop`));}
    else if(who.holds==='wheelchair')for(const [s,x] of [['L',.25],['R',-.25]]){const a=one.held.localToWorld(new V(x,.94,-.375)),b=one.held.localToWorld(new V(x,.94,-.50));worst=Math.max(worst,closed(root,s,a,b,.062,`${what} ${s} handle`));}
    else if(who.holds==='chart'){
      const board=one.held,under=['Digit0Lb','Digit1Lb','Digit2Lb'].map(n=>board.worldToLocal(at(root,n)).z);assert(Math.max(...under)<.004&&Math.min(...under)>-.05,`${what}: the board on his fingers ${under.map(n=>n.toFixed(3))}`);
      const thumb=board.worldToLocal(at(root,'ThumbLc'));assert(thumb.z>.004&&thumb.z<.045,`${what}: the thumb over the edge ${thumb.z.toFixed(3)}`);
      const pen=root.getObjectByName('Crew_Pen'),tip=board.worldToLocal(pen.localToWorld(new V(0,0,0)));
      assert(tip.z>.002&&tip.z<.024&&Math.abs(tip.x)<.10&&Math.abs(tip.y)<.14,`${what}: the pen is on the paper ${tip.toArray().map(n=>n.toFixed(3))}`);
    }else if(who.holds==='cigarette'){const c=one.held.localToWorld(new V(0,.015,0)),a=line(c,at(root,'Digit0Rb'),at(root,'Digit0Rc')),b=line(c,at(root,'Digit1Rb'),at(root,'Digit1Rc'));assert(a<.034&&b<.034,`${what}: ${a.toFixed(3)} and ${b.toFixed(3)} m from his two fingers`);}
    // The two bars are .38 m to either side, their top .8725 over the soles.
    else if(who.holds==='bars')for(const [s,x] of [['L',-.38],['R',.38]]){const p=root.worldToLocal(at(root,`Digit1${s}`));assert(Math.abs(p.x-x)<.03&&p.y-.8725>0&&p.y-.8725<.035,`${what}: his hand ${p.toArray().map(n=>n.toFixed(3))} on the bar`);}
    else assert.fail(who.holds+' has no check');
  }
  root.removeFromParent();
}
{ // The one with the empty bed, both hands on the bar.
  const {pose,animate}=buildPorter(()=>{});scene.add(pose.root);pose.yaw=0;for(let i=0;i<100&&!pose.root.getObjectByName('WristR');i++){scene.updateMatrixWorld(true);await wait(10);}
  for(let k=0;k<40;k++)animate(.05,new V(0,1.6,-9),false,false);scene.updateMatrixWorld(true);const a=pose.root.localToWorld(new V(-.30,1.1,-.534)),b=pose.root.localToWorld(new V(.30,1.1,-.534));for(const s of ['L','R'])worst=Math.max(worst,closed(pose.root,s,a,b,.075,'the porter '+s));
}
{ // The guard and his tea: the fingers round the cup, and when it is up it is at his lips.
  let guard=null;const g=new THREE.Group();scene.add(g);takeRemaster(g,'guard',m=>{guard=m;});const rest=[];guard.traverse(o=>{if(o.isBone)rest.push([o,o.quaternion.clone()]);});const body=guardBody(guard),cup=guard.getObjectByName('Guard_TeaCup');
  for(const [time,up] of [[1.0,0],[3,1],[4.2,1]]){
    for(let k=0;k<50;k++){for(const [o,q] of rest)o.quaternion.copy(q);scene.updateMatrixWorld(true);body({speed:0,phase:0,act:['tea',8],time,weight:1},.05);}scene.updateMatrixWorld(true);assert(cup.visible);
    const a=cup.localToWorld(new V(0,-.02,0)),b=cup.localToWorld(new V(0,.10,0));for(const k of [0,1,2,3]){const d=line(at(guard,`Digit${k}Rb`),a,b);assert(d>.030&&d<.075,`tea ${time}: finger ${k} is ${d.toFixed(3)} m from the middle of the cup`);}
    if(up){const lips=guard.getObjectByName('Head').localToWorld(new V(0,.018,.118)),rim=cup.localToWorld(new V(0,.075,0));assert(rim.distanceTo(lips)<.075,`tea ${time}: the rim is ${rim.distanceTo(lips).toFixed(3)} m from his lips`);}
  }
}
console.log=say;console.log(`PASS ${looks.length} who lie down from ${read.size} models that were there already, ${most} triangles at most; ${holders.length} with something in the hand, no finger further than ${(worst*1000).toFixed(0)} mm from the middle of it`);process.exit(0);
