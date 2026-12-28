// HospitalCrew.js - every place in the house has somebody in it. Whoever works, waits or lies there on each floor: where, in which
// pose, in which colour, and whether he says something (story/WardVoices.js). The figures are Crew.js, whoever lies in a bed
// Sleepers.js; the twelve who stood here before are NightFolk.js.
//
// A place is chosen so that nobody has to be walked round: off the ways, in front of what he works at. scripts/test-crew.mjs
// goes to every one of them. yaw: he looks along -Z at 0, along +X at -H.
import {addCrew} from './Crew.js';
import {layDown} from './Sleepers.js';
import {theatreField} from './CrewPieces.js';

const P=Math.PI,H=P/2;
const GREEN=0x4f7d63,TEAL=0x3f8078,BLUE=0x5a7ea0,WHITE=0xb9bdb6,PINK=0xa8787c,OCHRE=0xa08a56,SAND=0x9a8a70,PLUM=0x7d6680,GREY=0x7e8688,NAVY=0x48587a,MOSS=0x6f7a55,RUST=0x96604a;
const at=(id,model,x,z,yaw,pose,more={})=>({id,model,x,z,yaw,pose,...more});
/** On a cot (WingKit.js), whose head is at its own -X. */
const onCot=(x,z,yaw,more={})=>({x,z,yaw:yaw+H,y:.675,...more});
const onIcu=(x,z,yaw,more={})=>({x,z,yaw,y:.70,raised:true,breathes:-1,...more});
/** In a dialysis chair that stands with its back to the wall, yaw as the chair's. */
const inChair=(id,model,x,z,yaw,tint,more={})=>at(id,model,x,z,yaw+P,'reclined',{seat:.53,y:0,tint,solid:false,...more});

export const CREW=Object.freeze({
  first_campus_5f:{
    folk:[
      // The second theatre: the board says it was over at ten past seven.
      at('or2_lead','gown',26.05,-11.52,P,'operate',{tint:GREEN,voice:'or2_lead'}),at('or2_help','gown',26.30,-9.90,0,'operate',{tint:GREEN,size:[.97,.965]}),
      at('or2_scrub','crewf',24.98,-12.45,-H,'sort',{tint:GREEN,voice:'or2_scrub'}),at('or2_air','crewm',28.02,-11.15,H+.35,'chart',{tint:TEAL,holds:'chart',voice:'or2_air'}),at('or2_round','crewf',23.35,-9.30,-H-.5,'arms',{tint:TEAL,size:[1.02,1.03]}),
      // The first: scrubbed at half past eight, and may not let his hands down.
      at('or1_wait','gown',24.55,-3.35,H,'scrubbed',{tint:GREEN,voice:'or1_wait',size:[.98,.98]}),
      at('icu_nurse','crewf',3.45,-6.55,-H,'chart',{tint:BLUE,holds:'chart',voice:'icu_nurse'}),at('icu_second','crewf',-3.05,-8.35,H-.35,'sort',{tint:BLUE,size:[1.03,1.02]}),at('icu_doctor','crewm',.98,-9.78,P*.92,'study',{tint:TEAL,seat:.50,solid:false,voice:'icu_doctor'}),
      inChair('dial1','visitorm',-13.05,-12.85,H,SAND),inChair('dial2','visitorf',-13.05,-10.65,H,PLUM,{voice:'dial2'}),inChair('dial3','visitorm',-13.05,-8.45,H,NAVY),inChair('dial4','visitorf',-13.05,-6.25,H,RUST),
      inChair('dial6','visitorm',-7.36,-4.55,-H,MOSS,{voice:'dial6'}),inChair('dial7','visitorf',-7.36,-6.70,-H,GREY),inChair('dial8','visitorm',-7.36,-8.85,-H,OCHRE),
      at('dial_nurse','crewf',-9.55,-9.35,.35,'chart',{tint:OCHRE,holds:'chart',voice:'dial_nurse'}),
      at('scrubbing','crewm',18.92,-6.85,H,'wash',{tint:GREEN}),at('counting','crewf',14.55,-18.13,0,'sort',{tint:GREEN,voice:'counting'}),
      at('rec_nurse','crewf',16.62,-8.62,-2.2,'chart',{tint:BLUE,holds:'chart',voice:'rec_nurse'}),at('prep_nurse','crewf',13.35,-4.10,H,'arms',{tint:BLUE}),
      at('changing','crewm',18.72,6.25,-H,'seated',{tint:GREY,seat:.46,solid:false}),at('resting','visitorm',27.45,7.02,P,'nap',{tint:TEAL,seat:.46,solid:false}),
      at('talk_wife','visitorf',-12.98,7.75,-H,'nap',{tint:PLUM,seat:.44,solid:false,voice:'talk_wife'}),at('water_man','crewm',-12.35,-17.78,0,'chart',{tint:GREY,holds:'chart'}),at('stock_man','crewm',8.15,-15.85,H,'fold',{tint:MOSS}),
      at('spare_man','crewf',-9.42,-16.0,H,'sort',{tint:OCHRE})
    ],
    beds:{
      '5f_icu':[onIcu(5.65,-5.3,-H,{look:2,old:true}),onIcu(5.65,-12.7,-H,{look:0,arm:-1}),onIcu(-4.85,-7.5,H,{look:3,old:true,long:true,breathes:1})],
      '5f_or2':[{x:26.60,z:-10.70,yaw:-H,y:.875,look:3,long:false,tone:0x4f7a62,gown:0x4f7a62,flip:1,cap:true}],
      '5f_or3':[{x:26.60,z:-18.00,yaw:-H,y:.875,look:4,tone:0x4f7a62,gown:0x4f7a62,flip:1,cap:true,voice:'or3'}],
      '5f_prep':[onCot(8.45,-5.33,-H,{look:1,pose:'back'}),onCot(16.45,-5.33,-H,{look:2,old:true,pose:'side'})],
      '5f_recovery':[onCot(12.35,-13.14,-H,{look:0,pose:'back',arm:1}),onCot(16.35,-13.14,-H,{look:3,long:true,old:true,pose:'side'}),onCot(8.75,-7.67,H,{look:4,pose:'knees'})],
      '5f_rest':[onCot(30.75,8.9,H,{look:0,pose:'side'})]
    },
    pieces:zone=>{for(const [id,x,z] of [['5f_or2',26.6,-10.7],['5f_or3',26.6,-18.0]])theatreField(zone,x,z,id==='5f_or3');}
  }
});

/** Puts them on their floor, once. Their models come when they are first seen. */
export function installCrew(zone,zoneId){
  const plan=CREW[zoneId];if(zone.crew||!plan)return zone.crew||null;
  const room=(x,z)=>(zone.wings||[]).find(({rect:[a,b,c,d]})=>x>=Math.min(a,c)&&x<=Math.max(a,c)&&z>=Math.min(b,d)&&z<=Math.max(b,d))||null;
  const folk=(plan.folk||[]).map(who=>addCrew(zone,who,room(who.x,who.z)));
  const beds=Object.entries(plan.beds||{}).map(([id,list])=>({...layDown(zone,zone.zoneGroup,id,list),wing:(zone.wings||[]).find(w=>w.id===id)||null,x:list[0].x,z:list[0].z}));
  plan.pieces?.(zone);
  return zone.crew={folk,beds};
}
/** Who is out of sight is not moved, and who is in a room that is not drawn is not drawn either. */
export function moveCrew(zone,dt,{eye,ui}={}){
  if(!zone.crew)return;const line=ui?.dialogueSequence?.lines?.[0]?.speaker;
  for(const one of zone.crew.folk){
    const shown=!one.wing||one.wing.group.visible!==false;one.root.visible=shown&&!one.gone;if(!one.root.visible)continue;
    if(eye&&Math.hypot(one.root.position.x-eye.x,one.root.position.z-eye.z)>17&&one.moved)continue;one.moved=true;
    one.tick(dt,{eye,speaking:!!line&&line===one.speaker});
  }
  for(const row of zone.crew.beds){row.group.visible=!row.wing||row.wing.group.visible!==false;if(row.group.visible&&(!eye||Math.hypot(row.x-eye.x,row.z-eye.z)<14))row.tick(dt);}
}
