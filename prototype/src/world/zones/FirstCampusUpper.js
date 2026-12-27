import * as THREE from 'three';
import {disposeZoneArt} from '../../art/ArtResources.js';
import {AccessDoor} from '../shared/AccessDoor.js';
import {nursingStationV5} from '../shared/PlanArchitecture.js';
import {SKELETON,corridorPlan,glassBox} from '../shared/FloorSkeleton.js';
export {SKELETON};
import {SignAnchor} from '../shared/SignAnchor.js';

/** Fifth and seventh floor of the first campus, on the plan of the fourth. The rooms round the corridor come
    with the other added rooms (art/UpperRooms.js). */
export class FirstCampusUpper {
  constructor(scene,gf,{floor=5}={}){
    Object.assign(this,{scene,gf,floor,campus:'first'});this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.workstations=[];this.clinicalProps=[];this.accessDoors={};this.keyedDoors={};
    this.zoneGroup=new THREE.Group();this.zoneGroup.name=`first_${floor}F_PLAN_V5_2`;
  }
  build(){
    const {gf,zoneGroup:root}=this,m=gf.materials,wards=this.floor===5;this.scene.add(root);
    const walls=corridorPlan(this,{west:[-19,.11]});
    this.planOrigin=0;
    if(wards){
      nursingStationV5(this,{x:0,z:-4.3,id:'theatre_station'});
      this.wardDoor=new AccessDoor(this,{id:'theatre_ward',x:0,z:2,width:2.4,title:'手術室・洗腎室'});
      this.innerWardDoor=new AccessDoor(this,{id:'theatre_ward_inner',x:0,z:0,width:2.4,title:'護理站'});
      this.glassBypassDoor=new AccessDoor(this,{id:'theatre_ward_glass',x:6,z:0,width:1.4,title:'手術室走道',material:m.glass,readerSide:1});
      this.wardGateClosed=this.innerWardGateClosed=this.glassBypassClosed=true;
    }else{
      // The same box, with nobody to guard it: where the residents ate and watched television.
      const north=SKELETON.box[1];glassBox(this,{gaps:{south:[-1.2,1.2],north:[3.3,4.7]}});
      SignAnchor.buildWallPlaque({scene:root,x:-2.0,y:2.64,z:north+.10,rotationY:0,width:1.7,height:.32,code:'',title:'交誼廳',subtitle:'',header:''});
    }
    walls.build();
    gf.buildFloor(root,this.walkables,0,.002,2,wards?2.4:3.2,.36,m.stainless);
    for(const [x,z] of [[0,1],[0,-12],[-6.3,-4],[5.8,-4]])gf.buildCeilingLight(root,x,3.15,z,.7,8);
    this.entryPoint=[0,1.7,3.2];this.vestibulePoint=[0,1.7,1];this.hallPoint=[0,1.7,-1.2];
    root.updateWorldMatrix(true,true);return this;
  }
  setWardGateClosed(v){this.wardDoor?.setClosed(v);this.wardGateClosed=v;}
  setInnerWardGateClosed(v){this.innerWardDoor?.setClosed(v);this.innerWardGateClosed=v;}
  setGlassBypassClosed(v){this.glassBypassDoor?.setClosed(v);this.glassBypassClosed=v;}
  update(){}
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];}
}
