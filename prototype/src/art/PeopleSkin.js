// The people made in Blender (scripts/blender-people) wear the movement the game already has. Everybody here is
// moved by one jointed figure, EquipmentAttendant.js: it walks, turns to the player, gestures, sits, holds the knife.
// The model from Blender has its own bones and its own measurements; every frame its joints are turned as the
// figure's are, its feet are put where the figure's feet are, and, for the man with the knife, his hands too.
// Until the model has come, or if it never does, the figure itself is what the player sees.
import * as THREE from 'three';
import {attachRemaster,preloadRemaster,takeRemaster} from './RemasterAsset.js';
import {GRIP} from './HumanHand.js';

const {clamp,damp,lerp}=THREE.MathUtils,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
/** The figure looks along -Z and the models along +Z: half a turn between them. */
const turnV=(out,v)=>out.set(-v.x,v.y,-v.z),turnQ=(out,q)=>out.set(-q.x,q.y,-q.z,q.w);
const REST_HIP=.912,ANKLE=.100,UP=new THREE.Vector3(0,1,0);
/** The figure's side 0 is his left in the model's bones. */
const SIDE=['L','R'],FINGER=['index','middle','ring','little'];

export function bonesOf(model){
  const bone={};model.traverse(o=>{if(o.isBone)bone[o.name]=o;});
  const rest=Object.fromEntries(Object.entries(bone).map(([n,b])=>[n,{p:b.position.clone(),q:b.quaternion.clone()}]));
  const down=(...names)=>names.reduce((y,n)=>y+rest[n].p.y,0);
  return {bone,rest,thigh:rest.KneeL.p.length(),calf:rest.FootL.p.length(),upper:rest.ElbowL.p.length(),fore:rest.WristL.p.length(),
    ankle:down('Hips','LegL','KneeL','FootL'),hip:down('Hips','LegL')};
}

/**
 * Returns wear(dt, state): turns the model's bones after the figure's joints. Both must already share a root.
 * reach: hands go exactly where the figure's hands are. state: {jaw, lids, brow, cover, hands};
 * a hand may have {wrist, hand: {pose}, twist, hold, pole}. pole: the way the elbow points, where it is not the figure's own. hold {at, q}: the wrist goes there and is turned so, whatever the arm of the
 * figure does, in metres from the feet of the figure; gripAt() below says where a wrist has to be to hold a handle.
 */
export function wearer(model,rig,root,{reach=false}={}){
  const {bone,rest,thigh,calf,ankle,...arms}=bonesOf(model),s=root.scale;let {upper,fore}=arms;
  if(reach){
    // Arms as long as the figure's, or what he holds would hang beside his hand.
    const span=Math.abs(rig.elbows[0].position.y)+Math.abs(rig.elbows[0].children.find(c=>c.isGroup).position.y),k=clamp(span/(upper+fore),1,1.08);upper*=k;fore*=k;
    for(const n of SIDE){bone['Elbow'+n].position.copy(rest['Elbow'+n].p).multiplyScalar(k);bone['Wrist'+n].position.copy(rest['Wrist'+n].p).multiplyScalar(k);}
  }
  const hipQ=Q(),torsoQ=Q(),hipP=V(),torsoP=V(),q=Q(),q1=Q(),q2=Q(),world=Q(),at=V(),to=V(),way=V(),bend=V(),side=V(),mid=V(),x=V(),y=V(),z=V(),m=new THREE.Matrix4(),e=new THREE.Euler();
  const spineQ=Q(),spineP=V(),pelvisQ=Q(),pelvisP=V(),limbQ=Q(),footQ=Q();
  const coat=['CoatFL','CoatFR','CoatBL','CoatBR'].map(n=>bone[n]),swing=[0,0,0,0],speed=[0,0,0,0],pitch=[0,0],twist=[1,-1].map(k=>Q().setFromAxisAngle(UP,k*Math.PI/2)),half=[1,-1].map(k=>Q().setFromAxisAngle(UP,k*.62)),halfBack=half.map(h=>h.clone().invert());
  let blinkAt=2,clock=0,eyeX=0,eyeY=0,wantX=0,wantY=0;
  // Two bones to a place: `out` gets where the middle joint goes. pole: the way the joint points.
  const middle=(from,target,l1,l2,pole)=>{
    way.subVectors(target,from);const d=clamp(way.length(),Math.abs(l1-l2)+.004,l1+l2-.0008);way.normalize();
    bend.copy(pole).addScaledVector(way,-pole.dot(way));if(bend.lengthSq()<1e-8)bend.set(0,0,1);bend.normalize();
    const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));mid.copy(from).addScaledVector(way,a).addScaledVector(bend,h);to.copy(from).addScaledVector(way,d);return mid;
  };
  // A limb hangs along -Y; its hinge is X.
  const along=(out,from,target,hinge)=>{y.subVectors(from,target).normalize();x.copy(hinge).addScaledVector(y,-hinge.dot(y)).normalize();z.crossVectors(x,y);return out.setFromRotationMatrix(m.makeBasis(x,y,z));};
  const local=(b,parent,own)=>b.quaternion.copy(q1.copy(parent).invert().multiply(own));

  return (dt,{jaw=0,lids=0,brow=0,cover=null,hands=null,still=false}={})=>{
    clock+=dt;
    // --- the figure's trunk, in metres and turned round
    hipQ.copy(rig.hips.quaternion);torsoQ.copy(hipQ).multiply(rig.torso.quaternion);hipP.copy(rig.hips.position);torsoP.copy(rig.torso.position).applyQuaternion(hipQ).add(hipP);
    turnQ(pelvisQ,hipQ);turnQ(spineQ,torsoQ);
    pelvisP.set(-hipP.x*s.x,rest.Hips.p.y+(hipP.y-REST_HIP)*s.y,rest.Hips.p.z-hipP.z*s.z);
    bone.Hips.quaternion.copy(pelvisQ);
    // The bone sits on the floor between the feet; the pelvis is where he turns.
    at.copy(rest.LegL.p).add(rest.LegR.p).multiplyScalar(.5);bone.Hips.position.copy(at).applyQuaternion(pelvisQ).negate().add(at).add(pelvisP);
    local(bone.Spine,pelvisQ,spineQ);
    spineP.copy(rest.Spine.p).applyQuaternion(pelvisQ).add(bone.Hips.position);
    turnQ(q,rig.head.quaternion);bone.Neck.quaternion.identity().slerp(q,.42);bone.Head.quaternion.copy(bone.Neck.quaternion).invert().multiply(q);

    // --- legs: the soles stand where the figure's stand
    for(let i=0;i<2;i++){
      const n=SIDE[i],leg=bone['Leg'+n],knee=bone['Knee'+n],foot=bone['Foot'+n];
      limbQ.copy(hipQ).multiply(rig.legs[i].quaternion);at.copy(rig.legs[i].position).applyQuaternion(hipQ).add(hipP);
      at.add(way.copy(rig.knees[i].position).applyQuaternion(limbQ));limbQ.multiply(rig.knees[i].quaternion);at.add(way.copy(rig.feet[i].position).applyQuaternion(limbQ));
      footQ.copy(limbQ).multiply(rig.feet[i].quaternion);turnQ(world,footQ);
      side.set(-at.x*s.x,at.y*s.y-ANKLE*s.y+ankle,-at.z*s.z+rest.Hips.p.z+rest.LegL.p.z);
      at.copy(leg.position).applyQuaternion(pelvisQ).add(bone.Hips.position); // his hip
      way.set(0,0,1).applyQuaternion(q2.copy(world)).setY(0).normalize();bend.set(0,0,1).applyQuaternion(pelvisQ).add(way).normalize();const pole=eye.copy(bend);
      middle(at,side,thigh,calf,pole);const hinge=hingeOf.crossVectors(pole,way.subVectors(to,at)).normalize();
      along(q,at,mid,hinge);local(leg,pelvisQ,q);limbQ.copy(q);pitch[i]=Math.asin(clamp((mid.z-at.z)/thigh,-1,1));
      along(q,mid,to,hinge);local(knee,limbQ,q);local(foot,q,world);
    }

    // --- arms
    for(let i=0;i<2;i++){
      const n=SIDE[i],arm=bone['Arm'+n],elbow=bone['Elbow'+n],wrist=bone['Wrist'+n],hand=hands?.[i]?.wrist||rig.elbows[i].children.find(c=>c.isGroup);
      // twist: how the hand is turned about the forearm. 0 the back of it forward, 1 the thumb forward, 2 the palm forward or, with the arm bent, up.
      const turned=hands?.[i]?.twist,k=i?-1:1,turn=turned===undefined?twist[i]:turnA.setFromAxisAngle(UP,k*turned*Math.PI/2),part=turned===undefined?half[i]:turnB.setFromAxisAngle(UP,k*turned*.62);
      const hold=hands?.[i]?.hold;
      if(reach||hold){
        limbQ.copy(torsoQ).multiply(rig.arms[i].quaternion);at.copy(rig.arms[i].position).applyQuaternion(torsoQ).add(torsoP);
        at.add(way.copy(rig.elbows[i].position).applyQuaternion(limbQ));turnV(eye,at);limbQ.multiply(rig.elbows[i].quaternion);at.add(way.copy(hand.position).applyQuaternion(limbQ));
        footQ.copy(limbQ).multiply(hand.quaternion);if(hold){footQ.copy(hold.q);at.copy(hold.at);}turnQ(world,footQ).multiply(turn);turnV(side,at);side.z+=rest.Hips.p.z+rest.LegL.p.z;eye.z+=rest.Hips.p.z+rest.LegL.p.z;
        side.addScaledVector(way.set(0,1,0).applyQuaternion(world),-.004);
        at.copy(rest['Arm'+n].p).applyQuaternion(spineQ).add(spineP);
        // The shoulder gives a little towards what is just out of reach.
        way.subVectors(side,at);const far=way.length()-(upper+fore-.003);if(far>0)at.addScaledVector(way.normalize(),Math.min(far,.075));
        arm.position.copy(at).sub(spineP).applyQuaternion(q1.copy(spineQ).invert());
        const own=hands?.[i]?.pole,pole=own?turnV(eye,own):eye.sub(x.addVectors(at,side).multiplyScalar(.5));if(pole.lengthSq()<1e-5)pole.set(0,0,-1);pole.normalize();
        middle(at,side,upper,fore,pole);
        // The hinge keeps to the outside, whichever way the elbow points, so the sleeve is not wrung.
        turnQ(q2,limbQ);
        along(q,at,mid,x2.set(1,0,0).applyQuaternion(turnQ(q1,q2.copy(torsoQ).multiply(rig.arms[i].quaternion))));local(arm,spineQ,q);limbQ.copy(q);
        along(q,mid,to,x2.set(1,0,0).applyQuaternion(limbQ)).multiply(part);local(elbow,limbQ,q);local(wrist,q,world);
      }else{
        turnQ(arm.quaternion,rig.arms[i].quaternion);turnQ(elbow.quaternion,rig.elbows[i].quaternion).multiply(half[i]);
        turnQ(q,hand.quaternion);wrist.quaternion.copy(halfBack[i]).multiply(q).multiply(twist[i]);
      }
      const pose=hands?.[i]?.hand?.pose;
      for(let k=0;k<4;k++){
        const a=bone['Digit'+k+n],b=bone['Digit'+k+n+'b'],c=bone['Digit'+k+n+'c'],p=pose?.[FINGER[k]],loose=.02*Math.sin(clock*.7+k+i*2),sg=i?-1:1;
        a.quaternion.setFromEuler(e.set(p?p[0]*.92:.13+.05*k+loose,0,p?sg*p[3]*.7:0));b.quaternion.setFromEuler(e.set(p?p[1]*.88:.36+.05*k+loose,0,0));c.quaternion.setFromEuler(e.set(p?p[2]*.88:.22+.04*k,0,0));
      }
      const t=pose?.thumb,sg=i?1:-1;
      // wrap: a thumb that closes over what the fingers have hold of, turned at its root and bent at both joints.
      if(pose?.wrap){
        const [x,y,z,f,g]=pose.wrap,over=wrapAxis.set(-.778,-sg*.185,-sg*.60).normalize();
        bone['Thumb'+n].quaternion.setFromEuler(e.set(x,sg*y,sg*z));bone['Thumb'+n+'b'].quaternion.setFromAxisAngle(over,f);bone['Thumb'+n+'c'].quaternion.setFromAxisAngle(over,g);
      }else{
        bone['Thumb'+n].quaternion.setFromEuler(e.set(t?t[0]*.55:.10,t?sg*t[0]*.75:sg*.1,t?-sg*t[3]*.6:0));bone['Thumb'+n+'b'].quaternion.setFromEuler(e.set(t?t[1]*.5:.12,0,t?sg*t[1]*.45:0));bone['Thumb'+n+'c'].quaternion.setFromEuler(e.set(t?t[2]*.5:.1,0,t?sg*t[2]*.45:0));
      }
    }

    // --- the long coat: four panels, pushed by the thighs, late in coming back
    if(coat[0]){
      const lean=Math.atan2(2*(pelvisQ.w*pelvisQ.x+pelvisQ.y*pelvisQ.z),1-2*(pelvisQ.x**2+pelvisQ.y**2));
      for(let k=0;k<4;k++){
        const front=k<2,i=k%2,push=pitch[i],other=pitch[1-i]*.25,want=front?-Math.max(.02,push*.98+Math.max(0,other)):Math.max(-.03,-push*.80-other)+(push>1?-.9*(push-1):0);
        if(dt>0){const h=Math.min(dt,.05);speed[k]+=((want-swing[k])*95-speed[k]*13)*h;swing[k]+=speed[k]*h;}else swing[k]=want;
        if(front)swing[k]=Math.min(swing[k],-Math.max(0,push)*.94);else swing[k]=Math.max(swing[k],Math.max(0,-push)*.74);
        coat[k].quaternion.setFromEuler(e.set(swing[k]-lean*.8,0,(i?1:-1)*-.02));
      }
    }

    // --- the face
    const shut=clamp(lids,0,1);
    blinkAt-=dt;if(blinkAt<0){blinkAt=1.1+2.6*Math.random();wantX=(Math.random()-.5)*.16;wantY=(Math.random()-.5)*.07;}
    if(!still){eyeX=damp(eyeX,wantX,16,dt);eyeY=damp(eyeY,wantY,16,dt);}
    for(const n of SIDE){
      bone['Lid'+n].quaternion.setFromEuler(e.set(.75*shut+.06*brow+Math.max(0,eyeY)*.5,0,0));bone['LidLow'+n].quaternion.setFromEuler(e.set(-.75*shut-.05*brow,0,0));
      bone['Eye'+n].quaternion.setFromEuler(e.set(eyeY,eyeX,0));
    }
    bone.Jaw.quaternion.setFromEuler(e.set(.20*clamp(jaw,0,1),0,0));
    if(bone.Mask&&cover){turnV(at,cover.position);bone.Mask.position.copy(rest.Mask.p).add(at);turnQ(bone.Mask.quaternion,cover.quaternion);bone.Mask.scale.copy(cover.scale);}
  };
}
const gripA=new THREE.Vector3(),gripB=new THREE.Vector3(),gripC=new THREE.Vector3(),gripD=new THREE.Vector3(),gripQ=new THREE.Quaternion();
/**
 * out {at, q}: the wrist of a hand that is closed round a handle. point: on the handle, in the middle of the hand; along: the way the
 * handle leaves the hand on the thumb's side; from: where the forearm comes from. side: -1 his left hand, 1 his right. All in metres
 * from the figure's feet, the figure looking along -Z.
 */
export function gripAt(out,point,along,from,side,{at=GRIP.at,axis=GRIP.axis}={}){
  gripA.set(axis[0]*side,axis[1],axis[2]).normalize();gripB.copy(along).normalize();out.q.setFromUnitVectors(gripA,gripB);
  // What is still free is how the hand is turned about the handle: the forearm goes to the elbow.
  gripC.set(0,1,0).applyQuaternion(out.q);gripC.addScaledVector(gripB,-gripC.dot(gripB)).normalize();gripA.subVectors(from,point);gripA.addScaledVector(gripB,-gripA.dot(gripB)).normalize();
  const turn=Math.atan2(gripD.crossVectors(gripC,gripA).dot(gripB),gripC.dot(gripA));out.q.premultiply(gripQ.setFromAxisAngle(gripB,turn));
  out.at.set(at[0]*side,at[1],at[2]).applyQuaternion(out.q).negate().add(point);return out;
}
const openA=new THREE.Vector3(),openB=new THREE.Vector3(),openC=new THREE.Vector3(),openM=new THREE.Matrix4();
/** The same for an open hand that carries something: point: under the middle of the palm; fingers: where they lead; palm: where it looks. */
export function carryAt(out,point,fingers,palm,side){
  openB.copy(fingers).normalize();openA.copy(palm).addScaledVector(openB,-palm.dot(openB)).normalize();openC.crossVectors(openB,openA).multiplyScalar(-side);
  out.at.copy(point).addScaledVector(openB,-.088).addScaledVector(openA,-.020);
  out.q.setFromRotationMatrix(openM.makeBasis(openA.multiplyScalar(-side),openB.negate(),openC));return out;
}
/** Thumbs of the Blender hand (its own bones, a right hand): round a handle, and over the edge of a board that lies on the palm. */
export const WRAP=Object.freeze({handle:Object.freeze([.716,-.055,-.478,.534,.919]),board:Object.freeze([.636,-.065,-.484,.625,.757]),cup:Object.freeze([.935,.466,-.294,.051,.943])}),wrapAxis=new THREE.Vector3();
/** Bends the thumb of a Blender hand as WRAP says, k of the way. thumb: its three bones; side: -1 a left hand. */
export function wrapThumb(thumb,wrap,side,k=1){
  const [x,y,z,f,g]=wrap,over=wrapAxis.set(-.778,-side*.185,-side*.60).normalize();if(!thumb[0])return;
  thumb[0].quaternion.slerp(armQ.setFromEuler(armE.set(x,side*y,side*z)),k);thumb[1]?.quaternion.slerp(armQ.setFromAxisAngle(over,f),k);thumb[2]?.quaternion.slerp(armQ.setFromAxisAngle(over,g),k);
}
const armE=new THREE.Euler(),armQ=new THREE.Quaternion(),armP=new THREE.Quaternion(),armR=new THREE.Quaternion(),armS=new THREE.Vector3(),armM=new THREE.Vector3(),armW=new THREE.Vector3(),armD=new THREE.Vector3(),armB=new THREE.Vector3(),armX=new THREE.Vector3(),armY=new THREE.Vector3(),armZ=new THREE.Vector3(),arm4=new THREE.Matrix4();
/**
 * Lays an arm whose bones hang along -Y: the wrist to `hold` (gripAt), the elbow towards `pole`, k of the way from where the arm is.
 * Everything in the metres of `root`, which looks along +Z; its matrices are to be up to date.
 */
export function armTo(root,arm,elbow,wrist,hold,pole,k=1){
  root.getWorldQuaternion(armP).invert();arm.parent.getWorldQuaternion(armR).premultiply(armP);
  root.worldToLocal(arm.getWorldPosition(armS));armW.set(-hold.at.x,hold.at.y,-hold.at.z);
  const a=elbow.position.length(),b=wrist.position.length();armD.subVectors(armW,armS);const d=Math.min(armD.length(),a+b-.002);armD.normalize();
  armB.copy(pole).addScaledVector(armD,-pole.dot(armD)).normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
  armM.copy(armS).addScaledVector(armD,x).addScaledVector(armB,h);armW.copy(armS).addScaledVector(armD,d);
  const lie=(from,to)=>{armY.subVectors(from,to).normalize();armX.crossVectors(armD,armB).normalize();armX.addScaledVector(armY,-armX.dot(armY)).normalize();armZ.crossVectors(armX,armY);return new THREE.Quaternion().setFromRotationMatrix(arm4.makeBasis(armX,armY,armZ));};
  const upper=lie(armS,armM),fore=lie(armM,armW),own=new THREE.Quaternion(-hold.q.x,hold.q.y,-hold.q.z,hold.q.w).multiply(armQ.setFromAxisAngle(UP,-Math.PI/2));
  // Half of what the hand is turned about the forearm belongs to the forearm.
  armQ.copy(fore).invert().multiply(own);fore.multiply(armP.set(0,armQ.y,0,armQ.w).normalize().slerp(new THREE.Quaternion(),.45));
  arm.quaternion.slerp(armQ.copy(armR).invert().multiply(upper),k);elbow.quaternion.slerp(armQ.copy(upper).invert().multiply(fore),k);wrist.quaternion.slerp(armQ.copy(fore).invert().multiply(own),k);
}
const turnA=new THREE.Quaternion(),turnB=new THREE.Quaternion();
const eye=new THREE.Vector3(),hingeOf=new THREE.Vector3(),x2=new THREE.Vector3();

function inScene(o){for(;o;o=o.parent)if(o.isScene)return true;return false;}
/** What the films need before their first picture. */
export const FILM_PEOPLE=Object.freeze(['person-stalker','person-lin','guard','person-resident','person-visitorm']);
export const preloadPeople=(keys=FILM_PEOPLE)=>preloadRemaster(keys);

/**
 * dressAs(root, rig, 'person-lin', …) → {wear(dt, state), model}. wear() says how much time has passed and how the
 * face is; the bones are turned just before the picture is made, after everybody has finished moving the figure.
 * keep: things in the figure that stay to be seen (the knife). glow: a little light of his own, for dark halls.
 * eager: bring the model in now, not when he is first in a scene.
 */
export function dressAs(root,rig,key,{reach=false,keep=[],glow=.10,eager=false,onReady}={}){
  const person={model:null,wear(dt,state){waited+=dt;if(state)looks=state;}};let waited=0,looks={},asked=false,wear=null;
  const dress=model=>{
    model.rotation.y=Math.PI;model.scale.set(1/root.scale.x,1/root.scale.y,1/root.scale.z);model.name='Person_'+key;
    const {rest}=bonesOf(model);model.position.z=(rest.Hips.p.z+rest.LegL.p.z)/root.scale.z; // he stands over the figure's feet
    model.traverse(o=>{
      if(!o.isMesh)return;
      o.castShadow=true;o.receiveShadow=true;o.raycast=()=>{};o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.35);
      const mat=o.material;mat.bumpMap=/Hair|Eyes/.test(mat.name)?null:mat.map;mat.bumpScale=.8;
      if(glow&&mat.map){mat.emissiveMap=mat.map;mat.emissive.setScalar(/Eyes/.test(mat.name)?glow*.5:glow);}
    });
    // Nothing of the figure is seen any more, except what he carries.
    if(!keep.length)rig.hips.visible=false;
    else{rig.head.visible=false;rig.hips.traverse(o=>{if(!o.isMesh)return;for(let p=o;p&&p!==rig.hips;p=p.parent)if(keep.includes(p))return;o.visible=false;});}
    person.model=model;wear=wearer(model,rig,root,{reach});onReady?.(model);
  };
  if(typeof requestAnimationFrame!=='function')return person;
  if(eager)void preloadRemaster([key]);
  const plain=root.updateMatrixWorld;
  root.updateMatrixWorld=function(force){
    if(!person.model&&!takeRemaster(root,key,dress)&&!asked&&inScene(root)){asked=true;void attachRemaster(root,key,model=>{if(!person.model)dress(model);else model.removeFromParent();}).then(()=>{if(!person.model)setTimeout(()=>{asked=false;},8000);});}
    if(wear&&root.visible){wear(waited,looks);waited=0;}
    plain.call(this,force);
  };
  return person;
}
