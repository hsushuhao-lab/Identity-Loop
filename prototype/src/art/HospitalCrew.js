// HospitalCrew.js - every place in the house has somebody in it, but for the two prayer rooms on the ground floor: those stay empty. Whoever works, waits or lies there on each floor: where, in which
// pose, in which colour, and whether he says something (story/WardVoices.js). The figures are Crew.js, whoever lies in a bed
// Sleepers.js; the twelve who stood here before are NightFolk.js.
//
// A place is chosen so that nobody has to be walked round: off the ways, in front of what he works at. scripts/test-crew.mjs
// goes to every one of them. yaw: he looks along -Z at 0, along +X at -H.
import {addCrew} from './Crew.js';
import {layDown} from './Sleepers.js';
import {bedCover,seat,theatreField} from './CrewPieces.js';
import {awakePieces} from './AwakePieces.js';
import {CREW_VOICES} from '../story/CrewVoices.js';

const P=Math.PI,H=P/2;
const GREEN=0x4f7d63,TEAL=0x3f8078,BLUE=0x5a7ea0,WHITE=0xb9bdb6,PINK=0xa8787c,OCHRE=0x9a8468,SAND=0x958a78,PLUM=0x7d6680,GREY=0x7e8688,NAVY=0x48587a,MOSS=0x6e6c5c,RUST=0x96604a;
const at=(id,model,x,z,yaw,pose,more={})=>({id,model,x,z,yaw,pose,...more});
/** On a cot (WingKit.js), whose head is at its own -X. */
const onCot=(x,z,yaw,more={})=>({x,z,yaw:yaw+H,y:.662,...more});
const onIcu=(x,z,yaw,more={})=>({x,z,yaw,y:.645,raised:true,breathes:-1,...more});
/** In a dialysis chair that stands with its back to the wall, yaw as the chair's. */
const inChair=(id,model,x,z,yaw,tint,more={})=>at(id,model,x,z,yaw+P,'reclined',{seat:.53,y:0,tint,solid:false,...more});

export const CREW=Object.freeze({
  first_campus_1f:{
    folk:[
      at('shop','shop',11.66,12.55,-H,'stand',{voice:'shop'}),at('shopper','visitorm',17.95,15.30,P,'arms',{tint:NAVY}),
      at('records','crewm',-17.70,-1.22,0,'study',{tint:SAND,seat:.477,solid:false,voice:'records',top:.786,edge:.36,writes:'there'}),at('depot','crewf',-20.40,-10.72,0,'sort',{tint:SAND}),
      at('play','visitorf',-3.98,-11.79,1.87,'nap',{tint:RUST,seat:.486,solid:false,voice:'play'}),
      at('clinic','crewf',10.42,-12.67,H,'sort',{tint:PINK,voice:'clinic'}),at('mopping1','crewm',16.55,-10.35,.4,'mop',{tint:GREY,holds:'mop',voice:'mopping'}),
      at('kitchen1','crewm',9.18,12.75,H,'sort',{tint:WHITE,voice:'kitchen'}),at('kitchen2','crewf',9.80,14.40,-H,'wash',{tint:WHITE,top:.885,edge:.20})
    ]
  },
  first_campus_2f:{
    folk:[
      at('tech','tech',-7.88,-19.02,H,'type',{voice:'tech',top:.885,edge:.27}),at('rad_nurse','crewf',-10.75,-16.45,.25,'arms',{tint:TEAL}),at('film_man','crewm',-18.90,-15.62,P,'sort',{tint:SAND}),
      at('sono','crewf',-2.62,-18.98,P,'study',{tint:TEAL,seat:.50,solid:false,voice:'sono'}),
      at('critical','crewf',17.40,-5.84,P,'study',{tint:BLUE,seat:.463,solid:false,top:.772,edge:.38,writes:true}),at('clinic201','crewm',-20.62,2.14,1.92,'nap',{tint:WHITE,seat:.505,solid:false,voice:'clinic201'}),at('dental','crewf',-18.24,-10.98,P,'wash',{tint:PINK,top:.870,edge:.37}),
      at('drugs','crewf',4.35,11.12,P,'sort',{tint:TEAL,voice:'drugs',top:.945,edge:.27,stop:.44}),
      at('wait1','visitorm',-10.83,-3.80,0,'seated',{tint:MOSS,seat:.465,solid:false,voice:'wait1'}),at('wait2','visitorf',-10.27,-2.40,0,'nap',{tint:PLUM,seat:.465,solid:false}),at('wait3','visitorm',-5.55,-1.00,0,'nap',{tint:RUST,seat:.465,solid:false}),
      at('wait4','visitorf',-4.99,-3.80,0,'seated',{tint:NAVY,seat:.465,solid:false,voice:'wait4'}),at('wait5','visitorm',-9.71,-1.00,0,'slumped',{tint:GREY,seat:.465,solid:false})
    ],
    beds:{'2f_ultrasound':[{x:-2.43,z:-17.89,yaw:H,y:.738,look:1,long:true,flip:1}],'2f_radiology':[{x:-11.28,z:-18.04,yaw:H,y:.760,look:2,old:true}],
      '2f_duty':[onCot(-21.39,5.03,-H,{pose:'side',look:0,y:.607,voice:'duty2'})]}
  },
  first_campus_3f:{
    folk:[
      at('reader','visitorf',-3.20,-13.36,0,'study',{tint:PLUM,seat:.47,solid:false,voice:'reader',top:.752,edge:.27}),at('reader2','visitorm',-9.80,-17.955,P,'slumped',{tint:MOSS,seat:.47,solid:false,top:.752,edge:.385}),at('carrel','visitorm',-18.30,-10.17,P,'slumped',{tint:NAVY,seat:.548,solid:false,top:.757,edge:.30}),
      at('meet1','crewm',-16.77,-7.12,P,'study',{tint:TEAL,seat:.505,solid:false,top:.775,edge:.24,writes:true,tuck:.35}),at('meet2','crewf',-14.74,-7.18,P,'seated',{tint:PINK,seat:.505,solid:false,top:.771,edge:.30}),at('meet3','visitorm',-12.80,-7.14,P,'nap',{tint:NAVY,seat:.505,solid:false,top:.775,edge:.26}),
      at('meet4','crewf',-15.80,-4.96,0,'study',{tint:BLUE,seat:.505,solid:false,voice:'meet4',top:.775,edge:.22,writes:true}),at('meet5','crewm',-11.79,-4.88,0,'seated',{tint:GREY,seat:.505,solid:false,top:.771,edge:.30})
    ]
  },
  first_campus_4f:{
    folk:[
      at('pantry','crewf',14.20,8.42,0,'sort',{tint:WHITE,voice:'pantry',top:.880,edge:.37}),at('eating','crewm',21.86,6.03,-H,'study',{tint:TEAL,seat:.45,solid:false,top:.750,edge:.23}),at('eating2','visitorf',23.14,7.10,H,'study',{tint:RUST,seat:.45,solid:false,top:.750,edge:.23}),at('eating3','crewf',24.62,6.95,-H,'slumped',{tint:PINK,seat:.466,solid:false,top:.750,edge:.27}),
      at('walker','visitorm',15.10,-4.55,-H,'bars',{tint:GREY,y:.060,holds:'bars',solid:false}),at('therapist','therapist',16.95,-5.75,2.55,'chart',{holds:'chart',voice:'therapist'}),
      at('hand','visitorf',16.70,-12.18,0,'study',{tint:PLUM,seat:.466,solid:false,top:.762,edge:.42}),at('hand2','crewf',17.90,-13.98,P,'study',{tint:TEAL,seat:.466,solid:false,top:.762,edge:.38}),
      at('speech','visitorm',24.15,-16.12,0,'seated',{tint:MOSS,seat:.46,solid:false,voice:'speech'}),
      at('janitor','janitor',5.02,-3.05,-H-.15,'mop',{holds:'mop',voice:'janitor'}),
      at('bedside401','visitorf',-12.045,-3.905,H-.35,'slumped',{tint:PLUM,seat:.46,solid:false,top:.705,edge:.45,tuck:.25}),at('bedside406','visitorm',4.52,-19.6,H,'nap',{tint:NAVY,seat:.46,solid:false,voice:'bedside406'})
    ],
    pieces:zone=>{seat(zone,-12.045,-3.905,H-.35);seat(zone,4.52,-19.6,H);},
    beds:{'4f_pt':[{x:30.6,z:-7.75,yaw:0,y:.483,look:2,old:true}]},
    wards:{empty:['404A','408C','402D','403C','404B','405B','406B','407D','408D','401D']}
  },
  first_campus_5f:{
    folk:[
      // The second theatre: the board says it was over at ten past seven.
      at('or2_lead','gown',26.05,-11.52,P,'operate',{tint:GREEN,voice:'or2_lead'}),at('or2_help','gown',26.30,-9.90,0,'operate',{tint:GREEN,size:[.97,.965]}),
      at('or2_scrub','crewf',24.98,-12.45,-H,'sort',{tint:GREEN,voice:'or2_scrub'}),at('or2_air','crewm',28.02,-11.15,H+.35,'chart',{tint:TEAL,holds:'chart',voice:'or2_air'}),at('or2_round','crewf',23.35,-9.30,-H-.5,'arms',{tint:TEAL,size:[1.02,1.03]}),
      // The third, once somebody has fetched them (story/AwakeHouse.js).
      at('or3_lead','gown',26.05,-18.82,P,'operate',{tint:GREEN,from:'wake-done'}),at('or3_nurse','crewf',24.98,-19.75,-H,'sort',{tint:GREEN,from:'wake-done'}),
      // The first: scrubbed at half past eight, and may not let his hands down.
      at('or1_wait','gown',24.55,-3.35,H,'scrubbed',{tint:GREEN,voice:'or1_wait',size:[.98,.98]}),
      at('icu_nurse','crewf',5.10,-6.42,P,'chart',{tint:BLUE,holds:'chart',voice:'icu_nurse'}),at('icu_second','crewf',-4.55,-8.62,P,'sort',{tint:BLUE,size:[1.03,1.02]}),at('icu_doctor','crewm',1.30,-10.28,0,'study',{tint:TEAL,seat:.50,solid:false,voice:'icu_doctor',top:.772,edge:.33,writes:true}),
      inChair('dial1','visitorm',-13.05,-12.85,H,SAND),inChair('dial2','visitorf',-13.05,-10.65,H,PLUM,{seat:.57,voice:'dial2'}),inChair('dial3','visitorm',-13.05,-8.45,H,NAVY),inChair('dial4','visitorf',-13.05,-6.25,H,RUST,{seat:.57}),
      inChair('dial6','visitorm',-7.36,-4.55,-H,MOSS,{voice:'dial6'}),inChair('dial7','visitorf',-7.36,-6.70,-H,GREY,{seat:.57}),inChair('dial8','visitorm',-7.36,-8.85,-H,OCHRE),
      at('dial_nurse','crewf',-9.55,-9.35,.35,'chart',{tint:OCHRE,holds:'chart',voice:'dial_nurse'}),
      at('scrubbing','crewm',18.92,-5.95,H,'wash',{tint:GREEN,top:.935,edge:.41}),at('counting','crewf',15.10,-18.13,0,'sort',{tint:GREEN,voice:'counting',top:.880,edge:.31,stop:.40}),
      at('rec_nurse','crewf',16.50,-9.42,-2.2,'chart',{tint:BLUE,holds:'chart',voice:'rec_nurse'}),at('prep_nurse','crewf',13.35,-4.10,H,'arms',{tint:BLUE}),
      at('changing','crewm',18.72,6.25,-H,'seated',{tint:GREY,seat:.46,solid:false}),at('resting','visitorm',27.45,7.02,P,'nap',{tint:TEAL,seat:.500,solid:false}),
      at('talk_wife','visitorf',-12.98,7.75,-H,'nap',{tint:PLUM,seat:.488,solid:false,voice:'talk_wife'}),at('water_man','crewm',-12.35,-17.78,0,'chart',{tint:GREY,holds:'chart'}),at('stock_man','crewm',8.15,-15.85,H,'fold',{tint:MOSS}),
      at('spare_man','crewf',-9.42,-16.0,H,'sort',{tint:OCHRE,top:1.003,edge:.37,stop:.42})
    ],
    beds:{
      '5f_icu':[onIcu(5.65,-5.3,-H,{look:2,old:true}),onIcu(5.65,-12.7,-H,{look:0,arm:-1}),onIcu(-4.85,-7.5,H,{look:3,old:true,long:true,breathes:1})],
      '5f_or2':[{x:26.60,z:-10.70,yaw:-H,y:.875,look:3,long:false,tone:0x4f7a62,gown:0x4f7a62,flip:1,cap:true}],
      '5f_or3':[{x:26.60,z:-18.00,yaw:-H,y:.875,look:4,tone:0x4f7a62,gown:0x4f7a62,flip:1,cap:true,voice:'or3'}],
      '5f_prep':[onCot(8.45,-5.33,-H,{look:1,pose:'back'}),onCot(16.45,-5.33,-H,{look:2,old:true,pose:'side'})],
      '5f_recovery':[onCot(12.35,-13.14,-H,{look:0,pose:'back',arm:1}),onCot(14.35,-13.14,-H,{look:3,long:true,old:true,pose:'side'}),onCot(8.75,-7.67,H,{look:4,pose:'knees'})],
      '5f_rest':[onCot(30.75,8.9,H,{look:0,pose:'side'})]
    },
    pieces:zone=>{for(const [id,x,z] of [['5f_or2',26.6,-10.7],['5f_or3',26.6,-18.0]])theatreField(zone,x,z,id==='5f_or3');}
  },
  first_campus_7f:{
    folk:[
      at('rice','crewf',-10.72,6.95,H,'sort',{tint:WHITE,voice:'rice'}),at('tea7','crewm',-10.74,-2.15,1.37,'study',{tint:MOSS,seat:.490,solid:false,top:.740,edge:.34,tuck:.12}),
      at('daughter','visitorf',-5.16,-6.58,P+.45,'seated',{tint:RUST,seat:.490,solid:false,voice:'daughter',top:.737,edge:.36,tuck:.12}),at('checker','visitorm',4.33,-3.78,2.02,'nap',{tint:GREY,seat:.490,solid:false,top:.737,edge:.37}),
      at('wash7','launder',19.60,-11.72,0,'fold',{voice:'wash7',top:.921,edge:.28}),at('smoker','visitorm',23.10,-7.42,P,'seated',{tint:SAND,seat:.45,solid:false}),at('push7','crewm',-4.75,2.75,.5,'pushing',{tint:MOSS,holds:'wheelchair',voice:'push7'}),
      at('kneels','visitorf',28.62,-10.95,0,'kneel',{tint:NAVY})
    ],
    // What the beds of the new rooms are full of on the eve of an inspection.
    beds:{
      '7f_705':[{x:13.36,z:1.21,look:1,old:true,pose:'side'}],
      '7f_706':[{x:17.25,z:1.21,look:0,voice:'filler1'},{x:19.15,z:1.21,look:3,long:true,pose:'side'},{x:21.05,z:1.21,look:4}],
      '7f_708':[{x:9.56,z:9.59,yaw:P,look:2,pose:'knees'},{x:11.46,z:9.59,yaw:P,look:1,long:true},{x:13.36,z:9.59,yaw:P,look:0,pose:'side'}],
      '7f_709':[{x:17.25,z:9.59,yaw:P,look:4,pose:'side'},{x:21.05,z:9.59,yaw:P,look:2,long:true}],
      '7f_710':[{x:25.05,z:9.59,yaw:P,look:3},{x:28.85,z:9.59,yaw:P,look:0,pose:'side'}],
      '7f_rest':[onCot(-13.12,-.62,0,{look:4,pose:'side'})]
    },
    bedTop:.692
  },
  first_campus_8f:{
    folk:[
      ...[[-21.075,-9.37,NAVY,'seated'],[-18.275,-9.37,PLUM,'nap'],[-13.115,-8.29,MOSS,'seated'],[-14.795,-8.29,GREY,'seated'],[-19.955,-6.13,RUST,'nap'],[-12.555,-5.05,SAND,'seated']].map(([x,z,tint,pose],i)=>at('seat'+(i+1),i%2?'visitorf':'visitorm',x,z,0,pose,{tint,seat:.44,solid:false,...(i===3?{voice:'seat4'}:{})})),
      at('mopping8','crewm',4.60,-11.05,-H+.3,'mop',{tint:GREY,holds:'mop'}),at('glass8','visitorf',10.02,6.40,-H,'seated',{tint:PINK,seat:.45,solid:false,voice:'glass8'}),at('history8','visitorm',-22.0,11.55,P,'arms',{tint:SAND})
    ]
  },
  skybridge:{folk:[at('lookout','visitorm',31.22,5.02,P,'seated',{tint:NAVY,seat:.44,solid:false,voice:'lookout'})]},
  second_campus_1f:{
    folk:[
      at('launder','launder',90.21,-.92,P,'fold',{voice:'launder'}),at('laundry2','crewm',91.10,-4.55,-H,'sort',{tint:GREY}),at('laundry3','crewf',91.48,3.20,-H,'sort',{tint:GREY,voice:'laundry3',top:.985,edge:.44}),
      at('court','visitorm',67.52,-8.58,0,'seated',{tint:RUST,seat:.44,solid:false,voice:'court'}),at('perm','visitorf',84.55,9.30,0,'nap',{tint:PLUM,seat:.44,solid:false})
    ]
  },
  second_campus_2f:{
    folk:[
      at('tech2','tech',85.35,-1.50,P,'write',{voice:'tech2',top:.897,edge:.30,writes:true}),at('lab2','crewf',89.90,-2.04,P,'study',{tint:WHITE,seat:.548,solid:false,top:.897,edge:.43,writes:true}),
      at('sleeper','sleeper',92.0,6.66,P,'asleep',{y:.602,covered:true,voice:'sleeper',until:'wake-done'}),at('tapes','crewm',78.60,-16.30,-H,'nap',{tint:NAVY,seat:.46,solid:false,voice:'tapes',top:.761,edge:.42}),
      at('cold','crewm',83.40,-8.42,P,'chart',{tint:WHITE,holds:'chart',voice:'cold'}),at('smoke1','porter',71.70,-3.30,H,'smoke',{holds:'cigarette',voice:'runner'}),at('smoke2','visitorm',70.15,-3.80,P,'seated',{tint:SAND,seat:.480,solid:false})
    ],
    pieces:zone=>bedCover(zone,92.0,.575,5.86,0x6f7f86),
    beds:{'s2_dorm':[{x:63.12,z:-18.36,y:.542,pose:'side',look:4,voice:'dorm'},{x:65.40,z:-18.36,y:.542,look:0}]}
  },
  second_campus_5f:{
    folk:[
      at('day5','visitorf',90.70,-2.55,0,'seated',{tint:PINK,seat:.486,solid:false,voice:'day5'}),at('drug5','crewf',85.32,-3.85,H,'sort',{tint:TEAL}),at('meals5','crewf',89.95,7.30,0,'sort',{tint:WHITE,voice:'meals5',top:.820,edge:.34}),
      at('bedside502','visitorm',62.0,-11.0,H,'nap',{tint:MOSS,seat:.46,solid:false})
    ],
    pieces:zone=>seat(zone,62.0,-11.0,H),
    wards:{empty:['504A','504B','502D','503B','505D','506B','507C','508B','509A','501C']}
  }
});

/** Puts them on their floor, once. Their models come when they are first seen. */
export function installCrew(zone,zoneId){
  const plan=CREW[zoneId];if(zone.crew||!plan)return zone.crew||null;
  const room=(x,z)=>(zone.wings||[]).find(({rect:[a,b,c,d]})=>x>=Math.min(a,c)&&x<=Math.max(a,c)&&z>=Math.min(b,d)&&z<=Math.max(b,d))||null;
  const said=who=>who.voice?{label:CREW_VOICES[who.voice].label,...who}:who;
  const folk=(plan.folk||[]).map(who=>Object.assign(addCrew(zone,said(who),room(who.x,who.z)),{speaker:CREW_VOICES[who.voice]?.speaker||null}));
  // The wards: whoever is admitted sleeps, but for the beds that the story keeps for somebody or for nobody.
  const lie={...plan.beds},behind={};
  if(plan.wards)for(const area of zone.roomAreas||[]){
    if(area.kind!=='ward')continue;const list=(zone.bedAreas||[]).filter(b=>b.roomId===area.id&&!plan.wards.empty.includes(b.id));if(!list.length)continue;
    lie[area.id]=list.map(({position:[x,,z],bedIndex=0,id})=>{const n=id.charCodeAt(2)*3+id.charCodeAt(3)*5;return {x,z:z,y:.660,look:n%5,pose:['side','back','knees','side'][n%4],old:n%3===0,long:n%7<3,arm:n%5===1?1:0};});behind[area.id]=area;
  }
  const beds=Object.entries(lie).map(([id,list])=>({...layDown(zone,zone.zoneGroup,id,(plan.bedTop&&!list[0].y?list.map(one=>({y:plan.bedTop,wide:1.075,...one})):list).map(said)),wing:(zone.wings||[]).find(w=>w.id===id)||null,area:behind[id]||null,door:zone.keyedDoors?.[behind[id]?.accessDoorId]||null,x:list[0].x,z:list[0].z}));
  plan.pieces?.(zone);zone.crew={folk,beds};
  // The errands of the night and the one who is too many.
  const story=zone.crew.story=awakePieces(zone,zoneId,room);zone.crew.changed=manager=>story.refresh(manager);
  return zone.crew;
}
/** Behind the shut door of a ward room (they have no pane) nobody is drawn, unless one stands in the room oneself. */
const seenBeds=(row,eye)=>{if(!row.door?.closed||!eye||!row.area?.rect)return true;const [a,b,c,d]=row.area.rect;return eye.x>Math.min(a,c)-.6&&eye.x<Math.max(a,c)+.6&&eye.z>Math.min(b,d)-.6&&eye.z<Math.max(b,d)+.6;};
/** Who is out of sight is not moved, and who is in a room that is not drawn is not drawn either. */
export function moveCrew(zone,dt,{eye,ui,manager=null,quiet=false}={}){
  if(!zone.crew)return;zone.crew.story.tick(dt,{manager,eye,ui,quiet});const line=ui?.dialogueSequence?.lines?.[0]?.speaker;
  for(const one of zone.crew.folk){
    const shown=!one.wing||one.wing.group.visible!==false;one.root.visible=shown&&!one.gone;if(!one.root.visible)continue;
    if(eye&&Math.hypot(one.root.position.x-eye.x,one.root.position.z-eye.z)>17&&one.moved)continue;one.moved=true;
    one.tick(dt,{eye,speaking:!!line&&line===one.speaker});
  }
  for(const row of zone.crew.beds){row.group.visible=(!row.wing||row.wing.group.visible!==false)&&seenBeds(row,eye);if(row.group.visible&&(!eye||Math.hypot(row.x-eye.x,row.z-eye.z)<14))row.tick(dt);}
}
