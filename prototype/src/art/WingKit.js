// WingKit.js - furniture for the added rooms. Every piece is one merged mesh
// with painted vertices: origin on the floor, front towards +Z, metres.
import {printed} from './LiftLanding.js';

export const C={enamel:0x526b67,pale:0x8fa39a,cream:0xd8ccaa,bone:0xc9c2a6,oak:0x76543b,walnut:0x4c3527,lip:0x947451,brass:0xb69961,
  steel:0x98a49e,chrome:0xb9c2bc,iron:0x2c3532,dark:0x1d2422,red:0x8d3b30,wine:0x6d3832,blue:0x4d6878,navy:0x2c3f4e,linen:0xb9bcab,
  mustard:0xa98a45,rubber:0x191d1b,glass:0x7fa39c,white:0xd9d8c9,leaf:0x4f7348,ember:0xb4662f,rust:0x7a4a31};
const {enamel,pale,cream,bone,oak,walnut,lip,brass,steel,chrome,iron,dark,red,wine,blue,navy,linen,mustard,rubber,glass,white,leaf,rust}=C;
const spines=[wine,navy,enamel,mustard,0x5a4a3a,0x7d7f6c,red,0x3f5a4c,bone,0x4a4450];
const rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
// A rod between two points in the X-Y or Z-Y plane, drawn as a thin box.
const legs=(s,w,d,h,t,c,cx=0,cz=0)=>{for(const x of [-1,1])for(const z of [-1,1])s.box(cx+x*(w/2-t/2),h/2,cz+z*(d/2-t/2),t,h,t,c);};
const castor=(s,x,z)=>{s.cylinder(x,.05,z,.05,.05,.034,rubber,0,Math.PI/2);s.box(x,.1,z,.03,.05,.03,steel);};
const books=(s,x,y,z,w,h,seed,d=.2)=>{
  let at=x-w/2,i=0;
  while(at<x+w/2-.03){
    const t=.05+.05*rnd(seed+i),tall=h*(.7+.28*rnd(seed*3+i));
    if(rnd(seed*7+i)>.08){s.box(at+t/2,y+tall/2,z,t-.004,tall,d,spines[Math.floor(rnd(seed*5+i)*spines.length)],rnd(seed+i*2)>.93?.13:0);if(i%3===0)s.box(at+t/2,y+tall*.76,z+d/2+.001,t*.7,.03,.003,cream);}
    at+=t;i++;
  }
};

// ---- seats, tables, common pieces ------------------------------------------------
export const chair=(s,seat=enamel)=>{
  for(const x of [-.18,.18]){s.box(x,.22,.17,.026,.44,.026,iron);s.box(x,.42,-.18,.026,.84,.026,iron);s.box(x,.12,0,.018,.018,.36,iron);}
  s.rounded(0,.455,.01,.43,.05,.42,.018,seat);s.rounded(0,.76,-.185,.41,.25,.035,.016,seat,-.09);
};
export const seatRow=(s,n=4,seat=enamel)=>{
  const w=n*.56;s.box(0,.36,-.02,w,.05,.06,iron);
  for(const x of [-w/2+.25,w/2-.25]){s.box(x,.18,-.02,.06,.36,.06,iron);s.box(x,.025,-.02,.09,.05,.52,iron);}
  for(let i=0;i<n;i++){const x=-w/2+.28+i*.56;s.rounded(x,.42,.03,.5,.055,.46,.024,seat);s.rounded(x,.69,-.215,.5,.4,.045,.02,seat,-.15);s.box(x,.41,.262,.44,.012,.01,chrome);}
  for(let i=0;i<=n;i++)s.box(-w/2+i*.56,.6,.02,.03,.03,.32,iron);
};
export const table=(s,w=1.8,d=.9,top=oak,h=.75)=>{
  s.rounded(0,h-.02,0,w,.045,d,.012,top);s.box(0,h-.075,0,w-.16,.07,d-.16,walnut);legs(s,w-.12,d-.12,h-.05,.055,walnut);
};
export const steelTable=(s,w=1.8,d=.8,h=.88)=>{
  s.rounded(0,h-.02,0,w,.04,d,.012,chrome);s.box(0,h-.065,0,w-.06,.05,d-.06,steel);legs(s,w-.06,d-.06,h-.05,.04,steel);
  s.box(0,.24,0,w-.1,.022,d-.1,steel);
};
export const stool=s=>{s.cylinder(0,.52,0,.17,.17,.055,wine);s.cylinder(0,.27,0,.02,.02,.46,chrome);s.ring(0,.2,0,.14,.01,chrome,Math.PI/2);for(let i=0;i<5;i++){const a=i*1.257;s.box(Math.sin(a)*.11,.04,Math.cos(a)*.11,.03,.03,.24,iron,0,a);}};
export const desk=(s,w=1.4)=>{
  s.rounded(0,.75,0,w,.045,.72,.012,oak);s.box(0,.4,-.32,w-.1,.66,.02,walnut);
  for(const x of [-w/2+.23,w/2-.23]){s.box(x,.37,0,.4,.7,.64,walnut);for(let i=0;i<3;i++){s.box(x,.16+i*.22,.325,.35,.195,.014,oak);s.box(x,.17+i*.22,.338,.12,.018,.014,brass);}}
};
export const deskSet=s=>{
  s.box(-.42,.012,.05,.3,.02,.22,cream,0,.15);s.box(-.4,.03,.04,.28,.016,.2,bone,0,-.1);
  s.box(.05,.004,.08,.5,.008,.34,0x2f4238);s.box(.02,.012,.1,.24,.006,.32,white,0,.08);s.box(.09,.021,.12,.13,.008,.008,navy,0,.5);
  s.cylinder(.46,.05,-.12,.036,.032,.1,wine);for(let i=0;i<4;i++)s.box(.45+i*.008,.12,-.12+.006*i,.007,.12,.007,[navy,red,iron,mustard][i],i*.08);
  s.cylinder(-.12,.045,-.22,.04,.034,.09,white);s.cylinder(-.12,.086,-.22,.034,.034,.006,0x2a1a12);
};
export const lampDesk=s=>{s.cylinder(0,.012,0,.09,.1,.024,brass);s.cylinder(0,.17,0,.011,.013,.3,brass);s.cylinder(0,.33,.03,.05,.13,.09,0x2f6148);s.cylinder(0,.287,.03,.11,.11,.006,0xffe2a4);};
export const bookcase=(s,w=2.2,double=true,seed=1)=>{
  const d=double?.56:.32;
  for(const x of [-w/2,w/2])s.box(x,1.02,0,.045,2.04,d,walnut);
  s.box(0,2.03,0,w+.06,.05,d+.04,oak);s.box(0,.06,0,w,.12,d-.03,walnut);if(double)s.box(0,1.04,0,w-.04,1.9,.02,walnut);else s.box(0,1.04,-d/2+.012,w-.04,1.9,.02,walnut);
  s.box(0,1.04,0,.03,1.9,d-.02,walnut);
  for(let j=0;j<5;j++){
    const y=.13+j*.375;s.box(0,y+.009,0,w-.05,.024,d-.01,oak);
    for(const side of double?[-1,1]:[1])for(const half of [-1,1]){
      const full=.62+.36*rnd(seed+j*3+side+half);
      books(s,half*w/4-(1-full)*w/4*half,y+.022,double?side*.145:.02,(w/2-.08)*full,.3,seed*13+j*5+side*2+half+4);
    }
  }
  for(const x of [-w/2-.026,w/2+.026]){s.box(x,1.5,0,.008,.13,.22,brass);s.box(x*1.004,1.5,0,.008,.1,.19,cream);}
};
export const plantTall=s=>{
  s.cylinder(0,.2,0,.2,.15,.4,0x7a5b45);s.cylinder(0,.4,0,.185,.185,.02,0x2c211a);s.cylinder(0,.8,0,.016,.022,.8,0x5c4a34);
  for(let i=0;i<19;i++){const a=i*2.4,h=.62+.06*i,r=.16+.2*rnd(i),t=i%3?leaf:0x3c5f45;s.box(Math.sin(a)*r*.7,h,Math.cos(a)*r*.7,.085,.012,r*1.35,t,.25*Math.cos(a),a);}
};
export const coatStand=s=>{s.cylinder(0,.9,0,.02,.026,1.75,walnut);for(let i=0;i<4;i++){const a=i*1.571+.4;s.box(Math.sin(a)*.13,.04,Math.cos(a)*.13,.04,.05,.28,walnut,0,a);s.box(Math.sin(a)*.09,1.7,Math.cos(a)*.09,.02,.02,.18,brass,0,a);}
  s.rounded(.02,1.24,.12,.42,.82,.08,.03,white,.05);s.box(.02,1.5,.17,.02,.34,.006,bone);s.box(-.17,1.2,.11,.09,.66,.07,white,-.06);s.box(.21,1.2,.11,.09,.66,.07,white,.06);};
export const binSmall=s=>{s.cylinder(0,.16,0,.14,.11,.32,iron);s.cylinder(0,.315,0,.146,.146,.014,steel);for(let i=0;i<4;i++)s.box(rnd(i)*.12-.06,.31,rnd(i+4)*.12-.06,.09,.03,.08,i%2?cream:white,rnd(i)*2);};
export const crateStack=s=>{
  for(const [x,y,z,w,h,d,c,r] of [[0,.2,0,.62,.4,.46,0x8d7147,.04],[-.04,.56,.01,.54,.32,.42,0x9b7f52,-.09],[.05,.8,-.02,.36,.16,.3,0x84673f,.2]]){
    s.box(x,y,z,w,h,d,c,0,r);s.box(x,y+h/2+.002,z,w*.98,.004,.06,bone,0,r);s.box(x,y,z+d/2+.003,w*.4,h*.34,.004,cream,0,r);}
};

// ---- radiology ----------------------------------------------------------------------
export const xrayTable=s=>{
  s.box(0,.3,0,.62,.6,.5,enamel);s.box(0,.08,0,1.2,.16,.62,iron);s.box(0,.62,0,2.05,.05,.7,steel);
  s.rounded(0,.69,0,2.16,.085,.76,.03,0x39423f);s.rounded(0,.738,0,1.98,.02,.62,.008,0x59625c);
  for(const z of [-.37,.37])s.box(0,.66,z,2.1,.035,.02,chrome);
  s.rounded(-.8,.79,0,.4,.09,.42,.04,linen);s.box(.2,.753,0,1.3,.008,.6,white,0,.03);s.box(.72,.62,.37,.24,.14,.05,iron);for(let i=0;i<4;i++)s.box(.65+i*.05,.63,.4,.03,.03,.012,[red,mustard,leaf,cream][i]);
};
export const xrayTube=s=>{ // ceiling-high column with an arm over the table, reaching +Z
  s.box(0,.05,0,.5,.1,.5,iron);s.box(0,1.6,0,.17,3.1,.17,chrome);for(let i=0;i<14;i++)s.box(0,.4+i*.2,.088,.06,.012,.006,iron);
  s.box(0,1.95,0,.3,.42,.3,enamel);s.box(0,1.98,.5,.13,.13,.95,steel);
  s.rounded(0,1.93,1.02,.36,.24,.27,.05,bone);s.box(0,1.75,1.02,.24,.16,.24,iron);s.box(0,1.655,1.02,.16,.03,.16,0xe8d9a0);
  for(const x of [-.23,.23])s.box(x,1.93,1.02,.13,.17,.17,steel);
  s.ring(0,1.86,1.2,.13,.012,iron);for(let i=0;i<9;i++)s.box(.12+.012*i,2.2+.09*i-.012*i*i,.42-.045*i,.035,.1,.035,rubber,.2);
};
export const chestStand=s=>{s.box(0,.03,0,.7,.06,.5,iron);s.box(0,1.05,-.12,.1,2.05,.1,chrome);s.rounded(0,1.42,-.02,.52,.6,.1,.02,0x39423f);s.box(0,1.42,.034,.42,.48,.006,bone);s.box(0,1.42,.038,.006,.48,.004,red);s.box(0,1.42,.038,.42,.006,.004,red);
  s.rounded(0,1.76,.0,.26,.05,.14,.02,rubber);for(const x of [-.32,.32])s.box(x,1.3,.03,.03,.4,.03,chrome);s.box(0,.075,.35,.6,.012,.28,mustard);for(const x of [-.13,.13])s.box(x,.083,.36,.1,.006,.22,iron);};
export const controlDesk=s=>{s.box(0,.4,0,1.3,.8,.55,enamel);s.box(0,.83,.02,1.36,.06,.62,steel,0);s.box(0,.95,-.12,1.24,.22,.26,bone);
  for(let i=0;i<4;i++){s.box(-.45+i*.2,.985,.012,.078,.078,.008,cream);s.box(-.45+i*.2+.01,.99,.018,.006,.05,.004,red,.5-i*.3);}
  for(let i=0;i<6;i++)s.box(.3+(i%3)*.09,.94+Math.floor(i/3)*.07,.014,.05,.035,.012,i===1?0xe05a35:i===4?0xd9b64a:iron);s.box(.1,.875,.2,.4,.02,.18,white,0,.1);s.cylinder(-.4,.91,.18,.035,.03,.09,navy);s.box(-.62,.55,.3,.05,.3,.05,rubber);};
export const leadApron=s=>{s.box(0,1.62,0,1.3,.05,.06,steel);for(let i=0;i<3;i++){const x=-.42+i*.42,c=[0x31566a,0x6a4038,0x46604f][i];s.box(x,1.6,.05,.3,.02,.05,iron);s.cloth([[x-.17,1.58],[x+.17,1.58],[x+.2,.72],[x+.05,.66],[x-.2,.7]],.03,c);s.box(x,1.08,.057,.34,.045,.012,iron);s.box(x-.11,1.4,.056,.05,.05,.006,mustard);}};
export const cassetteRack=s=>{s.box(0,.55,0,1.15,1.1,.42,iron);s.box(0,1.12,0,1.2,.05,.46,steel);for(let j=0;j<2;j++)for(let i=0;i<11;i++){s.box(-.5+i*.1,.31+j*.49,.03,.034,.42,.4,[0x3b4744,0x596560,0x2e3836][(i+j)%3]);s.box(-.5+i*.1,.47+j*.49,.234,.024,.07,.004,i%4?bone:mustard);}
  s.rounded(-.3,1.18,0,.42,.05,.34,.01,0x3b4744);s.rounded(-.27,1.23,.02,.36,.04,.3,.01,0x596560);s.box(.32,1.21,0,.3,.12,.3,0x9b7f52);};
export const darkSink=s=>{s.box(0,.43,0,2.1,.86,.62,0x3a4442);s.box(0,.88,0,2.2,.06,.7,steel);
  for(let i=0;i<3;i++){const x=-.7+i*.66;s.box(x,.925,.02,.56,.05,.46,[0x7a2f2a,0x2f4c5c,0xa9a78f][i]);s.box(x,.945,.02,.5,.02,.4,[0x2a1512,0x14262e,0x5b6a62][i]);s.box(x+.06,.965,.02,.34,.006,.26,0x0e1514,0,.12*i-.1);}
  s.box(.94,1.12,-.25,.03,.42,.03,chrome);s.box(.94,1.32,-.14,.03,.03,.24,chrome);for(let i=0;i<5;i++){s.cylinder(-.95+i*.13,1.04,-.24,.045,.05,.2,[0x4a2c1a,0x3a2416,0x2c4038][i%3]);s.cylinder(-.95+i*.13,1.17,-.24,.02,.03,.05,dark);}};
export const filmLine=s=>{s.box(0,2.1,0,2.4,.01,.01,steel);for(const x of [-1.2,1.2])s.box(x,2.12,0,.04,.1,.05,iron);for(let i=0;i<5;i++){const x=-.96+i*.46;s.box(x,1.86,0,.3,.38,.006,[0x15211f,0x1d2c2a][i%2],.03*(i%3-1));s.box(x,1.9,.004,.11,.24,.003,0x4c6763,.03*(i%3-1));for(let k=0;k<4;k++)for(const d of [-1,1])s.box(x+d*.055,1.82+k*.045,.006,.07,.011,.003,0x7f9c95,d*.35);s.box(x,2.075,0,.03,.07,.02,mustard);}};
export const enlarger=s=>{s.box(0,.42,0,.9,.84,.6,walnut);s.box(0,.86,0,.95,.04,.64,oak);s.box(0,.9,.05,.46,.03,.42,white);s.box(0,1.3,-.2,.05,.85,.05,chrome);s.box(0,1.62,-.05,.08,.06,.32,iron);s.cylinder(0,1.66,.08,.1,.14,.26,iron);s.cylinder(0,1.47,.08,.05,.08,.1,rubber);s.box(.32,.93,.1,.16,.1,.12,bone);};

// ---- observation / wards --------------------------------------------------------------
export const cot=(s,blanket=pale)=>{
  legs(s,1.95,.82,.34,.035,chrome);for(const x of [-.9,.9])for(const z of [-.36,.36])castor(s,x,z);
  s.box(0,.4,0,1.98,.07,.84,steel);s.rounded(0,.53,0,1.92,.17,.8,.05,white);s.rounded(-.74,.65,0,.36,.12,.56,.05,cream);
  s.rounded(.24,.625,0,1.36,.05,.83,.02,blanket);s.sheet(.24,.655,0,1.34,.82,blanket,.01,(u,v)=>.014*Math.sin(u*17+v*9)+.01*Math.cos(v*21));s.box(-.44,.64,0,.12,.05,.83,white);
  for(const x of [-.99,.99]){s.box(x,.72,0,.03,.5,.8,enamel);s.box(x,.99,0,.05,.05,.86,chrome);}
  for(const z of [-.42,.42]){for(let i=0;i<5;i++)s.box(-.45+i*.2,.72,z,.014,.24,.014,chrome);s.box(-.05,.84,z,.86,.022,.022,chrome);}
};
export const monitorPole=s=>{s.cylinder(0,.8,0,.018,.018,1.5,chrome);for(let i=0;i<5;i++){const a=i*1.257;s.box(Math.sin(a)*.13,.05,Math.cos(a)*.13,.035,.04,.28,iron,0,a);}s.rounded(0,1.38,.03,.36,.28,.2,.02,bone);s.box(0,1.4,.134,.29,.18,.006,0x0b1a16);
  for(let i=0;i<12;i++)s.box(-.125+i*.022,1.41+(i%6===3?.045:i%6===4?-.025:0),.139,.022,.006,.003,0x59d18b,i%6===3?.9:i%6===4?-1.1:0);s.box(0,1.36,.139,.24,.005,.003,0xd9b64a);s.box(.14,1.28,.13,.05,.02,.02,red);s.box(0,.92,.05,.24,.14,.12,steel);for(let i=0;i<7;i++)s.box(-.16-.004*i,1.24-.08*i,.08,.012,.09,.012,rubber,.06*i);};
export const ivPole=s=>{s.cylinder(0,.95,0,.013,.013,1.8,chrome);for(let i=0;i<5;i++){const a=i*1.257;s.box(Math.sin(a)*.13,.045,Math.cos(a)*.13,.03,.03,.28,iron,0,a);}s.box(0,1.84,0,.34,.018,.018,chrome);s.rounded(-.14,1.62,0,.13,.26,.05,.02,0xc7d2c4);s.box(-.14,1.6,.028,.09,.1,.004,white);s.box(-.14,1.35,0,.008,.28,.008,glass);};
// Curtains hang along X; w metres of cloth gathered to one side of the rail.
export const curtain=(s,w=2,rail=2.4,tone=pale)=>{s.box(0,2.24,0,rail,.028,.028,chrome);for(const x of [-rail/2+.03,rail/2-.03])s.box(x,2.72,0,.018,.95,.018,chrome);
  const n=Math.round(w*11);for(let i=0;i<n;i++){const x=-rail/2+.04+(i+.5)*w/n;s.box(x,1.24,.028*Math.sin(i*1.9),w/n*1.18,1.9,.018,i%2?tone:0x7d9289,0,.5*Math.cos(i*1.9));s.box(x,2.2,0,.012,.05,.012,chrome);}s.box(-rail/2+.04+w/2,.33,0,w,.03,.055,0x6c8078);};
export const cabinetGlass=(s,seed=1)=>{s.box(0,.42,0,1.1,.84,.42,enamel);for(const x of [-.27,.27]){s.box(x,.42,.217,.5,.72,.012,0x5f7a73);s.box(x*.25,.5,.232,.016,.14,.02,chrome);}s.box(0,.86,0,1.16,.04,.47,steel);
  s.box(0,1.42,-.16,1.1,1.1,.02,bone);for(const x of [-.54,.54])s.box(x,1.42,0,.03,1.1,.34,bone);s.box(0,1.975,0,1.14,.04,.38,bone);for(let j=0;j<3;j++){s.box(0,.92+j*.34,0,1.06,.016,.3,steel);for(let i=0;i<8;i++){const h=.08+.14*rnd(seed+i+j*9),x=-.45+i*.128;if(rnd(seed*2+i+j*5)<.12)continue;if(i%3)s.cylinder(x,.93+j*.34+h/2,.02,.035,.038,h,[0x5b3a22,white,0x3f5c56,0x8b8770][(i+j)%4]);else s.box(x,.93+j*.34+h/2,.02,.09,h,.12,[cream,blue,white][(i+j)%3]);}}
  s.box(0,1.42,.165,.025,1.06,.02,chrome);};
export const sinkUnit=(s,w=1.2)=>{s.box(0,.42,0,w,.84,.5,enamel);s.box(0,.86,0,w+.04,.05,.56,chrome);s.box(0,.875,.03,.52,.03,.36,steel);s.box(0,.89,.03,.44,.012,.29,0x3a4643);s.cylinder(0,1.0,-.19,.014,.016,.26,chrome);s.box(0,1.12,-.1,.024,.024,.2,chrome);for(const x of [-.1,.1])s.box(x,.93,-.19,.07,.018,.03,chrome);
  s.box(0,1.2,-.262,w,.62,.02,0x9aa79c);for(let i=0;i<4;i++)s.box(-w/2+(i+.5)*w/4,1.2,-.25,.006,.62,.004,0x6d7a70);s.cylinder(w/2-.12,.96,-.12,.035,.035,.16,cream);s.box(w/2-.12,1.06,-.1,.02,.03,.07,cream);for(const x of [-w/4,w/4])s.box(x,.42,.256,w/2-.05,.72,.012,0x5f7a73);};
export const trolley=(s,tone=enamel)=>{for(const x of [-.33,.33])for(const z of [-.19,.19]){s.box(x,.5,z,.024,.84,.024,chrome);castor(s,x,z);}for(const y of [.22,.55,.88]){s.box(0,y,0,.72,.022,.44,steel);s.box(0,y+.02,.22,.72,.04,.01,tone);s.box(0,y+.02,-.22,.72,.04,.01,tone);}
  s.box(-.18,.93,0,.22,.07,.16,white);s.box(.14,.92,.04,.26,.04,.2,0x394341);for(let i=0;i<4;i++)s.cylinder(.05+i*.07,.96,-.13,.022,.024,.11,[0x5b3a22,white,0x3f5c56,red][i]);s.rounded(-.12,.62,0,.34,.1,.3,.03,linen);s.box(.18,.3,0,.26,.14,.26,0x9b7f52);};

// ---- teaching, library, hall --------------------------------------------------------------
export const lectern=s=>{s.box(0,.5,0,.56,1,.42,walnut);s.box(0,.52,.215,.44,.8,.012,oak);s.box(0,1.05,-.02,.66,.05,.5,oak,0);s.box(0,1.1,-.24,.66,.08,.03,walnut);s.box(0,1.083,.0,.3,.012,.36,white,0,.05);s.cylinder(.22,1.23,-.18,.008,.008,.32,chrome);s.oval(.22,1.4,-.17,.03,.045,.03,iron);s.box(0,.62,.224,.17,.17,.006,brass);s.box(0,.62,.229,.05,.13,.004,red);s.box(0,.62,.229,.13,.05,.004,red);};
export const tabletChair=s=>{chair(s,0x5a4632);s.box(.25,.56,-.02,.026,.36,.026,iron);s.box(.14,.73,.12,.34,.022,.26,oak,0,.1);};
export const projector=s=>{s.box(0,.42,0,.5,.03,.42,steel);legs(s,.5,.42,.86,.026,chrome);s.box(0,.86,0,.54,.03,.46,steel);s.rounded(0,.97,0,.34,.18,.36,.02,bone);s.box(0,1.065,0,.28,.012,.28,0xf1e6b4);s.box(.13,1.3,-.14,.025,.5,.025,chrome);s.box(.08,1.53,-.06,.17,.08,.17,iron);for(let i=0;i<4;i++)s.box(-.02+i*.012,.45+i*.014,.02,.28,.01,.24,white,0,i*.1);};
export const cardCatalog=s=>{s.box(0,.08,0,1.2,.16,.42,walnut);s.box(0,.72,0,1.24,1.12,.46,oak);s.box(0,1.3,0,1.3,.04,.52,walnut);for(let j=0;j<6;j++)for(let i=0;i<5;i++){s.box(-.48+i*.24,.26+j*.18,.232,.215,.155,.014,i===3&&j===4?walnut:lip);s.box(-.48+i*.24,.29+j*.18,.242,.09,.035,.005,cream);s.box(-.48+i*.24,.235+j*.18,.25,.04,.016,.022,brass);}s.box(0,.98,.34,.2,.13,.22,lip);for(let i=0;i<9;i++)s.box(0,1.03,.26+i*.017,.17,.11,.004,i%4?cream:mustard);};
export const vitrine=(s,w=1.4,d=.7)=>{s.box(0,.4,0,w,.8,d,walnut);s.box(0,.06,0,w+.05,.12,d+.05,iron);s.box(0,.82,0,w+.04,.05,d+.04,brass);s.box(0,.85,0,w-.04,.012,d-.04,0x5d2f2c);for(const x of [-1,1])for(const z of [-1,1])s.box(x*(w/2-.012),1.13,z*(d/2-.012),.024,.58,.024,brass);for(const z of [-1,1])s.box(0,1.42,z*(d/2-.012),w,.024,.024,brass);for(const x of [-1,1])s.box(x*(w/2-.012),1.42,0,.024,.024,d,brass);};
export const ropePost=(s,n=3,gap=1.1)=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*gap;s.cylinder(x,.025,0,.14,.16,.05,brass);s.cylinder(x,.5,0,.02,.022,.9,brass);s.oval(x,.97,0,.04,.04,.04,brass);if(i<n-1)for(let k=0;k<10;k++){const t=(k+.5)/10;s.box(x+t*gap,.86-.24*Math.sin(Math.PI*t),0,gap/9.4,.032,.032,wine,-Math.cos(Math.PI*t)*.62);}}};
export const mannequinCoat=s=>{s.cylinder(0,.03,0,.24,.27,.06,iron);s.cylinder(0,.45,0,.018,.018,.85,brass);s.rounded(0,1.2,0,.42,.72,.24,.09,white);s.rounded(0,.86,0,.46,.42,.28,.06,white);for(const x of [-.26,.26])s.rounded(x,1.12,.01,.12,.68,.15,.05,white);s.cylinder(0,1.6,0,.05,.08,.12,cream);s.box(0,1.28,.125,.035,.5,.012,0x33403c);for(const x of [-.075,.075])s.box(x,1.42,.126,.09,.24,.012,bone,x>0?-.32:.32);s.box(.13,1.33,.128,.1,.03,.008,chrome);for(const x of [-.13,.13])s.box(x,.95,.142,.13,.12,.008,bone);};
export const foldSeats=(s,n=5)=>{for(let i=0;i<=n;i++)s.box(-n*.27+i*.54,.36,0,.045,.72,.42,walnut);for(let i=0;i<n;i++){const x=-n*.27+.27+i*.54,open=rnd(i*3+n)>.75;s.rounded(x,.74,-.17,.47,.5,.05,.02,wine,-.13);if(open)s.rounded(x,.43,.06,.47,.06,.42,.02,wine);else s.rounded(x,.56,-.04,.47,.42,.07,.02,wine,-.2);s.box(x,.9,-.235,.08,.03,.01,brass);}for(let i=0;i<=n;i++)s.box(-n*.27+i*.54,.73,.02,.06,.03,.38,oak);};

// ---- therapy, kitchen ---------------------------------------------------------------------
export const parallelBars=s=>{s.box(0,.03,0,3,.05,.95,0x3b5a62);s.box(0,.058,0,2.9,.008,.8,0x55777c);for(const x of [-1.3,0,1.3])for(const z of [-.38,.38]){s.cylinder(x,.46,z,.022,.026,.86,chrome);s.box(x,.07,z,.13,.05,.13,iron);}for(const z of [-.38,.38])s.box(0,.91,z,3,.045,.045,oak);for(const x of [-.6,.6])s.box(x,.064,0,.02,.004,.8,cream);};
export const stepTrainer=s=>{for(let i=0;i<3;i++){s.box(-.66+i*.3,.08+i*.08,0,.3,.16+i*.16,.8,oak);s.box(-.66+i*.3,.165+i*.16,0,.29,.012,.78,rubber);}s.box(.42,.24,0,.66,.48,.8,oak);s.box(.42,.486,0,.64,.012,.78,rubber);for(const z of [-.42,.42]){for(const [x,h] of [[-.76,.95],[.1,1.42],[.72,1.42]])s.cylinder(x,h/2,z,.02,.02,h,chrome);s.box(.41,1.42,z,.66,.04,.04,oak);s.box(-.33,1.18,z,1,.04,.04,oak,.5);}};
export const matTable=s=>{s.box(0,.22,0,1.95,.1,1.35,oak);legs(s,1.85,1.25,.2,.09,walnut);s.rounded(0,.33,0,1.9,.13,1.3,.04,0x2f5561);s.box(0,.398,0,.006,.004,1.28,0x24424c);s.rounded(-.68,.45,.2,.42,.13,.6,.05,cream);s.cylinder(.5,.47,-.2,.14,.14,.1,wine);};
export const wallBars=s=>{for(const x of [-.75,0,.75])s.box(x,1.15,0,.045,2.3,.11,walnut);for(let i=0;i<12;i++)s.box(0,.2+i*.18,.05,1.55,.03,.036,lip);s.box(0,2.28,.02,1.6,.05,.14,walnut);};
export const balls=s=>{s.oval(-.36,.33,0,.33,.33,.33,0x9b4a38);s.oval(.27,.26,.08,.26,.26,.26,0x3f6473);s.oval(.02,.18,.36,.18,.18,.18,mustard);};
export const weightRack=s=>{for(const x of [-.5,.5])s.box(x,.5,0,.05,1,.34,iron);for(let j=0;j<3;j++){s.box(0,.22+j*.3,.02,1,.03,.3,steel);for(let i=0;i<5;i++){const x=-.4+i*.2,r=.035+.008*(i%3)+.012*(2-j);for(const z of [-.08,.1])s.cylinder(x,.24+j*.3+r,z,r,r,.045,[iron,wine,blue][j]);s.box(x,.24+j*.3+r,.01,.024,.024,.16,chrome);}}};
export const wheelchairBay=(s,empty=-1,n=4)=>{for(let k=0;k<n;k++){const x=(k-(n-1)/2)*.82;s.box(x-.41,.004,.05,.03,.006,1.1,cream);if(k===empty)continue;for(const side of [-1,1]){
  s.ring(x+side*.27,.3,-.06,.285,.017,rubber,0,Math.PI/2);s.ring(x+side*.3,.3,-.06,.25,.007,chrome,0,Math.PI/2);for(let i=0;i<4;i++)s.box(x+side*.27,.3,-.06,.008,.55,.008,chrome,0,0,i*Math.PI/4);s.cylinder(x+side*.27,.3,-.06,.03,.03,.05,chrome,0,Math.PI/2);
  s.box(x+side*.23,.62,.08,.026,.026,.42,chrome);s.box(x+side*.23,.665,.1,.05,.04,.28,rubber);s.box(x+side*.23,.7,-.2,.024,.52,.024,chrome);s.box(x+side*.23,.96,-.26,.026,.026,.14,rubber);s.box(x+side*.2,.28,.33,.02,.46,.02,chrome);s.box(x+side*.12,.08,.42,.16,.018,.16,iron);s.cylinder(x+side*.23,.07,.28,.07,.07,.03,rubber,0,Math.PI/2);}
  s.rounded(x,.47,.06,.42,.05,.42,.02,navy);s.rounded(x,.74,-.2,.42,.4,.035,.014,navy);}
  s.box((n/2)*.82,.004,.05,.03,.006,1.1,cream);};
export const foodCart=(s,shelves=5)=>{s.box(0,.14,0,.78,.05,.6,steel);for(const x of [-.36,.36])for(const z of [-.27,.27]){s.box(x,.86,z,.03,1.42,.03,chrome);castor(s,x,z);}s.box(0,1.57,0,.8,.04,.62,steel);for(const x of [-.38,.38])s.box(x,.9,0,.012,1.28,.56,pale);
  for(let j=0;j<shelves;j++){const y=.28+j*.26;s.box(0,y,0,.7,.012,.55,steel);if(j%4===3)continue;s.rounded(0,y+.02,.02,.56,.025,.42,.008,[0x9c7c4a,0x5d7a72][j%2]);s.cylinder(-.14,y+.06,.02,.09,.07,.06,white);s.cylinder(.1,y+.055,-.05,.065,.05,.05,cream);s.cylinder(.13,y+.06,.13,.035,.03,.08,chrome);s.box(.0,y+.04,.2,.16,.01,.02,chrome);s.box(-.17,y+.075,.225,.1,.06,.004,cream);}};
export const stockShelf=(s,w=1.5,seed=3)=>{for(const x of [-w/2,w/2])for(const z of [-.2,.2])s.box(x,.95,z,.035,1.9,.035,iron);for(let j=0;j<5;j++){s.box(0,.14+j*.42,0,w+.02,.03,.46,steel);let x=-w/2+.05,i=0;while(j<5&&x<w/2-.16){const t=.14+.2*rnd(seed+i*3+j*11),h=.12+.2*rnd(seed*2+i+j*7),k=Math.floor(rnd(seed+i+j*3)*5);if(k===4)s.cylinder(x+.08,.16+j*.42+h/2,0,.07,.07,h,[steel,wine,cream][i%3]);else if(k)s.box(x+t/2,.16+j*.42+h/2,0,t-.02,h,.32,[0x9b7f52,bone,blue,enamel][k-1]);x+=Math.max(.17,t);i++;}}};
export const kitchenRange=s=>{s.box(0,.42,0,1.9,.84,.66,steel);s.box(0,.87,0,1.96,.06,.72,chrome);for(const x of [-.62,0]){s.cylinder(x,.915,.02,.2,.2,.02,iron);s.cylinder(x,1.08,.02,.19,.18,.32,chrome);s.cylinder(x,1.25,.02,.2,.2,.02,steel);s.cylinder(x,1.28,.02,.025,.025,.04,rubber);for(const d of [-1,1])s.box(x+d*.21,1.14,.02,.05,.02,.07,chrome);}s.box(.62,.95,0,.5,.1,.42,0x9c7c4a);for(let i=0;i<4;i++)s.cylinder(.48+(i%2)*.25,1.03,-.09+Math.floor(i/2)*.2,.08,.055,.07,white);for(let i=0;i<4;i++)s.cylinder(-.75+i*.3,.68,.335,.03,.03,.03,rubber,Math.PI/2);s.box(-.3,.35,.336,1.1,.4,.012,0x5b6661);s.box(-.3,.58,.35,.9,.02,.03,chrome);};
export const fridge=s=>{s.rounded(0,.93,0,.86,1.82,.7,.04,bone);s.box(0,1.25,.352,.8,.012,.008,iron);s.box(-.32,1.45,.37,.03,.26,.04,chrome);s.box(-.32,.95,.37,.03,.34,.04,chrome);s.box(0,.05,.34,.8,.08,.02,iron);for(let i=0;i<5;i++)s.box(.05+.13*rnd(i),1.3+.09*i,.356,.12,.08,.004,[cream,mustard,white,pale,cream][i],rnd(i)*.4-.2);};

// ---- laundry, transit ------------------------------------------------------------------------
export const washer=s=>{s.rounded(0,.85,0,1.12,1.68,.95,.03,bone);s.box(0,1.52,.48,1.04,.24,.012,enamel);for(let i=0;i<4;i++)s.cylinder(-.35+i*.13,1.53,.49,.03,.03,.02,[red,leaf,mustard,iron][i],Math.PI/2);s.box(.3,1.53,.49,.3,.12,.01,dark);
  s.cylinder(0,.82,.475,.31,.31,.02,0x101a19,Math.PI/2);s.ring(0,.82,.495,.345,.045,chrome);s.ring(0,.82,.49,.27,.012,iron);for(let i=0;i<5;i++)s.oval(-.14+.07*i,.67+.05*rnd(i),.475,.11,.07,.03,i%2?linen:white);s.box(.4,.82,.53,.05,.16,.05,iron);s.box(0,.09,.47,1.04,.12,.012,iron);};
export const foldingTable=s=>{s.rounded(0,.86,0,2.6,.05,1.1,.012,cream);s.box(0,.8,0,2.5,.07,1,oak);legs(s,2.5,1,.78,.07,iron);s.box(0,.22,0,2.4,.03,.92,steel);for(let i=0;i<5;i++)for(let j=0;j<3+i%3;j++)s.rounded(-1.02+i*.42,.925+j*.07,-.22+.02*(j%2),.36,.066,.34,.026,[white,linen,pale][(i+j)%3]);s.sheet(.35,.9,.3,1.2,.42,white,.1,(u,v)=>.02+.02*Math.sin(u*13)+.012*Math.cos(v*18));for(let i=0;i<3;i++)s.rounded(-.7+i*.62,.34,0,.5,.2,.6,.05,[linen,white,pale][i]);};
export const coatRail=(s,n=8)=>{for(const x of [-1.1,1.1]){s.box(x,.95,0,.04,1.85,.04,chrome);s.box(x,.07,0,.05,.05,.62,iron);for(const z of [-.27,.27])castor(s,x,z);}s.box(0,1.86,0,2.24,.035,.035,chrome);s.box(0,.2,0,2.2,.03,.05,steel);
  for(let i=0;i<n;i++){const x=-.95+i*1.9/(n-1);s.box(x,1.8,0,.008,.12,.01,iron);s.box(x,1.72,0,.022,.02,.4,oak);const c=i%4===3?pale:white;s.rounded(x,1.28,0,.085,.86,.42,.03,c);for(const z of [-.24,.24])s.box(x,1.3,z,.07,.62,.09,c,.0);s.box(x+.045,1.56,.1,.004,.05,.09,mustard);}};
export const linenCart=s=>{for(const x of [-.5,.5])for(const z of [-.3,.3])castor(s,x,z);s.box(0,.14,0,1.12,.05,.7,iron);for(const x of [-.55,.55])s.box(x,.55,0,.02,.8,.68,0x5f7a73);for(const z of [-.34,.34])s.box(0,.55,z,1.1,.8,.02,0x5f7a73);for(const z of [-.35,.35])s.box(0,.95,z,1.14,.03,.03,chrome);for(let i=0;i<9;i++)s.oval(-.38+.095*i,.86+.09*rnd(i),(rnd(i*3)-.5)*.36,.21,.11,.18,i%3?white:linen);};
export const ironer=s=>{s.box(0,.45,0,2,.9,.66,enamel);s.box(0,.92,.05,1.9,.06,.6,steel);for(let i=0;i<9;i++)s.cylinder(-.8+i*.2,1.1,-.08,.13,.13,.19,bone);s.box(0,1.32,-.12,2,.16,.34,enamel);for(const x of [-1,1])s.box(x,1.08,-.06,.06,.6,.5,steel);s.sheet(0,.97,.22,1.5,.4,white,0,(u,v)=>.012*Math.sin(u*12)-Math.max(0,v-.1)*1.1);s.box(.7,.7,.34,.26,.18,.012,dark);for(let i=0;i<3;i++)s.cylinder(.62+i*.08,.7,.35,.022,.022,.02,[red,leaf,mustard][i]);};
export const ticketBooth=(s,w=2.2)=>{s.box(0,.5,0,w,1,.6,enamel);s.box(0,1.03,.03,w+.1,.06,.74,oak);for(const x of [-w/2+.03,-w/6,w/6,w/2-.03])s.box(x,1.72,.2,.05,1.32,.05,walnut);s.box(0,2.4,.2,w+.06,.14,.12,walnut);s.box(0,1.12,.2,w,.1,.03,walnut);s.box(0,.52,.306,w-.2,.72,.012,0x5f7a73);s.box(-w*.33,1.1,.32,.28,.02,.16,brass);s.box(w*.3,1.1,-.05,.36,.1,.26,iron);s.box(w*.3,1.22,-.12,.3,.16,.04,dark);};
export const luggage=s=>{s.rounded(-.24,.24,0,.52,.42,.24,.03,0x6a4a30);s.box(-.24,.47,0,.18,.03,.03,iron);for(const x of [-.4,-.08])s.box(x,.25,.124,.03,.42,.008,brass);s.rounded(.27,.18,.06,.42,.3,.26,.05,navy);s.box(.27,.36,.06,.2,.05,.02,iron);s.cylinder(.02,.4,-.16,.012,.012,.8,iron);s.cylinder(.02,.52,-.16,.045,.02,.42,wine);};

// ---- laboratory ----------------------------------------------------------------------------------
export const labBench=(s,w=3.2)=>{s.box(0,.42,0,w,.82,1.2,0x59706a);s.box(0,.875,0,w+.08,.06,1.32,0x1f2725);for(const side of [-1,1])for(let i=0;i<4;i++){s.box(-w/2+(i+.5)*w/4,.44,side*.605,w/4-.05,.7,.012,0x6e8a82);s.box(-w/2+(i+.5)*w/4,.66,side*.618,.16,.018,.02,chrome);}
  for(const x of [-w/2+.2,0,w/2-.2])s.box(x,1.2,0,.035,.6,.035,chrome);for(const y of [1.2,1.48])s.box(0,y,0,w-.3,.022,.3,bone);for(let i=0;i<15;i++){const x=-w/2+.32+i*(w-.64)/14,h=.09+.11*rnd(i);s.cylinder(x,1.21+h/2,(i%2-.5)*.13,.035,.04,h,[0x5b3a22,white,0x3f5c56,glass][i%4]);if(i%2)s.cylinder(x,1.49+.08,(i%3-1)*.07,.045,.05,.16,[glass,0x5b3a22,cream][i%3]);}
  for(const [x,z] of [[-w/2+.55,.36],[w/2-.6,-.36]]){const f=z>0?1:-1;s.box(x,.92,z,.2,.03,.26,iron);s.box(x,1.08,z-.09*f,.05,.32,.05,bone);s.box(x,1.02,z+.01*f,.17,.02,.16,iron);s.cylinder(x,1.13,z+.02*f,.022,.016,.12,chrome);s.box(x,1.26,z-.01*f,.07,.12,.1,bone);s.cylinder(x,1.36,z+.06*f,.02,.024,.12,iron);}
  s.box(.3,.96,.4,.34,.1,.16,bone);for(let i=0;i<8;i++)s.cylinder(.16+i*.04,1.0,.4,.012,.012,.12,i%3?red:glass);s.box(-.5,.93,-.38,.4,.05,.3,white);s.rounded(-.35,1.0,.38,.34,.2,.32,.05,0xa9b0a4);s.cylinder(-.35,1.1,.38,.13,.13,.01,iron);};
export const fumeHood=s=>{s.box(0,.42,0,1.5,.84,.72,enamel);s.box(0,.87,0,1.54,.06,.78,0x1f2725);for(const x of [-.74,.74])s.box(x,1.55,0,.06,1.3,.74,bone);s.box(0,1.55,-.34,1.46,1.3,.03,0x8d998e);s.box(0,2.18,0,1.54,.14,.76,bone);s.box(0,1.98,.35,1.42,.3,.02,glass);s.box(0,1.82,.36,1.42,.03,.035,chrome);s.cylinder(0,2.62,-.05,.14,.14,.8,steel);s.cylinder(-.36,1.0,-.05,.1,.13,.2,glass);s.cylinder(-.36,1.15,-.05,.03,.05,.12,glass);s.box(.3,1.0,-.05,.3,.2,.24,steel);for(let i=0;i<4;i++)s.cylinder(.2+i*.07,1.14,.0,.014,.014,.12,[red,glass,mustard,glass][i]);};
export const sampleFridge=s=>{s.box(0,1,-.3,.96,2,.03,bone);for(const x of [-.47,.47])s.box(x,1,0,.05,2,.62,bone);s.box(0,.12,0,.96,.24,.62,enamel);s.box(0,1.95,0,.96,.14,.62,bone);for(let j=0;j<5;j++){s.box(0,.32+j*.32,0,.9,.014,.5,chrome);for(let i=0;i<9;i++){if(rnd(i+j*8)<.2)continue;s.cylinder(-.37+i*.092,.33+j*.32+.07,.08,.016,.016,.13,i%4===1?mustard:red);s.cylinder(-.37+i*.092,.33+j*.32+.142,.08,.018,.018,.022,[wine,blue,leaf][(i+j)%3]);}s.box(0,.35+j*.32,.15,.84,.05,.006,j===2?cream:pale);}s.box(0,1.05,.31,.03,1.6,.02,chrome);s.box(-.41,1.1,.33,.025,.4,.03,chrome);};

// ---- service floors ---------------------------------------------------------------------------------
export const drawerWall=(s,cols=4,rows=2)=>{const w=cols*.86,h=rows*.82+.3;s.box(0,h/2,-.05,w+.14,h,.5,0x6a7671);s.box(0,.08,.21,w+.14,.16,.03,iron);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=-w/2+.43+i*.86,y=.58+j*.82;s.rounded(x,y,.22,.8,.74,.05,.02,chrome);s.box(x,y,.248,.7,.64,.008,steel);s.box(x+.28,y,.275,.05,.2,.05,iron);s.box(x+.28,y+.05,.3,.06,.05,.02,chrome);s.box(x-.08,y+.2,.256,.26,.12,.008,brass);s.box(x-.08,y+.2,.262,.22,.085,.004,j===rows-1&&i===cols-1?steel:0x8f8a72);}s.box(0,h+.03,-.05,w+.18,.06,.54,iron);};
export const shroudGurney=s=>{for(const x of [-.8,.8])for(const z of [-.28,.28])castor(s,x,z);legs(s,1.7,.62,.7,.035,chrome);s.box(0,.28,0,1.6,.03,.56,steel);s.box(0,.72,0,2,.05,.7,chrome);s.rounded(0,.77,0,1.92,.06,.64,.02,0x39423f);s.oval(-.72,.92,0,.15,.13,.12,white);s.oval(-.3,.9,0,.42,.13,.25,white);s.oval(.3,.87,0,.5,.1,.2,white);s.oval(.82,.9,0,.08,.14,.17,white);s.sheet(0,.83,0,2.02,.74,white,0,(u,v)=>.012*Math.sin(u*15)+Math.max(0,.11-Math.abs(v)*.5));for(const z of [-.36,.36])s.box(0,.7,z,1.96,.24,.012,white);};
export const ambulance=s=>{
  s.rounded(0,1.25,-.55,1.9,1.75,3.3,.09,white);s.rounded(0,.95,1.55,1.86,1.05,1.3,.12,white);s.box(0,.5,.1,1.78,.22,4.5,iron);s.box(0,1.62,1.13,1.62,.62,.04,0x15211f,0);s.box(0,1.47,2.0,1.6,.04,.4,bone);
  for(const x of [-.95,.95]){s.box(x,1.02,-.5,.012,.2,3.2,red);s.box(x,1.66,.62,.012,.48,.6,0x15211f);s.box(x,1.7,-1.2,.012,.36,.9,0x2b3f3e);s.box(x*1.06,1.45,1.1,.1,.2,.05,iron);s.box(x,1.32,-.2,.03,.03,.16,chrome);}
  for(const x of [-.86,.86])for(const z of [1.5,-1.35]){s.cylinder(x,.38,z,.37,.37,.22,rubber,0,Math.PI/2);s.cylinder(x+Math.sign(x)*.06,.38,z,.2,.2,.12,chrome,0,Math.PI/2);s.cylinder(x+Math.sign(x)*.1,.38,z,.07,.07,.08,iron,0,Math.PI/2);}
  s.box(0,.62,2.22,1.7,.16,.08,chrome);s.box(0,.92,2.2,.9,.2,.02,iron);for(const x of [-.68,.68]){s.box(x,.95,2.21,.26,.2,.03,0xe9e2bd);s.box(x,.76,2.21,.2,.08,.03,0xb4662f);}
  s.rounded(0,2.2,.55,1.1,.17,.24,.06,0x9c2b22);s.box(0,2.13,.55,1.2,.04,.3,chrome);s.box(0,1.25,-2.21,1.7,1.5,.02,bone);s.box(0,1.25,-2.225,.02,1.46,.01,iron);for(const x of [-.42,.42])s.box(x,1.62,-2.226,.56,.44,.01,0x15211f);for(const x of [-.07,.07])s.box(x,1.18,-2.24,.03,.24,.03,chrome);for(const x of [-.86,.86])s.box(x,1.9,-2.22,.12,.18,.02,red);
  s.box(.956,1.62,-2.0,.004,.42,.13,red);s.box(-.956,1.62,-2.0,.004,.42,.13,red);
};
export const toolBench=s=>{s.box(0,.86,0,2.2,.08,.7,oak);legs(s,2.1,.6,.82,.09,walnut);s.box(0,.25,0,2,.04,.6,walnut);s.box(-.75,.99,.12,.16,.18,.3,blue);s.box(-.75,1.05,.3,.2,.12,.06,steel);s.box(.1,.93,0,.5,.06,.22,red);s.box(.1,1.0,0,.46,.08,.18,wine);for(let i=0;i<4;i++)s.box(.5+i*.11,.915,.05,.035,.02,.3,chrome,0,.2*i-.3);s.cylinder(-.3,.98,-.15,.07,.07,.16,mustard);s.box(-.4,.42,0,.7,.3,.42,0x9b7f52);s.cylinder(.5,.4,0,.17,.17,.26,rubber);
  s.box(0,1.62,-.33,2.1,.95,.03,0x6f5a3d);for(let i=0;i<9;i++){const x=-.9+i*.225,h=.26+.2*rnd(i);s.box(x,1.9-h/2,-.3,.03,h,.02,chrome);s.box(x,1.92,-.3,.1,.07,.025,i%3?steel:red);}};
export const tyres=s=>{for(let k=0;k<3;k++){const c=k%2?0x232826:rubber,o=.02*k;s.ring(o,.12+k*.21,0,.25,.1,c,Math.PI/2);s.cylinder(o,.12+k*.21,0,.17,.17,.1,k===2?steel:iron);}};
export const shutter=(s,w=3.2)=>{for(let i=0;i<13;i++)s.box(0,.12+i*.2,(i%2)*.012,w,.19,.04,i%2?0x5d6a66:0x6a7873);for(const x of [-w/2-.07,w/2+.07])s.box(x,1.36,.03,.14,2.72,.14,iron);s.box(0,2.82,.06,w+.32,.36,.34,iron);s.box(0,.05,.05,w,.1,.08,mustard);for(let i=0;i<8;i++)s.box(-w/2+.2+i*w/8,.05,.092,.16,.1,.004,iron,.5);};
export const boiler=s=>{
  const L=2.7,T=Math.PI/2;s.cylinder(0,1.12,0,.74,.74,L,0x4b524d,T);s.cylinder(0,1.12,0,.78,.78,.3,0x5e4033,T);
  for(const z of [-L/2,L/2])s.cylinder(0,1.12,z,.79,.79,.08,0x3b413d,T);for(const z of [-.95,.95])s.ring(0,1.12,z,.75,.024,rust);
  for(const z of [-L/2,L/2])for(let i=0;i<14;i++)s.box(Math.sin(i*.449)*.72,1.12+Math.cos(i*.449)*.72,z+Math.sign(z)*.05,.045,.045,.03,rust,-i*.449);
  for(const z of [-.95,.95])for(const x of [-.5,.5])s.box(x,.27,z,.2,.54,.24,0x6a5a4c);
  s.rounded(0,.8,L/2+.07,.54,.46,.06,.02,iron);s.box(0,.8,L/2+.105,.42,.34,.02,0x1b1512);for(let i=0;i<4;i++)s.box(0,.7+i*.065,L/2+.118,.3,.018,.006,0x5e2a16);s.box(.2,.8,L/2+.13,.04,.16,.04,brass);s.box(-.28,.8,L/2+.1,.04,.4,.05,steel);
  for(const [x,y,r] of [[0,1.5,.17],[.42,1.18,.09]]){s.cylinder(x,y,L/2+.07,r,r,.05,brass,T);s.cylinder(x,y,L/2+.1,r*.86,r*.86,.01,cream,T);for(let i=0;i<7;i++){const a=-1.9+i*.63;s.box(x+Math.sin(a)*r*.66,y+Math.cos(a)*r*.66,L/2+.107,.008,r*.18,.004,iron,-a);}s.box(x+r*.2,y+r*.2,L/2+.109,.012,r*.8,.006,red,-.75);}
  s.box(-.42,1.2,L/2+.05,.2,.12,.02,brass);s.cylinder(0,2.42,-.8,.19,.19,1.2,0x3b413d);s.ring(0,2.3,-.8,.2,.02,rust,T);s.cylinder(0,2.0,.5,.07,.07,.5,brass);s.ring(0,2.27,.5,.14,.016,red,T);s.box(0,2.27,.5,.26,.014,.02,red);
};
export const pipeRun=(s,w=6)=>{const T=Math.PI/2;for(const [y,z,r,c] of [[2.72,0,.09,0x6f7a74],[2.5,.02,.06,rust],[2.33,-.02,.045,brass]]){s.cylinder(0,y,z,r,r,w,c,0,T);for(let i=0;i<=w/1.5;i++)s.cylinder(-w/2+Math.max(.04,Math.min(w-.04,i*1.5)),y,z,r*1.35,r*1.35,.06,iron,0,T);}for(let i=0;i<w/2;i++)s.box(-w/2+.3+i*2,2.85,0,.03,.6,.03,iron);s.ring(w*.2,2.5,.15,.11,.014,red);s.cylinder(w*.2,2.5,.1,.018,.018,.12,brass,T);s.box(w*.2,2.5,.15,.2,.012,.012,red);s.ring(-w*.28,2.33,.1,.08,.012,0x2e6c87);};
export const waterTank=s=>{for(const x of [-.75,.75])for(const z of [-.75,.75])s.box(x,.2,z,.2,.4,.2,0x7d8078);s.box(0,.42,0,1.9,.08,1.9,iron);s.cylinder(0,1.55,0,.98,.98,2.15,0x5d7477);for(const y of [.62,1.15,1.7,2.2,2.6])s.cylinder(0,y,0,1.0,1.0,.05,0x47595b);s.cylinder(0,2.68,0,.7,.98,.14,0x5d7477);for(const x of [-.2,.2])s.box(x,1.5,1.05,.03,2.3,.03,steel);for(let i=0;i<9;i++)s.box(0,.5+i*.25,1.05,.4,.022,.022,steel);s.box(.62,1.6,.8,.05,1.7,.05,bone);s.box(.62,1.35,.83,.03,1.1,.02,0x2e6c87);for(let i=0;i<9;i++)s.box(.67,.9+i*.17,.82,.05,.01,.02,iron);s.box(-.5,.28,1.0,.13,.13,.5,rust);s.ring(-.5,.5,1.12,.11,.014,red,Math.PI/2);s.box(-.5,.4,1.12,.03,.2,.03,brass);};
export const pump=s=>{const T=Math.PI/2;s.box(0,.06,0,1.3,.12,.56,0x7d8078);s.cylinder(-.22,.42,0,.21,.21,.62,0x2f5561,0,T);for(let i=0;i<7;i++)s.cylinder(-.46+i*.08,.42,0,.235,.235,.018,0x264650,0,T);s.cylinder(-.56,.42,0,.17,.2,.06,iron,0,-T);s.cylinder(.2,.42,0,.035,.035,.24,chrome,0,T);s.cylinder(.44,.42,0,.25,.25,.18,wine,0,T);s.cylinder(.44,.42,0,.13,.13,.26,rust,0,T);s.cylinder(.44,.85,0,.07,.07,.5,rust);s.cylinder(.44,1.1,0,.11,.11,.03,iron);s.cylinder(.66,.42,0,.075,.075,.24,rust,0,T);s.box(-.22,.66,0,.24,.1,.2,iron);for(const x of [-.42,-.04,.44])s.box(x,.17,0,.1,.12,.36,iron);};
export const cabinetPanel=(s,w=1.2)=>{s.box(0,1.05,0,w,2.1,.42,0x7c857d);s.box(0,1.05,.215,w-.1,1.96,.012,0x8d968d);s.box(0,1.05,.222,.012,1.96,.004,iron);for(let i=0;i<6;i++){s.cylinder(-w/2+.2+(i%3)*.16,1.72-Math.floor(i/3)*.18,.226,.032,.032,.02,[red,leaf,mustard][i%3]);}for(let i=0;i<3;i++){s.box(w/2-.42+i*.15,1.62,.228,.11,.14,.012,dark);s.box(w/2-.42+i*.15,1.66,.236,.07,.035,.004,cream);}s.box(.08,1.05,.24,.03,.2,.03,chrome);s.box(-w/4,1.2,.224,.26,.18,.004,mustard);s.box(0,.04,.01,w+.04,.08,.46,iron);};
export const dayTable=s=>{s.cylinder(0,.72,0,.5,.5,.04,lip);s.cylinder(0,.36,0,.05,.05,.7,walnut);for(let i=0;i<4;i++){const a=i*1.571+.4;s.box(Math.sin(a)*.18,.04,Math.cos(a)*.18,.05,.05,.38,walnut,0,a);}
  s.box(.05,.75,0,.4,.018,.4,walnut,0,.15);for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)s.box(.05+(i-3.5)*.045,.761,(j-3.5)*.045,.044,.003,.044,cream);for(let i=0;i<11;i++)s.cylinder(.05+(Math.floor(rnd(i)*8)-3.5)*.045,.785,(Math.floor(rnd(i*5)*8)-3.5)*.045,.012,.016,.045,i%2?wine:bone);s.cylinder(-.33,.78,.16,.036,.03,.075,white);s.cylinder(-.33,.814,.16,.03,.03,.004,0x4a2f18);};
export const armchair=(s,tone=0x6d7a5c)=>{for(const x of [-.32,.32])for(const z of [-.28,.28])s.box(x,.12,z,.05,.24,.05,walnut);s.rounded(0,.36,.03,.68,.22,.62,.06,tone);s.rounded(0,.72,-.27,.68,.62,.16,.06,tone,-.12);for(const x of [-.36,.36]){s.rounded(x,.5,.02,.13,.3,.62,.05,tone);s.rounded(x,.67,.04,.15,.05,.56,.02,oak);}s.rounded(0,.5,.05,.5,.09,.5,.04,0x8a9274);};
export const television=s=>{s.box(0,.3,0,1,.6,.44,walnut);for(const x of [-.25,.25])s.box(x,.3,.225,.46,.5,.012,oak);s.rounded(0,.88,0,.72,.54,.46,.05,0x4b3a2c);s.rounded(-.07,.9,.225,.5,.4,.03,.02,0x16201e);s.box(.26,.98,.236,.05,.05,.02,brass);s.box(.26,.88,.236,.05,.05,.02,brass);for(let i=0;i<5;i++)s.box(.26,.76+i*.018,.236,.1,.006,.006,dark);for(const x of [-1,1])s.box(x*.12,1.32,0,.008,.4,.008,chrome,-x*.5);};
export const gownRack=s=>{s.box(0,1.75,0,1.5,.06,.05,oak);for(let i=0;i<4;i++){const x=-.54+i*.36,c=i%2?0x8fb0a4:0xa7c0b0;s.box(x,1.7,.06,.02,.05,.1,brass);s.cloth([[x-.14,1.68],[x+.14,1.68],[x+.19,.86],[x,.8],[x-.19,.88]],.05,c);s.box(x,1.3,.075,.26,.02,.006,white);}s.box(0,.32,.04,1.4,.04,.3,steel);for(let i=0;i<5;i++)s.rounded(-.54+i*.27,.38,.06,.1,.08,.26,.03,i%2?blue:0x8a9d94);};
export const telescope=s=>{s.cylinder(0,.06,0,.2,.24,.12,iron);s.cylinder(0,.62,0,.05,.07,1.1,0x4d6878);s.box(0,1.2,0,.12,.1,.16,iron);s.rounded(0,1.3,.08,.17,.17,.62,.04,0x4d6878);s.box(0,1.3,.42,.21,.21,.08,brass);s.box(0,1.3,-.27,.1,.1,.12,brass);s.box(0,1.02,.09,.12,.16,.06,chrome);s.box(0,1.05,.125,.05,.008,.01,dark);};
export const planterBox=(s,w=1.8)=>{s.box(0,.24,0,w,.48,.42,0x5f7a73);s.box(0,.49,0,w+.05,.04,.47,brass);s.box(0,.47,0,w-.06,.04,.36,0x2c211a);for(let i=0;i<w*16;i++){const x=-w/2+.1+rnd(i)*(w-.2),a=i*2.4,h=.18+.42*rnd(i*3);s.box(x+Math.sin(a)*.05,.5+h/2,(rnd(i*7)-.5)*.26,.05,h,.012,i%3?leaf:0x3c5f45,(rnd(i*2)-.5)*.7,a);if(i%5===0)s.oval(x,.5+h,(rnd(i*7)-.5)*.26,.035,.03,.035,[0xc9a24a,0xb4553f,cream][i%3]);}};
export const ironBed=s=>{for(const x of [-1,1]){for(const z of [-.42,.42])s.cylinder(x,.5,z,.022,.022,1.0,0x9aa39b);s.box(x,.98,0,.04,.04,.88,0x9aa39b);for(let i=0;i<6;i++)s.box(x,.72,-.3+i*.12,.014,.5,.014,0x9aa39b);}for(const z of [-.42,.42])s.box(0,.42,z,2,.05,.04,0x9aa39b);s.rounded(0,.53,0,1.92,.15,.84,.04,0xb7b19a);s.rounded(-.72,.65,0,.38,.11,.58,.04,0xc6c0a8);for(const x of [-.25,.5]){s.box(x,.612,0,.08,.012,.88,0x4a3a2c);s.box(x,.625,.12,.1,.03,.07,brass);}s.box(1.03,.62,0,.02,.2,.3,cream);};

export const words=(w,h,paint,ground='#e4dcc3')=>printed(w,h,c=>{c.fillStyle=ground;c.fillRect(0,0,w,h);paint(c);});
export {printed};
