// DoctorsLounge.js - second campus, second floor, 203: where the doctors of both houses sit between two calls. Right of
// the lifts, and as far as the outer wall. One could live in it: opposite the entrance sofas round a television and a
// video game, behind them the billiard table the first class of residents paid for; at the very back, behind half a wall,
// three beds with their heads to the outer wall and the board on which whoever sleeps writes his whole name; next to them
// two computers. Along the windows a small kitchen and a table to eat at. Left of the entrance the bath: first the dry
// half with the basins and two toilets, behind a door of glass the wet half with two showers. What answers:
// RoomMoments.js.
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {floorLamp,lowTable} from './DayRoomGarden.js';
import {nightWindow} from './WingWindows.js';
import {coatHung,sofa} from './FinishPieces.js';
import {rug,tiledWall} from './CareHomeKit.js';
import {homeBasin,showerPlace,towelRow} from './SeventhWet.js';
import {framed} from './CorridorKit.js';
import {Fitted,aged,bookRow,mug,noodleCup,paperStack,pen,slippers,tableLamp,thrownBlanket,written} from './FittedPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,{iron,steel,chrome,cream,white,oak,walnut,brass,wine}=K.C,ink=0x2c3633,brick=0x8a4a38;
const hide=0x5b4537,moss=0x5f6a52,loose={solid:false};
/** The billiard table: middle, half the cloth across and along, how high the cloth lies. */
export const POOL=Object.freeze({x:87.65,z:6.55,half:Object.freeze([.56,1.12]),y:.815});
/** The bath: its front and its far wall, the wall between dry and wet, the line of the four closets, and their middles:
    two toilets, two showers. */
export const BATH=Object.freeze({front:9.55,end:86.15,split:83.15,line:11.0,back:12.39,door:81.5,closets:Object.freeze([81.13,82.63,83.94,85.37]),pans:Object.freeze([80.185,81.695]),basins:Object.freeze([9.97,10.57])});
/** Three beds, heads to the outer wall, and the half wall before them. */
export const BEDS=Object.freeze({x:91.62,z:Object.freeze([5.28,6.92,8.56]),screen:89.75});
const BALLS=[0xd9b13a,0x2f4d8c,0xa8392c,0x4b3a78,0xc4682a,0x2d6a4a,0x6e2430,0xcf9f2e];

const poolTable=s=>{
  const [a,b]=POOL.half,y=POOL.y;
  s.of('wood');for(const x of [-a+.02,a-.02])for(const z of [-b+.05,0,b-.05]){s.lathe(x,0,z,[[.062,0],[.074,.03],[.052,.08],[.060,.30],[.088,.42],[.078,.50],[.095,.60]],walnut,undefined,18);}
  s.rounded(0,.70,0,2*a+.20,.20,2*b+.20,.020,walnut);for(const e of [-1,1]){s.rounded(e*(a+.085),y+.012,0,.15,.050,2*b+.30,.016,oak);s.rounded(0,y+.012,e*(b+.085),2*a+.30,.050,.15,.016,oak);}
  s.of('cloth');s.box(0,y-.012,0,2*a+.02,.022,2*b+.02,0x2f6650);for(const e of [-1,1]){for(const k of [-.5,.5])s.rounded(e*(a-.018),y+.010,k*b,.045,.034,b-.16,.012,0x2a5b47);s.rounded(0,y+.010,e*(b-.018),2*a-.18,.034,.045,.012,0x2a5b47);}
  // Six pockets, their nets, and the marks one aims by.
  for(const x of [-1,1])for(const z of [-1,0,1]){s.of('rubber');s.cylinder(x*(a+(z?-.004:.022)),y+.006,z*(b-.004),.052,.052,.018,0x0e1412,0,0,20);s.of('cloth');s.lathe(x*(a+.03),y-.20,z*(b+.012),[[.012,0],[.048,.05],[.056,.18]],0x4a4335,undefined,12);}
  s.of('metal');for(const e of [-1,1])for(const k of [-.75,-.5,-.25,.25,.5,.75])s.cylinder(e*(a+.085),y+.0385,k*b,.007,.007,.002,cream,0,0,8);s.of('plain');s.cylinder(0,y+.0005,-b/2,.012,.012,.002,0xd8d2be,0,0,10);
  // Broken, and left like that: what is still on the cloth.
  s.of('lamp');s.of('paint');for(const [i,[u,v]] of [[-.30,.62],[.22,.80],[-.08,-.55],[.36,-.20],[-.40,-.10]].entries())s.oval(u,y+.0285,v,.0285,.0285,.0285,BALLS[i]);
  // A cue across the corner, chalk on the rail.
  s.of('wood');s.cylinder(.10,y+.062,.18,.0065,.013,1.42,0xb98a52,H,.62,10);s.of('plain');s.box(a+.085,y+.047,.42,.022,.020,.022,0x4d7fa0);s.of();
};
const cueRack=s=>{
  s.of('wood');s.rounded(0,1.72,.022,.86,.10,.045,.010,walnut);s.rounded(0,.42,.040,.86,.05,.085,.010,walnut);for(const e of [-1,1])s.rounded(e*.41,1.07,.016,.05,1.36,.030,.008,walnut);
  for(let i=0;i<6;i++){if(i===2)continue;const x=-.31+i*.124;s.of('wood');s.cylinder(x,1.17,.055,.0065,.013,1.42,[0xb98a52,0xa87a48,0,0xc49a62,0xb08050,0x9c7040][i],0,0,10);s.of('cloth');s.cylinder(x,.70,.055,.0138,.0142,.28,ink,0,0,10);}
  s.of('paint');for(let i=0;i<8;i++)s.oval(-.30+i*.086,1.80,.036,.0285,.0285,.0285,BALLS[i]);s.of('wood');s.box(0,1.768,.036,.80,.010,.055,oak);s.of();
};
/** Three shades on a bar over the table. */
const barLamp=s=>{s.of('metal');s.cylinder(0,0,0,.012,.012,1.7,brass,H,0,10);for(const z of [-.55,.55])s.cylinder(0,.36,z,.005,.005,.72,brass,0,0,8);for(const z of [-.62,0,.62]){s.of('paint');s.lathe(0,-.20,z,[[.19,0],[.17,.03],[.07,.15],[.03,.19]],0x2f5a47,undefined,26);s.of('lamp');s.cylinder(0,-.185,z,.10,.10,.012,0xf6dfa8,0,0,18);}s.of();};
/** A letter box for everybody who may put orders on paper: four rows of five. */
const pigeonholes=s=>{
  const w=1.42,h=.96,y=1.42;s.of('wood');s.box(0,y,.012,w,h,.022,0x5c4029);for(const e of [-1,1])s.box(e*w/2,y,.13,.026,h+.026,.26,walnut);for(let r=0;r<=4;r++)s.box(0,y-h/2+r*h/4,.13,w,.018,.25,r%4?oak:walnut);for(let i=1;i<5;i++)s.box(-w/2+i*w/5,y,.13,.014,h,.25,oak);
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){
    const x=-w/2+(i+.5)*w/5,b=y-h/2+r*h/4+.012,n=(r*7+i*3)%4;s.of('plain');s.box(x,b-.004,.262,.17,.026,.004,r===2&&i===1?0x6f6a56:cream);
    if(r===2&&i===1){for(let k=0;k<7;k++)s.box(x-.01+.003*k,b+.012+k*.013,.13,.19,.011,.21,k%2?0xd2cdbb:0xc3bda8,0,.02*k);continue;}
    for(let k=0;k<n;k++)s.box(x+.01*k-.02,b+.010+k*.012,.12,.17-.01*k,.009,.20,[0xd6d0bc,0xb7c4bc,0xc9b88a][k%3],0,.06*(k-1));
  }
  s.of();
};
/** Newspapers on their sticks. */
const paperRack=s=>{
  s.of('wood');for(const e of [-1,1]){s.box(e*.40,.52,-.10,.035,1.04,.035,walnut,.10);s.box(e*.40,.52,.12,.035,1.04,.035,walnut,-.10);s.box(e*.40,1.02,.01,.05,.04,.20,walnut);}
  for(const [y,z] of [[1.00,-.05],[.80,.03],[.60,.10]]){s.cylinder(0,y,z,.011,.011,.92,oak,0,H,10);s.of('cloth');s.drape(0,y-.006,z+.012,.62,.38,2,.012,[0xc6c1ae,0xbdb7a2,0xcac5b4][Math.round(y*5)%3],.6);s.of('wood');}s.of();
};
/** The kitchen, 3.05 m long and facing +Z: cupboards, a sink with its rack, a gas stove for two pans, the hood over it. */
export const STOVE=Object.freeze({x:88.69,z:12.08});
const KITCHEN=87.95,FLAME=KITCHEN-STOVE.x;
const kitchenette=s=>{
  const w=3.05,g=0x64796f,sink=.62;
  s.of('rubber');s.box(0,.045,-.02,w-.04,.09,.46,0x1f2524);s.of('paint');s.box(0,.47,-.01,w,.77,.52,g);
  for(let i=0;i<6;i++){const x=-w/2+(i+.5)*w/6;s.of('paint');if(i===3)for(let k=0;k<3;k++){s.rounded(x,.235+k*.235,.258,w/6-.018,.222,.018,.006,0x718579);s.of('metal');s.tube([[x-.07,.255+k*.235,.268],[x-.07,.255+k*.235,.29],[x+.07,.255+k*.235,.29],[x+.07,.255+k*.235,.268]],.005,chrome,4);s.of('paint');}
    else{s.rounded(x,.47,.258,w/6-.018,.70,.018,.006,0x718579);s.of('metal');s.cylinder(x+(i%2?-1:1)*.18,.72,.275,.012,.012,.022,chrome,H,0,12);}}
  // The top with its raised edge, white tiles behind it, higher where it spits.
  s.of('plain');s.rounded(0,.876,.005,w+.04,.036,.585,.008,0xb7b2a0);s.of('paint');s.box(0,1.035,-.281,w,.29,.012,0xc3c6ba);s.box(FLAME,1.36,-.281,.90,.38,.012,0xc3c6ba);s.of('plain');for(let i=1;i<20;i++)s.box(-w/2+i*w/20,1.035,-.2745,.004,.29,.001,0x7d877d);for(let i=0;i<=6;i++)s.box(FLAME-.45+i*.15,1.36,-.2745,.004,.38,.001,0x7d877d);for(const y of [1.035,1.18])s.box(0,y,-.2745,w,.004,.001,0x7d877d);for(const y of [1.33,1.47])s.box(FLAME,y,-.2745,.90,.004,.001,0x7d877d);
  // Sink, tap, a rack with two plates and two cups; the board, the block with the knives.
  s.of('metal');s.rounded(sink,.897,.02,.60,.010,.44,.004,steel);s.of('plain');s.box(sink,.9035,.03,.48,.002,.32,0x37433f);s.of('metal');s.cylinder(sink,.9048,.03,.028,.028,.002,chrome,0,0,16);s.tube([[sink,.90,-.20],[sink,1.12,-.20],[sink,1.16,-.12],[sink,1.10,-.02]],.012,chrome,12);for(const e of [-1,1]){s.cylinder(sink+e*.10,.925,-.20,.014,.018,.05,chrome,0,0,12);s.box(sink+e*.10,.955,-.20,.055,.010,.012,chrome);}
  s.box(sink+.56,.905,.01,.38,.008,.36,steel);for(let i=0;i<7;i++)s.tube([[sink+.40+i*.053,.91,-.13],[sink+.40+i*.053,.985,-.10],[sink+.40+i*.053,.985,.12],[sink+.40+i*.053,.91,.15]],.0028,chrome,4);s.of('paint');for(const i of [0,1,2])s.cylinder(sink+.45+i*.055,1.01,-.01,.105,.105,.008,[0xd9d4c2,0x8fa7a0,0xd9d4c2][i],0,H-.16,26);for(const z of [-.05,.07])s.lathe(sink+.68,.912,z,[[.036,0],[.030,.07],[0,.075]],z<0?wine:0x6b8a86,undefined,16);
  s.of('wood');s.block(-.02,.906,.03,.38,.020,.25,.006,0xa98a60,0,.08);s.of('plain');for(let i=0;i<5;i++)s.cylinder(-.10+i*.030,.921,.05-.01*(i%2),.009,.009,.012,i%2?0x7f9a58:0xc9cfa6,0,0,8);s.of('wood');s.block(-.02,1.00,-.18,.12,.20,.10,.012,walnut,-.12);s.of('rubber');for(const x of [-.055,-.02])s.block(x,1.13,-.155,.018,.075,.022,.004,0x171c1b,-.12);
  // The stove: two rings with their crowns, taps in front, the hose to the wall. A small pan with its lid on the one.
  s.of('metal');s.rounded(FLAME,.935,.02,.70,.075,.42,.012,0x9aa39d);s.box(FLAME,.974,.02,.66,.004,.38,0xb4bcb6);s.box(FLAME,.932,.233,.68,.05,.006,0x6e7a75);
  for(const e of [-1,1]){const x=FLAME+e*.17;s.of('rubber');s.cylinder(x,.978,.0,.105,.112,.006,0x20282a,0,0,24);s.of('metal');s.lathe(x,.980,0,[[.045,0],[.048,.014],[.030,.020],[0,.020]],0x6f6a52,undefined,18);s.of('rubber');for(let i=0;i<4;i++)s.block(x+cos(i*H+.78)*.078,1.002,sin(i*H+.78)*.078,.085,.012,.012,.002,0x151b1b,0,-(i*H+.78));s.ring(x,1.000,0,.115,.006,0x151b1b,H);s.of('plain');s.cylinder(x,.932,.246,.024,.026,.026,0x1a2020,H,0,16);s.box(x,.946,.2605,.005,.018,.002,cream);}
  s.of('metal');s.lathe(FLAME+.17,1.008,0,[[.082,0],[.092,.010],[.094,.095],[.099,.100]],0xa9a294,undefined,26);s.lathe(FLAME+.17,1.108,0,[[.099,0],[.085,.014],[0,.026]],0xa9a294,undefined,26);s.of('rubber');s.cylinder(FLAME+.17,1.145,0,.014,.010,.022,0x151b1b,0,0,12);s.rounded(FLAME+.17,1.085,.165,.022,.018,.15,.006,0x151b1b);
  s.of('rubber');s.tube([[FLAME-.36,.94,-.10],[FLAME-.42,.94,-.16],[FLAME-.42,1.02,-.26]],.010,0xb6722e,8);
  s.of();
};
/** Over the flames: the hood and its pipe. Nobody bumps into it. */
const kitchenHood=s=>{s.of('metal');s.rounded(0,1.70,-.06,.74,.11,.46,.012,0x8c968f);s.box(0,1.643,-.06,.66,.006,.38,0x3b4542);for(let i=0;i<7;i++)s.box(-.27+i*.09,1.639,-.06,.012,.004,.36,0x6e7a75);s.cylinder(0,2.42,-.16,.075,.075,1.34,0x87918b,0,0,20);s.box(0,1.71,.172,.18,.03,.004,0x2b3431);s.of();};
/** The rail under it, with a ladle and a cloth. */
const utensils=s=>{s.of('metal');s.cylinder(0,0,0,.005,.005,.62,chrome,H,H,8);s.of('metal');s.cylinder(-.20,-.13,.006,.004,.005,.24,chrome,0,0,8);s.oval(-.20,-.27,.012,.034,.018,.034,steel);s.cylinder(-.07,-.12,.006,.004,.005,.22,chrome,0,0,8);s.box(-.07,-.26,.008,.06,.08,.003,steel);s.of('cloth');s.drape(.16,.002,.008,.20,-.30,2,.012,0x9c4a3c,.9);s.of();};
/** The kettle that calls: it stands on the ring that is not lit (RoomMoments.js). */
export const kettle=s=>{s.of('metal');s.lathe(0,0,0,[[.094,0],[.104,.014],[.100,.095],[.070,.142],[.030,.152]],0xb8b2a2,undefined,28);s.tube([[.088,.055,0],[.135,.10,0],[.150,.135,0]],.013,0xb8b2a2,8,.4);s.tube([[-.072,.135,0],[-.055,.225,0],[.055,.225,0],[.072,.135,0]],.007,iron,14);s.of('rubber');s.rounded(0,.232,0,.085,.018,.022,.007,0x1b201e);s.of();};
export const kettleLid=s=>{s.of('metal');s.lathe(0,0,0,[[.036,0],[.034,.008],[.010,.014],[0,.014]],0xa9a292,undefined,20);s.of('rubber');s.oval(0,.022,0,.012,.010,.012,0x1b201e);s.of();};
/** One narrow bed: whoever uses it writes his whole name on the board above. */
const bed=s=>{
  s.of('wood');for(const x of [-.99,.99])for(const z of [-.42,.42])s.rounded(x,.16,z,.055,.32,.055,.008,walnut);s.rounded(0,.29,0,2.02,.10,.92,.014,walnut);s.rounded(1.005,.62,0,.045,.72,.94,.016,walnut);s.rounded(-1.005,.42,0,.040,.30,.94,.014,walnut);for(const z of [-.28,0,.28])s.rounded(.978,.70,z,.014,.40,.20,.006,0x5b4130);
  s.of('cloth');s.rounded(-.01,.415,0,1.93,.15,.88,.055,0xcfcbbb);s.of();
};
/** Pan and cistern, paper on the wall next to it. */
const pan=s=>{
  s.of('paint');s.lathe(0,0,.36,[[.13,0],[.15,.02],[.12,.10],[.13,.22],[.19,.36],[.205,.40],[.19,.415],[.0,.40]],0xd3d6cf,undefined,24);s.rounded(0,.24,.17,.24,.34,.26,.04,0xd3d6cf);s.rounded(0,.66,.095,.42,.40,.17,.025,0xd3d6cf);s.rounded(0,.875,.095,.45,.035,.19,.012,0xe0e2db);s.of('metal');s.cylinder(0,.898,.095,.026,.026,.012,chrome,0,0,16);
  s.of('plain');s.ring(0,.425,.37,.165,.030,0xe0e2db,H);s.block(0,.60,.21,.36,.40,.022,.03,0xe0e2db,-.12);s.cylinder(.34,.76,.07,.052,.052,.11,cream,0,H,16);s.of('metal');s.box(.34,.83,.05,.14,.012,.09,steel);s.of();
};
/** What comes out of the rose while it runs. */
export const showerJet=s=>{s.of('lamp');for(let i=0;i<11;i++){const a=i*2.4,r=.012+.004*i;s.cylinder(-.26+cos(a)*r*1.6,1.02+.012*(i%3),.22+sin(a)*r*1.6+.02,.0016,.0024,1.74,0xa9c2c4,.05+.02*sin(a),.03*cos(a),5);}s.of();};
const bathMat=s=>{s.of('cloth');s.rounded(0,.010,0,.42,.018,.70,.006,0x6f8a86);for(let i=0;i<6;i++)s.box(0,.0205,-.27+i*.108,.36,.002,.030,0x8fa7a0);s.of();};
/** What two people had between two calls, and the cards they did not finish. */
const supper=s=>{
  s.of('plain');for(const [x,z,t] of [[-.20,.10,.2],[-.13,.13,.5],[-.05,.12,.9]])s.box(x,.002,z,.058,.0025,.088,0xd2d1c5,0,t);
  s.of('paint');for(const [x,z,c] of [[.16,-.10,0xb3472f],[-.14,-.18,0x55786d]]){s.lathe(x,0,z,[[0,0],[.036,0],[.049,.095],[.052,.10],[.046,.10],[.034,.012]],c,undefined,18);s.of('wood');s.box(x+.01,.108,z,.19,.006,.006,0xc9a26c,0,.5);s.box(x+.01,.108,z+.014,.19,.006,.006,0xc9a26c,0,.42);s.of('paint');}
  s.cylinder(.20,.058,.16,.031,.031,.115,0x6b8790,0,0,14);s.of();
};
/** Where wet things hang, over a sheet of newspaper. The coat on it is a piece of its own: it answers (RoomMoments.js). */
const coatRail=s=>{
  s.of('wood');s.rounded(0,1.80,.012,.96,.09,.026,.006,0x4a3528);for(const x of [-.32,0,.32]){s.of('metal');s.tube([[x,1.82,.03],[x,1.815,.08],[x,1.855,.095]],.007,0x9c8450,5);}
  s.of('plain');s.box(0,.003,.16,.62,.004,.42,0xb3ad98,0,.08);for(let i=0;i<7;i++)s.box(-.18+i*.06,.0055,.16,.040,.001,.30,0x8d8a7c,0,.08);s.of();
};
/** From its hook downwards. The hem is dark: wet as far as the knee. */
export const wetCoat=s=>{coatHung(s,0,-.02,0,0xd2d1c5,0,.76);s.of('cloth');for(const e of [-1,1])s.drape(0,-.755,e*.054,.495,-1.06,2.4,.026,0x827c69,1.05);s.of();};
const crate=s=>{s.of('wood');for(let i=0;i<4;i++)for(const z of [-.21,.21])s.box(0,.07+i*.125,z,.46,.085,.014,0xa98a60);for(const x of [-.215,.215])s.box(x,.26,0,.018,.50,.42,0xa98a60);s.box(0,.515,0,.50,.022,.47,0xa98a60);s.of();};
/** A grey box with a slot, two pads on their cables; one of them lies as if it had just been put down. */
export const gameBox=s=>{
  s.of('plain');s.rounded(0,.032,-.11,.27,.060,.21,.010,0xaaa696);s.rounded(0,.066,-.145,.25,.012,.13,.004,0x6c6a62);s.box(0,.073,-.145,.125,.003,.022,0x23282a);s.rounded(-.0,.098,-.145,.112,.052,.018,.004,0x7a4238);s.box(0,.100,-.1355,.09,.030,.001,0xd8c88a);
  for(const x of [-.085,-.045])s.box(x,.040,-.0035,.026,.010,.004,0x7a3b30);s.box(.06,.036,-.0035,.10,.018,.003,0x23282a);s.of('lamp');s.box(-.115,.040,-.0025,.008,.006,.002,0xff6a4a);
  for(const [x,z,a,c] of [[-.13,.12,.35,0x8d8a7c],[.13,.15,-.5,0x8d8a7c]]){const from=s.mark();s.of('plain');s.rounded(0,.012,0,.125,.022,.055,.006,c);s.of('rubber');s.box(-.038,.0245,0,.028,.004,.009,0x1b201e);s.box(-.038,.0245,0,.009,.004,.028,0x1b201e);for(const e of [.026,.046])s.cylinder(e,.0245,.004,.0075,.0075,.005,0x8d3b30,0,0,12);s.turn(from,x,0,z,a);s.tube([[x,.012,z-.03],[x*.9,.006,.05],[x*.45,.010,.0]],.003,0x1b201e,5);}
  s.of();
};
/** A desk computer of those years: tube, box under it, keys, a mouse on its mat. The screen is a piece of its own. */
export const computer=s=>{
  const c=0xc2bda9,d=0xa8a390;s.of('plain');s.rounded(0,.055,-.10,.40,.100,.38,.010,c);s.box(-.08,.062,.0915,.16,.030,.003,d);s.box(.09,.070,.0915,.12,.006,.003,0x23282a);s.of('lamp');s.box(.165,.040,.0925,.010,.006,.002,0x86c79a);
  s.of('plain');s.cylinder(0,.122,-.10,.10,.12,.034,d,0,0,20);s.rounded(0,.315,-.03,.375,.345,.035,.014,c);s.rounded(0,.315,-.17,.325,.300,.27,.045,d);s.rounded(0,.325,-.012,.300,.232,.010,.012,0x1b2422);for(let i=0;i<3;i++)s.cylinder(.09+i*.03,.162,-.010,.007,.007,.006,d,H,0,10);
  s.rounded(0,.012,.235,.42,.020,.150,.006,c);for(let r=0;r<4;r++)s.box(-.02+(r%2)*.006,.0245,.185+r*.029,.36,.006,.021,r%2?0xd0cbb8:0xd9d5c4);for(let i=0;i<9;i++)s.box(-.175+i*.040,.0268,.230,.002,.003,.118,d);
  s.of('cloth');s.box(.34,.002,.22,.20,.003,.18,0x2f4a58);s.of('plain');s.oval(.34,.016,.225,.030,.014,.048,c);s.tube([[.34,.016,.18],[.36,.008,.08],[.20,.006,-.02]],.0025,d,8);s.of();
};
/** What hangs beside each shower: a rack with bottles, a towel. */
const caddy=s=>{s.of('metal');for(const y of [0,.24]){s.box(0,y,.07,.24,.006,.12,chrome);s.tube([[-.12,y+.035,.13],[.12,y+.035,.13]],.004,chrome,1);}s.tube([[-.10,-.02,.012],[-.10,.40,.012]],.005,chrome,1);s.tube([[.10,-.02,.012],[.10,.40,.012]],.005,chrome,1);s.of('plain');for(const [x,y,h,c] of [[-.07,.003,.15,0x8fae9c],[.0,.003,.12,0xc9b98a],[.07,.003,.16,0x7a8a9a],[-.03,.243,.10,0xd2d1c5]])s.cylinder(x,y+h/2,.07,.024,.026,h,c,0,0,12);s.of();};
/** To sit down on and dry one's feet; a towel, somebody's clothes. */
const dryBench=s=>{s.of('wood');for(let i=0;i<3;i++)s.rounded(0,.44,-.10+i*.10,1.35,.026,.085,.008,0x8a6d4b);s.of('metal');for(const x of [-.55,.55])s.box(x,.21,0,.04,.42,.26,steel);s.of('cloth');s.rounded(-.36,.487,0,.34,.06,.24,.022,0x8fa7ac);s.rounded(.34,.500,.01,.30,.085,.22,.03,0xd2d1c5);s.rounded(.36,.560,.0,.26,.04,.20,.018,0x6f7f8a);s.of();};
const clock=s=>{s.of('wood');s.cylinder(0,0,.014,.20,.20,.028,walnut,H,0,30);s.of('plain');s.cylinder(0,0,.030,.175,.175,.004,0xe6e0cc,H,0,30);for(let i=0;i<12;i++){const a=i*P/6;s.box(sin(a)*.148,cos(a)*.148,.0335,i%3?.006:.010,i%3?.018:.030,.002,ink,0,0,-a);}s.box(sin(1.92)*.045,cos(1.92)*.045,.036,.012,.10,.003,ink,0,0,-1.92);s.box(sin(4.19)*.065,cos(4.19)*.065,.038,.008,.14,.003,ink,0,0,-4.19);s.of('metal');s.cylinder(0,0,.040,.010,.010,.008,brass,H,0,10);s.of();};
const plate=(w,h,draw,ground='#e6dcb8')=>written(w,h,(c,a,b)=>{aged(c,a,b,ground);draw(c,a,b);});

export function doctorsLounge(zone){
  const {front,end,split,line,back,door,closets,pans,basins}=BATH,{x:bx,z:bz,screen}=BEDS;
  addWing(zone,{id:'s2_lounge',name:'醫師交誼廳',code:'203',rect:[80.11,4.72,92.68,12.39],shared:['west'],openings:[{axis:'z',at:80,center:8.5,width:1.4,kind:'wood'}],sign:{title:'203　醫師交誼廳',width:1.75},
    dado:0x5a4636,point:[81.35,1.7,8.5],cells:[[80,9.42,86.26,12.6],[80,4.6,85.9,9.42],[85.9,4.6,screen,12.6],[screen,4.6,92.8,12.6]],
    lamps:[{x:85.6,z:8.6,y:2.7,color:0xf0d6a6,power:18,reach:9.5},{x:92.2,z:6.1,y:1.25,color:0xffc081,power:4.2,reach:4.2},{x:POOL.x,z:POOL.z,y:1.95,color:0xffdf9e,power:9,reach:6},{x:split,z:10.35,y:2.45,color:0xf2e8cf,power:8,reach:5}],
    // Three of the rooms next door and one of the hall come over while somebody is in here.
    borrow:['s2_lab','s2_lab','bridge_bay','s2_cold'],tubes:[[87.2,9.1],[81.6,10.3,true],[84.7,10.3,true]],
    furnish(w){
      // The very back: three beds under the windows, a crate with a lamp between them, half a wall before them.
      w.wall(screen,4.72,screen,7.62,{thick:.12});for(const [i,z] of bz.entries())w.put('suite-bed',bed,bx,z,0,{name:i?'Wing_SuiteBed':'Wing_NapBed'});for(const z of [6.10,7.74])w.put('nap-crate',crate,92.38,z);
      w.put('curtain-bed-203',s=>K.curtain(s,.55,1.95,0x7f8a80),91.95,9.24,0,loose);w.put('bed-rail',s=>{s.of('metal');s.cylinder(0,2.22,0,.011,.011,2.7,chrome,0,H,10);s.of();},91.25,9.24,0,loose);
      // The bath. Dry: two basins along the wall, and behind each of two doors a toilet, at the side, so that one can turn round. Wet: a bench, and two showers behind theirs.
      w.wall(80.11,front,end,front,{gap:[door,1.0],kind:'wood',hinge:1,title:'衛浴'});w.wall(end,front-.08,end,back);w.wall(split,front,split,back,{gap:[10.42,.95],kind:'glass',thick:.12,title:'淋浴間'});
      const edge=[80.11,81.62,split,84.66,end];closets.forEach((x,i)=>{const a=edge[i]+(i===2?.06:0),b=edge[i+1]-(i===1?.06:i===3?.08:0);w.wall(a,line,b,line,{gap:[x,.82],kind:i<2?'wood':'glass',thick:.10,title:i<2?'廁所':'淋浴'});if(i%2)w.wall(edge[i],line,edge[i],back,{thick:.10});});
      const tiled=(long,x,z,yaw,high=1.9)=>w.put('tiled-203-'+long.toFixed(2)+'-'+high,s=>tiledWall(s,long,high),x,z,yaw,loose);
      [80.91,82.36,83.94,85.37].forEach(x=>tiled(1.32,x,12.335,P));for(const [z,l] of [[10.28,1.28]])tiled(l,80.165,z,H);tiled(1.25,81.67,11.72,H);tiled(1.25,84.71,11.72,H);tiled(1.25,84.61,11.72,-H);tiled(1.25,86.065,11.72,-H);tiled(1.28,86.065,10.28,-H);
      for(const x of pans)w.put('pan',pan,x,11.88,H);
      for(const [i,z] of basins.entries())w.put('home-basin',homeBasin,80.175,z,H,{solid:true,...(i?{}:{name:'Wing_SuiteBasin'})});w.put('bin',K.binSmall,82.88,9.80,0,loose);
      for(const x of closets.slice(2)){w.put('shower-place',showerPlace,x,12.33,P,{solid:false,scale:.88});w.put('shower-caddy',caddy,x+.52,12.325,P,{y:1.05,solid:false});}
      w.put('dry-bench',dryBench,85.90,10.27,-H,{scale:.86});w.put('towel-row-10',towelRow(1.0),85.0,front+.085,0,{y:1.62,solid:false});w.put('bath-mat',bathMat,closets[2],10.62,H,loose);w.put('bath-mat',bathMat,closets[3],10.62,H,loose);
      const small=(text,x,z,yaw,W=.30)=>w.paper(plate(300,150,(c,w0)=>pen(c,text,w0/2,100,text.length>3?58:72,'#3a4a44',{align:'center',family:'serif'}),'#d9d2b8'),W,.15,x,1.78,z,yaw,{name:'Lounge203_Bath'});
      small('衛　浴',door+.86,front-.085,P);small('廁　所',81.88,line-.056,P,.26);small('淋　浴',84.66,line-.056,P,.26);
      // In front of the television, round the low table: three sofas, and a game nobody has finished.
      w.put('rug-lounge',rug(3.3,2.6,0x6b3f38,0xa9966c),83.6,6.6,0,loose);w.put('television',K.television,83.6,5.02,0,{name:'Wing_LoungeTv'});w.put('low-table',lowTable,83.6,6.62);w.put('nap-crate',crate,84.62,5.06);w.put('game-box',gameBox,84.62,5.06,0,{y:.527,solid:false,name:'Wing_GameBox'});
      w.put('sofa-lounge',s=>sofa(s,3,hide),83.6,7.74,P,{name:'Wing_LoungeSofa'});w.put('sofa-lounge-2',s=>sofa(s,2,moss),81.72,6.72,H,{name:'Wing_LoungeSofa'});w.put('sofa-lounge-2',s=>sofa(s,2,moss),85.48,6.72,-H,{name:'Wing_LoungeSofa'});
      w.put('floor-lamp',floorLamp,80.45,5.02);
      // Cards, supper: whoever cannot sleep eats next to the kitchen.
      w.put('day-table',K.dayTable,88.2,9.85);w.put('lounge-supper',supper,88.2,9.85,.2,{y:.742,solid:false});for(const [x,z,yaw,tone] of [[89.18,9.79,-H-.1,0x5a4632],[88.32,10.83,P+.12,0x526b67]])w.put('chair-'+tone,s=>K.chair(s,tone),x,z,yaw);
      // Letters on the outside of the bath, papers before it; books on the other side of the entrance.
      w.put('pigeonholes',pigeonholes,end+.085,10.62,H,{name:'Wing_Pigeonholes'});w.put('bookcase-lounge',s=>K.bookcase(s,1.35,false,53),80.30,5.62,H);
      // Along the windows the kitchen.
      w.put('kitchenette',kitchenette,KITCHEN,12.09,P,{name:'Wing_Kitchenette'});w.put('kitchen-hood',kitchenHood,STOVE.x,12.09,P,loose);w.put('utensils',utensils,STOVE.x,12.335,P,{y:1.545,solid:false});w.put('fridge',K.fridge,89.90,12.02,P);w.put('paper-rack',paperRack,85.78,front-.25,P,{scale:.8});
      nightWindow(w,1.75,1.05,87.38,12.365,P,41,false);nightWindow(w,1.2,1.05,92.655,7.74,-H,42,true);
      w.put('coat-rail-duty',coatRail,83.75,front-.085,P,loose);
      // Two computers for the orders of the night, and for whoever would rather not sleep.
      for(const [i,z] of [10.30,11.62].entries()){w.put('pc-desk',s=>K.desk(s,1.2),92.32,z,-H);w.put('computer',computer,92.36,z,-H,{y:.775,solid:false,name:'Wing_Computer_'+i});w.put('chair-pc',s=>K.chair(s,0x526b67),91.56,z+(i?.10:-.04),H+(i?.35:-.1),loose);}
      // The billiard table, its lamp and its cues.
      w.put('pool-table',poolTable,POOL.x,POOL.z,0,{name:'Wing_PoolTable'});w.put('bar-lamp',barLamp,POOL.x,POOL.z,0,{y:2.30,solid:false,name:'Wing_BarLamp'});w.put('cue-rack',cueRack,screen-.065,6.35,-H,{solid:false,name:'Wing_CueRack'});
      w.put('stool',K.stool,89.42,7.36);
      w.paper(plate(560,420,(c,W)=>{c.fillStyle='#4a2f20';c.fillRect(0,0,W,66);pen(c,'交誼廳公約',W/2,48,40,'#efe4c2',{align:'center',family:'serif'});['一、球桿放回架上','二、電視十二點關','三、借躺寫全名','四、有人叫，就去'].forEach((t,i)=>pen(c,t,46,128+i*72,38,'#3a3a30'));},'#e2d6b6'),.80,.60,81.22,1.92,4.742,0,{name:'Lounge203_Rules'});
      w.paper(plate(520,340,(c,W)=>{pen(c,'撞球　本月積分',W/2,54,36,'#7a3328',{align:'center',family:'serif'});for(let i=0;i<4;i++){c.strokeStyle='#a99a78';c.beginPath();c.moveTo(30,84+i*62);c.lineTo(W-30,84+i*62);c.stroke();}[['內科','七'],['外科','五'],['','十二']].forEach(([a,b],i)=>{pen(c,a,54,130+i*62,34,'#34403b',{family:'cursive'});pen(c,b,380,130+i*62,34,i===2?'#a03c2c':'#34403b',{family:'cursive'});});pen(c,'最後那一格，誰寫的？',54,318,26,'#28536a',{family:'cursive'});}),.62,.405,89.35,1.74,4.742,0,{name:'Lounge203_Score'});
      w.put('lounge-clock',clock,80.115,7.12,H,{y:2.10,solid:false,name:'Wing_LoungeClock'});
      framed(zone,'patrol-ridge',{x:87.45,y:1.92,z:4.735,w:1.7,h:.85,name:'Lounge203_Ridge'});framed(zone,'night-prints',{x:92.665,y:1.90,z:9.62,yaw:-H,w:.62,h:.62,cell:[2,2,3],name:'Lounge203_Print'});framed(zone,'night-prints',{x:92.665,y:1.92,z:10.96,yaw:-H,w:.82,h:.82,cell:[2,2,1],name:'Lounge203_Print'});
      lived(zone,w.group);
    }});
  zone.wings.at(-1).bias=0;
}
/** The small things: whoever was here a moment ago. */
function lived(zone,parent){
  const k=new Fitted(zone,{name:'Lounge203_Lived',x:0,z:0,yaw:0,parent});
  // First bed: a blanket that was thrown back, a pillow, shoes that stand where they fell. The second is made; in the
  // third somebody has left in a hurry.
  thrownBlanket(k,91.18,.49,5.08,1.14,.66,0x77858c,{hang:.26,side:1});k.box('cloth',92.28,.545,5.26,.34,.12,.52,white,{r:.05,ry:.10});slippers(k,90.35,5.98,.9);slippers(k,91.7,6.06,-.4,0x7a4a3c);
  k.box('cloth',91.40,.515,6.92,1.30,.05,.84,0x6f7f6a,{r:.02});k.box('cloth',92.28,.545,6.92,.34,.12,.56,white,{r:.05});thrownBlanket(k,91.35,.49,8.36,.98,.62,0x8a6f5a,{hang:.24,side:-1});k.box('cloth',92.24,.55,8.62,.36,.12,.50,white,{r:.05,ry:-.22,rz:.06});
  for(const [z,cup] of [[6.10,brick],[7.74,0x5f7f86]])k.at(92.38,.527,z,0,s=>{tableLamp(s,-.02,0,-.08,0x8a5a3a);s.rod('enamel',-.10,.063,.10,.052,.052,.045,cup,{rx:H});s.rod('plastic',-.10,.063,.1245,.045,.045,.003,cream,{rx:H});for(const a of [-1,1])s.rod('steel',-.10+a*.033,.125,.10,.017,.017,.012,0xffffff,{rz:a*.5});s.box('plastic',-.10,.078,.127,.003,.03,.001,ink,{r:.0002});s.box('plastic',-.088,.061,.127,.022,.003,.001,ink,{r:.0002});});
  k.sheet(written(420,170,(c,w,h)=>{aged(c,w,h,'#e6dcb8');pen(c,'有人在睡',w/2,74,54,'#7a3328',{align:'center',family:'serif'});pen(c,'過橋回來的人請輕聲',w/2,132,28,'#3a4a44',{align:'center'});}),.36,.146,89.683,1.45,7.18,-H,{roll:.03,name:'Lounge203_Sleeper'});
  // Whoever is awake writes it on the board.
  k.box('oak',91.05,1.78,4.732,1.22,.78,.026,0xffffff,{r:.006});
  k.sheet(written(768,480,(c,w,h)=>{c.fillStyle='#dfe0d6';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(90,110,120,.05)';c.fillRect((i*97)%w,(i*53)%h,150,14);}
    pen(c,'誰在睡　寫全名',34,66,40,'#7a3328');[['值班醫師','？'],['值班醫師','？'],['','寫職稱叫不到人']].forEach(([a,b],i)=>{pen(c,a,40,150+i*78,36,'#2f5a73',{family:'cursive'});pen(c,b,i===2?40:220,150+i*78,36,'#2f5a73',{family:'cursive'});});
    c.fillStyle='rgba(120,130,130,.35)';c.fillRect(420,120,260,56);pen(c,'燈不要全開',430,430,32,'#5a6b62',{family:'cursive'});}),1.14,.70,91.05,1.78,4.747,0,{name:'Lounge203_Board'});
  k.box('oak',91.05,1.395,4.77,.80,.014,.06,0xffffff,{r:.004});for(let i=0;i<3;i++)k.rod('plastic',90.82+i*.16,1.412,4.775,.008,.008,.12,[brick,0x2f5a73,ink][i],{rz:H,seg:10});
  // On the low table and round it.
  mug(k,83.77,.438,6.50,0x6b8a86);paperStack(k,83.45,.438,6.74,3,.4);k.turned('enamel',83.67,.438,6.76,[[0,.006],[.05,.006],[.064,.026],[.058,.026],[.047,.012],[0,.012]],0x5f7f86,20);
  k.box('cloth',84.20,.53,7.62,.40,.36,.13,wine,{r:.05,rx:-.35,ry:.1});k.box('cloth',82.95,.53,7.62,.38,.34,.12,0x8a7a4b,{r:.05,rx:-.32,ry:-.12});
  // On the record cabinet, what somebody reads on the sofa, beside the keys of the second computer; empty cups by the stove.
  k.box('plastic',85.42,.462,6.40,.17,.016,.24,0x35556a,{r:.003,ry:.5});mug(k,92.18,.775,12.02,0x7a5a4a);paperStack(k,92.26,.775,9.92,4,.2);
  noodleCup(k,89.25,.896,12.02);noodleCup(k,89.35,.896,12.14,0x55786d);
  for(let i=0;i<3;i++)k.turned('plastic',89.21+i*.08,.896,12.30,[[0,0],[.030,0],[.032,.15],[.014,.19],[.012,.21],[0,.21]],[0x9fb6b4,0x7f9aa0,0xb6a78a][i],14);
  k.done?.();
}
