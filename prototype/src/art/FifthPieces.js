// FifthPieces.js - furniture of the fifth floor of the first campus that no other floor has: lockers for people, the desk
// one is received at, the scale for a wheelchair, the machine under its dust sheet, the flap for soiled linen.
import * as K from './WingKit.js';
import {linens,mug,papers} from './FinishPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,brass,rubber}=K.C;
const GREEN=0x4d6a5a;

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
/** A slip pad of what was handed out, its top sheet a piece of its own. */
export const slipBoard=s=>{s.of('wood');s.box(0,0,.008,.46,.62,.016,walnut);s.of('metal');s.box(0,.275,.022,.16,.05,.014,chrome);s.of('plain');s.box(0,-.02,.018,.40,.52,.004,0xd8d0b4);for(let i=0;i<8;i++)s.box(-.02,.18-i*.055,.021,.30,.004,.001,0x6d6654);s.of();};
export const slipLeaf=s=>{s.of('plain');s.box(0,-.26,0,.40,.52,.002,0xe6dfc8);for(let i=0;i<8;i++){s.box(-.06,-.08-i*.052,.0016,.20,.005,.0006,i===4?0x8d3b30:0x59503f);s.box(.13,-.08-i*.052,.0016,.03,.010,.0006,0x59503f);}s.of();};
