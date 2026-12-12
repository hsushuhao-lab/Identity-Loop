import { WardFloorplan } from '../shared/WardFloorplan.js';
import { attachRemaster } from '../../art/RemasterAsset.js';

export class FirstCampus4F extends WardFloorplan {
  constructor(scene,geometryFactory){super(scene,geometryFactory,{campus:'first',floor:4});}

  build(){
    super.build();
    attachRemaster(this.zoneGroup,'station4',root=>{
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
      const cart=find('ClinicalProp_first_station_medication_cart');
      mount('MedicineCart',cart);
      mount('TreatmentCart',find('ClinicalProp_first_station_treatment_cart'));
      for(const part of cart.children){
        if(part.geometry?.type==='CylinderGeometry' && part.geometry.parameters.height===.12)part.visible=false;
      }
      this.keyedDoors.room_409.leaf.attach(root.getObjectByName('Seal409'));
      for(const part of this.zoneGroup.children){
        if(part.name==='Bed33_409_WarningTape')part.visible=false;
      }
    });
    return this;
  }
}
