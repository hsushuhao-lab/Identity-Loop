import {InstancedMesh,Matrix4} from 'three';
import {attachRemaster} from './RemasterAsset.js';

// Keep hit volumes, photos, the loan book, bed labels and the original chassis.
// Floor-wide repeats use three draw calls regardless of the number of rooms.
export function dressWardRooms(zone){
  return attachRemaster(zone.zoneGroup,'wardRooms',root=>{
    const second=zone.campus==='second';
    const find=name=>zone.zoneGroup.getObjectByName(name);
    const art=name=>root.getObjectByName(name);
    const unoccupied=zone.bedAreas.filter(bed=>bed.id!=='504B');
    const batch=(name,beds)=>{
      const {geometry,material}=art(name);
      const instance=new InstancedMesh(geometry,material,beds.length);
      instance.name='WardBatch_'+name;
      const matrix=new Matrix4();
      beds.forEach(({position},i)=>instance.setMatrixAt(i,matrix.makeTranslation(...position)));
      instance.computeBoundingSphere();
      root.add(instance);
    };
    // Retain the unused templates under the zone so material disposal and
    // shared geometry ownership stay with the standard zone teardown.
    for(const mesh of root.children)mesh.visible=false;
    batch('BedFittings',zone.bedAreas);
    batch(second?'WardBlue':'WardSage',unoccupied.filter(b=>b.id!=='408C'||!zone.zoneGroup.getObjectByName('Ward408C_Witness')));
    batch('StripedPillow',unoccupied);
    find(second?'Ward5F_BedDressing':'Ward4F_BedDressing').visible=false;
    const duty=second?[84.3,0,7.15]:[-12.5,0,7.8];
    for(const name of ['StripedPillow','DutyClay']){
      const item=art(name);
      item.position.set(...duty);
      if(second)item.scale.set(.9,.85,.85);
      else item.scale.set(1.2,.95,.97);
      item.visible=true;
    }
    if(second){
      find('NightFurnishing_Ward5F_DutySettee').visible=false;
      for(const name of ['ReadingSettee','ReadingLight','TeaService'])art(name).visible=true;
    }else{
      find('NightFurnishing_Ward4F_DutyBedCover').visible=false;
      zone.dutyLampShade.visible=false;
      art('CallPendant408C').position.set(...zone.bedAreas.find(bed=>bed.id==='408C').position);
      for(const name of ['CallPendant408C','PleatedLight','DutyBedside'])art(name).visible=true;
    }
  });
}
