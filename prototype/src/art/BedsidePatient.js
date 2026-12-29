// BedsidePatient.js - the few in a bed whom the story knows by name: the man in the emergency ward, 404A, 408C, 504B, 409-A.
// They are made and laid down like everybody else (LyingPeople.js), under the same blankets, but both of their arms are out: one
// has a cup in reach, one a radio, all of them a band round the wrist that somebody will read.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {arm,covering,GOWN,head,HAIR,SKIN,torso} from './OpenWard.js';
import {LyingRoom,lookOf} from './LyingPeople.js';

/** Who it is, by the name of his bed. drawn: his skin and hair for a hospital without the models. */
const WHO={
  ER_UnknownMale_ObservationPatient:{is:'monitor',drawn:[3,2],tone:0x8d8067},Ward404A:{is:'thin',drawn:[0,0],tone:0x7f938c},Ward408C_Witness:{is:'youth',drawn:[1,0],tone:0x9aa08c},
  SecondCampus_ChestPainPatient:{is:'woman',drawn:[2,3],tone:0x74868d},Patient409A:{is:'resident',drawn:[2,0],tone:0xa39a82}
};
/** The mattress lies this far under the group that is the patient, and his head is at its +z. */
const DOWN=.170;

/**
 * Fills `patient`, a group over the middle of a bed. bandSide: the arm with the band, whose colour is that of bandMaterial.
 * patient.userData.lying: {blanket, chest, face, arms:{1,-1}}; face is turned by rotation.z, an arm by rotation.x at the shoulder.
 * Returns the band, an object at his wrist to which something can be tied.
 */
export function addBedsidePatient(patient,skin,bandSide,bandMaterial,{arms:out=[1,-1],now=false}={}){
  const {is,drawn:[tint,hair],tone}=WHO[patient.name]||WHO.Ward408C_Witness,body=new THREE.Group(),people=new LyingRoom(),look=lookOf({who:is}),name=patient.name;
  body.position.y=-DOWN;body.rotation.y=Math.PI;patient.add(body);
  const put=(kind,build,to)=>addModel(to,'ward-'+kind,build),flip=bandSide<0?-1:1,sleep=new THREE.Color(bandMaterial?.color||0xe9e5d3).getHex();
  const blanket=put(`cover-back-${flip}-${tint}-${tone}`,covering('back',flip,tint,tone,0),body);blanket.name=name+'_Blanket';blanket.castShadow=false;
  const {chest,face}=people.bust(look,{lids:.12},to=>put(`torso-${GOWN[1]}-${tint}`,torso(GOWN[1],SKIN[tint]),to),to=>put(`head-${tint}-0-${hair}`,head(SKIN[tint],HAIR[hair],false,false),to),false);
  chest.position.set(0,.02,0);face.position.set(0,.145,-.66);face.rotation.set(-.10,0,-bandSide*.065,'ZYX');face.name=name+'_Face';body.add(chest,face);
  const band=new THREE.Group();band.name=name+'_Wristband';
  const arms={};
  for(const side of out){
    // Beside him, on the blanket, the palm down. In the bed's own metres his right is on the other hand than in the group's.
    const own=-side,limb=arms[side]=people.piece('arm',look,{side:own,band:side===bandSide?sleep:0,flat:true},to=>{put(`arm-${own}-${GOWN[1]}-${tint}`,arm(GOWN[1],SKIN[tint],own,side===bandSide?sleep:null),to);},false);
    limb.name=name+'_Hand_'+side;limb.position.set(own*.215,.070,-.40);limb.rotation.set(0,own*.13,0);body.add(limb);
    // Where a tag can be tied on: just above the wrist, whatever the figure's own measurements are.
    if(side===bandSide){band.position.set(own*.02,.014,.485);limb.add(band);}
  }
  patient.userData.lying={blanket,chest,face,arms};
  people.done(patient,{now,ready:()=>{patient.userData.portraitReady=patient.userData.beddingReady=true;}});
  return band;
}
