import { WardFloorplan } from '../shared/WardFloorplan.js';
import { attachRemaster } from '../../art/RemasterAsset.js';

export class SecondCampusStandardFloor extends WardFloorplan {
  constructor(scene,geometryFactory,{floor=5}={}){super(scene,geometryFactory,{campus:'second',floor});}

  build(){
    super.build();
    if(this.floor===5)attachRemaster(this.zoneGroup,'station4',root=>{
      this.mountCartDetails(root);
      root.visible=false; // 409 seal and original ledgers belong to the first campus.
    });
    return this;
  }
}
