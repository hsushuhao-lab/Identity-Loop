// The emergency observation ward on the second floor of the first campus: one open room from the
// glass doors to the hillside exit, the corridor running through the middle of it. Beds stand
// along every wall, head to glass and in the way; whoever has no bed waits on a trolley.
// Beds are numbered straight through (BedNumbers.js). 01 is the story's and stays the model from
// the asset library; all others are drawn here and joined into a few meshes.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addModel} from './NightFurnishings.js';
import {asset} from './ArtDetails.js';
import {finishMaterial} from './FinishSurface.js';
import {numberBeds} from './BedNumbers.js';
import {addStaff} from './NightWitnesses.js';
import {LyingRoom,lookOf} from './LyingPeople.js';
import {WARD_VOICES} from '../story/WardVoices.js';
import * as K from './WingKit.js';
import {printed} from './LiftLanding.js';

const {enamel,pale,cream,bone,oak,steel,chrome,iron,red,linen,rubber,white}=K.C;
const P=Math.PI,H=P/2,B=THREE.Box3,V=THREE.Vector3;
export const SKIN=[0xb08a70,0x9d7660,0xb9957c,0x8f6b57,0xa98169],HAIR=[0x24201e,0x5d5852,0x8c877d,0x2e2622,0x3b3733];
export const BLANKET=[0x9aa08c,0x7f938c,0x8d8067,0x74868d,0xa39a82],GOWN=[0x7b8d82,0x89a09a,0x6f8390];
const TOP={bed:.68,trolley:.86};
export const BED={width:.97,length:2.04};

// ---- pieces ----------------------------------------------------------------------------------------
const bed=(tone,extra)=>s=>{
  s.of('metal');
  for(const x of [-.40,.40])for(const z of [-.84,.84]){s.cylinder(x,.055,z,.055,.055,.034,rubber,0,H);s.cylinder(x,.17,z,.017,.017,.18,chrome);s.box(x,.105,z,.045,.05,.05,steel);}
  for(const x of [-.41,.41]){s.box(x,.30,0,.04,.05,1.86,steel);s.box(x,.50,0,.045,.06,1.94,chrome);for(const z of [-.62,.62])s.box(x,.40,z,.03,.18,.05,steel);}
  for(const z of [-.62,.0,.62])s.box(0,.47,z,.80,.03,.07,steel);
  s.cylinder(.47,.33,.60,.012,.012,.12,chrome,0,H);s.cylinder(.53,.33,.60,.02,.02,.03,rubber,0,H);
  // Hoops at both ends with an enamel panel in them; the head end stands higher.
  for(const [z,top] of [[-1.0,1.12],[1.0,.96]]){
    s.tube([[-.44,.36,z],[-.44,top-.10,z],[-.40,top-.015,z],[-.33,top,z],[.33,top,z],[.40,top-.015,z],[.44,top-.10,z],[.44,.36,z]],.017,chrome,30,.35);
    s.of('paint');s.rounded(0,top-.23,z,.80,.30,.022,.01,tone);s.of('metal');
  }
  for(const [x,y,rail] of [[-.485,.70,true],[.485,extra.rail===1?.70:.36,true]])if(rail){
    s.cylinder(x,y+.20,-.10,.011,.011,1.12,chrome,H);s.cylinder(x,y+.03,-.10,.011,.011,1.12,chrome,H);
    for(let i=0;i<6;i++)s.cylinder(x,y+.115,-.62+i*.208,.007,.007,.18,chrome);
  }
  s.of('cloth');s.rounded(0,.605,0,.87,.15,1.92,.05,0xc9c8ba);s.of('plain');s.box(0,.60,.965,.86,.012,.006,0x6e776f);
  s.of('cloth');s.rounded(.01,.725,-.735,.60,.11,.34,.05,0xd3d0c1,-.10);
  // The chart hangs at the foot.
  s.of('wood');s.box(.18,.70,1.022,.23,.31,.010,oak);s.of('plain');s.box(.18,.69,1.029,.20,.26,.003,0xdcd5bd);s.box(.18,.80,1.031,.16,.035,.002,0x476a62);for(let i=0;i<6;i++)s.box(.17,.75-i*.025,1.031,.14-(i%3)*.02,.004,.001,0x6b675a);s.of('metal');s.box(.18,.845,1.03,.08,.03,.016,steel);
  s.of();under(s,extra.under);
};
const trolley=(tone,extra)=>s=>{
  s.of('metal');
  for(const x of [-.29,.29])for(const z of [-.72,.72]){s.cylinder(x,.085,z,.085,.085,.040,rubber,0,H);s.cylinder(x,.085,z,.03,.03,.046,chrome,0,H);s.cylinder(x,.42,z,.019,.019,.52,chrome);}
  s.box(0,.22,0,.56,.02,1.36,steel);for(const x of [-.29,.29])s.box(x,.235,0,.02,.05,1.44,chrome);
  s.rounded(0,.72,0,.66,.05,1.90,.02,steel);
  s.of('rubber');s.rounded(0,.795,0,.63,.11,1.86,.045,tone);s.of('plain');for(const z of [-.35,.35])s.box(0,.795,z,.634,.112,.004,0x26302f);
  s.of('metal');for(const x of [-.36,.36]){s.cylinder(x,1.04,.02,.011,.011,1.10,chrome,H);for(let i=0;i<5;i++)s.cylinder(x,.88,-.50+i*.26,.008,.008,.32,chrome);}
  s.tube([[-.27,.74,-.97],[-.27,.92,-1.01],[-.21,.96,-1.015],[.21,.96,-1.015],[.27,.92,-1.01],[.27,.74,-.97]],.014,chrome,20,.4);
  s.of('metal');s.cylinder(.30,.40,-.52,.075,.075,.56,0x3f6a5a);s.cylinder(.30,.71,-.52,.03,.05,.07,chrome);
  s.of('cloth');s.rounded(0,.895,-.70,.50,.09,.30,.042,0xd3d0c1,-.12);
  s.of();under(s,extra.under);
};
function under(s,what){
  if(what===1){s.lathe(.12,.0,.30,[[0,.008],[.13,.008],[.17,.09],[.18,.095],[.165,.09],[.125,.02],[0,.02]],0x4f7480);}
  else if(what===2){s.of('cloth');s.rounded(-.10,.13,.34,.40,.24,.26,.06,0x5b4a3a);s.tube([[-.20,.24,.34],[-.17,.33,.34],[-.03,.33,.34],[0,.24,.34]],.010,0x3c3027);s.of();}
  else if(what===3){s.of('cloth');for(const x of [-.16,-.03]){s.rounded(x,.03,.62,.095,.035,.25,.015,0x54706a);s.oval(x,.058,.70,.045,.03,.06,0x6b8a80);}s.of();}
  else if(what===4){s.of('plain');s.rounded(.12,.11,.10,.26,.20,.16,.04,0xb9b7a6);s.rounded(-.16,.09,.40,.22,.16,.18,.035,0xa6614a);s.of();}
}
// The blanket: a height over the mattress for every point of it, so that somebody lies under it.
const bell=(v,w)=>Math.exp(-v*v/(w*w)),step=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
const BODY={
  back:(x,z)=>.165*bell(x,.21)**.8*step(-.52,-.34,z)*(1-step(.18,.42,z))+Math.max(.105*bell(x-.095,.08),.105*bell(x+.095,.08))*step(.02,.3,z)*(1-step(.78,.94,z))+.15*bell(z-.79,.095)*Math.max(bell(x-.075,.09),bell(x+.08,.09)),
  knees:(x,z)=>.165*bell(x,.21)**.8*step(-.52,-.34,z)*(1-step(.14,.38,z))+.33*bell(z-.36,.17)*Math.max(bell(x-.08,.09),bell(x+.10,.10))+.10*bell(z-.74,.11)*bell(x,.15),
  side:(x,z)=>.23*bell(x-.02,.15)*step(-.52,-.32,z)*(1-step(.10,.36,z))+.07*bell(x-.02,.17)*bell(z-.10,.16)+.18*bell(x-.02-.42*bell(z-.42,.22),.10)*step(.12,.30,z)*(1-step(.70,.82,z)),
  thrown:(x,z)=>.09*bell(z-.55,.16)*(1+.4*Math.sin(x*11))+.05*bell(z-.30,.09)
};
function cover(pose,flip=1,seed=1){
  const nx=20,nz=30,position=[],index=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const u=i/nx*2-1,z=(pose==='thrown'?.18:-.42)+j/nz*(pose==='thrown'?.80:1.40),edge=Math.max(0,(Math.abs(u)-.80)/.20),x=Math.sign(u)*Math.min(Math.abs(u),.80)/.80*.425+Math.sign(u)*.018*edge;
    const body=BODY[pose](x*flip,z),fold=.007*Math.sin(x*21+z*9+seed)+.005*Math.sin(z*31+seed*3)*Math.cos(x*13);
    position.push(x,.018+body+fold-.21*edge*edge*(1+.12*Math.sin(z*17+seed)),z);
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,b,a+1,a+1,b,b+1);}
  return {position,index};
}
const strip=(pose,flip)=>{ // the sheet turned back over the edge of the blanket
  const nx=20,position=[],index=[];
  for(let j=0;j<=3;j++)for(let i=0;i<=nx;i++){
    const u=i/nx*2-1,z=-.43+j*.05,edge=Math.max(0,(Math.abs(u)-.80)/.20),x=Math.sign(u)*Math.min(Math.abs(u),.80)/.80*.428+Math.sign(u)*.021*edge;
    position.push(x,.038+BODY[pose](x*flip,Math.max(-.40,z))+.004*Math.sin(x*24)-.12*edge*edge-(j===0?.03:0),z);
  }
  for(let j=0;j<3;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,b,a+1,a+1,b,b+1);}
  return {position,index};
};
export const covering=(pose,flip,seed,tone,top)=>s=>{
  s.of('cloth');s.form(`ward-cover-${pose}-${flip}-${seed}`,()=>cover(pose,flip,seed),0,top,0,0,0,0,1,tone);
  if(pose!=='thrown')s.form(`ward-sheet-${pose}-${flip}`,()=>strip(pose,flip),0,top,0,0,0,0,1,white);s.of();
};
/** A sleeping head, face up, crown towards -z, the neck at the origin of its turn. */
export const head=(skin,hair,old,long,cap=null)=>s=>{
  s.of('plain');
  const shade=(x,y,z)=>.80+.24*Math.max(0,y/.1);
  s.oval(0,.005,-.02,.079,.092,.100,skin,shade);s.oval(0,.022,.055,.062,.068,.066,skin,shade);s.oval(0,.030,.098,.034,.040,.026,skin,shade);
  s.oval(0,.100,.030,.0125,.022,.024,skin);s.oval(0,.107,.043,.016,.013,.011,skin);
  for(const x of [-1,1]){
    s.oval(x*.044,.062,.030,.026,.024,.030,skin,shade);s.oval(x*.030,.083,.002,.017,.010,.011,skin);
    s.box(x*.030,.0925,.006,.027,.003,.0028,0x2a211d,0,x*.10);s.box(x*.031,.094,-.018,.034,.005,.007,hair,0,-x*.13);
    s.oval(x*.082,.004,.020,.011,.022,.029,skin);
  }
  s.box(0,.090,.069,.036,.004,.0035,0x6d3f38);s.oval(0,.086,.075,.017,.007,.006,0x94625a);s.oval(0,.086,.063,.016,.007,.005,0x94625a);
  if(old)for(const x of [-1,1]){s.box(x*.026,.0905,.052,.0026,.002,.026,0x6d5042,0,x*.42);s.box(x*.030,.089,.016,.022,.002,.0024,0x77594a,0,x*.1);}
  s.cylinder(0,-.018,.15,.046,.053,.13,skin,H);
  if(cap!==null){s.of('cloth');s.oval(0,-.006,-.050,.098,.100,.098,cap);s.oval(0,.030,-.074,.090,.074,.072,cap);s.of();return;}
  s.of('cloth');s.oval(0,-.022,-.052,.090,.088,.092,hair);s.oval(0,.040,-.088,.074,.052,.045,hair);
  for(let i=0;i<9;i++){const a=-1.25+i*.31;s.oval(Math.sin(a)*.066,.062+.020*Math.cos(a*1.4),-.072-.018*Math.cos(a),.020,.018,.024,hair);}
  if(long)for(let i=0;i<7;i++)s.tube([[-.07+i*.023,-.04,-.10],[-.10+i*.034,-.055,-.17],[-.13+i*.044,-.062,-.20+.05*Math.abs(i-3)]],.013,hair);
  s.of();
};
export const torso=(gown,skin)=>s=>{
  s.of('cloth');s.block(0,.055,-.40,.42,.16,.24,.065,gown);s.oval(-.19,.055,-.38,.075,.075,.10,gown);s.oval(.19,.055,-.38,.075,.075,.10,gown);
  s.tube([[-.075,.115,-.505],[-.03,.142,-.43],[0,.145,-.36]],.008,0xbfc2b4);s.tube([[.075,.115,-.505],[.03,.142,-.43],[0,.145,-.36]],.008,0xbfc2b4);
  s.of('plain');s.oval(0,.085,-.49,.075,.055,.05,skin);s.of();
};
/** One arm outside the blanket. Its shoulder is the origin; it lies along +z. */
export const arm=(gown,skin,side,band)=>s=>{
  s.of('cloth');s.tube([[0,0,-.02],[side*.030,.010,.08],[side*.045,.012,.16]],.056,gown);
  s.of('plain');s.tube([[side*.043,.012,.14],[side*.048,.014,.24],[side*.020,.026,.36],[-side*.010,.034,.44]],.034,skin);
  s.oval(-side*.020,.036,.485,.040,.019,.048,skin);
  for(let i=0;i<4;i++)s.tube([[-side*(.050-i*.020),.040,.515],[-side*(.053-i*.021),.040,.55],[-side*(.052-i*.021),.028,.578]],.0085,skin);
  s.tube([[side*.010,.034,.47],[side*.026,.030,.505],[side*.020,.026,.53]],.010,skin);
  if(band){s.of('plain');s.ring(-side*.006,.033,.425,.037,.007,band,.12);s.box(-side*.004,.069,.425,.030,.004,.018,white);}
  s.of();
};
// Half-height glass behind the heads of the middle row, and the front of the ward.
const glassWall=(long,low=.95,high=1.55)=>s=>{
  s.of('paint');s.box(0,low/2,0,long,low,.07,enamel);s.box(0,.09,0,long,.18,.078,iron);
  s.of('wood');s.box(0,low+.02,0,long,.045,.13,oak);s.of('metal');
  const n=Math.max(1,Math.round(long/1.1));for(let i=0;i<=n;i++)s.box(-long/2+.02+i*(long-.04)/n,(low+high)/2,0,.035,high-low,.045,steel);
  s.box(0,high,0,long,.04,.06,chrome);s.of();
};
const column=s=>{s.of('paint');s.box(0,1.6,0,.20,3.2,.20,0xa7aea1);s.box(0,.55,0,.216,1.1,.216,enamel);s.of('wood');s.box(0,1.12,0,.23,.045,.23,oak);s.of('metal');s.box(0,.08,0,.224,.16,.224,iron);for(const x of [-1,1])for(const z of [-1,1])s.box(x*.107,.75,z*.107,.014,1.1,.014,chrome);s.of();};
const headrail=long=>s=>{ // gas, vacuum and a call button for every bed, on one rail
  s.of('metal');s.rounded(0,1.42,0,long,.24,.09,.012,0x8f9a94);s.box(0,1.56,.01,long,.03,.12,chrome);s.of('plain');s.box(0,1.42,.047,long-.04,.18,.004,0xbfc4b8);
  const n=Math.round(long/1.5);
  for(let i=0;i<n;i++){
    const x=-long/2+(i+.5)*long/n;s.of('metal');for(const [d,c] of [[-.20,0x3f6a5a],[-.06,0xb8b8aa],[.08,0x9b7f3c]]){s.cylinder(x+d,1.42,.062,.030,.034,.03,c,H);s.cylinder(x+d,1.42,.08,.014,.014,.03,chrome,H);}
    s.of('lamp');s.box(x+.24,1.45,.054,.030,.030,.012,i%3===1?0xc9553f:0x5a3b34);s.of('rubber');s.tube([[x+.24,1.39,.06],[x+.28,1.20,.10],[x+.22,1.00,.13],[x+.10,.95,.12]],.006,iron);
    s.of('plain');s.lathe(x-.38,1.24,.055,[[.035,0],[.04,.01],[.04,.11],[.030,.13],[.030,.15],[0,.15]],0xb7c2b9,undefined,12);
  }
  s.of();
};
const seat=(coat,bag)=>s=>{
  s.of('metal');for(const x of [-.20,.20])for(const z of [-.19,.19])s.cylinder(x,.23,z,.013,.013,.46,chrome);for(const x of [-.20,.20])s.tube([[x,.46,-.19],[x,.70,-.215],[x,.90,-.245]],.013,chrome);
  s.of('rubber');s.rounded(0,.485,0,.44,.055,.42,.022,0x4a5f5a);s.rounded(0,.77,-.235,.42,.24,.035,.015,0x4a5f5a,-.12);
  if(coat){s.of('cloth');s.drape(0,.93,-.225,.44,.40,5,.026,coat,1.05);s.rounded(0,.915,-.24,.40,.05,.10,.02,coat);}
  if(bag){s.of('plain');s.rounded(.02,.60,.02,.28,.20,.15,.04,bag);s.tube([[-.06,.69,.02],[-.04,.77,.02],[.08,.77,.02],[.10,.69,.02]],.006,iron);}
  s.of();
};
const locker=k=>s=>{ // a bedside locker with what people bring along
  s.of('paint');s.rounded(0,.40,0,.40,.72,.38,.012,0x7c8f88);s.box(0,.56,.193,.36,.18,.008,0x8ea199);s.box(0,.28,.193,.36,.34,.008,0x8ea199);s.of('metal');s.box(0,.56,.203,.12,.014,.016,chrome);s.box(.13,.30,.203,.014,.10,.016,chrome);s.box(0,.775,0,.43,.03,.41,steel);
  s.of('plain');
  if(k===0){s.lathe(-.09,.79,.03,[[0,0],[.05,0],[.055,.02],[.055,.20],[.035,.23],[.035,.26],[0,.26]],0x8d3b30,undefined,16);s.lathe(.08,.79,.08,[[0,0],[.03,0],[.036,.09],[.031,.09],[.027,.01],[0,.01]],white,undefined,14);}
  else if(k===1){for(const [x,z] of [[-.08,0],[.01,.05],[-.02,-.06]])s.oval(x,.83,z,.038,.036,.038,0xa9632c);s.box(.12,.80,.02,.12,.03,.17,0x54707c,0,.3);}
  else{s.rounded(-.06,.86,-.04,.20,.13,.10,.02,0x2f3835);s.cylinder(-.09,.86,.015,.03,.03,.008,0x8a8f86,H);s.lathe(.10,.79,.05,[[0,0],[.045,0],[.05,.02],[.045,.10],[.04,.10],[.04,.02],[0,.02]],0x47646a,undefined,16);}
  s.of();
};
/** A ventilator on wheels: a screen, a panel of knobs, and a bellows under glass that goes up and down. */
const ventilator=s=>{
  s.of('metal');for(const x of [-.15,.15])for(const z of [-.14,.14])s.cylinder(x,.035,z,.035,.035,.025,rubber,0,H);s.box(0,.09,0,.38,.03,.36,steel);s.cylinder(0,.42,-.04,.026,.026,.64,chrome);
  s.of('paint');s.rounded(0,.92,0,.36,.34,.30,.02,0xb7bdb0);s.rounded(0,1.23,.02,.34,.25,.10,.015,0x47544f,-.14);s.of('lamp');s.box(0,1.232,.079,.27,.17,.006,0x1f5a4e,0,0,-.14);
  for(let i=0;i<3;i++)s.box(-.02,1.275-i*.05,.086+i*.007,.21,.010,.003,[0x9fe6b4,0xe9d36a,0x86c9e0][i],0,0,-.14);
  s.of('rubber');for(let i=0;i<4;i++)s.cylinder(-.12+i*.08,.86,.158,.017,.017,.02,0x2b3230,H);s.of('metal');s.cylinder(.12,.80,.165,.020,.020,.06,chrome,H);s.cylinder(-.12,.80,.165,.020,.020,.06,chrome,H);
  s.cylinder(0,1.115,-.11,.075,.075,.03,iron);s.of();
};
const bellows=s=>{s.of('rubber');for(let i=0;i<6;i++)s.cylinder(0,.012+i*.026,0,i%2?.050:.062,i%2?.062:.050,.026,0x2f3a37,0,0,12);s.of();};
/** Mask, strap and the two ribbed hoses that go over to the machine. side: where it stands. */
export const breathing=side=>s=>{
  s.of('plain');s.oval(0,.250,-.592,.034,.024,.042,0xa9c4bd);s.of('cloth');for(const x of [-1,1])s.tube([[x*.03,.245,-.60],[x*.075,.19,-.62],[x*.080,.13,-.66]],.006,0x55685f,4);
  s.of('rubber');for(const o of [0,.030]){const p=[[0,.268,-.590],[side*.10,.335+o,-.52],[side*.30,.30+o,-.50],[side*.50,.235+o,-.62],[side*.66,.18+o,-.70]];s.tube(p,.0145,0x9db7b4,14);for(let i=1;i<9;i++){const t=i/9*4,k=Math.min(3,Math.floor(t)),f=t-k;s.oval(p[k][0]+(p[k+1][0]-p[k][0])*f,p[k][1]+(p[k+1][1]-p[k][1])*f,p[k][2]+(p[k+1][2]-p[k][2])*f,.018,.018,.007,0x7d9793);}}s.of();
};
/** Three pumps on one pole, each with its bag. */
const pumps=s=>{
  K.ivPole(s);for(let i=0;i<3;i++){s.of('paint');s.rounded(.02,.86+i*.19,.07,.17,.15,.12,.012,0xa9b0a4);s.of('lamp');s.box(-.01,.895+i*.19,.132,.08,.035,.004,[0x9fe6b4,0xe9d36a,0x9fe6b4][i]);s.of('rubber');s.box(.06,.85+i*.19,.132,.030,.05,.005,0x2b3230);}
  s.of('plain');for(const x of [-.10,.0,.11])s.rounded(x,1.62-.04*Math.abs(x*9),.0,.085,.17,.03,.012,x?0xc3cabb:0xc9b27a);s.of('rubber');for(const x of [-.10,.0,.11])s.tube([[x,1.52,.01],[x*.6,1.3,.10],[.02,1.24,.10]],.004,0xb7beb0,5);s.of();
};
/** The red trolley: five drawers, a seal on them, the defibrillator on top. */
const crashCart=s=>{
  s.of('metal');for(const x of [-.26,.26])for(const z of [-.17,.17])s.cylinder(x,.05,z,.05,.05,.03,rubber,0,H);s.of('paint');s.rounded(0,.52,0,.64,.82,.44,.015,0x8a2f28);
  for(let i=0;i<5;i++){s.rounded(0,.20+i*.155,.222,.58,.135,.014,.006,i>2?0x9b3a31:0x93352d);s.of('metal');s.box(0,.225+i*.155,.236,.20,.014,.02,chrome);s.of('paint');}
  s.box(0,.945,0,.68,.03,.48,0xb9bfb3);s.rounded(-.10,1.08,.0,.34,.22,.28,.02,0x3b4743);s.of('lamp');s.box(-.13,1.10,.142,.17,.11,.005,0x1f5a4e);s.box(-.13,1.10,.146,.14,.007,.002,0x9fe6b4);
  s.of('rubber');for(const x of [.12,.22]){s.rounded(x,.985,.05,.07,.05,.13,.012,0xb0472f);s.tube([[x,.985,-.02],[x+.02,1.02,-.12],[x-.12,1.02,-.14]],.007,0x1c2220,7);}s.of('metal');s.cylinder(.33,.62,0,.05,.05,.55,0x3f6a5a);s.of();
};
/** A monitor on an arm over the bed's head; its picture is a sheet of its own. */
const overBed=s=>{s.of('metal');s.box(0,0,-.10,.07,.12,.03,iron);s.box(0,0,-.055,.035,.035,.10,steel);s.of('paint');s.rounded(0,0,.02,.46,.33,.06,.014,0x2f3a37);s.of('lamp');s.box(.19,-.135,.053,.012,.012,.004,0x9fe6b4);s.of('rubber');s.tube([[.12,-.17,.0],[.16,-.42,.02],[.10,-.62,.10]],.006,0x1c2220,6);s.of();};
let traces;
const trace=()=>traces??=Object.assign(printed(512,256,c=>{
  c.fillStyle='#07130f';c.fillRect(0,0,512,256);
  for(let k=0;k<4;k++){const x=(k%2)*256,y=Math.floor(k/2)*128,flat=k===2;c.fillStyle='#07130f';c.fillRect(x,y,256,128);c.lineWidth=2.4;
    c.strokeStyle='#8fe3a6';c.beginPath();for(let i=0;i<=180;i++){const t=(i*(1+.12*k))%46,q=flat?.4*Math.sin(i*.6):t<3?-5*t:t<6?26*(t-3)-15:t<9?63-26*(t-6):t<20?0:t<28?-8*Math.sin((t-20)*.39):0;c.lineTo(x+10+i,y+44-q*(flat?1:.42));}c.stroke();
    c.strokeStyle='#e4cf68';c.beginPath();for(let i=0;i<=180;i++)c.lineTo(x+10+i,y+82-(flat?0:9*Math.max(0,Math.sin(i*.17+k))));c.stroke();c.strokeStyle='#84c6dd';c.beginPath();for(let i=0;i<=180;i++)c.lineTo(x+10+i,y+108-(flat?0:5*Math.sin(i*.07+k)));c.stroke();
    c.font='bold 34px monospace';c.fillStyle='#8fe3a6';c.fillText(flat?'--':['82','64','','97'][k],x+198,y+46);c.font='bold 25px monospace';c.fillStyle='#e4cf68';c.fillText(flat?'--':['96','91','','94'][k],x+200,y+84);c.fillStyle='#84c6dd';c.fillText(flat?'--':['14','14','','22'][k],x+200,y+114);}
}),{userData:{sharedAsset:true}});
const wardCurtain=(w,tone)=>s=>K.curtain(s,w,1.75,tone);

// ---- the plan --------------------------------------------------------------------------------------
// [number, kind, x, z, yaw, pose, look, voice, more]. yaw 0: head towards -z.
export const BEDS=Object.freeze([
  [1,'story',10.5,10.3,P],
  [2,'bed',12.0,10.3,P,'back',0,'bed02',{arm:1}],[3,'bed',13.5,10.3,P,'side',1,null,{flip:-1}],[4,'bed',15.0,10.3,P,'knees',2],[5,'bed',16.5,10.3,P,'back',3,'bed05',{arm:-1,long:true,old:true,band:0xc9a94a}],
  [6,'bed',18.0,10.3,P,'side',4,null,{turns:true}],[7,'bed',19.5,10.3,P,'thrown'],[8,'bed',21.0,10.3,P,'knees',1,'bed08',{arm:1,old:true}],
  [9,'bed',12.0,4.10,0,'back',2,null,{arm:-1,lifts:true,old:true}],[10,'bed',13.49,4.10,0,'knees',0,'bed10',{arm:1}],[11,'bed',16.12,4.10,0,'side',3,null,{long:true}],[12,'bed',17.61,4.10,0,'thrown'],[13,'bed',19.10,4.10,0,'back',4,null,{old:true}],
  [14,'trolley',12.60,2.33,-H,'side',1],[15,'trolley',16.70,2.33,-H,'back',4,null,{arm:1}],[16,'trolley',18.90,2.33,H,'thrown'],
  [17,'trolley',10.20,-2.74,-H,'back',0,'bed17',{arm:-1}],[18,'trolley',14.90,-2.74,H,'thrown'],
  // The four in the critical room: two on the machine, one that is empty, one who can still speak.
  [19,'bed',17.10,-8.86,0,'back',2,null,{old:true,breathes:1}],[20,'bed',18.85,-8.86,0,'back',1,null,{arm:1,breathes:1}],[21,'bed',20.60,-8.86,0,'thrown'],[22,'bed',22.35,-8.86,0,'back',3,'bed22',{long:true,breathes:-1}]
].map(b=>Object.freeze(b)));

/** What stands still is joined into one mesh; what moves or answers stays on its own. The ward is the
    same every time somebody comes back to it, so the joined shape is made once. */
const joined=new Map();
export function join(root,name,list){
  if(!joined.has(name)){
    root.updateWorldMatrix(true,true);
    const back=root.matrixWorld.clone().invert(),parts=list.map(mesh=>mesh.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(back,mesh.matrixWorld)));
    const all=mergeGeometries(parts);parts.forEach(g=>g.dispose());all.userData.sharedAsset=true;joined.set(name,all);
  }
  for(const mesh of list)mesh.removeFromParent();
  const one=new THREE.Mesh(joined.get(name),finishMaterial());
  one.name=name;one.castShadow=one.receiveShadow=true;root.add(one);return one;
}
function furnishBeds(zone,root,beds,name){
  const ward=zone.openWard??={beds:[],people:[],life:[],tick:null},still=[],people=new LyingRoom();
  const put=(kind,build,x,y,z,yaw,parent=root)=>{const m=addModel(parent,'ward-'+kind,build);m.position.set(x,y,z);m.rotation.y=yaw;return m;};
  for(const [number,kind,x,z,yaw,pose,look=0,voice,more={}] of beds){
    const lying=Math.abs(Math.sin(yaw))>.5,w=lying?BED.length:BED.width,d=lying?BED.width:BED.length;
    const box=new B(new V(x-w/2,0,z-d/2),new V(x+w/2,kind==='trolley'?.92:.80,z+d/2));zone.colliders.push(box);
    ward.beds.push({number,kind,x,z,yaw,box,taken:!!pose&&pose!=='thrown'});
    if(kind==='story'){asset(root,'hospitalBed',[x,0,z],[1,1,2.1/2.135],yaw);continue;}
    const tone=number%3,below=number%5;
    still.push(kind==='bed'?put(`bed-${tone}-${below}`,bed([enamel,0x4f6a72,0x6d6a55][tone],{rail:number%2,under:below}),x,0,z,yaw)
      :put(`trolley-${tone}-${below}`,trolley([0x3e5a62,0x2f3f45,0x5a4a44][tone],{under:below}),x,0,z,yaw));
    const top=TOP[kind],flip=more.flip||(number%2?1:-1),cloth=BLANKET[number%5],narrow=kind==='trolley'?.80:1;
    const over=put(`cover-${pose}-${flip}-${number%4}-${number%5}`,covering(pose,flip,number%4,cloth,0),x,top,z,yaw);over.scale.x=narrow;
    if(pose==='thrown'){still.push(over);continue;}
    const skin=SKIN[look],hair=more.old?HAIR[look===3?2:1]:HAIR[look===1?3:look===2?4:0],gown=GOWN[number%3];
    const body=new THREE.Group();body.name='WardPatient_'+String(number).padStart(2,'0');body.position.set(x,top,z);body.rotation.y=yaw;root.add(body);
    // One of the people made in Blender (LyingPeople.js); what is drawn here is only for a hospital without them.
    const life=voice||more.turns||more.lifts,like=lookOf({look,old:more.old,long:more.long,n:number});
    const {chest,face}=people.bust(like,{lids:voice?.35:1},to=>{const m=put(`torso-${number%3}-${look}`,torso(gown,skin),0,0,0,0,to);if(!more.turns)still.push(m);},to=>{const m=put(`head-${look}-${more.old?1:0}-${more.long?1:0}`,head(skin,hair,more.old,more.long),0,0,0,0,to);if(!life)still.push(m);},!life);
    body.add(chest,face);chest.position.set(pose==='side'?.02*flip:0,.02,0);if(pose==='side')chest.rotation.z=-flip*.55;chest.scale.x=narrow;
    face.position.set(pose==='side'?.03*flip:0,.145,-.66);const rest=more.breathes?0:pose==='side'?-flip*1.12:(number%2?-1:1)*(voice?.16:.34);face.rotation.set(-.10,0,rest,'ZYX');
    let limb=null;
    if(more.arm){
      limb=people.piece('arm',like,{side:more.arm,band:more.band||0},to=>{const m=put(`arm-${more.arm}-${number%3}-${look}-${more.band||0}`,arm(gown,skin,more.arm,more.band),0,0,0,0,to);if(!life||voice)still.push(m);},!more.lifts);
      limb.position.set(more.arm*.21*narrow,.125,-.40);limb.rotation.set(0,-more.arm*.10,0);body.add(limb);
    }
    if(more.breathes)still.push(put(`breath-${more.breathes}`,breathing(more.breathes),0,0,0,0,body));
    if(more.breathes)over.userData.breathes=more.breathes;
    if(life)ward.life.push({number,body,face,chest,rest,limb,over,flip,voice,turns:more.turns,lifts:more.lifts,near:0,t:number*1.7});
    if(more.turns)over.geometry=over.geometry.clone();
    if(!more.turns)still.push(over);
    if(voice){
      const hit=new THREE.Mesh(new THREE.BoxGeometry(.80*narrow,.42,1.30),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      hit.name='WardVoice_'+voice;hit.position.set(0,.17,-.22);body.add(hit);
      hit.userData={interactable:true,id:'WARD_'+voice.toUpperCase(),type:'ward_voice',voice,label:WARD_VOICES[voice].label};zone.interactables.push(hit);ward.people.push(hit);
    }
  }
  numberBeds(root,beds.map(([n,kind,x,z,yaw])=>Math.abs(Math.sin(yaw))>.5?[n,x,z+(z>0?-1:1)*BED.width/2,z>0?-1:1]:[n,x,z+Math.cos(yaw)*1.05,Math.cos(yaw)]));
  return {ward,still,put:(...a)=>{const m=put(...a);still.push(m);return m;},done:()=>{people.done(root);return join(root,name,still);}};
}
const rail=(root,long,x,z,yaw)=>{const m=addModel(root,'ward-headrail-'+long,headrail(long));m.position.set(x,0,z);m.rotation.y=yaw;m.name='ER_MedicalHeadwall';return m;};
const block=(zone,x,z,w,d,h=1)=>zone.colliders.push(new B(new V(x-w/2,0,z-d/2),new V(x+w/2,h,z+d/2)));

/** The row at the back of the added room; called while that room is furnished (WingRooms.js). */
export function wardNorth(zone,group){
  const f=furnishBeds(zone,group,BEDS.filter(b=>b[0]>=19),'OpenWard_North'),{ward}=f;
  // 重症區: a machine beside each of the three, pumps, a screen over every bed, and the red trolley.
  const bags=[];for(const [x,z] of [[17.82,-9.50],[19.57,-9.50],[21.30,-9.50]]){f.put('ventilator',ventilator,x,0,z,0);const b=addModel(group,'ward-bellows',bellows);b.position.set(x,1.13,z-.11);b.name='Critical_Bellows';bags.push(b);}
  for(const [x,z] of [[16.48,-9.62],[18.18,-9.72],[23.0,-9.62]])f.put('pumps',pumps,x,0,z,x>22?-.5:.3);
  f.put('crash-cart',crashCart,23.10,0,-5.45,-H);block(zone,23.10,-5.45,.5,.72,1.2);
  const at=[],uv=[],index=[];
  for(const [i,x] of [17.10,18.85,20.60,22.35].entries()){
    f.put('over-bed',overBed,x,1.95,-9.80,0);
    const o=at.length/3,u=(i%2)/2,v=1-Math.floor(i/2)/2;at.push(x-.205,1.825,-9.746,x+.205,1.825,-9.746,x+.205,2.075,-9.746,x-.205,2.075,-9.746);uv.push(u,v-.5,u+.5,v-.5,u+.5,v,u,v);index.push(o,o+1,o+2,o,o+2,o+3);
  }
  // One more on a pole, at the foot of the empty bed (RoomMoments.js).
  const spare=addModel(group,'ward-monitor',K.monitorPole);spare.position.set(21.04,0,-7.50);spare.name='Critical_EmptyMonitor';block(zone,21.04,-7.50,.34,.34,1.5);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  const screens=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:trace()}));screens.name='Critical_Screens';screens.raycast=()=>{};group.add(screens);
  f.done();rail(group,6.8,19.73,-9.95,0);
  // The machines breathe, all three at once: fourteen times a minute.
  let t=0;(ward.machines??=[]).push(dt=>{t+=dt;const k=(t/4.28)%1,full=step(0,.32,k)*(1-step(.40,.86,k));for(const b of bags)b.scale.y=.55+.45*full;});
}

/** Everything between the glass doors and the hillside exit, except the added room. */
export function furnishOpenWard(zone,glass){
  const root=new THREE.Group();root.name='OpenWard';zone.zoneGroup.add(root);
  const f=furnishBeds(zone,root,BEDS.filter(b=>b[0]<19),'OpenWard_Beds'),{ward,put}=f;
  // The front: parapet and glass on both sides of the sliding doors.
  for(const z of [-2.325,2.325]){
    put('front',s=>{glassWall(1.95,.95,2.36)(s);s.of('paint');s.box(0,2.79,0,1.95,.82,.10,0x9aa499);s.of();},8,0,z,H);block(zone,8,z,.14,1.95,3.2);
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.95,1.41),glass);pane.position.set(8,1.655,z);pane.rotation.y=H;pane.name='OpenWard_Glass';root.add(pane);
  }
  for(const [x,long] of [[12.745,2.60],[17.61,4.10]]){
    put('screen-'+long,glassWall(long),x,0,2.96,0);block(zone,x,2.96,long,.09,1.55);
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(long,.6),glass);pane.position.set(x,1.25,2.96);pane.name='OpenWard_Glass';root.add(pane);
  }
  for(const x of [11.18,12.745,16.865,19.84]){put('column',column,x,0,3.5,0);block(zone,x,3.5,.22,.22,3.2);}
  rail(root,12.0,15.75,12.045,P);
  // Curtains between beds, half drawn; one of them moves by itself.
  for(const [x,z,tone] of [[12.75,10.75,pale],[17.25,10.75,0x7d8f92],[20.25,10.75,pale],[18.355,4.0,0x86948a]])put('curtain-'+tone,wardCurtain(.95,tone),x,0,z,z>5?-H:H);
  const loose=addModel(root,'ward-curtain-loose',wardCurtain(1.05,0x8a9a90));loose.position.set(14.25,0,10.75);loose.rotation.y=-H;loose.name='OpenWard_LooseCurtain';
  for(const [x,z] of [[12.75,11.78],[15.75,11.78],[18.75,11.78],[18.355,3.22]])put('iv',K.ivPole,x,0,z,z>5?P:0);
  for(const [x,z] of [[11.25,11.75],[17.25,11.82],[20.25,11.82]])put('monitor',K.monitorPole,x,0,z,P);
  [[14.25,11.8,0],[15.62,11.35,1],[18.68,11.3,2],[21.78,11.7,1]].forEach(([x,z,k])=>{if(k===1&&x>21||k===0||k===2)put('locker-'+k,locker(k),x,0,z+.02,P).scale.set(.86,1,.86);});
  // Chairs for whoever came along.
  for(const [x,z,yaw,coat,bag] of [[23.02,5.95,-H,0x5a4a3c,0],[8.50,7.20,H,0,0x7d3b31],[8.50,7.86,H,0x46586a,0]]){put(`seat-${coat}-${bag}`,seat(coat,bag),x,0,z,yaw);block(zone,x,z,.5,.5,.95);}
  put('seat-mate',seat(0,0),9.78,0,3.95,0);
  f.done();
  // Three lamps over the beds: most of the tubes have been switched off for the night. While somebody is in the hall, at
  // the other end of the floor, two of them burn there.
  const lamps=[];
  for(const [x,z,color,power] of [[11.7,7.4,0xdce7da,12],[18.6,7.4,0xe6e3c8,13],[14.6,-.6,0xd6e4e2,9]]){
    const lamp=new THREE.PointLight(color,power,z>5?8.6:7.5,2);lamp.position.set(x,2.72,z);lamp.name='OpenWard_Lamp';zone.zoneGroup.add(lamp);lamps.push(lamp);
  }
  (zone.lenders??=[]).push({id:'er_ward',rect:[8.2,-3.3,23.3,12.1],lights:lamps});
  // Two people who are up. Neither is on the staff of this floor.
  const mate=addStaff(zone,['technician','阿坤','工務',9.78,3.95,P,0x5d665d],false,.8,{seated:true}),porter=addStaff(zone,['rounds','老蔡','推床員',16.28,-2.72,P,0x50737a],false,2.1,{still:true});
  for(const [voice,tick] of [['porter',porter],['mate',mate]]){
    const actor=zone.interactables.find(o=>o.userData?.id===(voice==='mate'?'staff:technician':'staff:rounds'));
    actor.userData={...actor.userData,id:'WARD_'+voice.toUpperCase(),type:'ward_voice',voice,label:WARD_VOICES[voice].label};ward.people.push(actor);
    ward.life.push({voice,tick,at:actor.position});
  }
  // The green dot on a monitor, going round.
  const blip=new THREE.Mesh(new THREE.PlaneGeometry(.014,.014),new THREE.MeshBasicMaterial({color:0x9dffc4}));blip.name='OpenWard_Blip';blip.position.set(17.25,1.41,11.82-.142);blip.rotation.y=P;blip.raycast=()=>{};root.add(blip);
  tend(zone,ward,{loose,blip});
}

/** Small things that go on by themselves. eye: where the player stands. */
function tend(zone,ward,{loose,blip}){
  let time=0;const world=new V();
  ward.tick=(dt,eye,speaking='')=>{
    time+=dt;for(const run of ward.machines||[])run(dt);
    for(const one of ward.life){
      if(one.tick){one.tick(dt,eye,speaking===WARD_VOICES[one.voice].speaker);continue;}
      const far=!eye||Math.hypot(eye.x-one.body.position.x,eye.z-one.body.position.z)>9;if(far)continue;
      one.t+=dt;
      if(one.turns)turn(one,dt);
      else{
        const close=eye.distanceTo(one.body.getWorldPosition(world))<2.9;
        one.near=THREE.MathUtils.damp(one.near,one.voice&&close?1:0,2.6,dt);
        // Whoever has something to say looks round to the one who has stopped at the bed.
        const side=one.near>.01?THREE.MathUtils.clamp(Math.atan2(one.body.worldToLocal(world.copy(eye)).x,1.1),-.7,.7):0;
        one.face.rotation.z=one.rest*(1-one.near)-side*one.near+.018*Math.sin(one.t*.9);
      }
      if(one.lifts&&one.limb){const u=one.t%11,up=step(0,1.3,u)*(1-step(3.4,5.0,u));one.limb.rotation.x=-.62*up-.03*Math.sin(one.t*7)*up;}
    }
    // A breath of air in the one curtain nobody has drawn.
    const u=time%17,gust=step(0,1.1,u)*(1-step(2.6,5.2,u));
    loose.rotation.x=.045*gust*Math.sin(time*2.3);loose.scale.x=1-.07*gust;
    const beat=(time*.72)%1,x=-.125+beat*.25,peak=beat>.44&&beat<.50?.062:beat>.50&&beat<.55?-.03:0;
    blip.position.x=17.25-x;blip.position.y=1.41+peak;
  };
}
// Turning over: the shape under the blanket goes from one side to the other, and the head with it.
function turn(one,dt){
  const u=one.t%23,k=u<2.6?step(0,2.6,u):u<11.5?1:u<14.1?1-step(11.5,14.1,u):0;
  if(one.k===k)return;one.k=k;
  const g=one.over.geometry,p=g.attributes.position;
  one.a??=p.array.slice();
  if(!one.b){
    // The mirrored shape has its points in the same order, from the other edge.
    one.b=one.a.slice();const nx=21;
    for(let i=0;i<p.count;i++){const row=Math.floor(i/nx),col=i%nx,j=row*nx+(nx-1-col);if(j<p.count){one.b[i*3]=-one.a[j*3];one.b[i*3+1]=one.a[j*3+1];one.b[i*3+2]=one.a[j*3+2];}}
  }
  const lift=1+.55*Math.sin(Math.PI*k);
  for(let i=0;i<p.count;i++){p.array[i*3]=one.a[i*3]+(one.b[i*3]-one.a[i*3])*k;const y=one.a[i*3+1]+(one.b[i*3+1]-one.a[i*3+1])*k;p.array[i*3+1]=y>.03?.03+(y-.03)*(k>0&&k<1?1+(lift-1)*.45:1):y;}
  p.needsUpdate=true;g.computeVertexNormals();
  const side=1-2*k;one.face.rotation.z=-one.flip*1.12*side;one.face.position.x=.03*one.flip*side;one.face.position.y=.145+.05*Math.sin(Math.PI*k);if(one.chest)one.chest.rotation.z=-one.flip*.55*side;
}
