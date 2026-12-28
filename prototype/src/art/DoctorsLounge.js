// DoctorsLounge.js - second campus, second floor, 203: where the doctors of both houses sit between two calls. Right of
// the lifts, and as far as the outer wall. One could live in it, and the plan is the one its residents drew: left of the
// entrance two computers along the wall, then sofas round a television and a video game; behind a wall with a door of
// its own the bedroom, three beds with their heads to the north and the board on which whoever sleeps writes his whole
// name. Right of the entrance a table to eat at, along the south wall a small kitchen with an induction plate and a
// sink, and next to it the billiard table the first class of residents paid for. The far corner is the bath, with one
// door to the billiard table and one to the bedroom: two basins, two toilets, and behind a door of glass a shower.
// What answers: RoomMoments.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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
/** The billiard table: middle, half the cloth across and along, how high the cloth lies, and how much smaller all of it is
    than a table for a match. */
export const POOL=Object.freeze({x:84.95,z:10.90,half:Object.freeze([.56,1.12]),y:.815,scale:.92});
/** Between the sofas: the low table. */
const LOUNGE=Object.freeze({x:83.05,z:6.12});
/** The bath: its west and its front wall with a door in each, the wall of the shower with its door, the line of the two
    toilets, their edges and doors, and the middle of the shower. */
export const BATH=Object.freeze({west:86.45,front:8.45,split:90.72,line:10.35,back:12.39,door:9.25,toBeds:90.03,between:9.62,edges:Object.freeze([86.45,88.60,90.72]),
  doors:Object.freeze([87.05,90.10]),wide:.95,pans:Object.freeze([88.52,88.68]),basins:Object.freeze([88.06,88.86]),showers:Object.freeze([91.73])});
/** Three beds side by side, heads to the north wall, and the wall with the door that makes a bedroom of them. */
export const BEDS=Object.freeze({x:Object.freeze([87.85,89.50,92.0]),z:5.80,wall:86.45,door:7.79});
/** The crates that serve as bedside tables: between the first two beds, and at the third. */
const CRATES=Object.freeze([88.675,91.19]);
/** Where the wet coat hangs: on the wall of the bedroom, beside the sofa. */
export const COAT=Object.freeze({x:86.37,z:5.86});
const BALLS=[0xd9b13a,0x2f4d8c,0xa8392c,0x4b3a78,0xc4682a,0x2d6a4a,0x6e2430,0xcf9f2e];

const poolTable=s=>{
  const [a,b]=POOL.half,y=POOL.y;
  s.of('wood');for(const x of [-a+.02,a-.02])for(const z of [-b+.05,0,b-.05]){s.lathe(x,0,z,[[.062,0],[.074,.03],[.052,.08],[.060,.30],[.088,.42],[.078,.50],[.095,.60]],walnut,undefined,12);}
  s.rounded(0,.70,0,2*a+.20,.20,2*b+.20,.020,walnut);for(const e of [-1,1]){s.rounded(e*(a+.085),y+.012,0,.15,.050,2*b+.30,.016,oak);s.rounded(0,y+.012,e*(b+.085),2*a+.30,.050,.15,.016,oak);}
  s.of('cloth');s.box(0,y-.012,0,2*a+.02,.022,2*b+.02,0x2f6650);for(const e of [-1,1]){for(const k of [-.5,.5])s.rounded(e*(a-.018),y+.010,k*b,.045,.034,b-.16,.012,0x2a5b47);s.rounded(0,y+.010,e*(b-.018),2*a-.18,.034,.045,.012,0x2a5b47);}
  // Six pockets, their nets, and the marks one aims by.
  for(const x of [-1,1])for(const z of [-1,0,1]){s.of('rubber');s.cylinder(x*(a+(z?-.004:.022)),y+.006,z*(b-.004),.052,.052,.018,0x0e1412,0,0,12);s.of('cloth');s.lathe(x*(a+.03),y-.20,z*(b+.012),[[.012,0],[.048,.05],[.056,.18]],0x4a4335,undefined,12);}
  s.of('metal');for(const e of [-1,1])for(const k of [-.75,-.5,-.25,.25,.5,.75])s.cylinder(e*(a+.085),y+.0385,k*b,.007,.007,.002,cream,0,0,6);s.of('plain');s.cylinder(0,y+.0005,-b/2,.012,.012,.002,0xd8d2be,0,0,10);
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
/** The kitchen, 2.8 m long and facing +Z: cupboards, an induction plate for two pans with a hood over it, a sink with its
    rack. */
export const STOVE=Object.freeze({x:80.57,z:12.08,ring:.125,top:.9275});
const KITCHEN=81.56,FLAME=KITCHEN-STOVE.x;
const kitchenette=s=>{
  const w=2.8,g=0x64796f,sink=-.72,n=5;
  s.of('rubber');s.box(0,.045,-.02,w-.04,.09,.46,0x1f2524);s.of('paint');s.box(0,.47,-.01,w,.77,.52,g);
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;s.of('paint');if(i===2)for(let k=0;k<3;k++){s.rounded(x,.235+k*.235,.258,w/n-.018,.222,.018,.006,0x718579);s.of('metal');s.tube([[x-.07,.255+k*.235,.268],[x-.07,.255+k*.235,.29],[x+.07,.255+k*.235,.29],[x+.07,.255+k*.235,.268]],.005,chrome,4);s.of('paint');}
    else{s.rounded(x,.47,.258,w/n-.018,.70,.018,.006,0x718579);s.of('metal');s.cylinder(x+(i%2?-1:1)*.19,.72,.275,.012,.012,.022,chrome,H,0,12);}}
  // The top with its raised edge, white tiles behind it, higher where it spits.
  s.of('plain');s.rounded(0,.876,.005,w+.03,.036,.585,.008,0xb7b2a0);s.of('paint');s.box(0,1.035,-.281,w,.29,.012,0xc3c6ba);s.box(FLAME,1.36,-.281,.66,.38,.012,0xc3c6ba);s.of('plain');for(let i=1;i<14;i++)s.box(-w/2+i*w/14,1.035,-.2745,.004,.29,.001,0x7d877d);for(let i=0;i<=4;i++)s.box(FLAME-.30+i*.15,1.36,-.2745,.004,.38,.001,0x7d877d);for(const y of [1.035,1.18])s.box(0,y,-.2745,w,.004,.001,0x7d877d);for(const y of [1.33,1.47])s.box(FLAME,y,-.2745,.66,.004,.001,0x7d877d);
  // Sink, tap, a rack with two plates and two cups; the board, the block with the knives.
  s.of('metal');s.rounded(sink,.897,.02,.58,.010,.44,.004,steel);s.of('plain');s.box(sink,.9035,.03,.46,.002,.32,0x37433f);s.of('metal');s.cylinder(sink,.9048,.03,.028,.028,.002,chrome,0,0,10);s.tube([[sink,.90,-.20],[sink,1.12,-.20],[sink,1.16,-.12],[sink,1.10,-.02]],.012,chrome,8);for(const e of [-1,1]){s.cylinder(sink+e*.10,.925,-.20,.014,.018,.05,chrome,0,0,12);s.box(sink+e*.10,.955,-.20,.055,.010,.012,chrome);}
  s.box(sink+.47,.905,.01,.32,.008,.36,steel);for(let i=0;i<6;i++)s.tube([[sink+.34+i*.053,.91,-.13],[sink+.34+i*.053,.985,-.10],[sink+.34+i*.053,.985,.12],[sink+.34+i*.053,.91,.15]],.0028,chrome,4);s.of('paint');for(const i of [0,1,2])s.cylinder(sink+.38+i*.055,1.01,-.01,.105,.105,.008,[0xd9d4c2,0x8fa7a0,0xd9d4c2][i],0,H-.16,16);for(const z of [-.05,.07])s.lathe(sink+.58,.912,z,[[.036,0],[.030,.07],[0,.075]],z<0?wine:0x6b8a86,undefined,10);
  s.of('wood');s.block(.29,.906,.07,.22,.020,.30,.006,0xa98a60,0,.05);s.of('plain');for(let i=0;i<5;i++)s.cylinder(.24+i*.022,.921,.09-.01*(i%2),.009,.009,.012,i%2?0x7f9a58:0xc9cfa6,0,0,8);s.of('wood');s.block(.28,1.00,-.19,.12,.20,.10,.012,walnut,-.12);s.of('rubber');for(const x of [.245,.28])s.block(x,1.13,-.165,.018,.075,.022,.004,0x171c1b,-.12);
  // The induction plate, let into the top: black glass, two rings, the row of marks one touches, its cable to the wall.
  const e_=STOVE.ring,top=STOVE.top;s.of('metal');s.rounded(FLAME,.905,.01,.60,.026,.38,.008,0x9aa39d);s.of('lamp');s.of('plain');s.rounded(FLAME,.918,.01,.575,.016,.355,.006,0x0f1514);
  for(const e of [-1,1]){const x=FLAME+e*e_;for(const [r,c] of [[.098,0x6e7a75],[.060,0x4a5552]])s.lathe(x,.9262,-.01,[[r,0],[r,.0006],[r-.004,.0006],[r-.004,0]],c,undefined,24);s.box(x,.9266,.150,.050,.0008,.004,0x8a9590);for(const k of [-.045,.045])s.cylinder(x+k,.9266,.150,.007,.007,.0008,0x8a9590,0,0,10);}
  s.cylinder(FLAME,.9266,.150,.009,.009,.0008,0xb34a34,0,0,10);
  s.of('metal');s.lathe(FLAME+e_,top,0,[[.072,0],[.082,.010],[.084,.080],[.089,.085]],0xa9a294,undefined,18);s.lathe(FLAME+e_,top+.085,0,[[.089,0],[.075,.013],[0,.023]],0xa9a294,undefined,18);s.of('rubber');s.cylinder(FLAME+e_,top+.118,0,.013,.009,.020,0x151b1b,0,0,12);s.rounded(FLAME+e_,top+.066,.145,.020,.016,.13,.006,0x151b1b);
  s.of('rubber');s.tube([[FLAME-.26,.915,-.16],[FLAME-.36,.915,-.20],[FLAME-.36,1.10,-.268]],.006,0x23292a,6);s.of('plain');s.rounded(FLAME-.36,1.12,-.270,.075,.075,.014,.006,cream);
  s.of();
};
/** Over the plate: the hood and its pipe. Nobody bumps into it. */
const kitchenHood=s=>{s.of('metal');s.rounded(0,1.70,-.06,.56,.10,.42,.012,0x8c968f);s.box(0,1.648,-.06,.50,.006,.34,0x3b4542);for(let i=0;i<5;i++)s.box(-.18+i*.09,1.644,-.06,.012,.004,.32,0x6e7a75);s.cylinder(0,2.42,-.16,.065,.065,1.34,0x87918b,0,0,18);s.box(0,1.71,.152,.16,.026,.004,0x2b3431);s.of();};
/** The rail under it, with a ladle and a cloth. */
const utensils=s=>{s.of('metal');s.cylinder(0,0,0,.005,.005,.50,chrome,H,H,8);s.of('metal');s.cylinder(-.18,-.13,.006,.004,.005,.24,chrome,0,0,8);s.oval(-.18,-.27,.012,.034,.018,.034,steel);s.cylinder(-.07,-.12,.006,.004,.005,.22,chrome,0,0,8);s.box(-.07,-.26,.008,.06,.08,.003,steel);s.of('cloth');s.drape(.13,.002,.008,.18,-.28,2,.012,0x9c4a3c,.9);s.of();};
/** Beside the stove, within reach of whoever cooks: five shelves without a gap on them. Looks to +Z, its back at z 0. */
export const SPICES=Object.freeze({wide:.94,tall:1.78,rows:Object.freeze([['醬油','烏醋','米酒','麻油'],['辣椒醬','豆瓣醬','沙茶','豆腐乳'],['鹽','糖','胡椒','五香','八角'],['沙拉油','太白粉','味精','麵線']])});
const spiceRack=s=>{
  const {wide:w,tall:h}=SPICES,d=.25;s.of('wood');for(const e of [-1,1])s.box(e*(w/2-.014),h/2,d/2,.028,h,d,walnut);s.box(0,h/2,.008,w-.05,h-.02,.012,0x5c4029);s.box(0,h-.012,d/2,w,.024,d+.01,walnut);
  const shelf=[.10,.52,.86,1.16,1.46];for(const y of shelf){s.box(0,y-.012,d/2,w-.056,.022,d-.012,oak);s.box(0,y+.022,d-.012,w-.056,.030,.010,walnut);}
  // a bottle: glass, a paper round it, a cap; a jar; a tin
  const bottle=(x,y,z,r,t,c,paper,cap)=>{s.of('paint');s.lathe(x,y,z,[[r*.92,0],[r,.012],[r,t*.62],[r*.42,t*.80],[r*.40,t*.94]],c,undefined,7);s.of('plain');s.cylinder(x,y+t*.34,z,r*1.05,r*1.05,t*.30,paper,0,0,7);s.cylinder(x,y+t*.965,z,r*.46,r*.46,t*.07,cap,0,0,7);};
  const jar=(x,y,z,r,t,c,paper,cap)=>{s.of('paint');s.cylinder(x,y+t*.43,z,r,r*.96,t*.86,c,0,0,8);s.of('plain');s.cylinder(x,y+t*.42,z,r*1.05,r*1.03,t*.44,paper,0,0,7);s.cylinder(x,y+t*.93,z,r*1.02,r*1.02,t*.14,cap,0,0,8);};
  const soy=0x24130e,red=0xa33425,gold=0xc79a3c,green=0x5d7f58;
  // top: what is poured
  const pour=[[soy,0xc8b98a,red],[soy,0xb8402e,0x23292a],[0x1d1613,0xd9cfae,green],[0x2c1a12,0xc79a3c,red],[0x9fb39a,0xc23b2c,0xd9d4c2],[0x9fb39a,0xc23b2c,0xd9d4c2],[0x6b3d18,0xd8b04a,red],[0x7a4a1c,0xc8b98a,gold],[0xbfa04e,0x35524a,gold]];
  pour.forEach(([c,p,k],i)=>bottle(-.385+i*.0965,shelf[4],.105+.045*(i%2),.036+.003*(i%3),.235+.022*((i*2)%3),c,p,k));
  // what is spooned: jars, two deep
  for(let i=0;i<8;i++)jar(-.375+i*.107,shelf[3],.150,.043,.110+.012*(i%3),[0x8e2a1c,0x6b3a1e,0xa8641f,0xb9a06a][i%4],[0xd9cfae,0xc79a3c,0xcfd6cc][i%3],[red,gold,0x23292a,green][i%4]);s.of('plain');for(let i=0;i<7;i++){s.box(-.32+i*.107,shelf[3]+.075,.060,.080,.150,.070,[0x7a2a1a,0x5a3a22,0x93561d][i%3]);s.box(-.32+i*.107,shelf[3]+.158,.060,.078,.016,.068,[gold,red][i%2]);}
  // what is pinched: small ones in a row, before them salt and sugar in glass
  for(let i=0;i<11;i++){const x=-.395+i*.079,y=shelf[2],c=[0xb08a55,0x4a3424,0xc7a25a,0x7a3b22,0x8f8a6a][i%5];s.of('plain');s.box(x,y+.060,.055,.056,.120,.056,c);s.box(x,y+.065,.0835,.050,.050,.002,[0xe2dcc6,0xd2b36a,0xc8d0c4][i%3]);s.box(x,y+.129,.055,.052,.018,.052,[0x23292a,red,green,0x8a9290][i%4]);}for(const [i,c] of [0xe8e6dc,0xe6e0cc,0x5a4632,0xb98a52,0x8a3b26,0x6a5a3a].entries())jar(-.35+i*.14,shelf[2],.160,.050,.120,c,0xe2dcc6,0x8a9290);
  // what comes in bags and tins, and the big oil at the bottom
  s.of('plain');for(const [x,c,k] of [[-.36,0xe3dfd0,red],[-.20,0xd8c79a,green],[-.04,0xe3dfd0,0x35524a],[.12,0xc9b27a,red]]){s.rounded(x,shelf[1]+.115,.12,.135,.23,.10,.022,c);s.box(x,shelf[1]+.13,.1715,.100,.085,.002,k);s.box(x,shelf[1]+.235,.12,.13,.012,.060,k);}for(let i=0;i<3;i++)for(let k=0;k<2;k++)jar(.24+i*.088,shelf[1]+k*.118,.125,.039,.112,0xa9a294,[0xb8402e,0x35524a,0xc79a3c][(i+k)%3],0xb4bcb6);
  for(const [x,c,p] of [[-.33,0xc79a3c,0x35524a],[-.16,0xb98a32,0xb8402e]]){s.of('paint');s.rounded(x,shelf[0]+.165,.12,.145,.33,.150,.020,c);s.of('plain');s.box(x,shelf[0]+.16,.1965,.110,.15,.002,p);s.cylinder(x+.03,shelf[0]+.35,.12,.020,.020,.035,red,0,0,10);}bottle(.0,shelf[0],.12,.058,.36,0x24130e,0xc8b98a,red);bottle(.13,shelf[0],.12,.058,.36,0x9fb39a,0xc23b2c,0xd9d4c2);
  s.of('wood');s.box(.315,shelf[0]+.07,.12,.22,.13,.19,0xa98a60);s.of('plain');for(let i=0;i<6;i++)s.box(.245+(i%3)*.068,shelf[0]+.145+.02*(i>2),.08+.075*(i>2?1:0),.052,.044,.052,i%2?0xd9d2bc:0xc9a06a);
  // a string of dried chillies from the side
  s.of('cloth');s.tube([[w/2+.004,1.58,.17],[w/2+.012,1.28,.17]],.003,0x8a7a58,2);for(let i=0;i<9;i++)s.box(w/2+.020,1.55-i*.030,.17+.014*(i%2?1:-1),.012,.050,.012,i%3?0x9c2f1f:0x7d2418,.5*(i%2?1:-1),0);s.of();
};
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
  s.of('paint');s.lathe(0,0,.36,[[.13,0],[.15,.02],[.12,.10],[.13,.22],[.19,.36],[.205,.40],[.19,.415],[.0,.40]],0xd3d6cf,undefined,18);s.rounded(0,.24,.17,.24,.34,.26,.04,0xd3d6cf);s.rounded(0,.66,.095,.42,.40,.17,.025,0xd3d6cf);s.rounded(0,.875,.095,.45,.035,.19,.012,0xe0e2db);s.of('metal');s.cylinder(0,.898,.095,.026,.026,.012,chrome,0,0,10);
  s.of('plain');s.lathe(0,.412,.37,[[.196,0],[.196,.016],[.165,.030],[.134,.016],[.134,0]],0xe0e2db,undefined,20);s.block(0,.60,.21,.36,.40,.022,.03,0xe0e2db,-.12);s.cylinder(.34,.76,.07,.052,.052,.11,cream,0,H,10);s.of('metal');s.box(.34,.83,.05,.14,.012,.09,steel);s.of();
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

/** What stands on the shelves, written along their edges: one sheet, cut into strips. */
function spiceLabels(w,x,z){
  const rows=SPICES.rows,sheet=w.paper(plate(900,216,(c,w0,h0)=>rows.forEach((row,i)=>row.forEach((word,k)=>pen(c,word,w0*(k+.5)/row.length,40+i*54,38,'#4a2f20',{align:'center',family:'serif'}))),'#e2d6b6'),.84,.050,x,0,z,H,{name:'WingPaper'});
  const strips=[1.482,1.182,.882,.542].map((y,i)=>{const g=new THREE.PlaneGeometry(.84,.036),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,1-(i+1-uv.getY(k))/4);g.translate(0,y,0);return g;});
  sheet.geometry.dispose();sheet.geometry=mergeGeometries(strips);sheet.name='WingPaper_Spices';
}
export function doctorsLounge(zone){
  const {west,front,split,line,back,door,toBeds,between,edges,doors,wide,pans,basins,showers}=BATH,{x:bx,z:bz,wall:bedroom,door:toBed}=BEDS,south=front-.08,out=west-.08,{x:lx,z:lz}=LOUNGE;
  addWing(zone,{id:'s2_lounge',name:'醫師交誼廳',code:'203',rect:[80.11,4.72,92.68,12.39],shared:['west'],openings:[{axis:'z',at:80,center:8.5,width:1.4,kind:'wood',hinge:1}],sign:{title:'203　醫師交誼廳',width:1.75},
    dado:0x5a4636,point:[81.9,1.7,8.0],cells:[[79.8,4.4,bedroom,8.41],[bedroom,4.4,92.9,8.41],[79.8,8.41,west,12.7],[west,8.41,92.9,12.7]],
    lamps:[{x:82.8,z:7.9,y:2.7,color:0xf0d6a6,power:19,reach:9.5},{x:90.8,z:5.4,y:1.35,color:0xffc081,power:6.5,reach:5.2},{x:POOL.x,z:POOL.z,y:1.95,color:0xffdf9e,power:9,reach:6},{x:90.4,z:9.7,y:2.55,color:0xf2e8cf,power:24,reach:7.5}],
    // Three of the rooms next door and one of the hall come over while somebody is in here.
    borrow:['s2_lab','s2_lab','bridge_bay','s2_cold'],tubes:[[82.4,8.9],[88.4,9.4,true],[91.7,10.2]],
    furnish(w){
      const runs={leaf:'slide',title:'衛浴'};
      // Left of the entrance, along the wall: two computers for the orders of the night, and for whoever would rather not
      // sleep.
      for(const [i,z] of [5.42,6.66].entries()){w.put('pc-desk',s=>K.desk(s,1.2),80.47,z,H);w.put('computer',computer,80.43,z,H,{y:.775,solid:false,name:'Wing_Computer_'+i});w.put('chair-pc',s=>K.chair(s,0x526b67),81.21,z+(i?.08:-.05),-H+(i?.30:-.12),loose);}
      // In front of the television, round the low table: two sofas, and a game nobody has finished.
      w.put('rug-lounge',rug(3.3,2.6,0x6b3f38,0xa9966c),lx,6.05,0,loose);w.put('television',K.television,lx,5.02,0,{name:'Wing_LoungeTv'});w.put('low-table',lowTable,lx,lz);w.put('nap-crate',crate,lx+1.03,5.06);w.put('game-box',gameBox,lx+1.03,5.06,0,{y:.527,solid:false,name:'Wing_GameBox'});
      w.put('sofa-lounge',s=>sofa(s,3,hide),lx,7.0,P,{name:'Wing_LoungeSofa'});w.put('sofa-lounge-2',s=>sofa(s,2,moss),lx+1.70,6.40,-H,{name:'Wing_LoungeSofa'});w.put('floor-lamp',floorLamp,lx-1.05,4.96);
      // The bedroom: a wall and a door, three beds with their heads to the north, a crate with a lamp next to them. Between
      // the second and the third the way to the bath stays free.
      w.wall(bedroom,4.72,bedroom,south,{gap:[toBed,.95],kind:'wood',title:'臥室'});for(const [i,x] of bx.entries())w.put('suite-bed',bed,x,bz,H,{name:i?'Wing_SuiteBed':'Wing_NapBed'});for(const x of CRATES)w.put('nap-crate',crate,x,5.02);
      w.put('bookcase-lounge',s=>K.bookcase(s,1.35,false,53),bedroom+.27,5.62,H);w.put('paper-rack',paperRack,91.95,south-.17,P,{scale:.8});nightWindow(w,1.2,1.05,92.655,7.05,-H,42,true);
      // The bath. Two basins along the wall, behind each of two doors a toilet, back to back, at the side, so that one can
      // turn round;
      // behind glass a shower one can walk about in, with a cupboard for the towels. The toilets are open at the top; all
      // doors run into the wall.
      w.wall(west,front,92.68,front,{gap:[toBeds,wide],kind:'wood',...runs});w.wall(west,south,west,back,{gap:[door,wide],kind:'wood',...runs});w.wall(split,front,split,back,{gap:[between,wide],kind:'glass',thick:.12,...runs,title:'淋浴間'});
      doors.forEach((x,i)=>w.wall(edges[i]+(i?0:.08),line,edges[i+1]-(i?.06:0),line,{gap:[x,wide],kind:'wood',thick:.10,tall:2.35,...runs,title:'廁所'}));w.wall(edges[1],line,edges[1],back,{thick:.10,tall:2.35});
      const tiled=(long,x,z,yaw,high=1.9)=>w.put('tiled-203-'+long.toFixed(2)+'-'+high,s=>tiledWall(s,long,high,.30),x,z,yaw,loose),deep=(line+.05+back)/2;
      for(const x of [87.54,89.66,91.73])tiled(1.85,x,12.335,P);for(const x of [88.705,90.835])tiled(1.85,x,deep,H);for(const x of [88.495,92.625])tiled(1.85,x,deep,-H);
      for(const [i,x] of pans.entries())w.put('pan',pan,x,11.55,i?H:-H);
      for(const [i,x] of basins.entries())w.put('home-basin',homeBasin,x,front+.145,0,{solid:true,...(i?{}:{name:'Wing_SuiteBasin'})});w.put('bin',K.binSmall,89.34,8.72,0,loose);
      for(const x of showers){w.put('shower-place',showerPlace,x,12.33,P,{solid:false,scale:1.18});w.put('shower-caddy',caddy,x+.72,12.325,P,{y:1.05,solid:false});w.put('bath-mat',bathMat,x,10.45,H,loose);}
      w.put('towel-row-10',towelRow(1.0),92.595,9.75,-H,{y:1.62,solid:false});w.put('stool',K.stool,92.40,10.74);
      w.paper(plate(300,150,(c,w0)=>pen(c,'衛　浴',w0/2,100,72,'#3a4a44',{align:'center',family:'serif'}),'#d9d2b8'),.30,.15,out-.005,2.56,door,-H,{name:'Lounge203_Bath'});
      // The billiard table, its lamp and its cues.
      w.put('pool-table',poolTable,POOL.x,POOL.z,0,{name:'Wing_PoolTable',scale:POOL.scale});w.put('bar-lamp',barLamp,POOL.x,POOL.z,0,{y:2.30,solid:false,name:'Wing_BarLamp'});w.put('cue-rack',cueRack,POOL.x,12.325,P,{solid:false,name:'Wing_CueRack'});
      // Right of the entrance the table: whoever cannot sleep eats next to the kitchen.
      w.put('day-table',K.dayTable,82.6,10.36);w.put('lounge-supper',supper,82.6,10.36,.2,{y:.742,solid:false});for(const [x,z,yaw,tone] of [[82.55,9.38,.08,0x5a4632],[81.62,10.40,H+.12,0x526b67]])w.put('chair-'+tone,s=>K.chair(s,tone),x,z,yaw);
      // Letters beside the entrance; what is wet on the wall of the bedroom.
      w.put('pigeonholes',pigeonholes,80.195,10.02,H,{name:'Wing_Pigeonholes',scale:.86,y:.20});w.put('coat-rail-duty',coatRail,COAT.x-.005,COAT.z,-H,loose);
      // Along the south wall the kitchen, and round the corner everything one seasons with.
      w.put('kitchenette',kitchenette,KITCHEN,12.09,P,{name:'Wing_Kitchenette'});w.put('kitchen-hood',kitchenHood,STOVE.x,12.09,P,loose);w.put('utensils',utensils,STOVE.x,12.335,P,{y:1.545,solid:false});w.put('fridge',K.fridge,83.46,12.02,P);
      w.put('spice-rack',spiceRack,80.115,11.22,H,{name:'Wing_SpiceRack'});spiceLabels(w,80.115+.252,11.22);nightWindow(w,1.2,1.05,82.28,12.365,P,41,false);
      w.paper(plate(560,420,(c,W)=>{c.fillStyle='#4a2f20';c.fillRect(0,0,W,66);pen(c,'交誼廳公約',W/2,48,40,'#efe4c2',{align:'center',family:'serif'});['一、球桿放回架上','二、電視十二點關','三、借躺寫全名','四、有人叫，就去'].forEach((t,i)=>pen(c,t,46,128+i*72,38,'#3a3a30'));},'#e2d6b6'),.80,.60,81.35,1.92,4.742,0,{name:'Lounge203_Rules'});
      w.paper(plate(520,340,(c,W)=>{pen(c,'撞球　本月積分',W/2,54,36,'#7a3328',{align:'center',family:'serif'});for(let i=0;i<4;i++){c.strokeStyle='#a99a78';c.beginPath();c.moveTo(30,84+i*62);c.lineTo(W-30,84+i*62);c.stroke();}[['內科','七'],['外科','五'],['','十二']].forEach(([a,b],i)=>{pen(c,a,54,130+i*62,34,'#34403b',{family:'cursive'});pen(c,b,380,130+i*62,34,i===2?'#a03c2c':'#34403b',{family:'cursive'});});pen(c,'最後那一格，誰寫的？',54,318,26,'#28536a',{family:'cursive'});}),.62,.405,85.92,1.74,12.378,P,{name:'Lounge203_Score'});
      w.put('lounge-clock',clock,80.115,7.42,H,{y:2.10,solid:false,name:'Wing_LoungeClock'});
      framed(zone,'patrol-ridge',{x:89.05,y:1.92,z:4.735,w:1.7,h:.85,name:'Lounge203_Ridge'});framed(zone,'night-prints',{x:80.125,y:1.90,z:5.42,yaw:H,w:.62,h:.62,cell:[2,2,3],name:'Lounge203_Print'});framed(zone,'night-prints',{x:80.125,y:1.92,z:6.58,yaw:H,w:.82,h:.82,cell:[2,2,1],name:'Lounge203_Print'});
      lived(zone,w.group);
    }});
  zone.wings.at(-1).bias=0;
}
/** The small things: whoever was here a moment ago. */
function lived(zone,parent){
  const k=new Fitted(zone,{name:'Lounge203_Lived',x:0,z:0,yaw:0,parent});
  // First bed: a blanket that was thrown back, a pillow, shoes that stand where they fell. The second is made; in the
  // third somebody has left in a hurry.
  const [one,two,three]=BEDS.x,head=BEDS.z-.66;
  thrownBlanket(k,one-.02,.49,5.72,.98,.98,0x77858c,{hang:.26,side:-1});k.box('cloth',one+.02,.545,head,.52,.12,.34,white,{r:.05,ry:.10});slippers(k,one-.70,6.62,.5);
  k.box('cloth',two,.515,6.02,.84,.05,1.30,0x6f7f6a,{r:.02});k.box('cloth',two,.545,head,.56,.12,.34,white,{r:.05});thrownBlanket(k,three-.04,.49,5.60,.96,1.02,0x8a6f5a,{hang:.24,side:-1});k.box('cloth',three-.06,.55,head+.04,.50,.12,.36,white,{r:.05,ry:-.22,rz:.06});
  for(const [x,cup] of [[CRATES[0],brick],[CRATES[1],0x5f7f86]])k.at(x,.527,5.02,0,s=>{tableLamp(s,-.02,0,-.08,0x8a5a3a);s.rod('enamel',-.10,.063,.10,.052,.052,.045,cup,{rx:H});s.rod('plastic',-.10,.063,.1245,.045,.045,.003,cream,{rx:H});for(const a of [-1,1])s.rod('steel',-.10+a*.033,.125,.10,.017,.017,.012,0xffffff,{rz:a*.5});s.box('plastic',-.10,.078,.127,.003,.03,.001,ink,{r:.0002});s.box('plastic',-.088,.061,.127,.022,.003,.001,ink,{r:.0002});});
  k.sheet(written(420,170,(c,w,h)=>{aged(c,w,h,'#e6dcb8');pen(c,'有人在睡',w/2,74,54,'#7a3328',{align:'center',family:'serif'});pen(c,'過橋回來的人請輕聲',w/2,132,28,'#3a4a44',{align:'center'});}),.36,.146,BEDS.wall-.087,1.45,7.06,-H,{roll:.03,name:'Lounge203_Sleeper'});
  // Whoever is awake writes it on the board.
  k.box('oak',91.05,1.78,4.732,1.22,.78,.026,0xffffff,{r:.006});
  k.sheet(written(768,480,(c,w,h)=>{c.fillStyle='#dfe0d6';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(90,110,120,.05)';c.fillRect((i*97)%w,(i*53)%h,150,14);}
    pen(c,'誰在睡　寫全名',34,66,40,'#7a3328');[['值班醫師','？'],['值班醫師','？'],['','寫職稱叫不到人']].forEach(([a,b],i)=>{pen(c,a,40,150+i*78,36,'#2f5a73',{family:'cursive'});pen(c,b,i===2?40:220,150+i*78,36,'#2f5a73',{family:'cursive'});});
    c.fillStyle='rgba(120,130,130,.35)';c.fillRect(420,120,260,56);pen(c,'燈不要全開',430,430,32,'#5a6b62',{family:'cursive'});}),1.14,.70,91.05,1.78,4.747,0,{name:'Lounge203_Board'});
  k.box('oak',91.05,1.395,4.77,.80,.014,.06,0xffffff,{r:.004});for(let i=0;i<3;i++)k.rod('plastic',90.82+i*.16,1.412,4.775,.008,.008,.12,[brick,0x2f5a73,ink][i],{rz:H,seg:10});
  // By the computers noodles and orders nobody has filed; on the low table and round it a cup, a bowl, cushions, a book.
  noodleCup(k,80.58,.775,6.17,0x55786d);paperStack(k,80.52,.775,7.05,4,.2);const {x:lx,z:lz}=LOUNGE;
  mug(k,lx+.17,.438,lz-.12,0x6b8a86);paperStack(k,lx-.15,.438,lz+.12,3,.4);k.turned('enamel',lx+.07,.438,lz+.14,[[0,.006],[.05,.006],[.064,.026],[.058,.026],[.047,.012],[0,.012]],0x5f7f86,20);
  k.box('cloth',lx+.60,.53,6.88,.40,.36,.13,wine,{r:.05,rx:-.35,ry:.1});k.box('cloth',lx-.65,.53,6.88,.38,.34,.12,0x8a7a4b,{r:.05,rx:-.32,ry:-.12});
  k.box('plastic',lx+1.64,.462,6.08,.17,.016,.24,0x35556a,{r:.003,ry:.5});
  k.done?.();
}
