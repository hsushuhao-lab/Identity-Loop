// Salon.js - 理髮部, on the ground floor of the second campus: three chairs before three mirrors,
// two seats with a basin at the neck, two hoods for a perm, and the woman who has cut the hair
// of the wards for thirty years. One ordinary wing (world/shared/FloorWings.js); the furniture is
// drawn as in WingKit.js, front towards +Z. The chair that turns by itself is in RoomMoments.js.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {addStaff} from './NightWitnesses.js';
import {SALON_VOICES} from '../story/WardVoices.js';
import * as K from './WingKit.js';

const {enamel,pale,cream,bone,oak,walnut,brass,steel,chrome,iron,red,linen,rubber,white}=K.C,{words,printed}=K;
const H=Math.PI/2,P=Math.PI,TAU=P*2,{sin,cos}=Math,loose={solid:false};
const rnd=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
const VINYL=0x5e2f31,HAIR=[0x1d1a18,0x2b241f,0x4a4642,0x3a2a20];

// ---- furniture ---------------------------------------------------------------------------------------
/** The foot of a barber's chair: plate, column, the lever that pumps it up. It stays when the seat turns. */
export const chairFoot=s=>{
  s.of('metal');s.lathe(0,0,0,[[.31,0],[.315,.012],[.29,.032],[.12,.055],[.085,.075],[0,.076]],chrome,undefined,26);s.cylinder(0,.22,0,.062,.066,.30,steel);s.cylinder(0,.40,0,.085,.075,.07,iron);
  s.tube([[.05,.17,.02],[.19,.16,.05],[.33,.145,.09],[.41,.17,.11]],.013,chrome,8);s.of('rubber');s.rounded(.42,.175,.112,.12,.022,.05,.008,rubber,0);s.of();
};
/** All that turns: cushions in wine-red vinyl, chrome arms, a ribbed rest for the feet. */
export const chairSeat=(cape=false)=>s=>{
  s.of('metal');s.cylinder(0,.455,0,.11,.10,.04,chrome);s.box(0,.485,0,.44,.022,.42,iron);
  for(const x of [-.285,.285]){s.tube([[x*.80,.49,-.12],[x,.56,-.13],[x,.74,-.12],[x,.765,.10],[x,.70,.19],[x*.92,.50,.18]],.017,chrome,16,.4);}
  s.of('rubber');s.rounded(0,.555,.01,.50,.125,.50,.045,VINYL);s.rounded(0,.555,.262,.49,.09,.03,.014,0x4b2427);
  s.block(0,.90,-.235,.47,.56,.115,.045,VINYL,-.13);for(const x of [-.115,.115])s.box(x,.90,-.172,.006,.46,.004,0x3f1d20,0,0,-.13);
  s.block(0,1.285,-.300,.25,.15,.09,.035,VINYL,-.10);for(const x of [-.285,.285])s.rounded(x,.785,-.01,.07,.045,.27,.018,0x4b2427);
  s.of('metal');for(const x of [-.05,.05])s.cylinder(x,1.18,-.287,.008,.008,.14,chrome,-.13);
  // The foot rest on its two arms.
  for(const x of [-.17,.17])s.tube([[x,.47,.20],[x,.36,.36],[x,.215,.47]],.012,chrome,6);s.rounded(0,.205,.50,.44,.022,.17,.008,steel,.16);for(let i=0;i<6;i++)s.box(0,.220-.0035*i,.44+i*.022,.40,.006,.007,chrome,0,0,.16);
  if(cape){s.of('cloth');s.drape(.285,.80,.02,.30,.44,3,.018,linen,1.05,H);s.rounded(.285,.812,.02,.10,.014,.30,.006,linen);}
  s.of();
};
/** Counter, drawers and a mirror with bulbs on both sides. */
const station=seed=>s=>{
  s.of('wood');s.box(0,.40,-.02,1.34,.66,.34,walnut);s.rounded(0,.755,.01,1.44,.045,.44,.012,oak);s.box(0,.035,-.03,1.26,.07,.30,0x2c211a);
  for(const x of [-.44,0,.44]){s.box(x,.60,.152,.40,.17,.012,0x5b4231);s.box(x,.33,.152,.40,.32,.012,0x543c2c);s.of('metal');s.box(x,.60,.164,.11,.014,.014,brass);s.box(x+.14,.36,.164,.014,.10,.014,brass);s.of('wood');}
  // The glass, older than the room: silver gone at the edges.
  s.box(0,1.46,-.155,1.02,1.18,.035,0x5b4231);s.of('paint');s.box(0,1.46,-.133,.90,1.06,.010,0x86a09a);s.of('plain');s.box(-.20,1.52,-.1265,.085,.96,.002,0xa9beb6,-.24);s.box(-.05,1.50,-.1265,.028,.96,.002,0xb7c9c1,-.24);s.box(.26,1.40,-.1265,.05,.78,.002,0x9bb3ab,-.24);
  for(let i=0;i<9;i++)s.oval(-.43+.86*rnd(i+seed),.955+.05*rnd(i*3+seed)+(i%2)*1.0*(i%4===1?1:0),-.1262,.010+.014*rnd(i),.007+.010*rnd(i*5),.001,0x4b5a55);
  for(const x of [-.565,.565]){s.of('metal');s.box(x,1.46,-.145,.075,1.18,.035,0x3b4743);for(let i=0;i<5;i++){const y=.98+i*.24;s.cylinder(x,y,-.118,.022,.022,.022,brass,H);if((i+seed+(x>0?1:0))%5===3){s.of('plain');s.oval(x,y,-.085,.026,.026,.026,0x5b5a50);}else{s.of('lamp');s.oval(x,y,-.085,.026,.026,.026,0xf2d79a);}s.of('metal');}}
  // What she works with: the jar of blue water with combs in it, sprays, brushes, clippers on their hook.
  s.of('plain');s.lathe(-.52,.778,.03,[[0,0],[.044,0],[.046,.01],[.046,.15],[.041,.15],[.041,.012],[0,.012]],0x3f7fa0,undefined,16);s.cylinder(-.52,.845,.03,.040,.040,.12,0x2f6f98,0,0,14);for(let i=0;i<4;i++)s.box(-.535+i*.010,.905,.018+i*.008,.016,.17,.004,i%2?0x2a2f2e:0x7a5a3c,.10*(i-1.5));
  s.of('metal');s.cylinder(-.52,.985,.03,.012,.012,.02,chrome);
  for(const [i,[x,z,c]] of [[-.36,-.04,0x9a5a62],[-.29,.02,0x54707c],[-.33,.09,0xbfb79c]].entries()){s.of('paint');s.cylinder(x,.85,z,.025,.027,.145,c);s.of('metal');s.cylinder(x,.935,z,.012,.020,.03,i%2?chrome:iron);}
  s.of('wood');for(let i=0;i<3;i++){s.cylinder(.30+i*.055,.795,.02+.03*rnd(i),.009,.011,.13,0x7a5a3c,H,.3*i);}s.of('rubber');for(let i=0;i<3;i++)s.cylinder(.30+i*.055,.798,.10,.020,.020,.08,0x232a28,H,.3*i);
  s.of('metal');s.box(.12,.782,.10,.022,.006,.13,steel,0,.5);s.box(.13,.783,.09,.022,.006,.13,steel,0,.85);for(const d of [-.022,.022])s.ring(.075+d,.782,.165,.018,.004,iron,H,0,4);
  s.of('rubber');s.rounded(.50,.80,.05,.055,.045,.15,.015,0x20272a);s.tube([[.50,.80,-.03],[.52,.79,-.10],[.44,.785,-.13]],.004,0x14181a,6);s.of('cloth');s.rounded(-.10,.795,.05,.20,.035,.15,.012,white);s.rounded(-.10,.825,.05,.19,.03,.14,.012,0xb7a7a0);s.of();
};
/** Lie back, chin up: a seat with a basin at the neck and a hose on its hook. */
const washChair=s=>{
  s.of('metal');for(const x of [-.24,.24])for(const z of [.02,.52])s.cylinder(x,.19,z,.015,.015,.38,chrome);s.box(0,.37,.27,.52,.025,.56,iron);
  s.of('rubber');s.rounded(0,.435,.29,.52,.11,.56,.040,0x4b5f63);s.block(0,.70,-.045,.50,.54,.10,.040,0x4b5f63,-.42);s.block(0,.33,.62,.46,.34,.07,.025,0x425458,.20);
  for(const x of [-.30,.30]){s.of('metal');s.tube([[x,.38,.40],[x,.62,.38],[x,.64,.05],[x,.52,-.06]],.015,chrome,8);s.of('rubber');s.rounded(x,.655,.22,.065,.035,.28,.014,0x35464a);}
  // The basin on its pillar, a notch for the neck.
  s.of('paint');s.box(0,.42,-.52,.30,.84,.26,bone);s.lathe(0,.80,-.42,[[.05,.02],[.12,.0],[.235,.10],[.265,.205],[.285,.21],[.285,.235],[.245,.235],[.215,.125],[.10,.045],[0,.04]],0xc9c8bb,undefined,26);s.of('rubber');s.rounded(0,1.022,-.165,.20,.045,.075,.020,0x20272a);
  s.of('metal');s.cylinder(0,1.08,-.60,.018,.022,.12,chrome);s.tube([[0,1.13,-.60],[0,1.19,-.56],[0,1.17,-.47],[0,1.12,-.45]],.011,chrome,8);for(const x of [-.075,.075])s.cylinder(x,1.06,-.60,.022,.026,.035,x<0?0x7d3b31:0x49607a);
  s.tube([[.16,1.02,-.58],[.27,.82,-.50],[.25,.55,-.42],[.20,.74,-.36],[.20,1.02,-.34]],.009,chrome,14);s.cylinder(.20,1.05,-.34,.024,.016,.05,chrome);s.of();
};
/** The hood one sits under while a perm sets. */
const hood=s=>{
  s.of('metal');s.tube([[.0,.04,-.50],[.0,.9,-.50],[0,1.52,-.46],[0,1.60,-.34]],.020,chrome,12);for(let i=0;i<4;i++){const a=i*H+.78;s.tube([[0,.10,-.50],[sin(a)*.22,.05,-.50+cos(a)*.22]],.013,chrome,2);s.cylinder(sin(a)*.23,.03,-.50+cos(a)*.23,.028,.028,.02,rubber,0,H);}
  s.of('paint');s.lathe(0,1.27,-.12,[[.235,0],[.245,.012],[.245,.10],[.225,.20],[.160,.285],[.07,.325],[0,.33]],0x9fae9f,undefined,26);s.lathe(0,1.27,-.12,[[.225,.005],[.205,.19],[.140,.265],[0,.30]],0x2c3533,undefined,20);s.of('metal');s.ring(0,1.278,-.12,.240,.008,chrome,H);s.cylinder(0,1.56,-.22,.05,.06,.10,0x59655f,.6);
  s.of('rubber');s.rounded(.0,1.44,.115,.09,.05,.03,.01,0x20272a);s.of('lamp');s.cylinder(.028,1.44,.133,.006,.006,.006,0xd2563a,H);s.of();
};
const permChair=s=>{
  s.of('metal');for(const x of [-.23,.23])for(const z of [-.20,.22])s.cylinder(x,.20,z,.014,.016,.40,chrome);for(const x of [-.275,.275])s.tube([[x*.86,.40,.22],[x,.60,.22],[x,.63,-.16],[x*.86,.52,-.22]],.014,chrome,8);
  s.of('rubber');s.rounded(0,.445,.01,.50,.11,.50,.040,0x6a4148);s.block(0,.76,-.245,.48,.50,.09,.036,0x6a4148,-.10);for(const x of [-.275,.275])s.rounded(x,.645,.03,.06,.032,.26,.012,0x4d2d33);s.of();hood(s);
};
/** Rollers by size, papers, clips, the net, two bottles: all of a perm on castors. */
const permTrolley=s=>{
  s.of('metal');for(const x of [-.23,.23])for(const z of [-.16,.16]){s.cylinder(x,.46,z,.011,.011,.78,chrome);s.cylinder(x,.04,z,.04,.04,.025,rubber,0,H);}
  for(const [k,y] of [.26,.54,.82].entries()){s.of('paint');s.box(0,y,0,.50,.018,.36,k?0x7f9189:enamel);for(const z of [-.18,.18])s.box(0,y+.03,z,.50,.05,.010,0x6c7f77);
    for(let i=0;i<(k===2?18:12);i++){const c=[0x9a5a62,0x7f8f55,0x54707c,0xb39a55][(i+k)%4];s.of('plain');s.cylinder(-.20+(i%6)*.075,y+.030+(i>11?.034:0),-.10+Math.floor(i/6)%2*.09,.014+.004*k,.014+.004*k,.062,c,H,0,9);}}
  s.of('paint');s.cylinder(.16,.925,.09,.035,.038,.19,0xc4bda6);s.cylinder(.16,1.035,.09,.012,.030,.035,0x7d3b31);s.cylinder(.06,.905,.11,.028,.030,.15,0x8c9c94);s.of('cloth');s.rounded(-.13,.86,.10,.18,.05,.12,.02,0x5b4a56);s.of();
};
/** Towels in rolls and piles, a steaming cabinet that has been left on. */
const towels=s=>{
  s.of('paint');for(const x of [-.60,.60])s.box(x,.85,0,.03,1.70,.34,0x7f8f88);for(const y of [.08,.48,.88,1.28,1.68])s.box(0,y,0,1.20,.025,.34,0x8c9c94);
  s.of('cloth');for(let r=0;r<3;r++)for(let i=0;i<6;i++){const y=.105+r*.40,c=[0xc9c6b6,0xb7a7a0,0x9fae9f][(i+r)%3],n=2+Math.floor(3*rnd(i+r*7));if(r===1&&i>3)continue;if(i%3===2)for(let k=0;k<3;k++)s.cylinder(-.48+i*.19+(k%2)*.02,y+.042+(k===2?.075:0),-.03+(k===1?.09:0),.042,.042,.24,c,0,0,12);else for(let k=0;k<n;k++)s.rounded(-.48+i*.19,y+.022+k*.043,.01*rnd(k),.165,.040,.24,.014,c);}
  s.of('metal');s.rounded(-.28,1.46,.0,.52,.32,.32,.02,0xa9b1ab);s.box(-.28,1.46,.163,.46,.26,.006,0x7f8a84);s.box(-.05,1.46,.172,.015,.16,.016,chrome);s.of('lamp');s.box(-.44,1.33,.168,.018,.018,.006,0xd2563a);s.of('plain');s.rounded(.28,1.36,.02,.36,.14,.24,.02,0x7a6a4e);s.of();
};
/** Counter by the door with the till, the book and a cat that waves at nobody. */
const counter=s=>{
  s.of('wood');s.box(0,.48,0,1.18,.90,.44,walnut);s.rounded(0,.955,.01,1.28,.045,.54,.014,oak);for(let i=0;i<7;i++)s.box(-.51+i*.17,.48,.224,.150,.80,.010,i%2?0x5b4231:0x634a36);s.box(0,.05,.02,1.10,.10,.40,0x2c211a);
  s.of('metal');s.rounded(-.36,1.055,-.03,.32,.15,.30,.02,0x59655f);s.box(-.36,1.155,-.10,.26,.09,.05,iron,0,0,-.3);for(let i=0;i<12;i++){s.of('plain');s.rounded(-.45+(i%4)*.055,1.138,.035+Math.floor(i/4)*.036,.040,.016,.026,.004,i%5===3?0x9a4632:bone);}s.of('lamp');s.box(-.36,1.168,-.071,.16,.030,.004,0x9ad0a0,0,0,-.3);
  s.of('plain');s.box(.10,.985,.06,.34,.014,.24,0xc9bf9f,0,.10);s.box(.10,.994,.06,.004,.004,.24,0x6d3d38,0,.10);s.of('wood');s.cylinder(.24,.992,.17,.0045,.0045,.15,0x8a5a3a,H,.5);
  s.of('paint');s.oval(.46,1.045,-.02,.055,.068,.048,0xcfc4a4);s.oval(.46,1.135,-.01,.046,.042,.042,0xcfc4a4);for(const d of [-1,1])s.oval(.46+d*.030,1.176,-.01,.012,.020,.008,0xb98a80);s.oval(.515,1.125,.0,.016,.050,.018,0xcfc4a4);s.of('plain');s.ring(.46,1.097,-.008,.040,.006,0x8d3b30,H);s.oval(.46,1.082,.036,.010,.010,.006,brass);for(const d of [-1,1])s.oval(.46+d*.016,1.143,.030,.005,.003,.003,0x201c1a);s.of();
};
const magazines=s=>{
  s.of('wood');s.rounded(0,.40,0,.86,.035,.46,.012,oak);for(const x of [-.37,.37])for(const z of [-.17,.17])s.box(x,.20,z,.04,.39,.04,walnut);s.box(0,.17,0,.74,.02,.34,0x5b4231);
  s.of('plain');for(let i=0;i<8;i++)s.box(-.26+(i%4)*.17+.02*rnd(i),.424+(i>3?.012:0)+.004*(i%2),-.03+.07*(i%3-1),.19,.008,.26,[0x8d3b30,0x54707c,0xb39a55,0x7b687a,0xc9bf9f,0x4a663e][i%6],0,.5*(rnd(i*3)-.5));for(let i=0;i<5;i++)s.box(-.1+.02*i,.19+i*.012,0,.20,.011,.27,[0x5b6b60,0x8a6d4b,0x6f5a66][i%3],0,.1*i);
  s.of('paint');s.lathe(.32,.418,-.12,[[0,0],[.05,0],[.062,.03],[.052,.03],[.044,.008],[0,.008]],0x4b6660,undefined,14);s.of();
};
/** Hair nobody has swept away yet, in tufts as it fell: how wide, how deep, how many tufts. */
export const cuttings=(wide,deep,n,seed)=>s=>{
  s.of('rubber');for(let i=0;i<n;i++){
    const a=i*2.4+seed,q=Math.sqrt((i+.5)/n)*(.7+.4*rnd(i+seed)),x=sin(a)*q*wide,z=cos(a)*q*deep,way=rnd(i*5+seed)*TAU,tone=HAIR[(i*3+seed)%4];
    for(let k=0;k<5;k++){const b=way+(k-2)*.34+.5*(rnd(i*7+k)-.5),l=.012+.016*rnd(i*3+k),u=x+.016*(rnd(i+k*3)-.5),v=z+.016*(rnd(i*5+k)-.5);
      s.box(u,.0035+.0012*k,v,.0034,.0016,l*2,tone,0,b);s.box(u+sin(b+.5)*l*.9+sin(b)*l,.0032,v+cos(b+.5)*l*.9+cos(b)*l,.0030,.0014,l*.9,tone,0,b+.5);}
  }
  s.of();
};
const broom=s=>{s.of('wood');s.tube([[0,.10,.10],[.02,.75,.02],[.04,1.38,-.06]],.012,0x8a6d4b,3);s.of('cloth');s.box(0,.075,.105,.30,.07,.045,0x5b4231);for(let i=0;i<10;i++)s.box(-.135+i*.03,.028,.105+.006*(i%2),.024,.055,.038,i%2?0x2c2a26:0x3a352e);
  s.of('paint');s.shell(.38,.004,.12,[[-.12,0],[-.12,.10],[-.11,.10],[-.10,.012],[.12,.006],[.12,0]],.26,0x7d3b31);s.of('wood');s.tube([[.38,.09,.02],[.38,.55,-.06]],.009,0x8a6d4b,2);s.of('rubber');for(let i=0;i<9;i++)s.oval(.38+.18*(rnd(i)-.5),.018+.012*rnd(i*3),.12+.12*(rnd(i*5)-.5),.030,.012,.022,HAIR[i%4]);s.of();};
const gowns=s=>{s.of('wood');s.box(0,1.72,.02,.92,.09,.03,walnut);for(let i=0;i<5;i++){const x=-.36+i*.18;s.of('metal');s.tube([[x,1.73,.035],[x,1.71,.085],[x,1.74,.10]],.006,brass,4);if(i===3)continue;s.of('cloth');s.drape(x,1.70,.07,.17,.86+.10*rnd(i),2.4,.028,[0x5b4a56,linen,0x7f9189,0x5b4a56,linen][i],1.25);}s.of();};

// ---- what hangs on the walls ----------------------------------------------------------------------------
const PRICES=[['剪髮','80'],['洗＋剪','120'],['洗頭','50'],['燙髮','500 起'],['染髮','400 起'],['剃頭（術前）','免費']];
const priceList=()=>printed(512,680,c=>{
  c.fillStyle='#e4dcc3';c.fillRect(0,0,512,680);c.fillStyle='#5e2f31';c.fillRect(0,0,512,112);c.fillStyle='#f0e6c8';c.textAlign='center';c.font='bold 62px serif';c.fillText('理髮部　價目',256,78,440);
  c.font='40px serif';PRICES.forEach(([what,cost],i)=>{const y=182+i*62;c.fillStyle='#2e2a26';c.textAlign='left';c.fillText(what,44,y);c.textAlign='right';c.fillText(cost,468,y);c.fillStyle='#9a8a6a';for(let x=250;x<360;x+=12)c.fillRect(x,y-6,4,3);});
  c.fillStyle='#7d3b31';c.fillRect(36,552,440,3);c.textAlign='center';c.fillStyle='#3a352e';c.font='34px serif';c.fillText('住院病友免費，報床號就好，',256,602,440);c.fillText('不必報名字。',256,646,440);c.textAlign='left';
});
const HEADS=[[0,.92],[1,1.12],[2,.86],[3,1.05],[4,1.2],[5,.98]];
const styles=()=>printed(640,420,c=>{ // the six styles there are
  c.fillStyle='#c7b592';c.fillRect(0,0,640,420);
  HEADS.forEach(([k,r],i)=>{const x=112+(i%3)*208,y=108+Math.floor(i/3)*200;c.fillStyle=i%2?'#8fa096':'#a5968a';c.fillRect(x-92,y-92,184,184);
    c.fillStyle=['#2c2320','#3a2a22','#231f1e'][k%3];c.beginPath();c.ellipse(x,y-8,62*r,66*r,0,0,7);c.fill();if(k%2)for(let j=0;j<16;j++){const a=j*.393;c.beginPath();c.arc(x+Math.cos(a)*58*r,y-8+Math.sin(a)*60*r,15,0,7);c.fill();}else{c.fillRect(x-60*r,y-6,120*r,56);}
    c.fillStyle='#c39c80';c.fillRect(x-14,y+44,28,40);c.beginPath();c.ellipse(x,y+10,38,48,0,0,7);c.fill();c.fillStyle='#4e6b72';c.beginPath();c.ellipse(x,y+104,66,30,0,Math.PI,0);c.fill();
    c.fillStyle=['#2c2320','#3a2a22','#231f1e'][k%3];c.beginPath();c.ellipse(x+(k%3-1)*9,y-34,44,22,.18*(k%3-1),0,7);c.fill();c.fillStyle='#5b3d30';c.fillRect(x-19,y+6,11,3);c.fillRect(x+8,y+6,11,3);c.fillStyle='#8a4a42';c.fillRect(x-9,y+33,18,4);});
});
const bookPage=()=>words(420,300,c=>{
  c.fillStyle='#8a4a42';c.fillRect(208,0,3,300);c.fillStyle='#2f3437';c.font='26px serif';
  [['14:30','洗＋剪','507 阿嬤'],['15:10','剪','洗衣房'],['16:05','剪','「醫師」'],['16:40','剃頭','＿＿＿']].forEach((row,i)=>{const y=62+i*58;c.fillText(row[0],16,y);c.fillText(row[1],108,y,96);c.fillText(row[2],226,y,184);c.fillStyle='#b8a888';c.fillRect(12,y+14,396,2);c.fillStyle='#2f3437';});
},'#e9e0c6');

// ---- the pole --------------------------------------------------------------------------------------------------
let stripes;
function pole(w,x,y,z){
  const root=new THREE.Group();root.position.set(x,y,z);root.name='SalonPole';w.group.add(root);
  w.put('salon-pole-case',s=>{s.of('metal');for(const q of [-.30,.30]){s.lathe(0,q-(q<0?.06:0),0,q<0?[[0,0],[.045,.005],[.085,.03],[.085,.06],[0,.06]]:[[0,0],[.085,0],[.085,.03],[.05,.065],[.022,.09],[0,.10]],chrome,undefined,18);}s.box(-.075,0,0,.05,.10,.06,iron);s.of();},x,z,0,{y,solid:false,name:'SalonPoleCase'});
  stripes??=Object.assign(printed(128,256,c=>{c.fillStyle='#d9d6c8';c.fillRect(0,0,128,256);for(let k=-2;k<6;k++)for(const [d,tone] of [[0,'#9c3a34'],[64,'#33557a']]){c.fillStyle=tone;c.beginPath();c.moveTo(0,k*128+d);c.lineTo(128,k*128+d-128);c.lineTo(128,k*128+d-96);c.lineTo(0,k*128+d+32);c.fill();}}),{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});
  stripes.userData.sharedAsset=true;
  const glass=new THREE.Mesh(new THREE.CylinderGeometry(.068,.068,.60,18,1,true),new THREE.MeshBasicMaterial({map:stripes,color:0xb9b2a2}));glass.name='SalonPoleGlass';root.add(glass);return stripes;
}

/** 理髮部: everything between the lift hall and the outer wall where the consulting rooms used to be. */
export function salon(zone){
  addWing(zone,{id:'s1_salon',name:'理髮部',rect:[80.22,2.24,88.2,9.76],point:[82.3,1.7,6.0],dado:0x5b4a50,
    openings:[{axis:'z',at:80,center:6.0,width:1.5}],sign:{title:'理髮部',subtitle:'洗・剪・燙',width:1.5},casing:0x5b3a34,
    lamps:[{x:85.7,z:5.2,color:0xffe3b8,power:16,reach:8.5},{x:82.3,z:6.4,color:0xe6e9d6,power:12,reach:7}],tubes:[[82.6,8.4],[82.4,4.4],[85.6,3.9],[85.6,6.9]],
    furnish(w){
      // Three mirrors on the outer wall and the chairs before them. The middle one is in RoomMoments.js.
      for(const [i,z] of [3.55,5.45,7.35].entries()){
        w.put('salon-station-'+i,station(i),87.985,z,-H,{name:'Wing_SalonMirror'});
        w.put('salon-foot',chairFoot,86.35,z,H,{solid:false,name:'Wing_SalonFoot'});if(i!==1)w.put('salon-seat-'+(i===0),chairSeat(i===0),86.35,z,H+(i===0?.42:-.30),{solid:false,name:'Wing_over_SalonSeat'});w.solid(86.42,z,1.05,.72,1.2);
      }
      // Heads are washed along the north wall; whoever waits for a perm to set sits in the middle and looks on.
      for(const x of [82.55,83.85])w.put('salon-wash',washChair,x,3.08,0,{name:'Wing_SalonWash'});w.put('salon-towels',towels,85.25,2.45,0,{name:'Wing_SalonTowels'});
      for(const x of [82.7,83.72])w.put('salon-perm',permChair,x,7.72,P,{name:'Wing_SalonPerm'});w.put('salon-trolley',permTrolley,81.0,9.2,H,{name:'Wing_SalonTrolley'});
      w.put('salon-counter',counter,80.52,7.62,H,{name:'Wing_SalonCounter'});w.paper(bookPage(),.30,.215,80.60,.995,7.52,H+.10,{pitch:-H,name:'WingPaper_SalonBook'});
      // Waiting: a row of seats, last year's magazines, gowns on their hooks.
      w.put('row-salon',s=>K.seatRow(s,3,0x6a4148),84.55,9.38,P);w.put('salon-magazines',magazines,82.75,9.42,P,{name:'Wing_SalonMagazines'});w.put('salon-gowns',gowns,86.55,9.755,P,{solid:false,name:'Wing_SalonGowns'});
      w.put('plant-tall-money-2',K.plantTall('money',2),87.7,9.25,P);w.put('salon-broom',broom,86.55,2.36,0,{name:'Wing_SalonBroom'});w.put('bin',K.binSmall,87.75,2.62);
      w.put('salon-hair-a',cuttings(.55,.42,26,1),86.0,3.55,0,{solid:false,name:'Wing_SalonHair_floor'});w.put('salon-hair-b',cuttings(.62,.46,34,4),86.05,5.45,0,{solid:false,name:'Wing_SalonHair_floor'});w.put('salon-hair-c',cuttings(.30,.24,10,7),86.2,7.5,0,{solid:false,name:'Wing_SalonHair_floor'});
      w.paper(priceList(),.66,.88,80.235,1.74,7.70,H).name='WingPaper_Prices';w.paper(styles(),1.02,.67,83.2,1.80,2.255,0);
      // At the door
      const band=pole(w,79.80,1.86,7.12);
      // She stands behind the first chair, towards the room.
      const tick=addStaff(zone,['salon','寶珠姨','理髮部',85.42,4.50,2.05,0x5d5069],false,1.3,{still:true}),her=zone.interactables.at(-1);
      her.userData={...her.userData,id:'SALON_AUNTIE',type:'ward_voice',voice:'salon',label:SALON_VOICES.salon.label};
      zone.salon={people:[her],tick(dt,eye,speaking=''){if(!w.group.visible)return;tick(dt,eye,speaking===SALON_VOICES.salon.speaker);if(!zone.moments?.calm)band.offset.y=(band.offset.y-dt*.22)%1;}};
    }});
}
