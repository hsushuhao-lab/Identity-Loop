import { WardFloorplan } from '../shared/WardFloorplan.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
import {BoxGeometry,Mesh,MeshBasicMaterial} from 'three';

export class FirstCampus4F extends WardFloorplan {
  constructor(scene,geometryFactory){super(scene,geometryFactory,{campus:'first',floor:4});}

  build(){
    super.build();
    attachRemaster(this.zoneGroup,'station4',root=>{
      // The switchboard is part of the glazing mesh. Only its keys receive calls.
      const bay=root.getObjectByName('CallBay');
      const keys=new Mesh(new BoxGeometry(1.63,.57,.025),new MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      keys.position.set(-.82,.69,.235);
      keys.userData={interactable:true,id:'WARD_CALL_QL32',type:'ward_call',label:'接聽四樓病床呼叫燈'};
      bay.add(keys);this.interactables.push(keys);
      // Keep the existing interactable surfaces, including the fallback deck.
      // A moved cart, ledger or sheet must also carry its detailed artwork.
      const mount=(part,anchor)=>{
        const mesh=root.getObjectByName(part);
        mesh.position.set(0,0,0);
        mesh.rotation.set(0,0,0);
        anchor.add(mesh);
      };
      const find=name=>this.zoneGroup.getObjectByName(name);
      mount('TemporaryBed',find('Bed33_AssignmentForm'));
      mount('RoomStatus',find('Bed33_HIS409Sheet'));
      mount('ShiftLedgers',find('FourF_StationDesktopSet'));
      this.mountCartDetails(root);
      this.keyedDoors.room_409.leaf.attach(root.getObjectByName('Seal409'));
      for(const part of this.zoneGroup.children){
        if(part.name==='Bed33_409_WarningTape')part.visible=false;
      }
    });
    return this;
  }
}
