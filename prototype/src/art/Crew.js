// Crew.js - the many who are at work, waiting or asleep while the night runs. One of them costs little: the joints of the figure
// that everybody is moved by (EquipmentAttendant.js), a model made in Blender over them (PeopleSkin.js), and a pose that keeps
// going. Where they are is in HospitalCrew.js, what they say in story/WardVoices.js.
//
// The crews under cap and mask have clothes without a colour, dyed here with `tint`; the same model stands in a green theatre and
// in a white kitchen, and nobody can tell who it is. That is what the one who is too many counts on (story/OneTooMany.js).
import * as THREE from 'three';
import {jointedFigure} from './EquipmentAttendant.js';
import {addModel} from './NightFurnishings.js';
import {wheelchair} from './FinishPieces.js';
import {carryAt,dressAs,gripAt,WRAP} from './PeopleSkin.js';
import {HAND_POSES} from './HumanHand.js';
import {HOLDS as ON_THE_PALM,layInHand} from './NightWitnesses.js';

const {damp,clamp,smoothstep}=THREE.MathUtils,sin=Math.sin,P=Math.PI;
const B=THREE.Box3,V=THREE.Vector3;

// ---- how they stand and what their hands do. a: how much he listens to the player, 0 to 1 ------------------------------
const limb=(rig,i,forward,out,bend,inward=0,wring=0)=>{const s=i?1:-1;rig.arms[i].rotation.set(forward,0,s*out);rig.elbows[i].rotation.set(bend,wring*-s,-s*inward);};
const lean=(rig,x,y=0,z=0)=>rig.torso.rotation.set(x,y,z);
const look=(rig,down,a,side=0)=>{rig.head.rotation.x=-down*(1-.75*a);rig.head.rotation.y=rig.gaze*Math.max(a,.15)+side*(1-a);};
/** Seated: hips on `seat`, the soles on the floor. On a stool that is higher the thighs slope down, and the feet are back on its ring. */
const sit=(rig,seat,back=-.06)=>{
  const low=Math.max(0,.516-seat),high=Math.max(0,seat-.516),open=low?Math.acos(1-low/.43)+.09:0,thigh=high?Math.acos(Math.min(1,.2092+high/.43)):1.36;rig.hips.position.y=.595-low+high;lean(rig,back);
  for(let i=0;i<2;i++){rig.legs[i].rotation.set(thigh,0,0);const back=rig.tuck||(high>.02?.42:0),shin=back?-back-(open?open-.09:0):open-.09;rig.knees[i].rotation.x=shin-thigh;rig.feet[i].rotation.x=-shin*(high?.8:1);}
};
export const POSES={
  stand(rig,t,a){lean(rig,-.02+.006*sin(t*1.1),.03*sin(t*.5));limb(rig,0,.04+.02*sin(t*.9),.05,.22);limb(rig,1,.02+.02*sin(t*.8+1),.05,.20+.5*a*(.6+.4*sin(t*2.8)));look(rig,.04,a,.12*sin(t*.37));},
  /** Both hands low over the table, the head after them. */
  operate(rig,t,a,k){const w=t*(1.1+.25*k);lean(rig,-.30+.012*sin(t*.9),.05*sin(t*.31+k));limb(rig,0,.62+.05*sin(w),.06,.72+.10*sin(w*1.3+k),.30);limb(rig,1,.64+.06*sin(w*1.1+2),.06,.74+.12*sin(w*.9+k),.32);look(rig,.46,a);},
  /** Scrubbed, and may touch nothing any more. */
  scrubbed(rig,t,a){lean(rig,-.01+.008*sin(t*1.05));limb(rig,0,.42,.10,1.92+.02*sin(t*.8),.10);limb(rig,1,.44,.10,1.90+.02*sin(t*.9+1),.10);look(rig,.05,a,.22*sin(t*.23));},
  wash(rig,t,a){lean(rig,-.24);const r=.10*sin(t*5.2);limb(rig,0,.60,.02,.62+r,.42);limb(rig,1,.60,.02,.62-r,.42);look(rig,.42,a);},
  write(rig,t,a){lean(rig,-.14);limb(rig,0,.50,.05,.78,.34);limb(rig,1,.52+.02*sin(t*3.1),.06,.80+.04*sin(t*6.3)*(1-a),.30+.05*sin(t*1.3));look(rig,.44,a);},
  type(rig,t,a){lean(rig,-.08);limb(rig,0,.44,.04,.98+.03*sin(t*7.1)*(1-a),.16);limb(rig,1,.44,.04,.98+.03*sin(t*6.3+1)*(1-a),.16);look(rig,.22,a);},
  /** One thing after the other from the left hand to the right. */
  sort(rig,t,a){const s=sin(t*1.25)*(1-a);lean(rig,-.13,.16*s);limb(rig,0,.62+.10*s,.06,.72-.10*s,.24);limb(rig,1,.62-.10*s,.06,.72+.10*s,.24);look(rig,.42,a,.18*s);},
  fold(rig,t,a){const s=.5+.5*sin(t*1.5),u=s*(1-a);lean(rig,-.10-.05*u);limb(rig,0,.66+.22*u,.30-.24*u,.66,.10+.36*u);limb(rig,1,.66+.22*u,.30-.24*u,.66,.10+.36*u);look(rig,.36,a);},
  stir(rig,t,a){lean(rig,-.10);limb(rig,0,.50,.10,.70,.10);limb(rig,1,.72+.06*sin(t*2.6),.05,.66+.06*Math.cos(t*2.6),.22+.12*sin(t*2.6));look(rig,.38,a);},
  /** Both hands on a handle that leans before him; the whole of him goes with it. */
  mop(rig,t,a){const s=sin(t*1.45)*(1-a);lean(rig,-.17,.24*s);limb(rig,0,.50,.02,1.10,.40);limb(rig,1,.42,.05,.66,.34);look(rig,.42,a,-.10*s);},
  pushing(rig,t,a){lean(rig,-.105+.014*sin(t*3));limb(rig,0,.84,.07,.69);limb(rig,1,.84,.07,.69);look(rig,.06,a);},
  /** A chart held before him. */
  chart(rig,t,a){lean(rig,-.04);rig.arms[0].rotation.set(.17,0,-.05);rig.elbows[0].rotation.set(1.12,-.28,.19);limb(rig,1,.46,.05,1.06+.05*sin(t*4.3)*(1-a),.40);look(rig,.34*(.6+.4*sin(t*.42)),a);},
  arms(rig,t,a){lean(rig,.01+.006*sin(t*1.1));limb(rig,0,.36,.02,1.42,.86);limb(rig,1,.42,.02,1.36,.86);look(rig,.06,a,.16*sin(t*.29));},
  /** Two bars, and one step that does not come. */
  bars(rig,t,a){const s=sin(t*.9);lean(rig,-.08,.05*s,.03*s);limb(rig,0,.22+.10*s,.20,.32);limb(rig,1,.22-.10*s,.20,.32);look(rig,.24,a);},
  seated(rig,t,a,k,seat){sit(rig,seat);limb(rig,0,.57,.02,.47,.18);limb(rig,1,.57,.02,.47,.18);look(rig,.10,a,.20*sin(t*.31+k));},
  nap(rig,t,a,k,seat){const n=1-a;sit(rig,seat,-.08-.15*n+.012*sin(t*1.4));limb(rig,0,.57,.02,.47,.30);limb(rig,1,.57,.02,.47,.30);look(rig,.56+.05*sin(t*.91),a);rig.head.rotation.z=.15*n;},
  /** At a table, one hand writing. */
  study(rig,t,a,k,seat,edge=.25){sit(rig,seat,-.16-Math.max(0,edge-.27)*1.1);limb(rig,0,.74,.10,.74,.40);limb(rig,1,.78,.10,.72+.03*sin(t*5.9+k)*(1-a),.34);look(rig,.46,a);},
  /** Fallen asleep over the table or over the edge of a bed. */
  slumped(rig,t,a,k,seat,edge=.30){sit(rig,seat,-.76-Math.max(0,edge-.32)+.015*sin(t*1.3));limb(rig,0,1.62,.10,1.10,.70);limb(rig,1,1.66,.10,1.06,.66);rig.head.rotation.set(-.30,.42,.10);},
  /** Leaning back in a chair that goes far back, a hand on either arm of it. */
  reclined(rig,t,a,k,seat){sit(rig,seat,.50);for(let i=0;i<2;i++){rig.legs[i].rotation.x=1.52;rig.knees[i].rotation.x=-.62;rig.feet[i].rotation.x=-.30;}limb(rig,0,-.10,.16,.86);limb(rig,1,-.10,.16,.86);rig.head.rotation.set(.12-.34*(1-a)+.02*sin(t*.7),.30*sin(k*2.1)*(1-a)+rig.gaze*a,.06);},
  smoke(rig,t,a){const s=smoothstep(sin(t*.62),.35,.8)*(1-a);lean(rig,.02);limb(rig,0,.30,.02,1.36,.90);limb(rig,1,.30+.55*s,.05,1.15+1.0*s,.40-.10*s);look(rig,.05,a,.10*sin(t*.3));},
  kneel(rig,t,a){rig.hips.position.y=.452;for(let i=0;i<2;i++){rig.legs[i].rotation.set(.04,0,0);rig.knees[i].rotation.x=-1.60;rig.feet[i].rotation.x=-.05;}lean(rig,-.20+.01*sin(t));limb(rig,0,.70,.02,1.34,.36);limb(rig,1,.70,.02,1.34,.36);look(rig,.40,a);},
  /** On his back (`flat`). The bed is as high as y. */
  asleep(rig,t,a){lean(rig,.02+.008*sin(t*1.2));for(let i=0;i<2;i++){rig.legs[i].rotation.set(.02,0,0);rig.knees[i].rotation.x=-.05;rig.feet[i].rotation.x=-.55;}limb(rig,0,.10,.08,.26,1.02);limb(rig,1,.02,.10,.06,.04);rig.head.rotation.set(.04-.12*a,.36*(1-a)+rig.gaze*a,.05);}
};
const SITS=new Set(['seated','nap','study','slumped','reclined']),SHUT={nap:1,slumped:1,asleep:1,reclined:.8,kneel:1};

// ---- what they hold ---------------------------------------------------------------------------------------------------
const wood=0x8a6b48,steel=0x9ca49e;
const HOLDS={
  mop:s=>{s.of('wood');s.cylinder(0,.72,-.02,.013,.013,1.34,wood,.0,0,8);s.of('metal');s.box(0,.07,-.02,.26,.03,.05,steel);s.of('cloth');for(let i=0;i<9;i++)s.tube([[-.11+i*.0275,.07,-.02],[-.13+i*.033,.03,-.05-.02*(i%3)],[-.16+i*.040,.010,-.10-.03*(i%2)]],.012,0xb9b7a6,4);s.of();},
  chart:s=>{s.of('wood');s.box(0,0,0,.22,.30,.010,0x76543b);s.of('plain');s.box(0,-.005,.007,.19,.26,.003,0xdcd5bd);for(let i=0;i<7;i++)s.box(-.01,.08-i*.026,.009,.13-(i%3)*.02,.004,.001,0x6b675a);s.of('metal');s.box(0,.140,.008,.07,.03,.014,steel);s.of();},
  pen:s=>{s.of('plain');s.cylinder(0,.070,0,.0042,.0042,.118,0x26384f,0,0,8);s.cylinder(0,.006,0,.0012,.0042,.012,0x2a2a28,0,0,8);s.cylinder(0,.122,0,.0047,.0047,.026,0x18242f,0,0,8);s.of();},
  sheet:s=>{s.of('plain');s.box(0,0,0,.21,.002,.29,0xd9d3bd);for(let i=0;i<9;i++)s.box(-.012,.0013,-.10+i*.021,.15-(i%4)*.02,.0004,.003,0x5d6470);s.of();},
  cigarette:s=>{s.of('plain');s.cylinder(0,0,0,.004,.004,.060,0xe8e2d2,0,0,6);s.of('lamp');s.cylinder(0,-.033,0,.0044,.0044,.008,0xff7a3a,0,0,6);s.of();}
};
/**
 * Whoever holds something has his hand on it. A thing that stands by itself (the mop, the chair) is where it is, and the hands go
 * to it: grips() says for each hand where on it, and which way it leaves the hand on the thumb's side. What is light lies in the
 * hand of the model (fit), and goes where the hand goes. free: how the fingers are of a hand that has nothing to hold.
 */
const GRASP={pose:{...HAND_POSES.grip,wrap:WRAP.handle}},BOARD={...ON_THE_PALM[0],hand:{pose:{...ON_THE_PALM[0].hand.pose,wrap:WRAP.board}}},at=new V(),way=new V(),elbow=new V(),R=new THREE.Quaternion();
/** Something in the metres of a hand (HumanHand.js: along -Y, the palm to -X, the thumb to -Z), on the wrist of a model. */
const inHand=(model,i,thing)=>{const space=new THREE.Group();space.rotation.y=P-(i?-1:1)*P/2;space.add(thing);model.getObjectByName(i?'WristR':'WristL').add(space);return space;};
/** The pen between thumb and two fingers: where its point is, and the way it leans back over the hand. */
const PEN={at:[-.1106,-.1083,-.0112],axis:[.939,.1955,-.283]};
const grab=(one,i,x,y,z,ax,ay,az,ex,ey,ez,kind)=>{const s=one.root.scale;at.set(x*s.x,y*s.y,z*s.z);gripAt(one.grip[i],at,way.set(ax,ay,az),elbow.set(ex,ey,ez),i?1:-1,kind);};
const penIn=model=>{const pen=addModel(new THREE.Group(),'crew-pen',HOLDS.pen);pen.quaternion.setFromUnitVectors(new V(0,1,0),new V(...PEN.axis).normalize());pen.position.set(...PEN.at);pen.name='Crew_Pen';inHand(model,1,pen);};
const HELD={
  wheelchair:{make(root){const m=addModel(root,'crew-wheelchair',s=>wheelchair(s,0,.56,0x4b5c60));m.position.set(0,0,-.80);m.rotation.y=P;return m;},
    hands(one){for(let i=0;i<2;i++){const s=i?1:-1;grab(one,i,s*.25,.943,-.365,0,0,-1,s*.33,1.02,.14);}return one.both;}},
  /** The two bars of the walking exercise (WingKit.js parallelBars), a hand on either. */
  bars:{hands(one,t){for(let i=0;i<2;i++){const s=i?1:-1;carryAt(one.grip[i],spot.set(s*.38,.8865,-.13-.05*s*sin(t*.9)),lead.set(-s*.05,-.03,-1),palm.set(0,-1,0),s);}return [0,1].map(i=>({hand:LIES,hold:one.grip[i]}));}},
  mop:{make(root){const m=addModel(root,'crew-mop',HOLDS.mop);m.position.set(.02,0,-.46);m.rotation.x=.24;return m;},
    hands(one){
      const m=one.held;m.updateMatrix();way.set(0,1,0).applyQuaternion(R.setFromRotationMatrix(m.matrix));const {x,y,z}=way;
      at.set(0,1.17,-.02).applyMatrix4(m.matrix);grab(one,0,at.x,at.y,at.z,x,y,z,-.34,1.10,.04);at.set(0,.84,-.02).applyMatrix4(m.matrix);grab(one,1,at.x,at.y,at.z,x,y,z,.34,1.02,.08);return one.both;}},
  chart:{reach:true,
    // The board lies on his left hand and forearm, the thumb over its edge; the right one writes on it.
    fit(model){const lies=new THREE.Group(),m=addModel(lies,'crew-chart',HOLDS.chart);m.rotation.x=-P/2;layInHand(lies,model.getObjectByName('WristL'));lies.position.x+=.035;
      penIn(model);return m;},
    hands(one,t,a){
      const m=one.held;if(!m)return null;const u=t*.33%1,line=Math.floor(t*.33)%5;
      m.updateWorldMatrix(true,false);at.set(-.05+.10*Math.min(1,u*1.3),.07-line*.026,.012+.05*a).applyMatrix4(m.matrixWorld);one.root.worldToLocal(at);
      grab(one,1,at.x,at.y,at.z,.42,.72,.50,.36,1.02,.02,PEN);return [BOARD,{hand:{pose:HAND_POSES.pen},hold:one.grip[1]}];}},
  cigarette:{fit(model){const m=addModel(new THREE.Group(),'crew-cigarette',HOLDS.cigarette);m.position.set(-.020,-.136,-.0145);m.rotation.set(0,0,P/2-.30);inHand(model,1,m);return m;},
    hands:()=>SMOKES}
};
const SMOKES=[null,{hand:{pose:{...HAND_POSES.rest,index:[.30,.42,.20,.05],middle:[.36,.46,.24,-.03],ring:[.86,1.0,.5,0],little:[.98,1.06,.5,0],thumb:[.30,.34,.30,-.05]}}}];

// ---- at a table -------------------------------------------------------------------------------------------------------
/**
 * Whoever sits or works at something has his hands on it, not in it. who.top: how high it is; who.edge: how far before him it begins.
 * who.stop: no farther than this, because something stands there. who.writes: with a pen, on a sheet of his own; 'there' on what lies there.
 * who.tuck: the feet drawn back under the chair, before the foot of a table.
 * Both are measured on the floor (scripts/test-people-and-things.mjs holds them to it). The hands lie, write, or go on with their
 * work as the pose moves them, but never lower than the top; the elbows point outwards, over the edge.
 */
const LIES={pose:{thumb:[-.30,.02,-.06,.42],index:[-.05,.03,.02,.06],middle:[-.05,.04,.03,0],ring:[-.04,.05,.03,-.04],little:[-.03,.06,.04,-.10]}},BENT={pose:{...HAND_POSES.rest,index:[.16,.26,.16,.03],middle:[.18,.30,.18,0],ring:[.20,.34,.20,-.02],little:[.24,.36,.22,-.05]}},WRITES={pose:HAND_POSES.pen};
const palm=new V(),lead=new V(),spot=new V();
const put=(one,i,hand,x,y,z,fx,fy,fz,px=0,py=-1,pz=0,ox=1,oy=-.15,oz=.15)=>{const s=i?1:-1,to=one.on[i];carryAt(to.hold,spot.set(x*s,y,z),lead.set(fx*s,fy,fz),palm.set(px*s,py,pz),s);to.hand=hand;to.pole.set(ox*s,oy,oz);return to;};
const TABLE={
  study(one,t,a,k,top,edge){
    put(one,0,LIES,.165,top+.013,-edge-.105,-.42,0,-.9);
    if(one.who.writes){
      const u=t*.31%1,line=Math.floor(t*.31)%6,on=one.on[1];grab(one,1,.015+.115*Math.min(1,u*1.25),top+.007+.05*a,-edge-.20+line*.012,.42,.72,.50,.40,top+.05,-.02,PEN);
      on.hold.at.copy(one.grip[1].at);on.hold.q.copy(one.grip[1].q);on.hand=WRITES;on.pole.set(1,-.1,.35);
    }else put(one,1,LIES,.155+.012*sin(t*.7+k)*(1-a),top+.013,-edge-.125,-.36,0,-.93);
  },
  /** One forearm before the other, the head over them. */
  slumped(one,t,a,k,top,edge){put(one,0,LIES,-.02,top+.013,-edge-.265,-.96,0,-.26,0,-1,0,.9,.34,.10);put(one,1,LIES,.00,top+.013,-edge-.165,-.98,0,-.18,0,-1,0,.9,.34,.22);},
  /** In his lap, under the table. */
  lap(one,t,a,k,top,edge,seat){for(let i=0;i<2;i++)put(one,i,BENT,.085,seat+.128,-Math.min(.25,edge+.02),-.40,-.10,-.9,0,-1,0,.75,-.2,.6);},
  /** At his work: where the pose has the hands, but on the top and level with it. */
  work(one,t,a,k,top){
    const {rig,root}=one;root.updateWorldMatrix(true,true);
    for(let i=0;i<2;i++){
      const s=i?1:-1,elbow=rig.elbows[i],hand=elbow.children.find(c=>c.isGroup),to=one.on[i];
      root.worldToLocal(hand.getWorldPosition(at)).multiply(root.scale);root.worldToLocal(elbow.getWorldPosition(way)).multiply(root.scale);lead.subVectors(at,way).setY(0).normalize();lead.y=-.05;
      // The palms towards each other as far as what is between them.
      palm.set(-s*.45,-.9,0);spot.copy(at).addScaledVector(lead,.088);if(one.who.stop)spot.z=Math.max(spot.z,-one.who.stop+.09);spot.y=clamp(at.y-.055,top+.026,top+.085);carryAt(to.hold,spot,lead,palm,s);to.hand=BENT;to.pole.set(s*.6,-.45,.55);
    }
  }
};
const AT_TABLE={study:'study',write:'study',slumped:'slumped',seated:'lap',nap:'lap'};

let count=0;
/**
 * who: {id, model:'crewm', x, z, yaw, y, pose, seat, tint, size:[wide, tall], holds, top, edge, stop, writes, tuck, voice, label, walk:[[x,z],…], solid}
 * Returns {id, root, tick(dt, {eye, speaking})}. yaw: he looks along -Z at 0.
 */
export function addCrew(zone,who,wing=null){
  const root=new THREE.Group(),{pose='stand',yaw=0,y=0,seat=.47,size=[1,1]}=who,flat=pose==='asleep',k=count++%7;
  root.name='Crew_'+who.id;root.scale.set(size[0],size[1],size[0]);zone.zoneGroup.add(root);
  const rig=jointedFigure(root);rig.gaze=0;rig.tuck=who.tuck||0;
  // Asleep he lies on his back, his feet at x, z and his crown away from where he would look: at yaw P it points to -Z.
  const place=()=>{root.position.set(who.x,y,who.z);root.rotation.set(flat?P/2:0,yaw,0,'YXZ');};place();
  if(flat||SITS.has(pose)||pose==='kneel')for(const c of rig.contacts)c.visible=false;
  const holds=HELD[who.holds],held=holds?.make?.(root)||null,hands=who.top!==undefined?TABLE[AT_TABLE[pose]||'work']:null;
  if(who.writes===true){const sheet=addModel(root,'crew-sheet',HOLDS.sheet);sheet.position.set(.03,(who.top+.0015)/size[1],-(who.edge+.17)/size[0]);sheet.rotation.y=.06*(k-3);}
  const person=dressAs(root,rig,'person-'+who.model,{reach:!!holds?.reach,onReady(model){
    if(holds?.fit)one.held=holds.fit(model);
    if(who.writes)penIn(model);
    // rig.hips is what the figure is seen by: here there is nothing but what he holds.
    rig.hips.visible=true;
    // Under a blanket nobody has legs: they would only stand out of it.
    if(who.covered)model.traverse(o=>{if(o.isBone&&/^Leg/.test(o.name))o.scale.setScalar(.02);});
    if(who.tint!==undefined)model.traverse(o=>{const m=o.isMesh&&o.material;if(!m||!/Cloth/.test(m.name))return;m.color.setHex(who.tint).multiplyScalar(1.5);m.emissive.copy(m.color).multiplyScalar(.10);});
  }});
  if(who.voice){
    const high=flat?.5:SITS.has(pose)?1.30:pose==='kneel'?1.25:1.75,hit=new THREE.Mesh(new THREE.BoxGeometry(flat?.6:.52,flat?1.8:high,flat?.45:.46),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    hit.name='CrewVoice_'+who.id;hit.position.y=flat?.95:high/2;hit.userData={interactable:true,id:'CREW_'+who.id.toUpperCase(),type:'ward_voice',voice:who.voice,label:who.label||'說話'};root.add(hit);zone.interactables.push(hit);
  }
  let body=null;
  if(who.solid!==false&&!flat&&!who.walk){body=new B(new V(who.x-.20,0,who.z-.18),new V(who.x+.20,1.75,who.z+.18));body.person=true;zone.colliders.push(body);}
  let time=k*1.7+(who.x%1),attention=0,near=0;
  const grip=[0,1].map(()=>({at:new V(),q:new THREE.Quaternion()})),both=grip.map(hold=>({hand:GRASP,hold}));
  const one={id:who.id,who,root,rig,person,body,wing,held,grip,both,on:hands?[0,1].map(()=>({hand:LIES,hold:{at:new V(),q:new THREE.Quaternion()},pole:new V()})):null,speaker:null,z:who.z,
    tick(dt,{eye=null,speaking=false}={}){
      time+=dt;const far=eye?Math.hypot(who.x-eye.x,who.z-eye.z):9;
      near=damp(near,far<2.6&&!SHUT[pose]?.55:0,3,dt);attention=damp(attention,speaking?1:near,5,dt);
      if(eye){const to=Math.atan2(root.position.x-eye.x,root.position.z-eye.z)-yaw;rig.gaze=damp(rig.gaze,far<3.2?clamp(Math.atan2(sin(to),Math.cos(to)),-.85,.85):0,4,dt);}
      rig.update(dt,{z:one.z},null,{heading:yaw});
      if(!who.walk)place();
      POSES[pose](rig,time,attention,k,seat,who.edge);
      hands?.(one,time,attention,k,who.top,who.edge??.25,seat);
      if(held&&who.holds==='mop'){held.position.x=.02+.16*sin(time*1.45)*(1-attention);held.rotation.y=.24*sin(time*1.45)*(1-attention);}
      const blink=Math.max(0,1-Math.abs((time+k)%4.3-.13)/.12);
      person.wear(dt,{lids:Math.max(blink,(SHUT[pose]||0)*(1-attention)),jaw:speaking?Math.abs(sin(time*12)+.22*sin(time*19))*.55:0,brow:.14+.3*attention,hands:holds?.hands(one,time,attention)||one.on});
    }};
  one.tick(0);return one;
}
