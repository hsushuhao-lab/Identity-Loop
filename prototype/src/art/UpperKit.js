// UpperKit.js - what stands on the fifth and the seventh floor: an operating theatre that is ready, eight
// chairs with their machines, and the room four residents shared. As in WingKit.js every piece is one mesh,
// origin on the floor, front towards +Z, metres.
import {C} from './WingKit.js';
import {books,coatHung,linens,mug,papers} from './FinishPieces.js';

const {enamel,pale,cream,bone,oak,walnut,brass,steel,chrome,iron,red,wine,navy,linen,mustard,rubber,white}=C,H=Math.PI/2;
const green=0x4d6a5a,deep=0x35524a,vinyl=0x5a4a42;
const wheel=(s,x,z)=>{s.of('rubber');s.cylinder(x,.05,z,.05,.05,.034,rubber,0,H);s.of('metal');s.box(x,.105,z,.032,.05,.032,steel);};

// ---- the theatre --------------------------------------------------------------------------------------
/** Long side along x, the head at -x. */
export const orTable=s=>{
  s.of('metal');s.rounded(.05,.06,0,1.05,.12,.52,.03,iron);s.rounded(.05,.34,0,.40,.50,.34,.04,0x7d8883);s.rounded(.05,.66,0,.62,.16,.42,.03,steel);
  for(const z of [-.27,.27])s.box(0,.80,z,1.86,.045,.014,chrome);
  s.of('rubber');for(const [x,w] of [[-.80,.34],[-.22,.76],[.56,.74]])s.rounded(x,.83,0,w,.085,.52,.025,0x23292a);
  s.of('cloth');s.drape(-.02,.885,.285,1.30,.46,7,.018,green);s.drape(-.02,.885,-.285,1.30,.46,7,.018,green);s.rounded(-.02,.882,0,1.30,.022,.58,.008,green);
  s.rounded(-.82,.90,0,.28,.07,.36,.03,linen);
  // The arm boards are out, with their straps.
  for(const e of [-1,1]){s.of('metal');s.box(-.36,.79,e*.46,.05,.02,.40,chrome);s.of('rubber');s.rounded(-.36,.83,e*.56,.16,.055,.56,.02,0x23292a);s.of('cloth');for(const z of [.46,.66])s.box(-.36,.862,e*z,.17,.008,.05,0x6a5d49);}
  s.of();
};
/** Hangs from the ceiling over the table; two dishes. */
export const orLamp=(s,top=3.2)=>{
  s.of('metal');s.cylinder(0,top-.05,0,.19,.19,.10,steel);s.cylinder(0,top-.33,0,.045,.045,.50,chrome);
  for(const [side,r,long,y] of [[-1,.40,.62,2.18],[1,.30,.58,2.30]]){
    s.tube([[0,top-.56,0],[side*.25,top-.55,.02],[side*long,top-.60,.04],[side*(long+.06),y+.26,.04],[side*long,y+.10,.02]],.022,chrome,18);
    s.lathe(side*long,y-.06,0,[[r,0],[r*.98,.05],[r*.62,.13],[.06,.17],[0,.17]],0xb7bcb2,undefined,32);s.of('rubber');s.cylinder(side*long,y-.115,0,.024,.020,.11,rubber);
    s.of('lamp');for(let i=0;i<7;i++){const a=i*Math.PI/3,q=i===6?0:r*.62;s.cylinder(side*long+Math.cos(a)*q,y-.063,Math.sin(a)*q,r*.21,r*.21,.010,0xe8dfb4);}s.of('metal');
  }
  s.of();
};
export const anaesthesia=s=>{
  for(const x of [-.30,.30])for(const z of [-.24,.24])wheel(s,x,z);
  s.of('paint');s.rounded(0,.46,0,.74,.66,.60,.02,0x7f8f88);for(let i=0;i<3;i++){s.box(0,.25+i*.2,.303,.66,.17,.012,bone);s.of('metal');s.box(0,.27+i*.2,.316,.16,.016,.016,chrome);s.of('paint');}
  s.of('metal');s.rounded(0,.82,.02,.80,.035,.66,.01,steel);for(const x of [-.35,.35])s.box(x,1.18,-.22,.04,.74,.04,chrome);s.box(0,1.22,-.22,.72,.30,.05,0x59645d);
  for(const [x,c] of [[-.20,mustard],[0,wine],[.20,0x3f5a63]]){s.of('paint');s.rounded(x,1.24,-.13,.14,.24,.14,.02,c);s.of('metal');s.cylinder(x,1.385,-.13,.048,.048,.05,chrome);}
  s.of('paint');s.rounded(.02,1.62,-.16,.50,.36,.26,.02,0x4b5350);s.of('plain');s.box(.02,1.63,-.026,.42,.27,.006,0x0b1a16);for(let i=0;i<16;i++)s.box(-.17+i*.024,1.66+(i%8===4?.05:i%8===5?-.03:0),-.021,.024,.005,.002,0x59d18b,i%8===4?.9:i%8===5?-1.1:0);s.box(.02,1.56,-.021,.38,.004,.002,0xd9b64a);
  // The bellows, and two corrugated hoses to where the head would be.
  s.of('rubber');for(let i=0;i<7;i++)s.cylinder(.26,.88+i*.030,.14,.075-.004*(i%2),.075-.004*(i%2),.026,0x1b201e);s.of('metal');s.cylinder(.26,1.10,.14,.085,.085,.012,chrome);
  s.of('rubber');for(const e of [-1,1])s.tube([[-.18+e*.05,.95,.20],[-.30+e*.06,1.02,.46],[-.16+e*.05,.92,.72],[.06+e*.03,.98,.92]],.021,0x3a4442,22);s.oval(.07,1.0,.97,.07,.05,.09,0x23292a);
  s.of('metal');s.cylinder(-.52,.60,-.10,.075,.075,1.0,0x4c6b45);s.lathe(-.52,1.10,-.10,[[.075,0],[.05,.06],[.022,.09],[.022,.14]],0x4c6b45);s.of();
};
/** Set out and counted. */
export const instrumentTable=s=>{
  s.of('metal');for(const x of [-.62,.62])for(const z of [-.26,.26]){s.cylinder(x,.46,z,.014,.014,.80,chrome);wheel(s,x,z);}
  s.of('cloth');s.rounded(0,.885,0,1.40,.025,.66,.008,deep);s.drape(0,.88,.335,1.40,.36,8,.016,deep);s.drape(0,.88,-.335,1.40,.36,8,.016,deep);
  s.of('metal');
  for(let i=0;i<11;i++){const x=-.58+i*.075;s.box(x,.905,.06,.010,.008,.20-.012*(i%3),0xc6ccc6);for(const e of [-1,1])s.ring(x+e*.014,.906,.175,.013,.0025,0xc6ccc6,H);}
  for(let i=0;i<4;i++)s.box(.34+i*.055,.905,.05,.012,.006,.17,0xc6ccc6);s.lathe(.46,.90,-.16,[[0,.008],[.09,.008],[.125,.07],[.135,.075],[.12,.06]],chrome);s.lathe(.14,.90,-.18,[[0,.008],[.07,.008],[.095,.055],[.10,.058],[.09,.045]],chrome);
  s.of('cloth');for(let i=0;i<10;i++)s.box(-.52+(i%5)*.11,.912+.014*Math.floor(i/5),-.18,.095,.013,.095,0xc9c8ba,0,.06*(i%3));s.of();
};
export const scrubTrough=(s,w=2.7)=>{
  s.of('metal');s.box(0,.66,-.23,w,.42,.03,steel);s.shell(0,0,0,[[-.24,.62],[.28,.70],[.30,.93],[.275,.93],[.255,.73],[-.22,.66]],w,chrome);for(const e of [-1,1])s.box(e*(w/2-.012),.78,.02,.024,.32,.52,steel);
  s.rounded(0,.30,-.10,w-.4,.56,.22,.02,steel);s.box(0,1.45,-.245,w,1.10,.018,0xaeb2a6);
  const n=3;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w/n;s.of('metal');s.tube([[x,1.18,-.23],[x,1.20,-.10],[x,1.24,.03],[x,1.17,.07]],.014,chrome,12);s.cylinder(x-.12,1.18,-.215,.022,.022,.05,chrome,H);s.box(x+.05,.52,.30,.10,.05,.10,iron);
    s.of('paint');s.box(x+.24,1.30,-.20,.09,.19,.09,cream);s.of('plain');s.box(x+.24,1.34,-.154,.05,.03,.003,red);s.of('metal');s.box(x,1.66,-.232,.60,.42,.008,0x8f9c98);}
  s.of('plain');s.cylinder(w/2-.22,1.76,-.225,.12,.12,.02,white,H);for(let i=0;i<12;i++){const a=i*Math.PI/6;s.box(w/2-.22+Math.sin(a)*.10,1.76+Math.cos(a)*.10,-.213,.006,.016,.002,iron,-a);}s.box(w/2-.22,1.79,-.212,.006,.07,.002,iron);s.box(w/2-.19,1.76,-.212,.055,.006,.002,iron);s.of();
};
/** Green parcels, dated, on steel. */
export const sterileShelf=s=>{
  s.of('metal');for(const x of [-.72,.72])for(const z of [-.2,.2])s.box(x,.96,z,.03,1.92,.03,steel);
  for(let r=0;r<4;r++){const y=.16+r*.52;s.of('metal');s.box(0,y,0,1.46,.022,.44,chrome);for(let i=0;i<4;i++){const x=-.53+i*.355,h=.15+.05*((i+r)%3);if((i*3+r)%7===5)continue;s.of('cloth');s.rounded(x,y+.015+h/2,0,.31,h,.34,.02,(i+r)%2?green:0x5b7467);s.of('plain');s.box(x,y+.02+h/2,.172,.12,.05,.002,cream);s.box(x-.02,y+.028+h/2,.174,.06,.005,.001,iron);}}
  s.of();
};

// ---- the eight chairs ---------------------------------------------------------------------------------
/** A reclining chair. small: the one for a child, lower, with a step. */
export const dialysisChair=(tone=vinyl,small=false)=>s=>{
  const k=small?.86:1,low=small?-.07:0;
  s.of('metal');s.rounded(0,.07,-.02,.56*k,.10,.72,.02,iron);s.rounded(0,.24+low/2,-.02,.40*k,.26,.52,.02,0x7d8883);
  s.of('cloth');s.rounded(0,.45+low,.02,.58*k,.15,.58,.05,tone);
  s.shell(0,low,0,[[-.24,.42],[-.31,.62],[-.50,1.20],[-.60,1.20],[-.44,.62],[-.38,.40]],.56*k,tone);s.rounded(0,1.10+low,-.485,.38*k,.17,.10,.04,linen,-.32);
  s.shell(0,low,0,[[.30,.50],[.64,.30],[.62,.22],[.28,.40]],.54*k,tone);
  for(const e of [-1,1]){s.of('cloth');s.rounded(e*(.36*k),.66+low,.02,.13,.075,.60,.03,tone);s.of('metal');s.box(e*.36*k,.52+low,-.12,.035,.24,.05,chrome);s.box(e*.36*k,.52+low,.18,.035,.24,.05,chrome);}
  s.of('cloth');s.rounded(-.36*k,.71+low,.10,.17,.03,.30,.012,0xaab0a0);
  if(small){s.of('plain');s.box(0,.035,.86,.44,.07,.30,0xc9b78b);s.box(0,.105,.86,.43,.07,.29,0xb8a679);s.of('cloth');s.oval(.17,.60,.06,.055,.07,.05,0x8c6f4e);s.oval(.17,.70,.07,.046,.045,.044,0x8c6f4e);for(const e of [-1,1])s.oval(.17+e*.034,.742,.065,.016,.016,.010,0x7a5f42);}
  s.of();
};
/** on: the pump lamp and the screen are alight. */
export const dialysisMachine=(on=false)=>s=>{
  for(const x of [-.20,.20])for(const z of [-.20,.20])wheel(s,x,z);
  s.of('paint');s.rounded(0,.53,0,.50,.82,.50,.03,bone);s.box(0,.40,.252,.40,.44,.008,0x7f8f88);s.rounded(0,1.20,-.02,.48,.54,.40,.03,0x9aa39b);
  s.of('plain');s.rounded(0,1.56,.02,.42,.24,.22,.02,0x3b4744);s.box(0,1.56,.132,.34,.17,.004,on?0x17413a:0x0d1512);
  if(on){s.of('lamp');for(let i=0;i<4;i++)s.box(-.08+(i%2)*.06,1.60-i*.03,.136,.14-.03*(i%2),.010,.002,i===2?0xd9b64a:0x8fe0b0);s.cylinder(.17,1.74,.02,.028,.032,.07,0xd98a4a);}else{s.of('plain');s.cylinder(.17,1.74,.02,.028,.032,.07,0x5a4236);}
  // Two pumps with their loops, the filter in its clip.
  for(const x of [-.11,.12]){s.of('metal');s.cylinder(x,1.27,.19,.075,.075,.03,chrome,H);s.box(x,1.27,.212,.11,.022,.016,iron,.6);s.of('rubber');s.ring(x,1.27,.20,.084,.006,x<0?0x7d2f2a:0x2f4c6b);}
  s.of('metal');s.cylinder(-.31,1.25,.08,.012,.012,.40,chrome);s.of('plain');s.cylinder(-.36,1.24,.10,.036,.036,.30,0xc9c3b0);for(const y of [1.08,1.40])s.cylinder(-.36,y,.10,.041,.041,.035,y<1.2?0x2f4c6b:0x7d2f2a);
  s.of('rubber');s.tube([[-.36,1.42,.10],[-.33,1.55,.16],[-.20,1.44,.24],[-.11,1.35,.22]],.0055,0x7d2f2a,14);s.tube([[-.36,1.06,.10],[-.30,.94,.18],[-.05,.98,.26],[.12,1.18,.22]],.0055,0x2f4c6b,14);
  s.tube([[-.11,1.19,.22],[-.22,.92,.30],[-.48,.86,.34],[-.62,.74,.30]],.0055,0x7d2f2a,16);s.tube([[.12,1.19,.22],[-.10,.84,.32],[-.44,.80,.38],[-.60,.70,.33]],.0055,0x2f4c6b,16);
  s.of('plain');for(const [x,c] of [[-.13,0xc5cfc7],[.13,0xb9a58c]]){s.lathe(x,.12,.36,[[0,0],[.10,0],[.105,.02],[.105,.24],[.05,.31],[.04,.34],[0,.34]],c,undefined,16);s.cylinder(x,.475,.36,.034,.034,.03,x<0?0x2f4c6b:red);}
  s.of();
};
/** Water for the machines: two pressure vessels, the filters, the gauge board. */
export const osmosis=s=>{
  for(const x of [-.95,-.35]){s.of('plain');s.lathe(x,.12,0,[[.20,0],[.235,.05],[.235,1.30],[.17,1.44],[.06,1.50],[.06,1.60]],0x4f6b7a,undefined,24);s.of('metal');s.cylinder(x,.06,0,.24,.26,.12,iron);s.rounded(x,1.70,0,.20,.16,.16,.02,0x3b4744);s.box(x,1.71,.083,.10,.05,.004,0x8fae9c);}
  s.of('metal');for(const x of [.10,1.30])s.box(x,.90,-.10,.05,1.80,.05,steel);for(let i=0;i<4;i++){s.of('plain');s.cylinder(.70,.45+i*.30,-.06,.085,.085,1.10,bone,0,H);s.of('metal');for(const e of [-1,1])s.cylinder(.70+e*.56,.45+i*.30,-.06,.093,.093,.05,chrome,0,H);}
  s.box(.70,1.66,-.06,1.10,.24,.03,0x59645d);for(let i=0;i<4;i++){s.of('metal');s.cylinder(.32+i*.25,1.66,-.035,.075,.075,.025,chrome,H);s.of('plain');s.cylinder(.32+i*.25,1.66,-.020,.064,.064,.006,white,H);s.box(.32+i*.25+.012,1.675,-.015,.042,.005,.002,red,.7-i*.5);}
  s.of('rubber');for(const [a,b] of [[-.95,-.35],[-.35,.15]])s.tube([[a,1.79,0],[a+.05,1.96,-.04],[b-.05,1.96,-.04],[b,b>.1?1.2:1.79,-.04]],.022,0x7d8d95,18);s.of();
};

// ---- the room of four ---------------------------------------------------------------------------------
/** Head at -x. made: nobody has slept in it. */
export const dormBed=(tone=0x51605a,made=false)=>s=>{
  s.of('metal');for(const x of [-1.0,1.0]){for(const z of [-.42,.42])s.cylinder(x,x<0?.52:.40,z,.020,.020,x<0?1.04:.80,0x59645d);s.box(x,x<0?1.03:.79,0,.035,.035,.88,0x59645d);for(let i=0;i<5;i++)s.box(x,x<0?.76:.60,-.28+i*.14,.012,x<0?.50:.34,.012,0x59645d);}
  for(const z of [-.42,.42])s.box(0,.40,z,2.0,.05,.03,0x59645d);
  s.of('cloth');s.rounded(0,.50,0,1.94,.16,.84,.05,0xb7b19a);s.rounded(-.74,.62,0,.36,.11,.60,.045,0xc6c0a8);
  if(made){s.rounded(.20,.595,0,1.46,.035,.88,.015,tone);s.rounded(-.46,.615,0,.16,.030,.885,.012,white);for(const z of [-.44,.44])s.drape(.20,.60,z,1.46,.34,5,.010,tone);}
  else{s.sheet(.34,.595,.03,1.20,.90,tone,.10,(x,z)=>.030+.045*Math.sin(x*7+z*5)+.030*Math.cos(z*13-x*4));s.rounded(-.10,.625,-.12,.52,.09,.44,.045,tone);s.drape(.40,.60,.45,.95,.22,4,.028,tone);}
  s.of();
};
/** Four tall doors, one a hand open. */
export const dormLockers=s=>{
  s.of('paint');s.box(0,.98,-.02,1.84,1.90,.46,0x4c5b55);s.of('metal');s.box(0,.04,0,1.80,.08,.42,iron);
  for(let i=0;i<4;i++){const x=-.69+i*.46;s.of('paint');s.rounded(x,1.0,.215,.435,1.82,.018,.006,[0x66756c,0x5f6f67,0x66756c,0x6b7a70][i]);for(let k=0;k<4;k++)s.box(x,1.68+k*.035,.2255,.20,.010,.003,0x2b3532);s.of('metal');s.box(x+.15,1.02,.232,.022,.12,.020,chrome);s.of('plain');s.box(x,1.52,.2265,.15,.055,.003,0xa49a7c);s.box(x,1.52,.2285,.14,.018,.002,0x8d8468,.04);}
  s.of('cloth');s.rounded(-.55,1.985,-.02,.62,.10,.34,.04,0x57382a);s.of('paint');s.rounded(.38,2.02,-.02,.50,.17,.36,.02,0x9b7f52);s.of();
};
/** A small desk with a lamp and what is left on it. seed 0..3: whose it is. */
export const dormDesk=seed=>s=>{
  s.of('wood');s.rounded(0,.72,0,.94,.035,.52,.010,oak);for(const x of [-.43,.43])for(const z of [-.21,.21])s.box(x,.35,z,.045,.70,.045,walnut);s.box(.22,.61,.02,.42,.15,.44,walnut);s.of('metal');s.box(.22,.62,.246,.10,.014,.014,brass);
  s.of('metal');s.lathe(-.36,.738,-.14,[[.07,0],[.07,.008],[.012,.03]],iron,undefined,16);s.tube([[-.36,.76,-.14],[-.36,1.02,-.16],[-.30,1.12,-.08]],.008,brass,9);s.of('paint');s.lathe(-.28,1.03,-.05,[[.08,0],[.05,.07],[.016,.09]],[green,wine,iron,navy][seed%4],undefined,16);
  books(s,.20,.738,-.15,.40,.2,seed*7+3,.2,1);
  if(seed===0){mug(s,-.10,.738,.10,0x23292a);papers(s,.12,.738,.10,.05,3);}
  if(seed===1){s.of('plain');s.box(.04,.744,.10,.34,.010,.24,white,0,.02);s.box(.04,.751,.10,.28,.002,.006,red);s.cylinder(.27,.748,.10,.006,.006,.15,red,H);}
  if(seed===2){s.of('rubber');s.rounded(-.06,.79,.09,.15,.10,.07,.012,0x23292a);s.cylinder(-.06,.79,.14,.036,.036,.05,0x23292a,H);s.of('plain');for(let i=0;i<4;i++)s.cylinder(.12+i*.05,.762,.14-.03*(i%2),.017,.017,.048,i%2?mustard:iron);}
  if(seed===3){s.of('plain');for(let i=0;i<4;i++)s.box(.06+i*.012,.742+i*.004,.10,.30,.004,.20,i%2?cream:0xc99a8a,0,.05*i);s.of('metal');s.ring(.30,.746,.14,.026,.003,brass,H);s.box(.30,.744,.19,.010,.003,.06,brass);}
  s.of();
};
/** Bed linen on a line, w wide along x. */
export const sheetLine=(s,w=3.6,seed=1)=>{
  s.of('metal');for(const e of [-1,1]){s.cylinder(e*(w/2+.12),1.02,0,.026,.026,2.04,0x7d8883);s.cylinder(e*(w/2+.12),.03,0,.20,.22,.06,iron);s.box(e*(w/2+.12),1.98,0,.03,.03,.40,0x7d8883);}
  s.of('rubber');s.box(0,1.97,0,w+.22,.008,.008,0xaeb2a6);
  const n=Math.max(1,Math.round(w/1.75));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w/n,wide=w/n-.10;s.of('cloth');s.drape(x,1.97,0,wide,.42+.10*((i+seed)%2),3+((i+seed)%2),.035,[0xb9bdb0,0xc6c2ae,0xa9b1a8][(i+seed)%3]);s.of('wood');for(const e of [-1,1])s.box(x+e*(wide/2-.07),1.985,0,.014,.07,.022,oak);}
  s.of();
};
/** Where a training figure is kept: a back plate, two arms, a seat, nobody. */
export const figureStand=s=>{
  s.of('metal');s.rounded(0,.03,0,.72,.06,.60,.02,iron);s.box(0,.95,-.16,.07,1.84,.07,0x7d8883);s.rounded(0,.60,.04,.36,.04,.34,.012,steel);s.rounded(0,1.24,-.11,.36,.46,.03,.012,steel);
  for(const e of [-1,1]){s.tube([[e*.17,1.38,-.10],[e*.25,1.38,.02],[e*.22,1.36,.16]],.012,chrome,9);s.of('cloth');s.box(e*.20,1.13,-.085,.05,.28,.012,0x6a5d49);s.of('metal');}
  s.ring(0,1.72,-.10,.075,.010,chrome,H);s.of('plain');s.box(0,1.86,-.115,.30,.09,.006,white);s.of();
};
/** Three steps to sit on in the dark, along x. */
export const risers=(s,w=6.4)=>{
  for(let i=0;i<2;i++){const y=.22+i*.22,z=.30-i*.62;s.of('wood');s.box(0,y/2,z,w,y,.62,walnut);s.box(0,y+.012,z,w,.024,.63,oak);s.of('metal');s.box(0,y+.02,z+.31,w,.014,.012,brass);}s.of();
};
export const slippers=s=>{for(const [x,z,r,c] of [[-.42,0,.05,0x57382a],[-.14,.03,-.10,0x3f5a63],[.14,-.01,.02,0x59645d],[.42,.02,.16,0x6a4038]])for(const e of [-1,1]){s.of('cloth');s.rounded(x+e*.055,.018,z,.085,.022,.25,.010,c);s.block(x+e*.055,.045,z+.05,.088,.045,.09,.018,c,0,r);}s.of();};
export const gownHooks=s=>{s.of('wood');s.box(0,1.72,0,1.9,.10,.03,walnut);for(let i=0;i<4;i++)coatHung(s,-.72+i*.48,1.66,.07,[0x7f9a88,0x7f9a88,0x9ba39a,0x7f9a88][i],.05*(i-1),.86);s.of();};
export const linenStack=s=>{linens(s,-.20,0,0,.34,.42,5,3);linens(s,.20,0,0,.34,.42,4,6);};
