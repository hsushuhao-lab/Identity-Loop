import * as THREE from 'three';
import {disposeZoneArt} from '../../art/ArtResources.js';
import {AccessDoor} from '../shared/AccessDoor.js';
import {PlanWalls} from '../shared/PlanArchitecture.js';
import {SKELETON} from '../shared/FloorSkeleton.js';
import {soundManager} from '../../audio/SoundManager.js';
import {glideSound} from '../../audio/RoomSounds.js';
import {GARDEN_WINDOWS} from '../../art/SeventhDining.js';
export {SKELETON};

/** Fifth and seventh floor of the first campus. What a visitor knows from every other floor is where it always
    is: the lifts, on their left the place of the ward's duty room, on their right that of its pantry, and how far the
    whole reaches. After that each floor is a building of its own. Here are the slabs that are always there and every
    wall between two rooms; the rooms themselves are art/FifthFloor.js, art/FifthRooms.js, art/DialysisUnit.js and
    art/SeventhFloor.js.

    5F, three departments, three doors on the foyer:    7F, a home. No wall between the lifts and the day room
                                                        with its light well; bedrooms behind it on a passage of
      +------------ back corridor -------------+        their own, wet rooms west, garden east:
      |recovery=ICU            |linen|weigh|water+------+        | 702 |hall| 703 |
      | OR 2   | beds round    |stock|dialysis   |seats |   train|-701-|    | 704 |activity|guest|hall|
      | OR 1   | the post      |talk |hall, nurses' by  | laundry|  day room      |  terrace, vegetables
      |prepare |[gowns]        |=====|desk       |window|    bath|  with the well |--[  windows  ]--+
      +--------+----[ICU]------+-----+--[  ]----[ ]-----+    +---+                +             |
      | change [   foyer, lifts      ] reception [lounge|    |duty[ lifts         ] pantry, tables |            */
export class FirstCampusUpper {
  constructor(scene,gf,{floor=5}={}){
    Object.assign(this,{scene,gf,floor,campus:'first'});this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.workstations=[];this.clinicalProps=[];this.accessDoors={};this.keyedDoors={};
    this.zoneGroup=new THREE.Group();this.zoneGroup.name=`first_${floor}F_PLAN_V6`;
  }
  slab(x1,z1,x2,z2,material=this.gf.materials.floorTile){const {gf,zoneGroup:root}=this;gf.buildFloor(root,this.walkables,(x1+x2)/2,0,(z1+z2)/2,x2-x1,z2-z1,material);gf.buildCeiling(root,(x1+x2)/2,3.2,(z1+z2)/2,x2-x1,z2-z1);}
  /** No gate: the lift hall goes on to the front of what lies behind it. */
  foyer(walls,west=-8){this.slab(west,0,8,2);walls.line('z',west,-.11,2);walls.line('z',8,-.11,2);}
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
    const {gf,zoneGroup:root}=this;this.scene.add(root);this.planOrigin=0;
    const walls=new PlanWalls(this);
    if(this.floor===5){this.foyer(walls,-7);this.departments(walls);}else{this.foyer(walls);this.home(walls);}
    this.entryPoint=[0,1.7,3.2];this.vestibulePoint=[0,1.7,1];this.hallPoint=[0,1.7,1];
    root.updateWorldMatrix(true,true);return this;
  }
  /** Theatres west, intensive care in the middle, dialysis east; between those two a strip of small rooms with the
      way from one to the other. The dialysis hall goes on to the outer wall. Over the ward's duty room one changes for the theatres, over its pantry one is
      received for dialysis (both are rooms of their own, art/FifthRooms.js); the relatives wait east of that. */
  departments(walls){
    const {gf,zoneGroup:root}=this,[W,E,N,FAR]=[-14.21,20.21,-21.71,31.62];
    this.slab(-14.1,-21.6,20.1,-19.42);this.slab(7.11,-2.3,12.09,-.11);
    walls.line('x',2,W-.11,-6.89);walls.line('z',W,N-.11,2.11);walls.line('z',E,N-.11,-14.2);walls.line('x',N,W-.11,E+.11);walls.line('x',-19.31,W,E);
    walls.line('x',0,-7.11,FAR);walls.cut('x',0,4.2,3);
    walls.line('z',-7,-3.11,2);walls.line('z',-6.2,-19.31,0);walls.line('z',7,-19.31,0);
    // The operating suite: prepare, scrub, two theatres, stores, recovery.
    walls.line('x',-3.11,W,-6.2);walls.line('x',-8.71,W,-8.89);walls.line('x',-14.31,W,-6.2);walls.line('z',-8.89,-14.31,-3.11);walls.cut('z',-8.89,-7.72,1.3);walls.line('z',-11,-19.31,-14.31);
    // The strip: the way through, a room to talk in, machines, linen. Dialysis: hall, weighing, water.
    walls.line('z',12.2,-19.31,0);for(const z of [-2.41,-7.7])walls.line('x',z,7,12.2);
    walls.line('x',-14.31,7,FAR);walls.line('z',15.71,-19.31,-14.31);
    walls.build();this.windowIn('x',0,2.7,5.7);this.windowIn('z',-8.89,-8.37,-7.07,{sill:1.1,head:2.05});
    for(const [x,z,turned] of [[-3.6,1],[3.6,1],[9.6,-1.2,true],[-11,-20.5],[-2,-20.5],[7,-20.5],[15.5,-20.5]])gf.buildCeilingLight(root,x,3.15,z,.7,8,undefined,turned);
    // The doors of the departments are hung when the rooms behind them stand (art/FifthFloor.js).
  }
  /** One roof over people who live here. */
  home(walls){
    const {gf,zoneGroup:root}=this,W=-14.31,E=14.31,FAR=31.51;
    this.slab(-1.6,-21.6,.6,-12.12,gf.materials.floorWood);
    walls.line('x',0,W-.11,-8);walls.line('x',0,7,FAR+.11);for(const [mid,long] of GARDEN_WINDOWS)walls.cut('x',0,mid,long);walls.line('z',-8,-21.71,0);walls.line('z',7,-21.71,0);walls.line('x',-12.1,-8,7);walls.line('x',-21.71,-8.11,7.11);
    walls.line('z',-1.71,-21.71,-12.1);walls.line('z',.71,-21.71,-12.1);walls.line('x',-16.71,-8,-1.71);walls.line('x',-16.71,.71,7);
    // West: bath, laundry, practice room. East: activity room, the room for a guest, the Buddhist hall, and before them
    // the terrace; the dining room looks out on it.
    walls.line('z',W,-15.91,.11);walls.line('x',-15.91,W-.11,-8);walls.line('x',-5.11,W,-8);walls.line('x',-10.41,W,-8);
    walls.line('z',E,-15.91,-8.29);walls.line('z',21.71,-15.91,-8.29);walls.line('x',-15.91,7,FAR+.11);walls.line('z',FAR,-15.91,-8.18);walls.line('x',-8.29,7,FAR);
    walls.build();for(const [mid,long] of GARDEN_WINDOWS)this.windowIn('x',0,mid-long/2,mid+long/2,{sill:1.06,head:2.3});
    for(const [x,z,turned] of [[-3.8,1],[4.4,1],[-.5,-14.4,true],[-.5,-19,true]])gf.buildCeilingLight(root,x,3.15,z,.7,8,0xffe9c4,turned);
  }
  setWardGateClosed(v){this.wardDoor?.setClosed(v);this.wardGateClosed=v;}
  setInnerWardGateClosed(v){this.innerWardDoor?.setClosed(v);this.innerWardGateClosed=v;}
  update(camera,dt){
    const moved=this.electricDoor?.sense(camera?.position,dt||0);if(moved)glideSound(soundManager,this.electricDoor.root.position.clone().setY(1.4),moved==='open');
  }
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];}
}
