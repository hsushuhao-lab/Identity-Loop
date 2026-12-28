// CareHomeKit.js - what stands on the seventh floor, where old people live: beds with wooden ends, a wardrobe with
// a suitcase on it, four cups of tea, a mahjong table nobody has cleared. As in WingKit.js every piece is one mesh,
// origin on the floor, front towards +Z, metres. A bed has its head at -Z.
import {C} from './WingKit.js';
import {books,linens,mug,papers} from './FinishPieces.js';

const {cream,bone,oak,walnut,lip,brass,steel,chrome,iron,dark,red,wine,navy,linen,mustard,rubber,white,leaf}=C,H=Math.PI/2,TAU=Math.PI*2;
const frame=0x59645d,teak=0x6b4630,deep=0x4d3323,glow=0xffdca2,rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
const wheel=(s,x,z,r=.045)=>{s.of('rubber');s.cylinder(x,r,z,r,r,.03,rubber,0,H,12);s.of('metal');s.box(x,r*2+.01,z,.03,.04,.03,steel);};

// ---- a room for two -----------------------------------------------------------------------------------------
/** Flowers sewn on, and one side turned back: somebody slept here. what: the thing that says whose bed it is. */
export const careBed=(tone=0x7a4f4a,what='')=>s=>{
  s.of('wood');s.rounded(0,.62,-1.04,.98,.86,.05,.02,teak);s.rounded(0,1.06,-1.04,1.04,.06,.075,.02,deep);s.rounded(0,.47,1.04,.98,.56,.05,.02,teak);s.rounded(0,.76,1.04,1.04,.05,.075,.02,deep);
  for(const [z,y,h] of [[-1.012,.70,.42],[1.068,.48,.30]])for(const x of [-.24,.24])s.rounded(x,y,z,.40,h,.010,.004,0x7d5539);
  for(const e of [-1,1]){s.box(e*.455,.36,0,.035,.16,2.02,teak);for(const z of [-1.0,1.0])s.box(e*.44,.12,z,.06,.24,.06,deep);}
  s.of('cloth');s.rounded(0,.50,0,.90,.16,1.98,.05,0xb7b19a);s.rounded(-.04,.625,-.74,.60,.12,.36,.05,0xc6bfa4);
  s.sheet(.02,.60,.22,.96,1.50,tone,0,(x,z)=>.028+.022*Math.sin(x*6+z*4)+.016*Math.cos(z*11-x*5)+(x>.25&&z<-.35?.05*(x-.25)*4:0));for(const e of [-1,1])s.drape(e*.475,.622,.24,1.46,.30,6,.016,tone,1,H);s.rounded(.22,.655,-.44,.42,.05,.24,.022,cream,.05);
  s.of('plain');const petal=[0xd2b08a,0xc98f8a,0xd8ccaa,0x9fae8c];for(let i=0;i<13;i++){const x=-.36+rnd(i*3)*.70,z=-.18+rnd(i*7+2)*1.02,c=petal[i%4],y=.640+.022*Math.sin(x*6+(z-.22)*4)+.016*Math.cos((z-.22)*11-x*5);for(let k=0;k<4;k++){const a=k*H+i;s.box(x+Math.sin(a)*.026,y,z+Math.cos(a)*.026,.036,.004,.030,c,0,a);}s.box(x,y+.003,z,.018,.004,.018,mustard);}
  // The rail on the open side, for the night.
  s.of('metal');s.tube([[.50,.46,-.62],[.50,.86,-.60],[.50,.90,-.54],[.50,.90,.02],[.50,.86,.08],[.50,.46,.10]],.013,chrome,14,.25);for(const z of [-.40,-.18])s.cylinder(.50,.68,z,.008,.008,.42,chrome);
  if(what==='telegraph'){ // worn to the metal where a spoon hits it
    s.of('plain');for(let i=0;i<13;i++)s.box(.50,.916,-.50+i*.038+(i>3?.05:0),.022,.004,.010,i<4||i>4?0xd8d2bd:0x2b3230);s.of('metal');s.tube([[.38,.70,-.30],[.36,.70,-.18]],.005,chrome,2);s.oval(.385,.70,-.33,.019,.006,.028,chrome);
    s.of('cloth');s.box(.22,.700,-.72,.15,.020,.21,0x33454d,0,.3);s.of('plain');s.box(.225,.713,-.715,.13,.006,.19,cream,0,.3);for(let r=0;r<6;r++)for(let k=0;k<5;k++)s.box(.185+k*.020+r*.004,.7170,-.78+r*.026,(k+r)%3?.005:.013,.001,.004,iron,0,.3);s.of('paint');s.cylinder(.33,.705,-.60,.005,.005,.13,red,H,.5);
  }
  if(what==='lift'){ // white gloves over the rail, and the plate from the cage she drove
    s.of('cloth');for(const [z,t] of [[-.36,.05],[-.20,-.04]]){s.block(.508,.83,z,.026,.17,.095,.010,white,t);for(let k=0;k<4;k++)s.block(.508,.71-.01*(k%2),z-.036+k*.024,.020,.085,.019,.008,white,t);s.block(.508,.76,z+.056,.020,.075,.020,.008,white,-.5);}
    s.of('metal');s.rounded(0,1.235,-1.035,.70,.17,.022,.008,0x8f7f56);for(let i=0;i<8;i++){const x=-.287+i*.082;s.of('metal');s.cylinder(x,1.235,-1.020,.031,.031,.014,i===5?0xe2cf8e:0x5f583f,H,0,18);s.of(i===5?'lamp':'plain');s.cylinder(x,1.235,-1.0115,.024,.024,.004,i===5?0xf0dfa4:0x8d8468,H,0,18);s.of('plain');s.box(x,1.235,-1.0085,.006,.024,.002,iron);}
    s.of('metal');for(const x of [-.335,.335])s.cylinder(x,1.235,-1.021,.006,.006,.006,iron,H);
  }
  if(what==='roll'){
    s.of('cloth');s.box(-.02,.700,.12,.46,.020,.32,0x5d3a34,0,-.12);s.of('plain');for(const e of [-1,1]){s.box(-.02+e*.108,.714+(e>0?.0:.0),.12-e*.013,.205,.008,.295,white,0,-.12);for(let i=0;i<9;i++){s.box(-.04+e*.108,.7186,.12-e*.013-.115+i*.029,.12,.001,.004,0x4b4a40,0,-.12);if(e<0||i<8)s.tube([[.035+e*.108,.7195,.12-e*.013-.118+i*.029],[.042+e*.108,.7195,.12-e*.013-.110+i*.029],[.060+e*.108,.7195,.12-e*.013-.128+i*.029]],.0016,red,3);}}
    s.box(.30,.712,.02,.15,.045,.10,0x4b6b5c);for(let i=0;i<4;i++)s.cylinder(.255+i*.028,.742,.02,.008,.008,.085,i===2?0xc98f8a:white,H,0,8);s.cylinder(-.34,.700,.24,.008,.008,.07,white,0,H,8);
  }
  if(what==='needle'){
    s.of('wood');s.rounded(-.16,.735,.22,.40,.11,.28,.014,0x8a5a3a);s.shell(-.16,0,.22,[[-.14,.79],[-.16,.96],[-.172,.955],[-.155,.785]],.40,0x7d5033);s.of('cloth');s.box(-.16,.792,.22,.37,.006,.25,0x8d3b3b);
    s.of('plain');for(let i=0;i<7;i++)s.cylinder(-.30+(i%4)*.055,.812,.16+Math.floor(i/4)*.07,.019,.019,.034,[red,white,navy,mustard,0x4b6b5c,iron,cream][i],0,0,12);s.of('cloth');s.oval(-.03,.82,.27,.036,.030,.036,0xa04a44);s.of('metal');for(let i=0;i<5;i++)s.cylinder(-.045+i*.008,.855,.262+.01*(i%2),.0012,.0012,.035,chrome,.2*(i-2),.15*(i-2),4);s.tube([[-.02,.80,.15],[.00,.804,.23]],.004,chrome,1);s.ring(-.03,.80,.13,.014,.003,chrome,H);s.ring(-.005,.80,.13,.014,.003,chrome,H);
    s.of('plain');for(let i=0;i<8;i++)s.box(.16+(i%4)*.06,.692+.01*(i%2),-.02+Math.floor(i/4)*.05,.050,.003,.020,cream,0,.3*rnd(i));
  }
  s.of();
};
/** Clothes on a chair, a name in every collar; the uppermost is white and its strip has nothing on it. */
export const namedClothes=s=>{
  s.of('cloth');[0x5f6a72,0x7a5a4a,0x8c8468,0x4f5f55,0x8a5a5a,0x66707a,0xd2d1c5].forEach((c,i)=>{const y=.03+i*.048;s.rounded(.006*(i%3-1),y,0,.38,.046,.32,.018,c);s.of('plain');s.box(.02,y+.004,.1615,.10,.018,.002,cream);if(i<6)s.box(.02,y+.004,.1628,.07,.006,.001,0x7d3b31);s.of('cloth');});
  s.rounded(0,.352,.10,.20,.020,.09,.008,0xdad9cd);s.of('plain');s.box(0,.364,.105,.11,.002,.026,0xf0ead4);s.of();
};
/** One drawer, one door; what is on top depends on who lives there. */
export const bedsideChest=(seed=0)=>s=>{
  s.of('wood');s.box(0,.33,0,.46,.60,.40,teak);s.box(0,.03,0,.42,.06,.36,deep);s.rounded(0,.645,0,.50,.03,.44,.010,0x7d5539);s.box(0,.53,.203,.42,.15,.012,0x7d5539);s.box(0,.27,.203,.42,.32,.012,0x7d5539);s.of('metal');for(const y of [.53,.36])s.cylinder(y>.5?0:.16,y,.216,.012,.012,.02,brass,H);
  s.of('metal');s.lathe(-.13,.66,-.08,[[.06,0],[.06,.008],[.010,.022]],brass,undefined,14);s.cylinder(-.13,.76,-.08,.006,.006,.18,brass);s.of('cloth');s.lathe(-.13,.83,-.08,[[.095,0],[.060,.11]],[0xb8a27a,0x9c8f74,0xa8866a,0xb09a7a][seed%4],undefined,16);s.of('lamp');s.cylinder(-.13,.834,-.08,.080,.080,.004,glow);
  if(seed%4===0){s.of('wood');s.rounded(.10,.745,-.04,.20,.15,.10,.014,0x5a3d28);s.of('plain');s.box(.06,.75,.0115,.09,.10,.002,0x8d8468);s.box(.15,.77,.0115,.06,.03,.002,0xd8ccaa);s.of('metal');s.cylinder(.15,.72,.016,.014,.014,.01,brass,H);s.tube([[.19,.82,-.06],[.22,1.06,-.08]],.002,chrome,1);}
  if(seed%4===1){mug(s,.10,.66,.05,0x9fae8c);s.of('metal');s.cylinder(.13,.77,-.10,.045,.050,.22,0x7a3d3a);s.cylinder(.13,.895,-.10,.036,.045,.04,cream);}
  if(seed%4===2){books(s,.09,.66,-.06,.20,.18,seed+3,.14,1);s.of('plain');s.tube([[.0,.668,.12],[.06,.672,.10],[.12,.668,.12]],.004,iron,5);s.ring(.02,.668,.13,.020,.003,iron,H);s.ring(.075,.668,.13,.020,.003,iron,H);}
  if(seed%4===3){s.of('plain');s.lathe(.12,.66,-.06,[[.035,0],[.045,.05],[.022,.12],[.028,.15]],0x5f7f86,undefined,14);s.of('leaf');for(let i=0;i<5;i++)s.tube([[.12,.80,-.06],[.12+.05*Math.sin(i*1.3),.92,-.06+.05*Math.cos(i*1.3)]],.003,leaf,2);s.of('plain');for(let i=0;i<5;i++)s.oval(.12+.055*Math.sin(i*1.3),.935,-.06+.055*Math.cos(i*1.3),.022,.018,.022,i%2?0xc98f8a:0xd8ccaa);mug(s,.06,.66,.12,white);}
  s.of('wood');s.block(seed%2?-.02:.02,.725,.11,.11,.14,.012,.004,deep,-.22);s.of('plain');s.block(seed%2?-.02:.02,.726,.1175,.085,.112,.002,.0008,0xb9a88a,-.22);s.of();
};
/** Two doors, a mirror gone dark at the edge, a suitcase on top that has not been down for years. */
export const wardrobe=(seed=0)=>s=>{
  const tone=[teak,0x5f4030][seed%2];s.of('wood');s.box(0,1.02,-.02,1.04,1.86,.50,tone);s.box(0,.05,-.01,1.0,.10,.46,deep);s.rounded(0,1.965,0,1.10,.05,.58,.014,deep);for(const e of [-1,1]){s.rounded(e*.257,1.03,.238,.505,1.78,.022,.008,0x7d5539);for(const [y,h] of [[1.40,.86],[.50,.58]])if(e<0||y<1)s.rounded(e*.257,y,.251,.38,h,.010,.004,tone);}
  s.of('plain');s.box(.257,1.40,.252,.36,.88,.006,0x6f8380);s.box(.20,1.55,.2555,.05,.50,.001,0x93a5a1,.35);s.of('metal');for(const e of [-1,1])s.cylinder(e*.045,1.02,.258,.012,.014,.03,brass,H);
  s.of('cloth');s.rounded(-.12,2.10,-.02,.66,.22,.40,.035,[0x57382a,0x3f4c4f][seed%2]);s.of('metal');for(const x of [-.32,.08]){s.box(x,2.10,.183,.03,.20,.006,0x9c8450);}s.of('rubber');s.tube([[-.20,2.12,.185],[-.19,2.15,.21],[-.05,2.15,.21],[-.04,2.12,.185]],.009,dark,8);
  s.of('cloth');if(seed%2){s.rounded(.36,2.05,.0,.28,.13,.34,.05,0x8c8468);}else for(let i=0;i<3;i++)s.rounded(.37,2.02+i*.055,-.01,.27,.052,.33,.02,[white,0x9b7a6a,linen][i]);s.of();
};
/** Frames on a wall: weddings, a class, a dog, somebody in uniform. Back at z 0. */
export const photoWall=(seed=1)=>s=>{
  [[-.34,.16,.30,.38],[.02,.26,.34,.25],[.37,.12,.24,.32],[-.02,-.13,.26,.34],[.33,-.24,.32,.24],[-.37,-.24,.24,.24]].forEach(([x,y,w,h],i)=>{
    const lean=.05*(rnd(seed*5+i)-.5);s.of('wood');s.box(x,y,.012,w,h,.022,[deep,walnut,0x3a332c][(i+seed)%3],lean);s.of('plain');s.box(x,y,.0245,w-.045,h-.045,.002,0xcfc4a4,lean);const c=[0x8f7f63,0x7d7a66,0xa28d6d][(i*2+seed)%3];s.box(x,y,.0262,w-.085,h-.085,.001,c,lean);
    const n=1+Math.floor(rnd(seed*3+i)*3);for(let k=0;k<n;k++){const u=x+(k-(n-1)/2)*.062,v=y-.02;s.oval(u,v+.045,.0275,.015,.019,.0015,0x4f4534);s.rounded(u,v-.012,.0272,.048,.075,.002,.0008,k%2?0xd2c6a6:0x3a332a);}
  });s.of();
};
/** Bent cane on rockers, a cushion worn flat. */
export const rocker=s=>{
  s.of('wood');for(const e of [-1,1]){s.tube([[e*.27,.06,-.46],[e*.27,.015,-.10],[e*.27,.02,.22],[e*.27,.09,.52]],.017,0x8a6236,14);s.tube([[e*.27,.03,.18],[e*.27,.42,.24],[e*.27,.60,.22],[e*.28,.63,.02],[e*.27,.62,-.22]],.015,0x8a6236,12,.35);s.tube([[e*.27,.02,-.20],[e*.26,.42,-.22],[e*.25,.80,-.34],[e*.23,1.10,-.46]],.015,0x8a6236,10);}
  s.tube([[-.23,1.10,-.46],[0,1.14,-.48],[.23,1.10,-.46]],.015,0x8a6236,6);for(const [y,z] of [[.41,.23],[.41,-.22]])s.tube([[-.27,y,z],[.27,y,z]],.013,0x8a6236,1);
  for(let i=0;i<9;i++)s.tube([[-.23+i*.0575,.43,-.22],[-.225+i*.056,.80,-.345],[-.21+i*.0525,1.09,-.46]],.0055,0xa9834e,5);for(let i=0;i<8;i++)s.tube([[-.27,.42,-.20+i*.06],[.27,.42,-.20+i*.06]],.0055,0xa9834e,1);
  s.of('cloth');s.rounded(0,.455,.02,.46,.055,.42,.024,0x6a4038);s.block(0,.74,-.285,.38,.36,.05,.022,0x6a4038,-.30);s.drape(-.02,.955,-.375,.40,.52,3,.018,0x8c8468,1.02);s.of();
};
/** To lean on: two bent tubes, four rubber feet, a bag tied to the bar. */
export const walker=(tone=0x5f7a73)=>s=>{
  s.of('metal');for(const e of [-1,1]){s.tube([[e*.25,.03,-.22],[e*.25,.78,-.17],[e*.25,.86,-.10],[e*.25,.86,.12],[e*.25,.78,.18],[e*.25,.03,.24]],.0125,chrome,16,.3);s.tube([[e*.25,.40,-.195],[e*.25,.40,.21]],.009,chrome,1);s.of('rubber');s.cylinder(e*.25,.875,.01,.018,.018,.13,dark,H);for(const z of [-.22,.24])s.cylinder(e*.25,.025,z,.020,.024,.05,z>0?mustard:dark);s.of('metal');}
  for(const y of [.72,.46])s.tube([[-.25,y,-.18],[.25,y,-.18]],.010,chrome,1);s.of('cloth');s.rounded(0,.56,-.215,.30,.24,.07,.03,tone);s.of('plain');s.box(0,.63,-.253,.12,.05,.002,cream);s.of();
};
/** Oak and a flat cushion: the chairs of the day room. */
export const homeChair=(tone=0x7a4f4a)=>s=>{
  s.of('wood');for(const e of [-1,1]){s.box(e*.19,.22,.19,.036,.44,.036,teak);s.tube([[e*.19,0,-.21],[e*.19,.44,-.19],[e*.185,.92,-.255]],.019,teak,6);s.box(e*.19,.15,0,.022,.024,.36,teak);}
  s.rounded(0,.445,0,.43,.030,.42,.010,0x7d5539);for(const y of [.62,.74,.86])s.box(0,y,-.196-(y-.44)*.135,.36,.055,.018,teak);s.of('cloth');s.rounded(0,.477,.005,.39,.040,.37,.018,tone);s.of();
};

// ---- the day room ------------------------------------------------------------------------------------------------
/** Round, under a plastic cloth: chopsticks, a kettle, somebody's pills for the week. */
export const diningTable=(seed=0)=>s=>{
  s.of('wood');s.cylinder(0,.71,0,.54,.54,.035,teak,0,0,32);s.lathe(0,0,0,[[.26,0],[.25,.03],[.06,.10],[.05,.62],[.20,.69]],deep,undefined,18);s.of('cloth');s.cylinder(0,.733,0,.57,.57,.008,0xa7a07e,0,0,32);s.drape(0,.733,.545,.60,.62,4,.014,0xa7a07e);s.drape(0,.733,-.545,.60,.62,4,.014,0xa7a07e);
  s.of('plain');for(let i=0;i<14;i++){const a=i*2.4,r=.10+.40*rnd(i+seed);s.box(Math.sin(a)*r,.7385,Math.cos(a)*r,.05,.001,.05,i%2?0x8d5a4a:0x5f7a5c,0,a);}
  s.of('metal');s.lathe(.02,.738,-.05,[[.07,0],[.085,.02],[.085,.11],[.05,.15],[.012,.165]],0x9aa29b,undefined,18);s.tube([[.10,.80,-.05],[.15,.83,-.05],[.17,.87,-.05]],.011,0x9aa29b,6);s.of('rubber');s.tube([[-.05,.86,-.05],[0,.98,-.05],[.08,.87,-.05]],.007,dark,9);
  for(let i=0;i<3;i++)mug(s,.30*Math.sin(i*2.1+seed),.738,.30*Math.cos(i*2.1+seed),[white,0x9fae8c,0xb08a6a][i]);s.of('plain');s.box(-.24,.75,.10,.22,.022,.06,0x5f7f86,0,.3);for(let i=0;i<7;i++)s.box(-.24-.093*Math.cos(.3)+i*.031*Math.cos(.3),.763,.10+.093*Math.sin(.3)-i*.031*Math.sin(.3),.024,.004,.044,i<2?0x3b4a4d:0xbfd0cf,0,.3);
  s.of('paint');s.cylinder(-.16,.785,-.26,.036,.032,.095,0x7a3d3a);s.of('wood');for(let i=0;i<7;i++)s.cylinder(-.17+.004*i,.87,-.27+.006*(i%3),.0028,.0028,.20,lip,.05*(i%3-1),.05*(i%4-1.5),4);s.of();
};
const tile=(s,x,y,z,yaw,face)=>{s.of('plain');s.box(x,y,z,.026,.019,.036,0xd8d2bd,0,yaw);s.box(x,y-.0075,z,.0265,.006,.0365,0x3f6a55,0,yaw);if(face)s.box(x,y+.0099,z,.012,.0005,.020,face,0,yaw);};
/** Four places in the middle of a hand; one of them has already laid his open. */
export const mahjongTable=s=>{
  s.of('wood');s.box(0,.70,0,.92,.05,.92,deep);for(const e of [-1,1]){s.box(e*.445,.745,0,.05,.05,.94,teak);s.box(0,.745,e*.445,.94,.05,.05,teak);for(const z of [-1,1])s.box(e*.41,.34,z*.41,.055,.68,.055,teak);}for(let i=0;i<4;i++){const a=i*H;s.box(Math.sin(a)*.44,.665,Math.cos(a)*.44,a%Math.PI?.02:.26,.07,a%Math.PI?.26:.02,0x7d5539);}
  s.of('cloth');s.box(0,.729,0,.84,.008,.84,0x2f5a48);
  for(let k=0;k<4;k++){const a=k*H,c=Math.cos(a),q=Math.sin(a);for(let i=0;i<13;i++){const u=-.175+i*.0285,v=.33,x=u*c+v*q,z=v*c-u*q;if(k===1)tile(s,x,.743,z,a,[red,0x3f6a55,navy][i%3]);else{s.of('plain');s.block(x,.752,z,.026,.036,.019,.002,0xd8d2bd,0,a);}}
    for(let i=0;i<11-k*2;i++){const u=-.15+i*.0285,v=.24;for(let j=0;j<2;j++)tile(s,u*c+v*q,.743+j*.020,v*c-u*q,a);}}
  for(let i=0;i<19;i++){if(i===8)continue;tile(s,-.11+(i%6)*.042+.01*rnd(i),.743,-.10+Math.floor(i/6)*.055+.01*rnd(i+3),.5*(rnd(i*3)-.5),[red,0x3f6a55,navy,0,iron][i%5]);}
  s.of('plain');for(const [x,z] of [[.39,.18],[-.39,-.20]])for(let i=0;i<5;i++)s.box(x,.735+i*.003,z+.012*i,.06,.002,.008,i%2?red:0xd8d2bd);mug(s,.37,.733,-.36,0x9fae8c);s.of('metal');s.lathe(-.37,.733,.36,[[.045,0],[.048,.018],[.040,.018],[.038,.006]],0x8d958e,undefined,14);s.of();
};
/** Four cups on a low table, poured, and the pot. */
export const teaRow=s=>{
  s.of('wood');s.rounded(0,.43,0,2.5,.035,.46,.010,teak);for(const x of [-1.15,1.15])for(const z of [-.17,.17])s.box(x,.21,z,.045,.42,.045,deep);s.box(0,.17,0,2.3,.02,.36,deep);papers(s,.55,.18,.02,.2,4);
  for(let i=0;i<4;i++){const x=-1.0+i*.62;s.of('wood');s.cylinder(x,.4535,.02,.058,.058,.008,0x5b3a28,0,0,16);s.of('plain');s.lathe(x,.457,.02,[[.022,0],[.030,.008],[.040,.055],[.037,.055],[.026,.012]],0xd8d6c8,undefined,16);s.of('rubber');s.cylinder(x,.505,.02,.0365,.0365,.002,0x6a4320);}
  s.of('plain');s.lathe(1.10,.448,.0,[[.05,0],[.075,.02],[.082,.06],[.05,.105],[.03,.112],[.012,.13],[0,.134]],0x6a3f33,undefined,18);s.tube([[1.03,.49,.0],[.98,.51,0],[.96,.55,0]],.011,0x6a3f33,6);s.tube([[1.17,.54,0],[1.23,.53,0],[1.23,.48,0],[1.18,.47,0]],.008,0x6a3f33,8);s.of();
};
/** Waist high and made of wood, so that nobody feels looked after. Faces +Z; the desk is behind it. */
export const careCounter=(s,w=2)=>{
  s.of('wood');s.box(0,.50,.20,w,1.0,.06,teak);for(let i=0;i<Math.round(w/.45);i++)s.rounded(-w/2+(i+.5)*w/Math.round(w/.45),.52,.235,w/Math.round(w/.45)-.06,.78,.014,.006,0x7d5539);s.rounded(0,1.03,.17,w+.05,.04,.30,.012,deep);s.box(0,.06,.235,w,.12,.02,deep);
  s.rounded(0,.74,-.13,w,.035,.56,.010,oak);for(const x of [-w/2+.02,w/2-.02])s.box(x,.37,-.10,.035,.72,.50,teak);s.box(w/2-.30,.52,-.12,.44,.40,.46,teak);s.of('metal');for(const y of [.42,.60])s.box(w/2-.30,y,-.355,.14,.012,.014,brass);s.of();
};
/** Keys, a bell, a vase with three plastic flowers, the visitors' book. */
export const careSet=s=>{
  s.of('metal');s.lathe(-.42,0,0,[[.05,0],[.05,.006],[.042,.028],[.010,.040],[.010,.050]],brass,undefined,18);s.of('plain');s.lathe(.34,0,0,[[.035,0],[.05,.06],[.026,.15],[.034,.18]],0x5f7f86,undefined,14);s.of('leaf');for(let i=0;i<3;i++)s.tube([[.34,.16,0],[.34+.06*(i-1),.34+.03*i,.02*i]],.0035,leaf,3);s.of('plain');for(let i=0;i<3;i++)s.oval(.34+.062*(i-1),.355+.03*i,.02*i,.030,.022,.030,[0xc98f8a,0xd8ccaa,0xa04a44][i]);s.box(-.05,.010,.0,.26,.018,.19,0x3f5a53);s.box(-.05,.021,.0,.24,.004,.175,cream);s.of();
};
/** A rail of worn wood at the height of a hand, w long. Back at z 0. */
export const handRail=(s,w=2)=>{s.of('wood');s.rounded(0,.86,.075,w,.085,.034,.014,0x8a5f3c);s.of('metal');const n=Math.max(2,Math.round(w/.9)+1);for(let i=0;i<n;i++){const x=-w/2+.10+i*(w-.20)/(n-1);s.box(x,.84,.030,.045,.05,.06,brass);}s.of();};
/** The light well as one sees it from the day room: a low wall, posts, the board that shuts it to the ceiling. */
export const lightWell=(s,w=3.8,d=3.2)=>{
  for(const [x,z,l,yaw] of [[0,d/2,w,0],[0,-d/2,w,0],[w/2,0,d,H],[-w/2,0,d,H]]){
    s.of('paint');s.box(x,.42,z,l,.84,.16,0x8f8a72,0,yaw);s.box(x,2.86,z,l,.68,.14,0x8f8a72,0,yaw);s.of('wood');s.box(x,.865,z,l+.10,.05,.30,teak,0,yaw);s.box(x,2.50,z,l+.02,.07,.20,teak,0,yaw);s.box(x,.05,z,l+.02,.10,.18,deep,0,yaw);
    const n=Math.round(l/1.0);for(let i=0;i<=n;i++){const u=-l/2+.03+i*(l-.06)/n;s.box(x+u*Math.cos(yaw),1.68,z-u*Math.sin(yaw),.06,1.60,.10,teak,0,yaw);}
  }s.of();
};

// ---- the quiet room ---------------------------------------------------------------------------------------------
/** A long table against the wall and the one in front of it: a white figure in a niche, two red lamps that are always
    on, ash, oranges, cups of water. */
export const altar=s=>{
  s.of('wood');s.rounded(0,1.13,-.20,2.0,.055,.42,.012,0x5a2a20);for(const e of [-1,1]){s.shell(e*.92,0,-.20,[[-.16,0],[-.16,1.10],[.16,1.10],[.16,.90],[.05,.80],[.05,.10],[.14,0]],.06,0x4d231b);s.box(e*.99,1.19,-.20,.05,.09,.40,0x5a2a20);}s.box(0,1.03,-.02,1.80,.14,.03,0x6b342a);for(let i=0;i<6;i++)s.rounded(-.72+i*.29,1.03,.0,.22,.08,.012,.005,0x8a6a34);
  s.rounded(0,.80,.32,1.10,.05,.60,.012,0x5a2a20);for(const x of [-.50,.50])for(const z of [.08,.56])s.box(x,.39,z,.06,.78,.06,0x4d231b);s.box(0,.72,.60,1.0,.10,.03,0x6b342a);s.of('cloth');s.drape(0,.80,.625,.92,.36,5,.012,0x8d2f28);s.box(0,.60,.642,.60,.02,.004,0xb39245);
  s.of('wood');s.box(0,1.60,-.34,.72,.92,.03,0x4d231b);for(const e of [-1,1])s.box(e*.35,1.58,-.22,.04,.88,.24,0x5a2a20);s.rounded(0,2.06,-.21,.86,.07,.34,.014,0x5a2a20);s.box(0,1.99,-.10,.70,.10,.02,0x8a6a34);s.of('paint');s.box(0,1.62,-.322,.62,.74,.004,0x8a6a34);
  // She stands on a lotus and looks down a little.
  s.of('paint');s.lathe(0,1.16,-.20,[[.10,0],[.13,.02],[.12,.05],[.085,.06]],0xa79566,undefined,20);s.lathe(0,1.22,-.20,[[.075,0],[.085,.03],[.070,.16],[.078,.25],[.058,.31],[.026,.335]],0xd2cfc0,undefined,20);s.oval(0,1.595,-.195,.036,.046,.038,0xd2cfc0);s.lathe(0,1.60,-.205,[[.044,-.02],[.046,.02],[.030,.055],[.018,.075],[0,.085]],0xc6c2b2,undefined,16);for(const e of [-1,1])s.tube([[e*.062,1.51,-.19],[e*.072,1.43,-.13],[e*.012,1.425,-.105]],.020,0xd2cfc0,7);
  s.of('lamp');s.ring(0,1.60,-.305,.115,.005,0xe8c98a);for(const e of [-1,1]){s.lathe(e*.60,1.36,-.18,[[.030,0],[.038,.03],[.020,.085],[0,.11]],0xe8452c,undefined,12);s.of('metal');s.lathe(e*.60,1.16,-.18,[[.055,0],[.055,.012],[.015,.04],[.015,.17],[.034,.20]],brass,undefined,16);s.of('lamp');}
  s.of('metal');s.lathe(0,.825,.26,[[.05,0],[.09,.04],[.10,.09],[.115,.12],[.10,.12],[.085,.08]],brass,undefined,22);s.of('plain');s.cylinder(0,.925,.26,.088,.088,.006,0x9a958a,0,0,20);s.of('wood');for(let i=0;i<3;i++)s.cylinder(-.02+i*.02,1.0,.26+.006*(i%2),.0022,.0022,.17,0x8d3b30,0,.05*(i-1),4);s.of('lamp');for(let i=0;i<3;i++)s.oval(-.02+i*.02-.0085*(i-1),1.086,.26+.006*(i%2),.0032,.004,.0032,0xff8a4a);
  s.of('plain');for(const e of [-1,1]){s.lathe(e*.34,.825,.30,[[.05,0],[.09,.012],[.12,.035],[.112,.035],[.05,.016]],0xb9b7a6,undefined,18);for(let i=0;i<4;i++){const a=i*TAU/3;s.oval(e*.34+(i<3?Math.sin(a)*.045:0),.872+(i<3?0:.055),.30+(i<3?Math.cos(a)*.045:0),.036,.034,.036,0xc27a2c);}}
  for(let i=0;i<3;i++)s.lathe(-.10+i*.10,.825,.47,[[.016,0],[.026,.028],[.023,.028],[.013,.006]],0xd2cfc0,undefined,12);for(const e of [-1,1]){s.lathe(e*.82,1.16,-.20,[[.045,0],[.06,.07],[.03,.17],[.042,.20]],0x5f7f86,undefined,14);s.of('leaf');for(let i=0;i<5;i++)s.tube([[e*.82,1.34,-.20],[e*.82+.07*Math.sin(i*1.26),1.52+.04*(i%2),-.20+.06*Math.cos(i*1.26)]],.004,leaf,2);s.of('plain');for(let i=0;i<5;i++)s.oval(e*.82+.075*Math.sin(i*1.26),1.54+.04*(i%2),-.20+.065*Math.cos(i*1.26),.032,.026,.032,i%2?0xd8b45a:0xc9c3b0);}
  s.of();
};
/** To kneel on, a hollow in the middle. */
export const kneeler=s=>{s.of('wood');s.box(0,.05,0,.52,.10,.40,0x4d231b);s.of('cloth');s.rounded(0,.15,0,.50,.11,.38,.045,0x8d6a34,0,(a,b,c)=>.72+.5*Math.min(1,Math.hypot(a*3,c*4)));s.of();};

// ---- washing, dressing, sewing ---------------------------------------------------------------------------------------
/** A tub with high sides; the seat that goes down into it is hung on by the room. */
export const highTub=s=>{
  s.of('paint');s.shell(0,0,0,[[-.40,.12],[-.42,.86],[-.36,.88],[-.33,.34],[.33,.34],[.36,.88],[.42,.86],[.40,.12]],1.72,0xc3c0b0);for(const e of [-1,1])s.box(e*.86,.50,0,.05,.76,.80,0xc3c0b0);s.rounded(0,.09,0,1.70,.16,.74,.03,0x8d8f82);
  s.of('metal');s.tube([[-.88,.885,-.41],[.88,.885,-.41]],.016,chrome,1);s.tube([[-.88,.885,.41],[.88,.885,.41]],.016,chrome,1);s.box(.74,1.0,-.33,.16,.08,.08,steel);s.tube([[.74,1.02,-.33],[.74,1.12,-.32],[.70,1.14,-.20],[.70,1.06,-.16]],.014,chrome,9);for(const x of [.69,.79])s.cylinder(x,1.06,-.33,.022,.022,.03,x<.74?red:0x35596b);
  s.of('rubber');s.box(0,.350,0,1.40,.014,.52,0x5f7a80);s.of('plain');s.box(-.60,.70,.425,.22,.12,.004,0x5f7f86);s.of('metal');s.cylinder(-.72,1.05,.0,.045,.05,1.85,steel);s.box(-.72,.16,0,.22,.08,.34,iron);s.cylinder(-.72,1.99,0,.055,.055,.05,iron);s.of();
};
/** The seat of the hoist: origin at the column, it reaches over the tub. */
export const hoistSeat=s=>{s.of('metal');s.box(.05,.0,0,.16,.10,.12,frame);s.tube([[.08,0,0],[.34,.02,0],[.55,.02,0]],.024,chrome,6);s.of('paint');s.rounded(.62,-.10,.0,.42,.035,.42,.015,0xb9b7a6);s.rounded(.62,.14,-.21,.42,.46,.035,.015,0xb9b7a6);s.of('rubber');for(let i=0;i<4;i++)s.box(.62,-.079,-.12+i*.08,.30,.004,.02,0x5f7a80);s.of('metal');for(const e of [-1,1])s.tube([[.62+e*.23,.04,-.20],[.62+e*.23,.09,.0],[.62+e*.23,.04,.17]],.012,chrome,8);s.of('cloth');s.box(.62,.045,-.02,.44,.045,.02,0x6a5d49);s.of();};

/** To lift somebody out of bed: two legs that go under it, a mast, an arm, and the cloth one hangs in. Origin
    between the legs, the arm reaches to +Z. */
export const slingHoist=s=>{
  s.of('paint');for(const e of [-1,1]){s.tube([[e*.10,.085,-.42],[e*.27,.085,-.30],[e*.29,.085,.62]],.026,0x8f9a92,10);}s.rounded(0,.10,-.42,.34,.07,.13,.02,0x8f9a92);s.rounded(0,.86,-.42,.075,1.50,.085,.016,0x8f9a92);
  for(const [x,z] of [[-.24,-.38],[.24,-.38],[-.29,.60],[.29,.60]])wheel(s,x,z,.034);
  s.tube([[0,1.55,-.40],[0,1.80,-.20],[0,1.86,.12],[0,1.80,.42]],.030,0x8f9a92,14);s.of('metal');s.tube([[0,.92,-.36],[0,1.70,-.17]],.020,chrome,1);s.cylinder(0,1.02,-.335,.032,.032,.34,steel,.24);
  s.of('rubber');s.rounded(0,1.13,-.50,.20,.26,.08,.02,dark);s.of('paint');s.rounded(0,1.17,-.545,.05,.05,.02,.008,red);s.of('metal');s.tube([[-.19,1.22,-.44],[-.19,1.22,-.56],[.19,1.22,-.56],[.19,1.22,-.44]],.013,chrome,12,.2);
  s.cylinder(0,1.74,.42,.010,.010,.11,chrome);s.tube([[-.24,1.64,.42],[-.14,1.69,.42],[.14,1.69,.42],[.24,1.64,.42]],.016,steel,9);
  s.of('cloth');for(const e of [-1,1])for(const z of [-.13,.15])s.tube([[e*.235,1.63,.42],[e*.225,1.42,.42+z*.8],[e*.20,1.24,.42+z]],.007,0x4d6878,4);
  s.shell(0,1.0,.42,[[-.17,.30],[-.20,.12],[-.12,.0],[.06,-.03],[.19,.07],[.20,.25],[.18,.25],[.165,.09],[.05,.005],[-.10,.03],[-.175,.13],[-.15,.30]],.38,0x6b8794);s.of('plain');s.box(0,1.16,.216,.13,.06,.002,cream);s.of();
};
/** Folded sheets, rolls of bandage in their bins, a box of gloves: three open boards, 2 m wide. */
export const bandageShelf=s=>{
  s.of('wood');for(const x of [-1,-.02,1])s.box(x,.80,0,.035,1.60,.38,deep);for(const y of [.10,.56,1.02,1.58])s.rounded(0,y,0,2.02,.03,.40,.008,0x7d5539);s.box(0,.83,-.185,2.0,1.5,.012,teak);
  for(const [x,y,n,k] of [[-.76,.115,6,1],[-.33,.115,5,2],[.24,.115,6,3],[-.74,.575,5,4],[-.30,.575,3,5]])linens(s,x,y,.01,.38,.30,n,k);
  // Crepe bandages, lying on their sides, one of them come undone.
  s.of('plain');for(const [x,y] of [[.25,.575],[.70,.575],[.70,.115]]){s.rounded(x,y+.075,.02,.40,.15,.30,.012,0x8b9a8f);s.box(x,y+.08,.1715,.16,.07,.002,cream);}
  s.of('cloth');for(let i=0;i<9;i++){const x=-.86+i*.095,y=1.035+.036;s.cylinder(x,y,.06,.036,.036,.10,i%4?0xc9bda0:0xbfae92,H);s.cylinder(x,y,.111,.012,.012,.004,oak,H);if(i<7)s.cylinder(x+.045,y+.064,.05,.036,.036,.10,i%3?0xcfc6ac:0xc2b79d,H);}
  s.box(.16,1.040,.05,.09,.004,.24,0xc9bda0);s.box(.16,.93,.198,.09,.21,.004,0xc9bda0);s.cylinder(.16,1.075,-.06,.040,.040,.09,0xc9bda0,0,H);
  s.of('plain');s.rounded(.47,1.095,.02,.26,.12,.14,.008,0x5f7f86);s.oval(.47,1.158,.02,.07,.018,.03,white);for(let i=0;i<3;i++)s.box(.80,1.05+i*.032,.02,.26,.028,.20,[0xb7b19a,0xa9b1a8,0xb9a88a][i],0,.06*(i-1));
  s.of();
};
/** What is stuck to the floor to learn a transfer by: where the chair stands, where the feet go, which way one turns. */
export const transferMarks=s=>{
  s.of('paint');const tape=0xb39a52,step=0x6f8a86,line=(x,z,l,yaw,c=tape)=>s.box(x,.004,z,l,.003,.045,c,0,yaw);
  for(const [x,z,l,yaw] of [[-.36,0,1.10,H],[.36,0,1.10,H],[0,.55,.72,0]])line(.05+x*Math.cos(.35)+z*Math.sin(.35),.42-x*Math.sin(.35)+z*Math.cos(.35),l,yaw+.35);
  for(const [x,z,l,yaw] of [[-.30,-.80,.62,H],[.30,-.80,.62,H],[0,-1.10,.60,0]])line(x+.45,z,l,yaw);
  for(const [x,z,yaw] of [[-.30,-.62,H],[-.30,-.42,H+.2]]){s.block(x,.004,z,.10,.003,.17,.0014,step,0,yaw);s.block(x-.13*Math.sin(yaw),.004,z-.13*Math.cos(yaw),.075,.003,.07,.0014,step,0,yaw);}
  for(let i=0;i<7;i++){const a=-.95+i*.27;s.box(-.12-.62*Math.cos(a),.004,-.28+.62*Math.sin(a),.13,.003,.035,tape,0,a+H);}for(const e of [-1,1])s.box(-.44+.02*e,.004,-.80+.06*e,.15,.003,.035,tape,0,-.35+e*.7);
  s.of();
};
/** A track to walk along beside the walker, l long: two lines, one more for every step. */
export const walkTrack=(s,l=4)=>{s.of('paint');for(const e of [-1,1])s.box(e*.42,.004,0,.045,.003,l,0xb39a52);const n=Math.round(l/.5);for(let i=0;i<=n;i++)s.box(0,.004,-l/2+i*l/n,i%4?.30:.80,.003,i%4?.03:.045,i%4?0x6f8a86:0xb39a52);s.of();};
/** The board on which one learns to put a wristband on: a frame and the hook in its middle. Back at z 0. */
export const bandBoard=s=>{s.of('wood');s.rounded(0,0,.012,.78,.56,.024,.008,teak);for(const e of [-1,1]){s.box(e*.375,0,.028,.03,.56,.016,deep);s.box(0,e*.265,.028,.78,.03,.016,deep);}s.of('metal');s.tube([[.243,.125,.024],[.243,.125,.075],[.243,.150,.082]],.005,brass,5);s.of();};
/** A band of a size to teach with, hanging from its hook: the strip for the name is in front. Origin at the hook. */
export const teachingBand=s=>{s.of('plain');for(let i=0;i<18;i++){const a=i*TAU/18;s.box(Math.sin(a)*.085,-.085+Math.cos(a)*.085,0,.031,.004,.050,0xc4d0cc,-a);}s.box(0,-.172,.029,.19,.062,.006,0x8fa9a6);s.box(0,-.172,.0325,.186,.058,.001,0xe4e0cf);for(const e of [-1,1])s.cylinder(e*.088,-.172,.034,.006,.006,.005,0x5f7f86,H);s.of();};

/** Plastic seat with arms, holes for the water. */
export const showerChair=s=>{s.of('metal');for(const x of [-.21,.21])for(const z of [-.18,.18])s.cylinder(x,.22,z,.012,.012,.44,chrome);s.of('rubber');for(const x of [-.21,.21])for(const z of [-.18,.18])s.cylinder(x,.018,z,.020,.022,.036,dark);s.of('paint');s.rounded(0,.45,0,.48,.045,.42,.02,0xb9b7a6);s.rounded(0,.72,-.20,.44,.22,.03,.014,0xb9b7a6);s.of('metal');for(const e of [-1,1]){s.tube([[e*.21,.46,-.20],[e*.21,.82,-.215]],.011,chrome,1);s.tube([[e*.24,.46,.17],[e*.25,.66,.17],[e*.25,.68,-.16]],.011,chrome,7);}s.of('rubber');for(let i=0;i<12;i++)s.cylinder(-.12+(i%4)*.08,.4735,-.10+Math.floor(i/4)*.09,.010,.010,.002,dark,0,0,8);s.of();};
/** Tiles as high as a shoulder, w along x, a line of green ones on top. Back at z 0. */
export const tiledWall=(s,w=2,h=1.5,tile=.20)=>{s.of('paint');s.box(0,h/2,.006,w,h,.012,0xaeb2a6);const n=Math.round(w/tile),m=Math.round(h/tile);s.of('plain');for(let i=1;i<n;i++)s.box(-w/2+i*w/n,h/2,.0125,.005,h,.001,0x7d877d);for(let j=1;j<m;j++)s.box(0,j*h/m,.0125,w,.005,.001,0x7d877d);for(let i=0;i<n;i++)if(rnd(i*7+w)>.72)s.box(-w/2+(i+.5)*w/n,(Math.floor(rnd(i)*m)+.5)*h/m,.0128,w/n-.012,h/m-.012,.001,[0x9ba39a,0xb7b7a6,0x929b90][i%3]);s.of('paint');s.box(0,h+.02,.010,w,.04,.022,0x5f7a73);s.of();};
/** Bent steel to hold on to. */
export const grabRail=(s,w=.7)=>{s.of('metal');s.tube([[-w/2,.95,0],[-w/2,.95,.07],[w/2,.95,.07],[w/2,.95,0]],.016,chrome,14,.15);for(const e of [-1,1])s.cylinder(e*w/2,.95,.006,.036,.036,.012,steel,H);s.of();};
/** A treadle machine in its table, black and gold, a sleeve still under the foot. */
export const sewingMachine=s=>{
  s.of('wood');s.rounded(0,.755,0,1.06,.045,.46,.012,oak);s.box(-.38,.66,0,.24,.14,.40,walnut);s.of('metal');for(const e of [-1,1]){s.tube([[e*.36,.72,-.12],[e*.30,.40,0],[e*.38,.03,-.18]],.014,iron,8);s.tube([[e*.36,.72,.12],[e*.30,.40,0],[e*.38,.03,.18]],.014,iron,8);s.box(e*.38,.02,0,.04,.03,.44,iron);}s.box(0,.30,-.06,.62,.02,.02,iron);s.block(0,.13,.04,.34,.018,.26,.006,iron,.18);s.ring(.31,.36,-.02,.17,.012,iron,0,H);
  s.of('rubber');s.rounded(.04,.80,.0,.44,.045,.19,.018,0x15191a);s.rounded(.21,.93,.0,.09,.24,.11,.030,0x15191a);s.rounded(.02,1.05,.0,.44,.10,.10,.040,0x15191a);s.rounded(-.17,.95,.0,.07,.16,.09,.024,0x15191a);s.of('metal');s.cylinder(-.17,.85,.02,.004,.004,.08,chrome);s.cylinder(-.17,.84,-.01,.006,.006,.08,chrome);s.cylinder(.29,1.03,0,.075,.075,.025,steel,0,H);s.box(-.17,.825,.02,.03,.006,.05,chrome);s.cylinder(-.02,1.13,0,.003,.003,.07,chrome);s.of('plain');s.cylinder(-.02,1.14,0,.018,.018,.045,red);for(let i=0;i<5;i++)s.box(-.10+i*.065,1.05,.0515,.04,.006,.001,brass,.3*(i%3-1));
  s.of('cloth');s.sheet(-.24,.782,.10,.40,.34,0xcfccbc,.2,(x,z)=>.008+.014*Math.sin(x*14+z*9));s.drape(-.28,.79,.24,.34,.40,2,.02,0xcfccbc);s.of();
};
/** Paper flowers half finished, scissors, a pot of paste. */
export const craftSet=s=>{s.of('plain');for(let i=0;i<9;i++){const x=-.9+rnd(i)*1.7,z=-.28+rnd(i*3)*.56,c=[0xc98f8a,0xd8b45a,0x9fae8c,0xd2c6c0][i%4];for(let k=0;k<5;k++){const a=k*TAU/5+i;s.box(x+Math.sin(a)*.030,.008,z+Math.cos(a)*.030,.036,.003,.034,c,0,a,.35);}s.oval(x,.014,z,.014,.010,.014,mustard);}for(let i=0;i<5;i++)s.box(-.2+i*.16,.003+.001*i,.05*(i%3-1),.15,.002,.21,[0xc98f8a,0xd8ccaa,0x9fae8c,0xb9a5b0,0xd8b45a][i],0,rnd(i)*2);s.of('metal');s.box(.42,.010,-.16,.012,.004,.13,chrome,0,.5);s.box(.42,.012,-.16,.012,.004,.13,chrome,0,.9);s.of('rubber');for(const a of [.5,.9])s.ring(.42-Math.sin(a)*.085,.010,-.16-Math.cos(a)*.085,.022,.005,0x7a3d3a,H);s.of('plain');s.lathe(-.55,0,.24,[[.045,0],[.05,.07],[.044,.07],[.04,.05]],0xb9b7a6,undefined,14);s.of();};
/** Goldfish under a lamp: the one thing on the floor that is always awake. */
export const fishTank=s=>{
  s.of('wood');s.box(0,.34,0,.98,.62,.40,teak);s.box(0,.02,0,.94,.04,.36,deep);s.rounded(0,.665,0,1.04,.03,.44,.010,deep);for(const e of [-1,1]){s.rounded(e*.245,.34,.203,.45,.52,.012,.005,0x7d5539);s.of('metal');s.cylinder(e*.05,.38,.216,.010,.010,.02,brass,H);s.of('wood');}
  s.of('plain');s.box(0,.70,0,.90,.04,.34,0x8a7a50);for(let i=0;i<22;i++)s.oval(-.42+rnd(i)*.84,.725,-.13+rnd(i*3)*.26,.022,.012,.018,[0x9c8f6a,0x6f6a50,0xb0a47c][i%3]);s.box(0,.91,-.168,.90,.38,.004,0x1f4a44);s.of('metal');for(const e of [-1,1])for(const z of [-.172,.172])s.box(e*.452,.90,z,.014,.42,.014,0x3b4744);for(const z of [-.172,.172]){s.box(0,1.105,z,.92,.014,.014,0x3b4744);s.box(0,.692,z,.92,.014,.014,0x3b4744);}
  s.of('leaf');for(const [x,z,h] of [[-.34,-.08,.26],[-.27,.05,.18],[.30,-.06,.28],[.38,.04,.16]])for(let k=0;k<5;k++)s.tube([[x,.72,z],[x+.02*Math.sin(k*2),.72+h*.5,z+.02*Math.cos(k*2)],[x+.05*Math.sin(k*2+.6),.72+h*(.8+.05*k),z+.03*Math.cos(k*2+.6)]],.005,0x4d7a45,4);
  for(const [x,y,z,e] of [[-.08,.93,.05,1],[.13,.84,-.05,-1],[.02,1.0,-.08,1]]){s.of('paint');s.oval(x,y,z,.040,.022,.013,0xd0682c);s.of('cloth');s.box(x-e*.050,y+.004,z,.034,.036,.003,0xd98a4a,e*.5);s.of('plain');s.oval(x+e*.028,y+.004,z+.011,.004,.004,.003,dark);}
  s.of('wood');s.rounded(0,1.145,0,.96,.06,.40,.012,deep);s.of('lamp');s.box(0,1.112,0,.80,.004,.10,0xe6f0cf);s.of();
};
/** Three blades and two chains. */
export const ceilingFan=s=>{s.of('metal');s.cylinder(0,3.17,0,.075,.055,.06,0x7d5f3c);s.cylinder(0,3.0,0,.013,.013,.34,brass);s.lathe(0,2.72,0,[[.03,0],[.11,.03],[.13,.08],[.09,.14],[.03,.16]],0x7d5f3c,undefined,20);for(let i=0;i<3;i++){const a=i*TAU/3+.3;s.box(Math.sin(a)*.20,2.79,Math.cos(a)*.20,.05,.010,.18,brass,0,a);s.of('wood');s.block(Math.sin(a)*.60,2.795,Math.cos(a)*.60,.145,.012,.66,.005,0x7d5539,.0,a);s.of('metal');}s.tube([[.04,2.72,.03],[.045,2.50,.03]],.0025,brass,1);s.oval(.045,2.49,.03,.010,.014,.010,brass);s.of();};
/** Woven, with a border, w by d. */
export const rug=(w,d,tone=0x7a5a44,edge=0xa8895a)=>s=>{s.of('cloth');s.box(0,.005,0,w,.009,d,edge);s.box(0,.007,0,w-.14,.010,d-.14,tone);s.box(0,.0085,0,w-.34,.010,d-.34,edge);s.box(0,.0095,0,w-.40,.010,d-.40,tone);const n=Math.max(1,Math.round((w-.5)/.62));for(let i=0;i<n;i++)s.box(-(w-.5)/2+(i+.5)*(w-.5)/n,.0105,0,.17,.010,.17,edge,0,Math.PI/4);for(const e of [-1,1])for(let i=0;i<Math.round(d/.09);i++)s.box(e*(w/2+.025),.004,-d/2+.05+i*.09,.05,.004,.018,edge);s.of();};
