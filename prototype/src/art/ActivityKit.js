// ActivityKit.js - furniture of the kitchen, the therapy rooms, the covered court, the roof
// garden and the Muslim prayer room. Same rules as WingKit.js: one merged mesh a piece, origin
// on the floor, front towards +Z, metres.
import {C} from './WingKit.js';
import {potted,treeLeaf} from './Greenery.js';

const {enamel,pale,cream,bone,oak,walnut,lip,brass,steel,chrome,iron,dark,red,wine,blue,navy,linen,mustard,rubber,white,leaf,rust}=C;
const Q=Math.PI/2,rnd=n=>{const v=Math.sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v);};
const legs=(s,w,d,h,t,c)=>{for(const x of [-1,1])for(const z of [-1,1])s.box(x*(w/2-t/2),h/2,z*(d/2-t/2),t,h,t,c);};

// ---- the kitchen ------------------------------------------------------------------------------------
/** A tilting soup kettle on its two posts. */
export const kettle=s=>{
  s.of('metal');for(const x of [-.56,.56]){s.box(x,.52,0,.12,1.04,.30,steel);s.cylinder(x*.86,.98,0,.05,.05,.12,chrome,0,Q);}
  s.lathe(0,.42,0,[[0,0],[.20,.02],[.36,.13],[.43,.32],[.44,.56],[.47,.58],[.47,.61],[.42,.61],[.41,.34],[.33,.15],[0,.06]],chrome,undefined,28);
  s.cylinder(0,.90,0,.405,.405,.012,0x6d5a3c);s.lathe(0,1.03,-.40,[[.44,0],[.44,.02],[.2,.06],[0,.07]],steel,undefined,24);
  s.ring(.70,.92,0,.15,.014,red,0,Q);s.cylinder(.65,.92,0,.018,.018,.14,chrome,0,Q);s.box(.70,.92,0,.012,.28,.016,red);s.box(.70,.92,0,.012,.016,.28,red);
  s.tube([[-.56,1.02,-.1],[-.56,1.5,-.12],[-.3,1.62,-.12],[-.06,1.52,-.08],[-.06,1.40,-.06]],.016,chrome,12);s.box(-.56,1.02,.12,.05,.05,.12,iron);s.of();
};
/** The hood over the ranges, w metres long. */
export const hood=(s,w=4.4)=>{
  s.of('metal');s.shell(0,2.05,0,[[.62,0],[.62,.16],[.20,.62],[-.42,.62],[-.42,0],[.56,0]],w,steel);s.box(0,2.09,.625,w,.14,.012,chrome);
  for(let i=0;i<Math.round(w/.55);i++){const x=-w/2+.3+i*.55;s.box(x,2.075,.10,.48,.02,.7,0x7d8883);for(let k=0;k<5;k++)s.box(x-.18+k*.09,2.062,.10,.02,.012,.66,iron);}
  s.cylinder(w*.2,2.93,-.1,.2,.2,.54,0x7d8883);s.cylinder(-w*.2,2.93,-.1,.2,.2,.54,0x7d8883);s.of();
};
/** The line the trays are filled on: rollers, a ledge on either side, warming lamps. The trays move, see RoomMoments. */
export const trayLine=(s,w=5)=>{
  s.of('metal');s.box(0,.80,0,w,.06,.62,steel);for(const z of [-.33,.33]){s.box(0,.86,z,w,.09,.03,chrome);s.box(0,.72,z*1.45,w,.03,.24,chrome);}
  for(let i=0;i<=Math.round(w/.12);i++)s.cylinder(-w/2+.06+i*(w-.12)/Math.round(w/.12),.85,0,.021,.021,.60,i%2?0x8d958e:0x9aa29b,Q,0,8);
  for(let i=0;i<4;i++){const x=-w/2+.2+i*(w-.4)/3;for(const z of [-.28,.28])s.box(x,.38,z,.06,.76,.06,steel);s.box(x,.20,0,.05,.05,.52,steel);}
  for(const x of [-w/2+.12,w/2-.12])s.box(x,1.32,-.36,.05,.96,.05,steel);s.box(0,1.80,-.30,w-.1,.05,.20,steel);s.box(0,1.40,-.36,w-.2,.02,.24,chrome);
  for(let i=0;i<5;i++){const x=-w/2+.6+i*(w-1.2)/4;s.lathe(x,1.62,-.20,[[.03,.15],[.05,.13],[.11,0],[.105,0],[.045,.12]],0x5f7a73,undefined,14);s.of('lamp');s.oval(x,1.63,-.20,.045,.035,.045,0xb08a4a);s.of('metal');}
  s.of('paint');for(let i=0;i<9;i++)for(let k=0;k<2+i%3;k++)s.lathe(-w/2+.45+i*.32,1.415+k*.02,-.36,[[.035,0],[.045,.01],[.075,.05],[.071,.05],[.04,.014]],0xc3c0b0,undefined,12);
  s.of('plain');for(let i=0;i<6;i++)s.box(w/2-1.3+i*.17,1.46,-.36,.12,.09,.16,[cream,0x8aa196,0xb09a62][i%3]);s.of();
};
/** One supper on its tray, with the clip for the name standing up at the front. */
export const mealTray=(s,named=true)=>{
  s.of('plain');s.box(0,.008,0,.44,.014,.34,0x3f5750);for(const e of [-1,1]){s.box(e*.22,.018,0,.010,.024,.34,0x3f5750);s.box(0,.018,e*.17,.44,.024,.010,0x3f5750);}
  s.of('paint');s.lathe(-.11,.016,.02,[[.04,0],[.05,.012],[.085,.05],[.081,.05],[.045,.016],[0,.014]],0xc3c0b0,undefined,16);s.lathe(.08,.016,-.05,[[.035,0],[.062,.03],[.058,.03],[0,.010]],0xc3c0b0,undefined,14);
  s.of('metal');s.cylinder(.16,.052,.08,.034,.030,.07,0x9aa29b,0,0,14);s.box(.03,.020,.11,.15,.004,.018,chrome);s.box(-.15,.05,.165,.05,.06,.012,chrome);
  if(named){s.of('plain');s.box(-.15,.10,.166,.13,.08,.002,cream);s.box(-.15,.11,.168,.09,.006,.001,0x4b4a40);s.box(-.15,.09,.168,.06,.005,.001,0x4b4a40);}s.of();
};
/** Hanging ladles, sieves and lids over the middle of the room. */
export const potRack=s=>{
  s.of('metal');for(const x of [-.9,.9])for(const z of [-.22,.22])s.cylinder(x,2.72,z,.007,.007,.96,iron);for(const z of [-.24,.24])s.box(0,2.24,z,2.0,.03,.03,steel);for(const x of [-1,1])s.box(x,2.24,0,.03,.03,.5,steel);
  for(let i=0;i<9;i++){const x=-.84+i*.21,z=i%2?.24:-.24;s.tube([[x,2.24,z],[x,2.19,z],[x+.015,2.17,z]],.005,iron,3);
    if(i%3===0)s.lathe(x,1.80,z,[[0,0],[.09,.02],[.105,.09],[.10,.09],[.085,.03],[0,.012]],steel,undefined,16),s.box(x,2.03,z+.10,.016,.30,.008,steel,0,0,.35);
    else if(i%3===1){s.box(x,2.02,z,.018,.30,.006,chrome);s.oval(x,1.85,z,.055,.035,.055,chrome);}
    else{s.cylinder(x,1.97,z,.13,.13,.014,0x8d958e,Q);s.oval(x,1.97,z+.02,.025,.025,.02,iron);}}
  s.of();
};
export const riceCookers=s=>{
  s.of('metal');s.box(0,.44,0,1.5,.03,.6,steel);s.box(0,.86,0,1.5,.03,.6,steel);for(const x of [-.72,.72])for(const z of [-.27,.27])s.box(x,.44,z,.035,.88,.035,steel);
  for(const x of [-.4,.38]){s.of('paint');s.lathe(x,.88,0,[[.20,0],[.23,.02],[.235,.27],[.20,.30]],bone,undefined,22);s.of('metal');s.lathe(x,1.18,0,[[.215,0],[.20,.03],[.06,.075],[0,.08]],chrome,undefined,22);s.of('rubber');s.box(x,1.28,0,.09,.03,.03,dark);s.box(x,.95,.232,.08,.07,.02,dark);s.of('lamp');s.box(x,.955,.243,.02,.012,.004,red);}
  s.of('cloth');for(let i=0;i<4;i++)s.rounded(-.46+i*.30,.55,.02,.26,.17,.42,.05,i%2?linen:0xa89a78);s.of();
};
/** Two steel leaves in a frame: the goods lift, seen from the kitchen. */
export const goodsLift=s=>{
  s.of('metal');s.box(0,1.18,0,1.62,2.36,.10,iron);for(const e of [-1,1]){s.box(e*.37,1.11,.055,.72,2.14,.03,0x6b746b);s.box(e*.37,1.55,.074,.5,.02,.008,steel);s.box(e*.37,.30,.074,.66,.5,.008,0x59645d);s.box(e*.78,1.18,.07,.08,2.36,.10,0x7d8883);}
  s.box(0,2.32,.07,1.64,.10,.10,0x7d8883);s.box(0,1.11,.074,.012,2.14,.006,dark);s.box(1.0,1.2,.03,.16,.34,.05,steel);s.of('rubber');for(const y of [1.27,1.14])s.cylinder(1.0,y,.062,.03,.03,.02,dark,Q);s.of();
};

// ---- therapy ------------------------------------------------------------------------------------------
export const treadmill=s=>{
  s.of('metal');s.box(0,.11,0,.78,.14,1.75,iron);s.of('rubber');s.box(0,.185,.02,.52,.012,1.62,0x1b201e);for(let i=0;i<9;i++)s.box(0,.193,-.72+i*.18,.50,.003,.012,0x333a38);s.of('metal');for(const e of [-1,1])s.box(e*.33,.20,0,.10,.05,1.70,steel);
  for(const e of [-1,1]){s.tube([[e*.36,.18,-.62],[e*.36,.95,-.74],[e*.36,1.02,-.60],[e*.36,1.02,.12],[e*.36,.90,.20],[e*.36,.20,.24]],.022,chrome,16);}
  s.of('paint');s.box(0,1.16,-.76,.72,.34,.09,0x3f6473,0,0,-.35);s.of('rubber');s.box(0,1.19,-.712,.42,.18,.02,dark,0,0,-.35);s.of('lamp');for(let i=0;i<3;i++)s.box(-.12+i*.12,1.20,-.700,.08,.035,.006,0x6d7a55,0,0,-.35);s.of();
};
export const bicycle=s=>{
  s.of('metal');s.box(0,.05,-.42,.5,.06,.08,iron);s.box(0,.05,.45,.5,.06,.08,iron);s.tube([[0,.07,-.42],[0,.34,-.05],[0,.07,.45]],.03,0x3f6473,8);s.tube([[0,.34,-.05],[0,.92,-.30]],.026,0x3f6473,4);s.tube([[0,.30,.05],[0,1.10,.34],[0,1.18,.30]],.026,0x3f6473,6);
  s.of('rubber');s.shell(0,.92,-.30,[[.14,0],[.12,.05],[-.12,.07],[-.14,.02]],.22,dark);s.of('metal');s.tube([[-.24,1.16,.10],[-.24,1.20,.28],[.24,1.20,.28],[.24,1.16,.10]],.016,chrome,10);
  s.cylinder(0,.36,.33,.23,.23,.05,steel,0,Q,26);s.ring(0,.36,.33,.24,.018,iron,0,Q);s.cylinder(0,.34,-.02,.09,.09,.09,iron,0,Q);for(const e of [-1,1]){s.box(e*.09,.34+e*.07,-.02,.018,.17,.03,chrome);s.of('rubber');s.box(e*.14,.34+e*.15,-.02,.09,.025,.10,dark);s.of('metal');}
  s.box(0,1.30,.32,.20,.13,.04,dark,0,0,-.4);s.of();
};
/** Bed with a frame over it: ropes, pulleys, a sandbag at the end of each. */
export const tractionBed=s=>{
  s.box(0,.32,0,.86,.10,2.02,oak);legs(s,.82,1.96,.28,.07,walnut);s.of('cloth');s.rounded(0,.42,0,.84,.12,2.0,.04,0x2f5561);s.rounded(0,.52,-.76,.60,.10,.34,.04,cream);s.of('metal');
  for(const x of [-.46,.46])for(const z of [-1.0,1.0])s.cylinder(x,1.02,z,.018,.018,2.04,chrome);for(const x of [-.46,.46])s.cylinder(x,2.02,0,.016,.016,2.0,chrome,Q);for(const z of [-1,-.3,.4,1])s.cylinder(0,2.02,z,.016,.016,.92,chrome,0,Q);
  for(const [x,z] of [[-.22,.4],[.22,.4],[0,-.3]]){s.ring(x,1.95,z,.035,.010,iron,0,Q);s.tube([[x,1.92,z-.03],[x,1.10,z-.10]],.004,cream,2);s.tube([[x,1.92,z+.03],[x,1.30,z+.09]],.004,cream,2);s.of('cloth');s.rounded(x,1.22,z+.09,.11,.17,.07,.03,wine);s.rounded(x,1.02,z-.10,.17,.10,.05,.02,0x8fa39a);s.of('metal');}
  s.of();
};
/** A pressure mat to walk along, w long; its plates light up in RoomMoments. */
export const walkway=(s,w=6)=>{
  s.of('rubber');s.box(0,.007,0,w,.014,.92,0x23302e);for(const z of [-.45,.45])s.box(0,.012,z,w,.022,.03,mustard);for(let i=0;i<=Math.round(w/.5);i++)s.box(-w/2+i*.5,.0155,0,.008,.003,.86,0x3d4c48);s.of('metal');s.box(w/2+.14,.40,-.36,.10,.8,.10,steel);s.box(w/2+.14,.84,-.36,.24,.16,.12,enamel);s.of();
};
export const pulleyWall=s=>{
  s.of('wood');s.box(0,1.15,0,.9,2.2,.05,oak);s.of('metal');for(const x of [-.24,.24]){s.ring(x,2.05,.09,.05,.014,iron,0,Q);s.tube([[x,2.05,.14],[x,1.2,.16]],.005,cream,2);s.box(x,1.18,.16,.13,.03,.03,oak);s.tube([[x,2.05,.06],[x,.62,.05]],.005,cream,1);for(let i=0;i<3+(x>0?1:0);i++)s.box(x,.50-i*.06,.06,.16,.045,.06,iron);for(const e of [-.09,.09])s.box(x+e,.98,.045,.012,1.7,.02,chrome);}s.of();
};
/** Table with what hands are taught on: pegs, rings on a bent wire, cones, a lacing board. */
export const handTable=s=>{
  s.rounded(0,.74,0,2.3,.045,1.0,.014,oak);s.box(0,.66,0,2.1,.09,.82,walnut);legs(s,2.16,.86,.70,.07,walnut);
  s.of('wood');s.box(-.75,.775,.12,.46,.03,.32,lip);s.of('paint');for(let i=0;i<20;i++)if(i!==7&&i!==12)s.cylinder(-.93+(i%5)*.09,.815,.0+Math.floor(i/5)*.08,.013,.013,.06,[red,blue,mustard,0x5c7a52][(i*3)%4],0,0,8);
  s.of('metal');s.tube([[-.16,.775,-.2],[-.16,1.06,-.2],[.02,1.16,-.2],[.12,.94,-.2],[.30,1.12,-.2],[.44,.98,-.2],[.44,.775,-.2]],.008,chrome,30);s.of('paint');for(const [x,y,c] of [[-.16,.90,red],[-.16,.94,blue],[.44,.86,mustard]])s.ring(x,y,-.2,.045,.010,c,Q);
  for(let i=0;i<5;i++)s.lathe(.62,.77+i*.055,.18,[[.055,0],[.05,.01],[.022,.13],[0,.135]],[0xb0793a,cream][i%2],undefined,14);for(let i=0;i<3;i++)s.lathe(.80+i*.12,.77,.02+.1*(i%2),[[.055,0],[.05,.01],[.022,.13],[0,.135]],0xb0793a,undefined,14);
  s.of('plain');s.box(.05,.775,.24,.34,.012,.24,0x4b3a33);for(let i=0;i<8;i++)s.cylinder(-.08+(i%4)*.085,.783,.17+Math.floor(i/4)*.14,.010,.010,.003,0x15191a);s.of('cloth');s.tube([[-.08,.788,.17],[.005,.79,.31],[.09,.788,.17],[.175,.79,.31]],.005,white,8);s.of();
};
/** Shallow tray of sand on legs, for writing with a finger. */
export const sandTray=s=>{
  s.rounded(0,.78,0,1.10,.03,.72,.010,oak);for(const x of [-.54,.54])s.box(x,.83,0,.025,.09,.72,walnut);for(const z of [-.35,.35])s.box(0,.83,z,1.10,.09,.025,walnut);legs(s,1.04,.66,.77,.055,walnut);
  s.of('cloth');s.box(0,.81,0,1.05,.035,.67,0xb7a67c);for(let i=0;i<40;i++)s.oval(-.5+rnd(i)*1.0,.827,-.31+rnd(i*3+1)*.62,.035,.004,.012,0xa8976d,.0,rnd(i*7)*3);s.of('wood');s.box(.42,.90,.352,.30,.02,.03,lip,0,.08);s.of();
};
export const loom=s=>{
  s.of('wood');for(const x of [-.46,.46]){s.box(x,.55,.24,.06,1.1,.06,oak);s.box(x,.78,-.24,.06,1.56,.06,oak);s.box(x,.40,0,.05,.06,.5,walnut);}for(const [y,z] of [[.70,.24],[1.02,-.10],[1.50,-.24],[.20,0]])s.box(0,y,z,.98,.07,.07,y>1.4?walnut:oak);
  s.of('cloth');for(let i=0;i<24;i++)s.tube([[-.38+i*.033,.74,.26],[-.38+i*.033,1.03,-.08],[-.38+i*.033,1.52,-.21]],.0022,cream,2);for(let i=0;i<11;i++)s.box(0,.755+i*.0125,.247-i*.0147,.80,.012,.012,[wine,mustard,blue,cream][Math.floor(i/3)%4],0,0,-.85);s.of();
};
/** A door to practise on: handles, bolts, a chain, switches. */
export const latchBoard=s=>{
  s.of('wood');s.box(0,1.25,0,1.2,.9,.05,oak);for(const x of [-.5,.5])s.box(x,.45,-.02,.06,.9,.05,walnut);s.of('metal');s.lathe(-.40,1.45,.05,[[.03,0],[.03,.02],[.012,.03]],brass,undefined,12);s.oval(-.40,1.45,.09,.035,.035,.035,brass);
  s.box(-.05,1.48,.04,.26,.05,.02,steel);s.cylinder(-.02,1.48,.06,.010,.010,.20,chrome,0,Q);s.box(.34,1.45,.035,.12,.17,.02,bone);s.box(.34,1.45,.05,.03,.06,.02,dark);for(let i=0;i<7;i++)s.ring(-.42+i*.035,1.12-.03*Math.sin(i*.52),.045,.014,.004,chrome,i%2?Q:0,0);s.box(-.45,1.12,.035,.06,.05,.015,steel);s.box(-.16,1.12,.035,.06,.05,.015,steel);
  s.ring(.10,1.10,.05,.05,.010,brass);s.box(.36,1.10,.04,.20,.12,.02,walnut);for(let i=0;i<4;i++)s.oval(.29+i*.047,1.10,.055,.012,.012,.008,cream);s.of();
};

// ---- the covered court ----------------------------------------------------------------------------------
export const hoop=s=>{
  s.of('metal');s.box(0,.18,-.55,.9,.36,.7,iron);s.tube([[0,.3,-.62],[0,2.2,-.60],[0,3.0,-.36],[0,3.25,-.04]],.07,0x4d6878,14);s.tube([[0,2.1,-.56],[0,3.0,-.04]],.03,steel,2);
  s.of('wood');s.box(0,3.42,0,1.80,1.05,.04,0xc9c3ab);s.of('plain');for(const [x,y,w,h] of [[0,3.93,1.80,.05],[0,2.91,1.80,.05],[-.88,3.42,.05,1.05],[.88,3.42,.05,1.05],[0,3.60,.62,.045],[0,3.18,.62,.045],[-.30,3.39,.045,.45],[.30,3.39,.045,.45]])s.box(x,y,.022,w,h,.006,red);
  s.of('metal');s.ring(0,3.05,.38,.225,.012,0x9c5a30,Q);s.box(0,3.05,.10,.16,.10,.14,0x9c5a30);s.of('cloth');
  for(let i=0;i<10;i++){const a=i*Math.PI/5,b=a+.31,p=(t,r,y)=>[Math.cos(t)*r,y,.38+Math.sin(t)*r];s.tube([p(a,.225,3.04),p(b,.18,2.86),p(a+(i%4===1?.5:0),.15,i%4===1?2.76:2.66)],.004,cream,3);s.tube([p(a,.225,3.04),p(a-.31,.18,2.86),p(a,.15,2.66)],.004,cream,3);}s.of();
};
export const bleachers=(s,w=7)=>{for(let i=0;i<3;i++){const y=.36+i*.36,z=.55-i*.55;s.of('wood');s.box(0,y,z,w,.05,.32,oak);s.box(0,y-.17,z-.28,w,.04,.24,walnut);s.of('metal');for(let k=0;k<=Math.round(w/1.75);k++)s.box(-w/2+.06+k*(w-.12)/Math.round(w/1.75),y/2,z,.06,y,.06,iron);}s.of('cloth');s.rounded(-w*.28,.45,.55,.42,.12,.26,.05,0x6a4a30);s.of('plain');s.cylinder(w*.2,.80,0,.035,.035,.20,0x7b978f);s.of();};
export const ballCart=s=>{
  s.of('metal');for(const x of [-.5,.5])for(const z of [-.24,.24]){s.cylinder(x,.55,z,.014,.014,.98,chrome);s.cylinder(x,.04,z,.04,.04,.03,rubber,0,Q);}for(const y of [.20,.58,.98])for(const z of [-.24,.24])s.box(0,y,z,1.0,.02,.02,chrome);for(const y of [.20,.58])for(const x of [-.5,-.16,.16,.5])s.box(x,y,0,.02,.02,.48,chrome);
  s.of('rubber');[[-.33,.33,0x8a4a28],[0,.33,0x8a4a28],[.33,.33,0x3f6473],[-.33,.71,0x8a4a28],[.0,.71,0xb7b19a],[.33,.71,0x8a4a28]].forEach(([x,y,c])=>s.oval(x,y,0,.12,.12,.12,c));s.of();
};
export const basketball=s=>{s.of('rubber');s.oval(0,0,0,.12,.12,.12,0x8f4c28);s.ring(0,0,0,.1195,.0025,0x1b1512);s.ring(0,0,0,.1195,.0025,0x1b1512,Q);s.ring(0,0,.055,.105,.0025,0x1b1512);s.ring(0,0,-.055,.105,.0025,0x1b1512);s.of();};
/** High windows of a hall, night behind them: only the bars and the ledge are real. */
export const highBars=(s,w=2.6,h=1.1)=>{s.of('metal');for(let i=0;i<=4;i++)s.box(-w/2+i*w/4,0,.012,.026,h,.022,iron);for(const y of [-h/2,h/2])s.box(0,y,.012,w+.08,.05,.04,0x59655f);s.box(0,0,.012,w,.022,.022,0x59655f);for(const x of [-w/2-.02,w/2+.02])s.box(x,0,.02,.05,h+.06,.05,0x59655f);s.of();};

// ---- the roof garden --------------------------------------------------------------------------------------
/** A small tree in a square box: real branches, four hundred leaves. */
export const boxTree=(seed=1)=>s=>{
  s.of('wood');s.box(0,.25,0,.92,.50,.92,0x6a5a42);for(const y of [.12,.38])for(const z of [-.465,.465])s.box(0,y,z,.94,.03,.02,walnut);for(const y of [.12,.38])for(const x of [-.465,.465])s.box(x,y,0,.02,.03,.94,walnut);s.rounded(0,.51,0,1.02,.05,1.02,.015,0x7a694e);s.of('rubber');s.box(0,.525,0,.80,.02,.80,0x241c16);
  const lean=(rnd(seed)-.5)*.3;s.of('wood');s.tube([[0,.5,0],[lean*.3,1.0,.04],[lean,1.55,-.03],[lean*1.2,2.0,.02]],.05,0x4d3b2b,10,.3);
  for(let i=0;i<7;i++){const a=i*2.4+seed,y=1.35+i*.13,r=.62-.05*i;s.tube([[lean*(y-.5)/1.1,y,0],[lean+Math.cos(a)*r*.5,y+.20,Math.sin(a)*r*.5],[lean+Math.cos(a)*r,y+.34,Math.sin(a)*r]],.016,0x4d3b2b,5);
    for(let k=0;k<26;k++){const t=k*2.399,q=.10+.30*Math.sqrt(k/26);treeLeaf(s,lean+Math.cos(a)*r*.86+Math.cos(t)*q,y+.36+.20*(rnd(k+i*31+seed)-.4),Math.sin(a)*r*.86+Math.sin(t)*q,t,.4,.17+.06*rnd(k),k+i*29);}}
  s.of();
};
export const gardenBench=s=>{s.of('metal');for(const x of [-.68,.68]){s.tube([[x,0,.22],[x,.40,.20],[x,.42,-.18],[x,.86,-.30]],.018,iron,10);s.tube([[x,0,-.26],[x,.40,-.18]],.018,iron,3);s.tube([[x,.42,.20],[x,.62,.20],[x,.63,-.20]],.014,iron,6);}s.of('wood');for(let i=0;i<4;i++)s.box(0,.43,.18-i*.11,1.52,.025,.09,i===2?0x6b5638:oak);for(let i=0;i<3;i++)s.box(0,.58+i*.11,-.225-i*.032,1.52,.08,.022,oak,0,0,-.28);s.of();};
/** Posts and rafters with ivy hanging from them. */
export const pergola=(s,w=3.4,d=2.2)=>{
  s.of('wood');for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){s.box(x,1.2,z,.11,2.4,.11,0x5f4c34);s.box(x,.05,z,.18,.10,.18,0x6d756c);}for(const z of [-d/2,d/2])s.box(0,2.45,z,w+.5,.12,.07,0x5f4c34);for(let i=0;i<9;i++)s.box(-w/2-.1+i*(w+.2)/8,2.56,0,.06,.10,d+.5,0x6a563b);
  for(let i=0;i<14;i++){const x=-w/2+rnd(i*3)*w,z=-d/2-.12+rnd(i*5+1)*(d+.24),n=5+Math.floor(rnd(i)*7);for(let k=0;k<n;k++)treeLeaf(s,x+.05*Math.sin(k*2+i),2.52-k*.085,z+.05*Math.cos(k*3),k*2.1+i,.9,.12,k+i*9);}s.of();
};
/** A low lamp on a post; the light itself comes from the wing. */
export const gardenLamp=s=>{s.of('metal');s.cylinder(0,.04,0,.13,.15,.08,iron);s.cylinder(0,.62,0,.03,.035,1.16,0x33433f);s.lathe(0,1.38,0,[[.15,0],[.13,.03],[.03,.09],[0,.12]],0x33433f,undefined,14);for(let i=0;i<4;i++){const a=i*Q+.78;s.cylinder(Math.cos(a)*.10,1.28,Math.sin(a)*.10,.006,.006,.22,0x33433f);}s.of('lamp');s.cylinder(0,1.28,0,.07,.07,.18,0xd9b36a);s.of();};
/** A square basin with a stone lip and still water. */
export const pond=s=>{s.of('paint');for(const e of [-1,1]){s.rounded(e*.74,.20,0,.22,.40,1.7,.03,0x7d8078);s.rounded(0,.20,e*.74,1.7,.40,.22,.03,0x7d8078);}s.box(0,.10,0,1.3,.2,1.3,0x4a5550);s.of('lamp');s.box(0,.31,0,1.28,.01,1.28,0x16292c);s.of('plain');for(let i=0;i<7;i++)s.cylinder(-.4+rnd(i)*.8,.318,-.4+rnd(i*3)*.8,.07+.04*rnd(i*7),.07,.004,0x48683f,0,0,14);s.of();};
/** Riser with a valve wheel, a hose on its reel, and the pipe that runs to the heads. */
export const waterValve=s=>{s.of('metal');s.box(.17,.76,-.055,.86,.84,.02,0x5d6a66);for(const x of [-.20,.54])for(const y of [.40,1.12])s.cylinder(x,y,-.04,.012,.012,.02,chrome,Q);s.cylinder(0,.5,0,.03,.03,1.0,rust);s.cylinder(0,.98,.03,.05,.05,.10,brass,Q);s.ring(0,.98,.12,.10,.013,red);for(let i=0;i<2;i++)s.box(0,.98,.12,.19,.014,.012,red,i*Q);s.cylinder(0,.98,.09,.012,.012,.08,chrome,Q);s.ring(.34,.52,.02,.20,.035,0x4c6b45);s.ring(.34,.52,.07,.17,.035,0x4c6b45);s.cylinder(.34,.52,.03,.06,.06,.18,iron,Q);s.box(.34,.26,.02,.05,.5,.05,iron);s.tube([[.34,.33,.08],[.55,.10,.2],[.8,.03,.35]],.018,0x4c6b45,6);s.of();};
export const sprinkler=s=>{s.of('metal');s.cylinder(0,.11,0,.016,.02,.22,rust);s.cylinder(0,.235,0,.03,.02,.04,brass);s.box(0,.262,0,.09,.012,.02,brass);s.of();};

// ---- the Muslim prayer room ------------------------------------------------------------------------------
/** The wall towards which everybody turns: a plain pointed arch in wood and pale plaster, no writing. */
export const mihrab=s=>{
  s.of('wood');s.box(0,1.28,0,1.74,2.56,.05,0x4a3a2a);for(const x of [-.80,.80])s.box(x,1.28,.04,.12,2.56,.05,oak);s.box(0,2.52,.04,1.74,.12,.05,oak);s.box(0,.06,.04,1.74,.12,.06,oak);
  s.of('paint');const n=48;for(let i=0;i<n;i++){const u=-1+(i+.5)*2/n,h=1.55+.62*Math.pow(1-Math.abs(u),.62);s.box(u*.62,.12+h/2+.03,.034,1.24/n+.002,h+.06,.010,brass);if(Math.abs(u)<.94)s.box(u*.62,.12+h/2,.040,1.24/n+.002,h-.02,.012,0xc9c4ae);}
  s.of('wood');for(let i=0;i<9;i++)for(const y of [2.36])s.box(-.6+i*.15,y,.052,.07,.07,.012,i%2?0x3f6b5c:brass,Math.PI/4);for(const x of [-.80,.80])for(let i=0;i<8;i++)s.box(x,.42+i*.26,.068,.055,.055,.010,i%2?0x3f6b5c:brass,Math.PI/4);s.of();
};
/** Rows of the carpet: a deep green ground, a lighter band to stand along, a quiet border. d is the length of a row. */
export const prayerCarpet=(s,rows=5,pitch=1.18,d=4.2)=>{
  s.of('cloth');const w=rows*pitch;s.box(0,.008,0,w,.016,d,0x2c4a40);for(let i=0;i<rows;i++){const x=-w/2+(i+.5)*pitch;s.box(x-pitch*.40,.0175,0,.07,.004,d-.12,0xa8955e);s.box(x-pitch*.32,.0175,0,.02,.004,d-.12,0x6f7f5c);
    const n=Math.round((d-.2)/.72);for(let k=0;k<=n;k++)s.box(x+.05,.0172,-(d-.2)/2+k*(d-.2)/n,pitch*.62,.003,.012,0x3b5c50);}
  for(const z of [-d/2+.04,d/2-.04])s.box(0,.018,z,w,.005,.06,0xa8955e);s.of();
};
/** Closed books, spines only, on three clean shelves above head height of a kneeling man; stools below. */
export const quietShelf=s=>{
  s.of('wood');for(const x of [-.62,.62])s.box(x,.95,0,.035,1.9,.30,oak);s.box(0,.95,-.14,1.24,1.9,.018,walnut);for(const y of [.06,.62,1.02,1.40,1.88])s.box(0,y,0,1.24,.028,.30,oak);
  s.of('cloth');for(let r=0;r<3;r++){let x=-.56,i=0;const y=[.634,1.034,1.414][r];while(x<.50){const t=.035+.02*rnd(i+r*9),h=.24+.05*rnd(i*3+r);s.spine?.(x+t/2,y+h/2,.01,t-.002,h,.20,[0x2f4f45,0x4b3a33,0x33454d,0x6a5a3a][Math.floor(rnd(i*5+r)*4)],0);x+=t;i++;if(i%8===7)x+=.06;}}
  s.of('cloth');for(let i=0;i<3;i++)s.rounded(-.38+i*.36,.13+.0*i,.01,.30,.10,.24,.03,[0x2f4f45,0x6a5a3a,0x33454d][i]);s.of();
};
export const shoeRack=s=>{s.of('wood');for(const x of [-.72,.72])s.box(x,.42,0,.03,.84,.32,oak);for(let r=0;r<3;r++)s.box(0,.10+r*.27,0,1.42,.022,.31,oak);s.rounded(0,.85,0,1.50,.03,.34,.012,lip);for(const [i,r,c] of [[0,0,0x23282a],[2,0,0x3d3027],[3,1,0x33454d],[0,2,0x4b3a33]])pair(s,-.52+i*.34,.112+r*.27,0,c);s.of();};
const pair=(s,x,y,z,c)=>{s.of('rubber');for(const d of [-.055,.055]){s.shell(x+d,y,z,[[.125,0],[.13,.02],[.11,.045],[.02,.055],[-.03,.085],[-.115,.09],[-.125,0]],.080,c);s.box(x+d,y+.005,z,.086,.010,.26,0x15191a);}};
export const shoes=s=>{pair(s,0,0,0,0x1f2426);s.of();};
/** Low basin to wash hands and feet: two taps, a stool in front of each, a drain. */
export const footBasin=s=>{
  s.of('paint');s.box(0,.62,-.21,1.9,1.24,.06,0x9fb0a6);for(let i=0;i<=9;i++)s.box(-.95+i*.211,.62,-.178,.006,1.2,.004,0x8b9a90);for(let i=1;i<6;i++)s.box(0,i*.21,-.178,1.88,.006,.004,0x8b9a90);
  s.box(0,.12,.12,1.9,.24,.07,0x9fb0a6);for(const x of [-.93,.93])s.box(x,.12,-.03,.05,.24,.36,0x9fb0a6);s.box(0,.03,-.03,1.84,.05,.30,0x7d8a82);s.of('metal');s.cylinder(0,.05,-.03,.05,.05,.014,steel);
  for(const x of [-.45,.45]){s.cylinder(x,.78,-.15,.022,.022,.08,chrome,Q);s.tube([[x,.78,-.12],[x,.78,-.04],[x,.72,-.02]],.014,chrome,7);s.cylinder(x,.83,-.13,.03,.03,.016,chrome);}s.of();
};
export const lowStool=s=>{s.of('wood');s.rounded(0,.30,0,.34,.04,.26,.012,oak);for(const x of [-.13,.13])for(const z of [-.09,.09])s.box(x,.15,z,.04,.28,.04,walnut);s.of();};
export const hangingLamp=s=>{s.of('metal');s.cylinder(0,2.95,0,.006,.006,.5,brass);s.cylinder(0,3.18,0,.05,.05,.03,brass);s.lathe(0,2.50,0,[[.02,0],[.10,.03],[.16,.12],[.13,.20],[.05,.24]],brass,undefined,18);s.of('lamp');s.oval(0,2.61,0,.115,.07,.115,0xd9b36a);s.of();};

// ---- the bigger library -------------------------------------------------------------------------------------
export const carrel=s=>{s.of('wood');s.rounded(0,.74,0,.92,.035,.62,.012,oak);s.box(0,1.05,-.30,.96,.62,.03,walnut);for(const x of [-.47,.47])s.box(x,.70,-.02,.03,1.32,.62,walnut);s.box(0,1.30,-.20,.90,.022,.20,oak);s.of('cloth');for(let i=0;i<7;i++)s.box(-.36+i*.055,1.42,-.21,.045,.20+.03*(i%3),.15,[wine,blue,0x5c5a43,0x4b3a33][i%4],i===6?.18:0);s.of('metal');s.tube([[.36,.76,-.22],[.36,1.02,-.20],[.24,1.08,-.10]],.008,brass,6);s.of('paint');s.lathe(.22,1.02,-.08,[[.075,0],[.06,.05],[.02,.075]],0x2f5548,undefined,14);s.of('plain');s.box(-.08,.762,.06,.30,.010,.22,cream,0,.1);s.of();};
export const globe=s=>{s.of('wood');for(let i=0;i<3;i++){const a=i*2.094;s.tube([[Math.cos(a)*.24,0,Math.sin(a)*.24],[Math.cos(a)*.10,.40,Math.sin(a)*.10],[0,.56,0]],.02,walnut,5);}s.of('metal');s.ring(0,.86,0,.29,.010,brass,0,.4);s.ring(0,.86,0,.30,.018,lip,Q);s.of('paint');s.oval(0,.86,0,.25,.25,.25,0x4d6a6a);for(let i=0;i<16;i++){const a=i*2.4,b=-.9+1.8*rnd(i);s.oval(Math.cos(a)*Math.cos(b)*.238,.86+Math.sin(b)*.238,Math.sin(a)*Math.cos(b)*.238,.075,.05,.075,[0x8a7a4d,0x6f7a4a][i%2]);}s.of();};
/** Microfilm reader: hooded screen, two reels, a crank. The picture is laid over it in RoomMoments. */
export const filmReader=s=>{s.of('paint');s.rounded(0,.80,0,.72,.10,.62,.02,0x59645d);s.shell(0,.85,-.05,[[-.26,0],[-.26,.62],[.18,.70],[.24,.62],[-.10,.54],[-.10,.04],[.10,0]],.62,0x59645d);s.of('rubber');s.box(0,1.12,-.142,.52,.42,.01,0x101715);s.of('metal');for(const x of [-.27,.27]){s.cylinder(x,.88,.20,.075,.075,.02,steel);s.cylinder(x,.90,.20,.02,.02,.04,chrome);}s.tube([[.36,.86,.12],[.42,.86,.12],[.42,.93,.12]],.009,chrome,5);s.of('wood');s.oval(.42,.95,.12,.018,.03,.018,walnut);s.box(0,.38,0,.60,.72,.50,oak);s.of();};
/** Tall slanted stand for one large book. */
export const bookStand=s=>{s.of('wood');s.rounded(0,.03,0,.54,.06,.44,.02,walnut);s.box(0,.52,0,.09,.96,.09,oak);s.box(0,1.03,.0,.74,.03,.50,oak,0,0,.32);s.box(0,.955,.245,.74,.05,.025,walnut,0,0,.32);s.of();};
export {potted};
