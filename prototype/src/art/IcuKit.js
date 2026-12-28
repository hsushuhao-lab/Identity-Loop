// IcuKit.js - what stands in the intensive care bay and at the doors of the operating suite. As in WingKit.js
// every piece is one mesh, origin on the floor, front towards +Z, metres. A bed has its head at -Z.
import {C} from './WingKit.js';
import {mug,papers} from './FinishPieces.js';

const {pale,cream,bone,oak,walnut,brass,steel,chrome,iron,dark,red,wine,navy,linen,mustard,rubber,white}=C,H=Math.PI/2;
const plastic=0xb9b7a6,frame=0x59645d,shellTone=0x8a958f,sea=0x4f6a72,gas=[0x4c6b45,0x3b4744,mustard];
const wheel=(s,x,z,r=.06)=>{s.of('rubber');s.cylinder(x,r,z,r,r,.036,rubber,0,H,14);s.of('metal');s.box(x,r*2+.012,z,.036,.05,.04,steel);};

// ---- the beds ------------------------------------------------------------------------------------------
/** state: 'made' (tucked in, wired, nobody), 'left' (the blanket thrown back), 'bare' (a rolled mattress). */
export const icuBed=(state='left',tone=0x7d929a)=>s=>{
  s.of('metal');s.box(0,.20,.04,.44,.10,1.30,frame);for(const z of [-.84,.86]){s.box(0,.20,z,.78,.045,.07,frame);for(const e of [-1,1])wheel(s,e*.37,z);}
  for(const z of [-.40,.48])s.box(0,.35,z,.24,.24,.16,steel);s.box(0,.20,0,.08,.05,1.7,frame);s.box(0,.475,0,.84,.05,2.02,shellTone);
  // Boards with their hand holes, four rails, one of them let down.
  s.of('paint');s.rounded(0,.86,-1.05,.90,.46,.05,.04,plastic);s.rounded(0,.76,1.06,.90,.36,.05,.04,plastic);s.of('rubber');for(const [y,z] of [[.99,-1.022],[.85,1.088]])for(const e of [-1,1])s.box(e*.27,y,z,.20,.05,.006,dark);
  s.of('plain');s.box(0,.72,1.087,.30,.15,.003,0x7f95a0);s.of('metal');for(const z of [-1.05,1.06])s.box(0,.55,z,.70,.10,.03,steel);
  for(const e of [-1,1])for(const [z,l] of [[-.46,.74],[.42,.62]]){
    const down=e>0&&z>0&&state!=='made',y=down?.50:.79;s.of('metal');for(const d of [-.2,.2])s.box(e*.445,(y+.40)/2,z+d,.018,Math.max(.10,y-.40),.035,chrome);
    s.of('paint');for(const v of [-.12,.12])s.box(e*.465,y+v,z,.028,.05,l,plastic);for(const d of [-l/2+.025,l/2-.025])s.box(e*.465,y,z+d,.026,.22,.05,plastic);s.box(e*.465,y,z,.020,.05,l-.06,plastic);
    if(z<0){s.of('plain');s.box(e*.4805,y+.01,z,.003,.09,.16,0x3b4744);for(let i=0;i<3;i++)s.box(e*.483,y+.01,z-.05+i*.05,.002,.03,.025,[0x4b6b5c,mustard,0x495f6b][i]);}
  }
  s.of('metal');s.box(-.28,.40,1.09,.16,.05,.05,iron);s.ring(0,.36,1.10,.07,.010,chrome);
  if(state==='bare'){
    s.of('rubber');s.rounded(0,.51,.0,.80,.03,1.94,.012,0x2f3a38);s.of('cloth');
    s.cylinder(0,.69,-.64,.165,.165,.80,sea,0,H,20);for(const [r,x] of [[.12,.402],[.07,.404]])s.cylinder(x,.69,-.64,r,r,.004,0x3d545b,0,H,16);for(const x of [-.24,.24])s.cylinder(x,.69,-.64,.170,.170,.03,0x8d8468,0,H,20);
    s.rounded(0,.57,.42,.42,.09,.34,.03,linen);s.rounded(.01,.655,.42,.40,.08,.32,.03,white);s.of('plain');s.box(0,.70,.42,.14,.003,.09,0xb09a62,0,.3);s.of();return;
  }
  s.of('cloth');s.rounded(0,.57,.38,.84,.14,1.26,.045,sea);s.shell(0,0,0,[[-.24,.50],[-.24,.64],[-1.00,.84],[-1.02,.71],[-.34,.50]],.84,sea);
  s.shell(0,0,0,[[-.22,.645],[-1.0,.852],[-1.004,.842],[-.22,.636]],.80,white);
  s.rounded(0,.905,-.83,.50,.11,.32,.05,cream,.26);
  if(state==='taken'){s.of();return;} // somebody lies in it (Sleepers.js)
  if(state==='made'){
    // Pulled so tight that a hand would leave a mark. The leads lie where a chest would be.
    s.rounded(0,.645,.40,.86,.022,1.24,.010,white);s.rounded(0,.660,.52,.875,.022,1.02,.010,tone);s.rounded(0,.670,.02,.878,.016,.16,.007,white);for(const e of [-1,1])s.drape(e*.44,.665,.52,1.02,.38,5,.008,tone,1,H);
    s.of('plain');const pads=[[-.13,-.62],[.13,-.62],[0,-.50],[-.10,-.38],[.08,-.36],[.17,-.42]];
    pads.forEach(([x,z],i)=>{const y=.700+(-.36-z)*.262;s.cylinder(x,y,z,.026,.026,.006,0xc9c3b0,.26,0,12);s.of('metal');s.cylinder(x,y+.006,z,.008,.008,.008,chrome,.26);s.of('rubber');s.tube([[x,y+.012,z],[x+.10,y+.03,z+.03*(i%3-1)],[.36,.80-.01*i,-.30-.02*i],[.475,.93,-.44+.012*i],[.56,.78,-.62],[.62,1.02,-.80]],.0032,[red,mustard,0x4c6b45,iron,white,0x495f6b][i],14);s.of('plain');});
    s.of();return;
  }
  s.sheet(.02,.66,.40,.88,1.16,tone,0,(x,z)=>.02+.05*Math.exp(-((x-.18)**2*9+(z+.10)**2*7))+.020*Math.sin(x*9+z*6)+.014*Math.cos(z*15-x*5));s.drape(-.44,.67,.42,1.10,.24,5,.026,tone,1,H);s.rounded(.10,.69,-.10,.58,.07,.24,.03,tone,.05);
  s.of('plain');s.sheet(-.06,.742,-.50,.40,.36,0xb9b7a6,.2,(x,z)=>.006*Math.sin(x*22)-z*.26);s.of();
};

/** The wall behind a head: rail, gas, sockets, lamp, the monitor on its arm. screen: null when it is laid over. */
export const icuHead=(lit=false)=>s=>{
  s.of('metal');s.rounded(0,1.40,.05,1.86,.26,.09,.012,steel);s.box(0,1.545,.06,1.90,.03,.12,0x6d7a78);s.box(0,1.14,.055,1.86,.035,.012,chrome);for(const x of [-.86,0,.86])s.box(x,1.14,.03,.03,.035,.05,steel);
  s.of(lit?'lamp':'plain');s.box(0,1.575,.075,1.30,.020,.07,lit?0xd9e6e0:0x59645d);
  gas.forEach((c,i)=>{const x=-.70+i*.17;s.of('paint');s.cylinder(x,1.41,.105,.044,.044,.03,c,H,0,12);s.of('metal');s.cylinder(x,1.41,.128,.022,.022,.03,chrome,H,0,8);s.of('plain');s.box(x,1.325,.0965,.085,.028,.002,cream);});
  for(let i=0;i<3;i++){s.of('plain');s.box(-.12+i*.13,1.41,.097,.085,.12,.006,i===2?0x7a3d31:bone);s.of('rubber');if(lit)for(const d of [-.012,.012])for(const y of [1.435,1.385])s.box(-.12+i*.13+d,y,.1012,.005,.018,.002,dark);}
  // Suction jar, flow meter, a tube wound up on its hook.
  s.of('metal');s.box(-.70,1.17,.075,.07,.05,.03,steel);s.of('plain');s.cylinder(-.70,1.03,.10,.062,.056,.20,0x8fa79f,0,0,12);s.cylinder(-.70,1.14,.10,.066,.066,.025,0x3b4744,0,0,12);s.cylinder(-.36,1.24,.115,.016,.016,.16,0x9fb7ae);s.cylinder(-.36,1.14,.115,.030,.024,.07,0x9fb7ae,0,0,8);
  s.of('rubber');s.tube([[-.70,1.32,.12],[-.66,1.24,.15],[-.70,1.16,.14]],.006,0x7d8d95,6);for(let i=0;i<(lit?2:0);i++)s.ring(-.50,1.02-.016*i,.09+.006*i,.085+.008*i,.0055,0x9fb0a6,.1);
  s.of('metal');s.tube([[.62,1.42,.09],[.62,1.60,.10],[.62,1.86,.12],[.62,1.88,.30]],.0138,chrome,7,.3);s.box(.62,1.88,.32,.10,.08,.05,frame);
  s.of('paint');s.rounded(.62,1.90,.43,.40,.33,.20,.03,0xa7a690);s.box(.62,1.90,.532,.385,.315,.012,0x8b8a76);s.of('plain');s.box(.585,1.915,.540,.28,.225,.004,0x0c1613);for(let i=0;i<4;i++)s.box(.775,1.99-i*.05,.540,.03,.022,.006,i?0x59645d:red);s.box(.585,1.775,.540,.26,.02,.004,0x4b5350);
  s.of('rubber');s.tube([[.80,1.80,.40],[.88,1.62,.24],[.84,1.36,.12]],.007,iron,8);s.of();
};
/** Breathes for whoever is put on it: a box on a stand, two hoses on an arm, a jar of warm water. */
export const ventilator=s=>{
  for(const x of [-.20,.20])for(const z of [-.20,.20])wheel(s,x,z,.045);
  s.of('metal');s.box(0,.115,0,.46,.03,.46,frame);s.rounded(0,.46,-.02,.14,.68,.16,.02,steel);s.of('paint');s.rounded(0,.99,0,.44,.38,.38,.03,plastic);s.rounded(0,1.30,.02,.40,.26,.16,.02,0x3b4744);
  s.of('plain');s.box(0,1.31,.102,.33,.18,.004,0x0d1613);for(let i=0;i<7;i++)s.box(-.13+i*.042,1.33+(i%3?.0:.03),.1045,.040,.004,.002,0x35564a);s.box(0,1.25,.1045,.28,.004,.002,0x5a5234);
  for(let r=0;r<2;r++)for(let i=0;i<4;i++){s.of('rubber');s.cylinder(-.14+i*.093,1.08-r*.10,.197,.020,.022,.022,0x23292a,H,0,7);s.of('plain');s.box(-.14+i*.093,1.095-r*.10,.209,.004,.014,.002,white);}
  s.of('plain');s.cylinder(-.29,.92,.10,.058,.058,.15,0x8fa79f,0,0,12);s.cylinder(-.29,1.005,.10,.062,.062,.03,0x3b4744,0,0,12);s.cylinder(-.29,.885,.10,.0585,.0585,.075,0x6f8f97,0,0,12);
  s.of('metal');s.tube([[.23,1.05,-.05],[.30,1.55,-.02],[.28,1.62,.12],[.24,1.52,.46]],.011,chrome,12);
  s.of('rubber');for(const e of [0,1])s.tube([[-.10+e*.18,.90,.20],[-.12+e*.20,.98,.34],[.10+e*.10,1.40,.34],[.20+e*.05,1.50,.44],[.22+e*.03,1.28,.62]],.0138,e?0x6d7d80:0x8c9a98,15);s.cylinder(.235,1.25,.63,.024,.020,.06,0xb9b7a6);s.of('cloth');s.rounded(.235,1.205,.63,.07,.05,.07,.02,white);s.of();
};
/** Three pumps on a pole, their doors shut, no bag. */
export const pumpPole=s=>{
  for(let i=0;i<5;i++){const a=i*1.257;s.of('metal');s.box(Math.sin(a)*.14,.07,Math.cos(a)*.14,.03,.03,.28,iron,0,a);s.of('rubber');s.cylinder(Math.sin(a)*.27,.03,Math.cos(a)*.27,.028,.028,.024,rubber,0,H,10);}
  s.of('metal');s.cylinder(0,1.0,0,.014,.014,1.86,chrome);s.box(0,1.92,0,.36,.016,.016,chrome);for(const x of [-.17,.17])s.tube([[x,1.92,0],[x,1.87,0],[x+.02,1.855,.02]],.005,chrome,4);
  for(let i=0;i<3;i++){const y=1.02+i*.23;s.of('paint');s.box(.02,y,.09,.24,.17,.13,[plastic,0x9aa39b,plastic][i]);s.of('plain');s.box(-.025,y+.02,.157,.11,.065,.003,0x14201d);s.box(.08,y+.02,.157,.05,.05,.003,0x59645d);s.box(.02,y-.055,.157,.18,.02,.003,0x7f8f88);s.of('metal');s.box(0,y,.018,.06,.05,.05,steel);}s.of();
};
/** Red drawers for the worst minute, the paddles on top, the board across the back. */
export const crashCart=s=>{
  for(const x of [-.30,.30])for(const z of [-.19,.19])wheel(s,x,z,.05);
  s.of('paint');s.box(0,.55,0,.74,.80,.50,0x7a3a30);for(let i=0;i<5;i++){s.box(0,.24+i*.155,.254,.69,.14,.016,0x8a4437);s.of('metal');s.box(0,.285+i*.155,.268,.40,.014,.016,chrome);s.of('plain');s.box(-.24,.235+i*.155,.2635,.16,.045,.002,cream);s.of('paint');}
  s.of('metal');s.box(0,.965,0,.80,.03,.54,steel);s.of('plain');s.box(.10,.30,.266,.015,.60,.004,0xb09a62);
  s.of('paint');s.rounded(-.08,1.09,-.02,.44,.22,.34,.03,plastic);s.of('plain');s.box(-.16,1.11,.153,.18,.12,.004,0x0d1613);s.of('rubber');s.cylinder(.05,1.12,.158,.026,.030,.02,dark,H);for(const e of [-1,1]){s.rounded(-.08+e*.12,1.225,.02,.10,.05,.13,.015,0x23292a);s.tube([[-.08+e*.12,1.23,-.05],[-.08+e*.22,1.24,-.14],[-.08+e*.24,1.05,-.17]],.008,0x23292a,9);}
  s.of('metal');s.cylinder(.47,.50,-.08,.065,.065,.62,0x4c6b45);s.lathe(.47,.81,-.08,[[.065,0],[.045,.05],[.018,.07],[.018,.12]],0x4c6b45);s.box(.40,.62,-.08,.06,.03,.10,steel);s.of('wood');s.rounded(0,.92,-.285,.66,.90,.03,.01,0x8a7550);s.of('metal');s.tube([[-.36,.90,-.24],[-.47,.92,-.20],[-.47,.92,.16],[-.36,.90,.20]],.012,chrome,9);s.of();
};

// ---- the watching post ----------------------------------------------------------------------------------------
/** A counter along x, w wide, its face to +Z; top at 1.05. */
export const postCounter=(s,w=3)=>{
  s.of('paint');s.box(0,.52,.20,w,1.04,.10,0x6d8790);s.box(0,.52,.255,w-.08,.80,.012,0x7f99a2);s.of('metal');s.box(0,.075,.262,w,.15,.010,steel);s.of('wood');s.rounded(0,1.065,.14,w+.04,.04,.34,.012,oak);
  s.of('paint');s.rounded(0,.75,-.18,w,.035,.62,.010,0xaaa892);for(const x of [-w/2+.02,0,w/2-.02])s.box(x,.37,-.14,.035,.73,.52,0x5b737b);
  for(const x of [-w/2+.30,w/2-.30]){s.box(x,.45,-.14,.46,.52,.50,0x64808a);for(let i=0;i<3;i++){s.box(x,.28+i*.17,-.396,.42,.155,.014,0x7f99a2);s.of('metal');s.box(x,.30+i*.17,-.408,.14,.012,.014,chrome);s.of('paint');}}s.of();
};
/** Six tubes in two rows on a desk; the faces are laid over by whoever knows what they show. */
export const monitorBank=s=>{
  s.of('metal');s.rounded(0,.03,-.05,1.62,.05,.44,.012,frame);for(let r=0;r<2;r++)for(let i=0;i<3;i++){const x=-.53+i*.53,y=.27+r*.42;s.of('paint');s.shell(x,0,0,[[.14,y-.19],[.14,y+.19],[-.06,y+.16],[-.26,y+.10],[-.26,y-.12],[-.06,y-.19]],.50,0xa7a690);s.of('plain');s.box(x,y,.142,.46,.34,.012,0x3b4744);s.box(x,y+.012,.1495,.36,.27,.003,0x0c1613);for(let k=0;k<3;k++)s.box(x-.10+k*.05,y-.150,.1495,.025,.012,.004,k?0x7f8f88:red);}s.of();
};
export const MONITOR_SPOTS=Object.freeze([0,1,2,3,4,5].map(i=>[-.53+(i%3)*.53,.282+(1-Math.floor(i/3))*.42]));
/** Glass over a counter with thin posts, w wide along x, from 1.09 to top. */
export const postFrame=(s,w=3,top=2.12)=>{
  const n=Math.max(1,Math.round(w/1.1));s.of('metal');for(let i=0;i<=n;i++)s.box(-w/2+.02+i*(w-.04)/n,(1.08+top)/2,.20,.035,top-1.08,.045,0x7f8a85);for(const y of [1.10,top])s.box(0,y,.20,w,.04,.055,0x7f8a85);s.of();
};
/** An open register with the pen in the fold. */
export const register=s=>{
  s.of('cloth');s.box(0,.010,0,.50,.018,.35,0x35524a);s.of('plain');for(const e of [-1,1]){s.shell(e*.118,.018,0,[[-.165,0],[.165,0],[.165,.012],[-.165,.012]],.226,white);for(let i=0;i<9;i++)s.box(e*.118-.01,.0312,-.13+i*.030,.18,.001,.003,0x6d7a78);for(let i=0;i<9;i++)if(e<0||i<4)s.box(e*.118+.075,.0316,-.128+i*.030,.035,.001,.012,e<0||i<3?0x7a3d31:0x2b3a4a);}
  s.of('paint');s.cylinder(.03,.038,.02,.0055,.0055,.15,navy,H);s.of('metal');s.cylinder(.03,.038,-.062,.005,.002,.015,brass,H);s.of();
};
/** Where the families stand: a ledge under the window, a handset, a book with one line in it. */
export const familyLedge=(s,w=2.6)=>{
  s.of('wood');s.rounded(0,.95,.13,w,.04,.26,.012,oak);for(const x of [-w/2+.25,0,w/2-.25]){s.box(x,.86,.07,.04,.16,.12,walnut);s.box(x,.90,.13,.04,.04,.20,walnut);}
  s.of('paint');s.rounded(w/2-.30,1.28,.05,.22,.30,.08,.015,cream);s.of('rubber');s.rounded(w/2-.335,1.29,.115,.055,.23,.05,.020,0x23292a);s.tube([[w/2-.335,1.17,.12],[w/2-.32,1.06,.16],[w/2-.24,1.02,.12],[w/2-.23,1.12,.08]],.007,0x23292a,14);s.of('metal');for(let r=0;r<4;r++)for(let k=0;k<3;k++)s.box(w/2-.255+k*.024,1.34-r*.026,.0915,.015,.016,.004,0x7f8a85);
  s.of('cloth');s.box(-.30,.978,.13,.36,.014,.22,0x35524a);s.of('plain');s.box(-.30,.988,.13,.34,.006,.205,white);for(let i=0;i<7;i++)s.box(-.30,.9915,.05+i*.026,.28,.001,.0025,0x7a8580);s.box(-.34,.9918,.055,.16,.001,.010,0x2b3a4a);s.box(-.17,.992,.058,.05,.001,.020,0x7a3d31,0,.2);
  s.of('paint');s.cylinder(-.05,.985,.15,.0055,.0055,.15,navy,H,.4);s.of('rubber');s.tube([[-.05,.985,.08],[.06,.98,.10],[.10,.96,.20]],.0025,iron,6);s.of();
};

// ---- before the doors ------------------------------------------------------------------------------------------
/** The bench everybody has to climb over: street shoes on this side, clogs on the other. */
export const shoeBench=(s,w=2.2)=>{
  s.of('wood');s.rounded(0,.43,0,w,.05,.42,.014,0x76543b);for(const x of [-w/2+.05,0,w/2-.05])s.box(x,.21,0,.045,.40,.38,walnut);s.box(0,.14,0,w-.1,.025,.36,walnut);
  const pair=(x,z,c,clog)=>{for(const e of [-.055,.055]){s.of('rubber');s.shell(x+e,.155,z,clog?[[.12,0],[.125,.05],[.04,.075],[-.01,.03],[-.12,.028],[-.125,0]]:[[.125,0],[.13,.03],[.06,.055],[-.05,.05],[-.12,.07],[-.125,0]],.080,c);}};
  for(let i=0;i<6;i++){const x=-w/2+.24+i*(w-.48)/5;if(i===4)continue;pair(x,i%2?.03:-.02,i%3===1?0x33291f:i%3?0x8f9c98:0x3d4a45,i%3===2);}
  s.of('plain');s.box(-w/2+.30,.462,.02,.30,.016,.22,white);s.box(w/2-.35,.475,-.04,.24,.04,.16,0x6f8f97);s.of();
};
/** A lit box over a door: 手術中 is printed on by the room. */
export const doorLamp=s=>{s.of('metal');s.rounded(0,0,0,.86,.26,.14,.014,iron);s.box(0,.137,.005,.90,.014,.17,0x59645d);s.tube([[-.30,.13,-.02],[-.30,.30,-.05]],.009,iron,2);s.tube([[.30,.13,-.02],[.30,.30,-.05]],.009,iron,2);s.of();};
/** A telephone and a slate on a small shelf-desk, for the nurse who asks. */
export const askDesk=s=>{
  s.of('wood');s.rounded(0,.76,0,1.24,.04,.56,.012,oak);for(const x of [-.58,.58])s.box(x,.37,0,.04,.74,.50,walnut);s.box(0,.55,-.24,1.14,.36,.02,walnut);s.box(.32,.62,.02,.46,.20,.48,walnut);s.of('metal');s.box(.32,.63,.265,.14,.014,.014,brass);
  s.of('rubber');s.rounded(-.40,.815,-.06,.20,.07,.22,.02,0x23292a);s.rounded(-.40,.875,-.06,.21,.04,.055,.018,0x1b201e);s.of('metal');s.cylinder(-.40,.855,.02,.055,.055,.006,chrome);
  papers(s,.06,.781,.04,.06,5);mug(s,.44,.781,-.12,wine);s.of('metal');s.lathe(.20,.78,-.16,[[.07,0],[.07,.008],[.012,.03]],iron,undefined,16);s.tube([[.20,.80,-.16],[.20,1.06,-.18],[.12,1.16,-.08]],.008,brass,9);s.of('paint');s.lathe(.10,1.07,-.05,[[.09,0],[.055,.075],[.016,.095]],0x35524a,undefined,16);s.of('lamp');s.cylinder(.10,1.075,-.05,.07,.07,.004,0xffe2a4);s.of();
};
/** Steel lockers for people who come three times a week: numbered, one left open with a cushion in it. */
export const smallLockers=s=>{
  s.of('paint');s.box(0,.93,-.02,1.26,1.78,.42,0x4f6b7a);s.of('metal');s.box(0,.03,0,1.22,.06,.38,iron);
  for(let r=0;r<4;r++)for(let i=0;i<3;i++){const x=-.41+i*.41,y=.28+r*.435;if(i===1&&r===2){s.of('plain');s.box(x,y,.192,.37,.39,.004,0x131a1a);s.of('cloth');s.rounded(x,y-.11,.16,.30,.12,.10,.04,0x8f7a45);s.of('paint');s.block(x+.185,y,.37,.012,.40,.36,.005,0x6d8790);continue;}
    s.of('paint');s.rounded(x,y,.198,.385,.41,.016,.005,(i+r)%2?0x6d8790:0x64808a);for(let k=0;k<3;k++)s.box(x,y+.13+k*.022,.2065,.16,.007,.002,0x2b3b42);s.of('metal');s.box(x+.13,y,.212,.02,.07,.016,chrome);s.of('plain');s.box(x-.09,y+.03,.2068,.09,.05,.002,cream);}
  s.of('cloth');s.rounded(-.30,1.88,-.02,.50,.11,.32,.04,0x57382a);s.of();
};
/** Yellow sacks and grey ones, on wheels, for the way nobody is shown. */
export const wasteCart=s=>{
  for(const x of [-.46,.46])for(const z of [-.24,.24])wheel(s,x,z,.06);s.of('metal');s.box(0,.17,0,1.16,.04,.66,iron);for(const x of [-.56,.56])s.tube([[x,.18,-.30],[x,1.02,-.30],[x,1.02,.30],[x,.18,.30]],.014,chrome,12,.2);s.box(0,1.0,-.30,1.12,.02,.02,chrome);
  s.of('plain');for(const [x,z,k,c] of [[-.28,-.02,1,0x9a8b4b],[.24,.04,.92,0x9a8b4b],[-.02,.02,.80,0x59645d]]){s.lathe(x,.19,z,[[.02,0],[.20*k,.02],[.25*k,.20],[.24*k,.42],[.13*k,.56],[.045,.60],[.07,.66],[.05,.67]],c,(a,b,d)=>.86+.14*Math.sin(b*24+a*18)*Math.cos(d*21),18);s.ring(x,.79,z,.048,.006,0x2b3230,H);}s.of();
};
/** Hangs from the ceiling where eight people used to look. */
export const ceilingTv=s=>{
  s.of('metal');s.cylinder(0,3.02,0,.022,.022,.34,steel);s.box(0,3.17,0,.24,.04,.24,frame);s.box(0,2.50,0,.72,.03,.46,frame);for(const e of [-1,1])s.box(e*.35,2.68,0,.03,.38,.30,frame);s.box(0,2.86,0,.73,.03,.30,frame);
  s.of('paint');s.rounded(0,2.69,.02,.64,.34,.38,.03,0x3b3f3a);s.of('plain');s.rounded(-.05,2.70,.212,.46,.29,.014,.007,0x111816);for(let i=0;i<4;i++)s.box(.25,2.78-i*.04,.213,.04,.014,.006,i?0x6d6a5a:red);s.of();
};
/** The X-ray that comes to the bed: a heavy box on wheels, a mast, an arm with the head turned down. */
export const mobileXray=s=>{
  for(const e of [-1,1]){s.of('rubber');s.cylinder(e*.29,.15,-.26,.15,.15,.05,rubber,0,H,20);s.of('metal');s.cylinder(e*.29,.15,-.26,.06,.06,.056,steel,0,H,14);wheel(s,e*.22,.34,.05);}
  s.of('paint');s.rounded(0,.46,-.10,.52,.62,.62,.04,plastic);s.rounded(0,.83,-.16,.46,.14,.44,.03,0x3b4744);s.of('plain');s.box(0,.905,-.16,.34,.006,.24,0x14201d);for(let i=0;i<5;i++)s.box(-.12+i*.06,.910,-.08,.03,.006,.03,i===2?red:0x7f8f88);s.box(0,.50,.212,.40,.30,.004,0x7f8f88);for(let i=0;i<6;i++)s.box(0,.40+i*.035,.2145,.30,.010,.002,dark);
  s.of('metal');s.tube([[-.24,.92,-.40],[-.24,1.02,-.48],[.24,1.02,-.48],[.24,.92,-.40]],.014,chrome,9,.2);s.cylinder(0,1.30,.12,.045,.05,1.5,steel);s.box(0,2.05,.12,.12,.10,.12,frame);s.box(0,1.86,.40,.07,.09,.62,0x8d9791);s.box(0,1.70,.12,.14,.16,.14,frame);
  s.of('paint');s.cylinder(0,1.80,.74,.095,.095,.30,plastic,0,H,20);s.rounded(0,1.64,.74,.19,.15,.19,.02,0x3b4744);s.of('lamp');s.box(0,1.562,.74,.11,.004,.11,0x8d8a6a);s.of('rubber');s.tube([[.16,1.82,.72],[.24,1.95,.55],[.12,1.60,.24],[.16,1.0,.10]],.015,0x23292a,18);s.tube([[-.20,.86,-.02],[-.30,.60,.10],[-.27,.40,.02],[-.26,.60,-.05]],.008,0x23292a,12);
  s.of('cloth');s.drape(.29,.78,-.12,.44,.24,3,.018,0x46604f,1,H);s.of();
};
/** Concentrate in cans, two of them opened, and the tubing for tomorrow in its bags. */
export const jugs=s=>{for(let i=0;i<4;i++){const x=-.50+i*.24;s.of('plain');s.lathe(x,0,-.08,[[0,0],[.085,0],[.09,.02],[.09,.20],[.045,.255],[.035,.28],[0,.28]],i%2?0xc5cfc7:0xb9a58c,undefined,14);s.cylinder(x,.292,-.08,.030,.030,.025,i%2?0x2f4c6b:red);s.box(x,.12,.012,.10,.08,.002,cream);}for(let i=0;i<3;i++){s.rounded(.42+.02*i,.022+i*.030,.05,.30,.030,.22,.010,0x9fb0a6);s.box(.42+.02*i,.038+i*.030,.05,.10,.002,.06,cream);}s.of('rubber');s.tube([[-.2,.012,.16],[-.05,.012,.22],[.08,.012,.14],[-.06,.012,.10],[-.18,.012,.18]],.006,0x7d2f2a,14);s.of();};
