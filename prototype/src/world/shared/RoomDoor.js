// RoomDoor.js - the doors of the rooms. Every doorway that is cut for a room (FloorWings.js) and every passage between
// two rooms gets one here, after the floor is furnished: of wood, of iron or of glass, as the room asks for. A leaf
// swings into the room where there is space for it, otherwise it runs into the wall. None of them has a lock: whoever
// stands before it opens and shuts it. The ones that never open are at the end.
import * as THREE from 'three';
import {addModel} from '../../art/NightFurnishings.js';
import {inTheWay,travel} from '../../art/DoorTravel.js';
import {printed} from '../../art/LiftLanding.js';

const P=Math.PI,H=P/2,B=THREE.Box3,V=THREE.Vector3;
const THICK=.046,AJAR=1.66,GRASP=.17;
const steel=0xa3aaa2,iron=0x2c3532,brass=0x9c8450;

// ---- what a leaf looks like: from its hinge along +X, both faces alike ------------------------------------------
const lever=(s,x,c=steel)=>{for(const e of [-1,1]){s.box(x,1.03,e*(THICK/2+.004),.045,.20,.008,c);s.cylinder(x,1.06,e*(THICK/2+.028),.011,.011,.045,c,H,0,10);s.box(x-.052,1.06,e*(THICK/2+.050),.125,.020,.018,c);}};
const LEAF={
  wood:(w,h,slides,tone=0x856240)=>s=>{
    s.of('wood');s.box(w/2,h/2,0,w,h,THICK,tone);
    // Two panels, and between them a strip of glass one can look through before opening.
    for(const e of [-1,1]){
      for(const [y,t] of [[h*.23,h*.30],[h*.60,h*.24]]){s.box(w/2,y,e*(THICK/2+.003),w-.24,t,.006,0x745434);s.box(w/2,y,e*(THICK/2+.007),w-.36,t-.12,.006,0x8f6c48);}
      s.of('metal');s.box(w/2,.11,e*(THICK/2+.004),w-.05,.20,.006,steel);
      s.of('plain');s.box(w/2,h*.845,e*(THICK/2+.002),w*.36,h*.16,.004,0x1b2b30);s.of('wood');for(const d of [-1,1]){s.box(w/2+d*w*.19,h*.845,e*(THICK/2+.006),.026,h*.17+.03,.014,0x5c4029);s.box(w/2,h*.845+d*h*.087,e*(THICK/2+.006),w*.40,.026,.014,0x5c4029);}
    }
    s.of('metal');if(slides)for(const e of [-1,1]){s.box(w-.075,1.06,e*(THICK/2+.006),.05,.34,.010,steel);s.box(w-.075,1.06,e*(THICK/2+.012),.026,.24,.006,iron);}else{lever(s,w-.075,brass);for(const y of [.25,h/2,h-.25])s.cylinder(.004,y,0,.012,.012,.11,brass,0,0,10);}s.of();
  },
  iron:(w,h,slides,tone=0x56655e)=>s=>{
    s.of('paint');s.box(w/2,h/2,0,w,h,THICK,tone);
    for(const e of [-1,1]){
      s.of('paint');s.box(w/2,h*.72,e*(THICK/2+.003),w-.20,h*.40,.006,0x4d5b54);s.box(w/2,h*.27,e*(THICK/2+.003),w-.20,h*.34,.006,0x4d5b54);
      // Louvres at the foot, a small pane with wire in it, rivets along the edge.
      s.of('metal');for(let i=0;i<5;i++)s.box(w/2,.24+i*.052,e*(THICK/2+.010),w-.44,.020,.012,0x6b776f,.5*e);
      s.of('plain');s.box(w/2,h*.80,e*(THICK/2+.007),.26,.26,.004,0x16211f);s.of('metal');for(const d of [-1,0,1]){s.box(w/2+d*.065,h*.80,e*(THICK/2+.010),.004,.26,.003,0x59645e);s.box(w/2,h*.80+d*.065,e*(THICK/2+.010),.26,.004,.003,0x59645e);}
      for(const d of [-1,1]){s.box(w/2+d*.145,h*.80,e*(THICK/2+.009),.03,.32,.012,0x6b776f);s.box(w/2,h*.80+d*.145,e*(THICK/2+.009),.32,.03,.012,0x6b776f);}
      for(let i=0;i<9;i++)for(const x of [.035,w-.035])s.oval(x,.16+i*(h-.32)/8,e*(THICK/2+.003),.010,.010,.006,0x7f8a82);
      s.of('metal');if(!slides){s.box(w/2,1.02,e*(THICK/2+.045),w-.30,.045,.030,steel);for(const x of [.17,w-.17])s.box(x,1.02,e*(THICK/2+.024),.05,.075,.045,iron);}
      else{s.box(w-.09,1.06,e*(THICK/2+.030),.026,.42,.024,steel);for(const d of [-.17,.17])s.box(w-.09,1.06+d,e*(THICK/2+.016),.026,.03,.032,iron);}
    }
    if(!slides)for(const y of [.25,h/2,h-.25])s.cylinder(.004,y,0,.014,.014,.13,iron,0,0,10);s.of();
  },
  glass:(w,h,slides)=>s=>{
    s.of('metal');for(const x of [.032,w-.032])s.box(x,h/2,0,.064,h,THICK,0x8b958f);s.box(w/2,h-.045,0,w,.09,THICK,0x8b958f);s.box(w/2,.11,0,w,.22,THICK,0x7d8781);
    // A band at the height of the eyes, so that nobody walks into it.
    s.of('plain');for(const e of [-1,1]){s.box(w/2,1.38,e*.006,w-.13,.035,.002,0xcfd6cc);s.box(w/2,1.46,e*.006,w-.13,.012,.002,0xcfd6cc);}
    s.of('metal');for(const e of [-1,1]){s.box(w-.105,1.06,e*(THICK/2+.034),.024,.46,.022,steel);for(const d of [-.19,.19])s.box(w-.105,1.06+d,e*(THICK/2+.014),.024,.028,.040,0x6b756f);}
    if(!slides)for(const y of [.25,h-.25])s.box(.02,y,0,.055,.12,THICK+.02,0x6b756f);s.of();
  }
};
/** The leaf that slides hangs from a rail over the opening. */
const rail=(w,h)=>s=>{s.of('metal');s.box(0,h+.012,0,w,.024,.07,0x6b756f);s.of();};

export class RoomDoor{
  /** x,z: the middle of the doorway. yaw 0: the wall runs along x, H: along z. into: the side the leaf swings to, along
      the door's own z. mode 'swing' | 'slide', side: where a single leaf hangs or runs to. fixed: it never opens. */
  constructor(zone,{id,x,z,yaw=0,width=1.3,height=2.4,kind='wood',tone,mode='swing',side=-1,into=1,at=0,fixed=null,shut=false,title=''}){
    Object.assign(this,{zone,id,width,height,kind,mode,fixed,title,standsOpen:!shut&&!fixed,wings:[]});
    const m=zone.gf.materials,tall=height-.045,pair=width>1.56,wide=(pair?width/2:width)-.012,slides=mode==='slide';
    this.root=new THREE.Group();this.root.name='RoomDoor_'+id;this.root.position.set(x,0,z);this.root.rotation.y=yaw;zone.zoneGroup.add(this.root);
    this.data={interactable:true,id:'DOOR_'+id,doorId:id,type:'room_door',doorLeaf:true,label:'關門'};
    this.leaves=(pair?[-1,1]:[side]).map(from=>{
      // A leaf that swings hangs at the side it is named for; one that slides runs to it, its handle comes last.
      const hang=slides?from:from,leaf=new THREE.Group();leaf.position.set(hang*(width/2-.004),.012,at);leaf.userData.home=hang<0?0:P;leaf.rotation.y=leaf.userData.home;this.root.add(leaf);
      const body=addModel(leaf,`room-door-${kind}-${wide.toFixed(2)}-${tall.toFixed(2)}-${slides?1:0}-${tone||0}`,LEAF[kind](wide,tall,slides,tone));body.name='RoomDoorLeaf';body.userData={...this.data,moves:true};const faces=[body];
      if(kind==='glass'){
        this.clear=zone.roomDoorGlass??=Object.assign(m.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.17,depthWrite:false});
        const pane=new THREE.Mesh(new THREE.PlaneGeometry(wide-.12,tall-.30),this.clear);pane.position.set(wide/2,.22+(tall-.30)/2,0);pane.name='RoomDoorPane';pane.userData={...this.data,moves:true};leaf.add(pane);faces.push(pane);
      }
      for(const face of faces)zone.interactables.push(face);
      leaf.userData.faces=faces;leaf.userData.from=from;leaf.userData.wide=wide;return leaf;
    });
    if(slides){
      addModel(this.root,`room-door-rail-${width}-${height}`,rail(width,height-.03)).name='RoomDoorRail';
      // Run into the wall only a hand's breadth of it is left: there one takes hold of it.
      this.grips=this.leaves.map(leaf=>{const g=new THREE.Mesh(new THREE.BoxGeometry(.30,1.1,.34),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));g.position.set(leaf.userData.from*(width/2-.06),1.1,0);g.name='RoomDoorGrip';g.userData={...this.data};this.root.add(g);zone.interactables.push(g);return g;});
    }
    this.sign=slides?0:into;
    this.root.updateWorldMatrix(true,true);
    this.closedBox=new B(new V(-width/2,0,at-.07),new V(width/2,height,at+.07)).applyMatrix4(this.root.matrixWorld);
    // The one who hunts does not stop at a door like this one. He only needs a moment for it.
    this.closedBox.yields=!fixed;this.closedBox.door=this;
    this.closed=false;this.setClosed(true);if(this.standsOpen)this.setClosed(false);
    // Among the doors that are pressed by hand, so that whoever looks for doors finds these too.
    this.keepOpen=this.standsOpen;(zone.roomDoors??={})[id]=this;(zone.keyedDoors??={})[id]=this;
  }
  get parts(){return [...this.leaves.flatMap(leaf=>leaf.userData.faces),...(this.grips||[])];}
  setClosed(closed){
    if(this.fixed)closed=true;
    const moved=[];this.closed=closed;
    for(const leaf of this.leaves){
      const {home,from,wide}=leaf.userData;
      if(this.mode==='slide'){const was=leaf.position.x;leaf.position.x=from*(this.width/2-.004)+(closed?0:from*(wide-GRASP));moved.push([leaf.position,'x',was]);}
      else{const was=leaf.rotation.y;leaf.rotation.y=home+(closed?0:from*this.sign*AJAR);moved.push([leaf.rotation,'y',was,(angle,eye)=>inTheWay(leaf,wide,angle,eye)]);}
    }
    const list=this.zone.colliders,i=list.indexOf(this.closedBox);
    if(closed&&i<0)list.push(this.closedBox);if(!closed&&i>=0)list.splice(i,1);
    for(const part of this.parts)part.userData.label=this.fixed?'試試門把':closed?'開門':'關門';
    for(const grip of this.grips||[])grip.userData.interactable=!closed;
    travel(this.zone,moved,!closed);this.root.updateWorldMatrix(true,true);
  }
  /** Not while somebody stands in it. */
  toggle(position){
    if(this.fixed)return false;
    if(!this.closed&&position&&new B(new V(position.x-.34,0,position.z-.34),new V(position.x+.34,1.95,position.z+.34)).intersectsBox(this.closedBox))return false;
    this.setClosed(!this.closed);return true;
  }
}

// ---- which door a room has -----------------------------------------------------------------------------------------
/** By the room's id, the first that fits. Everything else has a door of wood. */
const KINDS=[
  [/_(kitchen|depot|laundry|water|film|cold|stock|sterile|tapes|linen|or1|or2|court|shop|stage|boiler|mortuary|garage)$/,'iron'],
  [/^1f_clinics$|_(play|lookout|critical|garden|glasshouse|icu|recovery|dialysis|windows|reception|prep|scrub|terrace|activity|bath|day|dayroom|salon|lab|therapy|pt|ot|library|reading|pantry|passage|weigh|meals)$/,'glass'],
];
/** Rooms somebody has shut behind him: there is nothing in them one has to run to. */
const LEFT_SHUT=/^(5f_(or1|or2|or3|water|spare|stock|talk)|7f_(702|703|707|709|710|bath|rest)|s2_(tapes|cold))$/;
const kindFor=(wing,opening)=>opening.kind||KINDS.find(([test])=>test.test(wing?.id||''))?.[1]||'wood';

/** What stands in the way of a leaf that swings: tried along the whole quarter circle, from the floor to the head. */
function swingFree(zone,{axis,center,width,height},face,into,side,half,hung){
  const hinge=center+side*width/2,point=new V();
  const boxes=zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty()&&!b.door&&b.max.y>.12&&b.min.y<height-.1);
  for(let a=.12;a<=AJAR+.02;a+=.11)for(let r=.2;r<=half+.02;r+=.12){
    const along=hinge-side*r*Math.cos(a),across=face+into*r*Math.sin(a);if((across-face)*into<.07)continue;
    for(const y of [.2,.8,1.5,2.1]){point.set(axis==='x'?along:across,y,axis==='x'?across:along);if(boxes.some(b=>b.containsPoint(point))||hung.some(b=>b.containsPoint(point)))return false;}
  }
  return true;
}
/** Whether the wall goes on beside the doorway for as long as the leaf is, so that it can run into it unseen. */
function pocketFree(zone,{axis,center,width},mid,side,long){
  const point=new V();
  for(let u=.1;u<=long+.02;u+=.1){const along=center+side*(width/2+u);point.set(axis==='x'?along:mid,1.2,axis==='x'?mid:along);if(!zone.colliders.some(b=>b?.isBox3&&!b.door&&b.containsPoint(point)))return false;}
  return true;
}
/** How far it is, inside the room, from the edge of the doorway to the wall that stands across to it. */
function toWall(zone,{axis,center,width},face,into,side){
  const point=new V(),walls=zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty()&&!b.door&&b.max.y>2.1&&b.min.y<.3);
  for(let u=.02;u<4;u+=.06)for(const deep of [.45,.95]){const along=center+side*(width/2+u),across=face+into*deep;point.set(axis==='x'?along:across,1.2,axis==='x'?across:along);if(walls.some(b=>b.containsPoint(point)))return u;}
  return 9;
}
/** Hangs a door in every doorway of the floor that has none yet. */
export function hangRoomDoors(zone){
  const taken=[...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})].map(d=>d?.closedBox).filter(b=>b?.isBox3&&!b.isEmpty()),hung=[],places=[];
  const count=new Map(),name=id=>{const n=(count.get(id)||0)+1;count.set(id,n);return n>1?id+'_'+n:id;};
  for(const wing of zone.wings||[])for(const o of wing.openings||[]){
    if(o.free||o.bare)continue;
    const face=o.axis==='x'?(o.inside>0?wing.rect[1]:wing.rect[3]):o.inside>0?wing.rect[0]:wing.rect[2];
    places.push({...o,id:name(wing.id),wing,inside:o.inside,near:Math.min(o.outer,face),far:Math.max(o.outer,face),face});
  }
  // Doorways in the walls a room has inside: the leaf may go to either side of them.
  for(const wing of zone.wings||[])for(const o of wing.inner||[])if(!o.bare)places.push({...o,id:name(wing.id+'_in'),wing,inside:1,inner:true,near:o.at-o.thick/2,far:o.at+o.thick/2,face:o.at+o.thick/2});
  for(const o of zone.passages||[])if(!o.bare&&o.far!==undefined)places.push({...o,id:name(o.id||'passage'),inside:o.into||1,face:(o.into||1)>0?o.far:o.near});
  for(const o of places){
    const height=o.height??2.4,along=o.axis==='x',mid=(o.near+o.far)/2,spot=along?[o.center,mid]:[mid,o.center];
    const volume=new B(new V(along?o.center-o.width/2+.05:mid-.3,.2,along?mid-.3:o.center-o.width/2+.05),new V(along?o.center+o.width/2-.05:mid+.3,2,along?mid+.3:o.center+o.width/2-.05));
    if(taken.some(b=>b.intersectsBox(volume)))continue;
    const pair=o.width>1.56,half=pair?o.width/2:o.width,kind=kindFor(o.wing,o),opening={axis:o.axis,center:o.center,width:o.width,height};
    // It hangs on the side of the nearer wall, so that it lies against that wall when it is open and hides nothing of the room.
    // In the middle of a wide room it does not matter.
    const right=toWall(zone,opening,o.face,o.inside,1),lies=o.hinge||(right<1.6&&right<toWall(zone,opening,o.face,o.inside,-1)-.1?1:-1),sides=[lies,-lies];
    // Into the room, hinged at either side; into the wall, whole or in halves; at last to the outside.
    let pick=null;const swing=(into,face)=>{for(const side of pair?[1]:sides)if(swingFree(zone,opening,face,into,side,half,hung)&&(!pair||swingFree(zone,opening,face,into,-1,half,hung))){pick={mode:'swing',side,into,at:face-into*.06-mid};return true;}return false;};
    const slide=()=>{for(const side of pair?[1]:sides)if(pocketFree(zone,opening,mid,side,half-GRASP)&&(!pair||pocketFree(zone,opening,mid,-1,half-GRASP))){pick={mode:'slide',side,into:1,at:o.slideAt||0};return true;}return false;};
    if(o.leaf==='slide'?!slide()&&!swing(o.inside,o.face):kind==='glass'?!slide()&&!swing(o.inside,o.face):!swing(o.inside,o.face)&&!slide())swing(-o.inside,o.inside>0?o.near:o.far);
    if(!pick){(zone.doorConflicts??=[]).push(o.id);pick={mode:'swing',side:-1,into:o.inside,at:o.face-o.inside*.06-mid};}
    // For a wall along z the door is turned: its own z looks along x then, its own x against z.
    const turned=!along,door=new RoomDoor(zone,{id:o.id,x:spot[0],z:spot[1],yaw:turned?H:0,width:o.width,height,kind,tone:o.tone,mode:pick.mode,side:turned?-pick.side:pick.side,into:pick.into,at:pick.at,shut:!!(o.shut??(!o.inner&&LEFT_SHUT.test(o.wing?.id||''))),title:o.wing?.name||o.title||''});
    door.wing=o.wing||null;
    if(pick.mode==='swing')for(const side of pair?[-1,1]:[pick.side]){const hinge=o.center+side*o.width/2,a=hinge-.06,b=hinge+.06,c=pick.into>0?o.face:o.face-half,d=pick.into>0?o.face+half:o.face;hung.push(along?new B(new V(a,0,c),new V(b,height,d)):new B(new V(c,0,a),new V(d,height,b)));}
  }
}
// ---- the ones that never open ----------------------------------------------------------------------------------------
/** The stairs, beside the lifts of nearly every floor: [x, the face of the wall]. Locked at night, on both sides. */
const STAIRS=Object.freeze({first_campus_1f:[-13.8,15.89],first_campus_4f:[-6.72,9.89],first_campus_5f:[-6.72,9.89],first_campus_7f:[5.55,9.89],first_campus_8f:[-4.8,13.39],second_campus_1f:[68.2,9.89],second_campus_2f:[68.2,12.39],second_campus_5f:[68.2,9.89],second_campus_std:[68.2,9.89]});
export function hangLockedDoors(zone,zoneId){
  const at=STAIRS[zoneId];if(!at)return;
  lockedDoor(zone,{id:'stairs',x:at[0],z:at[1],yaw:P,title:'安全梯',fixed:'「安全梯鎖著。門上貼了張紙：夜間請搭電梯。」'});
}
/** A shut door on a wall: its frame, its leaf, a plate over it. yaw: the way it looks. */
export function lockedDoor(zone,{id,x,z,yaw,title,fixed,width=1.06,kind='iron'}){
  const height=2.2,frame=addModel(zone.zoneGroup,`room-door-frame-${width}`,s=>{s.of('metal');for(const e of [-1,1])s.box(e*(width/2+.045),height/2,.045,.09,height+.09,.10,0x3f4b46);s.box(0,height+.035,.045,width+.18,.09,.10,0x3f4b46);s.box(0,.006,.05,width,.012,.09,steel);s.of();});
  frame.name='RoomDoor_frame';frame.position.set(x,0,z);frame.rotation.y=yaw;
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.86,.24),new THREE.MeshBasicMaterial({map:printed(430,120,c=>{c.fillStyle='#17403b';c.fillRect(0,0,430,120);c.strokeStyle='#a18452';c.lineWidth=5;c.strokeRect(5,5,420,110);c.fillStyle='#ede4c6';c.textAlign='center';c.textBaseline='middle';c.font='bold 62px sans-serif';c.fillText(title,215,64,390);})}));
  plate.name='RoomDoor_plate';plate.position.set(x+Math.sin(yaw)*.012,height+.30,z+Math.cos(yaw)*.012);plate.rotation.y=yaw;zone.zoneGroup.add(plate);
  return new RoomDoor(zone,{id,x:x+Math.sin(yaw)*.045,z:z+Math.cos(yaw)*.045,yaw,width,height,kind,mode:'swing',side:-1,into:1,at:0,fixed,title});
}
/** A door is drawn while the room behind it is, and from outside as long as one can see that far. */
export function showRoomDoors(zone,eye){
  for(const door of Object.values(zone.roomDoors||{})){
    const p=door.root.position,far=Math.hypot(p.x-eye.x,p.z-eye.z);door.root.visible=far<9||!door.wing||door.wing.group.visible;
  }
}
