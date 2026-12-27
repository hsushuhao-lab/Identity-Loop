// What stands in a doctor's room, drawn like the rest of the furniture (WingKit.js):
// origin on the floor, front towards +Z, metres. Each speciality has the things only it has.
import {C} from './WingKit.js';
import {clipboard,door,linens,mug,papers} from './FinishPieces.js';

const {enamel,pale,cream,bone,oak,walnut,brass,steel,chrome,iron,dark,red,wine,blue,navy,linen,mustard,rubber,glass,white}=C;
const Q=Math.PI/2,TAU=Math.PI*2,{sin,cos}=Math,rnd=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
const castors=(s,points,r=.032)=>{for(const [x,z] of points){s.of('rubber');s.cylinder(x,r,z,r,r,.024,rubber,0,Q,10);s.of('metal');s.box(x,r*2+.012,z,.03,.035,.026,steel);}};
const star=(s,x,z,r=.24,n=5)=>{for(let i=0;i<n;i++){const a=i*TAU/n+.2;s.of('metal');s.tube([[x,.10,z],[x+sin(a)*r*.6,.085,z+cos(a)*r*.6],[x+sin(a)*r,.065,z+cos(a)*r]],.013,chrome,4);}castors(s,Array.from({length:n},(_,i)=>[x+sin(i*TAU/n+.2)*r,z+cos(i*TAU/n+.2)*r]),.026);};

// ---- the door in the corridor ---------------------------------------------------------------
export {door};
/** The same door standing open against the wall, seen from inside the room. Hinge at the origin. */
export const openLeaf=(tone=0x5c7069)=>s=>{
  s.of('paint');s.box(.485,1.045,0,.97,2.075,.045,tone);s.of('wood');for(const f of [-1,1]){for(const x of [.60,.87])s.box(x,1.42,f*.028,.022,.98,.012,0x57432f);for(const y of [.925,1.915])s.box(.735,y,f*.028,.292,.022,.012,0x57432f);}
  s.of('metal');for(const f of [-1,1]){s.box(.485,.155,f*.0245,.90,.25,.004,0x8b938d);s.rounded(.89,1.0,f*.028,.05,.21,.012,.005,chrome);s.tube([[.89,1.035,f*.028],[.89,1.035,f*.073],[.785,1.032,f*.078]],.0095,chrome,8,.2);}
  for(const y of [.22,1.05,1.88])s.cylinder(0,y,.026,.012,.012,.10,steel);s.of();
};
/** Housing of the number that lights up over a door. */
export const callBox=s=>{s.of('metal');s.rounded(0,0,0,.56,.24,.10,.012,iron);s.box(0,.127,.01,.58,.012,.13,0x4a5450);s.cylinder(.235,-.085,.052,.011,.011,.006,red,Q);s.tube([[-.2,.12,-.02],[-.2,.30,-.04]],.008,iron,2);s.of();};

// ---- in every room -----------------------------------------------------------------------------
/** Examination couch along X, head at -X: vinyl that has split, paper off the roll, a step. */
export const couch=(tone=enamel)=>s=>{
  s.of('metal');for(const x of [-.80,.80])for(const z of [-.27,.27]){s.tube([[x,.02,z],[x,.60,z]],.016,chrome,1);s.cylinder(x,.014,z,.022,.022,.028,rubber);}
  for(const z of [-.27,.27])s.tube([[-.80,.17,z],[.80,.17,z]],.011,chrome,1);for(const x of [-.80,.80])s.tube([[x,.17,-.27],[x,.17,.27]],.011,chrome,1);s.box(0,.605,0,1.82,.05,.60,steel);
  s.of('cloth');s.rounded(.27,.675,0,1.32,.10,.64,.035,tone);s.rounded(-.66,.725,0,.52,.10,.64,.035,tone,0);
  s.of('plain');s.sheet(.12,.732,0,1.58,.48,white,.012,(u,v)=>(u<-.40?.052*Math.min(1,(-.40-u)*8):0)+.004*sin(u*31+v*8)+.003*cos(v*27));s.box(.905,.60,.03,.006,.27,.46,white,.05);
  s.cylinder(-.945,.70,0,.045,.045,.52,white,Q,0,14);s.of('metal');s.tube([[-.945,.70,-.29],[-.945,.70,.29]],.007,chrome,1);
  s.of('cloth');s.rounded(-.68,.80,.02,.30,.07,.36,.03,linen);s.of('plain');s.box(.46,.727,.27,.11,.004,.03,0x4e5a55,0,.5);
  s.of('metal');for(const x of [.18,.62])for(const z of [.45,.72])s.box(x,.10,z,.022,.20,.022,steel);s.of('rubber');s.box(.40,.205,.585,.50,.018,.32,0x2c3331);for(let i=0;i<7;i++)s.box(.40,.2155,.465+i*.04,.48,.004,.008,0x424a47);s.of();
};
/** The doctor's desk: old monitor, keyboard, blood pressure gauge, prescription pad. */
export const doctorDesk=(seed=1)=>s=>{
  s.of('wood');s.rounded(0,.745,0,1.45,.045,.72,.012,oak);s.box(0,.45,-.32,1.35,.54,.02,walnut);for(const x of [-.66,.30])s.box(x,.36,0,.03,.72,.64,walnut);s.box(.685,.36,0,.03,.72,.64,walnut);
  for(let i=0;i<3;i++){s.box(.49,.61-i*.215,.318,.37,.20,.016,oak);s.of('metal');s.box(.49,.63-i*.215,.332,.11,.014,.016,brass);s.of('wood');}
  s.of('paint');s.shell(-.36,.77,-.06,[[.17,.05],[.18,.36],[.14,.375],[-.02,.36],[-.20,.30],[-.22,.10],[-.10,.05]],.40,0xa9a48f);s.rounded(-.36,.79,-.04,.26,.04,.24,.012,0x9a9582);
  s.of('rubber');s.rounded(-.36,.975,.115,.335,.265,.02,.010,0x111816);s.of('paint');s.box(-.36,1.115,.116,.37,.02,.03,0xa9a48f);s.box(-.36,.832,.116,.37,.025,.03,0xa9a48f);s.of('lamp');s.cylinder(-.21,.832,.133,.004,.004,.003,0x7fae74,Q);
  s.of('plain');s.box(-.36,.782,.25,.44,.022,.15,0x9b9685,0,0,.05);for(let r=0;r<4;r++)for(let i=0;i<13;i++)s.box(-.55+i*.0315,.7965-r*.0018,.20+r*.031,.026,.008,.025,(i+r)%5?0xb7b2a0:0x8c8878);
  s.rounded(-.06,.782,.25,.055,.026,.09,.010,0xa9a48f);
  papers(s,.12,.768,.12,.1,4);clipboard(s,.42,.768,.06,-.2);mug(s,.60,.768,-.22,[wine,0x3f5a63,mustard][seed%3]);
  // Mercury gauge with its cuff, lid up.
  s.of('metal');s.box(.22,.785,-.20,.34,.035,.11,steel);s.box(.22,.93,-.25,.34,.26,.018,steel,0,0,-.08);s.of('plain');s.box(.22,.93,-.238,.05,.23,.004,white);s.box(.22,.90,-.2345,.008,.16,.002,0x8a8f90);s.of('cloth');s.rounded(.10,.805,-.10,.16,.05,.09,.02,navy);s.of('rubber');s.tube([[.16,.80,-.12],[.26,.79,-.06],[.30,.80,-.13],[.22,.81,-.18]],.006,rubber,9);
  // Stethoscope thrown down where he sat.
  s.tube([[.02,.775,-.10],[.10,.775,.0],[-.02,.775,.06],[-.10,.776,-.02],[-.03,.776,-.12]],.0065,rubber,14);s.of('metal');s.cylinder(-.045,.782,-.13,.022,.022,.012,chrome);s.of();
};
/** Swivel chair with arms: the doctor's. */
export const doctorChair=s=>{
  star(s,0,0,.27);s.of('metal');s.cylinder(0,.27,0,.026,.03,.34,chrome);s.of('cloth');s.rounded(0,.47,.02,.50,.085,.48,.035,0x37423f);s.rounded(0,.80,-.225,.46,.50,.07,.03,0x37423f,-.12);s.of('metal');s.tube([[0,.43,-.18],[0,.50,-.30],[0,.72,-.265]],.014,iron,7);
  s.of('rubber');for(const e of [-1,1]){s.tube([[e*.25,.45,-.05],[e*.29,.60,-.06],[e*.29,.655,.02]],.012,iron,6);s.rounded(e*.29,.67,.04,.05,.025,.25,.010,rubber);}
  // His coat over the back.
  s.of('cloth');s.drape(0,1.045,-.325,.44,.42,2.2,.018,white,1.08);s.box(0,1.052,-.275,.42,.02,.10,white);s.of();
};
export const patientStool=(tone=wine)=>s=>{star(s,0,0,.20,5);s.of('metal');s.cylinder(0,.26,0,.016,.016,.34,chrome);s.of('cloth');s.lathe(0,.42,0,[[.02,0],[.165,0],[.182,.022],[.178,.058],[.15,.072],[0,.076]],tone,undefined,22);s.of();};
/** Hand basin on a bracket, mirror, soap, a towel box, a bucket under the trap. */
export const basin=s=>{
  s.of('paint');s.rounded(0,.80,.05,.52,.14,.42,.05,white);s.rounded(0,.862,.07,.40,.02,.28,.009,0x9fa198);s.rounded(0,.855,-.13,.50,.10,.05,.015,white);
  s.of('metal');for(const e of [-.10,.10]){s.cylinder(e,.925,-.10,.011,.013,.05,chrome);s.box(e,.955,-.10,.055,.012,.012,chrome,0,e*6);}s.tube([[0,.90,-.10],[0,1.0,-.10],[0,1.02,-.05],[0,.985,.0]],.010,chrome,8);
  s.tube([[0,.73,.05],[0,.56,.05],[0,.50,-.02],[0,.54,-.09],[0,.56,-.17]],.018,steel,9);s.cylinder(0,.877,.07,.020,.020,.004,iron);
  s.of('metal');s.box(0,1.50,-.155,.42,.56,.012,0x6d7a78);s.of('plain');s.box(0,1.50,-.148,.385,.525,.004,0x7f918f);s.box(.09,1.62,-.1455,.012,.22,.001,0x97a7a5,.5);
  s.of('paint');s.rounded(.42,1.36,-.10,.27,.32,.12,.014,bone);s.of('plain');s.box(.42,1.185,-.10,.19,.05,.03,white);s.rounded(-.33,1.12,-.12,.075,.16,.08,.012,0x8fa7a0);s.box(-.33,1.02,-.09,.03,.03,.05,steel);
  s.of('paint');s.lathe(.05,0,.03,[[.105,0],[.135,.24],[.143,.25],[.137,.25],[.10,.01]],0x4c6b72,undefined,16);s.of('plain');for(let i=0;i<4;i++)s.box(0,1.10+i*.0,-.162,.62,.002,.002,0x6d7a70);
  // Tiles behind it, and what has run down them.
  for(let r=0;r<3;r++)for(let i=0;i<5;i++)s.box(-.38+i*.19,.98+r*.10-.02,-.168,.184,.094,.010,(i*3+r)%7===2?0x9ba39a:0xaeb2a6);s.of();
};
/** Weight below, height above: the beam scale of every clinic. */
export const heightScale=s=>{
  s.of('metal');s.rounded(0,.055,.06,.40,.08,.52,.02,steel);s.of('rubber');s.box(0,.099,.08,.34,.008,.40,0x343b39);for(let i=0;i<9;i++)s.box(0,.105,-.08+i*.04,.32,.004,.010,0x4a524f);
  s.of('paint');s.rounded(0,.72,-.20,.11,1.30,.07,.014,bone);s.of('metal');s.box(0,1.42,-.19,.46,.045,.035,chrome);for(let i=0;i<21;i++)s.box(-.20+i*.02,1.447,-.186,.0016,i%5?.006:.012,.030,iron);s.box(.06,1.42,-.17,.045,.07,.025,brass);s.box(-.14,1.385,-.17,.03,.05,.022,steel);
  s.box(0,1.72,-.20,.035,.64,.018,chrome);s.of('plain');for(let i=0;i<30;i++)s.box(.004,1.43+i*.02,-.1895,i%5?.012:.024,.0014,.001,iron);s.of('metal');s.box(0,1.90,-.10,.05,.012,.24,chrome);
  castors(s,[[-.16,-.17],[.16,-.17]],.028);s.of();
};
/** A light box on the wall; the lit face is laid over it by whoever switches it on. */
export const viewer=(w=.86)=>s=>{s.of('metal');s.rounded(0,0,0,w,.56,.09,.012,steel);s.of('plain');s.box(0,.01,.046,w-.06,.46,.004,0x8a948f);s.of('metal');s.box(0,.255,.052,w-.04,.022,.018,chrome);for(let i=0;i<8;i++)s.cylinder(-w/2+.07+i*(w-.14)/7,.242,.060,.007,.007,.014,chrome,0,Q);s.box(w/2-.05,-.255,.05,.03,.03,.012,iron);s.of();};
/** Pedal bins: clinical waste in a yellow bag, the other one for everything else. */
export const bins=s=>{
  [[-.17,0x8a7a3a],[.17,0x5f6d67]].forEach(([x,c],i)=>{s.of('paint');s.rounded(x,.22,0,.27,.40,.28,.03,i?0xa7a796:0x9a8b4b);s.of('plain');s.rounded(x,.415,0,.285,.03,.295,.012,c);s.of('paint');s.rounded(x,.455,-.005,.29,.05,.30,.02,i?0x8f9184:0x8a7a3a,i?.0:-.16);s.of('metal');s.box(x,.04,.17,.09,.016,.08,iron);});s.of();
};
/** Screen on castors: three frames of washed-out cloth, one torn off its rod. */
export const screen=(tone=pale)=>s=>{
  const at=[[-.86,0],[-.29,.16],[.29,.02],[.86,.18]];
  at.forEach(([x,z],i)=>{s.of('metal');s.tube([[x,.08,z],[x,1.72,z]],.012,chrome,1);castors(s,[[x,z]],.03);if(i)for(const y of [.22,1.68]){const [a,b]=at[i-1];s.tube([[a,y,b],[x,y,z]],.008,chrome,1);}});
  for(let i=1;i<4;i++){const [a,b]=at[i-1],[x,z]=at[i],yaw=-Math.atan2(z-b,x-a),torn=i===3;s.of('cloth');s.drape((a+x)/2+(torn?.05:0),torn?1.60:1.67,(b+z)/2,.52,.25,3.4,.020,tone,torn?.9:1,yaw);}s.of();
};

// ---- 外科 ---------------------------------------------------------------------------------------
/** Dressing trolley: drums, kidney dish, forceps in a jar, a pile that was started. */
export const dressing=s=>{
  s.of('metal');for(const x of [-.36,.36])for(const z of [-.21,.21])s.tube([[x,.07,z],[x,.90,z]],.011,chrome,1);castors(s,[[-.36,-.21],[.36,-.21],[-.36,.21],[.36,.21]],.035);
  for(const y of [.28,.88]){s.box(0,y,0,.74,.014,.45,chrome);for(const z of [-.222,.222])s.box(0,y+.03,z,.74,.045,.006,chrome);}s.tube([[.37,.82,-.18],[.45,.82,-.14],[.45,.82,.14],[.37,.82,.18]],.010,chrome,9);
  for(const [x,z,r,h] of [[-.23,-.07,.085,.15],[-.03,-.10,.065,.12]]){s.cylinder(x,.89+h/2,z,r,r,h,chrome);s.cylinder(x,.895+h,z,r*1.03,r*1.03,.014,steel);s.box(x,.925+h,z,.04,.02,.012,chrome);for(let i=0;i<9;i++)s.cylinder(x+sin(i*.7)*r,.89+h*.55,z+cos(i*.7)*r,.004,.004,.004,iron,Q);}
  s.lathe(.13,.888,-.09,[[.034,0],[.036,.12],[.040,.125]],glass,undefined,12);for(let i=0;i<4;i++)s.tube([[.13+.012*(i-1.5),.90,-.09],[.13+.035*(i-1.5),1.10+.02*(i%2),-.10+.02*(i%2)]],.0032,chrome,1);
  s.shell(-.08,.888,.11,[[.05,0],[.06,.035],[.055,.035],[.045,.006],[-.045,.006],[-.055,.035],[-.06,.035],[-.05,0]],.24,chrome);s.of('cloth');s.rounded(-.10,.905,.11,.10,.018,.07,.008,0x8f7a64);s.rounded(.22,.915,.10,.18,.05,.16,.015,white);s.cylinder(.25,.965,.10,.026,.026,.06,linen,0,Q,12);
  s.of('metal');for(let i=0;i<3;i++)s.box(.00+i*.022,.902,.10,.008,.006,.15,chrome,0,.2+i*.1);
  linens(s,-.16,.29,0,.30,.30,3,5);s.of('plain');s.box(.18,.345,.0,.24,.12,.30,0x9c9a88);s.box(.18,.346,.151,.15,.05,.002,cream);
  s.of('metal');s.ring(-.50,.72,.0,.13,.008,chrome,Q);s.lathe(-.50,.60,.0,[[.045,0],[.118,.115],[.128,.12]],chrome,undefined,18);s.of();
};
/** Lamp on a stand: a big dish with a cold bulb, elbow gone slack. */
export const standLamp=s=>{
  star(s,0,0,.26);s.of('metal');s.tube([[0,.10,0],[0,1.55,0]],.014,chrome,1);s.box(0,1.10,.0,.05,.09,.05,iron);s.tube([[0,1.52,0],[.02,1.80,.10],[.03,1.86,.34],[.03,1.80,.46]],.011,chrome,9);
  s.of('paint');s.oval(.03,1.72,.52,.15,.055,.15,0x9aa39b);s.lathe(.03,1.64,.53,[[.21,0],[.205,.02],[.13,.075],[.05,.10]],0x9aa39b,undefined,22);s.of('lamp');s.cylinder(.03,1.655,.53,.13,.13,.008,0x93a39b);s.of();
};
/** Steriliser drum on its cooker, gauge, hose. */
export const steriliser=s=>{
  s.of('paint');s.box(0,.38,0,.62,.76,.50,0x7b8a83);s.box(0,.40,.253,.54,.62,.010,0x889690);s.of('metal');s.box(.20,.44,.265,.018,.14,.016,chrome);s.rounded(0,.775,0,.66,.03,.54,.010,steel);
  s.cylinder(0,.98,0,.21,.21,.38,chrome);s.lathe(0,1.17,0,[[.222,0],[.222,.03],[.17,.075],[0,.09]],steel,undefined,24);for(let i=0;i<6;i++){const a=i*TAU/6;s.cylinder(sin(a)*.222,1.17,cos(a)*.222,.014,.014,.075,brass);}
  s.cylinder(.07,1.31,0,.012,.012,.10,brass);s.cylinder(.07,1.37,.02,.045,.045,.025,brass,Q);s.of('plain');s.cylinder(.07,1.37,.035,.037,.037,.003,white,Q);s.box(.075,1.375,.038,.003,.03,.001,red,.6);s.of('rubber');s.tube([[-.10,1.24,0],[-.24,1.34,.03],[-.34,1.0,.06],[-.33,.62,.02]],.010,rubber,12);s.of();
};

// ---- 小兒科 --------------------------------------------------------------------------------------
/** Baby scale: a curved pan on a cast body. */
export const babyScale=s=>{
  s.of('wood');s.box(0,.36,0,.72,.72,.48,oak);for(const x of [-.17,.17]){s.box(x,.37,.245,.32,.60,.012,0x856446);s.of('metal');s.cylinder(x*.25,.40,.256,.010,.010,.018,brass,Q);s.of('wood');}s.rounded(0,.735,0,.78,.03,.53,.01,walnut);
  s.of('paint');s.rounded(0,.80,.02,.42,.09,.26,.03,bone);s.of('metal');s.cylinder(0,.86,0,.03,.04,.05,steel);s.of('paint');s.shell(0,.875,0,[[.20,.10],[.17,.02],[.05,0],[-.05,0],[-.17,.02],[-.21,.12],[-.195,.12],[-.16,.034],[-.05,.012],[.05,.012],[.16,.034],[.188,.10]],.62,0xbcbdae);
  s.of('metal');s.box(.0,.81,.155,.34,.022,.02,chrome);s.box(.06,.81,.168,.035,.045,.02,brass);s.of('cloth');s.sheet(.02,.905,0,.48,.26,0xa9b3a6,.1,(u,v)=>.008*sin(u*22)+.18*v*v*3);s.of();
};
export const beast=(s,x,y,z,k,c,ear)=>{s.of('cloth');s.oval(x,y+.10*k,z,.085*k,.10*k,.075*k,c);s.oval(x,y+.235*k,z+.01,.070*k,.066*k,.064*k,c);for(const e of [-1,1]){s.oval(x+e*.052*k,y+(.29+ear*.04)*k,z,.022*k,(.024+ear*.045)*k,.016*k,c);s.oval(x+e*.095*k,y+.13*k,z+.03*k,.028*k,.062*k,.028*k,c);s.oval(x+e*.05*k,y+.03*k,z+.09*k,.035*k,.030*k,.062*k,c);}s.oval(x,y+.222*k,z+.062*k,.032*k,.024*k,.022*k,0xa99c80);s.of('rubber');for(const e of [-1,1])s.oval(x+e*.026*k,y+.252*k,z+.058*k,.0075*k,.0085*k,.006*k,dark);s.oval(x,y+.232*k,z+.083*k,.010*k,.007*k,.006*k,dark);s.of();};
/** Low table with beads on wires, blocks, two chairs for small people; a bear nobody came back for. */
export const playCorner=s=>{
  s.of('cloth');s.rounded(0,.008,0,1.75,.014,1.35,.006,0x54685f);s.box(0,.0165,0,1.62,.002,1.22,0x6f7d5e);
  s.of('wood');s.lathe(0,.38,0,[[0,0],[.36,0],[.37,.012],[.36,.028],[0,.028]],0x8d7146,undefined,26);for(let i=0;i<4;i++){const a=i*Q+.78;s.cylinder(sin(a)*.25,.19,cos(a)*.25,.020,.017,.38,0x7a5f3a);}
  const chairlet=(x,z,yaw,c)=>{const at=(u,v)=>[x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)];for(const u of [-.11,.11])for(const v of [-.11,.11]){const [a,b]=at(u,v);s.of('wood');s.cylinder(a,.12,b,.013,.012,.24,0x7a5f3a);}s.of('paint');s.block(x,.25,z,.28,.03,.28,.012,c,0,yaw);const [a,b]=at(0,-.13);s.block(a,.42,b,.27,.13,.02,.010,c,0,yaw);for(const u of [-.10,.10]){const [p,q]=at(u,-.13);s.cylinder(p,.33,q,.010,.010,.16,0x7a5f3a);}};
  chairlet(-.52,.18,1.45,0x7a4238);chairlet(.42,-.42,-.6,0x47606a);
  s.of('metal');s.tube([[-.18,.41,-.05],[-.16,.66,-.05],[-.02,.52,.02],[.10,.70,-.02],[.18,.41,.02]],.005,red,18);s.tube([[-.10,.41,.10],[-.12,.58,.08],[.04,.62,.10],[.12,.41,.10]],.005,blue,14);s.of('paint');for(let i=0;i<8;i++){const t=i/8;s.oval(-.17+.33*t,.60-.10*sin(t*7),-.04+.05*t,.016,.016,.016,[0x8a4639,0x8a7a3a,0x466757,0x47606a][i%4]);}
  for(let i=0;i<7;i++)s.block(.12+.11*(i%3)*cos(i),.043,.38+.10*sin(i*2),.07,.07,.07,.006,[0x8a4639,0x8a7a3a,0x466757,0x47606a][i%4],0,i*.7);
  beast(s,-.52,.265,.18,.95,0x7d6240,0);beast(s,.70,.015,.36,.8,0x9b9484,1.2);s.of();
};
/** A height chart cut out as a giraffe, screwed to the wall. Origin on the floor, back to it. */
export const giraffe=s=>{
  const y0=.62,c=0x9a854a,spot=0x6b4a2c;s.of('wood');s.box(0,1.18,0,.17,1.10,.014,c);s.shell(.0,0,0,[[.012,1.70],[.012,1.92],[-.002,1.92],[-.002,1.70]],.20,c);s.box(.10,1.83,.0,.20,.10,.014,c,-.12);s.box(-.05,.70,0,.44,.24,.014,c);for(const x of [-.22,-.10,.02,.13])s.box(x,.44,0,.05,.34,.013,c);
  for(const x of [-.045,.045]){s.box(x,1.965,0,.013,.09,.012,c);s.oval(x,2.015,0,.017,.017,.008,spot);}s.box(-.10,1.90,0,.07,.035,.012,c,.5);s.of('rubber');s.oval(.05,1.865,.008,.010,.012,.004,dark);s.of('wood');
  for(let i=0;i<15;i++)s.box(-.045+.09*rnd(i),y0+.10+i*.082,.0085,.055+.03*rnd(i+3),.055,.003,spot);for(let i=0;i<5;i++)s.box(-.22+i*.085,.70+.05*(i%2),.0085,.055,.06,.003,spot,.3);
  s.of('plain');s.box(.125,1.16,.004,.045,1.30,.006,cream);for(let i=0;i<53;i++)s.box(.110+(i%5?.002:.008),.53+i*.024,.0075,i%5?.012:.026,.002,.001,iron);s.of();
};
/** Shelf of toys that have been washed too often. */
export const toyShelf=s=>{
  s.of('wood');for(const x of [-.52,0,.52])s.box(x,.42,0,.022,.84,.30,0x84673f);for(const y of [.02,.43,.83])s.box(0,y,0,1.06,.022,.31,0x8d7146);s.box(0,.42,-.148,1.05,.82,.008,walnut);
  beast(s,-.32,.84,.0,.9,0x6f7a66,.6);beast(s,-.10,.84,.02,.7,0x8c6f4e,0);
  s.of('paint');s.rounded(.27,.885,0,.26,.075,.13,.02,0x7a4238);s.rounded(.30,.945,0,.14,.06,.11,.02,0x9aa79f);for(const x of [.19,.35])for(const z of [-.06,.06])s.cylinder(x,.868,z,.028,.028,.02,rubber,Q);
  const bars=[0x8a4639,0x96643a,0x8a7a3a,0x466757,0x47606a,0x5b4d6a];s.of('wood');s.box(-.26,.475,.03,.40,.02,.17,walnut);s.of('metal');bars.forEach((c,i)=>s.box(-.42+i*.064,.493,.03,.050,.008,.19-.016*i,c));s.of('wood');s.cylinder(-.10,.505,.10,.005,.005,.17,0x9b7c4d,Q,.5);s.oval(-.14,.507,.03,.014,.014,.014,0x8a4639);
  s.of('plain');for(let i=0;i<8;i++)s.box(.10+i*.045,.54+.01*(i%3),-.01,.030,.19+.02*(i%3),.20,[0x7a4238,0x47606a,0x8a7a3a,0x567060,0x8d8672][(i*3)%5],i===6?.18:0);
  s.of('paint');s.rounded(-.27,.14,0,.38,.21,.25,.02,0x47606a);for(let i=0;i<9;i++)s.oval(-.42+.31*rnd(i),.26,-.08+.16*rnd(i+4),.035,.035,.035,[0x8a4639,0x8a7a3a,0x9aa79f,0x466757][i%4]);s.cylinder(.26,.15,0,.12,.12,.10,0x96643a,Q,0,18);s.cylinder(.26,.15,.055,.05,.05,.006,cream,Q);s.of();
};

// ---- 耳鼻喉科 --------------------------------------------------------------------------------------
/** The treatment chair: iron column, foot bar, a head rest that holds you still. */
export const entChair=s=>{
  s.of('paint');s.lathe(0,0,0,[[.30,0],[.30,.03],[.20,.07],[.075,.10],[.065,.40],[.09,.42]],0x8f978d,undefined,24);s.of('metal');s.cylinder(0,.30,0,.045,.045,.30,chrome);s.tube([[.18,.10,.10],[.24,.12,.26],[.18,.11,.34]],.011,chrome,6);
  s.of('cloth');s.rounded(0,.50,.02,.52,.11,.50,.04,0x5b2f2a);s.rounded(0,.86,-.27,.48,.56,.10,.04,0x5b2f2a,-.10);for(let i=0;i<3;i++)for(const x of [-.13,.13])s.oval(x,.70+i*.15,-.205-i*.017,.012,.012,.008,0x3d1f1c);
  s.of('paint');for(const e of [-1,1]){s.tube([[e*.27,.48,-.14],[e*.30,.68,-.16],[e*.30,.72,-.08],[e*.30,.71,.17],[e*.28,.62,.22]],.016,0x8f978d,12);s.of('rubber');s.rounded(e*.30,.735,.05,.06,.025,.24,.010,rubber);s.of('paint');}
  s.of('metal');s.tube([[0,1.10,-.33],[0,1.28,-.35]],.013,chrome,2);s.of('cloth');for(const e of [-1,1])s.rounded(e*.085,1.30,-.30,.07,.13,.06,.025,0x3a2422,-.1);s.of('metal');s.tube([[-.10,1.33,-.34],[0,1.35,-.355],[.10,1.33,-.34]],.008,chrome,5);
  s.tube([[-.16,.44,.22],[-.17,.20,.42],[-.16,.16,.52]],.014,0x8f978d,6);s.tube([[.16,.44,.22],[.17,.20,.42],[.16,.16,.52]],.014,0x8f978d,6);s.box(0,.155,.52,.40,.018,.16,steel,0,0,-.12);for(let i=0;i<6;i++)s.box(0,.168,.455+i*.026,.36,.004,.008,iron);
  // The strap for the arms, unfastened.
  s.of('cloth');s.tube([[.30,.74,-.02],[.38,.70,.0],[.37,.52,.03],[.345,.44,.02]],.013,0x6b5a40,8);s.of();
};
/** The unit beside it: atomisers in their holes, suction jar, cotton, a lamp on a long neck. */
export const entUnit=s=>{
  s.of('paint');s.rounded(0,.43,0,.74,.82,.46,.02,0x9aa39b);for(let i=0;i<3;i++){s.rounded(-.16,.20+i*.23,.234,.36,.20,.012,.005,0x88928a);s.of('metal');s.box(-.16,.24+i*.23,.248,.13,.014,.016,chrome);s.of('paint');}s.rounded(.20,.43,.234,.30,.66,.012,.005,0x88928a);s.of('metal');s.box(.08,.50,.248,.014,.12,.016,chrome);s.rounded(0,.855,0,.80,.03,.52,.010,steel);
  s.box(-.20,.875,.10,.30,.016,.20,chrome);for(let i=0;i<4;i++){const x=-.32+i*.075;s.of('rubber');s.lathe(x,.872,-.12,[[.026,0],[.028,.085],[.010,.11]],[0x47301e,0x2f4636,0x47301e,0x5b5d50][i],undefined,10);s.of('metal');s.tube([[x,.98,-.12],[x,1.01,-.12],[x,1.02,-.02]],.004,chrome,4);s.of('rubber');s.oval(x,1.0,-.165,.020,.017,.022,wine);}
  s.of('metal');for(let i=0;i<6;i++)s.tube([[-.32+i*.045,.888,.03],[-.32+i*.045,.888,.10],[-.32+i*.045,.905,.17]],.0032,chrome,3);s.lathe(.02,.872,.10,[[.05,0],[.052,.075],[.055,.078]],glass,undefined,14);s.of('cloth');for(let i=0;i<6;i++)s.oval(.02+.025*sin(i*2),.945,.10+.025*cos(i*2),.016,.014,.016,white);
  s.of('rubber');s.lathe(.27,.872,.0,[[.062,0],[.066,.02],[.066,.17],[.050,.20],[.050,.215]],0x62766f,undefined,16);s.of('plain');s.cylinder(.27,.915,.0,.0668,.0668,.075,0x6b5b3c,0,0,16);s.of('rubber');s.cylinder(.27,1.095,0,.052,.052,.022,rubber);s.tube([[.27,1.10,0],[.34,1.24,.05],[.44,1.05,.12],[.43,.66,.20],[.30,.50,.27],[.16,.70,.27],[.15,.84,.262]],.008,0x7a5b46,22);
  s.of('metal');s.tube([[.34,.87,-.18],[.36,1.35,-.20],[.30,1.58,-.05],[.16,1.62,.14]],.010,chrome,12);s.of('paint');s.lathe(.13,1.55,.17,[[.075,0],[.07,.03],[.03,.09],[.015,.10]],0x9aa39b,undefined,16);s.of('lamp');s.cylinder(.13,1.555,.17,.05,.05,.006,0xb8b18a);
  // Head mirror hung on the corner.
  s.of('cloth');s.ring(-.385,.80,.20,.085,.008,0x4a3a2c,0,Q);s.of('metal');s.cylinder(-.40,.72,.20,.045,.045,.006,chrome,0,Q);s.of();
};
/** A model of the ear, half taken apart, on a shelf bracket. */
export const earModel=s=>{s.of('wood');s.box(0,.02,0,.30,.035,.20,walnut);s.of('plain');s.oval(-.05,.17,0,.035,.115,.080,0xa07a63);s.ring(-.025,.18,0,.062,.017,0xad8a72,0,Q);s.cylinder(.04,.16,0,.024,.030,.14,0xa07a63,0,Q);s.oval(.115,.16,0,.012,.034,.034,0xb9ae90);for(let i=0;i<5;i++)s.ring(.165+.006*i,.165,.0,.040-.007*i,.010,0x8a4f43,0,Q);for(let i=0;i<3;i++)s.ring(.16,.215,.0,.034,.007,0x8a5f43,i*1.05,i*.9);s.of('metal');s.cylinder(0,.06,0,.006,.006,.09,brass);s.of();};

// ---- 眼科 -------------------------------------------------------------------------------------------
/** The slit lamp on its table: chin rest towards +Z, where the patient sits, eyepieces towards the doctor. */
export const slitLamp=s=>{
  s.of('metal');s.rounded(0,.045,0,.54,.05,.46,.018,steel);castors(s,[[-.22,-.18],[.22,-.18],[-.22,.18],[.22,.18]],.026);s.cylinder(0,.38,0,.040,.052,.62,chrome);s.box(0,.692,0,.98,.022,.46,steel);
  s.of('plain');s.rounded(0,.722,0,1.02,.038,.50,.014,bone);s.of('metal');for(const x of [-.14,.14])s.tube([[x,.74,.18],[x,1.24,.18]],.009,chrome,1);s.tube([[-.14,1.24,.18],[0,1.27,.16],[.14,1.24,.18]],.009,chrome,8);
  s.of('rubber');s.rounded(0,1.225,.172,.21,.030,.022,.008,rubber);s.of('plain');s.rounded(0,.985,.165,.090,.022,.065,.009,white);s.of('metal');s.cylinder(0,.915,.17,.008,.008,.13,chrome);
  s.box(0,.755,-.07,.44,.026,.30,iron);for(const z of [-.18,.04])s.cylinder(0,.775,z,.007,.007,.42,chrome,0,Q);s.cylinder(0,.81,-.07,.046,.060,.075,steel);s.tube([[0,.84,-.07],[0,.98,-.07],[0,1.04,-.11]],.018,steel,8);
  s.of('paint');s.rounded(0,1.12,-.10,.105,.17,.17,.02,0x9aa39b);s.of('rubber');for(const x of [-.034,.034])s.cylinder(x,1.145,-.215,.017,.021,.09,rubber,Q);s.of('metal');s.cylinder(0,1.12,.0,.028,.036,.06,iron,Q);
  s.tube([[.07,.84,-.02],[.115,1.0,.02],[.085,1.30,.02]],.012,steel,10);s.of('paint');s.cylinder(.085,1.35,.02,.028,.030,.13,0x9aa39b);s.of('rubber');s.cylinder(.14,.83,-.17,.008,.012,.12,rubber,-.25);s.oval(.14,.892,-.184,.017,.017,.017,rubber);s.of();
};
/** The case of trial lenses, open on its chest of drawers: four rows of round glasses and a frame with nobody behind it. */
export const lensCase=s=>{
  s.of('wood');s.box(0,.39,0,.66,.78,.42,walnut);for(let i=0;i<4;i++){s.box(0,.14+i*.18,.214,.60,.16,.014,oak);s.of('metal');s.box(0,.15+i*.18,.226,.10,.014,.014,brass);s.of('wood');}
  s.rounded(0,.815,.0,.62,.07,.38,.012,oak);s.box(0,1.0,-.20,.62,.36,.03,oak,0,0,-.12);s.of('cloth');s.box(0,.852,.0,.57,.006,.33,0x33433f);
  s.of('metal');for(let r=0;r<4;r++)for(let i=0;i<10;i++)if((r*10+i)%13!==6)s.cylinder(-.245+i*.0545,.866,-.115+r*.074,.019,.019,.005,(i+r)%4?chrome:brass,0,0,10);
  for(const x of [-.05,.05])s.ring(x,1.0,-.176,.036,.004,iron,-.12);s.box(0,1.0,-.174,.030,.005,.005,iron);s.of();
};
/** Housing of the chart that is read from five metres away; the lit sheet is laid over it. */
export const chartBox=(w=.62,h=1.06)=>s=>{s.of('metal');s.rounded(0,0,0,w,h,.10,.012,iron);s.box(0,h/2+.02,.03,w+.06,.03,.16,0x4a5450);s.cylinder(w/2-.06,-h/2+.035,.055,.012,.012,.012,red,Q);s.of();};

// ---- 牙科 -------------------------------------------------------------------------------------------
/** Dentist's chair, laid back, along Z: feet to +Z. Tray arm, lamp arm, spittoon. */
export const dentalChair=s=>{
  s.of('paint');s.rounded(0,.05,.05,.52,.09,.86,.03,0x9ba199);s.shell(0,0,0,[[.22,.09],[.16,.40],[-.16,.40],[-.24,.09]],.34,0x9ba199);
  s.of('cloth');const vinyl=0x47645f;s.rounded(0,.50,.20,.54,.13,.60,.045,vinyl);s.rounded(0,.485,.78,.46,.10,.62,.04,vinyl,.06);s.rounded(0,.72,-.40,.52,.13,.80,.045,vinyl,.52);s.rounded(0,.985,-.83,.28,.10,.26,.04,vinyl,.40);for(const x of [-.09,.09])s.box(x,.565,.20,.006,.004,.50,0x2f4743);
  s.of('paint');for(const e of [-1,1]){s.tube([[e*.29,.42,-.05],[e*.33,.60,-.06],[e*.33,.64,.02]],.014,0x9ba199,6);s.of('rubber');s.rounded(e*.33,.665,.06,.07,.03,.34,.012,rubber);s.of('paint');}
  // column with spittoon, tumbler, saliva hose
  s.rounded(-.62,.45,-.12,.28,.88,.34,.05,0xb2b3a6);s.lathe(-.62,.90,.02,[[.05,0],[.135,.05],[.15,.075],[.14,.075],[.05,.018]],white,undefined,20);s.of('metal');s.tube([[-.70,.90,-.12],[-.70,1.08,-.12],[-.66,1.09,-.04],[-.64,1.02,-.0]],.007,chrome,8);s.of('plain');s.lathe(-.53,.89,-.17,[[.024,0],[.030,.075]],white,undefined,10);s.of('rubber');for(const d of [0,.05])s.tube([[-.49,.78,.02+d],[-.40,.62,.06+d],[-.42,.40,.08+d],[-.49,.34,.04+d]],.0065,0x747a70,10);
  // tray on an arm over the lap, drills in their rests
  s.of('paint');s.tube([[-.62,.72,-.20],[-.62,1.12,-.26],[-.30,1.20,.20],[.02,1.12,.50]],.018,0x9ba199,12);s.rounded(.10,1.075,.52,.46,.045,.32,.014,0xb2b3a6);s.of('metal');s.box(.10,1.104,.50,.34,.010,.20,chrome);for(let i=0;i<6;i++)s.tube([[-.02+i*.045,1.113,.43],[-.02+i*.045,1.113,.55],[-.02+i*.045,1.119,.575]],.0030,chrome,3);
  for(let i=0;i<4;i++){const x=-.06+i*.09;s.tube([[x,1.09,.69],[x,1.12,.73],[x,1.17,.71]],.0085,chrome,4);s.of('rubber');s.tube([[x,1.07,.68],[x+.01,.78,.74],[x+.03,.72,.60],[x,1.03,.60]],.0055,0x5d645f,12);s.of('metal');}
  // lamp
  s.of('paint');s.tube([[-.68,.88,-.24],[-.70,1.92,-.30],[-.40,2.08,-.34],[-.04,1.94,-.36]],.016,0x9ba199,14);s.rounded(0,1.86,-.40,.32,.10,.17,.035,0xb2b3a6,.5);s.of('metal');s.box(0,1.815,-.372,.27,.010,.12,chrome,0,0,.5);for(const e of [-1,1])s.tube([[e*.17,1.86,-.40],[e*.21,1.82,-.36],[e*.17,1.79,-.34]],.007,chrome,5);
  s.of('cloth');s.sheet(.02,.578,.24,.40,.44,0x8a9a95,.1,(u,v)=>.010*sin(u*19+v*7));s.of();
};
/** Plaster casts, a big model of a jaw, moulds in a row. */
export const casts=s=>{
  const plaster=0xb4ac94;s.of('wood');s.box(0,.40,0,1.2,.80,.40,0x7e7a6a);for(let r=0;r<4;r++)for(let i=0;i<4;i++){s.of('paint');s.rounded(-.435+i*.29,.12+r*.185,.204,.275,.165,.012,.004,0x9a9684);s.of('metal');s.box(-.435+i*.29,.12+r*.185,.216,.07,.014,.014,chrome);}s.of('wood');s.rounded(0,.815,0,1.24,.03,.44,.01,oak);
  const jaw=(x,y,z,k,c,gum)=>{const n=k<1?9:14;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*2.94/n;const px=x+sin(a)*.085*k,pz=z+cos(a)*.11*k-.06*k;s.of('plain');s.oval(px,y+.026*k,pz,.0115*k,.018*k,.0115*k,c);if(gum!==c)s.oval(px,y+.010*k,pz,.015*k,.012*k,.016*k,gum);}};
  for(let i=0;i<4;i++){const x=-.44+i*.17;s.of('plain');s.rounded(x,.845,.05,.115,.028,.11,.006,plaster);jaw(x,.857,.06,.55,plaster,plaster);}
  jaw(.38,.86,.02,1.5,0xbdb59a,0x8a5a50);jaw(.38,.985,-.03,1.5,0xbdb59a,0x8a5a50);s.of('metal');s.tube([[.38,.86,-.16],[.38,.94,-.20],[.38,1.02,-.17]],.007,brass,5);
  for(let i=0;i<5;i++){s.of('paint');s.lathe(-.50+i*.085,.83,-.12,[[.028,0],[.030,.09],[.032,.095]],[white,0x8fa7a0,white,mustard,white][i],undefined,12);}s.of();
};

// ---- 內科 ---------------------------------------------------------------------------------------------
/** The heart tracer on its cart: a box with a slot for the paper, six leads in a bundle, suction cups in a tray. */
export const tracer=s=>{
  s.of('metal');for(const x of [-.25,.25])for(const z of [-.19,.19])s.tube([[x,.07,z],[x,.80,z]],.012,chrome,1);castors(s,[[-.25,-.19],[.25,-.19],[-.25,.19],[.25,.19]],.034);for(const y of [.26,.80])s.box(0,y,0,.56,.018,.44,steel);
  s.of('paint');s.shell(0,.81,0,[[.17,0],[.17,.07],[.02,.15],[-.18,.17],[-.18,0]],.44,0xa9a48f);s.of('plain');s.box(-.05,.895,.105,.26,.004,.09,0x2c3a37,0,0,.49);
  s.of('rubber');for(let i=0;i<6;i++)s.rounded(.125+(i%3)*.032,.905-(i>2?.022:0),.095+(i>2?.045:0),.022,.012,.022,.004,[0x7d3b31,0xa9a48f,0x3f5a63][i%3]);
  for(let i=0;i<4;i++)s.tube([[-.18+i*.012,.92,-.12],[-.30-.01*i,.86,-.02],[-.31,.50+.03*i,.06],[-.26,.34,.02+i*.02]],.0055,[rubber,0x5b2f2a,0x47606a,0x6b5a40][i],12);
  s.of('metal');s.shell(.04,.27,0,[[.13,0],[.14,.05],[.13,.05],[.12,.008],[-.12,.008],[-.13,.05],[-.14,.05],[-.13,0]],.34,chrome);s.of('rubber');for(let i=0;i<5;i++)s.oval(-.07+i*.055,.315,.03*((i%2)*2-1),.022,.024,.022,wine);
  linens(s,.0,.27,-.02,.12,.12,1,4);s.of();
};
/** A pot of tongue blades, a peak-flow tube, a drug guide propped open: the shelf beside a physician's desk. */
export const physicShelf=s=>{
  s.of('wood');s.rounded(0,.42,0,.92,.84,.34,.012,walnut);for(let i=0;i<3;i++){s.box(0,.15+i*.27,.174,.84,.245,.012,oak);s.of('metal');s.box(0,.17+i*.27,.184,.16,.014,.014,brass);s.of('wood');}s.rounded(0,.855,0,.97,.03,.38,.010,oak);
  s.of('plain');for(let i=0;i<9;i++)s.box(-.38+i*.047,.985+.012*(i%3),-.04,.036,.23+.024*(i%3),.18,[0x35444d,0x4b3a33,0x7d3b31,0x3c4b43,0x8a7a4a][(i*2)%5],i===7?.14:0);
  s.of('rubber');s.lathe(.16,.87,.02,[[.034,0],[.036,.10],[.038,.105]],glass,undefined,12);s.of('wood');for(let i=0;i<7;i++)s.box(.16+.018*sin(i*2),.95,.02+.018*cos(i*2),.012,.15,.002,0xb9a47c,.08*sin(i*2),i);
  s.of('paint');s.cylinder(.33,.90,.02,.026,.026,.24,bone,0,Q,14);s.of('plain');s.cylinder(.47,.90,.02,.020,.020,.05,white,0,Q,12);s.box(.33,.928,.02,.14,.002,.012,0x7d3b31);mug(s,-.02,.87,.11,0x3f5a63);s.of();
};

// ---- 骨科 ---------------------------------------------------------------------------------------------
/** The skeleton every bone doctor has, hung from a hook over its castors: old ivory plastic, wired joints. The skull and the
    right arm are pieces of their own (RoomMoments.js); skull and arm are drawn about their joint. */
const ivory=0xb7aa86,shade=0x9a8c6a;
const longBone=(s,a,b,r)=>{s.tube([a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.006],b],r,ivory,3);for(const p of [a,b])s.oval(p[0],p[1],p[2],r*1.75,r*1.5,r*1.6,ivory);};
export const boneArm=s=>{
  s.of('plain');longBone(s,[0,-.01,0],[-.045,-.29,.0],.0115);longBone(s,[-.045,-.31,0],[-.040,-.55,.05],.0085);longBone(s,[-.062,-.31,-.004],[-.066,-.54,.045],.0065);
  for(let i=0;i<4;i++){const x=-.082+i*.017;s.tube([[x,-.57,.055],[x-.002,-.64,.064],[x,-.70-.012*(i%3===0?0:1),.060]],.0052,ivory,3);}s.tube([[-.028,-.565,.058],[-.012,-.61,.075],[-.008,-.645,.078]],.0055,ivory,3);s.oval(-.054,-.565,.054,.032,.016,.014,shade);s.of('metal');s.cylinder(0,0,0,.010,.010,.05,brass,Q);s.of();
};
export const skull=s=>{
  s.of('plain');s.oval(0,.115,-.015,.078,.090,.098,ivory);s.oval(0,.055,.050,.052,.052,.040,ivory);s.rounded(0,.004,.050,.086,.034,.062,.014,ivory);
  s.of('rubber');for(const e of [-1,1])s.oval(e*.031,.082,.074,.018,.017,.012,0x1f1a14);s.oval(0,.048,.088,.009,.014,.006,0x1f1a14);s.box(0,.020,.0845,.056,.003,.004,0x1f1a14);
  s.of('plain');for(let i=0;i<8;i++){s.box(-.0245+i*.007,.027,.086-.0009*(i-3.5)**2*.3,.0058,.011,.005,0xc3b99a);s.box(-.0245+i*.007,.014,.085-.0009*(i-3.5)**2*.3,.0058,.010,.005,0xc3b99a);}s.of('metal');for(const e of [-1,1])s.cylinder(e*.062,.022,.03,.004,.004,.02,brass,0,Q);s.of();
};
export const skeleton=s=>{
  star(s,0,-.06,.27);s.of('metal');s.tube([[0,.10,-.06],[0,1.0,-.13],[0,1.80,-.13],[0,1.88,-.06],[0,1.83,-.01]],.013,chrome,12);
  // spine, ribs, collar and pelvis
  s.of('plain');for(let i=0;i<17;i++){const y=.90+i*.036,z=-.035+.022*sin(i*.45);s.cylinder(0,y,z,.017,.019,.022,ivory,0,0,8);s.box(0,y,z-.022,.05,.008,.02,shade);}
  for(let i=0;i<9;i++){const y=1.41-i*.034,w=.088+.05*sin((i+1.2)*.33),d=.075+.028*sin((i+1)*.34);for(const e of [-1,1])s.tube([[e*.014,y+.02,-.045],[e*w*.8,y+.018,-.05],[e*w,y-.012,.01],[e*w*.62,y-.045,d],[e*(i<7?.018:.055),y-.040,d+.012]],.0056,ivory,8);}
  s.box(0,1.285,.092,.030,.19,.010,ivory,0,0,.05);for(const e of [-1,1]){s.tube([[e*.012,1.405,.078],[e*.075,1.435,.055],[e*.165,1.430,.0]],.008,ivory,5);s.box(e*.095,1.345,-.072,.085,.12,.008,ivory,e*.22);}
  for(const e of [-1,1]){s.shell(e*.072,.80,0,[[.03,0],[.055,.06],[.02,.135],[-.055,.14],[-.07,.07],[-.03,-.005]],.022,ivory);s.oval(e*.088,.80,.0,.030,.026,.026,ivory);longBone(s,[e*.098,.775,0],[e*.075,.42,.012],.0150);longBone(s,[e*.072,.395,.012],[e*.070,.085,-.008],.0115);s.tube([[e*.092,.375,.0],[e*.092,.09,-.014]],.0055,ivory,2);s.oval(e*.075,.405,.030,.017,.018,.010,ivory);
    s.rounded(e*.072,.045,-.012,.042,.036,.065,.012,ivory);for(let i=0;i<5;i++)s.tube([[e*(.052+i*.011),.050,.015],[e*(.046+i*.014),.036,.075],[e*(.044+i*.015),.026,.125-.010*Math.abs(i-1)]],.0055,ivory,3);}
  // the arm that hangs still
  const from=s.mark();boneArm(s);s.turn(from,.175,1.425,.01,Math.PI);
  // the card on a string round its neck
  s.of('cloth');s.tube([[-.045,1.44,.0],[-.03,1.33,.108],[0,1.27,.116],[.03,1.33,.108],[.045,1.44,.0]],.0025,0x7a3d31,10);s.of('plain');s.box(0,1.215,.118,.115,.080,.003,white);s.box(-.012,1.225,.120,.070,.010,.001,iron);s.box(0,1.200,.120,.085,.003,.001,0x8a8678);
  s.of('metal');s.cylinder(0,1.505,-.03,.005,.005,.06,chrome);s.of();
};
/** Plaster on wheels: bandage rolls, a bucket gone white, the saw that only cuts what is hard. */
export const plasterCart=s=>{
  s.of('metal');for(const x of [-.40,.40])for(const z of [-.22,.22])s.tube([[x,.07,z],[x,.86,z]],.012,chrome,1);castors(s,[[-.40,-.22],[.40,-.22],[-.40,.22],[.40,.22]],.035);for(const y of [.24,.84]){s.box(0,y,0,.84,.016,.48,steel);for(const z of [-.236,.236])s.box(0,y+.03,z,.84,.045,.006,chrome);}
  s.of('cloth');for(let i=0;i<7;i++)s.cylinder(-.33+(i%4)*.078,.885+(i>3?.066:0),-.13+(i>3?.0:0),.036,.036,.13,i%3?white:linen,Q,0,14);s.of('paint');s.lathe(.24,.85,-.06,[[.085,0],[.115,.17],[.122,.18],[.112,.18],[.082,.012]],0x5d6d70,undefined,20);s.of('plain');s.cylinder(.24,.985,-.06,.103,.103,.006,0xbdb9aa);for(let i=0;i<6;i++)s.oval(.24+sin(i*2.1)*.112,.99-.02*(i%3),-.06+cos(i*2.1)*.112,.014,.030,.010,0xc4c0b1);
  s.of('paint');s.cylinder(-.16,.885,.12,.036,.040,.24,0x7f8a80,0,Q,16);s.of('metal');s.cylinder(-.02,.885,.12,.014,.020,.06,chrome,0,Q);s.cylinder(.020,.885,.12,.044,.044,.004,chrome,0,Q,20);s.of('rubber');s.tube([[-.28,.885,.12],[-.36,.88,.16],[-.40,.70,.24],[-.30,.40,.24],[-.10,.27,.16]],.007,rubber,14);
  s.of('metal');s.tube([[.12,.862,.16],[.34,.868,.13]],.007,chrome,1);s.ring(.10,.862,.165,.026,.006,chrome,Q);s.ring(.11,.862,.115,.026,.006,chrome,Q);s.tube([[.12,.862,.12],[.34,.868,.15]],.007,chrome,1);
  // a cast somebody was cut out of
  s.of('plain');s.lathe(-.12,.25,.02,[[.058,0],[.066,.12],[.075,.26],[.070,.26],[.060,.12],[.050,.006]],0xb9b5a4,undefined,16);s.tube([[-.11,.27,.075],[-.04,.265,.16],[-.02,.262,.20]],.045,0xb9b5a4,5);s.of('cloth');s.rounded(.22,.29,.0,.24,.09,.30,.03,linen);s.of();
};
/** Crutches against the wall in a rail, pairs that do not match. */
export const crutches=s=>{
  s.of('wood');for(const y of [.28,1.12])s.box(0,y,.02,1.02,.06,.03,walnut);for(let i=0;i<5;i++){s.of('metal');s.box(-.40+i*.2,1.12,.07,.012,.03,.10,chrome);}
  for(const [x,h,tone,lean] of [[-.40,1.30,0x8d7146,.03],[-.24,1.30,0x8d7146,-.02],[-.02,1.16,0x7a5f3a,.04],[.14,1.05,0x9a9384,-.03],[.34,1.36,0x8d7146,.05]]){
    s.of(tone===0x9a9384?'metal':'wood');for(const e of [-1,1])s.tube([[x+lean+e*.012,.10,.12],[x+e*.040,.46,.10],[x-lean*.6+e*.048,h-.03,.075]],.0105,tone,5);s.cylinder(x+lean*.2,h*.62,.093,.013,.013,.10,tone,0,Q);s.tube([[x+lean,.03,.125],[x+lean,.16,.118]],.012,tone,1);
    s.of('cloth');s.rounded(x-lean*.6,h,.075,.15,.05,.055,.02,0x4b3a33);s.of('rubber');s.cylinder(x+lean,.018,.126,.018,.024,.036,rubber);
  }s.of();
};
