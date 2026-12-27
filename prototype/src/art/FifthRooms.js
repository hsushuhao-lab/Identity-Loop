// FifthRooms.js - the rooms of the fifth floor that the other floors have a counterpart for, and what lies between
// the departments. West of the lifts, where the ward has its duty room, one changes before the theatres. East of
// them, over the ward's pantry, one is received for dialysis. Between dialysis and intensive care runs the inner
// way, with a room to talk in, the machines and the linen beside it; past the hall, out in the open on the roof of
// the floor below, stands what keeps the air cold.
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {basin,bins} from './ClinicKit.js';
import {coatHung,linens,mug,papers} from './FinishPieces.js';
import {sky} from './ActivityRooms.js';
import {ALL,board,loose,plate,seat} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,brass,rubber}=K.C;
const GREEN=0x4d6a5a,OCHRE=0x7a6238;
/** Where the inner way runs, and the hall of the dialysis unit it leads to. */
export const INNER=[7.11,-2.3,12.09,-.11],HALL_SHIFT=[5.2,0];

// ---- things nobody else has ---------------------------------------------------------------------------------
/** Steel lockers for people, n doors; `ajar`: that one is drawn without its door, which hangs beside it as a piece of its own. */
export const tallLockers=(n=4,ajar=-1)=>s=>{
  const w=.41,W=n*w;s.of('metal');s.box(0,.05,0,W,.10,.46,iron);s.of('paint');s.box(0,1.0,-.228,W,1.80,.014,0x4f6a60);s.box(0,1.895,0,W,.014,.47,0x4f6a60);s.box(0,.105,0,W,.012,.47,0x4f6a60);
  for(let i=0;i<=n;i++)s.box(-W/2+i*w,1.0,0,.014,1.80,.46,0x4f6a60);
  for(let i=0;i<n;i++){
    const x=-W/2+(i+.5)*w;
    if(i===ajar){s.of('plain');s.box(x,1.0,-.215,w-.02,1.76,.004,0x121a18);s.of('metal');s.cylinder(x,1.74,0,.010,.010,w-.03,chrome,0,H);s.of('cloth');s.drape(x,1.70,-.02,.26,.62,2.6,.05,0xc9c8bb,1.25);s.of('plain');s.box(x+.07,1.44,.050,.075,.034,.003,white);s.of('metal');s.box(x,1.755,-.02,.20,.010,.012,steel);s.of('rubber');for(const e of [-.055,.055])s.rounded(x+e,.145,.04,.085,.06,.24,.02,0x2b2622);continue;}
    s.of('paint');s.rounded(x,1.0,.228,w-.018,1.76,.016,.005,i%2?0x64837a:0x5b7a70);for(let k=0;k<4;k++)for(const y of [1.70,.34])s.box(x,y-k*.026,.2365,.17,.008,.002,0x24312d);
    s.of('metal');s.box(x+.14,1.06,.242,.022,.09,.018,chrome);s.of('plain');s.box(x-.02,1.50,.2368,.15,.045,.002,(i*5+n)%4?white:0x55685f);
  }
  s.of('cloth');s.rounded(-W/2+.34,1.97,.0,.46,.14,.30,.05,0x57382a);s.of('plain');s.box(W/2-.32,1.945,.02,.34,.09,.26,0x8a7450);s.of();
};
export const lockerDoor=s=>{s.of('paint');s.rounded(-.196,0,0,.392,1.76,.016,.005,0x64837a);s.of('plain');for(let k=0;k<4;k++)for(const y of [.70,-.66])s.box(-.196,y-k*.026,.0085,.17,.008,.002,0x24312d);s.box(-.20,.50,.0088,.15,.045,.002,white);s.of('metal');s.box(-.34,.06,.014,.022,.09,.018,chrome);for(const y of [-.7,0,.7])s.cylinder(0,y,-.006,.007,.007,.09,steel);s.of('cloth');s.box(-.20,.10,-.016,.16,.30,.004,0x8f9c98);s.of();};
/** A frame on castors with a sack in it: what has been worn. */
export const hamper=(tone=GREEN)=>s=>{for(const x of [-.20,.20])for(const z of [-.20,.20]){s.of('metal');s.cylinder(x,.48,z,.011,.011,.84,chrome);s.of('rubber');s.cylinder(x,.035,z,.035,.035,.03,rubber,0,H,12);}s.of('metal');for(const z of [-.20,.20])s.box(0,.90,z,.42,.018,.018,chrome);for(const x of [-.20,.20])s.box(x,.90,0,.018,.018,.42,chrome);s.of('cloth');s.lathe(0,.12,0,[[.03,0],[.19,.03],[.205,.40],[.20,.76],[.215,.79],[.18,.78],[.15,.62]],tone,(x,y,z)=>.84+.16*sin(y*17+x*13+z*9),18);s.rounded(.02,.78,.0,.28,.14,.26,.06,0x7f9a88);s.of();};
/** Where one says who one is: slatted front, a top to lean on, a desk behind it with the book, the bell and the telephone. */
export const reception=(w=3)=>s=>{
  s.of('wood');s.box(0,.52,.24,w,1.04,.06,walnut);const n=Math.round(w/.115);for(let i=0;i<n;i++)s.box(-w/2+(i+.5)*w/n,.55,.278,.070,.88,.018,i%2?0x7d5b40:oak);s.rounded(0,1.065,.17,w+.06,.045,.40,.014,0x8a6d4b);
  s.of('metal');s.box(0,.06,.285,w,.12,.012,steel);s.of('wood');s.rounded(0,.75,-.20,w-.04,.035,.62,.010,oak);for(const x of [-w/2+.02,w/2-.02])s.box(x,.52,-.10,.04,1.04,.74,walnut);
  for(const x of [-w/2+.32,w/2-.32]){s.box(x,.42,-.20,.48,.60,.52,walnut);for(let i=0;i<3;i++){s.box(x,.22+i*.20,-.466,.44,.18,.012,0x7d5b40);s.of('metal');s.box(x,.24+i*.20,-.478,.13,.012,.014,brass);s.of('wood');}}
  // On the top: a bell, a box of masks, the sheet to write one's name on. On the desk: the telephone and the cards.
  s.of('metal');s.lathe(-w*.30,1.088,.18,[[.055,0],[.055,.006],[.048,.012],[.040,.034],[.012,.052],[.010,.060]],brass,undefined,18);s.of('plain');s.box(w*.34,1.13,.14,.24,.085,.13,0x9fb6ab);s.box(w*.34,1.176,.14,.12,.004,.04,white);
  papers(s,w*.04,1.088,.17,.04,3);s.of('paint');s.cylinder(w*.04+.14,1.094,.20,.0055,.0055,.15,0x2d3b45,H,.3);
  s.of('rubber');s.rounded(-.32,.805,-.20,.21,.07,.22,.02,0x23292a);s.rounded(-.32,.865,-.20,.22,.04,.055,.018,0x1b201e);mug(s,.10,.768,-.30,0x7a4d3f);
  s.of('wood');s.box(.52,.83,-.24,.36,.12,.24,0x7d5b40);s.of('plain');for(let i=0;i<16;i++)s.box(.36+i*.021,.90,-.24+(i%3)*.004,.0035,.10,.20,i===9?0x8d3b30:cream);s.of();
};
/** A platform to roll a wheelchair on to, a ramp on two sides, the dial on a post. */
export const rampScale=s=>{
  s.of('metal');s.rounded(0,.032,0,.96,.055,.92,.012,0x59645d);s.of('rubber');for(let i=0;i<9;i++)s.box(-.40+i*.10,.061,0,.055,.004,.84,0x23292a);
  s.of('metal');for(const e of [-1,1])s.shell(e*.60,0,0,[[.45,0],[.45,.012],[-.45,.012],[-.45,0]],.20,0x6d7871);for(const e of [-1,1]){s.box(e*.60,.030,0,.24,.010,.90,0x6d7871,-e*.20);}
  s.cylinder(-.40,.60,-.42,.020,.020,1.10,chrome);s.tube([[-.40,.92,-.42],[.40,.92,-.42],[.40,.06,-.42]],.017,chrome,10,.15);s.rounded(-.40,1.24,-.40,.34,.26,.09,.03,0x3b4744);
  s.of('lamp');s.box(-.40,1.265,-.352,.24,.10,.004,0x2b4a3c);s.of('plain');for(let i=0;i<4;i++)s.box(-.49+i*.06,1.265,-.349,.034,.062,.002,i===3?0x9fd8b0:0x7fb795);s.box(-.40,1.165,-.353,.20,.03,.002,cream);s.of();
};
export const magazines=s=>{s.of('metal');for(const x of [-.36,.36])s.box(x,.62,0,.03,1.24,.30,iron);for(let i=0;i<4;i++){const y=.24+i*.29;s.box(0,y,.02,.72,.020,.24,steel,0,0,.5);s.box(0,y+.03,.13,.72,.045,.012,steel);s.of('plain');for(let k=0;k<3;k++)if((i*3+k)%5!==2)s.box(-.23+k*.23,y+.125,.055-.02*(k%2),.185,.25,.010,[0x8a4e42,0x49687a,0xb8a468,0x5e7360,0xbdb9a6][(i*2+k)%5],0,0,-.36);s.of('metal');}s.of();};
/** For talking: a low round table, tissues, two cups, somebody's glasses. */
export const talkTable=s=>{
  s.of('wood');s.cylinder(0,.58,0,.52,.52,.04,0x8a6d4b,0,0,36);s.cylinder(0,.31,0,.055,.07,.52,walnut,0,0,16);for(let i=0;i<3;i++){const a=i*2.094+.5;s.box(cos(a)*.19,.035,sin(a)*.19,.38,.05,.06,walnut,0,-a);}
  mug(s,-.26,.602,.18,0x9a9a88);mug(s,.30,.602,-.14,0x7a4d3f);s.of('metal');for(const e of [-1,1])s.ring(.10+e*.035,.612,.27,.024,.0022,0x2b2622,H);s.box(.10,.612,.27,.020,.003,.003,0x2b2622);s.of('plain');s.box(-.06,.604,-.27,.21,.002,.297,white,0,.25);s.box(-.06,.606,-.33,.15,.0012,.012,0x59503f,0,.25);s.box(-.05,.606,-.20,.11,.0012,.004,0x8d3b30,0,.25);s.of();
};
export const tissueBox=s=>{s.of('plain');s.rounded(0,.045,0,.235,.09,.125,.008,0x8fa6a0);s.box(0,.0905,0,.13,.002,.045,0x4c5c56);s.of();};
export const tissue=s=>{s.of('cloth');s.sheet(0,.0,0,.12,.10,0xe2e0d4,.2,(u,v)=>.075-1.1*Math.abs(u)+.010*sin(v*60+u*40));s.of();};
/** A machine nobody uses, under a dust sheet of clear plastic; the hose sticks out. */
export const shrouded=s=>{
  for(const x of [-.22,.22])for(const z of [-.24,.24]){s.of('rubber');s.cylinder(x,.045,z,.045,.045,.03,rubber,0,H,12);}s.of('metal');s.box(0,.11,0,.54,.05,.58,iron);s.of('paint');s.rounded(0,.60,0,.46,.92,.48,.03,0x8c9c94);s.rounded(0,1.18,.02,.40,.24,.34,.03,0x3b4744);s.of('plain');s.box(0,1.19,.194,.28,.15,.004,0x16211e);for(let i=0;i<4;i++)s.cylinder(-.13+i*.087,.96,.244,.018,.018,.016,i%2?0x9a8b4b:cream,H,0,12);
  s.of('rubber');s.tube([[.22,.90,.10],[.42,.98,.22],[.46,.70,.34],[.40,.36,.30]],.018,0x2b3a38,16);s.of('plain');s.box(-.10,.74,.2425,.17,.12,.002,0xc9b98a,.04);s.box(-.10,.76,.2438,.11,.010,.001,0x8d3b30,.04);s.of();
};
/** A steel flap in the wall and the frame round it: down there everything arrives sooner or later. */
export const chuteFrame=s=>{s.of('metal');for(const e of [-1,1]){s.box(e*.36,0,.02,.08,.88,.07,0x8d968d);s.box(0,e*.42,.02,.80,.08,.07,0x8d968d);}s.of('plain');s.box(0,0,-.004,.66,.78,.010,0x0b0f0e);s.box(0,.545,.012,.46,.12,.006,0x2f5c54);s.box(0,.545,.0165,.34,.030,.001,cream);s.of();};
export const chuteFlap=s=>{s.of('metal');s.rounded(0,.36,0,.62,.72,.024,.006,0xa3aca5);for(let i=0;i<3;i++)s.box(0,.20+i*.17,.0135,.50,.010,.004,0x7f8a85);s.tube([[-.16,.60,.012],[-.16,.60,.055],[.16,.60,.055],[.16,.60,.012]],.011,chrome,8,.2);for(const e of [-.22,.22])s.cylinder(e,.0,.004,.012,.012,.10,steel,0,H);s.of();};
/** Cooling towers: a drum with louvres, on legs, open at the top where the fan turns. */
export const coolingTower=s=>{
  s.of('metal');for(let i=0;i<4;i++){const a=i*H+.785;s.box(cos(a)*.78,.26,sin(a)*.78,.10,.52,.10,0x59645d);}s.cylinder(0,.56,0,1.06,1.0,.10,0x59645d,0,0,32);
  s.of('paint');s.lathe(0,.60,0,[[1.02,0],[1.04,.10],[.98,.90],[.82,1.30],[.80,1.46],[.84,1.50],[.78,1.50],[.76,1.30],[.70,1.20]],0x6f8a86,(x,y,z)=>.80+.14*sin(Math.atan2(z,x)*13)*cos(y*5)+.06*sin(y*31),36);
  s.of('metal');for(let k=0;k<5;k++)s.ring(0,.72+k*.13,0,1.035-.012*k,.010,0x4c5c58,H);s.cylinder(0,1.93,0,.05,.05,.10,iron);for(let i=0;i<3;i++)s.box(0,1.90,0,1.56,.030,.030,iron,0,i*1.047);
  s.tube([[1.0,.70,.2],[1.32,.70,.2],[1.40,.50,.2],[1.40,.10,.2]],.060,0x74452f,12,.3);s.tube([[1.0,.92,-.2],[1.42,.92,-.2],[1.50,.70,-.2],[1.50,.10,-.2]],.050,0x495f6b,12,.3);
  for(let i=0;i<9;i++)s.box(-1.03,.35+i*.21,.0,.012,.018,.32,chrome);for(const e of [-.16,.16])s.box(-1.05,1.15,e,.02,1.9,.02,chrome);s.of();
};
export const fanBlades=s=>{s.of('paint');for(let i=0;i<4;i++)s.box(cos(i*H)*.36,0,sin(i*H)*.36,.56,.014,.17,0x8c9c94,0,-i*H,.42);s.of('metal');s.cylinder(0,.02,0,.10,.10,.09,iron,0,0,18);s.of();};
/** Outside units on their rail, three in a row, the cages dented. */
export const condensers=s=>{for(let i=0;i<3;i++){const x=-1.05+i*1.05;s.of('metal');for(const e of [-.36,.36])s.box(x+e,.08,0,.06,.16,.50,iron);s.of('paint');s.rounded(x,.60,0,.92,.88,.40,.02,i===1?0xa39e88:0xaaa892);s.of('plain');s.cylinder(x-.12,.60,.202,.31,.31,.006,0x1b2422,H,0,28);s.of('metal');for(let r=1;r<5;r++)s.ring(x-.12,.60,.210,.07*r,.004,0x6d7871);for(let k=0;k<4;k++)s.box(x-.12,.60,.212,.62,.006,.006,0x6d7871,k*.785);s.of('plain');s.box(x+.33,.72,.2015,.16,.10,.002,cream);s.of('paint');for(let k=0;k<5;k++)s.box(x+.33,.42+k*.03,.2015,.16,.010,.002,0x7f7c6a);}s.of('metal');s.tube([[-1.5,.18,-.26],[1.5,.18,-.26]],.026,0x9c5a30,2);s.tube([[1.45,.18,-.26],[1.62,.30,-.26],[1.62,1.4,-.26]],.026,0x9c5a30,8,.3);s.of();};
/** What two people made of it who are not supposed to be out here. */
export const breakCorner=s=>{s.of('wood');s.rounded(-.10,.43,0,1.5,.05,.38,.012,0x6b5238);for(const x of [-.70,.50]){s.of('plain');s.box(x,.20,0,.36,.40,.18,0x8b8f86);}s.of('metal');s.lathe(.86,0,.10,[[.14,0],[.145,.30],[.15,.31],[.13,.30]],0x74452f,undefined,16);s.of('plain');s.cylinder(.86,.27,.10,.125,.125,.01,0x4a4336);for(let i=0;i<7;i++)s.cylinder(.80+.03*(i%4),.285,.06+.025*(i%3),.004,.004,.045,i%2?0xc9a26a:white,.5*sin(i),.4*cos(i));mug(s,-.30,.456,.06,0x7a4d3f);s.of('cloth');s.rounded(.24,.475,-.02,.34,.05,.26,.02,0x4d6a5a);s.of();};

// ---- the rooms ----------------------------------------------------------------------------------------------
/** Stands before the room behind it is cut into its wall. */
export function changingRoom(zone){
  addWing(zone,{id:'5f_change',name:'更衣間',rect:[-13.89,2.11,-8.11,9.89],shared:['north','east'],through:[[-8.2,-.2,8.2,10],[-14.7,-3.1,-7,2.1]],dado:GREEN,casing:0x3f5248,parent:'5f_prep',
    openings:[{axis:'z',at:-8,center:6,width:1.4}],sign:{title:'手術室　更衣間',width:1.9},point:[-9.2,1.7,6],
    lamps:[{x:-11.2,z:6.0,color:0xe2ead8,power:13,reach:8}],borrow:['5f_dialysis'],tubes:[[-11.2,7.9],[-11.2,4.2]],
    furnish(w){
      w.put('lockers-4',tallLockers(4),-13.64,8.35,H);w.put('lockers-4-ajar',tallLockers(4,2),-13.64,6.55,H,{name:'Fifth_Lockers'});w.put('lockers-3',tallLockers(3),-13.64,4.95,H);
      w.put('change-bench',s=>{s.of('wood');s.rounded(0,.43,0,1.7,.05,.36,.012,0x76543b);for(const x of [-.7,.7])s.box(x,.21,0,.06,.42,.30,walnut);s.of('cloth');s.rounded(-.46,.50,.02,.40,.10,.28,.04,0x7f9a88);s.of('plain');s.box(.40,.475,.0,.22,.03,.15,0x49687a);s.of();},-11.35,6.75,H);
      // Whoever goes on steps over: street shoes stay on this side of the bench.
      w.put('shoe-bench-20',s=>I.shoeBench(s,2.0),-9.42,3.62,0);w.put('line-red-w',s=>{s.of('paint');s.box(0,.003,0,5.6,.004,.09,0x8d3b30);s.of();},-11.0,3.05,0,{solid:false,name:'Upper_RedLine_floor'});
      w.put('screen-gown',s=>K.gownRack(s),-9.2,2.24,0,loose);w.put('hamper',hamper(),-8.52,4.55);w.put('hamper-2',hamper(0x5a6b74),-8.52,7.45);
      w.put('basin',basin,-9.4,9.62,P);w.put('mirror-basin',s=>{s.of('metal');s.box(0,0,0,.62,.80,.02,chrome);s.of('lamp');s.box(0,0,.012,.56,.74,.004,0x6f8783);s.of();},-9.4,9.86,P,{y:1.60,solid:false});
      w.put('curtain-cubicle',s=>K.curtain(s,1.1,1.75,0x8fa79b),-12.35,8.62,0,loose);w.put('stool',K.stool,-12.75,9.35,0,loose);w.put('bins',bins,-10.75,9.62,P);
      w.paper(board('紅線以內','換鞋，戴帽，說出名字。','#6b332b'),.74,.35,-13.0,1.72,2.125,0);
      w.paper(written(420,560,(c,W,Y)=>{aged(c,W,Y,'#d8cda8');pen(c,'更衣櫃　十月',W/2,52,34,'#3a2f22',{align:'center'});['一　林','二　麻醉科','三　流動','四　刷手'].forEach((t,i)=>pen(c,t,44,116+i*56,28,'#26332d'));for(let i=4;i<7;i++){c.fillStyle='rgba(70,60,44,.35)';c.fillRect(96,104+i*56,210,3);pen(c,['五','六','七'][i-4],44,116+i*56,28,'#26332d');}pen(c,'七號：誰的？',W-40,Y-40,28,'#8d3b30',{align:'right'});}),.40,.53,-8.125,1.55,8.55,-H);
    }});
}
export function fifthRooms(zone){
  addWing(zone,{id:'5f_reception',name:'洗腎報到處',rect:[8.41,.11,16.19,10.69],shared:['north'],through:[[4.5,.2,8.3,10],[11.9,-6,20.2,.2]],dado:0x6f6244,casing:0x55483a,
    openings:[{axis:'z',at:8.1,center:5.25,width:1.3},{axis:'x',at:0,center:14.2,width:1.7,sign:{title:'洗腎室',width:1.6}}],sign:{title:'洗腎室　報到',width:1.5},point:[9.6,1.7,4.6],
    lamps:[{x:11.4,z:5.6,color:0xe9e2c8,power:15,reach:9.5}],borrow:['5f_or2'],tubes:[[10.6,3.0,true],[10.6,7.8,true],[14.6,5.3,true]],
    furnish(w){
      w.put('reception-30',reception(3.0),12.9,5.35,-H);w.put('chair',K.chair,13.75,5.0,-H,loose);w.put('file-shelf',s=>K.bookcase(s,2.4,false,23),15.96,5.3,-H);
      w.put('reception-sign',s=>{s.of('metal');for(const x of [-.55,.55])s.box(x,.42,0,.02,.72,.02,steel);s.of('wood');s.rounded(0,.0,0,1.5,.34,.06,.012,walnut);s.of();},12.6,5.35,-H,{y:2.42,solid:false});
      w.paper(words(640,130,c=>{c.fillStyle='#6a552c';c.fillRect(0,0,640,130);c.fillStyle='#f0e6c6';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('報　到',320,68);c.textAlign='left';}),1.42,.28,12.565,2.42,5.35,-H);
      w.paper(words(640,130,c=>{c.fillStyle='#6a552c';c.fillRect(0,0,640,130);c.fillStyle='#f0e6c6';c.font='bold 60px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('電梯廳　→',320,68);c.textAlign='left';}),1.42,.28,12.635,2.42,5.35,H);
      // First the scale, chair and all; then the locker; then through.
      w.put('ramp-scale',rampScale,9.55,1.02);w.put('small-lockers',I.smallLockers,11.35,.36);w.put('low-seat-r',s=>{s.of('wood');s.rounded(0,.42,0,1.4,.05,.36,.012,0x76543b);for(const x of [-.55,.55])s.box(x,.20,0,.06,.40,.30,walnut);s.of();},11.35,1.45,0);
      for(const [x,z,yaw] of [[10.45,7.55,P],[10.45,8.35,0]])w.put('row-family-4',seat(4,0x6f6244),x,z,yaw);w.put('row-family-4',seat(4,0x6f6244),10.45,10.35,P);
      w.put('wheelchairs-r',s=>K.wheelchairBay(s,1,3),14.7,10.12,P);w.put('magazines',magazines,12.75,10.45,P);w.put('plant-tall-r1',K.plantTall('money',7),8.86,2.75);w.put('plant-tall-r2',K.plantTall('dracaena',8),15.75,8.1);w.put('ceiling-tv',I.ceilingTv,10.45,5.75,P,loose);w.put('bin',K.binSmall,12.75,3.35);w.put('coat-stand',K.coatStand,15.75,.62);
      w.paper(board('上機以前','量體重，連輪椅一起量。\n再說一次自己的名字。','#6a552c'),.92,.44,9.55,1.86,.125,0);
      w.paper(words(520,700,c=>{aged(c,520,700,'#dcd5bb');c.fillStyle='#6a552c';c.fillRect(0,0,520,92);c.fillStyle='#efe6cb';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('洗腎時段',260,62);c.textAlign='left';[['一、三、五','早　午　夜'],['二、四、六','早　午'],['夜班','17:00 – 21:00']].forEach(([a,b],i)=>{const y=126+i*112;c.fillStyle=i%2?'#cfc7aa':'#e3dcc4';c.fillRect(28,y,464,96);c.fillStyle='#3a3a30';c.font='bold 34px sans-serif';c.fillText(a,48,y+60);c.font='32px sans-serif';c.fillText(b,250,y+60);});c.fillStyle='#8d3b30';c.font='bold 32px sans-serif';c.fillText('下機後請等家屬來接。',48,520);c.font='26px serif';c.fillStyle='#5d5846';c.fillText('沒有人來的，請先到一樓大廳等。',48,570);}),.62,.835,16.175,1.62,3.0,-H);
      w.paper(...plate('5',.46,.30,'#3a1f12'),12.05,2.44,.128,0,{name:'Fifth_CallLamp'});
      w.put('line-ochre-r',s=>{s.of('paint');s.box(-2.72,.004,0,5.4,.003,.12,0xb58f3c);s.box(0,.004,-2.55,.12,.003,5.1,0xb58f3c);s.of();},14.2,2.55,0,{solid:false,name:'Upper_Lines_floor'});
    }});

  addWing(zone,{id:'5f_talk',name:'會談室',rect:[7.11,-7.59,12.09,-2.52],shared:ALL,through:INNER,dado:0x5a5346,casing:0x4c3f34,floor:'floorWood',
    openings:[{axis:'x',at:-2.41,center:9.6,width:1.3}],sign:{title:'會談室',width:1.4},point:[9.6,1.7,-3.2],
    lamps:[{x:9.6,z:-5.2,y:2.3,color:0xffdcae,power:11,reach:6}],borrow:['5f_prep'],
    furnish(w){
      w.put('talk-table',talkTable,9.6,-5.25);for(const [x,z,yaw] of [[11.05,-4.15,-2.35],[8.35,-5.35,H],[10.85,-5.55,-H]])w.put('armchair-talk',s=>K.armchair(s,0x5b5a45),x,z,yaw);w.put('chair',K.chair,9.75,-6.35,.1,loose);
      w.put('low-cabinet',s=>{s.of('wood');s.rounded(0,.40,0,1.5,.74,.40,.012,0x6b4c35);for(const x of [-.37,.37]){s.rounded(x,.40,.204,.70,.64,.012,.006,0x7d5b40);s.of('metal');s.box(x*.16,.44,.215,.02,.10,.016,brass);s.of('wood');}s.of();},9.6,-7.36);w.put('lamp-desk',K.lampDesk,9.05,-7.36,0,{y:.775,solid:false});
      w.put('plant-tall-t',K.plantTall('snake',3),11.7,-7.15);w.put('tissue-box',tissueBox,9.72,-5.05,.3,{y:.60,solid:false,name:'Fifth_Tissues'});
      w.paper(board('會談室','講病情之前，\n先核對病人的姓名。','#4c3f34'),.74,.35,7.125,1.72,-4.0,H);
      w.paper(words(400,300,c=>{const g=c.createLinearGradient(0,0,0,300);g?.addColorStop?.(0,'#8fa3a0');g?.addColorStop?.(1,'#5d7468');c.fillStyle=g||'#7f9488';c.fillRect(0,0,400,300);c.fillStyle='#4c6156';c.beginPath();c.moveTo(0,190);c.lineTo(120,120);c.lineTo(210,180);c.lineTo(300,110);c.lineTo(400,170);c.lineTo(400,300);c.lineTo(0,300);c.fill();c.fillStyle='#a9b7a6';c.fillRect(0,230,400,70);}),.96,.70,9.6,1.66,-7.575,0);w.put('frame-talk',s=>{s.of('wood');for(const e of [-1,1]){s.box(e*.505,0,.01,.05,.80,.04,walnut);s.box(0,e*.375,.01,1.06,.05,.04,walnut);}s.of();},9.6,-7.585,0,{y:1.66,solid:false});
    }});

  addWing(zone,{id:'5f_stock',name:'器材室',rect:[7.11,-14.2,12.09,-7.81],shared:ALL,through:[12,-14.3,20.2,0],parent:'5f_dialysis',dado:null,
    openings:[{axis:'z',at:12.2,center:-13.05,width:1.3}],sign:{title:'器材室',width:1.35},point:[11.2,1.7,-13.05],
    lamps:[{x:9.6,z:-11.0,color:0xdfe8d8,power:11,reach:7.5}],borrow:['5f_or1'],tubes:[[9.6,-10.2],[9.6,-12.8]],
    furnish(w){
      w.put('stock-shelf',s=>K.stockShelf(s,1.5),7.40,-9.0,H);w.put('stock-shelf-2',s=>K.stockShelf(s,1.5,17),7.40,-10.75,H);w.put('tool-bench',K.toolBench,9.75,-8.24,0);
      w.put('shrouded',shrouded,11.62,-10.0,-H,{name:'Fifth_Shrouded'});w.put('ventilator',I.ventilator,11.55,-11.35,-H);w.put('pump-pole',I.pumpPole,7.62,-12.55,.4,loose);w.put('iv',K.ivPole,8.20,-13.85,0,loose);w.put('iv',K.ivPole,7.50,-13.65,0,loose);
      w.put('mobile-xray',I.mobileXray,9.25,-11.6,1.2);w.put('crates',K.crateStack,11.6,-8.65,.1);
      w.paper(board('借出請寫單','儀器、去處、姓名，\n三樣都要。','#3a453f'),.74,.35,12.075,1.72,-9.05,-H);
    }});

  addWing(zone,{id:'5f_linen',name:'被服間',rect:[7.11,-19.2,12.09,-14.42],shared:ALL,through:[[7,-14.4,12.2,-7.7],[-14.8,-21.7,20.2,-19.2]],parent:'5f_stock',dado:null,
    openings:[{axis:'x',at:-14.31,center:9.6,width:1.3},{axis:'x',at:-19.31,center:9.6,width:1.4,sign:{title:'被服間',width:1.35}}],sign:{title:'被服間',width:1.35},point:[10.1,1.7,-15.6],
    lamps:[{x:9.6,z:-16.8,color:0xe6dcc0,power:10,reach:6.5}],borrow:['5f_or2'],tubes:[[9.6,-16.8,true]],
    furnish(w){
      w.put('linen-shelf',s=>{s.of('metal');for(const x of [-.95,.95])for(const z of [-.2,.2])s.box(x,.95,z,.034,1.9,.034,iron);for(let j=0;j<4;j++){s.of('metal');s.box(0,.22+j*.48,0,1.94,.022,.46,steel);for(let i=0;i<4;i++)linens(s,-.70+i*.47,.232+j*.48,0,.40,.38,3+(i+j)%3,i+j*5);}s.of();},7.42,-16.8,H);
      w.put('linen-cart-5',s=>K.linenCart(s),11.5,-15.35,H);w.put('hamper',hamper(),11.62,-18.55);w.put('hamper-2',hamper(0x5a6b74),11.02,-18.7);
      w.put('fold-table',s=>{K.steelTable(s,1.5,.62);linens(s,-.42,.885,0,.36,.40,4,9);linens(s,.05,.885,.02,.36,.40,2,12);s.of('cloth');s.sheet(.48,.89,0,.36,.44,0x9fb0a4,.1,(u,v)=>.02+.012*sin(u*24+v*13));s.of();},8.35,-15.55,0);
      w.put('chute-frame',chuteFrame,12.075,-16.95,-H,{y:1.18,solid:false,name:'Fifth_ChuteFrame'});
      w.paper(board('污衣投入口','口袋先翻一遍。\n名牌要拿下來。','#3a453f'),.70,.33,12.075,2.02,-16.95,-H);
    }});

  // On the roof of the therapy rooms: machines, a rail, and the lights of the other campus.
  addWing(zone,{id:'5f_deck',name:'設備平台',rect:[20.42,-9.1,31.4,1.8],shared:['west'],parapet:['north','south','east'],sky:sky(),mass:[[8.2,-19.3,20.25,.05],[8.2,0,16.35,10.85]],beside:[['z',16.435,.12,10.91]],through:[12.2,-14.3,20.4,0],dado:null,floor:'floorTile',
    openings:[{axis:'z',at:20.21,center:-1.05,width:1.3},{axis:'z',at:20.21,center:-7.75,width:1.3}],sign:{title:'設備平台',subtitle:'非工作人員請勿進入',width:1.6},point:[21.9,1.7,-1.05],
    lamps:[{x:24.6,z:-3.4,y:2.5,color:0xb8cfe0,power:12,reach:10}],borrow:['5f_or1'],
    furnish(w){
      w.put('cooling-tower',coolingTower,24.2,-6.35,0,{name:'Fifth_Tower'});w.put('cooling-tower',coolingTower,27.35,-6.35,0);w.put('condensers',condensers,27.4,1.38,P);w.put('condensers',condensers,30.95,-1.6,-H);
      w.put('pipe-rack',s=>{s.of('metal');for(const x of [-3.2,-1.1,1.1,3.2])for(const z of [-.18,.18])s.box(x,.16,z,.05,.32,.05,iron);for(const [z,r,c] of [[-.14,.07,0x74452f],[.0,.05,0x495f6b],[.14,.045,0x7d8078]])s.cylinder(0,.36+r,z,r,r,6.9,c,0,H);for(const x of [-2,0.4,2.4])s.ring(x,.52,-.14,.085,.012,0x8d3b30,0,H);s.of();},26.4,-3.05,0);
      w.put('break-corner',breakCorner,22.2,1.42,P);w.put('water-tank',K.waterTank,30.25,-7.9);w.put('hatch',s=>{s.of('metal');s.rounded(0,.25,0,.92,.50,.92,.02,0x6d7871);s.box(0,.53,0,.98,.05,.98,0x8d968d);s.tube([[-.2,.56,.36],[-.2,.62,.40],[.2,.62,.40],[.2,.56,.36]],.012,chrome,8,.2);s.of();},30.55,-4.6);
      w.put('yellow-edge',s=>{s.of('paint');for(const [x,z,l,d] of [[25.9,-4.75,10.6,.09],[25.9,-1.75,10.6,.09]])s.box(x,.004,z,l,.003,d,0xb0913c);s.of();},0,0,0,{solid:false,name:'Fifth_Way_floor'});
      w.paper(board('設備平台','送風機夜間不停。\n出去請把門帶上。','#3a453f'),.86,.41,20.435,1.70,-4.4,H);
    }});
}

/** What answers in them (RoomMoments.js). */
export const fifthMoments=({piece,glow,lit,ramp,swell},S)=>({
  '5f_change'(w,m){
    const row=w.group.getObjectByName('Fifth_Lockers');if(!row)return;
    const door=piece(row,'locker-door',lockerDoor,.41,1.0,.238);
    m.add(door,{id:'CHANGE_LOCKER',label:'拉一下七號櫃的門',long:7.4,hold:3,when:1.6,say:['櫃子自己開了。裡面掛著一件白袍，名條是空的。','又開了一條縫。白袍還在，底下的鞋換了方向。'],sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,1.0);},play:t=>{door.rotation.y=-1.75*(ramp(t,.1,1.5)-ramp(t,5.2,7.0));}});
  },
  '5f_reception'(w,m){
    const lamp=w.group.getObjectByName('Fifth_CallLamp');if(!lamp)return;const {x,y,z}=lamp.position,on=glow(w.group,'call-five',230,150,c=>{c.fillStyle='#2a0f08';c.fillRect(0,0,230,150);c.fillStyle='#ff9a5c';c.font='bold 118px monospace';c.textAlign='center';c.fillText('5',115,116);c.textAlign='left';},.46,.30,x,y,z+.004);
    m.add(lamp,{id:'DIALYSIS_CALL',label:'看看叫號燈',long:7,hold:2.6,when:2.0,say:['燈跳到 5，叮了一聲。沒有人站起來，裡面有一台機器動了。','又叫五號。報到本上那一格寫著：小朋友，等爸爸來接。'],sound:(s,p)=>S.bellSound(s,p,740,2),play:t=>lit(on,(t>.2&&t<.4||t>.6?1:0)*(1-ramp(t,5.6,6.8)))});
  },
  '5f_talk'(w,m){
    const box=w.group.getObjectByName('Fifth_Tissues');if(!box)return;const sheet=piece(box,'tissue',tissue,0,.075,0);
    m.add(box,{id:'TALK_TISSUE',label:'抽一張面紙',long:6.6,hold:2.2,when:1.6,say:['我還沒伸手，面紙自己抬起一角。桌上那張單子，姓名是空的。','又抬起來一次。這間房間裡，講的都是別人的名字。'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{const k=swell(t,.3,1.3,4.6,6.2);sheet.position.y=.075+.085*k;sheet.rotation.y=.5*k;sheet.scale.set(1+.12*k,1+.9*k,1+.12*k);}});
  },
  '5f_stock'(w,m){
    const set=w.group.getObjectByName('Fifth_Shrouded');if(!set)return;
    const cover=piece(set,'dust-cover',s=>{s.of('lamp');s.form('dust-cover',()=>{const position=[],index=[],n=20,k=9;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,v=j/k,r=(j===0?0:.33+.03*v+.018*sin(a*7+v*9))*(j<2?.55+.45*j:1),q=Math.max(Math.abs(cos(a)),Math.abs(sin(a)));position.push(cos(a)*r/q**.6,1.36-(j<2?.0:1)*(v-.11)*1.30+.0,sin(a)*r/q**.6);}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;index.push(a,a+1,b,b,a+1,b+1);}return {position,index};},0,0,0,0,0,0,1,0x93a39d);s.of();},0,0,0);
    cover.material=cover.material.clone();Object.assign(cover.material,{transparent:true,opacity:.24,depthWrite:false});cover.raycast=()=>{};
    m.add(set,{id:'STOCK_COVER',label:'掀一下防塵套',long:7.8,hold:1.5,when:2.4,say:['塑膠布自己鼓起來，又貼回去。牌子上寫：停用。','又鼓了一次。這台機器沒有插電，它還在替誰送氣。'],sound:(s,p)=>S.lungSound(s,p,[.3,2.8]),play:t=>{const k=Math.max(swell(t,.3,1.4,1.6,2.7),swell(t,2.8,3.9,4.1,5.2));cover.scale.set(1+.13*k,1+.015*k,1+.13*k);}});
  },
  '5f_linen'(w,m){
    const frame=w.group.getObjectByName('Fifth_ChuteFrame');if(!frame)return;const flap=piece(frame,'chute-flap',chuteFlap,0,-.36,.045);
    m.add(flap,{id:'LINEN_CHUTE',label:'拉開污衣投入口',long:9,hold:2,when:4.4,say:['有東西滑下去，過了很久才落地。底下有人把它接住了。','這次什麼都沒有丟。底下還是傳來落地的聲音。'],sound:(s,p)=>{S.slideSound(s,p,2.6);S.knockSound(s,{x:p.x,y:.1,z:p.z},[4.0],72);},play:t=>{flap.rotation.x=.95*(ramp(t,.1,.7)-ramp(t,6.6,7.6))+.05*swell(t,7.6,7.7,7.7,7.95);}});
  },
  '5f_deck'(w,m){
    const tower=w.group.getObjectByName('Fifth_Tower');if(!tower)return;const fan=piece(tower,'tower-fan',fanBlades,0,1.99,0);
    m.add(tower,{id:'DECK_FAN',label:'拍一下冷卻水塔',long:8.6,hold:3,when:2.8,say:['風扇轉了幾圈，慢慢停住。對面那棟樓，還有一扇窗亮著。','又轉起來。風是熱的，帶一點焦味。'],sound:(s,p)=>{S.knockSound(s,p,[0],120);S.motorSound(s,p,6.8);},play:t=>{fan.rotation.y=P*14*ramp(t,.2,8.4)*(t>=8.6?0:1);}});
  }
});
