// CrewPieces.js - what belongs to the people of HospitalCrew.js and to nobody else.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {covering} from './OpenWard.js';
import * as K from './WingKit.js';

const {chrome,steel}=K.C,H=Math.PI/2;
/** The field: green cloths over whoever lies there, a window in them, what is in use laid on his knees, and between his face
    and all of that a cloth on two poles. Head towards +X. alone: nobody is there to go on with it. */
const field=alone=>s=>{
  const cloth=0x4b7660,edge=0x3f6552;
  s.of('cloth');for(const e of [-1,1]){s.drape(-.10,.30,e*.33,1.36,.46,6,.018,cloth);s.rounded(-.10,.285,e*.24,1.36,.028,.20,.010,cloth,e*.20);}
  // The window: a hand's breadth of painted skin, four clips, two flat hooks that hold it open.
  s.rounded(.12,.300,0,.40,.030,.36,.012,edge);s.of('plain');s.block(.12,.317,0,.20,.006,.13,.002,0xa9743f);s.box(.12,.3212,0,.13,.0012,.014,0x7d4a34);
  s.of('metal');for(const [x,z] of [[-.01,-.09],[.25,-.09],[-.01,.09],[.25,.09]]){s.box(x,.324,z,.060,.006,.010,chrome,0,.7*Math.sign(x-.12)*Math.sign(z));s.ring(x+(x<.1?-.045:.045),.324,z*1.36,.012,.0026,chrome,H);}
  for(const e of [-1,1]){s.box(.12,.330,e*.11,.030,.006,.16,steel);s.box(.12,.322,e*.035,.030,.018,.006,steel);}
  // On his knees, in reach: what was laid down last.
  s.of('cloth');s.rounded(-.52,.300,.02,.44,.016,.42,.006,0x5f8a72);s.of('metal');
  for(let i=0;i<6;i++){const x=-.68+i*.062;s.box(x,.313,.02,.009,.006,.17-.02*(i%2),chrome);for(const e of [-1,1])if(i%2)s.ring(x+e*.014,.313,.115,.012,.0024,chrome,H);}
  s.of('plain');for(let i=0;i<(alone?2:4);i++)s.rounded(-.36+.07*(i%2),.318+.010*Math.floor(i/2),-.10+.05*i,.085,.010,.085,.003,0xe3e4dc);
  s.of('metal');for(const e of [-1,1]){s.cylinder(.50,.36,e*.50,.009,.009,.92,chrome);}s.cylinder(.50,.82,0,.008,.008,1.0,chrome,H);
  s.of('cloth');s.drape(.50,.815,0,.98,.62,7,.022,cloth,1,H);s.of();
};
/** x, z: the middle of the operating table. */
export function theatreField(zone,x,z,alone){const m=addModel(zone.zoneGroup,'crew-field-'+(alone?'alone':'at-work'),field(alone));m.position.set(x,.86,z);m.name='Crew_Field'+(alone?'_alone':'');m.castShadow=false;return m;}
/** A chair for whoever sits by a bed; yaw is where he looks. */
export function seat(zone,x,z,yaw){
  const m=addModel(zone.zoneGroup,'chair',K.chair);m.position.set(x,0,z);m.rotation.y=yaw+Math.PI;m.name='Crew_Chair';m.updateWorldMatrix(true,false);
  const box=new THREE.Box3().setFromObject(m);box.min.y=0;zone.colliders.push(box);return m;
}
/** The blanket of somebody who is not one of the drawn patients: x, z the middle of the bed, y its top. */
export function bedCover(zone,x,y,z,tone){const m=addModel(zone.zoneGroup,'ward-cover-back-1-0-'+tone,covering('back',1,0,tone,0));m.position.set(x,y,z);m.scale.set(1,1.55,1);m.castShadow=false;m.name='Crew_Blanket';return m;}
