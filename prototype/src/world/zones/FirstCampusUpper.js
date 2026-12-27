import * as THREE from 'three';
import {disposeZoneArt} from '../../art/ArtResources.js';
import {AccessDoor} from '../shared/AccessDoor.js';
import {PlanWalls} from '../shared/PlanArchitecture.js';
import {SKELETON} from '../shared/FloorSkeleton.js';
import {SignAnchor} from '../shared/SignAnchor.js';
export {SKELETON};

/** Fifth and seventh floor of the first campus. What a visitor knows from every other floor is where it always
    is: the lifts, the gate in front of them, the cross corridor behind the gate. After that each floor is a
    building of its own. Here are the slabs that are always there and every wall between two rooms; the rooms
    themselves are art/FifthFloor.js and art/SeventhFloor.js.

    5F, three departments side by side, one door each on the cross corridor, and a service corridor along the
    back that joins them again:              7F, a home: one big day room round a light well, the bedrooms
                                             behind it on a passage of their own, wet rooms west, garden east:
      +------------- back corridor -----+      +------+------+------+
      |recovery| ICU          |weigh |water|          | 702 |hall| 703 |
      | OR 2   | beds round   |dialysis    |    train |-701-|    |quiet|-activity
      | OR 1   | the post     |hall        |    laundry|  day room      | garden
      |prepare |[gowns]       |            |    bath   |  with the well |
      +--[OR]--+----[ICU]-----+-[dialysis]-+    +-----+----------------+----
               |     cross corridor        |          |  cross corridor     |                     */
export class FirstCampusUpper {
  constructor(scene,gf,{floor=5}={}){
    Object.assign(this,{scene,gf,floor,campus:'first'});this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.workstations=[];this.clinicalProps=[];this.accessDoors={};this.keyedDoors={};
    this.zoneGroup=new THREE.Group();this.zoneGroup.name=`first_${floor}F_PLAN_V6`;
  }
  slab(x1,z1,x2,z2,material=this.gf.materials.floorTile){const {gf,zoneGroup:root}=this;gf.buildFloor(root,this.walkables,(x1+x2)/2,0,(z1+z2)/2,x2-x1,z2-z1,material);gf.buildCeiling(root,(x1+x2)/2,3.2,(z1+z2)/2,x2-x1,z2-z1);}
  /** The cross corridor, on the measure of every other floor: its two ends and the wall towards the lifts. */
  lobby(walls){
    const [x1,z1,x2,z2]=SKELETON.lobby;this.slab(x1,z1,x2,z2);walls.line('x',z2,8,x2+.11);walls.line('z',x2,z1-.11,z2+.11);walls.line('z',x1,z1-.11,z2+.11);
  }
  /** A window in a wall that stands: parapet, header, pane, frame. The wall must be cut there before it is built. */
  windowIn(axis,at,a,b,{sill=.95,head=2.25}={}){
    const {gf,zoneGroup:root}=this,x=axis==='x',mid=(a+b)/2,long=b-a,put=(y,h)=>gf.buildWall(root,this.colliders,x?mid:at,y,x?at:mid,x?long:.22,h,x?.22:long);
    put(sill/2,sill);put((head+3.2)/2,3.2-head);
    const half=long/2,box=new THREE.Box3(new THREE.Vector3(x?a:at-.11,sill,x?at-.11:a),new THREE.Vector3(x?b:at+.11,head,x?at+.11:b));this.colliders.push(box);
    const glass=this.pane??=Object.assign(gf.materials.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.09,depthWrite:false}),pane=new THREE.Mesh(new THREE.PlaneGeometry(long,head-sill),glass);
    pane.position.set(x?mid:at,(sill+head)/2,x?at:mid);if(!x)pane.rotation.y=Math.PI/2;pane.name='WingPane';root.add(pane);
    const bar=(u,y,l,t)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x?l:.27,t,x?.27:l),gf.materials.metal);m.position.set(x?mid+u:at,y,x?at:mid+u);m.name='WingLining';root.add(m);};
    bar(0,sill+.02,long,.05);bar(0,head-.02,long,.05);const n=Math.max(1,Math.round(long/1.3));for(let i=0;i<=n;i++)bar(-half+.025+i*(long-.05)/n,(sill+head)/2,.05,head-sill);
  }
  build(){
    const {gf,zoneGroup:root}=this,m=gf.materials;this.scene.add(root);this.planOrigin=0;
    const walls=new PlanWalls(this);this.lobby(walls);
    this.floor===5?this.departments(walls):this.home(walls);
    gf.buildFloor(root,this.walkables,0,.002,2,this.floor===5?2.4:3.2,.36,m.stainless);
    this.entryPoint=[0,1.7,3.2];this.vestibulePoint=[0,1.7,1];this.hallPoint=[0,1.7,1];
    root.updateWorldMatrix(true,true);return this;
  }
  /** Theatres west, intensive care in the middle, dialysis east. */
  departments(walls){
    const {gf,zoneGroup:root}=this,[W,E,N]=[-14.71,15.01,-21.71];
    this.slab(-14.6,-21.6,14.9,-19.42);
    walls.line('x',2,W-.11,-8);walls.line('z',W,N-.11,2.11);walls.line('z',E,N-.11,.11);walls.line('x',N,W-.11,E+.11);walls.line('x',-19.31,W,E);
    walls.line('x',0,-7.11,E+.11);walls.cut('x',0,4.2,3);
    walls.line('z',-7,-3.11,2);walls.line('z',-6.2,-19.31,0);walls.line('z',7,-19.31,0);
    // The operating suite: prepare, scrub, two theatres, stores, recovery.
    walls.line('x',-3.11,W,-6.2);walls.line('x',-8.71,W,-8.89);walls.line('x',-14.31,W,-6.2);walls.line('z',-8.89,-14.31,-3.11);walls.cut('z',-8.89,-7.72,1.3);walls.line('z',-11,-19.31,-14.31);
    // Dialysis: hall, weighing, water.
    walls.line('x',-14.31,7,E);walls.line('z',10.51,-19.31,-14.31);
    walls.build();this.windowIn('x',0,2.7,5.7);this.windowIn('z',-8.89,-8.37,-7.07,{sill:1.1,head:2.05});
    for(const [x,z,turned] of [[-3.6,1],[3.4,1],[9.4,1],[-11,-20.5],[-2,-20.5],[7,-20.5],[13,-20.5]])gf.buildCeilingLight(root,x,3.15,z,.7,8,undefined,turned);
    // The doors of the departments are hung when the rooms behind them stand (art/FifthFloor.js).
    this.wardDoor=new AccessDoor(this,{id:'fifth_gate',x:0,z:2,width:2.4,title:'手術室・加護病房・洗腎室'});this.wardGateClosed=true;
  }
  /** One roof over people who live here. */
  home(walls){
    const {gf,zoneGroup:root}=this,W=-14.31,E=14.31;
    this.slab(-1.6,-21.6,.6,-12.12,gf.materials.floorWood);
    walls.line('x',0,W-.11,E+.11);walls.line('z',-8,-21.71,0);walls.line('z',7,-21.71,0);walls.line('x',-12.1,-8,7);walls.line('x',-21.71,-8.11,7.11);
    walls.cut('x',0,-4.9,3.2);walls.cut('x',0,4.2,3);
    walls.line('z',-1.71,-21.71,-12.1);walls.line('z',.71,-21.71,-12.1);walls.line('x',-16.71,-8,-1.71);walls.line('x',-16.71,.71,7);
    // West: bath, laundry, practice room. East: garden, activity room.
    walls.line('z',W,-15.91,.11);walls.line('x',-15.91,W-.11,-8);walls.line('x',-5.11,W,-8);walls.line('x',-10.41,W,-8);
    walls.line('z',E,-15.91,-8.29);walls.line('x',-15.91,7,E+.11);walls.line('x',-8.29,7,E);
    walls.build();this.windowIn('x',0,-6.5,-3.3,{sill:1,head:2.2});this.windowIn('x',0,2.7,5.7,{sill:1,head:2.2});
    for(const [x,z,turned] of [[-3.8,1],[4.4,1],[10,1],[-.5,-14.4,true],[-.5,-19,true]])gf.buildCeilingLight(root,x,3.15,z,.7,8,0xffe9c4,turned);
    SignAnchor.buildWallPlaque({scene:root,x:0,y:2.72,z:1.87,rotationY:Math.PI,width:1.7,height:.32,code:'',title:'往電梯',subtitle:'',header:''});
  }
  setWardGateClosed(v){this.wardDoor?.setClosed(v);this.wardGateClosed=v;}
  setInnerWardGateClosed(v){this.innerWardDoor?.setClosed(v);this.innerWardGateClosed=v;}
  update(){}
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];}
}
