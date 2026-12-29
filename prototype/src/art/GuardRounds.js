// Wang does not stand there all night like a coat on a stand. While nobody wants anything of him he turns the
// pages of his book, drinks his tea, counts the keys, looks at his watch, walks over to the old photograph and
// back. When somebody comes up to the desk, speaks, or the telephone rings, he goes back to his place behind
// the book and faces them. He never leaves the floor behind the desk.
// The model had arms and a face but no legs to walk with: legRig() gives it hips, knees and ankles.
import * as THREE from 'three';
import {armTo,gripAt,wrapThumb,WRAP} from './PeopleSkin.js';

const {smoothstep,damp,clamp}=THREE.MathUtils,{PI,sin,cos,abs,max,min,hypot,atan2}=Math;
const SIDES=['R','L'];
/** How far each finger bends at its three joints round a cup, and where the middle of the cup is in the hand (HumanHand.js). */
const ROUND=[[.48,.50,.55],[.88,.30,.75],[.96,.20,.70],[.76,.30,.50]],CUP={at:[-.0535,-.088,0]};
/** Joint heights, as the trousers are cut. */
const HIP=.90,KNEE=.50,ANKLE=.095;

export function legRig(mesh){
  if(mesh.skeleton.getBoneByName('LegR'))return mesh.skeleton;
  const source=mesh.geometry,geometry=source.clone(),P=geometry.attributes.position,J=source.attributes.skinIndex,W=source.attributes.skinWeight;
  const bones=mesh.skeleton.bones,hips=bones.find(bone=>bone.name==='Hips'),root=bones.indexOf(hips),inverses=mesh.skeleton.boneInverses.map(m=>m.clone());
  // Where each trouser leg runs, measured below the jacket.
  const middle={R:[0,0,0],L:[0,0,0]};
  for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<.18||y>.62)continue;const m=middle[P.getX(i)<0?'R':'L'];m[0]+=P.getX(i);m[1]+=P.getZ(i);m[2]++;}
  const legs={},all=bones.slice();
  for(const side of SIDES){
    const m=middle[side],x=m[2]?m[0]/m[2]:side==='R'?-.09:.09,z=m[2]?m[1]/m[2]:.137,make=(name,parent,at,from)=>{const bone=new THREE.Bone();bone.name=name+side;bone.position.set(at[0]-from[0],at[1]-from[1],at[2]-from[2]);parent.add(bone);all.push(bone);inverses.push(new THREE.Matrix4().makeTranslation(-at[0],-at[1],-at[2]));return all.length-1;};
    const o=new THREE.Vector3().setFromMatrixPosition(mesh.skeleton.boneInverses[root].clone().invert()),a=[x,HIP,z],b=[x,KNEE,z],c=[x,ANKLE,z];
    legs[side]=[make('Leg',hips,a,o.toArray())];legs[side].push(make('Knee',all[legs[side][0]],b,a));legs[side].push(make('Foot',all[legs[side][1]],c,b));
  }
  const index=new Uint16Array(P.count*4),weight=new Float32Array(P.count*4);
  for(let i=0;i<P.count;i++){
    for(let k=0;k<4;k++){index[i*4+k]=J.getComponent(i,k);weight[i*4+k]=W.getComponent(i,k);}
    const y=P.getY(i);let own=0;for(let k=0;k<4;k++)if(index[i*4+k]===root)own+=weight[i*4+k];
    if(y>=.985||own<.9)continue; // hands hang here too: they stay hands
    const [leg,knee,foot]=legs[P.getX(i)<0?'R':'L'],down=1-smoothstep(y,.83,.985),thigh=smoothstep(y,KNEE-.06,KNEE+.06),step=1-smoothstep(y,ANKLE-.01,ANKLE+.05);
    index.set([root,leg,knee,foot],i*4);weight.set([1-down,down*thigh,down*(1-thigh)*(1-step),down*(1-thigh)*step],i*4);
  }
  geometry.setAttribute('skinIndex',new THREE.BufferAttribute(index,4));geometry.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4));
  mesh.geometry=geometry;const bind=mesh.bindMatrix.clone();mesh.bind(new THREE.Skeleton(all,inverses),bind);mesh.normalizeSkinWeights();
  return mesh.skeleton;
}

/** In front of him is +z, where the desk is. The photograph hangs behind his right shoulder. */
export const PLACES=Object.freeze({
  home:{x:0,z:0,yaw:0,acts:[['ledger',8.5],['tea',5.6],['watch',3.4],['ledger',6.5]]},
  keys:{x:-.80,z:.03,yaw:.06,acts:[['count',5.2]]},
  phone:{x:.66,z:.02,yaw:-.10,acts:[['look',4.2],['watch',3.2]]},
  photo:{x:-1.28,z:-.98,yaw:-2.19,acts:[['photo',5.8]]},
  stretch:{x:.30,z:-1.05,yaw:2.75,acts:[['stretch',4.6],['look',4.0]]}
});
const PACE=.62,TURN=2.7,ORDER=['home','keys','home','photo','home','phone','stretch'];
const wrap=a=>atan2(sin(a),cos(a));

/** Where he is and what he does; no model needed. */
export class GuardRounds{
  constructor(random=Math.random){Object.assign(this,{random,x:0,z:0,yaw:0,speed:0,phase:0,walked:0,place:'home',turn:0,act:null,time:0,rest:1.2,wanted:false});}
  /** wanted: somebody is at the desk, talks, or the telephone rings. */
  update(dt,wanted){
    if(!(dt>0))return this;
    this.wanted=wanted;
    if(wanted&&this.place!=='home'){this.place='home';this.drop();}
    if(wanted&&this.act&&this.act[0]!=='tea')this.drop(); // a cup at the lips is emptied first
    const to=PLACES[this.place],dx=to.x-this.x,dz=to.z-this.z,left=hypot(dx,dz);
    if(left>.012){
      // He turns to where he is going, then goes; sideways along the desk he only half turns.
      const go=atan2(dx,dz),off=wrap(go-this.yaw);this.yaw=wrap(this.yaw+clamp(off,-TURN*dt,TURN*dt));
      const pace=(wanted?1.35:1)*PACE*max(0,cos(off))**1.5*smoothstep(left,-.02,.24);this.speed=damp(this.speed,pace,7,dt);
      const step=min(left,this.speed*dt);this.x+=dx/left*step;this.z+=dz/left*step;this.walked+=step;this.phase+=step*2*PI/1.06;this.arrived=false;
      return this;
    }
    this.x=to.x;this.z=to.z;this.speed=damp(this.speed,0,9,dt);
    const off=wrap(to.yaw-this.yaw);this.yaw=wrap(this.yaw+clamp(off,-TURN*dt,TURN*dt));
    if(abs(off)>.05)return this;
    if(this.act){this.time+=dt;if(this.time>=this.act[1]){this.act=null;this.rest=1+1.8*this.random();this.done=true;}return this;}
    this.rest-=dt;if(this.rest>0)return this;
    if(wanted){ // still a man and not a picture: his tea, now and then, while the other one thinks
      this.rest=7+5*this.random();if(this.idleTea=!this.idleTea)this.begin(['tea',5.6]);return this;
    }
    if(this.done&&this.random()<.72){this.turn=(this.turn+1)%ORDER.length;this.place=ORDER[this.turn];this.done=false;this.rest=.3;return this;}
    const acts=to.acts;this.begin(acts[Math.floor(this.random()*acts.length)]);return this;
  }
  begin(act){this.act=act;this.time=0;}
  drop(){this.act=null;this.rest=.8;this.done=false;}
  /** 0..1, how far he is into what he is doing. */
  get weight(){if(!this.act)return 0;const [,long]=this.act;return smoothstep(this.time,0,.75)*(1-smoothstep(this.time,long-.8,long-.05));}
}

const DOWN=new THREE.Vector3(0,-1,0),aim=new THREE.Vector3(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Vector3(),euler=new THREE.Euler();
const toward=(out,x,y,z)=>out.setFromUnitVectors(DOWN,aim.set(x,y,z).normalize());
/** Puts what GuardRounds says into the bones, over whatever the recorded clips have set. */
export function guardBody(root){
  const bone=Object.fromEntries(['Spine','Neck','Head',...SIDES.flatMap(s=>['Arm'+s,'Elbow'+s,'Wrist'+s,'Leg'+s,'Knee'+s,'Foot'+s]),'Hips'].map(name=>[name,root.getObjectByName(name)]));
  const floor=bone.Hips.position.y;let w=0,name='',t=0,long=1,stride=0;
  // Fingers: loose at his side, round the cup, on the page. The model bends them at every joint.
  const fingers=Object.fromEntries(SIDES.map(s=>[s,[0,1,2,3].map(k=>['Digit'+k+s,'Digit'+k+s+'b','Digit'+k+s+'c'].map(n=>root.getObjectByName(n)))])),thumbs=Object.fromEntries(SIDES.map(s=>[s,root.getObjectByName('Thumb'+s)]));let grip=0;
  const hold=(side,to)=>{for(const [k,[a,b,c]] of fingers[side].entries()){const bend=2*Math.atan2(a.quaternion.x,a.quaternion.w);if(to>.001)a.quaternion.setFromEuler(euler.set(bend+(ROUND[k][0]-bend)*to,0,0));if(!b)continue;const curl=.30+.05*k+max(0,bend)*.9;b.quaternion.setFromEuler(euler.set(curl+(ROUND[k][1]-curl)*to,0,0));c.quaternion.setFromEuler(euler.set(curl*.65+(ROUND[k][2]-curl*.65)*to,0,0));}};
  const turnBy=(b,x,y,z,k)=>{if(k)b.quaternion.multiply(q0.setFromEuler(euler.set(x*k,y*k,z*k)));};
  const arm=(side,upper,fore,k)=>{if(k<.001)return;toward(q0,...upper);toward(q1,...fore);q2.copy(q0).invert().multiply(q1);bone['Arm'+side].quaternion.slerp(q0,k);bone['Elbow'+side].quaternion.slerp(q2,k);};
  // His own cup: it is in his hand only while he drinks.
  const cup=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.026,0],[.034,.006],[.037,.075],[.033,.075],[.030,.010],[0,.010]].map(([a,b])=>new THREE.Vector2(a,b)),18),new THREE.MeshStandardMaterial({color:0xc9c4ae,roughness:.6}));
  cup.name='Guard_TeaCup';cup.visible=false;cup.raycast=()=>{};root.add(cup);
  const held={at:new THREE.Vector3(),q:new THREE.Quaternion()},where=new THREE.Vector3(),lips=new THREE.Vector3(),up3=new THREE.Vector3(),pole=new THREE.Vector3(-.55,-1,-.10),thumb=['ThumbR','ThumbRb','ThumbRc'].map(n=>root.getObjectByName(n));
  return (rounds,dt)=>{
    const act=rounds.act;if(act){name=act[0];t=rounds.time;long=act[1];w=rounds.weight;}else w=damp(w,0,8,dt);
    stride=damp(stride,clamp(rounds.speed/PACE,0,1.3),10,dt);
    // Legs. The one behind bends its knee to come forward; the ankles keep the soles down.
    for(const side of SIDES){
      const f=rounds.phase+(side==='R'?0:PI),swing=.40*sin(f)*stride,bend=(.10+.62*max(0,sin(f+1.15))**1.6)*stride;
      bone['Leg'+side].quaternion.setFromEuler(euler.set(-swing-bend*.30,0,0));bone['Knee'+side].quaternion.setFromEuler(euler.set(bend,0,0));bone['Foot'+side].quaternion.setFromEuler(euler.set(swing*.55-bend*.42,0,0));
      turnBy(bone['Arm'+side],.34*sin(f)*stride,0,0,1-w);turnBy(bone['Elbow'+side],-.10*stride,0,0,1-w);
    }
    bone.Hips.position.y=floor-.016*stride*(.5-.5*cos(rounds.phase*2));
    turnBy(bone.Spine,.03*stride,.05*sin(rounds.phase)*stride,.016*cos(rounds.phase)*stride,1);
    grip=damp(grip,name==='tea'&&w>.2?1:0,9,dt);hold('R',grip);if(grip>.001)wrapThumb(thumb,WRAP.cup,1,grip);hold('L',0);
    cup.visible=false;
    if(w<.001)return;
    if(name==='ledger'){
      const page=(t%2.7)/2.7,sweep=smoothstep(page,.30,.62)*(1-smoothstep(page,.72,.98)),lift=sin(PI*clamp((page-.28)/.42,0,1));
      arm('R',[-.24,-.80,.52],[.52-.80*sweep,-.30+.16*lift,.80],w);arm('L',[.22,-.84,.46],[-.30,-.36,.86],w*.9);
      turnBy(bone.Spine,.13,0,0,w);turnBy(bone.Neck,.20,.05-.12*sweep,0,w);turnBy(bone.Head,.17,.04-.10*sweep,0,w);
    }else if(name==='tea'){
      const up=smoothstep(t,.5,1.5)*(1-smoothstep(t,long-1.7,long-.8)),sip=up*(.5+.5*sin((t-1.5)*2.2))*(t>1.5?1:0);
      turnBy(bone.Neck,.07*up-.10*sip,-.05*up,0,w);turnBy(bone.Head,.05*up-.13*sip,-.03*up,0,w);
      // From over the desk to his lips; the hand is where the cup is, not the other way about.
      root.updateWorldMatrix(true,true);bone.Head.updateWorldMatrix(true,false);root.worldToLocal(lips.set(0,.018,.118).applyMatrix4(bone.Head.matrixWorld));
      const tilt=.62*sip+.10*up;up3.set(0,cos(tilt),-sin(tilt));where.set(-.17,1.16,.33).lerp(lips.addScaledVector(up3,-.050).add(q3.set(0,-.012,.034)),up);
      cup.visible=w>.25;cup.position.copy(where).addScaledVector(up3,-.0215);cup.quaternion.setFromUnitVectors(q3.set(0,1,0),up3);
      gripAt(held,q3.set(-where.x,where.y,-where.z),up3.set(-up3.x,up3.y,-up3.z),lips.set(.34,1.12,-.12),1,{at:CUP.at});armTo(root,bone.ArmR,bone.ElbowR,bone.WristR,held,pole,w);
    }else if(name==='watch'){
      arm('L',[.20,-.80,.52],[-.72,.16,.66],w);turnBy(bone.Neck,.17,.14,0,w);turnBy(bone.Head,.16,.12,.05,w);
    }else if(name==='count'){
      const i=Math.floor(t/.62)%6;arm('R',[-.20,-.78,.56],[-.28+.11*i,-.34+.05*sin(t*10),.86],w);
      turnBy(bone.Spine,.15,0,0,w);turnBy(bone.Neck,.20,-.10+.04*i,0,w);turnBy(bone.Head,.14,-.08+.03*i,0,w);
    }else if(name==='look'){
      const a=.62*sin((t/long)*2*PI);turnBy(bone.Spine,0,a*.22,0,w);turnBy(bone.Neck,-.03,a*.42,0,w);turnBy(bone.Head,0,a*.42,0,w);
    }else if(name==='photo'){
      arm('R',[-.24,-.95,-.24],[.60,-.62,-.50],w);arm('L',[.24,-.95,-.24],[-.60,-.62,-.50],w);
      turnBy(bone.Neck,-.09,.05*sin(t*.7),0,w);turnBy(bone.Head,-.07,.04*sin(t*.7),.05,w);
    }else if(name==='stretch'){
      const s=sin(PI*clamp(t/long,0,1));arm('R',[-.70,-.66,-.16],[.42,.10,-.90],w);arm('L',[.70,-.66,-.16],[-.42,.10,-.90],w);
      turnBy(bone.Spine,-.16*s,0,.05*sin(t*1.4),w);turnBy(bone.Neck,-.10*s,0,.14*sin(t*1.4),w);
    }
  };
}
