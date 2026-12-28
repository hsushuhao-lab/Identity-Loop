// NorthRooms.js - what lies behind the hall of the bridge, up to the outer wall: the room where the guards sleep
// (behind 201), the store of the camera tapes (behind 202) and the cold store of the laboratory.
// Floor coordinates of the second campus 2F: the outer wall runs along z=-19.5, the wall of 201 and 202 along z=-12.1.
import * as THREE from 'three';
import {addWing,openPassage} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {nightWindow} from './WingWindows.js';
import {carton,clipboard,coatHung,linens,mug,papers,rnd} from './FinishPieces.js';

const H=Math.PI/2,P=Math.PI,{C,words}=K,loose={solid:false};
const frame=0x56625c,olive=0x55604a,grey=0x7d837a,ticking=0xb9b3a0,rubber=0x191d1b;

// ---- the guards' room ---------------------------------------------------------------------------------------
/** A bunk: head to -Z, ladder on the +X side. low and high say how the two beds were left. */
export const bunk=(low='made',high='made',no=1)=>s=>{
  s.of('metal');
  for(const x of [-.46,.46])for(const z of [-1,1]){s.cylinder(x,.94,z,.021,.021,1.88,frame,0,0,10);s.cylinder(x,1.89,z,.024,.024,.02,C.iron,0,0,10);}
  for(const y of [.32,1.26]){
    for(const e of [-1,1]){s.box(e*.46,y,0,.03,.075,1.98,frame);s.box(0,y,e,.90,.075,.03,frame);}
    for(const e of [-1,1]){s.box(0,y+.46,e,.90,.026,.026,frame);for(let i=0;i<5;i++)s.box(-.30+i*.15,y+.24,e,.012,.44,.012,frame);}
    for(let i=0;i<9;i++)s.box(0,y-.01,-.88+i*.22,.90,.014,.05,C.steel);
  }
  // The upper bed has a bar on the side one could fall out of, and a ladder below it.
  for(const e of [-1,1])s.tube([[e*.46,1.30,-.96],[e*.46,1.60,-.92],[e*.46,1.60,.24],[e*.46,1.30,.30]],.011,frame,12,.2);
  for(const z of [.52,.82])s.box(.485,.93,z,.022,1.50,.030,C.iron);for(let i=0;i<5;i++)s.box(.485,.34+i*.27,.67,.020,.020,.30,C.steel);
  for(const [y,how,seed] of [[.32,low,1],[1.26,high,5]]){
    s.of('cloth');s.rounded(0,y+.105,0,.86,.13,1.92,.04,ticking);for(let i=0;i<6;i++)s.box(0,y+.171,-.8+i*.32,.80,.002,.006,0x8f8a78);
    if(how==='bare'){linens(s,0,y+.17,.62,.52,.40,3,seed);s.rounded(-.06,y+.35,.62,.42,.10,.30,.04,0xb7b19a);continue;}
    s.rounded(.02,y+.225,-.72,.54,.11,.32,.045,how==='slept'?0xb7b19a:C.white,how==='slept'?.12:0);
    if(how==='made'){s.rounded(0,y+.195,.24,.90,.050,1.42,.018,seed>3?grey:olive);s.box(0,y+.222,-.36,.90,.010,.20,C.white);s.drape(.462,y+.21,.24,1.42,y-.02,5,.010,seed>3?grey:olive,1,H);}
    else{s.sheet(.05,y+.19,.34,.92,1.26,olive,.10,(u,v)=>.030+.026*Math.sin(u*9+v*4)+.020*Math.cos(v*12-u*5)+(v<-.42?.06:0));s.drape(.475,y+.20,.42,.92,y-.24,5,.020,olive,1.05,H);}
  }
  s.of('plain');s.box(0,1.62,1.018,.16,.085,.006,C.cream);for(let i=0;i<no;i++)s.box(-.045+i*.030,1.62,1.022,.012,.050,.002,C.iron);
  // Slippers half under it, a tin for ash that is used as a tin for buttons.
  s.of('cloth');for(const [z,t] of [[-.30,.1],[-.12,-.2]]){s.block(.60,.022,z,.24,.034,.090,.014,0x4b5a5f,0,t);s.block(.55,.058,z,.12,.040,.096,.018,0x3c4a4f,0,t);}
  s.of();
};
/** A belly stove on a sheet of iron; the pipe goes up through the ceiling. Its door is a piece of its own. */
export const stove=s=>{
  s.of('metal');s.box(0,.006,0,1.10,.012,1.04,0x3a3f3c);for(const e of [-1,1]){s.box(e*.55,.012,0,.02,.024,1.06,C.brass);s.box(0,.012,e*.52,1.12,.024,.02,C.brass);}
  for(const [x,z] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])s.tube([[x*.8,.20,z*.8],[x*1.12,.13,z*1.12],[x*1.18,.02,z*1.18]],.020,C.iron,5);
  s.lathe(0,.18,0,[[.14,0],[.22,.03],[.275,.16],[.285,.28],[.25,.42],[.215,.50],[.235,.52],[.235,.55],[0,.56]],0x343a38,(x,y)=>.84+.35*Math.max(0,y-.3),26);
  for(const [y,r] of [[.20,.225],[.46,.286],[.67,.222]])s.ring(0,y,0,r,.010,0x4a504c,H);
  s.cylinder(-.02,.748,.02,.13,.13,.014,C.iron,0,0,20);s.tube([[.07,.755,.05],[.10,.785,.07],[.14,.775,.09]],.007,C.steel,5);
  s.cylinder(0,1.20,-.15,.060,.060,.96,0x454c49,0,0,16);s.cylinder(0,1.70,-.15,.068,.068,.05,0x59605b,0,0,16);s.cylinder(0,2.45,-.15,.060,.060,1.48,0x454c49,0,0,16);s.cylinder(0,3.17,-.15,.15,.13,.05,C.steel,0,0,20);s.cylinder(0,.76,-.15,.080,.070,.06,0x343a38,0,0,16);
  s.tube([[.06,1.42,-.15],[.12,1.42,-.15],[.13,1.46,-.15]],.006,C.brass,4);
  // The kettle that never boils, and the coal in its scuttle.
  s.lathe(.03,.758,.05,[[0,0],[.095,0],[.105,.02],[.098,.10],[.06,.145],[.03,.15],[.012,.168],[0,.168]],0x8f988f,(x,y)=>.72+2.2*y,22);s.tube([[.115,.82,.05],[.155,.86,.05],[.175,.90,.05]],.012,0x8f988f,5);s.tube([[-.06,.90,.05],[-.02,.985,.05],[.08,.985,.05],[.12,.90,.05]],.007,C.iron,8);
  s.lathe(.41,.012,.30,[[0,0],[.10,0],[.13,.24],[.15,.27],[.14,.27],[.115,.02],[0,.02]],0x4b534f,undefined,20);s.of('rubber');for(let i=0;i<13;i++)s.block(.41+.07*Math.cos(i*2.4)*(i%3)/2,.20+.022*(i%4),.30+.07*Math.sin(i*2.4)*(i%3)/2,.06,.045,.05,.012,0x15181a,i,i*.7);
  s.of('metal');s.tube([[-.42,.02,.26],[-.40,.40,.10],[-.39,.62,.02]],.008,C.iron,4);s.box(-.43,.025,.30,.07,.012,.10,C.iron);
  s.of();
};
/** Low rail round the stove for what is wet: two pairs of socks, a towel. */
const dryingRail=s=>{
  s.of('wood');for(const x of [-.52,.52]){s.box(x,.42,0,.032,.84,.032,C.oak);s.box(x,.02,0,.05,.04,.40,C.oak);}for(const y of [.82,.52])s.cylinder(0,y,0,.012,.012,1.06,C.lip,0,H);
  s.of('cloth');s.drape(-.26,.835,.016,.34,.36,3,.012,0xa9a48f);for(const [x,c] of [[.08,0x4b5a5f],[.19,0x4b5a5f],[.34,0x6a4038],[.44,0x6a4038]]){s.rounded(x,.71,.016,.072,.23,.018,.008,c);s.block(x,.585,.050,.070,.050,.105,.018,c);}s.of();
};
const oneBoot=(s,x,z,t,c=rubber)=>{const m=s.mark();s.of('rubber');s.shell(0,0,0,[[-.10,0],[.17,0],[.185,.03],[.18,.075],[.11,.115],[.045,.13],[.035,.36],[-.095,.36],[-.105,.10]],.092,c);s.box(0,.010,.035,.100,.020,.285,0x0f1312);s.box(0,.355,-.030,.100,.016,.135,0x33403f);s.turn(m,x,0,z,t);};
/** Raincoats on hooks, a bench and the boots under it: one pair is still wet. */
export const wetCorner=s=>{
  s.of('wood');s.rounded(0,1.74,.012,2.20,.11,.028,.006,C.walnut);
  for(let i=0;i<7;i++){const x=-.96+i*.32;s.of('metal');s.tube([[x,1.76,.03],[x,1.755,.09],[x,1.80,.105]],.007,C.brass,5);}
  coatHung(s,-.80,1.70,.09,0x55604a,.03,1.02);coatHung(s,-.16,1.70,.09,0x3f4d49,-.04,1.08);
  s.of('rubber');s.lathe(.36,1.70,.10,[[.16,-.02],[.150,0],[.10,.02],[.095,.10],[.06,.13],[0,.135]],0x26302d,undefined,20); // a cap
  s.of('cloth');s.drape(.80,1.72,.09,.22,1.10,2,.02,0x8a4a38);
  s.of('wood');s.rounded(0,.44,.20,2.10,.045,.34,.012,C.oak);for(const x of [-.96,0,.96])s.box(x,.21,.20,.05,.42,.30,C.walnut);
  oneBoot(s,-.76,.24,.04);oneBoot(s,-.63,.23,-.05);oneBoot(s,-.34,.22,.02,0x2f3b34);oneBoot(s,-.21,.25,.12,0x2f3b34);oneBoot(s,.28,.24,0);oneBoot(s,.41,.24,.03);
  s.of('metal');s.cylinder(.35,.004,.44,.17,.15,.006,0x39423f,0,0,20); // the water that ran out of them
  s.of('plain');s.box(.70,.50,.20,.26,.07,.20,0x6a4a30);s.box(.70,.538,.20,.24,.004,.03,C.cream);s.of();
};
/** n lockers beside each other: vents, a name strip, a padlock on some of them. */
export const guardLockers=(n=5,seed=3)=>s=>{
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*.40,shade=[0x5f726a,0x596b64,0x65776d][i%3];s.of('paint');s.box(x,.95,-.01,.396,1.80,.46,shade);s.rounded(x,.95,.226,.376,1.74,.016,.005,[0x6a7d75,0x64766f,0x70837a][i%3]);
    for(let k=0;k<5;k++)s.box(x,1.64-k*.030,.235,.18,.008,.003,C.iron);
    s.of('plain');s.box(x,1.44,.2355,.15,.042,.003,i===seed?0x8d9a93:C.cream,.02*(i%3-1));if(i!==seed)for(let k=0;k<2;k++)s.box(x-.02,1.447-k*.012,.2375,.09-.03*k,.004,.001,0x4b4a40);
    s.of('metal');s.box(x+.14,1.00,.244,.022,.11,.020,C.steel);if(rnd(i+seed)>.4){s.ring(x+.14,.925,.252,.016,.0035,C.steel);s.rounded(x+.14,.892,.252,.040,.046,.018,.005,C.brass);}
  }
  s.of('metal');s.box(0,.03,0,n*.40,.06,.42,C.iron);
  s.of('cloth');s.rounded(-.62,1.93,.02,.42,.15,.28,.05,0x3f4f5c);s.of('metal');s.lathe(.46,1.855,.02,[[0,0],[.135,.01],[.15,.03],[.12,.05],[.105,.13],[.06,.165],[0,.17]],C.white,undefined,22);s.of();
};
const cardTable=s=>{
  s.of('wood');s.rounded(0,.70,0,.78,.032,.78,.012,C.oak);for(const x of [-.33,.33])for(const z of [-.33,.33])s.box(x,.345,z,.045,.69,.045,C.walnut);
  s.of('cloth');s.box(0,.718,0,.66,.004,.66,0x3f5a4a);s.of('plain');
  for(const [x,z,t] of [[-.2,.12,.2],[-.17,.10,.35],[.19,-.14,-.3],[.05,.02,.9],[.09,.04,1.2]])s.box(x,.723,z,.058,.0025,.088,C.white,0,t);s.box(-.05,.732,-.20,.060,.022,.090,0x7d3b31,0,.12);
  mug(s,.25,.72,.22,0x6b8a86);mug(s,-.27,.72,-.24,C.white);s.of('metal');s.lathe(.26,.72,-.02,[[0,.006],[.055,.006],[.066,.028],[.060,.028],[.050,.012],[0,.012]],0x8f7a45,undefined,18);s.of();
};
/** Behind 201: whoever has the second half of the night sleeps here in his socks. */
export function guardDormitory(zone){
  addWing(zone,{id:'s2_dorm',name:'警衛寢室',rect:[60.2,-19.4,69.8,-12.2],shared:['west','east','south'],openings:[{axis:'x',at:-12.1,center:63.9,width:1.3}],
    sign:{title:'警衛寢室',width:1.35},dado:0x57604c,point:[64.1,1.7,-16.7],tubes:[[64.6,-14.6,true]],
    lamps:[{x:64.2,z:-15.8,y:2.6,color:0xf0dcb0,power:12,reach:8.5},{x:66.9,z:-14.9,y:.85,color:0xff9f52,power:5.5,reach:4.6}],borrow:['bridge_centre','bridge_counter'],
    furnish(w){
      w.put('bunk-1',bunk('slept','made',1),60.72,-18.36);w.put('bunk-2',bunk('made','bare',2),63.00,-18.36);w.put('bunk-3',bunk('made','slept',3),65.28,-18.36);
      nightWindow(w,.95,1.05,61.86,-19.375,0,21,false);nightWindow(w,.95,1.05,64.14,-19.375,0,22,true);
      w.put('stool',K.stool,64.14,-18.95,0);w.put('bedside-crate',s=>{carton(s,0,0,0,.42,.40,.34,7);s.of('metal');s.lathe(-.08,.40,.02,[[0,0],[.045,0],[.047,.07],[.04,.082],[0,.085]],0x7d3b31,undefined,16);s.of('plain');s.box(.08,.408,-.02,.13,.016,.18,C.blue,0,.3);s.of();},61.86,-19.12,0);
      w.put('stove',stove,67.05,-15.55,-H);w.put('drying-rail',dryingRail,67.05,-16.75);
      for(const [x,z,yaw,tone] of [[65.65,-15.35,H,0x5a4632],[66.95,-14.05,P-.15,0x526b67]])w.put('chair-'+tone,s=>K.chair(s,tone),x,z,yaw);
      w.put('guard-lockers',guardLockers(5),69.53,-17.95,-H);w.put('wet-corner',wetCorner,67.55,-12.23,P);
      w.put('card-table',cardTable,62.35,-15.6,.12);w.put('stool',K.stool,62.35,-16.35,0);w.put('stool',K.stool,63.12,-15.35,0);
      // Who wants to be called, and when. By his whole name: that is the rule of the house.
      w.put('wake-board',s=>{s.of('wood');s.rounded(0,1.62,.012,.98,.76,.026,.006,C.walnut);s.box(0,1.215,.045,.70,.016,.06,C.oak);s.of('plain');for(let i=0;i<2;i++)s.cylinder(-.14+i*.14,1.232,.045,.007,.007,.10,[C.white,0x7d3b31][i],0,H,8);s.of();},61.75,-12.215,P,loose);
      w.paper(words(720,540,c=>{
        c.fillStyle='#24332c';c.fillRect(0,0,720,540);c.fillStyle='#e4dfc8';c.font='bold 46px serif';c.fillText('叫班',40,70);c.font='bold 30px sans-serif';c.fillText('寫全名、寫幾點。只寫「喂」的不叫。',160,66,530);
        c.strokeStyle='#5d6f64';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(34,112+i*84);c.lineTo(686,112+i*84);c.stroke();}
        c.font='bold 42px serif';[['陳國安','02:00','叫了'],['趙志成','22:00','叫了'],['值班醫師','十分鐘後','叫了']].forEach((r,i)=>r.forEach((t,j)=>{c.fillStyle=i===2?'#e8c98a':'#dcd8c4';c.fillText(t,[44,320,560][j],168+i*84,230);}));
        c.fillStyle='#e6a88c';c.font='bold 42px serif';c.fillText('叫了，床上沒有人。',44,428,620);
      },'#24332c'),.90,.675,61.75,1.63,-12.243,P,{name:'Wing_WakeBoard'});
      w.paper(words(420,150,c=>{c.fillStyle='#5a3024';c.font='bold 40px serif';c.fillText('有人在睡',28,62);c.fillStyle='#3a3a30';c.font='27px sans-serif';c.fillText('鞋子放外面　燈只開一盞',28,114,370);}),.42,.15,65.2,1.62,-12.215,P);
    }});
  zone.wings.at(-1).bias=0;
}

// ---- the tapes ------------------------------------------------------------------------------------------------
const spineTone=[0x15191a,0x1c2224,0x20282a,0x181d20];
/** Tapes on end, a row w wide, front to +Z times face. gap: one is missing at this place. */
function tapeRow(s,x0,y,z,w,seed,label,face=1,gap=-1){
  s.of('plain');let x=x0;
  for(let i=0;x<x0+w-.044;i++){
    if(i===gap||rnd(seed+i*1.7)<.06){x+=.046;continue;}
    const lean=rnd(seed*3+i)>.955?.10:0,h=.205;s.spine(x+.021,y+h/2,z,.040,h,.125,spineTone[i%4],lean,face);
    s.plate(x+.021-.02*lean,y+.112,z+face*.0632,.027,.150,(i+seed)%7===0?0xc8bf9f:label,lean,face>0?0:P);x+=.0425+lean*.1;
  }
}
/** Steel rack of tapes w wide; both: one can take tapes from either side. */
export const tapeRack=(w=2.4,both=false,seed=1,label=0xa9b0a4,gap=null)=>s=>{
  const d=both?.52:.28;s.of('metal');
  for(const x of [-w/2,0,w/2])for(const z of both?[-d/2,d/2]:[-d/2,d/2])s.box(x,1.05,z*.94,.030,2.10,.030,C.iron);
  if(!both)s.box(0,1.05,-d/2+.006,w,2.02,.010,0x39423f);else for(const e of [-1,1])s.tube([[-w/2,.14+(e>0?0:1.86),0],[w/2,.14+(e>0?1.86:0),0]],.005,C.steel,1);
  for(let j=0;j<7;j++){
    const y=.12+j*.29;s.of('metal');s.box(0,y-.010,0,w+.02,.018,d,C.steel);for(const e of both?[-1,1]:[1])s.box(0,y-.012,e*d/2,w+.02,.030,.008,0x8d9a93);
    if(j===6){for(let k=0;k<3;k++)carton(s,-w/2+.34+k*(w/3),y,0,.42,.16,Math.min(.34,d),seed+k);continue;}
    for(const e of both?[-1,1]:[1])for(const half of [0,1])tapeRow(s,-w/2+.03+half*w/2,y,e*(d/2-.082),w/2-.05,seed+j*13+half*5+(e>0?0:90),label,e,gap&&gap[0]===j&&gap[1]===half&&e>0?gap[2]:-1);
    s.of('plain');for(const e of both?[-1,1]:[1])for(let k=0;k<4;k++)s.box(-w/2+.20+k*w/4,y-.012,e*(d/2+.0055),.11,.024,.003,C.cream);
  }
  s.of();
};
/** What the tapes are watched on: monitor, player, a second player that is out of order, earphones. */
const viewingSet=s=>{
  s.of('paint');s.rounded(-.10,.092,-.06,.46,.115,.36,.012,0x2b3230);s.of('plain');s.box(-.17,.100,.1225,.21,.034,.004,0x0f1312);s.box(.06,.100,.1225,.08,.030,.004,0x14231f);for(let i=0;i<5;i++)s.box(-.27+i*.045,.058,.1225,.030,.012,.006,i===1?0x7d3b31:0x59645d);
  s.of('paint');s.rounded(-.10,.375,-.06,.50,.42,.40,.030,0x8f8a78);s.rounded(-.10,.355,-.27,.36,.30,.10,.03,0x7d7969);s.of('rubber');s.rounded(-.135,.385,.137,.385,.325,.020,.010,0x15191a);s.of('metal');for(let i=0;i<3;i++)s.cylinder(.105,.48-i*.06,.142,.013,.013,.016,C.iron,H,0,12);
  s.of('paint');s.rounded(.44,.072,-.08,.40,.095,.32,.010,0x3a4442);s.of('plain');s.box(.44,.080,.0825,.19,.03,.004,0x0f1312);s.box(.44,.128,.02,.15,.004,.08,0xd3c480,0,.2);
  // Three waiting tapes, and the one that is meant to lie in 202.
  for(let i=0;i<3;i++){s.box(.44+.01*i,.140+i*.027,-.10,.188,.025,.103,spineTone[i],0,.12*i-.1);s.box(.44+.01*i,.140+i*.027,-.047,.13,.016,.002,C.cream,0,.12*i-.1);}
  s.of('rubber');s.tube([[-.56,.03,.10],[-.60,.15,.04],[-.52,.185,.0],[-.44,.15,.04],[-.46,.03,.10]],.010,0x1b201e,14);for(const x of [-.555,-.455])s.cylinder(x,.045,.10,.036,.036,.028,0x23282a,0,H,14);s.of();
};
/** Runs a magnet over a tape: afterwards there is nothing on it. */
const eraser=s=>{
  K.steelTable(s,1.2,.62,.80);s.of('paint');s.rounded(-.10,.905,0,.58,.17,.42,.02,0x59645d);s.of('rubber');s.box(-.10,.994,0,.44,.006,.28,0x15191a);s.of('metal');s.box(-.10,.999,0,.20,.004,.11,C.chrome);
  s.of('paint');s.cylinder(.13,.915,.214,.026,.026,.014,0x8d2f2b,H,0,16);s.cylinder(-.30,.915,.214,.018,.018,.012,0x4c6b45,H,0,14);s.of('plain');s.box(-.09,.93,.2125,.20,.05,.003,0xc9b04a);for(let i=0;i<4;i++)s.box(-.165+i*.05,.93,.2145,.022,.05,.001,0x1b201e,.5);
  for(let i=0;i<5;i++){s.box(.42,.833+i*.026,.02,.188,.024,.103,spineTone[i%4],0,.08*(i%3)-.1);}s.of();
};
const tapeCart=s=>{
  K.trolley(s,0x495f6b);s.of('plain');for(let r=0;r<2;r++)for(let i=0;i<12;i++)if((i*5+r)%7){const x=-.29+i*.050;s.box(x,.34+r*.33,.0,.040,.205,.125,spineTone[i%4],i%5===2?.12:0);s.box(x,.345+r*.33,.064,.027,.150,.001,i%4?0xa9b0a4:0xc8bf9f,i%5===2?.12:0);}s.of();
};
/** Where a box of tapes is looked through before it goes on the racks. */
const sortingTable=s=>{
  K.table(s,1.7,.78,C.oak,.76);s.of('paint');for(const e of [-1,1]){s.box(-.42,.845,e*.17,.62,.17,.012,0x9a7c56);s.box(-.42+e*.305,.845,0,.012,.17,.34,0x9a7c56);}s.box(-.42,.768,0,.60,.012,.33,0x7d6242);
  s.of('plain');for(let i=0;i<11;i++){const x=-.66+i*.047;if(i===7)continue;s.box(x,.876,0,.040,.205,.125,spineTone[i%4],i===6?.14:0);s.box(x,.982,0,.027,.002,.10,i%4?0xb3ac95:C.cream,i===6?.14:0);}
  for(let i=0;i<4;i++)s.box(.24+.012*(i%2),.774+i*.027,.08,.190,.025,.105,spineTone[i],0,.10*i-.2);s.box(.52,.768,-.12,.10,.012,.17,C.blue,0,.3);clipboard(s,.62,.762,.12,-.2);
  s.of('metal');s.cylinder(.05,.790,-.20,.05,.05,.03,0xb09a62,H,0,18);s.of();
};
/** What a round is made with: radios in their charger, torches, a helmet, the clock that is stamped at every post. */
export const roundsTable=s=>{
  K.table(s,1.5,.72,C.walnut,.76);s.of('paint');s.rounded(-.34,.80,-.10,.66,.08,.22,.012,0x39423f);s.of('rubber');for(let i=0;i<4;i++)if(i!==2){const x=-.58+i*.16;s.rounded(x,.90,-.10,.066,.17,.040,.010,0x15191a);s.cylinder(x-.020,1.045,-.10,.006,.008,.13,0x15191a,0,0,8);s.of('plain');s.box(x,.925,-.079,.044,.050,.002,0x59645d);s.box(x+.018,.990,-.079,.010,.006,.003,i?0x6fae7c:0xc26a4a);s.of('rubber');}
  s.of('metal');for(const [x,z,t] of [[.20,.16,.2],[.34,.20,-.3]]){const m=s.mark();s.cylinder(0,.032,0,.022,.022,.20,0x39423f,H,0,14);s.cylinder(0,.032,.125,.034,.024,.06,C.chrome,H,0,16);s.turn(m,x,.76,z,t);}
  s.lathe(.52,.76,-.12,[[0,0],[.150,0],[.158,.02],[.135,.035],[.125,.10],[.08,.15],[0,.165]],C.white,undefined,22);
  s.of('rubber');s.cylinder(-.36,.795,.20,.075,.075,.06,0x2b3230,0,0,22);s.of('plain');s.cylinder(-.36,.827,.20,.062,.062,.003,C.white,0,0,22);s.box(-.36,.8295,.182,.004,.001,.040,0x1b201e);s.box(-.346,.8295,.20,.030,.001,.004,0x1b201e);s.of('rubber');s.tube([[-.29,.80,.24],[-.18,.77,.30],[-.05,.768,.26],[-.12,.768,.16]],.007,0x4a3528,10);
  clipboard(s,-.02,.762,.10,.25);s.of();
};
const plate=(title,sub)=>words(360,200,c=>{c.fillStyle='#1f3f49';c.fillRect(0,0,360,200);c.fillStyle='#ebe4cc';c.font='bold 74px serif';c.textAlign='center';c.fillText(title,180,96);c.font='34px sans-serif';c.fillText(sub,180,158,330);c.textAlign='left';});
/** Behind 202: every camera of both houses, a month to a rack. One place is empty tonight. */
export function tapeStore(zone){
  addWing(zone,{id:'s2_tapes',name:'錄影帶庫',rect:[70.2,-19.4,79.8,-12.2],shared:['west','east','south'],openings:[{axis:'x',at:-12.1,center:76.5,width:1.3,kind:'iron'}],
    sign:{title:'錄影帶庫',width:1.35},dado:0x4d5f66,point:[76.5,1.7,-14.9],tubes:[[73.7,-14.9],[77.6,-15.6,true]],
    lamps:[{x:73.7,z:-16.2,y:2.7,color:0xcfdcd8,power:13,reach:8},{x:77.9,z:-15.8,y:2.6,color:0xd6e0d2,power:12,reach:7.5}],borrow:['s2_lab','s2_lab'],
    furnish(w){
      w.put('tape-wall-1',tapeRack(2.4,false,2,0xa58d6a),70.37,-18.14,H);w.put('tape-wall-2',tapeRack(2.4,false,31,0xa58d6a),70.37,-15.68,H);
      w.put('tape-rack-1',tapeRack(2.7,true,7,0x8fa39c),72.55,-17.98,H);w.put('tape-rack-2',tapeRack(2.7,true,19,0xb3ac95,[4,0,7]),74.85,-17.98,H);
      for(const [x,t,n] of [[72.55,'八月','九月'],[74.85,'九月','十月']])w.paper(plate(t+'・'+n,'兩院區　每日一箱'),.46,.255,x,1.72,-16.585,0,{name:'Wing_RackPlate'});
      w.paper(plate('七月以前','待消磁'),.46,.255,70.24,1.72,-14.22,H,{name:'Wing_RackPlate'});
      // The card that stands where a tape is missing, on the side of the last rack that looks at the desk.
      w.paper(words(260,340,c=>{c.fillStyle='#8a3222';c.fillRect(0,0,260,58);c.fillStyle='#f0e6cc';c.font='bold 34px serif';c.fillText('已借出',74,42);c.fillStyle='#34403b';c.font='28px cursive';['CAM 02','十月十二日','在 202 桌上'].forEach((t,i)=>c.fillText(t,28,120+i*62,210));},'#e6dcb8'),.13,.17,75.125,1.40,-16.97,H,{name:'Wing_TapeCard'});
      w.put('desk-tapes',s=>K.desk(s,1.6),79.38,-16.3,-H);w.put('viewing-set',viewingSet,79.40,-16.35,-H,{y:.775,solid:false});w.put('desk-lamp',K.lampDesk,79.52,-15.62,-H,{y:.775,solid:false});
      w.put('chair-blue',s=>K.chair(s,C.blue),78.62,-16.3,H);
      w.paper(words(520,380,c=>{
        c.fillStyle='#4a2a20';c.font='bold 34px serif';c.fillText('錄影帶借閱簿',22,46);c.fillStyle='#5f5a49';c.font='22px sans-serif';c.fillText('CAM　日期　借閱人　還',22,82);
        for(let i=0;i<8;i++){c.strokeStyle='#b0a27f';c.beginPath();c.moveTo(16,96+i*34);c.lineTo(504,96+i*34);c.stroke();}
        for(let i=0;i<4;i++){c.fillStyle='#39443f';c.font='24px '+['cursive','serif','sans-serif','cursive'][i];c.fillText('02　10/12　值班醫師',26,124+i*34,360);if(i<3)c.fillText('還',430,124+i*34);}
      },'#e2d8ba'),.33,.24,79.22,.783,-16.98,-H,{pitch:-H,roll:.10,name:'Wing_TapeLoans'});
      w.put('card-catalog',K.cardCatalog,74.35,-12.46,P);w.put('eraser',eraser,72.55,-12.54,P);
      w.paper(words(420,200,c=>{c.fillStyle='#7a2f24';c.font='bold 42px serif';c.fillText('消磁機',26,62);c.fillStyle='#3a3a30';c.font='30px sans-serif';c.fillText('消了就沒有了。',26,112);c.fillText('先看清楚日期。',26,156);}),.50,.24,72.55,1.50,-12.215,P);
      w.put('sorting-table',sortingTable,76.75,-16.75);w.put('tape-cart',tapeCart,78.55,-18.98);
    }});
  zone.wings.at(-1).bias=0;
}

// ---- the cold store ------------------------------------------------------------------------------------------
const jar=(s,x,y,z,r,h,tone,cap)=>{s.of('plain');s.cylinder(x,y+h*.42,z,r*.93,r*.93,h*.78,tone,0,0,8);s.cylinder(x,y+h+.012,z,r*1.04,r*1.04,.030,cap,0,0,8);s.plate(x,y+h*.45,z+r*.97,r*1.1,h*.42,C.cream);};
/** Open steel rack: what was sent in stands behind its label. Boxes of blocks, jars, trays of tubes. */
export const specimenRack=(w=3.6,seed=1)=>s=>{
  s.of('metal');const n=Math.round(w/1.2);
  for(let i=0;i<=n;i++)for(const z of [-.21,.21])s.box(-w/2+i*w/n,1.0,z,.030,2.0,.030,C.chrome);
  for(let j=0;j<5;j++){
    const y=.16+j*.43;s.of('metal');s.box(0,y-.012,0,w+.02,.020,.46,C.steel);for(const z of [-.232,.232])s.box(0,y-.016,z,w+.02,.034,.008,C.chrome);if(j===4)continue;
    for(let b=0;b<n*2;b++){
      const x=-w/2+(b+.5)*w/(n*2),q=rnd(seed*5+b*3+j*17),face=b%2?1:-1;
      if(q<.13)continue;
      if(q<.42){ // drawers of paraffin blocks
        s.of('paint');s.rounded(x,y+.105,0,.50,.205,.38,.010,[0x7f8f8c,0x8b978f,0x748683][b%3]);s.of('plain');for(let k=0;k<3;k++)for(const e of [-1,1]){s.plate(x,y+.040+k*.064,e*.1915,.45,.050,0xb9bdb0,0,e>0?0:P);s.plate(x-.12*e,y+.040+k*.064,e*.193,.10,.026,C.cream,0,e>0?0:P);}
      }else if(q<.72){ // jars, clear or the colour of tea
        for(let k=0;k<4;k++)if(rnd(seed+b*7+k+j*5)>.16)jar(s,x-.195+k*.130,y,face*.06,.052,.13+.05*rnd(k+b),[0x9fb3a8,0xa89a6a,0x8fa6a8,0xb3ab8c][(k+b+j)%4],[0x33454d,C.iron,0x7d3b31][(k+j)%3]);
      }else{ // tubes on end in their trays
        for(const e of [-1,1]){s.of('paint');s.box(x,y+.035,e*.10,.46,.055,.14,0x59706a);for(let k=0;k<9;k++){if((k*3+b+j)%8===0)continue;const tx=x-.20+k*.050;s.of('plain');s.cylinder(tx,y+.088,e*.10,.011,.011,.090,k%3?0x6a302a:0xb9b083,0,0,5);s.cylinder(tx,y+.140,e*.10,.013,.013,.020,[0x4b5a7a,0x7d3b31,0x6a5a7d][(k+b)%3],0,0,5);}s.box(x,y+.035,e*.172,.30,.030,.002,C.cream);}
      }
    }
  }
  s.of('plain');for(const e of [-1,1])s.box(-w/2+.20,1.955,e*.236,.30,.11,.006,0x33565f);s.of();
};
/** A cooler with a lit inside and a pane for a door. */
const glassCooler=(seed=1)=>s=>{
  s.of('paint');s.box(0,1.05,-.33,1.08,2.10,.04,0xaab0a8);for(const x of [-.52,.52])s.box(x,1.05,0,.05,2.10,.68,0xb3b8ae);s.box(0,.13,0,1.08,.26,.68,0x59706a);s.rounded(0,1.98,.01,1.10,.26,.70,.015,0xaab0a8);
  s.of('lamp');s.box(0,1.03,-.300,.96,1.52,.004,0x9fbcc0);s.box(0,1.828,.18,.90,.014,.05,0xe4f0ec);
  for(let j=0;j<4;j++){const y=.32+j*.37;s.of('metal');s.box(0,y,-.02,.98,.014,.54,C.chrome);for(let i=0;i<6;i++){const q=rnd(seed*3+i+j*9);if(q<.22)continue;if(q<.6){s.of('paint');s.box(-.40+i*.16,y+.085,.05,.14,.15,.24,[0x7f9a96,0xb3ab8c,0x8b978f][(i+j)%3]);s.of('plain');s.box(-.40+i*.16,y+.095,.172,.09,.05,.003,C.cream);}else jar(s,-.40+i*.16,y+.008,.06,.050,.15,[0x9fb3a8,0xb3ab8c][i%2],0x33454d);}}
  s.of('metal');for(const x of [-.47,.47])s.box(x,1.06,.352,.05,1.60,.022,C.chrome);for(const y of [.27,1.85])s.box(0,y,.352,.99,.05,.022,C.chrome);s.tube([[.40,.95,.365],[.40,.96,.41],[.40,1.30,.41],[.40,1.31,.365]],.012,C.steel,9,.2);
  s.of('plain');s.box(-.30,2.00,.363,.24,.09,.004,0x14231f);for(let i=0;i<3;i++)s.box(-.36+i*.055,2.00,.366,.034,.052,.002,0x8fd0a8);s.of();
};
/** The machine under the ceiling that makes the cold: two fans behind wire, a drip pan, frost on the pipes. */
const coldUnit=s=>{
  s.of('paint');s.rounded(0,2.62,.28,1.70,.46,.42,.02,0xb3b8ae);s.box(0,2.365,.28,1.74,.030,.48,0x8d9a93);
  for(const x of [-.42,.42]){s.of('rubber');s.cylinder(x,2.63,.492,.185,.185,.010,0x15191a,H,0,24);s.of('metal');for(const r of [.08,.14,.19])s.ring(x,2.63,.502,r,.004,C.chrome);for(let i=0;i<4;i++){const a=i*H+.5;s.box(x+.085*Math.cos(a),2.63+.085*Math.sin(a),.497,.15,.060,.004,0x59645d,a);}s.cylinder(x,2.63,.504,.03,.03,.014,C.iron,H,0,14);}
  s.of('metal');s.tube([[.80,2.70,.14],[1.02,2.72,.12],[1.06,2.9,.10],[1.06,3.18,.10]],.022,0xc4cfcf,9);s.tube([[.80,2.60,.16],[1.10,2.60,.14],[1.14,2.9,.12],[1.14,3.18,.12]],.014,0x9c6a45,9);s.tube([[-.78,2.36,.30],[-.84,2.28,.14],[-.84,2.24,.0]],.012,0x8d9a93,8);s.of();
};
/** Where a sample is cut to size and written up: steel with a rim, a board, a rule, a lens on an arm. */
const cuttingDesk=s=>{
  K.steelTable(s,2.1,.72,.88);s.of('metal');for(const e of [-1,1])s.box(0,.905,e*.35,2.1,.040,.012,C.chrome);for(const e of [-1,1])s.box(e*1.045,.905,0,.012,.040,.70,C.chrome);s.box(0,1.18,-.352,2.1,.56,.012,C.steel);
  s.of('plain');s.rounded(-.30,.900,.04,.56,.022,.38,.006,0xc6c4b4);for(let i=0;i<14;i++)s.box(-.55+i*.037,.9125,.215,.002,.001,i%5?.014:.026,0x33403f);s.box(-.30,.9135,-.05,.18,.002,.12,0xb7c4be);
  s.of('metal');for(const [x,z,l,t] of [[.08,-.02,.19,.1],[.12,.03,.16,-.05],[.16,-.04,.21,.02]]){s.box(x,.898,z,.012,.006,l,C.chrome,0,t);s.box(x,.9,z+l*.36,.016,.010,l*.34,C.iron,0,t);}s.rounded(.42,.905,.02,.36,.030,.26,.012,C.steel);s.box(.42,.918,.02,.31,.006,.21,0x59706a);
  s.of('plain');for(let i=0;i<5;i++)jar(s,-.90+i*.105,.892,-.22,.040,.12,[0xa89a6a,0x9fb3a8,0x8fa6a8,0xb3ab8c,0x9fb3a8][i],[0x33454d,0x7d3b31][i%2]);clipboard(s,.82,.892,.06,-.12);
  s.of('metal');s.cylinder(.62,.905,-.26,.05,.06,.03,C.iron,0,0,16);s.tube([[.62,.92,-.26],[.62,1.32,-.24],[.46,1.46,-.10],[.24,1.36,.02],[.16,1.30,.06]],.011,C.brass,18);s.ring(.08,1.275,.10,.075,.010,C.iron,H-.35);s.of('lamp');s.cylinder(.08,1.275,.10,.068,.068,.008,0xcfe3e6,-.35,0,20);
  s.of('metal');s.tube([[-.96,1.02,-.33],[-.96,1.32,-.30],[-.96,1.36,-.16],[-.96,1.30,-.10]],.013,C.chrome,10);s.of();
};
/** The scale stands on a table of its own so that nobody leans on it. Its pointer is a piece of its own. */
const scaleTable=s=>{
  K.steelTable(s,1.5,.70,.80);
  s.of('paint');s.shell(-.28,.815,0,[[-.17,0],[.17,0],[.15,.07],[.06,.12],[.04,.40],[-.06,.40],[-.08,.12],[-.15,.07]],.20,0x59706a);s.cylinder(-.28,1.30,.0,.17,.17,.080,0x59706a,H,0,30);s.of('metal');s.ring(-.28,1.30,.042,.166,.009,C.chrome);s.of('plain');s.cylinder(-.28,1.30,.0415,.158,.158,.004,C.white,H,0,30);
  for(let i=0;i<24;i++){const a=i*Math.PI/12;s.box(-.28+Math.sin(a)*.140,1.30+Math.cos(a)*.140,.0445,.004,i%6?.012:.026,.001,C.iron,-a);}
  s.of('metal');s.cylinder(-.28,1.505,0,.010,.010,.05,C.chrome);s.lathe(-.28,1.525,0,[[0,.004],[.10,.006],[.150,.026],[.156,.040],[.146,.032],[.10,.014],[0,.012]],C.chrome,undefined,28);
  s.of('paint');s.rounded(.36,.87,-.10,.34,.12,.24,.014,0x8f8a78);s.of('plain');s.box(.36,.886,.021,.17,.032,.004,0x14231f);s.box(.36,.95,-.06,.20,.004,.14,C.white,0,.06);papers(s,.38,.816,.20,.15,3);
  s.of('metal');for(let i=0;i<4;i++)s.cylinder(.02+i*.036,.816+.022+i*.004,.23,.014,.014,.044+i*.008,C.brass,0,0,12);s.of();
};
const apronHooks=s=>{s.of('wood');s.box(0,1.72,.014,1.5,.10,.028,C.walnut);for(let i=0;i<4;i++){const x=-.54+i*.36;s.of('metal');s.tube([[x,1.74,.03],[x,1.735,.08],[x,1.775,.095]],.007,C.brass,5);if(i===2)continue;s.of('rubber');s.drape(x,1.70,.075,.30,.72+.04*i,2,.014,[0x3b4a48,0x3b4a48,0,0x51605a][i],1.25);}s.of('cloth');s.drape(.18,1.71,.075,.12,1.26,1,.02,C.white);s.of();};
/** Behind the laboratory. The front half is worked in; behind the glass it is four degrees. */
export function coldStore(zone){
  addWing(zone,{id:'s2_cold',name:'檢體冷藏室',parent:'s2_lab',rect:[80.2,-19.4,92.69,-4.6],shared:['west','south'],openings:[{axis:'x',at:-4.5,center:86.4,width:1.5}],
    sign:{title:'檢體冷藏室',width:1.6},dado:0x55707a,point:[86.4,1.7,-6.2],tubes:[[83.6,-7.4],[89.4,-7.4],[82.9,-13.6],[89.9,-13.6],[86.4,-17.6]],tubeColor:0xdcebee,
    lamps:[{x:86.4,z:-7.3,y:2.7,color:0xd3e6ea,power:18,reach:9.5}],borrow:['bridge_centre'],
    furnish(w){
      const z=-10.4;
      w.wall(84.9,z,87.9,z,{gap:[86.4,1.5],bare:true});w.window(80.2,z,84.9,z,{sill:.92,head:2.35});w.window(87.9,z,92.69,z,{sill:.92,head:2.35});
      // Strips against the warm air, pushed aside by whoever went through with both hands full.
      w.put('cold-strips',s=>{s.of('metal');s.box(0,2.30,.02,1.46,.035,.03,C.steel);s.of('plain');for(const [x,t] of [[-.69,.02],[-.62,-.05],[-.56,.06],[.70,-.03],[.64,.05]])s.box(x,1.20,.02+.02*t,.066,2.16,.006,0xa9bcbb,0,t*4);s.of();},86.4,z,0,loose);
      w.paper(words(560,170,c=>{c.fillStyle='#1d4a58';c.fillRect(0,0,560,170);c.fillStyle='#e9efe6';c.font='bold 64px serif';c.fillText('4℃',30,88);c.font='bold 40px serif';c.fillText('隨手把簾子拉上',170,78,360);c.font='28px sans-serif';c.fillText('拿出來的，寫名字、寫時間。',170,128,360);}),.92,.28,86.4,2.72,z+.095,0);
      // The front: cut, weigh, write up.
      w.put('cutting-desk',cuttingDesk,92.28,-7.9,-H);w.put('stool',K.stool,91.45,-7.9,0);nightWindow(w,1.75,.62,92.665,-7.9,-H,24,false,2.02);
      w.put('sink-unit',s=>K.sinkUnit(s),92.40,-5.75,-H);w.put('scale-table',scaleTable,83.4,-7.6);
      w.put('desk',s=>K.desk(s),80.62,-8.9,H);w.put('desk-set',K.deskSet,80.62,-9.03,H,{y:.775,solid:false});w.put('desk-lamp',K.lampDesk,80.42,-8.32,H,{y:.775,solid:false});w.put('chair-blue',s=>K.chair(s,C.blue),81.36,-8.9,-H);
      w.put('card-catalog',K.cardCatalog,83.6,-4.90,P);w.put('apron-hooks',apronHooks,88.35,-4.64,P,loose);w.put('crates',K.crateStack,90.35,-4.92,P);
      w.put('bin',K.binSmall,91.75,-6.6);
      // Behind the glass, away from the light.
      [-12.55,-14.75,-16.95].forEach((at,i)=>{w.put('specimen-rack-'+i%2,specimenRack(3.6,3+i%2*4),82.14,at);w.put('specimen-rack-'+(i+1)%2,specimenRack(3.6,3+(i+1)%2*4),90.77,at);});
      for(const [i,x] of [85.28,86.40,87.52].entries())w.put('glass-cooler-'+i,glassCooler(4+i*5),x,-19.03);
      w.put('cold-unit',coldUnit,80.24,-13.65,H,{solid:false});w.put('cold-unit',coldUnit,92.67,-15.85,-H,{solid:false});
      w.put('trolley',K.trolley,86.35,-14.6,.16);
      w.put('floor-drain',s=>{s.of('metal');s.cylinder(0,.004,0,.14,.14,.008,C.steel,0,0,22);for(let i=0;i<5;i++)s.box(-.08+i*.04,.0085,0,.012,.002,.20,0x15191a);s.of();},86.4,-11.7,0,loose);
      w.paper(words(520,390,c=>{
        c.fillStyle='#7a2f24';c.fillRect(0,0,520,64);c.fillStyle='#efe6cb';c.font='bold 36px serif';c.fillText('退件架',24,45);c.fillStyle='#3a3a30';c.font='26px sans-serif';c.fillText('缺姓名、床號、時間的放這裡。',24,106,470);c.fillText('當班沒有人來補，就處理掉。',24,144,470);
        c.strokeStyle='#8d8468';for(let i=0;i<4;i++){c.beginPath();c.moveTo(20,170+i*50);c.lineTo(500,170+i*50);c.stroke();}c.fillStyle='#28536a';c.fillStyle='#1d3f56';c.font='bold 34px serif';c.fillText('0217　缺姓名　04:09',28,208,465);c.fillText('申請　值班醫師',28,258,460);
      }),.52,.39,87.52,1.30,-18.655,0,{name:'Wing_ReturnList'});
    }});
  // Two lamps of the bridge hall come over while somebody is on this side of the laboratory wall.
  const cold=(x,z,power)=>({position:new THREE.Vector3(x,2.65,z),color:new THREE.Color(0xbfdbe6),power,reach:8.5});
  (zone.loans??=[]).push({rect:[80.22,-19.4,92.69,-10.4],bias:0,borrowed:[{from:'bridge_smoking',nth:0,home:null,here:cold(83.6,-14.2,14)},{from:'bridge_bay',nth:0,home:null,here:cold(89.4,-15.6,14)}]});
}

/** The four rooms of the guards lie round one corner: 201 and 202, the bunks and the tapes. Through the wall that parts
    them goes a door on either side of that corner. */
export function guardDoors(zone){
  openPassage(zone,{id:'s2_between',axis:'z',at:70,center:-6.45,width:1.3,into:1,kind:'iron',title:'201 與 202 之間'});
  openPassage(zone,{id:'s2_behind',axis:'z',at:70,center:-13.18,width:1.2,into:1,kind:'iron',title:'寢室與錄影帶庫之間'});
}
/** What the lamps of the hall are called when they are lent. Call before the rooms that borrow them. */
export function lendHallLamps(zone){
  const hall=[60,-4.4,80,4.4];
  for(const [id,name] of [['bridge_counter','BridgeHall_CounterLamp'],['bridge_smoking','BridgeHall_SmokingLamp'],['bridge_bay','BridgeHall_BayLamp'],['bridge_centre','BridgeHall_CentreLamp']]){
    const lamp=zone.zoneGroup.getObjectByName(name);if(lamp)(zone.lenders??=[]).push({id,rect:hall,lights:[lamp]});
  }
}

// ---- what answers ---------------------------------------------------------------------------------------------
export const northMoments=({piece,glow,lit,ramp,swell},S)=>({
  's2_dorm'(w,m){
    // The door of the stove: on the side of the two chairs.
    const x=66.755,z=-15.55,door=piece(w.group,'stove-door',s=>{s.of('metal');s.rounded(-.12,0,.006,.24,.20,.018,.006,0x434a47);s.rounded(-.12,0,.016,.17,.13,.006,.002,0x39403d);for(const y of [-.03,0,.03])s.box(-.12,y,.020,.12,.010,.003,0x1b201e);s.cylinder(-.215,0,.030,.012,.012,.034,0x9c8450,H,0,12);s.of();},x-.012,.46,z+.12,-H),
      ember=glow(w.group,'stove-ember',96,80,c=>{const g=c.createRadialGradient(48,50,4,48,46,46);g?.addColorStop?.(0,'#ffe0a0');g?.addColorStop?.(.4,'#ff8a34');g?.addColorStop?.(1,'#3a0f06');c.fillStyle=g||'#ff8a34';c.fillRect(0,0,96,80);c.fillStyle='#1b0d08';c.fillRect(22,54,40,8);c.fillStyle='#e8d8b0';c.fillRect(34,44,26,12);},.20,.16,x-.006,.46,z,-H);
    m.add(door,{id:'GUARD_STOVE',label:'打開爐門看看',long:6.4,hold:3,when:1.4,say:['炭還紅著。裡面燒剩半張單子，看得到「姓名」兩個字，後面是黑的。','剩下那一角也燒掉了。水壺動了一下，沒有開。'],
      sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,.7);},play:t=>{const k=swell(t,.1,.9,5.2,6.2);door.rotation.y=-H-1.9*k;lit(ember,Math.min(1,k*1.4)*(.86+.14*Math.sin(t*11)));}});
  },
  's2_tapes'(w,m){
    const x=79.262,y=1.16,z=-16.485,screen=piece(w.group,'tape-bezel',s=>{s.of('paint');for(const e of [-1,1]){s.rounded(0,e*.158,0,.40,.026,.018,.006,0x59574a);s.rounded(e*.190,0,0,.026,.30,.018,.006,0x59574a);}s.of('metal');s.box(.0,-.158,.011,.10,.012,.003,0xa9b1ab);s.of();},x-.002,y,z,-H),key=piece(w.group,'tape-key',s=>{s.of('paint');s.rounded(0,0,0,.060,.030,.022,.006,0x7d3b31);s.of();},79.27,.833,-16.62,-H);
    const picture=(chair,time)=>c=>{
      c.fillStyle='#22302e';c.fillRect(0,0,320,240);c.fillStyle='#38504a';c.beginPath();c.moveTo(0,240);c.lineTo(110,96);c.lineTo(214,96);c.lineTo(320,240);c.fill();c.fillStyle='#5b736a';c.fillRect(110,40,104,58);c.fillStyle='#101918';c.fillRect(134,52,56,46);
      if(chair){c.strokeStyle='#c4d2c4';c.lineWidth=5;c.beginPath();c.arc(74,176,24,0,7);c.stroke();c.beginPath();c.moveTo(58,104);c.lineTo(62,146);c.lineTo(100,146);c.lineTo(104,186);c.stroke();}
      c.fillStyle='#d6e2d2';c.font='18px monospace';c.fillText('CAM 04　二樓連通口',10,24);c.font='bold 26px monospace';c.fillText(time,206,228);for(let i=0;i<240;i+=4){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,i,320,1.6);}
    };
    const before=glow(w.group,'tape-before',320,240,picture(true,'01:14'),.345,.272,x-.006,y,z,-H),after=glow(w.group,'tape-after',320,240,picture(false,'01:16'),.345,.272,x-.006,y,z,-H);
    m.add(screen,{id:'TAPE_PLAY',label:'按下放影機',long:8.4,hold:3,when:4.6,say:['連通口的鏡頭。01:14，輪椅在架子邊。01:16，沒有了。中間那一格沒有錄到。','再放一次，還是跳過去。有人把輪椅推走，只有時間記得。'],
      sound:(s,p)=>{S.clickSound(s,p);S.staticSound(s,p,7);},play:t=>{key.position.x=79.27+.008*swell(t,.02,.1,.3,.5);lit(before,swell(t,.5,.8,3.9,4.0));lit(after,swell(t,4.3,4.5,7.6,8.2));}});
  },
  's2_cold'(w,m){
    const x=83.12,y=1.30,z=-7.6,pointer=piece(w.group,'scale-pointer',s=>{s.of('plain');s.box(0,.050,0,.007,.125,.003,0x8d2f2b);s.of('metal');s.cylinder(0,0,.002,.014,.014,.008,0x2b3230,H,0,14);s.of();},x,y,z+.050),
      body=piece(w.group,'scale-rim',s=>{s.of('metal');s.ring(0,0,0,.172,.010,0xa9b1ab);s.cylinder(0,-.172,.012,.030,.030,.022,0x59645d,H,0,16);s.of();},x,y,z+.046),
      knob=piece(w.group,'scale-knob',s=>{s.of('metal');s.cylinder(0,0,0,.022,.022,.034,0x9c8450,0,H,14);s.box(.022,0,0,.006,.012,.040,0x2b3230);s.of();},x+.185,y-.02,z);
    m.add(body,{id:'COLD_SCALE',label:'把磅秤歸零',long:6.6,hold:2.4,when:2.6,say:['盤子是空的，指針還停在上一個人量的地方。轉了旋鈕，才慢慢走回零。','歸零了。我的手一離開，指針又偏了一點點。'],
      sound:(s,p)=>{S.clickSound(s,p);S.clickSound(s,p);},play:(t,n)=>{const rest=-1.15;pointer.rotation.z=n%2?rest*(1-ramp(t,.3,3.4)+ramp(t,5.6,6.6)):rest*(1-ramp(t,.2,1.0)+.22*swell(t,2.2,2.9,4.2,5.2)+ramp(t,5.6,6.6));knob.rotation.x=1.6*swell(t,.05,.5,5.6,6.4);}});
  }
});
