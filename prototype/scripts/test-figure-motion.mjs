// Bodies that move: hands bend where hands bend, a planted foot stays planted, nothing goes
// through a ceiling, and every scene in which the player loses control gives it back.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HumanHand,HAND_POSES,FINGERS,JOINT_LIMITS,GRIP,blendPose,handBones} from '../src/art/HumanHand.js';
import {CeilingHands,CEILING_TIMES,TILE,FOREARM,UPPER as ABOVE,HAND} from '../src/art/CeilingHands.js';
import {STALKER_CONTACT,STALKER_TUNING as T,buildKnifeStalker} from '../src/art/KnifeStalker.js';
import {CaughtView} from '../src/art/CaughtView.js';
import {STALKER_TIMING} from '../src/story/StalkerEncounters.js';
import {OwnArm,WRIST,UPPER} from '../src/art/OwnArm.js';
import {OwnHands,OWN_HANDS,handFor} from '../src/art/OwnHands.js';
import {travel,moveDoors,leafAt} from '../src/art/DoorTravel.js';
import {KeyedKnobDoor} from '../src/world/shared/KeyedKnobDoor.js';
const CEILING_ARM={FOREARM,UPPER:ABOVE,HAND};
let passed=0;const check=(name,fn)=>{fn();passed++;console.log('PASS '+name);};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const within=(pose,what)=>{for(const f of FINGERS){const lim=JOINT_LIMITS[f==='thumb'?'thumb':'finger'];for(let j=0;j<3;j++)assert(pose[f][j]>=lim.flex[j][0]-1e-6&&pose[f][j]<=lim.flex[j][1]+1e-6,`${what}: ${f} joint ${j} at ${pose[f][j].toFixed(2)}`);assert(pose[f][3]>=lim.spread[0]-1e-6&&pose[f][3]<=lim.spread[1]+1e-6,`${what}: ${f} spread`);}};

check('a hand: fourteen joints, every named pose inside what joints can do, and no vertex lost on the way',()=>{
  for(const [name,pose] of Object.entries(HAND_POSES))within(pose,name);
  const forced=new HumanHand({pose:{thumb:[9,9,9,9],index:[9,9,9,9],middle:[-9,-9,-9,-9],ring:[0,9,0,0],little:[0,0,9,0]}});within(forced.pose,'forced');
  for(const side of [-1,1])for(const name of Object.keys(HAND_POSES)){
    const h=new HumanHand({side,pose:name}),p=h.geometry.attributes.position,n=h.geometry.attributes.normal,box=new THREE.Box3().setFromBufferAttribute(p),size=box.getSize(V());
    assert(Math.max(size.x,size.y,size.z)<.26&&size.y>.09,name+' is the size of a hand: '+size.toArray().map(v=>v.toFixed(3)));
    for(let i=0;i<p.count;i+=7){assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));assert(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.01);}
  }
  const right=new HumanHand({side:1,pose:'claw'}),left=new HumanHand({side:-1,pose:'claw'}),a=right.geometry.attributes.position,b=left.geometry.attributes.position;
  for(let i=0;i<a.count;i+=11)assert(Math.abs(a.getX(i)+b.getX(i))<1e-6&&Math.abs(a.getY(i)-b.getY(i))<1e-6,'a left hand is the mirror of a right one');
});
check('closing a hand brings the fingertips to the palm, opening it spreads them apart',()=>{
  const tips=name=>{const h=new HumanHand({pose:name});return FINGERS.map(f=>h.tip(f));};
  const flat=tips('flat'),fist=tips('fist'),splay=tips('splay');
  for(let i=1;i<5;i++){assert(flat[i].y<-.15,'straight fingers are long');assert(fist[i].y>-.115&&fist[i].x<-.01,'a fist closes: '+fist[i].toArray().map(v=>v.toFixed(3)));}
  assert(splay[1].distanceTo(splay[4])>flat[1].distanceTo(flat[4])+.012);
  // Joints turn one after another, never through each other: each bone keeps its length.
  const m=handBones(blendPose('flat','fist',.5)).map(x=>V().setFromMatrixPosition(x));
  for(let f=1;f<5;f++)for(let j=0;j<2;j++){const l=m[1+f*3+j].distanceTo(m[2+f*3+j]);assert(l>.02&&l<.052);}
});
check('the knife is in the hand, whichever way he carries it',()=>{
  const f=buildKnifeStalker(),grip=V(),palm=V();
  const at=()=>{f.root.updateMatrixWorld(true);f.knife.localToWorld(grip.set(0,-.055,0));f.hands.armed.wrist.localToWorld(palm.set(GRIP.at[0],GRIP.at[1],GRIP.at[2]));return grip.distanceTo(palm);};
  for(const [n,o] of [[40,{mode:'lurk'}],[40,{mode:'chase',speed:T.hunt,near:6}],[30,{mode:'chase',near:1}],[8,{mode:'strike',strike:.5,near:1}],[20,{mode:'reel'}]]){for(let i=0;i<n;i++)f.pose(1/30,o);assert(at()<.004,o.mode);within(f.hands.armed.hand.pose,'knife hand');within(f.hands.free.hand.pose,'free hand');}
});
check('planted feet: standing, turning, breathing, pushed and stopping, a sole on the floor does not slide 2 cm',()=>{
  const f=buildKnifeStalker(),p=[V(),V()],from=[null,null];let worst=0,what='';f.root.position.set(3,0,-2);
  const go=(name,seconds,opts,move=()=>{})=>{const dt=1/60;for(let t=0;t<seconds;t+=dt){move(dt,t);f.pose(dt,typeof opts==='function'?opts(t):opts);f.root.updateMatrixWorld(true);
    for(const i of [0,1]){f.rig.feet[i].getWorldPosition(p[i]);const s=f.soles[i],down=s.down&&s.y<.104;if(!down){from[i]=null;continue;}
      from[i]??=p[i].clone();const slid=Math.hypot(p[i].x-from[i].x,p[i].z-from[i].z);if(slid>worst){worst=slid;what=`${name} ${t.toFixed(2)} foot ${i}`;}
      assert(p[i].y>.085&&p[i].y<.14,`${name}: ankle at ${p[i].y.toFixed(3)}`);}}};
  go('waiting',6,{mode:'lurk'});go('turning',2.5,{mode:'notice',gaze:.9},dt=>{f.root.rotation.y+=dt*1.1;});go('holding',1.5,{mode:'hold',near:.8});
  go('pushed',3.4,t=>({mode:'reel',since:t,near:1.5}),(dt,t)=>{if(t<.45)f.root.position.z+=2.4*dt*(1-t/.45);});
  const walk=speed=>[t=>({mode:'chase',speed,near:9}),dt=>{const y=f.root.rotation.y;f.root.position.x-=Math.sin(y)*speed*dt;f.root.position.z-=Math.cos(y)*speed*dt;}];
  for(const speed of [T.stalk,T.search,T.hunt]){f.pose(.5,{mode:'stand'});from[0]=from[1]=null;const [o,m]=walk(speed);for(let i=0;i<50;i++){m(1/60);f.pose(1/60,o(0));}from[0]=from[1]=null;go('at '+speed.toFixed(1),2.5,o,m);go('stopping from '+speed.toFixed(1),1.6,{mode:'stand'});}
  assert(worst<.02,`slides ${(worst*100).toFixed(1)} cm: ${what}`);
});
check('he never bends a knee backwards or sinks into the floor, and the coat stays round his legs',()=>{
  const f=buildKnifeStalker(),box=new THREE.Box3();
  for(const o of [{mode:'chase',speed:T.surge,near:9},{mode:'chase',near:1},{mode:'strike',strike:STALKER_CONTACT,near:1},{mode:'strike',strike:1,near:1},{mode:'hold',near:.7},{mode:'present'},{mode:'seated'}])for(let i=0;i<50;i++){
    f.pose(1/30,o);if(i%7)continue;
    for(const k of f.rig.knees)assert(k.rotation.x<=.001,o.mode+' knee '+k.rotation.x);
    for(const e of f.rig.elbows)assert(e.rotation.x>=-.02&&e.rotation.x<2.5,o.mode+' elbow '+e.rotation.x);
    f.root.updateMatrixWorld(true);box.setFromObject(f.skirt,true);assert(box.min.y>.02&&box.max.x-box.min.x<1.1&&box.max.z-box.min.z<1.35,o.mode+' coat '+JSON.stringify(box));
  }
});
check('the cut lands when it is heard, and comes from above',()=>{
  assert(Math.abs(STALKER_CONTACT*.55-STALKER_TIMING.cutStrike)<1e-6);
  const f=buildKnifeStalker(),h=[];for(let i=0;i<40;i++)f.pose(1/60,{mode:'chase',near:1});
  for(let t=0;t<=.55;t+=1/60){f.pose(1/60,{mode:'strike',strike:t/.55,near:1});f.root.updateMatrixWorld(true);h.push(f.knife.getWorldPosition(V()).y);}
  const at=t=>h[Math.round(t*60)];assert(at(.18)>1.5,'the fist goes up past the ear: '+at(.18));assert(at(.5)<.95&&at(.5)<at(.3)-.15&&at(.3)<at(.18)-.2,'and comes down through the cut: '+[at(.3),at(.5)]);
});
check('hands from the ceiling: joints, human lengths, a bent arm, no mirror image, only through the gap',()=>{
  const c=new CeilingHands(),p=V(),e=V(),w=V(),s=V(),low={};let least=9,both=0,elbowFirst=0,straight=0,shown=0,fastest=0,was=null;
  assert(CEILING_ARM.FOREARM>.24&&CEILING_ARM.FOREARM<.28&&CEILING_ARM.HAND>.17&&CEILING_ARM.HAND<.21&&CEILING_ARM.UPPER<.32,'the lengths of a person');
  for(const [phase,end] of [['precursor',4],['payoff',CEILING_TIMES.down+CEILING_TIMES.reach],['aftermath',CEILING_TIMES.away+.4]])for(let t=0;t<end;t+=1/30){
    c.update({phase,t,toward:.5});c.root.updateMatrixWorld(true);let deep=0;const frame=-c.sag;
    for(const arm of [c.right,c.left]){
      within(arm.hand.pose,phase);assert(arm.elbow.rotation.x>=0&&arm.elbow.rotation.x<2.75,`${phase} ${t.toFixed(2)}: elbow ${arm.elbow.rotation.x.toFixed(2)}`);if(!arm.limb.visible)continue;
      for(const m of [arm.cloth.mesh,arm.hand.mesh,...(arm.wear?[arm.wear.mesh]:[])]){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i+=3){m.localToWorld(p.fromBufferAttribute(a,i));deep=Math.min(deep,p.y-frame);
        if(arm===c.right&&p.y<frame&&p.y>frame-.012)assert(Math.abs(p.x)<TILE/2-.004&&p.z<TILE/2-.004&&p.z>c.panel.position.z+TILE/2-.03,`${phase} ${t.toFixed(2)}: through the ceiling at ${p.x.toFixed(2)},${p.z.toFixed(2)}`);}}
    }
    if(c.right.limb.visible){
      e.setFromMatrixPosition(c.right.elbow.matrixWorld);w.setFromMatrixPosition(c.right.wrist.matrixWorld);s.setFromMatrixPosition(c.right.limb.matrixWorld);shown++;
      if(c.right.elbow.rotation.x<.5)straight++;if(phase==='payoff'&&t<.35&&e.y<frame-.02&&w.y>e.y)elbowFirst++;
      // Not a tube let down through a hole: from the frame to the wrist it goes sideways as well as down.
      if(phase==='payoff'&&t>CEILING_TIMES.down&&was){fastest=Math.max(fastest,w.distanceTo(was)*30);}
      was=(was||V()).copy(w);
    }
    if(c.right.limb.visible&&c.left.limb.visible){both++;least=Math.min(least,FINGERS.reduce((q,f)=>q+c.right.hand.pose[f].reduce((r,v,j)=>r+Math.abs(v-c.left.hand.pose[f][j]),0),0));}
    (low[phase]??=[]).push(deep);
  }
  assert(both>60&&least>1,'one hand holds, the other searches: '+least);assert(elbowFirst>=3,'the elbow comes first');assert(straight<shown*.05,`hangs straight in ${straight} of ${shown}`);
  assert(low.precursor[30]===0,'first only the ceiling');assert(Math.min(...low.precursor)>-.10,'then fingers over the tile, no more');
  const most=Math.min(...low.payoff);assert(most<-.40&&most>-.62,'then an arm to the elbow: '+most.toFixed(2));assert.equal(low.aftermath.at(-1),0,'and nothing is left hanging');
  assert(fastest<2.2,'it searches, it does not flail: '+fastest.toFixed(2));
  // The sudden still moment, and then away faster than it came.
  const at=t=>{for(let q=t-.3;q<t;q+=1/60)c.update({phase:'payoff',t:q,toward:.5});c.update({phase:'payoff',t,toward:.5});c.root.updateMatrixWorld(true);return V().setFromMatrixPosition(c.right.wrist.matrixWorld);};
  const T=CEILING_TIMES;assert(at(T.down+.55).distanceTo(at(T.down+.7))>.03,'it moves');const quiet=at(T.down+3.4);assert(quiet.distanceTo(at(T.down+3.9))<.002,'it stops dead');
  const gone=low.aftermath.findIndex(v=>v>-.12)/30;assert(gone>.1&&gone<.5,'gone in '+gone);
  // Many small grains, no cloud; the tile ends in its place.
  assert(c.specks.length>=100&&c.specks.every(q=>q.size<.007));c.update({phase:'aftermath',t:T.away,toward:0});assert(Math.abs(c.panel.position.z)<.002&&c.sag<.06);
  const still=new CeilingHands();for(const t of [1.6,2,2.6])still.update({phase:'payoff',t,still:true});const a=V().copy(still.right.wristPoint);still.update({phase:'payoff',t:3,still:true});assert(still.right.wristPoint.distanceTo(a)<.004,'reduced motion: it hangs, it does not grope');
});
check('being caught from inside: down and back without tilting, the badge is shown, everything is put away',()=>{
  for(const still of [false,true]){
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1.6,.05,60);scene.add(camera);const controller={position:V(2,1.7,3)};
    const v=new CaughtView({camera,controller,scars:2,still}),meshes=[];v.group.traverse(o=>o.isMesh&&meshes.push(o));assert(meshes.length<=6&&meshes.length>=4);
    let deepest=0,far=0;for(let t=0;t<1.3;t+=1/60){v.cut(t,{x:0,z:1});deepest=Math.max(deepest,1.7-camera.position.y);far=Math.max(far,camera.position.z-3);within(v.arm.hand.pose,'shield');assert.equal(camera.rotation.z,0);}
    if(still){assert.equal(deepest,0);assert.equal(far,0);}else{assert(deepest>.4&&deepest<.9);assert(far>.1&&far<=.281);}
    let shown=false,before=null;for(let t=0;t<2;t+=1/60){v.wake(t);shown||=v.badge.visible&&t>.7;const y=camera.position.y;if(before!==null&&!still)assert(y>=before-.001,'up, and only up');before=y;}
    assert(shown);assert(Math.abs(camera.position.y-1.7)<.01,'standing again');v.dispose();assert.equal(camera.children.length,0);assert.deepEqual(camera.position.toArray(),[2,1.7,3]);
  }
});
const knobDoor=()=>{const mat=new THREE.MeshStandardMaterial(),zone={gf:{materials:{doorWood:mat,wall:mat,stainless:mat,metal:mat}},zoneGroup:new THREE.Group(),interactables:[],colliders:[]};return {zone,door:new KeyedKnobDoor(zone,{id:'a',x:0,z:0})};};
check('an arm: the elbow bends where two bones let it, a finger arrives, and what is too far is not stretched for',()=>{
  const arm=new OwnArm({upper:true}),s=V(.2,-.3,0),t=V(),e=V(),w=V();
  for(let i=0;i<200;i++){const q=i*2.399,r=.30+.32*((i*7)%11)/11;t.set(Math.cos(q)*.6,Math.sin(i*1.7)*.5,-1).normalize().multiplyScalar(r).add(s);
    const miss=arm.touch('index',t,{shoulder:s,palm:V(0,-1,-.2)});arm.root.updateMatrixWorld(true);e.setFromMatrixPosition(arm.root.matrixWorld);w.setFromMatrixPosition(arm.wrist.matrixWorld);
    assert(Math.abs(w.distanceTo(e)-WRIST)<1e-6,'forearm');assert(Math.abs(e.distanceTo(s)-UPPER)<.004,'upper arm '+e.distanceTo(s));if(r<.5&&r>.36)assert(miss<.01,`misses by ${miss.toFixed(3)} at ${r.toFixed(2)}`);}
  const miss=arm.touch('index',V(.2,-.3,-2),{shoulder:s,palm:V(0,-1,0)});assert(miss>1.2&&miss<1.5);arm.dispose();
});
check('a door: shut or open at once, its leaf takes its time, and nothing is left between',()=>{
  const {zone,door}=knobDoor();
  // Nobody walks here (every other test): no travel.
  door.setClosed(false);assert.equal(door.hinge.rotation.y,-Math.PI/2);door.setClosed(true);assert.equal(door.hinge.rotation.y,0);
  let now=performance.now();moveDoors(zone,.016,false,now);door.setClosed(false);
  assert.equal(door.closed,false);assert.equal(zone.colliders.length,0,'the way is free at once');assert.equal(door.hinge.rotation.y,0);
  let last=0,biggest=0,seconds=0;while(zone.doorsTravelling.length&&seconds<3){now+=16;seconds+=.016;moveDoors(zone,.016,false,now);biggest=Math.max(biggest,Math.abs(door.hinge.rotation.y-last));last=door.hinge.rotation.y;}
  assert.equal(last,-Math.PI/2);assert(seconds>.5&&seconds<1,'takes '+seconds);assert(biggest<.09,'no jump: '+biggest);
  // Changed its mind half way, and left the floor half way.
  door.setClosed(true);for(let i=0;i<24;i++)moveDoors(zone,.016,false,now+=16);const half=door.hinge.rotation.y;assert(half<-.2&&half>-1.5);
  zone.doorsLive=performance.now();door.setClosed(false);assert.equal(door.hinge.rotation.y,half);moveDoors(zone,.016,false,performance.now()+5000);assert.equal(door.hinge.rotation.y,-Math.PI/2);assert.equal(zone.doorsTravelling.length,0);
  // It opens towards the player: at no moment does it pass through the eyes, and it still ends open.
  door.hinge.rotation.y=0;door.closed=true;zone.doorsLive=now=performance.now();door.setClosed(false);const eye=V(.1,1.7,.75);let seen=0,steps=0;const p=V();
  while(zone.doorsTravelling.length&&steps++<200){moveDoors(zone,.016,false,now+=16,eye);zone.zoneGroup.updateMatrixWorld(true);for(let x=.05;x<=door.width;x+=.05){door.hinge.localToWorld(p.set(x,1.7,0));if(Math.hypot(p.x-eye.x,p.z-eye.z)<.30)seen++;}}
  assert.equal(seen,0,'through the head');assert.equal(door.hinge.rotation.y,-Math.PI/2);
  // Reduced motion: as before.
  moveDoors(zone,.016,true);door.setClosed(true);assert.equal(door.hinge.rotation.y,0);
  for(const opening of [true,false]){assert.equal(leafAt(0,opening),0);assert.equal(leafAt(1,opening),1);let was=0;for(let t=0;t<=1;t+=.01){const v=leafAt(t,opening);assert(v>-.001&&v<1.03&&v>was-.02);was=v;}}
});
check('the hand on the knob: it gets there, goes with it, is gone within a second and asks nothing of the game',()=>{
  const {zone,door}=knobDoor(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1.6,.05,60);scene.add(camera,zone.zoneGroup);
  const controller={position:V(.35,1.7,.72),enabled:true,aimDistance:null};camera.position.copy(controller.position);camera.lookAt(.39,1.05,0);camera.updateMatrixWorld(true);
  const hands=new OwnHands({camera,controller});assert.equal(hands.arm.root.visible,false);
  assert.equal(hands.use({type:'round_staff',id:'staff:lin'},zone),false,'nobody is grabbed');assert.equal(hands.use({type:'archive_document'},zone),false,'nothing under the eyes');
  const run=item=>{
    assert.equal(hands.use(item,zone),true);let near=9,shown=0,seconds=0;const p=V(),k=V();
    while(hands.busy&&seconds<2){hands.update(1/60);seconds+=1/60;if(!hands.busy)break;shown++;within(hands.arm.hand.pose,'own hand');scene.updateMatrixWorld(true);
      // The sleeve ends below the picture, and no part of it comes up against the eye.
      for(const m of [hands.arm.upper,hands.arm.sleeve]){const at=m.geometry.attributes.position;for(let i=0;i<at.count;i+=9){m.localToWorld(p.fromBufferAttribute(at,i));camera.worldToLocal(p);assert(!(p.z<-.01&&p.z>-.16&&Math.abs(p.y)<-p.z*.727&&Math.abs(p.x)<-p.z*1.17),'in front of the eye: '+p.toArray().map(v=>v.toFixed(2)));}}
      {const m=hands.arm.upper,at=m.geometry.attributes.position;m.localToWorld(p.fromBufferAttribute(at,at.count-12));camera.worldToLocal(p);assert(p.z>-.02||Math.abs(p.y)>-p.z*.727,'the end of the sleeve shows');}
      p.set(...GRIP.at);hands.arm.wrist.localToWorld(p);door.hinge.localToWorld(k.set(door.width*.78,1.05,.135));near=Math.min(near,p.distanceTo(k));}
    return {near,shown,seconds};
  };
  controller.aimDistance=.8;for(const d of [.5,.75,.95]){controller.aimDistance=d;for(const type of ['access_door','archive_document','elevator'])assert(run({type}).seconds<1);}
  const {near,shown,seconds}=run(door.interactionData);
  assert(near<.02,'on the knob: '+near.toFixed(3));assert(seconds<1&&Math.abs(seconds-(OWN_HANDS.out+OWN_HANDS.hold+OWN_HANDS.back))<.05);assert(shown>30);assert.equal(hands.arm.root.visible,false);assert.equal(controller.enabled,true);
  controller.position.set(0,1.7,3);camera.position.copy(controller.position);camera.updateMatrixWorld(true);assert.equal(hands.use(door.interactionData,zone),false,'too far to touch');
  controller.position.set(.35,1.7,.72);camera.position.copy(controller.position);camera.updateMatrixWorld(true);hands.use(door.interactionData,zone);hands.update(.1,true);assert.equal(hands.busy,false,'he comes first');
  hands.still=()=>true;assert.equal(hands.use(door.interactionData,zone),false,'reduced motion: no hand');
  assert.equal(handFor({type:'access_door'}),'press');assert.equal(handFor({id:'FOUND_ITEM_X'}),'take');assert.equal(handFor({type:'witness'}),null);assert.equal(handFor(null),null);
});
console.log(passed+' passed');
