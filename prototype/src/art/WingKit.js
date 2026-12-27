// WingKit.js - furniture for the added rooms. Every piece is one merged mesh
// with painted vertices: origin on the floor, front towards +Z, metres.
import {printed} from './LiftLanding.js';
import {potted,trough} from './Greenery.js';
import {books,carton,clipboard,coatHung,easyChair,linens,mug,papers,seating,wheelchair} from './FinishPieces.js';

export const C={enamel:0x566a64,pale:0x8c9c94,cream:0xc4bda6,bone:0xbfbaa6,oak:0x76543b,walnut:0x4a3528,lip:0x8a6d4b,brass:0x9c8450,
  steel:0x98a19b,chrome:0xa9b1ab,iron:0x2b3230,dark:0x1b201e,red:0x7d3b31,wine:0x693a33,blue:0x495f6b,navy:0x2d3b45,linen:0xb0b3a4,
  mustard:0x8f7a45,rubber:0x191d1b,glass:0x7b978f,white:0xd2d1c5,leaf:0x48683f,ember:0x9c5a30,rust:0x74452f};
const {enamel,pale,cream,bone,oak,walnut,lip,brass,steel,chrome,iron,dark,red,wine,blue,navy,linen,mustard,rubber,glass,white,leaf,rust}=C;
const rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
// A rod between two points in the X-Y or Z-Y plane, drawn as a thin box.
const legs=(s,w,d,h,t,c,cx=0,cz=0)=>{for(const x of [-1,1])for(const z of [-1,1])s.box(cx+x*(w/2-t/2),h/2,cz+z*(d/2-t/2),t,h,t,c);};
const castor=(s,x,z)=>{s.cylinder(x,.05,z,.05,.05,.034,rubber,0,Math.PI/2);s.box(x,.1,z,.03,.05,.03,steel);};
// ---- seats, tables, common pieces ------------------------------------------------
const SHELL=[[.215,.440],[.222,.456],[.19,.470],[.0,.458],[-.17,.462],[-.196,.452],[-.18,.442],[.0,.440]];
export const chair=(s,seat=enamel)=>{
  s.of('metal');
  for(const e of [-1,1]){
    const x=e*.185;
    s.tube([[x+e*.02,.0,.21],[x,.43,.17],[x,.437,.05],[x,.437,-.15]],.0115,iron,9,.25);
    s.tube([[x+e*.02,.0,-.25],[x,.40,-.19],[x,.62,-.20],[x,.86,-.255]],.0115,iron,9,.4);
    s.tube([[x+e*.01,.14,.20],[x+e*.012,.14,-.225]],.008,iron,1);
    for(const z of [.21,-.25])s.cylinder(x+e*.02,.012,z,.016,.017,.024,rubber);
  }
  s.tube([[-.18,.20,-.215],[.18,.20,-.215]],.008,iron,1);
  s.of('paint');s.shell(0,0,0,SHELL,.41,seat);
  s.shell(0,0,0,[[-.212,.64],[-.222,.74],[-.246,.845],[-.258,.845],[-.236,.735],[-.226,.64]],.40,seat);
  s.of('metal');for(const x of [-.13,.13])for(const y of [.68,.80])s.oval(x,y,-.214-(y-.64)*.13,.009,.009,.005,steel);s.of();
};
export const seatRow=(s,n=4,seat=enamel)=>seating(s,n,seat);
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
  papers(s,-.42,0,.05,.12);clipboard(s,-.12,0,.12,-.16);
  s.of('plain');s.box(.12,.004,.10,.34,.006,.26,0x2f4238);s.box(.10,.011,.11,.20,.008,.25,white,0,.08);s.of('paint');s.box(.16,.019,.13,.12,.007,.007,navy,0,.5);
  mug(s,.46,0,-.12,wine);s.of('paint');s.cylinder(-.14,.045,-.22,.034,.031,.09,iron);for(let i=0;i<4;i++)s.box(-.15+i*.009,.11,-.22+.006*i,.0065,.13,.0065,[navy,red,iron,mustard][i],i*.09-.1);s.of();
};
export const lampDesk=s=>{s.of('metal');s.lathe(0,0,0,[[.095,0],[.095,.010],[.045,.024],[.014,.04]],brass,undefined,18);s.tube([[0,.03,0],[0,.24,0],[0,.33,.01],[0,.36,.04]],.0085,brass,8);s.of('paint');s.lathe(0,.285,.05,[[.125,0],[.118,.025],[.075,.075],[.028,.092],[.022,.105]],0x31564a,undefined,20);s.of('lamp');s.cylinder(0,.290,.05,.10,.10,.004,0xffe2a4);s.of('rubber');s.tube([[0,.012,-.09],[.03,.006,-.16],[.12,.005,-.22]],.004,rubber,4);s.of();};
export const bookcase=(s,w=2.2,double=true,seed=1)=>{
  const d=double?.56:.32;
  for(const x of [-w/2,w/2])s.box(x,1.02,0,.045,2.04,d,walnut);
  s.box(0,2.03,0,w+.06,.05,d+.04,oak);s.box(0,.06,0,w,.12,d-.03,walnut);if(double)s.box(0,1.04,0,w-.04,1.9,.02,walnut);else s.box(0,1.04,-d/2+.012,w-.04,1.9,.02,walnut);
  s.box(0,1.04,0,.03,1.9,d-.02,walnut);
  for(let j=0;j<5;j++){
    const y=.13+j*.375;s.box(0,y+.009,0,w-.05,.024,d-.01,oak);
    for(const side of double?[-1,1]:[1])for(const half of [-1,1]){
      const full=.62+.36*rnd(seed+j*3+side+half);
      books(s,half*w/4-(1-full)*w/4*half,y+.022,double?side*.145:.02,(w/2-.08)*full,.3,seed*13+j*5+side*2+half+4,.2,side);
    }
  }
  for(const x of [-w/2-.026,w/2+.026]){s.box(x,1.5,0,.008,.13,.22,brass);s.box(x*1.004,1.5,0,.008,.1,.19,cream);}
};
/** A tall plant for a corner: which one, and how far its leaves may reach. */
export const plantTall=(kind='money',seed=1)=>s=>potted(s,kind,seed,1,[.42,.55,.45,.45]);
export const coatStand=s=>{
  s.of('wood');s.cylinder(0,.92,0,.019,.027,1.72,walnut);s.oval(0,1.80,0,.03,.036,.03,walnut);
  for(let i=0;i<4;i++){const a=i*1.571+.4,x=Math.sin(a),z=Math.cos(a);s.of('wood');s.tube([[x*.02,.24,z*.02],[x*.13,.17,z*.13],[x*.25,.02,z*.25]],.017,walnut,6);s.of('metal');s.tube([[x*.02,1.66,z*.02],[x*.10,1.63,z*.10],[x*.135,1.70,z*.135]],.007,brass,5);}
  coatHung(s,.03,1.58,.11,white,.1,.88);s.of();
};
export const binSmall=s=>{s.cylinder(0,.16,0,.14,.11,.32,iron);s.cylinder(0,.315,0,.146,.146,.014,steel);for(let i=0;i<4;i++)s.box(rnd(i)*.12-.06,.31,rnd(i+4)*.12-.06,.09,.03,.08,i%2?cream:white,rnd(i)*2);};
export const crateStack=s=>{carton(s,0,0,0,.62,.4,.46,1);carton(s,-.04,.402,.01,.54,.32,.42,2,-.09);carton(s,.05,.724,-.02,.36,.16,.3,3,.2);};

// ---- radiology ----------------------------------------------------------------------
export const xrayTable=s=>{
  s.box(0,.3,0,.62,.6,.5,enamel);s.box(0,.08,0,1.2,.16,.62,iron);s.box(0,.62,0,2.05,.05,.7,steel);
  s.rounded(0,.69,0,2.16,.085,.76,.03,0x39423f);s.rounded(0,.738,0,1.98,.02,.62,.008,0x59625c);
  for(const z of [-.37,.37])s.box(0,.66,z,2.1,.035,.02,chrome);
  s.rounded(-.8,.79,0,.4,.09,.42,.04,linen);s.box(.2,.753,0,1.3,.008,.6,white,0,.03);s.box(.72,.62,.37,.24,.14,.05,iron);for(let i=0;i<4;i++)s.box(.65+i*.05,.63,.4,.03,.03,.012,[red,mustard,leaf,cream][i]);
};
export const xrayTube=s=>{ // ceiling-high column with an arm over the table, reaching +Z
  const q=Math.PI/2;
  s.of('metal');s.rounded(0,.035,0,.5,.07,.5,.018,iron);for(const x of [-.19,.19])for(const z of [-.19,.19])s.cylinder(x,.078,z,.018,.018,.02,steel,0,0,6);
  s.box(0,1.6,0,.15,3.1,.15,0x9aa29b);for(const e of [-1,1])s.box(e*.062,1.6,.079,.016,3.0,.012,chrome);for(let i=0;i<24;i++)s.box(0,.34+i*.115,.0755,i%4?.022:.045,.005,.002,iron);
  s.of('paint');s.rounded(0,1.95,.0,.27,.40,.27,.03,0x8c9c94);s.of('metal');s.box(0,1.98,.48,.10,.10,.85,0x9aa29b);s.box(0,1.98,.48,.112,.022,.86,chrome);s.of('rubber');s.cylinder(.16,1.90,.03,.05,.05,.03,rubber,0,q);s.tube([[.17,1.94,.03],[.20,1.98,.03]],.007,steel,1);
  // tube housing across the arm, with its end caps, the collimator box and the lit cross
  s.of('paint');s.cylinder(0,1.93,1.02,.112,.112,.40,bone,0,q,24);for(const e of [-1,1]){s.cylinder(e*.215,1.93,1.02,.120,.120,.035,0x7d8883,0,q,24);s.cylinder(e*.25,1.93,1.02,.075,.100,.05,0x4b5350,0,q,20);}
  s.rounded(0,1.755,1.02,.22,.17,.22,.02,0x4b5350);s.of('lamp');s.box(0,1.667,1.02,.13,.004,.13,0xe3d7a2);s.of('rubber');for(const e of [-1,1])s.cylinder(e*.122,1.75,1.06,.020,.020,.025,rubber,0,q);s.of('plain');s.box(0,1.77,1.1315,.14,.05,.002,cream);
  s.of('metal');s.tube([[-.13,1.80,1.12],[-.15,1.80,1.22],[-.12,1.80,1.27],[.12,1.80,1.27],[.15,1.80,1.22],[.13,1.80,1.12]],.011,chrome,14,.3);s.of('rubber');s.cylinder(0,1.80,1.27,.016,.016,.16,rubber,0,q);
  for(const e of [-1,1])s.tube([[e*.25,1.95,1.0],[e*.29,2.10,.85],[e*.14,2.42,.45],[e*.05,2.55,.12],[e*.05,3.05,.09]],.020,0x232828,18);s.of();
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
export const curtain=(s,w=2,rail=2.4,tone=pale)=>{
  s.of('metal');s.box(0,2.24,0,rail,.028,.028,chrome);for(const x of [-rail/2+.03,rail/2-.03])s.box(x,2.72,0,.018,.95,.018,chrome);
  const n=Math.round(w*7),mid=-rail/2+.04+w/2;
  for(let i=0;i<n;i++)s.ring(-rail/2+.04+(i+.5)*w/n,2.215,0,.017,.0028,chrome,0,Math.PI/2);
  s.of();s.drape(mid,2.19,0,w,.31,w*5.2,.052,tone);
};
export const cabinetGlass=(s,seed=1)=>{
  s.of('paint');s.box(0,.45,0,1.1,.78,.42,enamel);s.box(0,.03,0,1.04,.06,.38,iron);for(const x of [-.27,.27]){s.rounded(x,.45,.216,.515,.70,.018,.006,0x5f7a73);s.of('metal');s.tube([[x*.16,.50,.225],[x*.16,.505,.25],[x*.16,.605,.25],[x*.16,.61,.225]],.006,chrome,6,.2);for(const y of [.2,.7])s.cylinder(x*1.98,y,.224,.009,.009,.05,steel);s.of('paint');}
  s.of('metal');s.rounded(0,.86,0,1.16,.035,.47,.010,steel);s.of('paint');s.box(0,1.42,-.165,1.1,1.08,.012,bone);for(const x of [-.54,.54])s.box(x,1.42,0,.024,1.08,.34,bone);s.rounded(0,1.97,0,1.14,.035,.38,.010,bone);
  for(let j=0;j<3;j++){
    const y=.888+j*.345;if(j){s.of('metal');s.box(0,y-.007,0,1.06,.010,.30,steel);}
    let x=-.48,i=0;
    while(x<.46){
      const q=rnd(seed+i*3+j*11),run=Math.floor(rnd(seed*2+Math.floor(i/3)+j*5)*4);if(q<.12){x+=.09;i++;continue;}
      if(run===0){ // brown stoppered bottles
        s.of('rubber');s.lathe(x+.035,y,.03,[[.030,0],[.032,.008],[.032,.095],[.012,.125],[.012,.145]],[0x47301e,0x2f4636][i%2],undefined,9);s.of('plain');s.cylinder(x+.035,y+.055,.03,.0326,.0326,.045,cream,0,0,9);s.cylinder(x+.035,y+.150,.03,.015,.015,.018,rubber,0,0,7);x+=.078;}
      else if(run===1){ // cartons of ampoules, stacked
        const w=.10+.04*q;s.of('plain');for(let k=0;k<2+(i%2);k++){s.box(x+w/2,y+.022+k*.045,.02,w,.043,.13,[0xb2ae9b,0x7f8d80,0x6f7f86][(i+k)%3]);s.box(x+w/2,y+.022+k*.045,.0857,w*.7,.024,.001,cream);s.box(x+w/2,y+.027+k*.045,.0865,w*.5,.004,.0006,[red,0x495f6b,iron][(i+k)%3]);}x+=w+.012;}
      else if(run===2){ // enamel jar with a lid
        s.of('paint');s.cylinder(x+.045,y+.05,.02,.044,.040,.10,white,0,0,14);s.cylinder(x+.045,y+.106,.02,.047,.047,.012,white,0,0,14);s.oval(x+.045,y+.118,.02,.009,.009,.009,iron);s.of('plain');s.ring(x+.045,y+.101,.02,.045,.0022,navy,Math.PI/2);x+=.105;}
      else{ // rolled bandage
        s.of('cloth');for(let k=0;k<3;k++)s.cylinder(x+.035,y+.028+(k===2?.048:0),.035-(k===1?.06:k===2?.03:0),.027,.027,.062,linen,0,Math.PI/2,10);x+=.082;}
      i++;
    }
  }
  s.of('metal');for(const x of [-.525,-.012,.012,.525])s.box(x,1.42,.168,.018,1.06,.016,chrome);for(const y of [.895,1.94])s.box(0,y,.168,1.06,.018,.016,chrome);s.cylinder(.035,1.40,.182,.008,.008,.02,brass,Math.PI/2);s.of();
};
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
export const mannequinCoat=s=>{
  s.of('wood');s.cylinder(0,.03,0,.24,.27,.05,walnut);s.of('metal');s.cylinder(0,.45,0,.018,.018,.85,brass);
  s.of('cloth');s.lathe(0,0,0,[[.10,.86],[.155,.98],[.15,1.12],[.185,1.32],[.17,1.45],[.07,1.53],[.055,1.60],[.05,1.62]],cream,undefined,16);
  s.of('wood');s.cylinder(0,1.635,0,.05,.054,.03,walnut);s.of();coatHung(s,0,1.52,.0,white,0,.88);
  s.of('metal');s.box(.12,1.33,.112,.10,.03,.006,chrome);s.of();
};
export const foldSeats=(s,n=5)=>{for(let i=0;i<=n;i++)s.box(-n*.27+i*.54,.36,0,.045,.72,.42,walnut);for(let i=0;i<n;i++){const x=-n*.27+.27+i*.54,open=rnd(i*3+n)>.75;s.rounded(x,.74,-.17,.47,.5,.05,.02,wine,-.13);if(open)s.rounded(x,.43,.06,.47,.06,.42,.02,wine);else s.rounded(x,.56,-.04,.47,.42,.07,.02,wine,-.2);s.box(x,.9,-.235,.08,.03,.01,brass);}for(let i=0;i<=n;i++)s.box(-n*.27+i*.54,.73,.02,.06,.03,.38,oak);};

// ---- therapy, kitchen ---------------------------------------------------------------------
export const parallelBars=s=>{s.box(0,.03,0,3,.05,.95,0x3b5a62);s.box(0,.058,0,2.9,.008,.8,0x55777c);for(const x of [-1.3,0,1.3])for(const z of [-.38,.38]){s.cylinder(x,.46,z,.022,.026,.86,chrome);s.box(x,.07,z,.13,.05,.13,iron);}for(const z of [-.38,.38])s.box(0,.91,z,3,.045,.045,oak);for(const x of [-.6,.6])s.box(x,.064,0,.02,.004,.8,cream);};
export const stepTrainer=s=>{for(let i=0;i<3;i++){s.box(-.66+i*.3,.08+i*.08,0,.3,.16+i*.16,.8,oak);s.box(-.66+i*.3,.165+i*.16,0,.29,.012,.78,rubber);}s.box(.42,.24,0,.66,.48,.8,oak);s.box(.42,.486,0,.64,.012,.78,rubber);for(const z of [-.42,.42]){for(const [x,h] of [[-.76,.95],[.1,1.42],[.72,1.42]])s.cylinder(x,h/2,z,.02,.02,h,chrome);s.box(.41,1.42,z,.66,.04,.04,oak);s.box(-.33,1.18,z,1,.04,.04,oak,.5);}};
export const matTable=s=>{s.box(0,.22,0,1.95,.1,1.35,oak);legs(s,1.85,1.25,.2,.09,walnut);s.rounded(0,.33,0,1.9,.13,1.3,.04,0x2f5561);s.box(0,.398,0,.006,.004,1.28,0x24424c);s.rounded(-.68,.45,.2,.42,.13,.6,.05,cream);s.cylinder(.5,.47,-.2,.14,.14,.1,wine);};
export const wallBars=s=>{for(const x of [-.75,0,.75])s.box(x,1.15,0,.045,2.3,.11,walnut);for(let i=0;i<12;i++)s.box(0,.2+i*.18,.05,1.55,.03,.036,lip);s.box(0,2.28,.02,1.6,.05,.14,walnut);};
export const balls=s=>{s.oval(-.36,.33,0,.33,.33,.33,0x9b4a38);s.oval(.27,.26,.08,.26,.26,.26,0x3f6473);s.oval(.02,.18,.36,.18,.18,.18,mustard);};
export const weightRack=s=>{for(const x of [-.5,.5])s.box(x,.5,0,.05,1,.34,iron);for(let j=0;j<3;j++){s.box(0,.22+j*.3,.02,1,.03,.3,steel);for(let i=0;i<5;i++){const x=-.4+i*.2,r=.035+.008*(i%3)+.012*(2-j);for(const z of [-.08,.1])s.cylinder(x,.24+j*.3+r,z,r,r,.045,[iron,wine,blue][j]);s.box(x,.24+j*.3+r,.01,.024,.024,.16,chrome);}}};
export const wheelchairBay=(s,empty=-1,n=4)=>{
  s.of('plain');for(let k=0;k<=n;k++)s.box((k-n/2)*.82,.004,.05,.03,.006,1.1,cream);s.of();
  for(let k=0;k<n;k++)if(k!==empty)wheelchair(s,(k-(n-1)/2)*.82,.56,k%2?navy:0x4b5c60);
};
export const foodCart=(s,shelves=5)=>{
  s.of('metal');for(const x of [-.375,.375]){s.box(x,.87,0,.014,1.42,.58,0x8d9a93);s.tube([[x+Math.sign(x)*.01,1.18,-.18],[x+Math.sign(x)*.055,1.18,-.17],[x+Math.sign(x)*.055,1.18,.17],[x+Math.sign(x)*.01,1.18,.18]],.011,chrome,8,.2);}
  s.box(0,.87,-.285,.75,1.42,.010,0x8d9a93);s.rounded(0,1.59,0,.80,.035,.62,.012,steel);s.box(0,.15,0,.78,.035,.6,steel);for(const e of [-1,1])s.box(e*.385,.17,0,.03,.05,.60,0x33454d);for(const x of [-.36,.36])for(const z of [-.25,.25])castor(s,x,z);
  for(let j=0;j<shelves;j++){
    const y=.28+j*.26;s.of('metal');for(const x of [-.36,.36])s.box(x,y,0,.022,.012,.55,steel);if(j%4===3)continue;
    s.of('plain');s.box(0,y+.014,.02,.60,.010,.44,[0x5f4b36,0x3f5750][j%2]);for(const e of [-1,1]){s.box(e*.30,y+.022,.02,.010,.022,.44,[0x5f4b36,0x3f5750][j%2]);s.box(0,y+.022,.02+e*.22,.60,.022,.010,[0x5f4b36,0x3f5750][j%2]);}
    s.of('paint');s.lathe(-.15,y+.020,.03,[[.04,0],[.05,.012],[.088,.052],[.084,.052],[.045,.016],[0,.014]],0xc3c0b0,undefined,14);s.lathe(.08,y+.020,-.06,[[.035,0],[.065,.034],[.061,.034],[0,.010]],0xc3c0b0,undefined,12);s.of('metal');s.cylinder(.19,y+.055,.10,.034,.030,.07,0x9aa29b,0,0,12);s.box(.03,y+.022,.15,.15,.004,.018,chrome,0,.06);
    s.of('plain');s.box(.10,y+.022,.18,.20,.002,.08,0xbab69f);s.box(-.17,y+.055,.236,.10,.062,.002,cream,.02,0,-.12);s.box(-.17,y+.062,.2385,.07,.005,.001,0x4b4a40,.02,0,-.12);
  }
  s.of();
};
export const stockShelf=(s,w=1.5,seed=3)=>{
  s.of('metal');
  for(const x of [-w/2,w/2])for(const z of [-.2,.2]){s.box(x,.95,z,.034,1.9,.034,iron);for(let i=0;i<9;i++)s.box(x,.2+i*.2,z+Math.sign(z)*.0175,.010,.024,.001,0x15191a);}
  for(const z of [-.2,.2])s.tube([[-w/2,.2,z],[w/2,1.7,z]],.005,steel,1);
  for(let j=0;j<5;j++){
    const y=.155+j*.42;s.of('metal');s.box(0,y-.015,0,w+.02,.022,.46,steel);for(const z of [-.225,.225])s.box(0,y-.022,z,w+.02,.036,.01,steel);
    let x=-w/2+.04,i=0;
    while(x<w/2-.2){
      const q=rnd(seed+i*3+j*11),k=Math.floor(rnd(seed*7+i+j*3)*5),t=.20+.14*q;
      if(k<2)carton(s,x+t/2,y,0,t-.015,.15+.16*rnd(seed*2+i+j*7),.32,seed+i+j*5);
      else if(k===2){linens(s,x+t/2,y,0,t-.02,.32,3+Math.floor(q*3),seed+i+j);}
      else if(k===3){for(let b=0;b<4;b++){s.of('plain');const c=[0x3c4b43,0x4b3a33,0x35444d][Math.floor(q*3)];s.box(x+.03+b*.056,y+.15,.02,.05,.30,.26,c);s.box(x+.03+b*.056,y+.20,.1505,.034,.09,.001,cream);s.of('metal');s.ring(x+.03+b*.056,y+.07,.151,.010,.002,steel);}s.of();}
      else{s.of('metal');s.cylinder(x+.08,y+.11,0,.075,.075,.22,steel);s.cylinder(x+.08,y+.225,0,.078,.078,.014,steel);s.of('plain');s.cylinder(x+.08,y+.11,0,.0758,.0758,.09,[wine,cream,blue][i%3]);s.of();x-=.08;}
      x+=t+.02;i++;
    }
  }
};
export const kitchenRange=s=>{
  const q=Math.PI/2;
  s.of('metal');s.box(0,.47,0,1.9,.78,.66,steel);for(const x of [-.88,.88])for(const z of [-.27,.27])s.cylinder(x,.04,z,.022,.026,.08,iron);s.rounded(0,.885,0,1.96,.045,.72,.012,chrome);s.box(0,1.02,-.345,1.96,.24,.014,steel);
  for(const x of [-.62,0]){
    s.of('rubber');s.cylinder(x,.915,.02,.20,.20,.012,0x1b201e);for(let i=0;i<4;i++)s.box(x,.927,.02,.40,.012,.014,0x232828,0,i*Math.PI/4);
    s.of('metal');s.lathe(x,.935,.02,[[.17,0],[.182,.012],[.185,.27],[.196,.285],[.196,.292]],0x9aa29b,undefined,28);s.lathe(x,1.225,.02,[[.198,0],[.198,.012],[.12,.032],[0,.042]],0x9aa29b,undefined,28);s.of('rubber');s.tube([[x-.045,1.262,.02],[x-.03,1.30,.02],[x+.03,1.30,.02],[x+.045,1.262,.02]],.009,0x1b201e,6);for(const d of [-1,1])s.tube([[x+d*.182,1.16,-.03],[x+d*.235,1.165,-.02],[x+d*.235,1.165,.06],[x+d*.182,1.16,.07]],.009,0x1b201e,7);
  }
  // A tray of bowls, a ladle on the rail, towel over the oven bar
  s.of('metal');s.box(.62,.915,.02,.50,.014,.42,0x8d958e);for(const e of [-1,1]){s.box(.62+e*.245,.93,.02,.012,.03,.42,steel);s.box(.62,.93,.02+e*.205,.50,.03,.012,steel);}
  s.of('paint');for(let i=0;i<4;i++)for(let k=0;k<2+(i%2);k++)s.lathe(.50+(i%2)*.24,.925+k*.022,-.07+Math.floor(i/2)*.19,[[.035,0],[.045,.01],[.078,.055],[.074,.055],[.042,.014]],0xc3c0b0,undefined,16);
  s.of('metal');s.tube([[-.9,1.10,-.325],[.9,1.10,-.325]],.008,chrome,1);for(let i=0;i<4;i++){const x=.28+i*.14;s.tube([[x,1.11,-.315],[x,.98,-.31]],.005,steel,1);s.oval(x,.965,-.30,.032,.022+.012*(i%2),.02,steel);}
  s.of('rubber');for(let i=0;i<5;i++){s.cylinder(-.78+i*.24,.795,.345,.026,.030,.03,0x1b201e,q);s.of('metal');s.box(-.78+i*.24,.81,.361,.004,.022,.002,chrome);s.of('rubber');}
  s.of('metal');s.box(-.33,.42,.334,1.10,.50,.010,0x7d8883);s.box(.60,.42,.334,.60,.50,.010,0x7d8883);s.of('rubber');s.box(-.33,.45,.341,.66,.22,.004,0x171c1b);s.of('metal');for(const [x,w] of [[-.33,.9],[.60,.42]]){s.tube([[x-w/2,.63,.34],[x-w/2,.63,.385],[x+w/2,.63,.385],[x+w/2,.63,.34]],.010,chrome,8,.12);}s.of('cloth');s.box(-.58,.52,.399,.20,.24,.006,0x8fa39a,.02);s.box(-.58,.643,.385,.20,.012,.036,0x8fa39a);s.of();
};
export const fridge=s=>{
  s.of('paint');s.rounded(0,.95,-.02,.86,1.80,.64,.035,bone);s.rounded(0,1.545,.322,.85,.60,.05,.022,bone);s.rounded(0,.67,.322,.85,1.10,.05,.022,bone);s.of('rubber');s.box(0,.93,.30,.80,1.70,.012,0x4a5048);
  s.of('metal');for(const [y,h] of [[1.40,.20],[1.05,.26]]){s.tube([[-.35,y-h/2,.35],[-.35,y-h/2+.02,.385],[-.35,y+h/2-.02,.385],[-.35,y+h/2,.35]],.011,chrome,9,.2);}for(const y of [1.86,1.24,.11])s.box(.40,y,.335,.05,.03,.05,steel);s.box(0,.055,.28,.80,.07,.01,iron);s.box(.26,1.72,.3485,.12,.022,.004,chrome);
  s.of('plain');const note=[[.08,1.52,.12,.15,cream],[.22,1.46,.09,.09,0xb09a62],[-.08,1.60,.13,.09,0x8aa196],[.10,1.02,.16,.21,white],[.26,.94,.08,.11,0x7f8d80]];note.forEach(([x,y,w,h,c],i)=>{const a=.12*(i%3-1);s.box(x,y,.3485,w,h,.002,c,a);for(let k=0;k<3;k++)s.box(x,y+h*(.12-.17*k),.350,w*.7,.004,.001,0x59503f,a);s.oval(x,y+h*.42,.352,.011,.011,.006,[red,0x495f6b,iron][i%3]);});s.of();
};

// ---- laundry, transit ------------------------------------------------------------------------
export const washer=s=>{
  const q=Math.PI/2;
  s.of('paint');s.rounded(0,.87,0,1.12,1.62,.95,.025,bone);s.of('metal');for(const x of [-.46,.46])for(const z of [-.38,.38])s.cylinder(x,.03,z,.035,.04,.06,iron);
  s.box(0,1.52,.478,1.06,.22,.010,0x7d8883);s.of('rubber');s.box(.33,1.53,.485,.27,.11,.006,dark);s.of('lamp');s.box(.33,1.545,.489,.20,.035,.002,0x7d8f6a);
  s.of('rubber');s.cylinder(-.38,1.53,.497,.045,.050,.035,rubber,q);s.of('metal');s.box(-.38,1.555,.516,.006,.035,.004,chrome);for(let i=0;i<4;i++){s.of('paint');s.cylinder(-.20+i*.075,1.53,.488,.017,.017,.014,[red,0x4b6b5c,mustard,iron][i],q);s.of('plain');s.box(-.20+i*.075,1.488,.4835,.04,.010,.001,iron);}
  // Port: dark drum with its holes, washing slumped against the glass, a hinged ring with a clamp
  s.of('rubber');s.cylinder(0,.86,.470,.30,.30,.02,0x0f1514,q);s.of('metal');for(let k=0;k<2;k++)for(let i=0;i<12;i++){const a=i*.524+k*.26,r=.17+.08*k;s.oval(Math.cos(a)*r,.86+Math.sin(a)*r,.481,.008,.008,.002,0x3b4442);}
  s.of('cloth');for(let i=0;i<4;i++)s.rounded(-.15+.10*i,.69+.035*(i%2),.476,.16,.10-.02*(i%2),.03,.014,i%2?linen:0x8c9c94,0);
  s.of('metal');s.ring(0,.86,.492,.335,.030,chrome,0,0,8);s.ring(0,.86,.505,.285,.010,iron);s.box(-.385,.86,.500,.07,.20,.04,chrome);for(const d of [-.06,.06])s.cylinder(-.40,.86+d,.522,.012,.012,.05,steel);s.box(.385,.86,.505,.06,.07,.045,steel);s.tube([[.385,.90,.53],[.42,.84,.56],[.42,.74,.55]],.012,iron,5);
  s.box(0,.17,.478,.9,.16,.006,0x8c9087);for(let i=0;i<5;i++)s.box(0,.115+i*.026,.482,.5,.007,.003,iron);s.of('plain');s.box(-.32,1.30,.4785,.16,.07,.002,0x54686c);s.box(.30,1.29,.4785,.20,.10,.002,cream);
  s.of('rubber');for(const x of [-.2,.1])s.tube([[x,1.68,-.40],[x,1.90,-.43],[x+.02,2.1,-.46]],.018,x>0?0x4b3530:0x33454d,5);s.of();
};
export const foldingTable=s=>{s.rounded(0,.86,0,2.6,.05,1.1,.012,cream);s.box(0,.8,0,2.5,.07,1,oak);legs(s,2.5,1,.78,.07,iron);s.box(0,.22,0,2.4,.03,.92,steel);for(let i=0;i<5;i++)for(let j=0;j<3+i%3;j++)s.rounded(-1.02+i*.42,.925+j*.07,-.22+.02*(j%2),.36,.066,.34,.026,[white,linen,pale][(i+j)%3]);s.sheet(.35,.9,.3,1.2,.42,white,.1,(u,v)=>.02+.02*Math.sin(u*13)+.012*Math.cos(v*18));for(let i=0;i<3;i++)s.rounded(-.7+i*.62,.34,0,.5,.2,.6,.05,[linen,white,pale][i]);};
export const coatRail=(s,n=8)=>{
  s.of('metal');
  for(const e of [-1,1]){const x=e*1.1;s.tube([[x,.10,-.29],[x,.13,-.08],[x,.13,.08],[x,.10,.29]],.017,chrome,6);s.cylinder(x,1.0,0,.016,.016,1.76,chrome);for(const z of [-.27,.27])castor(s,x,z);}
  s.of('metal');s.cylinder(0,1.875,0,.015,.015,2.24,chrome,0,Math.PI/2);s.cylinder(0,.16,0,.012,.012,2.2,steel,0,Math.PI/2);s.of();
  for(let i=0;i<n;i++)coatHung(s,-.95+i*1.9/(n-1),1.735,0,i%4===3?0x9fb0a6:white,Math.PI/2-.12+.22*rnd(i),.90+.06*rnd(i*3));
};
export const linenCart=s=>{for(const x of [-.5,.5])for(const z of [-.3,.3])castor(s,x,z);s.box(0,.14,0,1.12,.05,.7,iron);for(const x of [-.55,.55])s.box(x,.55,0,.02,.8,.68,0x5f7a73);for(const z of [-.34,.34])s.box(0,.55,z,1.1,.8,.02,0x5f7a73);for(const z of [-.35,.35])s.box(0,.95,z,1.14,.03,.03,chrome);for(let i=0;i<9;i++)s.oval(-.38+.095*i,.86+.09*rnd(i),(rnd(i*3)-.5)*.36,.21,.11,.18,i%3?white:linen);};
export const ironer=s=>{s.box(0,.45,0,2,.9,.66,enamel);s.box(0,.92,.05,1.9,.06,.6,steel);for(let i=0;i<9;i++)s.cylinder(-.8+i*.2,1.1,-.08,.13,.13,.19,bone);s.box(0,1.32,-.12,2,.16,.34,enamel);for(const x of [-1,1])s.box(x,1.08,-.06,.06,.6,.5,steel);s.sheet(0,.97,.22,1.5,.4,white,0,(u,v)=>.012*Math.sin(u*12)-Math.max(0,v-.1)*1.1);s.box(.7,.7,.34,.26,.18,.012,dark);for(let i=0;i<3;i++)s.cylinder(.62+i*.08,.7,.35,.022,.022,.02,[red,leaf,mustard][i]);};
/** Fibre drums of soap, a sack slit open, the scoop left in it. */
export const soapDrums=s=>{
  s.of('wood');for(let i=0;i<4;i++)s.box(-.42+i*.28,.075,0,.12,.03,.58,lip);for(const z of [-.22,.22])s.box(0,.035,z,.96,.05,.08,oak);
  for(const [x,z,h,c] of [[-.25,-.04,.70,0x6f6048],[.22,-.10,.56,0x7a6a4e]]){s.of('plain');s.cylinder(x,.09+h/2,z,.215,.215,h,c,0,0,22);s.of('metal');for(const y of [.11,.09+h*.5,.08+h])s.cylinder(x,y,z,.220,.220,.022,steel,0,0,22);s.of('plain');s.box(x,.09+h*.62,z+.2165,.17,.12,.003,cream);for(let i=0;i<3;i++)s.box(x,.12+h*.62-i*.03,z+.2185,.12-.02*i,.006,.001,0x4b4a40);}
  s.of('cloth');s.rounded(.27,.22,.24,.38,.25,.18,.06,0xa39a80);s.rounded(.27,.36,.24,.26,.06,.12,.03,0xb0a88e);s.of('metal');s.shell(-.25,.805,-.02,[[-.07,0],[-.07,.05],[-.06,.05],[-.055,.012],[.08,.012],[.08,0]],.11,steel);s.tube([[-.25,.83,-.09],[-.25,.87,-.19]],.010,steel,2);s.of();
};
/** Where the linen of the wards comes down: a duct out of the ceiling, its mouth, a canvas bin under it. The flap is in RoomMoments.js. */
export const linenChute=s=>{
  s.of('metal');s.box(0,2.30,-.10,.66,1.80,.44,0x8d958e);for(const y of [1.42,2.02,2.62,3.14])s.box(0,y,-.10,.70,.035,.48,steel);for(const x of [-.30,.30])for(const y of [1.42,2.02,2.62])for(const d of [-.12,.12])s.oval(x+d*.1,y+.0,.142+.002,.010,.010,.006,iron);
  s.box(0,1.14,-.30,.66,.54,.04,0x8d958e);for(const x of [-.32,.32])s.box(x,1.14,-.10,.03,.54,.44,0x8d958e);s.box(0,.885,-.10,.66,.03,.44,0x7d8883);s.of('rubber');s.box(0,1.14,-.27,.60,.50,.01,0x14191a);s.of('metal');for(const x of [-.31,.31])s.box(x,1.14,.128,.045,.56,.025,steel);for(const y of [.88,1.405])s.box(0,y,.128,.66,.045,.025,steel);
  s.of('plain');s.box(0,1.72,.124,.34,.16,.004,cream);s.box(0,1.765,.127,.26,.022,.001,0x4b4a40);s.box(0,1.72,.127,.20,.016,.001,0x4b4a40);s.box(0,1.68,.127,.24,.016,.001,red);
  // The bin
  s.of('metal');for(const x of [-.40,.40])for(const z of [-.16,.36]){castor(s,x,z);s.of('metal');s.box(x,.42,z,.022,.62,.022,chrome);}for(const z of [-.16,.36])s.tube([[-.41,.74,z],[.41,.74,z]],.013,chrome,1);for(const x of [-.41,.41])s.tube([[x,.74,-.16],[x,.74,.36]],.013,chrome,1);
  s.of('cloth');for(const z of [-.155,.355])s.box(0,.45,z,.78,.54,.012,0x6d7a66);for(const x of [-.395,.395])s.box(x,.45,.10,.012,.54,.50,0x6d7a66);s.box(0,.19,.10,.78,.02,.50,0x5b6756);
  for(let i=0;i<8;i++)s.oval(-.21+.06*i,.62+.05*rnd(i+4),.10+(rnd(i*3)-.5)*.16,.16,.09,.14,[white,linen,pale][i%3]);s.of();
};
/** Pigeonholes for what is left at the desk: five by four, some with a door, most with somebody's parcel. */
export const PARCELS=Object.freeze({pitch:.52,rise:.46,base:.12,open:[3,2]});
export const parcelWall=s=>{
  const {pitch,rise,base,open}=PARCELS,x0=-2*pitch,D=.40;
  s.of('wood');for(let i=0;i<=5;i++)s.box(x0-pitch/2+i*pitch,1.02,0,.03,1.86,D,oak);for(let r=0;r<=4;r++)s.box(0,base+r*rise,0,5*pitch+.03,.03,D,r===4?walnut:oak);s.box(0,1.02,-D/2+.008,5*pitch,1.86,.014,walnut);s.box(0,.05,-.02,5*pitch-.02,.10,D-.06,0x2c211a);s.box(0,2.02,.0,5*pitch+.12,.05,D+.06,walnut);
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){
    const x=x0+i*pitch,y=base+.016+r*rise,k=(i*3+r*5)%8;
    s.of('plain');s.box(x,y+rise-.018,D/2+.002,.09,.036,.004,cream);s.box(x,y+rise-.018,D/2+.0045,.05,.014,.001,0x3a352e);
    if(i===open[0]&&r===open[1])continue;
    if(k===1||k===6){s.of('wood');s.box(x,y+rise/2-.02,D/2-.006,pitch-.045,rise-.05,.018,0x634a36);s.box(x,y+rise/2-.02,D/2+.004,pitch-.13,rise-.14,.004,0x6f553e);s.of('metal');s.cylinder(x+.17,y+rise/2-.02,D/2+.012,.012,.012,.016,brass,Math.PI/2);}
    else if(k===0){carton(s,x-.02,y,0,.34,.25,.28,i+r*5);carton(s,x+.03,y+.252,-.01,.22,.12,.2,i+r*3,.12);}
    else if(k===2){s.of('plain');s.rounded(x,y+.13,.01,.36,.26,.26,.02,0x8b7a58);s.box(x,y+.262,.01,.012,.004,.265,0xb8ad92);s.box(x,y+.13,.143,.012,.262,.004,0xb8ad92);s.box(x,y+.14,.143,.365,.010,.004,0xb8ad92);s.box(x-.09,y+.19,.144,.11,.07,.003,cream);}
    else if(k===3){s.of('cloth');s.rounded(x,y+.15,0,.34,.28,.20,.07,0x4b5f63);s.tube([[x-.09,y+.28,.02],[x-.07,y+.36,.03],[x+.07,y+.36,.03],[x+.09,y+.28,.02]],.010,0x33454d,8);}
    else if(k===4){s.of('metal');s.cylinder(x-.09,y+.13,0,.055,.058,.26,0x7a3f36,0,0,16);s.cylinder(x-.09,y+.285,0,.036,.050,.05,steel,0,0,16);s.of('plain');s.rounded(x+.10,y+.09,.02,.20,.18,.20,.02,0x8f7d60);}
    else if(k===7){s.of('plain');for(let n=0;n<4;n++)s.box(x+.01*(n%2),y+.012+n*.022,.01,.28,.020,.22,[0x8d7b5a,0x6f7f78,0x9a8a6a,0x7a4a3a][n],0,.05*(n-1.5));}
  }
  s.of();
};
/** The counter before them: scales, string, the book in which one signs. */
export const parcelCounter=(s,w=2.6)=>{
  s.of('wood');s.box(0,.50,0,w-.08,.94,.50,walnut);const n=Math.round(w/.44);for(let i=0;i<n;i++)s.box(-w/2+(i+.5)*w/n,.54,.255,w/n-.05,.72,.012,i%2?0x5b4231:0x634a36);s.box(0,.06,.01,w-.14,.12,.46,0x2c211a);s.rounded(0,1.0,.01,w,.05,.62,.016,oak);s.of('metal');s.box(0,1.0,.322,w-.04,.014,.006,brass);
  s.of('metal');s.rounded(-w*.32,1.075,-.02,.34,.10,.30,.02,0x59655f);s.cylinder(-w*.32,1.155,-.02,.028,.028,.06,steel);s.rounded(-w*.32,1.19,-.02,.36,.014,.30,.006,chrome);s.cylinder(-w*.32,1.075,.134,.045,.045,.008,cream,Math.PI/2);s.box(-w*.32,1.085,.140,.003,.032,.002,red,.5);
  s.of('cloth');s.cylinder(-w*.10,1.075,-.12,.055,.055,.10,0xb8ad92,0,0,14);s.tube([[-w*.10+.05,1.05,-.09],[-w*.10+.12,1.028,.02],[-w*.10+.20,1.028,-.02]],.004,0xb8ad92,6);
  s.of('plain');s.box(w*.12,1.036,.05,.44,.020,.30,0x33454d,0,.08);s.box(w*.12,1.050,.05,.42,.012,.28,cream,0,.08);s.box(w*.12,1.0575,.05,.004,.002,.28,0x8d8468,0,.08);for(let i=0;i<7;i++)for(const e of [-1,1])s.box(w*.12+e*.105,1.0572,-.05+i*.033,.16,.001,.004,0x7a7462,0,.08);
  s.of('rubber');s.rounded(w*.33,1.04,.06,.13,.022,.09,.006,0x20272a);s.of('wood');s.cylinder(w*.33+.12,1.065,.03,.016,.022,.075,0x7a3f36);s.of();
};
export const ticketBooth=(s,w=2.2)=>{s.box(0,.5,0,w,1,.6,enamel);s.box(0,1.03,.03,w+.1,.06,.74,oak);for(const x of [-w/2+.03,-w/6,w/6,w/2-.03])s.box(x,1.72,.2,.05,1.32,.05,walnut);s.box(0,2.4,.2,w+.06,.14,.12,walnut);s.box(0,1.12,.2,w,.1,.03,walnut);s.box(0,.52,.306,w-.2,.72,.012,0x5f7a73);s.box(-w*.33,1.1,.32,.28,.02,.16,brass);s.box(w*.3,1.1,-.05,.36,.1,.26,iron);s.box(w*.3,1.22,-.12,.3,.16,.04,dark);};
export const luggage=s=>{s.rounded(-.24,.24,0,.52,.42,.24,.03,0x6a4a30);s.box(-.24,.47,0,.18,.03,.03,iron);for(const x of [-.4,-.08])s.box(x,.25,.124,.03,.42,.008,brass);s.rounded(.27,.18,.06,.42,.3,.26,.05,navy);s.box(.27,.36,.06,.2,.05,.02,iron);s.cylinder(.02,.4,-.16,.012,.012,.8,iron);s.cylinder(.02,.52,-.16,.045,.02,.42,wine);};

// ---- laboratory ----------------------------------------------------------------------------------
export const labBench=(s,w=3.2)=>{
  s.of('paint');s.box(0,.47,0,w,.76,1.16,0x59706a);s.of('rubber');s.box(0,.05,0,w-.06,.10,1.04,0x1b201e);s.rounded(0,.875,0,w+.08,.045,1.32,.012,0x1f2725);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=-w/2+(i+.5)*w/4,z=side*.588;s.of('paint');if(i%2)for(let k=0;k<3;k++)s.rounded(x,.745-k*.24,z,w/4-.04,.215,.018,.005,0x6e8a82);else{s.rounded(x,.745,z,w/4-.04,.215,.018,.005,0x6e8a82);s.rounded(x,.375,z,w/4-.04,.485,.018,.005,0x6e8a82);}
    s.of('metal');for(let k=0;k<(i%2?3:2);k++){const y=i%2?.765-k*.24:k?.56:.765;s.tube([[x-.07,y,side*.597],[x-.065,y,side*.622],[x+.065,y,side*.622],[x+.07,y,side*.597]],.006,chrome,6,.2);s.of('plain');if(i%2)s.box(x+.2,y,side*.5985,.07,.035,.002,cream);s.of('metal');}
  }
  // Reagent shelves over the middle, a rail so nothing is pushed off
  s.of('metal');for(const x of [-1.2,1.2])for(const z of [-.12,.12])s.box(x,1.24,z,.022,.69,.022,steel);for(const y of [1.22,1.52]){s.of('paint');s.box(0,y,0,2.5,.018,.30,0xaaa892);s.of('metal');for(const z of [-.145,.145])s.tube([[-1.24,y+.05,z],[1.24,y+.05,z]],.004,chrome,1);}
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){
    if((i*5+r*3)%7===0)continue;const x=-1.14+i*.142,y=1.229+r*.3,z=(i%2?.045:-.045),k=(Math.floor(i/3)+r)%4;
    if(k===3){s.of('plain');s.cylinder(x,y+.045,z,.036,.036,.09,0xb9b5a2,0,0,12);s.cylinder(x,y+.10,z,.038,.038,.022,[0x33454d,red][i%2],0,0,12);}
    else{s.of('rubber');s.lathe(x,y,z,[[.034,0],[.037,.008],[.037,.095+.02*k],[.013,.13+.02*k],[.013,.155+.02*k]],[0x47301e,0x7b978f,0x2f4636][k],undefined,10);s.of('plain');s.cylinder(x,y+.055,z,.0377,.0377,.045,cream,0,0,10);s.of('rubber');s.cylinder(x,y+.163+.02*k,z,.016,.016,.02,0x23282a,0,0,8);}
  }
  // Microscope: horseshoe foot, arm, stage, a tube that leans to the reader
  s.of('rubber');s.box(-1.0,.913,.40,.13,.03,.19,0x23282a);s.of('paint');s.shell(-1.0,.92,.34,[[-.03,0],[-.05,.16],[-.02,.27],[.04,.31],[.07,.29],[.02,.24],[-.005,.15],[.02,0]],.045,0x33454d);s.of('metal');s.box(-1.0,1.03,.43,.12,.010,.12,0x23282a);s.cylinder(-1.0,1.215,.425,.021,.021,.13,0xaaa892,.35);s.cylinder(-1.0,1.285,.452,.016,.018,.05,0x1b201e,.35);s.cylinder(-1.0,1.115,.415,.024,.018,.06,steel);s.cylinder(-1.0,1.075,.415,.008,.010,.03,chrome);s.cylinder(-1.0,1.01,.33,.020,.020,.09,steel,0,Math.PI/2);
  // Centrifuge, a rack of tubes, a slide box, the book the results are copied into
  s.of('paint');s.lathe(.12,.898,.38,[[.15,0],[.155,.02],[.155,.13],[.14,.165],[.11,.18],[0,.185]],0xb9b5a2,undefined,22);s.of('rubber');s.cylinder(.12,1.088,.38,.018,.024,.022,0x23282a);s.box(.12,.955,.537,.10,.05,.012,0x23282a);s.of('metal');s.cylinder(.145,.955,.546,.012,.012,.012,chrome,Math.PI/2);
  s.of('wood');for(const y of [.915,.975])s.box(.72,y,.40,.30,.012,.08,oak);for(const x of [.575,.865])s.box(x,.945,.40,.012,.09,.08,oak);for(let i=0;i<7;i++)if(i!==4){s.of('rubber');s.cylinder(.61+i*.037,.985,.40,.0085,.0085,.13,i%3?0x5e2a24:0x8b9a90);s.of('plain');s.cylinder(.61+i*.037,1.057,.40,.0105,.0105,.022,[red,0x33454d,0x8f7a45][i%3]);}
  s.of('plain');s.box(-.45,.912,-.40,.24,.03,.17,0x4b3a33);clipboard(s,1.18,.898,-.36,.3);papers(s,-.42,.898,.42,-.2,2);s.of('metal');s.tube([[1.42,.898,.05],[1.42,1.14,.05],[1.42,1.19,.10],[1.42,1.17,.17],[1.42,1.13,.18]],.012,chrome,10);s.of('rubber');s.box(1.42,.899,.16,.20,.004,.26,0x0f1312);s.of();
};
export const fumeHood=s=>{s.box(0,.42,0,1.5,.84,.72,enamel);s.box(0,.87,0,1.54,.06,.78,0x1f2725);for(const x of [-.74,.74])s.box(x,1.55,0,.06,1.3,.74,bone);s.box(0,1.55,-.34,1.46,1.3,.03,0x8d998e);s.box(0,2.18,0,1.54,.14,.76,bone);s.box(0,1.98,.35,1.42,.3,.02,glass);s.box(0,1.82,.36,1.42,.03,.035,chrome);s.cylinder(0,2.62,-.05,.14,.14,.8,steel);s.cylinder(-.36,1.0,-.05,.1,.13,.2,glass);s.cylinder(-.36,1.15,-.05,.03,.05,.12,glass);s.box(.3,1.0,-.05,.3,.2,.24,steel);for(let i=0;i<4;i++)s.cylinder(.2+i*.07,1.14,.0,.014,.014,.12,[red,glass,mustard,glass][i]);};
export const sampleFridge=s=>{s.box(0,1,-.3,.96,2,.03,bone);for(const x of [-.47,.47])s.box(x,1,0,.05,2,.62,bone);s.box(0,.12,0,.96,.24,.62,enamel);s.box(0,1.95,0,.96,.14,.62,bone);for(let j=0;j<5;j++){s.box(0,.32+j*.32,0,.9,.014,.5,chrome);for(let i=0;i<9;i++){if(rnd(i+j*8)<.2)continue;s.cylinder(-.37+i*.092,.33+j*.32+.07,.08,.016,.016,.13,i%4===1?mustard:red);s.cylinder(-.37+i*.092,.33+j*.32+.142,.08,.018,.018,.022,[wine,blue,leaf][(i+j)%3]);}s.box(0,.35+j*.32,.15,.84,.05,.006,j===2?cream:pale);}s.box(0,1.05,.31,.03,1.6,.02,chrome);s.box(-.41,1.1,.33,.025,.4,.03,chrome);};

// ---- service floors ---------------------------------------------------------------------------------
export const drawerWall=(s,cols=4,rows=2)=>{const w=cols*.86,h=rows*.82+.3;s.box(0,h/2,-.05,w+.14,h,.5,0x6a7671);s.box(0,.08,.21,w+.14,.16,.03,iron);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=-w/2+.43+i*.86,y=.58+j*.82;s.rounded(x,y,.22,.8,.74,.05,.02,chrome);s.box(x,y,.248,.7,.64,.008,steel);s.box(x+.28,y,.275,.05,.2,.05,iron);s.box(x+.28,y+.05,.3,.06,.05,.02,chrome);s.box(x-.08,y+.2,.256,.26,.12,.008,brass);s.box(x-.08,y+.2,.262,.22,.085,.004,j===rows-1&&i===cols-1?steel:0x8f8a72);}s.box(0,h+.03,-.05,w+.18,.06,.54,iron);};
export const shroudGurney=s=>{for(const x of [-.8,.8])for(const z of [-.28,.28])castor(s,x,z);legs(s,1.7,.62,.7,.035,chrome);s.box(0,.28,0,1.6,.03,.56,steel);s.box(0,.72,0,2,.05,.7,chrome);s.rounded(0,.77,0,1.92,.06,.64,.02,0x39423f);s.oval(-.72,.92,0,.15,.13,.12,white);s.oval(-.3,.9,0,.42,.13,.25,white);s.oval(.3,.87,0,.5,.1,.2,white);s.oval(.82,.9,0,.08,.14,.17,white);s.sheet(0,.83,0,2.02,.74,white,0,(u,v)=>.012*Math.sin(u*15)+Math.max(0,.11-Math.abs(v)*.5));for(const z of [-.36,.36])s.box(0,.7,z,1.96,.24,.012,white);};
const VAN=(()=>{ // side view, nose to +Z, with both wheel arches cut out of the sill
  const arch=z=>Array.from({length:9},(_,i)=>{const a=i*Math.PI/8;return [z+Math.cos(a)*.43,.40+Math.sin(a)*.41];});
  return [[2.16,.42],[2.19,.60],[2.17,1.00],[2.08,1.13],[1.50,1.27],[1.40,1.31],[1.07,1.93],[.98,2.03],[.84,2.08],[-2.08,2.12],[-2.17,2.06],[-2.20,1.90],[-2.20,.42],...arch(-1.35).reverse(),...arch(1.46).reverse()];
})();
export const ambulance=s=>{
  const q=Math.PI/2,glass=0x18211f,body=0xc9c6b6,line=0x4a4d47;
  s.of('paint');s.shell(0,0,0,VAN,1.84,body);
  for(const e of [-1,1]){ // softened roof edge, stripe, sills
    s.of('paint');s.cylinder(e*.905,2.075,-.62,.040,.040,2.9,body,q);s.box(e*.921,1.05,-.30,.004,.16,3.72,red);s.box(e*.921,.945,-.30,.004,.028,3.72,red);
    s.of('rubber');s.box(e*.90,.45,.05,.05,.07,1.9,0x23282a);
    for(const z of [1.46,-1.35])s.tube(Array.from({length:9},(_,i)=>{const a=i*Math.PI/8;return [e*.922,.40+Math.sin(a)*.425,z+Math.cos(a)*.445];}),.017,0x23282a,14);
    // cab door: glass, seams, handle, mirror on its arm; side window frosted as high as a face
    s.rounded(e*.920,1.60,.74,.012,.48,.56,.005,glass);s.rounded(e*.920,1.66,-.95,.012,.38,1.00,.005,0x5d6d69);s.of('metal');s.box(e*.927,1.66,-.95,.004,.38,.018,chrome);
    s.of('plain');for(const z of [.40,1.10])s.box(e*.9215,1.26,z,.003,1.36,.010,line);s.box(e*.9215,1.95,.75,.003,.010,.70,line);for(const z of [-.22,-.30])s.box(e*.9215,1.26,z,.003,1.52,.008,line);
    s.of('metal');s.rounded(e*.935,1.24,.50,.03,.03,.13,.010,chrome);s.rounded(e*.935,1.24,-.38,.03,.03,.13,.010,chrome);s.tube([[e*.92,1.40,1.14],[e*1.0,1.43,1.17],[e*1.0,1.56,1.17]],.010,iron,5);s.of('rubber');s.rounded(e*1.01,1.53,1.18,.10,.22,.05,.018,0x1b201e);
    // cross on the flank
    s.of('paint');s.box(e*.9225,1.40,-1.85,.004,.30,.10,red);s.box(e*.9225,1.40,-1.85,.004,.10,.30,red);
    for(const z of [1.46,-1.35]){
      s.of('rubber');s.cylinder(e*.80,.375,z,.375,.375,.21,rubber,0,q,30);s.ring(e*.905,.375,z,.30,.012,0x2a2f2d,0,q,5);s.of('metal');s.cylinder(e*.885,.375,z,.215,.225,.06,0x8d958e,0,q,24);s.cylinder(e*.918,.375,z,.075,.095,.04,steel,0,q,16);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;s.cylinder(e*.918,.375+Math.cos(a)*.13,z+Math.sin(a)*.13,.014,.014,.02,iron,0,q,6);}
    }
    // front: lamp in its ring, indicator; rear: tail lamps
    s.of('metal');s.ring(e*.70,.83,2.175,.115,.014,chrome,0,0,6);s.of('lamp');s.cylinder(e*.70,.83,2.172,.105,.108,.03,0xc9c6b0,q,0,20);s.of('paint');s.rounded(e*.70,.655,2.185,.20,.06,.03,.010,0x9c5a30);s.box(e*.80,1.10,-2.205,.10,.30,.02,red);s.box(e*.80,.90,-2.205,.10,.08,.02,0x9c5a30);
  }
  s.of('rubber');s.box(0,.52,-.05,1.30,.30,4.0,0x1f2423);
  // windscreen in its rubber, wipers, bonnet seam, grille between the lamps, bumper, plate
  s.rounded(0,1.625,1.243,1.66,.68,.016,.007,0x141a19,-.49);s.rounded(0,1.625,1.250,1.58,.60,.016,.007,glass,-.49);for(const x of [-.55,.18])s.tube([[x,1.335,1.41],[x+.20,1.45,1.352],[x+.48,1.50,1.327]],.006,0x0f1312,4);
  s.of('plain');for(const x of [-.72,.72])s.box(x,1.215,1.79,.008,.004,.58,line,0,0,.238);s.of('rubber');s.box(0,.86,2.178,.98,.20,.018,0x1b201e);s.of('metal');for(let i=0;i<6;i++)s.box(0,.785+i*.030,2.190,.96,.010,.012,0x8d958e);
  s.rounded(0,.50,2.215,1.86,.14,.09,.025,0x7d8883);s.rounded(0,.48,-2.235,1.80,.12,.09,.025,0x7d8883);s.of('plain');s.box(0,.50,2.262,.40,.11,.004,cream);s.box(0,.50,2.265,.30,.05,.002,iron);
  // Light bar on two feet
  s.of('metal');for(const x of [-.45,.45])s.box(x,2.10,.52,.06,.05,.20,steel);s.box(0,2.13,.52,1.24,.025,.27,steel);s.of('paint');for(const x of [-.38,.38])s.rounded(x,2.20,.52,.46,.12,.22,.045,0x7d3128);s.of('metal');s.rounded(0,2.195,.52,.28,.10,.20,.02,0xa9b1ab);
  // Back doors: windows, hinges, handles, a step
  s.of('rubber');for(const x of [-.43,.43])s.rounded(x,1.62,-2.205,.60,.44,.012,.005,0x5d6d69);s.of('plain');s.box(0,1.25,-2.2025,.010,1.55,.004,line);s.of('metal');for(const x of [-.86,.86])for(const y of [.75,1.30,1.85])s.box(x,y,-2.207,.06,.07,.014,steel);for(const x of [-.07,.07])s.tube([[x,1.05,-2.205],[x,1.06,-2.245],[x,1.29,-2.245],[x,1.30,-2.205]],.010,chrome,7,.2);s.of();
};
export const toolBench=s=>{
  s.of('wood');s.box(0,.86,0,2.2,.08,.7,oak);legs(s,2.1,.6,.82,.09,walnut);s.box(0,.25,0,2,.04,.6,walnut);s.box(0,1.62,-.33,2.1,.95,.03,0x5f4c34);
  // vice
  s.of('paint');s.box(-.75,.95,.12,.13,.10,.20,blue);s.box(-.75,1.03,.06,.17,.07,.05,blue);s.box(-.75,1.03,.22,.17,.07,.05,blue);s.of('metal');s.cylinder(-.75,.98,.31,.011,.011,.16,chrome,Math.PI/2);s.cylinder(-.75,.98,.385,.007,.007,.17,chrome,0,Math.PI/2);
  // tool box, tray out
  s.of('paint');s.box(.12,.97,0,.50,.14,.22,red);s.shell(.12,1.04,0,[[.11,0],[.06,.07],[-.06,.07],[-.11,0]],.50,red);s.of('metal');s.tube([[0,1.11,0],[.03,1.15,0],[.21,1.15,0],[.24,1.11,0]],.008,chrome,8,.3);for(const x of [-.03,.27])s.box(x,1.035,.112,.03,.045,.008,chrome);
  // spanners laid out by size
  const spanner=(x,y,z,l,flat)=>{const t=.006;s.of('metal');if(flat){s.box(x,y,z,.018,t,l,chrome);for(const e of [-1,1])s.ring(x,y,z+e*(l/2+.012),.017,.006,chrome,Math.PI/2,0,4);}else{s.box(x,y,z,.018,l,t,chrome);s.ring(x,y+l/2+.013,z,.018,.0065,chrome,0,0,4);s.ring(x,y-l/2-.012,z,.015,.006,chrome,0,0,4);}};
  for(let i=0;i<5;i++)spanner(.52+i*.07,.906,.08,.13+.028*i,true);
  for(let i=0;i<5;i++)spanner(-.90+i*.10,1.80-.012*i,-.31,.17+.03*i);
  // hammers, screwdrivers, pliers and a saw on nails
  for(let i=0;i<2;i++){const x=-.32+i*.17;s.of('wood');s.cylinder(x,1.72,-.30,.013,.016,.30,oak);s.of('metal');s.box(x,1.88,-.30,.13,.045,.04,steel);}
  for(let i=0;i<4;i++){const x=.02+i*.08;s.of('paint');s.cylinder(x,1.87,-.30,.015,.013,.10,[red,mustard,blue,iron][i]);s.of('metal');s.cylinder(x,1.75,-.30,.004,.004,.16,chrome);}
  s.of('metal');s.shell(.68,0,0,[[-.302,1.62],[-.302,1.80],[-.306,1.80],[-.306,1.62]],.46,steel);s.of('wood');s.rounded(.98,1.72,-.30,.13,.20,.03,.02,walnut);
  for(let i=0;i<9;i++){s.of('metal');s.box(-.9+i*.225,1.97,-.31,.006,.006,.03,iron);}
  s.of();carton(s,-.5,.27,.05,.5,.26,.36,5);s.of('metal');s.lathe(.35,.27,.02,[[.13,0],[.15,.24],[.16,.25]],steel,undefined,16);s.tube([[.21,.51,.02],[.30,.66,.02],[.40,.66,.02],[.49,.51,.02]],.005,iron,8);
  mug(s,.95,.90,.16,cream);papers(s,-.42,.90,.14,.3);s.of();
};
export const tyres=s=>{for(let k=0;k<3;k++){const c=k%2?0x232826:rubber,o=.02*k;s.ring(o,.12+k*.21,0,.25,.1,c,Math.PI/2);s.cylinder(o,.12+k*.21,0,.17,.17,.1,k===2?steel:iron);}};
export const shutter=(s,w=3.2)=>{for(let i=0;i<13;i++)s.box(0,.12+i*.2,(i%2)*.012,w,.19,.04,i%2?0x5d6a66:0x6a7873);for(const x of [-w/2-.07,w/2+.07])s.box(x,1.36,.03,.14,2.72,.14,iron);s.box(0,2.82,.06,w+.32,.36,.34,iron);s.box(0,.05,.05,w,.1,.08,mustard);for(let i=0;i<8;i++)s.box(-w/2+.2+i*w/8,.05,.092,.16,.1,.004,iron,.5);};
export const boiler=s=>{
  const L=2.7,q=Math.PI/2,E=L/2;
  s.of('paint');s.cylinder(0,1.12,0,.74,.74,L-.04,0x454d49,q,0,36);for(const z of [-.62,.0,.62])s.cylinder(0,1.12,z,.752,.752,.035,0x3b423f,q,0,36);
  for(const e of [-1,1]){s.cylinder(0,1.12,e*(E-.02),.80,.80,.05,0x4a4540,q,0,36);s.cylinder(0,1.12,e*(E+.025),.78,.78,.035,0x5b4a3e,q,0,36);s.of('metal');for(let i=0;i<18;i++){const a=i*.349;s.cylinder(Math.sin(a)*.73,1.12+Math.cos(a)*.73,e*(E+.055),.020,.020,.03,0x6b5a4c,q,0,6);}s.of('paint');}
  for(const z of [-.95,.95])s.shell(0,0,z,[[.10,0],[.10,.05],[.055,.09],[.055,.52],[-.055,.52],[-.055,.09],[-.10,.05],[-.10,0]],1.0,0x4c463f);
  // Fire door on two hinges: grate, latch, a glow behind
  s.of('metal');s.rounded(0,.76,E+.065,.60,.50,.05,.015,iron);s.rounded(0,.76,E+.10,.46,.36,.03,.012,0x232727);s.of('plain');s.box(0,.76,E+.1165,.34,.20,.002,0x3a1c12);s.of('metal');for(let i=0;i<7;i++)s.box(-.15+i*.05,.76,E+.120,.012,.22,.010,0x2b2f2e);
  for(const y of [.65,.87]){s.cylinder(-.26,y,E+.11,.016,.016,.07,steel);s.box(-.20,y,E+.118,.12,.03,.008,steel);}s.tube([[.20,.80,E+.12],[.24,.78,E+.17],[.24,.68,E+.17]],.012,steel,6);
  s.box(0,.44,E+.07,.40,.09,.04,iron);for(let i=0;i<6;i++)s.box(-.15+i*.06,.44,E+.092,.03,.05,.004,0x14191a);
  for(const [x,y,r] of [[0,1.50,.135],[.38,1.22,.085]]){
    s.of('metal');s.cylinder(x,y,E+.065,r,r,.045,0x6b5f45,q);s.ring(x,y,E+.088,r-.006,.009,brass);s.of('plain');s.cylinder(x,y,E+.0895,r*.88,r*.88,.002,0xb9b39c,q);
    for(let i=0;i<11;i++){const a=-2.2+i*.44;s.box(x+Math.sin(a)*r*.74,y+Math.cos(a)*r*.74,E+.0915,.004,r*(i%2?.09:.16),.001,i>8?red:iron,-a);}s.box(x+r*.22,y+r*.18,E+.093,.006,r*.72,.0015,iron,-.88);s.of('metal');s.cylinder(x,y,E+.094,r*.08,r*.08,.004,brass,q);s.tube([[x,y-r,E+.06],[x,y-r-.07,E+.05],[x,y-r-.10,E+.0]],.010,brass,5);
  }
  // Water glass between two cocks, name plate
  s.cylinder(-.40,1.30,E+.09,.010,.010,.34,0x7b978f);for(const y of [1.12,1.48]){s.cylinder(-.40,y,E+.075,.018,.018,.07,brass,q);s.box(-.44,y,E+.10,.07,.012,.012,brass);}s.box(.02,1.20,E+.046,.24,.10,.004,0x80704a);for(let i=0;i<3;i++)s.box(.02,1.225-i*.026,E+.049,.18-.03*i,.007,.001,iron);
  // Flue, steam valve with its wheel, safety valve, a drip tray
  s.of('paint');s.cylinder(0,2.42,-.8,.19,.19,1.2,0x3b413d);for(const y of [1.93,2.5])s.cylinder(0,y,-.8,.215,.215,.035,0x4a4540);s.of('metal');s.cylinder(0,1.94,.5,.055,.055,.24,brass);s.cylinder(0,1.86,.5,.10,.10,.03,steel);s.cylinder(0,2.05,.5,.085,.085,.035,steel);s.cylinder(0,2.16,.5,.012,.012,.2,steel);s.of('paint');s.ring(0,2.25,.5,.115,.013,red,q);for(let i=0;i<2;i++)s.box(0,2.25,.5,.22,.012,.016,red,0,i*q);
  s.of('metal');s.cylinder(0,1.93,-.1,.035,.045,.16,brass);s.tube([[0,2.0,-.1],[.06,2.05,-.1],[.30,2.02,-.1],[.62,1.72,-.1],[.76,1.2,-.1],[.76,.12,-.1]],.017,0x7d5a3a,16);s.of();
};
export const pipeRun=(s,w=6)=>{const T=Math.PI/2;for(const [y,z,r,c] of [[2.72,0,.09,0x6f7a74],[2.5,.02,.06,rust],[2.33,-.02,.045,brass]]){s.cylinder(0,y,z,r,r,w,c,0,T);for(let i=0;i<=w/1.5;i++)s.cylinder(-w/2+Math.max(.04,Math.min(w-.04,i*1.5)),y,z,r*1.35,r*1.35,.06,iron,0,T);}for(let i=0;i<w/2;i++)s.box(-w/2+.3+i*2,2.85,0,.03,.6,.03,iron);s.ring(w*.2,2.5,.15,.11,.014,red);s.cylinder(w*.2,2.5,.1,.018,.018,.12,brass,T);s.box(w*.2,2.5,.15,.2,.012,.012,red);s.ring(-w*.28,2.33,.1,.08,.012,0x2e6c87);};
export const waterTank=s=>{for(const x of [-.75,.75])for(const z of [-.75,.75])s.box(x,.2,z,.2,.4,.2,0x7d8078);s.box(0,.42,0,1.9,.08,1.9,iron);s.cylinder(0,1.55,0,.98,.98,2.15,0x5d7477);for(const y of [.62,1.15,1.7,2.2,2.6])s.cylinder(0,y,0,1.0,1.0,.05,0x47595b);s.cylinder(0,2.68,0,.7,.98,.14,0x5d7477);for(const x of [-.2,.2])s.box(x,1.5,1.05,.03,2.3,.03,steel);for(let i=0;i<9;i++)s.box(0,.5+i*.25,1.05,.4,.022,.022,steel);s.box(.62,1.6,.8,.05,1.7,.05,bone);s.box(.62,1.35,.83,.03,1.1,.02,0x2e6c87);for(let i=0;i<9;i++)s.box(.67,.9+i*.17,.82,.05,.01,.02,iron);s.box(-.5,.28,1.0,.13,.13,.5,rust);s.ring(-.5,.5,1.12,.11,.014,red,Math.PI/2);s.box(-.5,.4,1.12,.03,.2,.03,brass);};
export const pump=s=>{const T=Math.PI/2;s.box(0,.06,0,1.3,.12,.56,0x7d8078);s.cylinder(-.22,.42,0,.21,.21,.62,0x2f5561,0,T);for(let i=0;i<7;i++)s.cylinder(-.46+i*.08,.42,0,.235,.235,.018,0x264650,0,T);s.cylinder(-.56,.42,0,.17,.2,.06,iron,0,-T);s.cylinder(.2,.42,0,.035,.035,.24,chrome,0,T);s.cylinder(.44,.42,0,.25,.25,.18,wine,0,T);s.cylinder(.44,.42,0,.13,.13,.26,rust,0,T);s.cylinder(.44,.85,0,.07,.07,.5,rust);s.cylinder(.44,1.1,0,.11,.11,.03,iron);s.cylinder(.66,.42,0,.075,.075,.24,rust,0,T);s.box(-.22,.66,0,.24,.1,.2,iron);for(const x of [-.42,-.04,.44])s.box(x,.17,0,.1,.12,.36,iron);};
export const cabinetPanel=(s,w=1.2)=>{s.box(0,1.05,0,w,2.1,.42,0x7c857d);s.box(0,1.05,.215,w-.1,1.96,.012,0x8d968d);s.box(0,1.05,.222,.012,1.96,.004,iron);for(let i=0;i<6;i++){s.cylinder(-w/2+.2+(i%3)*.16,1.72-Math.floor(i/3)*.18,.226,.032,.032,.02,[red,leaf,mustard][i%3]);}for(let i=0;i<3;i++){s.box(w/2-.42+i*.15,1.62,.228,.11,.14,.012,dark);s.box(w/2-.42+i*.15,1.66,.236,.07,.035,.004,cream);}s.box(.08,1.05,.24,.03,.2,.03,chrome);s.box(-w/4,1.2,.224,.26,.18,.004,mustard);s.box(0,.04,.01,w+.04,.08,.46,iron);};
export const dayTable=s=>{s.cylinder(0,.72,0,.5,.5,.04,lip);s.cylinder(0,.36,0,.05,.05,.7,walnut);for(let i=0;i<4;i++){const a=i*1.571+.4;s.box(Math.sin(a)*.18,.04,Math.cos(a)*.18,.05,.05,.38,walnut,0,a);}
  s.box(.05,.75,0,.4,.018,.4,walnut,0,.15);for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)s.box(.05+(i-3.5)*.045,.761,(j-3.5)*.045,.044,.003,.044,cream);for(let i=0;i<11;i++)s.cylinder(.05+(Math.floor(rnd(i)*8)-3.5)*.045,.785,(Math.floor(rnd(i*5)*8)-3.5)*.045,.012,.016,.045,i%2?wine:bone);s.cylinder(-.33,.78,.16,.036,.03,.075,white);s.cylinder(-.33,.814,.16,.03,.03,.004,0x4a2f18);};
export const armchair=(s,tone=0x4f5a47)=>easyChair(s,tone);
export const television=s=>{
  s.of('wood');s.box(0,.33,0,1,.54,.42,walnut);for(const x of [-.44,.44])for(const z of [-.16,.16])s.cylinder(x,.03,z,.018,.013,.06,walnut);s.rounded(0,.61,0,1.04,.025,.46,.010,oak);for(const x of [-.25,.25]){s.box(x,.33,.214,.47,.48,.012,oak);s.of('metal');s.cylinder(x*.18,.36,.226,.010,.010,.02,brass,Math.PI/2);s.of('wood');}
  s.of('rubber');for(const x of [-.24,.24])s.box(x,.628,0,.05,.012,.3,rubber);s.of('wood');s.rounded(0,.885,.0,.72,.50,.36,.022,0x4a3528);s.of('paint');s.rounded(0,.885,-.20,.52,.36,.14,.05,0x33302b);s.rounded(0,.885,.182,.70,.48,.018,.008,0x8b8672);
  s.of('rubber');s.rounded(-.08,.895,.190,.49,.39,.020,.010,0x23282a);s.rounded(-.08,.895,.197,.445,.345,.018,.009,0x101715,0,(a,b)=>1+.9*Math.max(0,.10-Math.hypot(a+.12,b-.10)));
  for(const y of [1.03,.93]){s.of('metal');s.cylinder(.255,y,.198,.030,.033,.024,0x59554a,Math.PI/2);s.box(.255,y+.012,.212,.005,.024,.004,chrome);}for(let i=0;i<7;i++){s.of('rubber');s.box(.255,.72+i*.017,.193,.10,.006,.004,dark);}
  s.of('metal');for(const e of [-1,1]){s.tube([[e*.02,1.14,-.05],[e*.22,1.50,-.08]],.0028,chrome,1);s.oval(e*.222,1.504,-.08,.006,.006,.006,chrome);}s.of('rubber');s.rounded(0,1.142,-.05,.10,.022,.06,.009,rubber);s.tube([[.2,.72,-.27],[.42,.55,-.28],[.45,.10,-.26]],.006,rubber,6);
  s.of('cloth');s.box(-.12,1.138,.02,.30,.005,.24,0xaba88f,0,.785);s.of();
};
export const gownRack=s=>{
  s.of('wood');s.box(0,1.75,0,1.5,.07,.03,oak);
  for(let i=0;i<4;i++){const x=-.54+i*.36;s.of('metal');s.tube([[x,1.75,.015],[x,1.73,.09],[x,1.77,.11]],.007,brass,5);s.of();s.drape(x,1.735,.085,.17,.86,2.2,.045,i%2?0x86a398:0x98afa3,1.75);s.drape(x-.02,1.735,.055,.15,.95,2,.03,i%2?0x7b968c:0x8ca398,1.7);}
  s.of('metal');s.box(0,.32,.04,1.4,.03,.3,steel);
  for(let i=0;i<5;i++){s.of('rubber');for(const d of [-.045,.045])s.shell(-.54+i*.27+d,.336,.05,[[.12,0],[.125,.03],[.06,.055],[-.05,.05],[-.12,.06],[-.125,0]],.075,i%2?0x33454d:0x3d4a45);}s.of();
};
export const telescope=s=>{s.cylinder(0,.06,0,.2,.24,.12,iron);s.cylinder(0,.62,0,.05,.07,1.1,0x4d6878);s.box(0,1.2,0,.12,.1,.16,iron);s.rounded(0,1.3,.08,.17,.17,.62,.04,0x4d6878);s.box(0,1.3,.42,.21,.21,.08,brass);s.box(0,1.3,-.27,.1,.1,.12,brass);s.box(0,1.02,.09,.12,.16,.06,chrome);s.box(0,1.05,.125,.05,.008,.01,dark);};
export const planterBox=(s,w=1.8)=>{
  s.of('paint');s.box(0,.25,0,w,.46,.42,0x5a7069);for(const x of [-w/2+.03,w/2-.03])for(const z of [-.18,.18])s.box(x,.27,z,.05,.5,.05,0x4c5f59);
  s.of('metal');s.box(0,.49,.215,w+.04,.035,.035,brass);s.box(0,.49,-.215,w+.04,.035,.035,brass);for(const e of [-1,1])s.box(e*(w/2+.002),.49,0,.035,.035,.42,brass);
  s.of('rubber');s.box(0,.455,0,w-.05,.04,.37,0x241c16);s.of();trough(s,w-.08,.34,.475,Math.round(w*7),[.25,.46,w/2+.04,w/2+.04]);
};
export const ironBed=s=>{for(const x of [-1,1]){for(const z of [-.42,.42])s.cylinder(x,.5,z,.022,.022,1.0,0x9aa39b);s.box(x,.98,0,.04,.04,.88,0x9aa39b);for(let i=0;i<6;i++)s.box(x,.72,-.3+i*.12,.014,.5,.014,0x9aa39b);}for(const z of [-.42,.42])s.box(0,.42,z,2,.05,.04,0x9aa39b);s.rounded(0,.53,0,1.92,.15,.84,.04,0xb7b19a);s.rounded(-.72,.65,0,.38,.11,.58,.04,0xc6c0a8);for(const x of [-.25,.5]){s.box(x,.612,0,.08,.012,.88,0x4a3a2c);s.box(x,.625,.12,.1,.03,.07,brass);}s.box(1.03,.62,0,.02,.2,.3,cream);};

export const words=(w,h,paint,ground='#e4dcc3')=>printed(w,h,c=>{c.fillStyle=ground;c.fillRect(0,0,w,h);paint(c);});
export {printed};
