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
    wall between two rooms; the rooms themselves are art/FifthFloor.js, art/DialysisUnit.js,
    art/TheatreSuite.js, art/SeventhFloor.js, art/SeventhRooms.js and art/SeventhWet.js.

    5F, three departments round the hall where          7F, a home: one hall with the post of those who care and
    the relatives wait:                                 the tables, everything else round it:

    +---------- back corridor ----------+------+        +--------+------+--+------+------+-------+------+
    |water|spare|           |stock|tools| clean| OR 3 |        | showers | 702  |  | 703  |toilet|laundry|Buddha|
    | dialysis  = ICU, beds =  recovery |corri-| OR 2 |        |         | 701  |  | 704  | (5)  |       | hall |
    | twelve    | round the |  waiting  | dor  | OR 1 |        | bath    =    tables    =  terrace, vegetables  |
    | scales    |  [post]   |---[  ]----+-[ ]--+------+        | rest    =              |--705---706---707------|
    | desk    [ relatives, lifts ] check-in | change|rest      | pantry [ post, lifts ]= corridor               |
    | talk    [                  ] staff way =      |   |      |        [             ]|--708---709---710-------| */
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
  /** Dialysis west, intensive care in the middle, the operating suite east: before the theatres a clean corridor, before
      that the rooms where one waits and wakes up. South of the line of the lifts' front the rooms one comes in through; they
      build their own outer walls (art/DialysisUnit.js, art/TheatreSuite.js). */
  departments(walls){
    const {gf,zoneGroup:root}=this,[W,E,N,FAR]=[-14.21,21.3,-21.71,31.62];
    this.slab(-14.1,-21.6,21.19,-19.42);
    walls.line('x',2,W-.11,-6.89);walls.line('z',W,N-.11,2.11);walls.line('x',N,W-.11,FAR);walls.line('x',-19.31,W,E);walls.line('x',0,-7.11,FAR);walls.cut('x',0,4.2,3);
    walls.line('z',-7,-3.11,2);walls.line('z',-6.2,-19.31,0);walls.line('z',7,-19.31,0);
    // Dialysis: one hall as far as the desk, water and stores. By the lifts it is a little narrower.
    walls.line('x',-3.11,-7.11,-6.2);walls.line('x',-14.31,W,-6.2);walls.line('z',-10.4,-19.31,-14.31);
    // The suite: waiting, waking up, two store rooms; the corridor; three theatres up to the outer wall.
    walls.line('x',-6.5,7,17.9);walls.line('x',-14.31,7,17.9);walls.line('z',12.4,-19.31,-14.31);walls.line('z',17.9,-19.31,0);
    walls.line('z',E,N,0);walls.line('x',-7.1,E,FAR);walls.line('x',-14.31,E,FAR);walls.line('z',31.51,N-.11,.11);
    // South of all that the walls between two rooms: each is seen from both sides, so none of them belongs to one room.
    walls.line('x',5.8,-14,-8);walls.line('x',8.1,8.3,16.3);walls.line('z',16.3,0,10.8);walls.line('z',23.5,0,10.8);
    walls.build();this.windowIn('x',0,2.7,5.7);
    for(const [x,z,turned] of [[-3.6,1],[3.6,1],[-11,-20.5],[-2,-20.5],[7,-20.5],[15.5,-20.5]])gf.buildCeilingLight(root,x,3.15,z,.7,8,undefined,turned);
    // The doors of the departments are hung when the rooms behind them stand (art/FifthFloor.js).
  }
  /** One roof over people who live here: the hall in the middle, wet rooms west, a passage with four rooms behind, a corridor
      with six in the east, and between that and the three equal rooms in the north the terrace. */
  home(walls){
    const {gf,zoneGroup:root}=this,W=-14.31,FAR=31.51;
    this.slab(-1.6,-21.6,.6,-12.12,gf.materials.floorWood);
    walls.line('x',0,W-.11,-8);walls.line('x',0,7,FAR+.11);for(const [mid,long] of GARDEN_WINDOWS)walls.cut('x',0,mid,long);walls.line('z',-8,-21.71,0);walls.line('z',7,-21.71,0);walls.line('x',-12.1,-8,7);walls.line('x',-21.71,W-.11,7.11);
    walls.line('z',-1.71,-21.71,-12.1);walls.line('z',.71,-21.71,-12.1);walls.line('x',-16.71,-8,-1.71);walls.line('x',-16.71,.71,7);
    // West: a room to rest, the bath, the showers. North-east: toilets, laundry, Buddhist hall; before them the terrace.
    walls.line('z',W,-21.82,.11);walls.line('x',-5.11,W,-8);walls.line('x',-10.41,W,-8);
    walls.line('z',15.17,-15.91,-8.29);walls.line('z',23.34,-15.91,-8.29);walls.line('x',-15.91,7,FAR+.11);walls.line('z',FAR,-15.91,-8.18);walls.line('x',-8.29,7,FAR);
    // South of the terrace the corridor, three rooms on either side.
    walls.line('z',8.3,0,10.8);for(const z of [3.94,6.36])walls.line('x',z,8.3,FAR+.11);for(const x of [16.01,23.75]){walls.line('z',x,0,3.94);walls.line('z',x,6.36,10.8);}walls.line('z',FAR,0,10.8);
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
