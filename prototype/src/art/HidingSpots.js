import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {disposeZoneArt} from './ArtResources.js';

// Places to hide from the knife stalker: a steel locker, the underside of a
// parked gurney and a drawn bed curtain. Each is solid furniture; the player
// gets inside with E. Positions are authored against the default floor plan
// and re-checked when the floor loads, so a spot that no longer fits is left out.

export const HIDE_KINDS=Object.freeze({
  locker:{width:.86,depth:.6,height:1.98,eye:1.52,inset:0,label:'躲進鐵櫃',inside:'鐵櫃裡'},
  gurney:{width:2,depth:.78,height:.86,eye:.34,inset:0,label:'鑽到推床底下',inside:'推床底下'},
  curtain:{width:1.3,depth:.8,height:2.12,eye:1.5,inset:-.06,label:'躲到隔簾後面',inside:'隔簾後面'}
});

// A cupboard is a cupboard: where one stands in a room that would not have a steel locker it is painted,
// and named, after what is kept in it.
const PAINT={steel:[0x66756c,.58,.35],enamel:[0x7f8f88,.52,.25],wood:[0x5b4232,.74,.02],green:[0x44584a,.66,.12],court:[0x4f6470,.56,.3]};
const cupboard=(what,paint)=>({kind:'locker',wing:true,paint,label:'躲進'+what,inside:what+'裡'});

// yaw: the side the player enters from faces (sin yaw, cos yaw).
export const HIDING_SPOTS=Object.freeze({
  first_campus_4f:[
    {id:'4f_locker',kind:'locker',x:-7.58,z:7.9,yaw:Math.PI/2},
    {id:'4f_gurney',kind:'gurney',x:-5,z:9.47,yaw:Math.PI},
    {id:'4f_curtain',kind:'curtain',x:7.45,z:3.82,yaw:-Math.PI/2},
    {id:'4f_locker_east',kind:'locker',x:7.58,z:8.9,yaw:-Math.PI/2},
    {id:'4f_therapy_curtain',kind:'curtain',x:13.2,z:-8.75,yaw:0,wing:true},
    {id:'4f_pt_curtain',kind:'curtain',x:30.97,z:-5.45,yaw:-Math.PI/2,wing:true},
    {id:'4f_pt_locker',...cupboard('更衣櫃','enamel'),x:22.15,z:-.7,yaw:Math.PI/2},
    {id:'4f_ot_cupboard',...cupboard('材料櫃','wood'),x:16.6,z:-9.75,yaw:Math.PI},
    {id:'4f_speech_cupboard',...cupboard('教具櫃','wood'),x:22.15,z:-15.70,yaw:Math.PI/2},
    {id:'4f_pantry_aprons',...cupboard('圍裙櫃','enamel'),x:8.74,z:8.5,yaw:Math.PI/2},
    {id:'4f_pantry_cupboard',...cupboard('碗盤櫃','green'),x:26.4,z:10.36,yaw:Math.PI}
  ],
  first_campus_2f:[
    {id:'2f_gurney',kind:'gurney',x:-.62,z:-12.2,yaw:-Math.PI/2},
    {id:'2f_locker',kind:'locker',x:-16.45,z:9.3,yaw:-Math.PI/2,wing:true},
    {id:'2f_curtain',kind:'curtain',x:-17.05,z:-5.05,yaw:0,wing:true},
    {id:'2f_dental_cupboard',...cupboard('器械櫃','enamel'),x:-16.86,z:-14.05,yaw:0},
    {id:'2f_drugs_cupboard',...cupboard('布單櫃','enamel'),x:8.46,z:11.33,yaw:-Math.PI/2},
    {id:'2f_locker_lobby',kind:'locker',x:-14.2,z:11.07,yaw:Math.PI},
    {id:'2f_xray_curtain',kind:'curtain',x:-12.35,z:-15.06,yaw:Math.PI,wing:true},
    {id:'2f_treatment_curtain',kind:'curtain',x:7.05,z:-4.14,yaw:Math.PI},
    {id:'2f_film_cupboard',...cupboard('片袋櫃','steel'),x:-21.55,z:-16.35,yaw:Math.PI/2},
    {id:'2f_sono_curtain',kind:'curtain',x:-4.28,z:-19.98,yaw:0,wing:true},
    {id:'2f_observation_locker',kind:'locker',x:16.55,z:-6.9,yaw:Math.PI/2,wing:true}
  ],
  first_campus_3f:[
    {id:'3f_locker',kind:'locker',x:12.5,z:-1.68,yaw:0},
    {id:'3f_gurney',kind:'gurney',x:11.72,z:1.9,yaw:Math.PI},
    {id:'3f_curtain',kind:'curtain',x:-21.46,z:2.4,yaw:Math.PI/2,wing:true},
    {id:'3f_locker_lobby',kind:'locker',x:-13,z:11.07,yaw:Math.PI},
    {id:'3f_library_locker',kind:'locker',x:-1.43,z:-12.6,yaw:-Math.PI/2,wing:true},
    {id:'3f_reading_cupboard',...cupboard('報紙櫃','wood'),x:-21.55,z:-11.3,yaw:Math.PI/2}
  ],
  first_campus_5f:[
    {id:'t5_hall_locker',kind:'locker',x:15.86,z:7.3,yaw:-Math.PI/2},
    {id:'t5_curtain',kind:'curtain',x:6.47,z:-3.35,yaw:-Math.PI/2,wing:true},
    {id:'t5_or_cabinet',...cupboard('器械櫃','enamel'),x:12.84,z:-15.32,yaw:Math.PI/2},
    {id:'t5_locker_dialysis',...cupboard('更衣櫃','enamel'),x:-7.98,z:1.55,yaw:Math.PI},
    {id:'t5_dialysis_curtain',kind:'curtain',x:17.42,z:.56,yaw:0,wing:true},
    {id:'t5_lounge_cupboard',...cupboard('被毯櫃','wood'),x:28.75,z:.45,yaw:0},
    {id:'t5_change_locker',kind:'locker',x:23.06,z:6.94,yaw:-Math.PI/2,wing:true},
    {id:'t5_gurney',kind:'gurney',x:5.6,z:-21.18,yaw:0}
  ],
  first_campus_7f:[
    {id:'r7_hall_locker',kind:'locker',x:-7.58,z:7.75,yaw:Math.PI/2},
    {id:'r7_wardrobe',...cupboard('棉被櫃','wood'),x:-4.9,z:-12.53,yaw:Math.PI},
    {id:'r7_laundry',...cupboard('被單櫃','enamel'),x:15.62,z:-13.3,yaw:Math.PI/2},
    {id:'r7_showers',...cupboard('毛巾櫃','wood'),x:-11.45,z:-21.28,yaw:0},
    {id:'r7_toilets',...cupboard('清潔用具櫃','enamel'),x:7.43,z:-12.46,yaw:Math.PI/2},
    {id:'r7_duty_locker',kind:'locker',x:-9.62,z:9.55,yaw:Math.PI,wing:true},
    {id:'r7_702_wardrobe',...cupboard('衣櫃','wood'),x:-5.6,z:-17.13,yaw:Math.PI},
    {id:'r7_704_wardrobe',...cupboard('空衣櫃','wood'),x:5.0,z:-12.53,yaw:Math.PI},
    {id:'r7_new_wardrobe',...cupboard('新衣櫃','wood'),x:31.08,z:9.0,yaw:-Math.PI/2},
    // The corridor of the new rooms has one way out: somewhere to hide on either side of it.
    {id:'r7_707_wardrobe',...cupboard('新衣櫃','wood'),x:30.62,z:.43,yaw:0,wing:true}
  ],
  second_campus_5f:[
    {id:'5f_locker',kind:'locker',x:64.42,z:8.25,yaw:Math.PI/2},
    {id:'5f_gurney',kind:'gurney',x:78.2,z:9.47,yaw:Math.PI},
    {id:'5f_dayroom_curtain',kind:'curtain',x:87.2,z:-6.02,yaw:Math.PI,wing:true},
    {id:'5f_garden_cupboard',...cupboard('毛毯櫃','wood'),x:85.0,z:-12.08,yaw:Math.PI},
    {id:'5f_meals_cupboard',...cupboard('餐具櫃','enamel'),x:86.45,z:5.95,yaw:Math.PI/2}
  ],
  // Floors whose only hiding places are in the added rooms.
  first_campus_1f:[
    {id:'1f_kitchen_locker',...cupboard('員工鐵櫃','enamel'),x:8.86,z:16.27,yaw:Math.PI},
    {id:'1f_play_cupboard',...cupboard('玩具櫃','wood'),x:-15.0,z:-8.53,yaw:Math.PI},
    {id:'1f_depot_cupboard',...cupboard('舊卷櫃','green'),x:-16.45,z:-14.55,yaw:-Math.PI/2},
    {id:'1f_clinic_curtain',kind:'curtain',x:6.02,z:-12.0,yaw:Math.PI,wing:true},
    {id:'1f_shop_cupboard',...cupboard('清潔用具櫃','enamel'),x:23.07,z:9.04,yaw:-Math.PI/2}
  ],
  first_campus_8f:[
    {id:'8f_hall_curtain',kind:'curtain',x:-9.28,z:-17.94,yaw:0,wing:true},
    {id:'8f_garden_shed',...cupboard('園藝工具櫃','green'),x:11.0,z:4.16,yaw:0},
    {id:'8f_passage_cupboard',...cupboard('展板櫃','wood'),x:11.78,z:-8.32,yaw:Math.PI}
  ],
  second_campus_1f:[
    {id:'s1_shuttle_locker',kind:'locker',x:65.03,z:-7.45,yaw:0,wing:true},
    {id:'s1_laundry_cupboard',...cupboard('布巾櫃','enamel'),x:92.36,z:7.35,yaw:-Math.PI/2},
    {id:'s1_salon_curtain',kind:'curtain',x:81.2,z:2.68,yaw:0,wing:true},
    {id:'s1_court_locker',...cupboard('器材櫃','court'),x:62.30,z:-8.45,yaw:Math.PI},
    {id:'s1_court_locker_west',...cupboard('球具櫃','court'),x:77.67,z:-18.99,yaw:-Math.PI/2}
  ],
  second_campus_2f:[
    {id:'s2_lab_locker',kind:'locker',x:80.6,z:-1.35,yaw:Math.PI/2,wing:true},
    {id:'s2_dorm_locker',kind:'locker',x:69.46,z:-16.45,yaw:-Math.PI/2,wing:true},
    {id:'s2_tape_cupboard',...cupboard('器材櫃','green'),x:79.46,z:-13.5,yaw:-Math.PI/2},
    {id:'s2_cold_cupboard',...cupboard('器皿櫃','enamel'),x:83.75,z:-19.06,yaw:0},
    {id:'s2_lounge_cupboard',...cupboard('雜誌櫃','wood'),x:92.34,z:5.42,yaw:-Math.PI/2}
  ]
});

export const MAX_SPOTS_PER_ZONE=3;

const axis=yaw=>({fx:Math.sin(yaw),fz:Math.cos(yaw),rx:Math.cos(yaw),rz:-Math.sin(yaw)});

export function spotBox(spot,pad=0){
  const kind=HIDE_KINDS[spot.kind],{fx,fz,rx,rz}=axis(spot.yaw);
  const hx=(Math.abs(rx)*kind.width+Math.abs(fx)*kind.depth)/2+pad;
  const hz=(Math.abs(rz)*kind.width+Math.abs(fz)*kind.depth)/2+pad;
  return new THREE.Box3(new THREE.Vector3(spot.x-hx,0,spot.z-hz),new THREE.Vector3(spot.x+hx,kind.height,spot.z+hz));
}

export function spotFront(spot,distance=.62){
  const kind=HIDE_KINDS[spot.kind],{fx,fz}=axis(spot.yaw);
  return {x:spot.x+fx*(kind.depth/2+distance),z:spot.z+fz*(kind.depth/2+distance)};
}

/** A spot fits when its footprint is empty floor and someone can stand in front of it. */
export function spotFits(spot,{colliders=[],groundAt=()=>0,canStand=()=>true,keepClear=[]}={}){
  const kind=HIDE_KINDS[spot.kind];
  if(!kind)return false;
  const box=spotBox(spot,-.012);
  box.min.y=.06;
  for(const other of colliders)if(other?.isBox3&&!other.isEmpty()&&other.intersectsBox(box))return false;
  const {fx,fz,rx,rz}=axis(spot.yaw);
  for(const u of [-.45,0,.45]){
    const x=spot.x+rx*kind.width*u,z=spot.z+rz*kind.width*u;
    if(groundAt(x,z,0)===null)return false;
    for(const d of [.5,1])if(!canStand(x+fx*(kind.depth/2+d),z+fz*(kind.depth/2+d)))return false;
  }
  for(const p of keepClear)if(Math.hypot(p.x-spot.x,p.z-spot.z)<(p.radius??1.4))return false;
  return true;
}

const solid=(group,material,size,position)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
  mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
};

function buildLocker(group,kind,{paint:tone='steel'}={}){
  const [color,roughness,metalness]=PAINT[tone],paint=new THREE.MeshStandardMaterial({name:'Hide/LockerPaint',color,roughness,metalness});
  const dark=new THREE.MeshStandardMaterial({name:'Hide/LockerDark',color:0x1c2320,roughness:.8,metalness:.2});
  const {width:w,depth:d,height:h}=kind;
  solid(group,paint,[w,h,.02],[0,h/2,-d/2+.01]);
  for(const side of [-1,1])solid(group,paint,[.02,h,d],[side*(w/2-.01),h/2,0]);
  solid(group,paint,[w,.03,d],[0,h-.015,0]);
  solid(group,paint,[w,.08,d],[0,.04,0]);
  solid(group,dark,[w-.05,h-.12,.01],[0,h/2,-d/2+.03]);
  // Two doors. The left one is slatted at eye level, which is what the player looks through.
  const door=new THREE.Group();door.name='HideLocker_Doors';group.add(door);
  solid(door,paint,[w/2-.012,h-.1,.018],[w/4,h/2+.01,d/2-.01]);
  solid(door,paint,[w/2-.012,1.28,.018],[-w/4,.72,d/2-.01]);
  solid(door,paint,[w/2-.012,.3,.018],[-w/4,h-.19,d/2-.01]);
  for(const side of [-1,1])solid(door,paint,[.03,.34,.018],[-w/4+side*(w/4-.021),1.53,d/2-.01]);
  for(let i=0;i<7;i++){
    const slat=solid(door,paint,[w/2-.06,.026,.012],[-w/4,1.385+i*.047,d/2-.012]);
    slat.rotation.x=-.62;
  }
  const handle=new THREE.MeshStandardMaterial({name:'Hide/LockerHandle',color:0xb9c0bb,roughness:.3,metalness:.85});
  solid(door,handle,[.016,.13,.022],[.04,1.02,d/2+.008]);
  solid(door,handle,[.016,.13,.022],[-.04,1.02,d/2+.008]);
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(.11,.05),new THREE.MeshStandardMaterial({name:'Hide/LockerTag',color:0xd8d2b8,roughness:.9}));
  tag.position.set(w/4,1.62,d/2+.001);door.add(tag);
}

function buildGurney(group,kind){
  const steel=new THREE.MeshStandardMaterial({name:'Hide/GurneySteel',color:0x9aa39e,roughness:.36,metalness:.8});
  const pad=new THREE.MeshStandardMaterial({name:'Hide/GurneyPad',color:0x2f3d38,roughness:.7});
  const linen=new THREE.MeshStandardMaterial({name:'Hide/GurneyLinen',color:0xc9cbbd,roughness:.95,side:THREE.DoubleSide});
  const rubber=new THREE.MeshStandardMaterial({name:'Hide/GurneyRubber',color:0x161a18,roughness:.9});
  const {width:w,depth:d,height:h}=kind,top=h-.08;
  solid(group,steel,[w-.08,.035,d-.1],[0,top-.05,0]);
  solid(group,pad,[w-.14,.07,d-.16],[0,top,0]);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,top-.16,8),steel);
    leg.position.set(sx*(w/2-.14),(top-.16)/2+.1,sz*(d/2-.1));leg.castShadow=true;group.add(leg);
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.03,12),rubber);
    wheel.rotation.x=Math.PI/2;wheel.position.set(sx*(w/2-.14),.055,sz*(d/2-.1));group.add(wheel);
  }
  for(const sz of [-1,1])solid(group,steel,[w-.3,.02,.02],[0,.2,sz*(d/2-.1)]);
  // A sheet left over the mattress hangs almost to the floor on the wall side and
  // at both ends; the open side shows the corridor at ankle height.
  const drape=(width,x,z,turn)=>{
    const geometry=new THREE.PlaneGeometry(width,top-.1,8,4),p=geometry.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*9)*.018*(.5-p.getY(i)/(top-.1)));
    geometry.computeVertexNormals();
    const cloth=new THREE.Mesh(geometry,linen);
    cloth.position.set(x,(top-.1)/2+.1,z);cloth.rotation.y=turn;cloth.castShadow=true;group.add(cloth);
  };
  drape(w-.06,0,-d/2+.04,0);
  drape(d-.08,-w/2+.04,0,Math.PI/2);
  drape(d-.08,w/2-.04,0,Math.PI/2);
  const fold=solid(group,linen,[.5,.05,d-.2],[w/2-.42,top+.06,0]);fold.rotation.z=.03;
  const valance=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,.22,10,1),linen);
  valance.position.set(0,top-.14,d/2-.04);group.add(valance);
}

function buildCurtain(group,kind){
  const rail=new THREE.MeshStandardMaterial({name:'Hide/CurtainRail',color:0xa9b0ab,roughness:.35,metalness:.8});
  const cloth=new THREE.MeshStandardMaterial({name:'Hide/CurtainCloth',color:0x8fa39a,roughness:.96,side:THREE.DoubleSide,transparent:true,opacity:.9});
  const {width:w,depth:d,height:h}=kind;
  solid(group,rail,[w,.025,.025],[0,h,d/2-.02]);
  for(const side of [-1,1]){
    solid(group,rail,[.025,.025,d],[side*(w/2-.012),h,0]);
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.5,6),rail);
    rod.position.set(side*(w/2-.012),h+.25,d/2-.02);group.add(rod);
  }
  const pleated=(width,x,z,turn)=>{
    const geometry=new THREE.PlaneGeometry(width,h-.14,28,6),p=geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const hang=.5-p.getY(i)/(h-.14);
      p.setZ(i,Math.sin(p.getX(i)*24)*.028*(.6+hang*.5));
    }
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,cloth);
    mesh.position.set(x,(h-.14)/2+.1,z);mesh.rotation.y=turn;mesh.castShadow=true;group.add(mesh);
  };
  pleated(w,0,d/2-.02,0);
  pleated(d,-w/2+.012,0,Math.PI/2);
  pleated(d,w/2-.012,0,Math.PI/2);
  // An IV stand and a stool give the bay a reason to exist.
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,1.75,8),rail);pole.position.set(w/2-.2,.875,-d/2+.16);group.add(pole);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.05,.005,5,12,Math.PI),rail);hook.position.set(w/2-.2,1.75,-d/2+.16);group.add(hook);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.03,5),rail);base.position.set(w/2-.2,.02,-d/2+.16);group.add(base);
}

/** One mesh for every material: a hiding place is never taken apart, and a floor may have eight. */
export function oneMeshEach(group){
  group.updateMatrixWorld(true);
  const back=group.matrixWorld.clone().invert(),kinds=new Map();
  group.traverse(mesh=>{if(mesh.isMesh)(kinds.get(mesh.material)||kinds.set(mesh.material,[]).get(mesh.material)).push(mesh);});
  group.clear();
  for(const [material,meshes] of kinds){
    const parts=meshes.map(mesh=>{const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(back,mesh.matrixWorld));});
    const one=new THREE.Mesh(mergeGeometries(parts),material);
    one.name=material.name;one.castShadow=meshes.some(mesh=>mesh.castShadow);one.receiveShadow=meshes.some(mesh=>mesh.receiveShadow);group.add(one);
    parts.forEach(g=>g.dispose());meshes.forEach(mesh=>mesh.geometry.dispose());
  }
}

const builders={locker:buildLocker,gurney:buildGurney,curtain:buildCurtain};

/**
 * Adds the floor's hiding places to the zone. Returns the installed spots:
 * {id, kind, position, front, yaw, eye, group, collider, data, inside}.
 */
export function installHidingSpots(zone,zoneId,{groundAt,canStand,keepClear=[],limit=MAX_SPOTS_PER_ZONE}={}){
  if(zone.hidingSpots)return zone.hidingSpots;
  const installed=[];
  zone.hidingSpots=installed;
  const authored=HIDING_SPOTS[zoneId];
  if(!authored||!zone.zoneGroup)return installed;
  const root=new THREE.Group();root.name='HidingSpots';zone.zoneGroup.add(root);
  let old=0;
  for(const spot of authored){
    // The added rooms have their own hiding places, on top of the floor's.
    if(!spot.wing&&(old>=limit||installed.some(other=>!other.wing&&other.kind===spot.kind)))continue;
    if(!spotFits(spot,{colliders:zone.colliders,groundAt,canStand,keepClear}))continue;
    const kind=HIDE_KINDS[spot.kind];
    const group=new THREE.Group();group.name='HidingSpot_'+spot.id;
    group.position.set(spot.x,0,spot.z);group.rotation.y=spot.yaw;
    builders[spot.kind](group,kind,spot);oneMeshEach(group);
    const data={interactable:true,id:'HIDE_'+spot.id,type:'hiding_spot',label:spot.label??kind.label,spotId:spot.id};
    group.userData=data;
    group.traverse(child=>{if(child.isMesh)child.userData=data;});
    root.add(group);
    group.updateWorldMatrix(true,true);
    const collider=spotBox(spot);
    zone.colliders.push(collider);
    zone.interactables.push(group);
    const {fx,fz}=axis(spot.yaw);
    if(!spot.wing)old++;
    installed.push({id:spot.id,wing:!!spot.wing,kind:spot.kind,yaw:spot.yaw,eye:kind.eye,inside:spot.inside??kind.inside,group,collider,data,
      position:{x:spot.x+fx*kind.inset,z:spot.z+fz*kind.inset},
      front:spotFront(spot)});
  }
  if(!installed.length){root.removeFromParent();return installed;}
  const cleanup=zone.cleanup?.bind(zone);
  // The zone disposes its own group; make sure nothing of ours outlives it.
  zone.cleanup=(...args)=>{
    for(const spot of installed){
      const i=zone.colliders.indexOf(spot.collider);if(i>=0)zone.colliders.splice(i,1);
      const j=zone.interactables.indexOf(spot.group);if(j>=0)zone.interactables.splice(j,1);
    }
    if(root.parent){root.removeFromParent();disposeZoneArt(root);}
    zone.hidingSpots=null;
    return cleanup?.(...args);
  };
  return installed;
}
