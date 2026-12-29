// EighthRooms.js - the eighth floor. The old hall takes the whole west side, from the lifts to the last wall: a stage
// with its curtains, eighteen half rows of tip-up seats, the projector behind them and a corner behind the scenes. Left
// of the lifts the house keeps what is left of its past. At the far end of the roof garden, behind the pergola, stands
// a glasshouse. The gallery with the photograph is in GalleryHall.js. Metres, and all of it where it stands.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as A from './ActivityKit.js';
import * as G from './GardenPlants.js';
import {GREEN,leafShape,lens} from './Greenery.js';
import {bed,lantern,paving,ringBed,tree} from './RoofGarden.js';
import {framed} from './CorridorKit.js';
import {passageOutside} from './BridgePassage.js';
import {wateringCan} from './SeventhRooms.js';
import {papers,rnd} from './FinishPieces.js';
import {board,loose,paneFrame} from './UpperParts.js';
import {nightGlass} from './SiteView.js';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {dressAs} from './PeopleSkin.js';

const H=Math.PI/2,P=Math.PI,TAU=P*2,{words,printed}=K,{sin,cos,abs,min,round}=Math,mix=(a,b,t)=>a+(b-a)*t;
const {iron,steel,chrome,cream,white,oak,walnut,brass}=K.C;
const RED='#5a2f2a',DADO=0x5d2f2c;
const doc=(id,label,title,...pages)=>({id:'WING_'+id,type:'archive_document',label,documentTitle:title,pages});
const over=name=>({solid:false,name:'Wing_over_'+name});

// ==== the old hall ===============================================================================================
/** Its inside, how high it is, the line down its middle; the wall with the opening of the stage, how far the stage
    comes out in front of it, how high it lies, half the width of the opening and its top. */
export const HALL=Object.freeze([-24.89,-18.39,-7.06,3.17]),TALL=4.6;
const MID=-15.975,WALL=-14.4,FRONT=1.1,UP=.62,OPEN=5.45,TOP=3.7,DEEP=WALL-HALL[1]-.03;
export const HALL_DOOR=Object.freeze([-6.62,-12.9]); // the side door, out into the gallery

const BACK=[[-.155,.40],[-.172,.55],[-.200,.72],[-.240,.90],[-.262,.965],[-.282,.958],[-.260,.90],[-.220,.72],[-.192,.55],[-.175,.40]];
const TIPPED=[[-.118,.40],[-.128,.58],[-.146,.765],[-.128,.770],[-.108,.58],[-.098,.41]],DOWN=[[-.135,.405],[.235,.432],[.262,.418],[.240,.398],[-.135,.372]];
/** n seats of bent plywood; those in open have not come up again, or somebody sits on them (HospitalCrew.js). */
const seats=(n,seed,open=[])=>s=>{
  const p=.56,x0=-(n-1)*p/2;
  for(let i=0;i<=n;i++){const x=x0-p/2+i*p;s.of('metal');s.box(x,.31,-.03,.020,.62,.26,0x2c3331);s.box(x,.012,-.03,.052,.024,.42,0x2c3331);s.of('wood');s.box(x,.640,-.02,.052,.026,.42,oak);}
  for(let i=0;i<n;i++){const x=x0+i*p;s.of('wood');s.shell(x,0,0,BACK,.450,(i*7+seed*3)%5<2?0x73502f:0x84603e);s.shell(x,0,0,open.includes(i)?DOWN:TIPPED,.440,(i+seed)%4?0x6f2f2a:0x7a3a30);s.of('metal');s.plate(x,.905,-.2650,.070,.030,brass,0,P,.22);}
  s.of();
};
/** What the name strips of the guests left on the backs of the first row: seven are yellow, the eighth is not. */
const strips=s=>{s.of('plain');for(let i=0;i<8;i++){const x=2.8-i*.56;s.box(x,.80,-.2405,.30,.052,.002,i<7?[0xa8925a,0xb09a62,0x9f8850][i%3]:0xe4e2d8,.01*sin(i*5),0,-.218);if(i<7)s.box(x+.05*sin(i*3),.80,-.2418,.09,.030,.001,0x8a7444,.1*sin(i*7),0,-.218);}s.of();};
const stage=s=>{
  const W=2*OPEN+.5;s.of('wood');s.box(0,UP/2-.02,FRONT/2,W,UP-.04,FRONT,0x3a2a20);s.box(0,UP/2-.02,-DEEP/2,2*OPEN+.30,UP-.04,DEEP,0x2a2019);
  for(let i=0;i<5;i++)s.box(0,UP-.013,(i+.5)*FRONT/5,W+.06,.030,FRONT/5-.007,i%2?0x6f5238:0x7c5d40);for(let i=0;i<13;i++)s.box(0,UP-.013,-(i+.5)*DEEP/13,2*OPEN+.28,.030,DEEP/13-.007,[0x6a4d35,0x745639,0x63482f][i%3]);
  for(let i=0;i<12;i++)s.rounded(-W/2+(i+.5)*W/12,UP*.46,FRONT+.010,W/12-.09,UP-.22,.024,.006,0x5b4130);s.box(0,.045,FRONT+.010,W,.09,.030,0x2c211a);s.rounded(0,UP-.062,FRONT+.014,W+.06,.045,.036,.008,0x8a6a3c);
  // The lights along the edge look at the stage, their hoods at the hall.
  for(let i=0;i<9;i++){if(i===4)continue;const x=-4.72+i*1.18,dead=i%4===2;s.of('metal');s.shell(x,UP,FRONT-.17,[[.070,0],[.075,.09],[.045,.135],[-.01,.150],[0,.135],[.035,.115],[.055,.08],[.052,0]],.30,0x39423f);s.of(dead?'plain':'lamp');s.box(x,UP+.045,FRONT-.17,.22,.045,.03,dead?0x5b5648:0xf0c678);}
  s.of();
};
/** Three steps up to it and a rail on either side; one climbs towards -Z. deep: one tread. */
const TREAD=.32,RISE=UP/4;
const stageSteps=(w=1.5)=>s=>{
  s.of('wood');for(let i=0;i<3;i++){const h=RISE*(3-i),z=(i+.5)*TREAD;s.box(0,h/2-.012,z,w,h-.024,TREAD-.004,0x3a2a20);s.box(0,h-.012,z+.012,w+.04,.026,TREAD+.02,[0x7c5d40,0x6f5238,0x7c5d40][i]);s.of('metal');s.box(0,h-.004,z+TREAD/2+.008,w+.02,.010,.022,0x9c8450);s.of('wood');}
  for(const e of [-1,1]){s.of('metal');s.tube([[e*(w/2+.05),.02,2.9*TREAD],[e*(w/2+.05),.92,2.9*TREAD],[e*(w/2+.05),1.46,.10],[e*(w/2+.05),UP,.10]],.018,0x8a7440,1);s.box(e*(w/2+.05),.012,2.9*TREAD,.09,.024,.09,0x59645e);}s.of();
};
/** The edge of the opening: dark red, with two lines of gilt that has seen better days. */
const arch=s=>{
  const y=(TOP+UP)/2,h=TOP-UP;s.of('wood');for(const e of [-1,1])s.rounded(e*(OPEN+.20),y+.06,.03,.30,h+.12,.10,.012,0x5d2b27);s.rounded(0,TOP+.20,.03,2*OPEN+.70,.30,.10,.012,0x5d2b27);
  s.of('metal');for(const e of [-1,1])for(const [d,t] of [[.075,.05],[.335,.035]])s.rounded(e*(OPEN+d),y+(d>.2?.16:.03),.070,t,h+(d>.2?.34:.06),.05,.008,0x9c8450);for(const [d,t] of [[.075,.05],[.335,.035]])s.rounded(0,TOP+d,.070,2*(OPEN+d)+t,t,.05,.008,0x9c8450);
  s.of();
};
const velvet=s=>{
  s.of('cloth');for(const e of [-1,1])s.drape(e*(OPEN-1.28),TOP,0,2.70,UP+.03,9,.072,0x7d2d29);s.drape(0,TOP+.02,.15,2*OPEN-.04,3.08,16,.055,0x8a3630);
  s.of('metal');s.box(0,3.075,.15,2*OPEN-.10,.040,.060,0x8a7440);for(let i=0;i<44;i++)s.box(-OPEN+.18+i*.2435,3.03,.15+.03*sin(i*2),.014,.075,.014,0x9c8450);s.of();
};
const backdrop=s=>{s.of('cloth');s.drape(0,TOP+.25,0,2*OPEN+.20,UP+.02,13,.055,0x2c3a37);s.of();};
const screen=s=>{
  s.of('metal');s.cylinder(0,3.68,0,.055,.055,4.56,0x8d958c,0,H);for(const e of [-1,1])s.tube([[e*1.9,3.70,0],[e*1.9,TALL-.03,0]],.005,iron,1);s.cylinder(0,1.175,0,.020,.020,4.36,iron,0,H);
  s.of('cloth');s.box(0,2.42,0,4.30,2.48,.008,0xc9c6b6);s.of('rubber');for(const e of [-1,1])s.box(e*2.10,2.42,.0055,.10,2.48,.002,0x1b201e);for(const y of [1.23,3.61])s.box(0,y,.0055,4.30,.10,.002,0x1b201e);s.of();
};
/** Eight chairs for the panel. One of them was put with its face to the wall. */
const panelChairs=s=>{
  for(let i=0;i<8;i++){
    const from=s.mark();s.of('wood');for(const e of [-1,1]){s.box(e*.19,.225,.19,.034,.45,.034,walnut);s.box(e*.19,.46,-.20,.034,.92,.034,walnut,0,0,.10);}s.box(0,.45,0,.44,.036,.42,0x6d4a30);for(const y of [.70,.86])s.box(0,y,-.228-(y-.70)*.10,.40,.085,.018,0x6d4a30,0,0,.10);s.box(0,.20,0,.36,.022,.34,walnut);
    s.turn(from,-3.5+i,0,.06*sin(i*3),i===7?P:.07*sin(i*5));
  }
  s.of();
};
const fanMount=s=>{s.of('metal');s.lathe(0,-.10,0,[[.02,0],[.070,.03],[.075,.09],[0,.10]],0xa8a390,undefined,16);s.cylinder(0,-.38,0,.013,.013,.60,0xa8a390);s.lathe(0,-.80,0,[[0,0],[.06,.01],[.125,.04],[.135,.09],[.10,.135],[.03,.16]],0x9a9683,undefined,20);s.of();};
const fanBlades=s=>{for(let i=0;i<3;i++){const a=i*TAU/3;s.of('paint');s.block(cos(a)*.44,0,-sin(a)*.44,.60,.010,.150,.004,0xb0ab96,.17,a);s.of('metal');s.box(cos(a)*.13,.006,-sin(a)*.13,.14,.012,.050,0x8d8a78,0,a);}s.cylinder(0,-.008,0,.100,.088,.030,0x8d8a78,0,0,18);s.of();};
const pendant=on=>s=>{s.of('metal');s.cylinder(0,-.42,0,.009,.009,.84,brass,0,0,6);s.lathe(0,-.05,0,[[.065,.05],[.060,.02],[.012,0]],brass,undefined,10);s.lathe(0,-.90,0,[[.075,.06],[.070,.08],[.02,.10]],brass,undefined,12);s.of(on?'lamp':'plain');s.lathe(0,-1.20,0,[[0,0],[.10,.02],[.165,.09],[.180,.17],[.150,.27],[.075,.335]],on?0xf2d49a:0x8f8c7c,undefined,14);s.of();};
const windowCloth=s=>{s.of('cloth');for(const e of [-1,1])s.drape(e*.93,3.94,0,.46,.16,3,.045,0x3f4a43);s.of('wood');s.rounded(0,3.98,0,2.46,.11,.15,.012,0x4a3528);s.of();};
/** Moonlight on the boards beside the seats. */
const moonlight=()=>printed(96,192,c=>{const g=c.createLinearGradient(0,0,0,192);for(const [t,a] of [[0,0],[.10,.50],[.60,.26],[1,0]])g?.addColorStop?.(t,`rgba(122,158,176,${a})`);c.fillStyle=g||'rgba(122,158,176,.2)';c.beginPath();c.moveTo(16,6);c.lineTo(80,6);c.lineTo(92,188);c.lineTo(4,188);c.fill();c.clearRect(45,0,5,192);for(const y of [62,120])c.clearRect(0,y,96,5);});
const runner=s=>{s.of('cloth');s.box(0,.004,0,1.40,.008,14.4,0x5a2624);for(const e of [-1,1])s.box(e*.60,.0085,0,.05,.001,14.4,0x9a7b46);for(let i=0;i<11;i++)s.box(.35*sin(i*2.3),.0087,-6.4+i*1.27,.30+.1*(i%3),.0008,.5,0x6b3833,0,.3*sin(i));s.of();};
export const filmProjector=s=>{
  s.of('metal');for(const x of [-.22,.22])for(const z of [-.20,.20])s.tube([[x*1.35,0,z*1.35],[x,.92,z]],.014,iron,1);s.box(0,.30,0,.54,.02,.48,iron);s.of('plain');for(let i=0;i<4;i++)s.cylinder(-.02,.325+i*.033,.0,.165,.165,.026,i%2?0x7a7a68:0x8d8a72,0,0,20);
  s.of('wood');s.rounded(0,.935,0,.64,.035,.64,.008,walnut);s.of('paint');s.rounded(0,1.13,-.04,.19,.36,.34,.022,0x59645d);s.rounded(-.13,1.07,-.06,.10,.23,.26,.016,0x4c5853);s.rounded(.105,1.10,.02,.030,.20,.16,.010,0x6b756d);
  s.of('metal');s.cylinder(0,1.16,.18,.042,.050,.14,0x2b3235,H,0,18);s.cylinder(0,1.16,.255,.052,.046,.022,chrome,H,0,18);s.cylinder(0,1.36,-.10,.050,.055,.11,iron,0,0,16);for(let i=0;i<4;i++)s.ring(0,1.325+i*.024,-.10,.055,.004,0x8d958c,H);
  s.tube([[.05,1.26,.04],[.07,1.46,.16],[.075,1.60,.22]],.013,chrome,4);s.tube([[.05,1.06,-.16],[.07,1.20,-.34],[.075,1.32,-.40]],.013,chrome,4);for(let i=0;i<3;i++)s.cylinder(-.185,1.12-i*.055,-.02,.013,.013,.016,i?cream:0xb4532f,0,H,10);
  s.of('rubber');s.tube([[.098,1.60,.10],[.105,1.32,.16],[.110,1.16,.10],[.110,1.05,.10],[.105,1.02,-.10],[.098,1.32,-.30]],.0045,0x2a1f18,14);s.tube([[0,.95,-.28],[.03,.50,-.42],[.10,.02,-.50],[.60,.010,-.62],[1.30,.010,-.50]],.007,0x1b201e,12);s.of();
};
const reel=s=>{for(const e of [-.018,.018]){s.of('metal');s.ring(0,0,e,.158,.006,chrome,0,0,4);for(let i=0;i<3;i++){const a=i*TAU/3;s.box(cos(a)*.085,sin(a)*.085,e,.155,.030,.003,0x9aa39b,a);}}s.of('rubber');s.cylinder(0,0,0,.100,.100,.030,0x2a1f18,H,0,24);s.of('metal');s.cylinder(0,0,0,.028,.028,.050,0x2b3235,H,0,12);s.of();};
const flag=tone=>s=>{s.of('metal');s.lathe(0,0,0,[[.19,0],[.20,.02],[.10,.05],[.035,.09]],brass,undefined,20);s.cylinder(0,1.28,0,.014,.016,2.42,0x8a6a3c);s.oval(0,2.53,0,.032,.050,.032,brass);s.of('cloth');s.drape(.17,2.36,0,.34,.86,3,.055,tone,.62);s.of();};
/** Scenery nobody took down: the wood and the moon of some play for the patients. */
const flats=s=>{
  for(const [k,[x,z,w,h,lean]] of [[-.95,0,1.45,2.7,.10],[.50,.12,1.40,2.5,.12]].entries()){
    s.of('wood');for(const e of [-1,1])s.box(x+e*(w/2-.03),h/2,z-.03,.05,h,.04,0x6b5238,0,0,-lean);s.of('plain');s.box(x,h/2,z,w,h,.012,k?0x2f4238:0x27363e,0,0,-lean);
    for(let i=0;i<5;i++){const u=x-w*.36+i*w*.18,t=h*(.52+.12*sin(i*2+k));s.box(u,t/2,z+.010+lean*(h-t)/2,.10+.03*(i%2),t,.004,k?0x1f2f27:0x1c2a30,.02*sin(i*3),0,-lean);}
  }
  s.cylinder(-.72,2.02,-.105,.27,.27,.010,0xc9bf93,H-.10,0,26);for(const [u,v,r] of [[-.08,.06,.05],[.09,-.05,.035],[.02,.12,.03]])s.cylinder(-.72+u,2.02+v,-.098-.01*v,r,r,.010,0xb0a67c,H-.10,0,12);s.of();
};
const ropes=s=>{s.of('wood');s.rounded(0,1.10,0,1.42,.12,.06,.010,0x5b4130);for(let i=0;i<6;i++){const x=-.60+i*.24;s.of('wood');s.cylinder(x,1.10,.052,.014,.018,.24,oak);s.of('cloth');s.tube([[x,TALL-.06,.02],[x+.01,2.8,.03],[x,1.22,.052],[x+.02,1.02,.062]],.010,0x9a8a64,7);for(let k=0;k<2;k++)s.ring(x,.90-.03*k,.072+.014*k,.082+.008*k,.012,k%2?0x8c7c58:0x9a8a64,.12,0,3);}s.of();};
/** A dressing table: the bulbs still work, all but one. */
const dresser=s=>{
  s.of('wood');s.rounded(0,.745,0,1.30,.035,.46,.010,0x6b4a32);for(const e of [-1,1]){s.rounded(e*.46,.37,0,.34,.70,.42,.010,0x5b3f2b);for(let j=0;j<3;j++)s.rounded(e*.46,.16+j*.215,.214,.30,.185,.014,.005,0x74523a);}
  s.of('metal');for(const e of [-1,1])for(let j=0;j<3;j++)s.oval(e*.46,.16+j*.215,.232,.012,.012,.012,brass);s.of('wood');s.rounded(0,1.31,-.185,1.12,.94,.045,.012,0x4a3528);s.of('metal');s.box(0,1.31,-.1600,.86,.70,.006,0x3d4f4d);
  s.of('plain');s.box(-.20,1.33,-.1565,.040,.60,.0006,0x5f7471,-.30);s.box(-.10,1.29,-.1565,.014,.50,.0006,0x5f7471,-.30);
  for(const [i,[x,y]] of [[-.49,1.02],[-.49,1.31],[-.49,1.60],[-.25,1.72],[0,1.72],[.25,1.72],[.49,1.60],[.49,1.31],[.49,1.02]].entries()){s.of('metal');s.cylinder(x,y,-.158,.022,.026,.016,brass,H,0,12);s.of(i===7?'plain':'lamp');s.oval(x,y,-.128,.032,.032,.032,i===7?0x4a463b:0xf6d9a0);}
  s.of('plain');s.lathe(-.44,.763,.02,[[.045,0],[.050,.01],[.050,.055],[.047,.06]],0xb7a48a,undefined,14);s.lathe(-.28,.763,-.05,[[.022,0],[.024,.07],[.010,.09],[.010,.115]],0x6b3a36,undefined,12);s.of('cloth');s.rounded(.30,.775,.04,.30,.022,.20,.008,0xc9bfa6);s.of('wood');s.box(.02,.768,.08,.20,.010,.022,oak,0,.5);s.of();
};
const carpetRoll=s=>{s.of('cloth');s.cylinder(0,.19,0,.19,.19,2.3,0x5a2624,0,H,22);for(const e of [-1,1])for(const r of [.14,.075])s.ring(e*1.151,.19,0,r,.008,0x7a4640,0,H,3);for(const x of [-.6,.6])s.cylinder(x,.19,0,.196,.196,.022,0x9a8a64,0,H,16);s.of();};
const banner=()=>words(1600,150,c=>{c.fillStyle='#8d2f25';c.fillRect(0,0,1600,150);c.fillStyle='rgba(60,14,10,.35)';for(let i=0;i<14;i++)c.fillRect(i*118+20*sin(i*3),0,26+10*(i%3),150);c.strokeStyle='#b99a5a';c.lineWidth=5;c.strokeRect(9,9,1582,132);c.fillStyle='#ecd9a0';c.font='bold 88px serif';c.textAlign='center';c.fillText('青嶺醫療中心　評鑑說明會',800,107);});
const couplet=text=>words(150,600,c=>{c.fillStyle='#7d2a22';c.fillRect(0,0,150,600);c.strokeStyle='#b99a5a';c.lineWidth=4;c.strokeRect(8,8,134,584);c.fillStyle='#ecd9a0';c.font='bold 104px serif';c.textAlign='center';[...text].forEach((k,i)=>c.fillText(k,75,122+i*142));});

/** The boards of the stage and its steps are ground one stands on; nobody walks in below them. */
function standOn(zone,w){
  const flat=(x1,z1,x2,z2,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),new THREE.MeshBasicMaterial({visible:false}));m.rotation.x=-H;m.position.set((x1+x2)/2,y,(z1+z2)/2);m.name='Eighth_StageGround';m.updateWorldMatrix(true,false);w.group.add(m);zone.walkables.push(m);};
  const e=OPEN+.15,f=OPEN+.25,back=HALL[1]+.03,front=WALL+FRONT;
  flat(MID-e,back,MID+e,WALL,UP);flat(MID-f,WALL-.02,MID+f,front,UP);
  for(let i=0;i<3;i++){const y=UP-RISE*(i+1);flat(MID-.75,front+i*TREAD-.01,MID+.75,front+(i+1)*TREAD,y);flat(MID+e+i*TREAD-.01,-15.92,MID+e+(i+1)*TREAD,-14.92,y);}
  for(const [x1,z1,x2,z2] of [[MID-e,back,MID+e,WALL],[MID-f,WALL,MID+f,front]])w.solid((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,.44).raised=UP;
  for(const x of [-.80,.80])w.solid(MID+x,front+1.5*TREAD,.06,3*TREAD,.95);for(const z of [-15.97,-14.87])w.solid(MID+e+1.5*TREAD,z,3*TREAD,.06,.95);
}
const ROWS=9,ROW_Z=i=>-11.5+i*1.08;
export function oldHall(zone){
  const [x1,z1,x2,z2]=HALL;
  addWing(zone,{id:'8f_auditorium',name:'舊禮堂',rect:[...HALL],height:TALL,floor:'floor',dado:DADO,point:[-11,1.7,2.0],
    openings:[{axis:'x',at:3.5,center:-11,width:2.4},{axis:'z',at:HALL_DOOR[0],center:HALL_DOOR[1],width:1.3,hinge:1,sign:{title:'舊禮堂',width:1.35}}],sign:{title:'舊禮堂',width:1.7},
    lamps:[{x:MID,z:-15.05,y:3.30,color:0xffcf98,power:19,reach:11.5},{x:MID,z:-7.9,y:3.85,color:0xf0cf9c,power:40,reach:16},{x:-11.2,z:.4,y:3.5,color:0xffd7a6,power:20,reach:10.5}],
    cells:[[x1-.4,z1-.4,MID,-12.4],[MID,z1-.4,x2+.4,-12.4],[x1-.4,-12.4,MID,z2+.4],[MID,-12.4,x2+.4,z2+.4]],
    furnish(w){
      // The stage. Behind its wall: on the right a corner one can walk into, on the left scenery to the ceiling.
      w.wall(x1,WALL,MID+OPEN,WALL,{gap:[MID,2*OPEN],over:TOP,thick:.2,bare:true});w.wall(MID+OPEN,WALL,x2,WALL,{gap:[-7.86,1.25],thick:.2});
      w.put('hall-stage',stage,MID,WALL,0,{solid:false});standOn(zone,w);
      w.put('stage-steps',stageSteps(),MID,WALL+FRONT,0,{solid:false,name:'Eighth_StageSteps'});w.put('stage-steps-10',stageSteps(1.0),MID+OPEN+.15,-15.42,H,{solid:false,name:'Eighth_StageSteps'});w.put('hall-arch',arch,MID,WALL+.10,0,over('Arch'));w.put('hall-velvet',velvet,MID,WALL-.36,0,over('Velvet'));w.put('hall-backdrop',backdrop,MID,z1+.22,0,over('Backdrop'));
      w.put('hall-screen',screen,MID,-17.35,0,over('Screen'));w.put('hall-panel',panelChairs,MID,-16.55,0,{y:UP,solid:false,name:'Eighth_PanelChairs'});w.put('lectern',K.lectern,MID-4.35,-13.86,0,{y:UP,solid:false});
      w.put('hall-flats',flats,-23.05,z1+.42,0,over('Flats'));w.solid(-23.16,-16.44,3.44,3.86,1.3);
      w.paper(banner(),7.6,.71,MID,4.195,WALL+.215,0);for(const [text,x] of [['視病猶親',-23.16],['守夜如晝',-9.42]])w.paper(couplet(text),.62,2.48,x,2.72,WALL+.108,0);
      w.put('hall-flag-green',flag(0x2f5c54),-22.35,-13.72);
      for(let i=0;i<8;i++)w.solid(MID-3.5+i,-16.55,.46,.46,.9,UP);w.solid(MID-4.35,-13.86,.62,.5,1.15,UP);
      // Eighteen half rows. A few seats have stayed down.
      for(let i=0;i<ROWS;i++)for(const [k,x] of [-19.955,-11.995].entries()){const v=(i*2+k)%4;w.put('hall-seats-'+v,seats(11,v,[[2,7],[6,8],[5],[4,7,10]][v]),x,ROW_Z(i),P);}
      w.put('hall-strips',strips,-19.955,ROW_Z(0),P,over('Strips'));w.put('hall-runner',runner,MID,-5.3,0,{solid:false,name:'Wing_Runner_floor'});
      // West: four tall windows, and what the moon makes of them.
      for(const [i,z] of [-11.4,-7.8,-4.2,-.6].entries()){
        w.paper(nightGlass(),1.5,2.58,x1+.018,2.48,z,H,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put('hall-sash',paneFrame(1.5,2.58),x1+.012,z,H,{y:2.48,solid:false});w.put('hall-cloth',windowCloth,x1+.10,z,H,over('WindowCloth'));
        const light=w.paper(moonlight(),1.35,1.55,-23.98,.012,z+.22,H,{pitch:-H,glow:true,name:'Moonlight'});Object.assign(light.material,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});light.raycast=()=>{};
      }
      for(let i=0;i<5;i++)w.put('hall-beam',s=>{s.of('wood');s.box(0,-.13,0,x2-x1,.26,.24,0x4c3b2d);s.box(0,-.27,0,x2-x1,.03,.30,0x5d4836);s.of();},(x1+x2)/2,-12.1+i*3.55,0,{y:TALL,...over('Beam')});
      const blades=[];for(const [x,z] of [[-20,-8.55],[-12,-8.55],[-20,-3.2],[-12,-3.2]]){w.put('hall-fan',fanMount,x,z,0,{y:TALL,...over('Fan')});const b=w.put('hall-fan-blades',fanBlades,x,z,blades.length,{y:TALL-.80,solid:false,name:'Life_HallFan'});b.userData.moves=true;b.castShadow=false;blades.push(b);}
      for(const [x,z,on] of [[-20,-10.35,0],[-12,-10.35,0],[-20,-6.4,1],[-12,-6.4,0],[-20,.7,0],[-11.2,.7,1]])w.put('hall-pendant-'+on,pendant(!!on),x,z,0,{y:TALL,...over('Pendant')});
      // Behind the last row: where one comes in.
      w.put('film-projector',filmProjector,MID,-1.25,P,{name:'Eighth_Projector',solid:false});w.solid(MID,-1.25,.68,.74,1.75);w.put('coat-rail-5',s=>K.coatRail(s,5),-22.7,2.55,P);w.put('hall-carpet',carpetRoll,-19.4,2.86);w.put('crates',K.crateStack,-24.60,2.80,H);
      w.put('row-hall',s=>K.seatRow(s,4,0x6d3832),-16.35,2.72,P);w.put('plant-tall-hall',K.plantTall('snake',4),-8.0,2.65);w.put('bookcase-hall',s=>K.bookcase(s,1.7,false,27),x2-.20,-.7,-H);
      w.paper(words(520,300,c=>{
        c.fillStyle='#3a3a30';c.font='bold 34px serif';c.fillText('說明會座位表',24,48);
        for(let i=0;i<8;i++){const x=28+(i%4)*120,y=80+Math.floor(i/4)*100;c.strokeStyle='#6d6654';c.lineWidth=3;c.strokeRect(x,y,104,80);c.fillStyle='#b7ab8a';if(i<7)c.fillRect(x+10,y+24,84,30);}
      }),.9,.52,-13.15,1.62,z2-.022,P,{name:'Wing_SeatPlan',data:doc('8F_SEATS','看看門邊的座位表','說明會座位表','第一排八個位子。名條全撕了，留下八塊膠痕。',
        '七塊膠痕發黃，貼過很久。\n\n第八塊是白的。那個位子排了，沒有人知道該貼誰。')});
      for(const [i,z] of [-9.6,-7.2,-4.8].entries())framed({zoneGroup:w.group,interactables:zone.interactables},'heritage-portraits',{x:x2-.012,y:1.95,z,yaw:-H,w:.86,h:.86,cell:[5,2,[1,6,8][i]],name:'Hall_Occasion'});
      // Behind the scenes.
      w.put('dresser',dresser,x2-.26,-16.75,-H,{name:'Eighth_Dresser'});w.put('stool',K.stool,-7.98,-16.55,0,loose);w.put('hall-ropes',ropes,-9.42,WALL-.155,P,over('Ropes'));w.put('crates',K.crateStack,-7.42,-18.08,.06);
      let time=0;w.tick=(dt,{calm=false}={})=>{if(calm)return;time+=dt;blades.forEach((b,i)=>{b.rotation.y=i+(i===2?.05*sin(time*.9):time*[.55,.42,0,.68][i]);});};
    }});
}

// ==== left of the lifts: what is left of the past ===================================================================
const easel=s=>{s.of('wood');for(const e of [-1,1])s.tube([[e*.42,.02,.10],[e*.10,1.86,-.10]],.019,0x6b5238,1);s.tube([[0,.02,-.62],[0,1.80,-.12]],.019,0x6b5238,1);s.box(0,.66,.075,1.02,.045,.09,0x76543b);s.of();};
const portrait=c=>{
  const g=c.createRadialGradient(240,220,20,240,300,360);g?.addColorStop?.(0,'#6d5c44');g?.addColorStop?.(1,'#241d16');c.fillStyle=g||'#4a3e2f';c.fillRect(0,0,480,600);
  c.fillStyle='#1b1a18';c.beginPath();c.moveTo(20,600);c.quadraticCurveTo(60,420,180,392);c.lineTo(300,392);c.quadraticCurveTo(420,420,460,600);c.fill();c.fillStyle='#d2ccb8';c.beginPath();c.moveTo(120,600);c.lineTo(178,404);c.lineTo(240,500);c.lineTo(302,404);c.lineTo(362,600);c.fill();c.fillStyle='#4a2b26';c.fillRect(230,420,20,180);
  c.fillStyle='#b08d6c';c.beginPath();c.ellipse(240,250,82,108,0,0,7);c.fill();c.fillStyle='#2a221c';c.beginPath();c.ellipse(240,168,90,52,0,P,TAU);c.fill();
  // Whoever did this pressed hard, and did not leave out the glasses.
  c.lineCap='round';for(let i=0;i<64;i++){const a=-.6+.05*sin(i*3),x=240+70*sin(i*1.31),y=248+86*cos(i*2.17),l=44+22*((i*7)%5);c.strokeStyle=i%3?'#d9cfb4':'#8e7c60';c.lineWidth=3+i%5;c.beginPath();c.moveTo(x-l*cos(a),y-l*sin(a));c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke();}
};
const leaning=(tone,w=.8,h=1.0)=>s=>{s.of('wood');for(const [x,y,a,b] of [[0,.03,w,.06],[0,h-.03,w,.06],[-w/2+.03,h/2,.06,h],[w/2-.03,h/2,.06,h]])s.rounded(x,y,.004,a,b,.045,.008,tone);s.of('plain');s.box(0,h/2,-.012,w-.08,h-.08,.012,0x3a3128);s.of();};
const veil=s=>{s.of('cloth');s.drape(0,.62,.052,.96,-.60,3.4,.045,0xb9b3a0);s.drape(0,.62,-.052,.94,-.40,3.0,.030,0xa9a390);s.box(0,.63,0,.94,.012,.12,0xc4beab);s.of();};
const plateDrawers=s=>{s.of('wood');s.rounded(0,.70,0,1.10,1.40,.46,.014,walnut);for(let j=0;j<7;j++)for(const e of [-.27,.27]){s.rounded(e,.16+j*.18,.232,.50,.155,.014,.005,oak);s.of('metal');s.box(e,.16+j*.18,.243,.12,.030,.010,brass);s.of('wood');}s.rounded(0,1.42,0,1.16,.035,.50,.010,oak);s.of();};
const placard=(title,body,tone='#17403b')=>words(420,314,c=>{c.fillStyle=tone;c.fillRect(0,0,420,72);c.fillStyle='#ecd9a0';c.font='bold 40px serif';c.fillText(title,22,50,380);c.fillStyle='#3a3a30';c.font='30px serif';body.split('\n').forEach((line,i)=>c.fillText(line,24,128+i*52,376));});
const typewriter=s=>{
  s.of('metal');s.rounded(0,.08,0,.44,.16,.36,.03,0x1d2422);s.of('plain');for(let r=0;r<3;r++)for(let i=0;i<9;i++)s.cylinder(-.16+i*.04,.125+.022*(2-r),.06+r*.045,.014,.014,.014,0xd8ccaa);
  s.of('rubber');s.cylinder(0,.2,-.1,.035,.035,.5,0x2c3532,0,H);s.of('plain');s.box(0,.3,-.12,.3,.2,.006,0xd9d8c9,0,0,-.15);s.box(-.55,.02,.02,.24,.03,.3,0x8d3b30,0,.15);s.of();
};
export function historyRoom(zone){
  addWing(zone,{id:'8f_history',name:'院史館',rect:[-24.89,3.61,-19.11,13.39],shared:['east'],openings:[{axis:'z',at:-19,center:9.5,width:1.3}],sign:{title:'院史館',width:1.35},floor:'floor',dado:DADO,point:[-20.3,1.7,9.5],
    lamps:[{x:-21.6,z:9.4,y:2.5,color:0xffd7a0,power:14,reach:7.5},{x:-22.3,z:5.6,y:2.5,color:0xffd0a0,power:11,reach:6.5}],tubes:[[-22.0,7.6],[-22.0,11.6]],
    furnish(w){
      const plates=doc('8F_PLATES','看看玻璃櫃裡的八塊名牌','玻璃櫃裡的名牌','八塊名牌排成兩排。前七塊的字都被刮掉，刮的人很用力，銅屑還留在絨布上。',
        '第八塊不一樣。它沒有刮痕，從來沒有刻過字。\n\n說明卡寫：「職員七名。另一名，身分不明。」');
      const glass=(x,z,yaw)=>{const pane=w.paper(printed(64,32,c=>{c.fillStyle='#cfe3da18';c.fillRect(0,0,64,32);}),1.46,.56,x+.37*sin(yaw),1.13,z+.37*cos(yaw),yaw,{glow:true,name:'WingPane'});pane.material.transparent=true;pane.material.depthWrite=false;pane.raycast=()=>{};};
      // The plates lie where one comes in, the typewriter behind them, the instruments at the end.
      for(const [x,z,yaw,data] of [[-22.15,9.5,H,{name:'Wing_NamePlates',data:plates}],[-22.15,6.35,H,{}],[-22.0,12.96,P,{}]]){w.put('vitrine',s=>K.vitrine(s,1.5,.75),x,z,yaw,data);glass(x,z,yaw);}
      w.put('exhibit-plates',s=>{s.of('metal');for(let i=0;i<8;i++){const x=-.45+(i%4)*.3,z=i<4?-.13:.13;s.box(x,.016,z,.24,.022,.1,i===7?0x98a49e:0xb69961);if(i<7)for(let k=0;k<4;k++)s.box(x-.06+k*.04,.029,z,.028,.004,.05,0x6d5c36,0,.3*k);}s.of();},-22.15,9.5,H,{y:.856,solid:false});
      w.put('exhibit-typewriter',typewriter,-22.15,6.35,H,{y:.856,solid:false});
      w.put('exhibit-tools',s=>{s.of('metal');s.ring(-.35,.02,0,.13,.012,0x1d2422,H);s.box(-.2,.02,.1,.2,.012,.012,0x1d2422,0,.5);s.cylinder(-.1,.02,.16,.035,.035,.02,0xb9c2bc);s.of('wood');s.box(.2,.05,0,.34,.1,.2,0x4c3527);s.of('metal');for(let i=0;i<5;i++)s.box(.08+i*.06,.11,0,.012,.02,.16,0xb9c2bc);s.of('plain');s.box(.5,.02,.05,.2,.03,.14,0xd8ccaa,0,.2);s.of();},-22.0,12.96,P,{y:.856,solid:false});
      // West wall: that year, on four boards.
      [['夜班人員','一人一塊名牌\n簽到寫全名\n職稱不算'],['跨院天橋','夜間推床過橋\n警衛登記\n人數與姓名'],['評鑑年度','床數三十二\n手冊第三版\n待核'],['那一年的夜班','合照洗了兩張\n一張在走廊\n一張找不到','#3a2a22']].forEach(([t,b,tone],i)=>w.paper(placard(t,b,tone),1.35,1.01,-24.868,1.72,11.35-i*1.62,H));
      w.put('coat-dummy',K.mannequinCoat,-24.25,4.35,.72);w.put('rope-posts',s=>K.ropePost(s,3,.85),-23.52,5.12,.72,over('RopePosts'));w.solid(-23.85,4.7,1.5,1.0,.9);
      w.paper(words(360,150,c=>{c.fillStyle='#3a3a30';c.font='bold 28px serif';c.fillText('夜班醫師制服　1998',18,48);c.font='24px serif';c.fillText('使用人：',18,96);c.fillStyle='#a49a7c';c.fillRect(112,100,220,3);}),.5,.21,-24.868,1.95,4.35,H);
      w.put('plate-drawers',plateDrawers,-21.55,3.88);w.put('card-catalog',K.cardCatalog,-20.05,3.90);
      w.paper(words(520,360,c=>{aged(c,520,360,'#d6caa2');pen(c,'典藏清冊　民國八十七年',260,48,30,'#3a2f22',{align:'center'});['名牌　八塊（展出）','合照　一張（另一張缺）','畫像　七幅　收起','畫像　一幅　蓋上布'].forEach((t,i)=>pen(c,t,36,112+i*52,28,i===3?'#8d3b30':'#38423a'));pen(c,'經手：＿＿＿＿',300,336,26,'#6a5f49');}),.78,.54,-20.75,1.82,3.632,0);
      // What is not shown: seven portraits with their faces to the wall, and the eighth under a cloth.
      w.put('easel',easel,-20.15,12.35,P+.42,{name:'Eighth_Easel'});for(const [i,[z,tone,ww,hh]] of [[12.75,0x6b5238,.8,1.0],[12.05,0x8a6d3c,.7,.9],[11.25,0x4c3527,.95,1.15]].entries()){const f=w.put('leaning-'+i,leaning(tone,ww,hh),-24.72+.05*i,z,H,{solid:false});f.rotation.order='YXZ';f.rotation.x=-.10;}w.solid(-24.7,12.0,.36,2.3,1.0);
      w.put('gallery-seat',s=>{s.of('wood');s.rounded(0,.42,0,1.6,.09,.46,.02,0x76543b);s.of('metal');for(const x of [-.65,.65])s.box(x,.18,0,.08,.36,.4,0x2c3532);s.of();},-19.62,6.4,H);w.put('plant-tall-monstera-3',K.plantTall('monstera',3),-19.72,11.1);
    }});
}

// ==== at the far end of the garden ====================================================================================
/** The glasshouse: its middle, half its length and depth; the door is in the west gable. */
const EAST=Object.freeze([9.4,3.8,20.39,14.19]),HOUSE=Object.freeze({x:17.72,z:11.98,l:2.5,d:1.96,eaves:2.16,ridge:3.0}),DIAL=Object.freeze([12.9,8.0]);
const PAINT=0xa9aa98;
const houseFrame=s=>{
  const {l,d,eaves,ridge}=HOUSE,slope=Math.atan2(ridge-eaves,d),raft=Math.hypot(ridge-eaves,d);
  s.of('plain');for(const e of [-1,1])for(let r=0;r<4;r++)for(let i=0;i<16;i++)s.box(-l+(i+.5+(r%2?.25:-.05))*2*l/16.3,.07+r*.13,e*d,2*l/16.3-.012,.118,.115,[0x6d5a4b,0x755f4e,0x665446][(i*2+r)%3]);
  for(const e of [-1,1])for(let r=0;r<4;r++)for(let i=0;i<12;i++){const z=-d+(i+.5)*2*d/12;if(e<0&&abs(z)<.64)continue;s.box(e*l,.07+r*.13,z,.115,.118,2*d/12-.012,[0x6d5a4b,0x755f4e,0x665446][(i+r)%3]);}
  s.of('paint');for(const e of [-1,1]){s.box(0,.565,e*d,2*l+.16,.045,.17,PAINT);s.box(0,eaves,e*d,2*l+.16,.060,.10,PAINT);for(let i=0;i<=8;i++){const x=-l+i*l/4;s.box(x,(eaves+.58)/2,e*d,i%4?.028:.075,eaves-.58,i%4?.045:.085,PAINT);s.box(x,(eaves+ridge)/2,e*d/2,i%4?.026:.055,i%4?.040:.055,raft,PAINT,0,0,e*slope);}s.box(0,1.38,e*d,2*l,.026,.040,PAINT);}
  s.box(0,ridge+.02,0,2*l+.16,.075,.075,PAINT);
  for(const e of [-1,1]){const bars=e<0?[-1.96,-1.3,-.64,.64,1.3,1.96]:[-1.96,-1.3,-.65,0,.65,1.3,1.96];for(const z of bars){const top=ridge-abs(z)/d*(ridge-eaves);s.box(e*l,(top+(e<0&&abs(z)<.7?0:.58))/2,z,.050,top-(e<0&&abs(z)<.7?0:.58),abs(z)===.64?.070:.034,PAINT);}
    if(e<0){for(const q of [-1,1]){s.box(-l,.565,q*1.30,.17,.045,1.32,PAINT);s.box(-l,1.38,q*1.30,.040,.026,1.32,PAINT);}s.box(-l,2.10,0,.060,.070,1.34,PAINT);}else{s.box(l,.565,0,.17,.045,2*d,PAINT);s.box(l,1.38,0,.040,.026,2*d,PAINT);}s.box(e*l,eaves,0,.050,.040,2*d,PAINT);}
  // A pane has been mended with a board, one light in the roof stands open.
  s.of('wood');s.box(1.56,1.78,d+.028,.58,.70,.016,0x7d6344);for(const y of [1.56,2.0])s.box(1.56,y,d+.040,.62,.05,.014,0x6b5238);s.of('metal');s.tube([[-1.25,2.62,-.92],[-1.25,2.86,-1.02]],.008,iron,2);s.of();
};
let glazing;
function houseGlass(){
  if(glazing)return glazing;
  const {l,d,eaves,ridge}=HOUSE,at=[],quad=(a,b,c,e)=>at.push(...a,...b,...c,...a,...c,...e),low=.59;
  for(const e of [-1,1]){quad([-l,low,e*d],[l,low,e*d],[l,eaves,e*d],[-l,eaves,e*d]);quad([-l,eaves,e*d],[l,eaves,e*d],[l,ridge,0],[-l,ridge,0]);}
  quad([l,low,-d],[l,low,d],[l,eaves,d],[l,eaves,-d]);for(const q of [-1,1])quad([-l,low,q*.64],[-l,low,q*d],[-l,eaves,q*d],[-l,eaves,q*.64]);for(const e of [-1,1])at.push(e*l,eaves,-d,e*l,eaves,d,e*l,ridge,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.computeVertexNormals();g.userData.sharedAsset=true;return glazing=g;
}
const petal=()=>leafShape(3,[-1,0,1],(t,u)=>[u*.44*lens(min(1,t*.94+.06),.55),.09*abs(u)-.24*t*t,t]);
/** 蝴蝶蘭: broad leaves over the rim, one stalk that bows, moths along it. */
const orchid=(s,x,y,z,seed,tone,lip=0xb4532f)=>{
  s.of('leaf');for(let i=0;i<5;i++)s.blade(x,y,z,.20+.06*rnd(seed+i),.075,i*2.4+seed,.35+.25*rnd(i*3+seed),.60,i%2?0x47673f:0x3b5938,4);
  const a=seed*2.1,top=[x+.08*sin(a),y+.42,z+.08*cos(a)],tip=[x+.27*sin(a),y+.30,z+.27*cos(a)];s.tube([[x,y,z],[x+.01*sin(a),y+.28,z+.01*cos(a)],top,tip],.0050,0x5f6b3c,9);
  for(let k=0;k<5;k++){const t=k/4,q=[mix(top[0],tip[0],t),mix(top[1],tip[1],t*t)+.012-.03*t,mix(top[2],tip[2],t)],f=a+.5*(k%2?1:-1);for(let j=0;j<5;j++)s.form('orchid-petal',petal,q[0],q[1],q[2],f,H*.94,0,(j===0||j===2||j===3?.042:.052)*(1-.12*t),tone,(u,h,d)=>1.08-.22*d,undefined,j*TAU/5);s.of('plain');s.oval(q[0]+.012*sin(f),q[1],q[2]+.012*cos(f),.008,.010,.008,lip);s.of('leaf');}
  s.of();
};
const POTS=[0x7c5138,0x86583e,0x744a33,0x8f8d7e];
const pot=(s,x,y,z,r,c)=>{s.of('paint');s.lathe(x,y,z,[[r*.66,0],[r*.70,.01],[r*.95,r*1.15],[r*1.05,r*1.2],[r*1.05,r*1.45],[r*.88,r*1.45]],c,undefined,11);s.of('rubber');s.cylinder(x,y+r*1.2,z,r*.88,r*.88,.02,GREEN.soil,0,0,8);s.of();};
/** A slatted bench along the glass with what grows on it. The eighth pot is empty and has a clean label. */
const staging=side=>s=>{
  s.of('wood');for(let i=0;i<5;i++)s.box(0,.76,-.23+i*.115,4.30,.022,.092,i%2?0x7d6344:0x6b5238);for(const x of [-2.05,-.70,.70,2.05])for(const z of [-.20,.20])s.box(x,.37,z,.05,.74,.05,0x5f4931);for(const z of [-.20,.20])s.box(0,.20,z,4.15,.05,.03,0x5f4931);for(let i=0;i<3;i++)s.box(0,.235,-.15+i*.15,4.20,.018,.12,0x6b5238);
  for(let i=0;i<8;i++){
    const x=-1.90+i*.54,z=.04*sin(i*3+side),r=.085+.012*(i%3),bare=side>0&&i===7;pot(s,x,.772,z,r,POTS[(i*3+side+4)%4]);const top=.772+r*1.35;
    if(bare){s.of('plain');s.box(x+.02,top+.06,z+.05,.055,.075,.003,0xe4e2d8,0,.15);}
    else if((i+side)%3===0){s.of('leaf');for(let k=0;k<13;k++)s.blade(x,top,z,.20+.05*rnd(k+i),.026,k*2.4+i,.55+.5*rnd(k*3),.65,k%3?0x4c6b45:0x5d7848,3);}
    else orchid(s,x,top,z,i+side*3+4,[0xe6dfe4,0xcf9db4,0xb06a92,0xe9e3cf][(i*2+side+4)%4],i%2?0xb4532f:0xc9a03c);
    s.of('plain');if(!bare)s.box(x-.03,top+.03,z+r*.7,.030,.055,.002,0xc9c2a8,0,.2);
  }
  s.of('paint');for(let i=0;i<5;i++)s.lathe(-1.6+i*.75,.246,.02,[[.07,0],[.09,.11],[.095,.115],[.095,.135],[.085,.135]],POTS[(i+1)%4],undefined,10);s.of();
};
const houseLamp=s=>{s.of('metal');s.cylinder(0,.18,0,.005,.005,.40,iron,0,0,5);s.lathe(0,-.06,0,[[.15,0],[.13,.03],[.045,.09],[0,.10]],0x33433f,undefined,16);s.of('lamp');s.oval(0,-.075,0,.042,.050,.042,0xf6d494);s.of();};
const strawHat=s=>{s.of('cloth');s.lathe(0,0,0,[[.235,0],[.24,.008],[.12,.030],[.105,.045],[.095,.115],[.055,.135],[0,.138]],0xb59b62,(x,y,z)=>.84+.16*sin(Math.atan2(z,x)*26+y*180),26);s.ring(0,.052,0,.108,.008,0x5a2f2a,H,0,4);s.of();};
/** It has no hour for the night: the lines run from six to six. */
const sundial=s=>{
  s.of('plain');s.box(0,.06,0,.62,.12,.62,0x73776f);s.lathe(0,.12,0,[[.22,0],[.235,.03],[.15,.10],[.12,.30],[.115,.52],[.15,.66],[.235,.72],[.25,.76],[0,.765]],0x80847a,undefined,8);
  s.of('metal');s.cylinder(0,.896,0,.228,.228,.020,0x8a7440,0,0,32);s.ring(0,.907,0,.208,.004,0x5f4f2c,H,0,4);for(let i=0;i<13;i++){const a=(i-6)*.262;s.box(sin(a)*.178,.9068,-cos(a)*.178,.006,.002,i%3?.030:.050,0x2f281c,0,-a);}s.shell(0,.905,0,[[-.13,0],[.10,0],[-.13,.140]],.008,0x9c8450);s.of();
};
const cobbles=s=>{s.of('plain');for(const [k,r] of [.42,.66,.90,1.14].entries()){const n=round(r*TAU/.235);for(let i=0;i<n;i++){const a=(i+k*.5)*TAU/n;s.box(sin(a)*r,.008+.003*rnd(i+k*9),cos(a)*r,.205,.016,.215,[0x7b7f77,0x6b6a60,0x84857a,0x757b7c][(i*3+k)%4],0,a);}}s.of('rubber');s.cylinder(0,.002,0,1.27,1.27,.004,0x2d3428,0,0,40);s.of();};
/** An arch over the way, for something to climb on. */
const arbour=s=>{
  s.of('wood');for(const x of [-1.2,1.2])for(const z of [-.36,.36])s.box(x,1.16,z,.085,2.32,.085,0x5f4a34);for(const z of [-.36,.36]){s.box(0,2.36,z,2.96,.11,.05,0x614c35);for(const e of [-1,1])s.box(e*1.0,2.16,z,.06,.46,.05,0x614c35,e*.75);}for(let i=0;i<8;i++)s.box(-1.33+i*.38,2.44,0,.045,.06,1.02,i%3?0x6a543b:0x5d4832);
  for(const x of [-1.2,1.2])for(let i=0;i<4;i++)s.box(x,.45+i*.46,0,.022,.022,.66,0x6a543b);s.tube([[1.26,.02,.40],[1.24,.9,.30],[1.27,1.7,.38],[1.12,2.40,.20],[.2,2.50,-.10],[-.9,2.48,.12]],.020,0x5a4836,16);s.of();
};
let green;
function eastGreen(){
  if(!green){
    const g=new G.Growth(),T=G.TONES;
    // Two long beds: towards the bridge tall and blue, along the valley low and red.
    const plant=(list,x0,z,y=.335)=>list.forEach(([dx,dz,draw])=>draw(g,x0+dx,y,z+dz));
    plant([[-2.35,0,(q,...p)=>G.agapanthus(q,...p,.56,12,T.blue)],[-1.85,.04,(q,...p)=>G.hydrangea(q,...p,.33,13,[T.blue,T.sky,T.violet])],[-1.20,-.04,(q,...p)=>G.iris(q,...p,.60,14,3)],[-.62,.02,(q,...p)=>G.hydrangea(q,...p,.31,15,[T.violet,T.pale,T.sky])],[-.05,-.02,(q,...p)=>G.agapanthus(q,...p,.58,16,T.violet)],[.55,.03,(q,...p)=>G.hydrangea(q,...p,.34,17,[T.blue,T.violet])],[1.15,-.05,(q,...p)=>G.iris(q,...p,.56,18,2)],[1.70,.02,(q,...p)=>G.fern(q,...p,.34,19)],[2.28,0,(q,...p)=>G.agapanthus(q,...p,.52,20,T.pale)]],15.0,4.18);
    plant([[-1.95,0,(q,...p)=>G.azalea(q,...p,.27,21,T.deep)],[-1.35,.03,(q,...p)=>G.nestFern(q,...p,.40,22)],[-.72,-.02,(q,...p)=>G.azalea(q,...p,.28,23,T.rose)],[-.10,.02,(q,...p)=>G.snake(q,...p,.62,24,12)],[.50,0,(q,...p)=>G.azalea(q,...p,.27,25,T.salmon)],[1.12,.02,(q,...p)=>G.fern(q,...p,.34,26)],[1.72,-.02,(q,...p)=>G.azalea(q,...p,.28,27,T.rose)]],12.1,13.84);
    for(const [x0,z,yaw,w] of [[15.0,4.18,0,5.2],[12.1,13.84,P,4.5]])for(let i=0;i<round(w*2.4);i++){G.trail(g,x0+(rnd(i*11+w)-.5)*(w-.3),.372,z+(yaw?-1:1)*.322,yaw,.14+.24*rnd(i*9+w)**1.6,i+round(w*7));if(i%2)G.mat(g,x0+(rnd(i*3+w)-.5)*(w-.4),.342,z+(rnd(i*5)-.5)*.3,.22,i+50);}
    // Four low hedges round the dial, with ways between them.
    for(let q=0;q<4;q++)for(let i=0;i<3;i++){const a=H/2+q*H+(i-1)*.24;G.azalea(g,DIAL[0]+sin(a)*1.95,.05,DIAL[1]+cos(a)*1.95,.215,q*3+i+31,[T.cream,T.rose,T.cream][i],.8);}
    // The second frangipani, and what it has dropped.
    const [tx,tz]=TREE;tree().ends.forEach(([x,h,z],k)=>G.plumeria(g,tx+z,h-.005,tz-x,k*3+2,k%3===2?0:5+k%3));for(let i=0;i<12;i++){const a=i*2.4,r=.40*Math.sqrt((i+.4)/12);G.mat(g,tx+sin(a)*r,.232+.004*(i%4),tz+cos(a)*r,.20,i+90,i%4===3);}
    for(let i=0;i<22;i++){const a=i*2.4,r=.70+1.2*rnd(i);G.litter(g,tx+sin(a)*r,.036+.002*(i%5),tz+cos(a)*r,i+3);}
    // The arch.
    for(let i=0;i<78;i++){const u=rnd(i*3+5),t=u*4.9,side=t<1.7?1:t<3.7?0:-1,z=(rnd(i*5+1)-.5)*.86;const [x,y]=side>0?[1.26,.7+t]:side?[-1.26,2.42-(t-3.7)*.95]:[1.25-(t-1.7)*1.25,2.50+.06*rnd(i)];if(side<0&&i%2)continue;G.bougain(g,ARCH[0]+z,y,ARCH[1]-x,side?(side>0?P:0):rnd(i*7)*TAU,i+700,{flowers:.62,size:.86,hang:side?.25:0});}
    // Moss in the joints, tufts along the parapets.
    for(let i=0;i<26;i++){const x=mix(EAST[0]+.4,EAST[2]-.5,rnd(i*3+7)),z=mix(EAST[1]+.9,EAST[3]-1.0,rnd(i*5+3));if(bare(x,z))continue;G.mat(g,x,.029,z,.16+.18*rnd(i*9),i+600,i%4>0);}
    for(let i=0;i<40;i++){const n=i<22;G.grass(g,n?EAST[2]-.12-.10*rnd(i):EAST[0]+.6+rnd(i)*5.4,.02,n?5.2+rnd(i*3)*4.4:EAST[1]+.12+.1*rnd(i),.13+.10*rnd(i*7),i+300,i%7===3?'straw':'grass');}
    green=g.mesh('Wing_over_EastGreenery').geometry;green.userData.sharedAsset=true;
  }
  const m=new THREE.Mesh(green,G.leafMaterial());m.name='Wing_over_EastGreenery';m.castShadow=m.receiveShadow=true;m.raycast=()=>{};return m;
}
const TREE=Object.freeze([17.25,7.15]),ARCH=Object.freeze([9.95,12.17]);
/** No flagstones under the glass and round the dial. */
const bare=(x,z)=>abs(x-HOUSE.x)<HOUSE.l+.05&&abs(z-HOUSE.z)<HOUSE.d+.05||Math.hypot(x-DIAL[0],z-DIAL[1])<1.24;
/** Breath on the inside of the panes beside the door. */
const fog=()=>printed(256,288,c=>{c.clearRect(0,0,256,288);const g=c.createLinearGradient(0,0,0,288);for(const [t,a] of [[0,.10],[.3,.46],[.8,.58],[1,.34]])g?.addColorStop?.(t,`rgba(196,212,204,${a})`);c.fillStyle=g||'rgba(196,212,204,.4)';c.fillRect(0,0,256,288);for(let i=0;i<40;i++){const x=(i*67)%256,y=(i*41)%190,l=18+(i*23)%80;c.strokeStyle='rgba(30,46,44,.22)';c.lineWidth=1.4+i%3*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+2*sin(i),y+l);c.stroke();}});
export function glasshouse(zone){
  const [x1,z1,x2,z2]=EAST,{x,z,l,d}=HOUSE;
  addWing(zone,{id:'8f_glasshouse',name:'玻璃溫室',parent:'8f_garden',under:'8f_garden',rect:[...EAST],free:['west'],parapet:['north','east','south'],through:[-19.1,3.5,20.6,14.4],mass:[[-4,-12.4,41,-7.6]],dado:null,
    openings:[{axis:'z',at:x1,center:12.17,width:2.6}],point:[11.2,1.7,12.17],borrow:['8f_auditorium','8f_auditorium'],
    lamps:[{x:x-.1,z:z-.1,y:2.35,color:0xffd49a,power:15,reach:7},{x:13.2,z:7.0,y:3.1,color:0xa9c6e6,power:15,reach:10.5}],cells:[[x1-.3,z1-.3,14.9,z2+.3],[14.9,z1-.3,x2+.3,z2+.3]],
    furnish(w){
      const flat=name=>({solid:false,name:`Wing_${name}_floor`}),cx=(x1+x2)/2,cz=(z1+z2)/2;
      w.put('east-paving',paving(EAST,bare),cx,cz,0,flat('EastPaving'));w.put('dial-cobbles',cobbles,...DIAL,0,flat('Cobbles'));w.put('sundial',sundial,...DIAL,0,{name:'Eighth_Sundial'});
      for(let q=0;q<4;q++){const a=H/2+q*H;w.put('hedge-soil',s=>{s.of('rubber');for(let i=0;i<5;i++){const b=(i-2)*.145;s.box(sin(b)*1.95,.022,cos(b)*1.95-1.95,.31,.040,.34,GREEN.soil,0,b);}s.of();},DIAL[0]+sin(a)*1.95,DIAL[1]+cos(a)*1.95,a,over('HedgeSoil'));for(let i=0;i<3;i++){const b=a+(i-1)*.24;w.solid(DIAL[0]+sin(b)*1.95,DIAL[1]+cos(b)*1.95,.34,.34,.42);}}
      w.put('garden-bed-5.2-0.6',bed(5.2,.6,.36),15.0,4.16,0,{name:'Wing_Bed'});w.put('garden-bed-4.5-0.6',bed(4.5,.6,.36),12.1,13.86,P,{name:'Wing_Bed'});
      w.put('garden-ring-6',ringBed(.60,.26),...TREE,0,{name:'Wing_TreeBed'});w.put('garden-frangipani',tree().wood,...TREE,H,over('Frangipani'));w.put('arbour',arbour,...ARCH,H,over('Arbour'));for(const e of [-1.2,1.2])w.solid(ARCH[0],ARCH[1]+e,.86,.14,2.3);
      w.group.add(eastGreen());
      passageOutside(w);
      // The glasshouse, and what stands in it.
      w.put('glasshouse-frame',houseFrame,x,z,0,over('Glasshouse'));const pane=w.materials.glass.clone();Object.assign(pane,{side:THREE.DoubleSide,transparent:true,opacity:.13,depthWrite:false});
      const glass=new THREE.Mesh(houseGlass(),pane);glass.position.set(x,0,z);glass.name='WingPane';glass.raycast=()=>{};w.group.add(glass);
      for(const e of [-1,1]){w.solid(x,z+e*d,2*l+.12,.13,2.4);w.solid(x-l,z+e*1.30,.13,1.36,2.4);}w.solid(x+l,z,.13,2*d,2.4);
      w.put('house-floor',s=>{s.of('plain');for(let i=0;i<10;i++)for(let j=0;j<8;j++)s.box(-l+(i+.5)*l/5,.006,-d+(j+.5)*d/4,l/5-.014,.012,d/4-.014,[0x6d5a4b,0x755f4e,0x7a6553][(i*3+j*5)%3]);s.of();},x,z,0,flat('House'));
      for(const e of [-1,1])w.put('staging-'+e,staging(e),x+.14,z+e*(d-.36),e<0?0:P,{name:'Wing_Staging'});
      w.put('house-lamp',houseLamp,x-.1,z,0,{y:2.48,...over('HouseLamp')});w.put('chair-garden',s=>K.chair(s,0x6b7a62),x+l-.42,z+.06,-H);w.put('straw-hat',strawHat,x+l-.44,z+.06,.3,{y:.455,...over('StrawHat')});w.put('watering-can',wateringCan,x-.9,z-1.02,.5,loose);
      const breath=w.paper(fog(),1.22,1.46,x-l-.030,1.32,z-1.30,-H,{glow:true,name:'Wing_FogPane'});Object.assign(breath.material,{transparent:true,depthWrite:false});breath.material.color.setHex(0x55625d);
      w.put('telescope',K.telescope,19.72,6.05,H,{name:'Eighth_Telescope'});w.put('garden-bench',A.gardenBench,19.95,8.35,-H);w.put('garden-bench',A.gardenBench,10.0,6.4,H);
      for(const [a,b] of [[10.05,4.85],[14.85,9.35],[19.85,4.45]])w.put('garden-lantern',lantern,a,b);
    }});
}

// ==== what answers (RoomMoments.js) ====================================================================================
/** Where a face was: scraped away, like the ones in the photograph outside. */
const scrapedFace=()=>printed(256,320,c=>{
  c.clearRect(0,0,256,320);const g=c.createRadialGradient(128,160,40,128,160,150);g?.addColorStop?.(0,'#8d7a5f');g?.addColorStop?.(.62,'#7f6c53');g?.addColorStop?.(.86,'rgba(112,94,72,.74)');g?.addColorStop?.(1,'rgba(112,94,72,0)');c.fillStyle=g||'#b9ad92';c.beginPath();c.ellipse(128,160,122,154,0,0,TAU);c.fill();
  c.lineCap='round';for(let i=0;i<150;i++){const a=-.85+.35*sin(i*2.7),x=128+82*sin(i*1.31),y=160+116*cos(i*2.17),l=16+20*((i*7)%5)/4;c.strokeStyle=['rgba(214,200,170,.62)','rgba(52,36,26,.85)','rgba(168,148,116,.7)','rgba(34,22,16,.85)'][i%4];c.lineWidth=1.6+(i*3)%5;c.beginPath();c.moveTo(x-l*cos(a),y-l*sin(a));c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke();}
  for(const e of [-1,1]){const h=c.createRadialGradient(128+e*46,128,2,128+e*46,128,26);h?.addColorStop?.(0,'rgba(24,16,12,.92)');h?.addColorStop?.(1,'rgba(40,28,20,0)');c.fillStyle=h||'rgba(30,20,16,.6)';c.fillRect(128+e*46-26,102,52,52);}
});
/** The eighth, on the stage: he watches the screen, his back to the seats. Whoever goes up and round him is looked at by
    a face that has been scraped away; the plate on his white coat is blank. His model is brought when he is wanted. */
function eighthOne(zone,parent,x,y,z){
  const root=new THREE.Group();root.name='Moment_film-eighth';root.position.set(x,y,z);root.userData.moves=true;root.visible=false;parent.add(root);const rig=buildEquipmentAttendant(root);let person=null,last=0;
  const body=new THREE.Box3(new THREE.Vector3(x-.24,y,z-.22),new THREE.Vector3(x+.24,y+1.75,z+.22));
  const patch=back=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,26,20,H-1.12,2.24,.46,2.18),new THREE.MeshStandardMaterial({map:scrapedFace(),transparent:true,roughness:.9,emissive:0xffffff,emissiveIntensity:.05}));m.material.emissiveMap=m.material.map;
    m.name='Eighth_ScrapedFace';m.scale.set(.079,.112,.106);m.position.set(0,.018,back*.022);if(back<0)m.rotation.y=P;m.raycast=()=>{};m.renderOrder=2;return m;
  };
  rig.head.add(patch(-1));root.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});
  // The figure looks along its own -Z, and that is where the screen is.
  const before=eye=>!!eye&&eye.y>y+1.4&&eye.z<z-.30&&Math.hypot(eye.x-x,eye.z-z)<3.2;
  return {root,before,
    show(on,t,eye){
      root.visible=on;const i=zone.colliders.indexOf(body);if(on&&i<0)zone.colliders.push(body);if(!on&&i>=0)zone.colliders.splice(i,1);
      if(!on){last=t;rig.head.rotation.set(0,0,0);return;}
      person??=dressAs(root,rig,'person-second',{glow:.26,onReady:model=>model.getObjectByName('Head')?.add(patch(1))});
      const dt=Math.max(0,Math.min(.1,t-last)),want=before(eye)?Math.max(-1.05,min(1.05,Math.atan2(x-eye.x,z-eye.z))):0;last=t;
      rig.head.rotation.y+=(want-rig.head.rotation.y)*min(1,dt*2.6);rig.head.rotation.x=.06*(1-min(1,abs(rig.head.rotation.y)*2));person.wear(dt,{lids:0});
    }};
}
let shaft;
/** The light on its way to the screen: bright at the lens, gone where it arrives. */
function lightShaft([x,y,z],[tx,ty,tz],w,h){
  if(!shaft){const near=[[-.02,-.015],[.02,-.015],[.02,.015],[-.02,.015]],far=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],at=[],tone=[];for(let i=0;i<4;i++){const j=(i+1)%4,p=q=>[q[0],q[1],0],r=q=>[tx-x+q[0],ty-y+q[1],tz-z];for(const [v,k] of [[p(near[i]),1],[p(near[j]),1],[r(far[j]),0],[p(near[i]),1],[r(far[j]),0],[r(far[i]),0]]){at.push(...v);tone.push(.050*k+.004,.045*k+.0035,.034*k+.0025);}}
    shaft=new THREE.BufferGeometry();shaft.setAttribute('position',new THREE.Float32BufferAttribute(at,3));shaft.setAttribute('color',new THREE.Float32BufferAttribute(tone,3));shaft.userData.sharedAsset=true;}
  const m=new THREE.Mesh(shaft,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);m.name='Moment_LightShaft';m.raycast=()=>{};m.visible=false;m.renderOrder=4;return m;
}
const person=(c,x,y,k,{face=false,tone='#171411'}={})=>{ // one of those in the film, k high
  c.fillStyle=tone;c.beginPath();c.moveTo(x-k*.17,y);c.lineTo(x-k*.15,y-k*.52);c.quadraticCurveTo(x-k*.15,y-k*.74,x,y-k*.77);c.quadraticCurveTo(x+k*.15,y-k*.74,x+k*.15,y-k*.52);c.lineTo(x+k*.17,y);c.fill();
  c.beginPath();c.ellipse(x,y-k*.87,k*.075,k*.10,0,0,7);c.fill();if(face){c.fillStyle='#d8cfb4';c.beginPath();c.ellipse(x,y-k*.865,k*.052,k*.074,0,0,7);c.fill();c.fillStyle='#171411';for(const e of [-1,1]){c.beginPath();c.arc(x+e*k*.020,y-k*.875,k*.009,0,7);c.fill();}}
};
const film=eight=>c=>{
  const g=c.createRadialGradient(320,170,30,320,180,380);g?.addColorStop?.(0,'#d9cfae');g?.addColorStop?.(.7,'#9c9072');g?.addColorStop?.(1,'#4b4433');c.fillStyle=g||'#b0a582';c.fillRect(0,0,640,368);
  // A corridor, a swing door at its end.
  c.fillStyle='#7c7259';c.beginPath();c.moveTo(0,0);c.lineTo(238,96);c.lineTo(238,268);c.lineTo(0,368);c.fill();c.beginPath();c.moveTo(640,0);c.lineTo(402,96);c.lineTo(402,268);c.lineTo(640,368);c.fill();c.fillStyle='#5f573f';c.fillRect(238,96,164,172);c.fillStyle='#e8dfc0';c.fillRect(252,118,66,150);c.fillRect(322,118,66,150);c.fillStyle='#5f573f';for(const x of [285,355]){c.beginPath();c.arc(x,160,13,0,7);c.fill();}
  for(let i=0;i<7;i++)person(c,146+i*48,300-i*4+(i%2)*3,150-i*7);if(eight)person(c,522,330,176,{face:true});
  for(let i=0;i<46;i++){c.fillStyle=i%3?'rgba(30,24,16,.32)':'rgba(240,232,206,.40)';c.fillRect((i*97)%640,(i*53)%368,i%7?1.4:2.4,8+(i*31)%70);}c.fillStyle='rgba(20,16,10,.8)';for(const x of [0,628])c.fillRect(x,0,12,368);
};
/** The stage behind one's back, as the dressing mirror has it: eight chairs, and nobody missing. turned: the last of
    them has come round. */
const eightSeated=turned=>c=>{
  c.fillStyle='#0c1211';c.fillRect(0,0,688,560);const g=c.createRadialGradient(330,150,20,330,230,420);g?.addColorStop?.(0,'#6a5334');g?.addColorStop?.(1,'#10181a');c.fillStyle=g||'#3a3325';c.fillRect(0,0,688,560);
  for(let i=0;i<24;i++){c.fillStyle=i%2?'rgba(20,34,32,.72)':'rgba(34,54,50,.62)';c.fillRect(i*29,0,29,404);}c.fillStyle='#4a3524';c.fillRect(0,404,688,156);for(let i=0;i<6;i++){c.fillStyle='rgba(16,10,6,.35)';c.fillRect(0,412+i*i*5,688,2);}
  for(let i=0;i<8;i++){
    const x=60+i*81,y=430+3*sin(i*2),k=1-.012*i,back=i===7&&!turned,lean=2.5*sin(i*3+1);c.save();c.translate(x,y);c.scale(k,k);
    // The chair, the legs, a coat that comes to the knees.
    c.fillStyle='#24180f';for(const e of [-1,1]){c.fillRect(e*25-3,-150,6,190);}c.fillRect(-28,-150,56,12);c.fillStyle='#11100e';for(const e of [-1,1]){c.fillRect(e*12-8,-6,16,50);c.fillRect(e*13-10,40,20,8);}
    c.fillStyle='#a9aa9c';c.beginPath();c.moveTo(-29,8);c.lineTo(-31,-70);c.quadraticCurveTo(-30,-104,-10,-110);c.lineTo(10,-110);c.quadraticCurveTo(30,-104,31,-70);c.lineTo(29,8);c.fill();c.fillStyle='rgba(20,26,24,.34)';for(const e of [-1,1]){c.beginPath();c.moveTo(e*22,-88);c.lineTo(e*19,-24);c.lineTo(e*4,-14);c.lineTo(e*5,-20);c.lineTo(e*15,-32);c.fill();}
    if(!back){c.fillStyle='#22282a';c.beginPath();c.moveTo(-9,-110);c.lineTo(9,-110);c.lineTo(0,-62);c.fill();c.fillStyle='#5b2a26';c.fillRect(-2,-104,4,34);c.fillStyle='#7f6a55';for(const e of [-1,1]){c.beginPath();c.ellipse(e*9,-14,8,6,0,0,7);c.fill();}}
    c.translate(lean,0);c.fillStyle='#6d5a49';c.fillRect(-6,-122,12,16);
    c.fillStyle=back?'#120f0d':i===7?'#d9d5c4':'#7a6552';c.beginPath();c.ellipse(0,-137,15,19.5,0,0,7);c.fill();
    if(!back){c.fillStyle='#120f0d';c.beginPath();c.ellipse(0,-146,16.5,14,0,P,TAU);c.fill();if(i===7){for(const e of [-1,1]){c.beginPath();c.ellipse(e*5.6,-137,2.6,3.4,0,0,7);c.fill();}}else{const s=c.createLinearGradient(0,-150,0,-120);s?.addColorStop?.(0,'rgba(10,10,9,.95)');s?.addColorStop?.(1,'rgba(10,10,9,.35)');c.fillStyle=s||'rgba(10,10,9,.6)';c.beginPath();c.ellipse(0,-136,14,18,0,0,7);c.fill();}}
    c.restore();
  }
};
const handprint=c=>{c.fillStyle='rgba(16,28,27,.86)';c.beginPath();c.ellipse(64,92,25,28,0,0,7);c.fill();c.lineCap='round';c.strokeStyle='rgba(16,28,27,.86)';for(const [x,y,l,a,w] of [[44,68,34,-.30,12],[57,62,42,-.08,12.5],[71,62,40,.10,12.5],[84,69,31,.28,11],[38,96,26,-1.05,13]]){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*sin(a),y-l*cos(a));c.stroke();}c.strokeStyle='rgba(16,28,27,.55)';c.lineWidth=3;for(const [x,l] of [[52,30],[70,22]]){c.beginPath();c.moveTo(x,116);c.lineTo(x+1,118+l);c.stroke();}};

export const eighthMoments=({piece,glow,lit,ramp,swell},S)=>({
  '8f_auditorium'(w,m){
    const desk=w.group.getObjectByName('Wing_lectern');
    if(desk){
      const lamp=glow(desk,'lectern-lamp',48,48,c=>{const g=c.createRadialGradient(24,24,2,24,24,23);g?.addColorStop?.(0,'#ff9a78');g?.addColorStop?.(.3,'#e0452c');g?.addColorStop?.(1,'rgba(160,30,20,0)');c.fillStyle=g||'#e0452c';c.fillRect(0,0,48,48);},.15,.15,.22,1.40,-.125);
      m.add(desk,{id:'HALL_MICROPHONE',label:'試一下麥克風',long:6.8,hold:2.4,when:2.0,say:['喇叭嗡了一聲，念出七個名字。念到第八個，只剩雜音。','又念了一次，還是停在第七個。台下第八張椅子是空的。'],sound:(s,p)=>S.staticSound(s,p,3.4),play:t=>lit(lamp,(.7+.3*sin(t*9))*swell(t,.1,.3,5.6,6.6))});
    }
    // The reel is still in it. What it shows depends on how often one has watched.
    const machine=w.group.getObjectByName('Eighth_Projector');
    if(machine){
      const wheels=[[.098,1.62,.24],[.098,1.34,-.42]].map(p=>piece(machine,'film-reel',reel,...p)),eye=[MID,1.16,-1.25-.28],shine=lightShaft(eye,[MID,2.42,-17.34],4.05,2.30);for(const q of wheels)q.rotation.y=H;w.group.add(shine);
      const pictures=[true,false].map(k=>glow(w.group,'film-'+(k?'eight':'seven'),640,368,film(k),4.06,2.33,MID,2.42,-17.338)),eighth=eighthOne(m.zone,m.zone.zoneGroup,MID+.10,UP,-14.95);
      const flicker=t=>.90+.10*sin(t*43)*sin(t*29+1);
      const run=(t,long)=>{wheels.forEach((q,i)=>{q.rotation.z=t<=0||t>=long?0:(i?1.7:2.3)*t;});};
      const light=(on,t,eight)=>{shine.visible=on>.01;shine.material.opacity=on*flicker(t);lit(pictures[0],eight?on*flicker(t):0);lit(pictures[1],eight?0:on*flicker(t));};
      m.add(machine,{id:'HALL_PROJECTOR',label:'碰一下放映機',long:14.5,hold:8,when:4.4,say:['又放了一遍。八個人走向開刀房，最後一個回頭看我。','這次片子裡只有七個人。第八個站在台上，背對著我。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,11.5);},
        play:(t,n)=>{const again=n%2===0&&n>0;run(t,14.5);light(swell(t,.5,1.0,12.4,13.6),t,!again);eighth.show(again&&t>2.4&&t<13.2,t,m.eye);}});
      // Nobody has touched it: it starts as soon as somebody is in the hall. First there are eight in the film. Then there
      // are seven, and the last one stands on the stage and looks at the screen. There is time to go up to him; when his
      // face has been seen the light goes out.
      m.event(w,{id:'HALL_FILM',with:'HALL_PROJECTOR',long:90,hold:20,when:3.6,again:60,say:['放映機自己轉起來。八個人走向開刀房，最後一個回頭看我。'],later:[[12.2,'片子裡剩下七個人。第八個站在台上，面對著布幕。']],
        sound:(s,p)=>{const at=machine.getWorldPosition(new THREE.Vector3());S.clickSound(s,at);S.motorSound(s,at,40);},
        begin(){this.seen=0;this.met=0;},
        watch(e,eye,dt){
          if(e.t<11.5||e.t>86)return;
          if(!e.met){e.seen=eighth.before(eye)?(e.seen||0)+dt:0;if(e.seen>1.1){e.met=e.t;m.speak(e,'我走到他前面。他轉過頭來，臉被刮掉了。');}}
          else if(e.t>e.met+7.5){e.t=87.2;e.met=1e9;}
        },
        play:t=>{const eight=t<10.4;run(t,90);light(swell(t,.5,1.1,87.4,89.2)*(1-swell(t,10.0,10.35,10.6,11.0)),t,eight);eighth.show(t>10.45&&t<88.6,t,m.eye);}});
    }
    const table=w.group.getObjectByName('Eighth_Dresser');
    if(table){
      const there=[false,true].map(k=>glow(table,'mirror-eight-'+(k?'b':'a'),688,560,eightSeated(k),.86,.70,0,1.31,-.1545));
      m.add(table,{id:'HALL_MIRROR',label:'看看化妝鏡',long:7.8,hold:3.4,when:2.4,say:['鏡子裡，台上八張椅子都坐滿了。我回頭，椅子是空的。','又坐滿了。最邊邊那個轉過來，對著鏡子外面的我。'],sound:(s,p)=>S.knockSound(s,p,[.9,1.3,1.7,2.1],150),play:(t,n)=>{const k=(t<1.2?.75+.25*sin(t*33):1)*swell(t,.4,1.1,5.6,7.2),again=n%2===0&&n>0;lit(there[0],again?0:k);lit(there[1],again?k:0);}});
    }
  },
  '8f_history'(w,m){
    const machine=w.group.getObjectByName('Wing_exhibit-typewriter');
    if(machine){
      const keys=[0,1,2].map(i=>piece(machine,'type-key',s=>{s.of('metal');s.cylinder(0,0,0,.0155,.0155,.018,0xd9d8c9,0,0,12);s.of();},-.12+i*.08,.166,.105)),roll=piece(machine,'type-roll',s=>{s.of('rubber');s.cylinder(0,0,0,.039,.039,.42,0x1d2422,0,H,16);s.of('metal');for(const e of [-1,1])s.cylinder(e*.235,0,0,.03,.03,.03,0xa9b1ab,0,H,12);s.of();},0,.2,-.1);
      m.add(machine,{id:'HISTORY_TYPEWRITER',label:'看著那台打字機',long:4.6,hold:2.2,when:2.0,say:['鍵自己壓下去三次。紙上打著「不詳男」，後面空了一格。','又打了三個字。那一格還是空的，它在等。'],sound:(s,p)=>S.typeSound(s,p,[.3,.9,1.5]),
        play:t=>{keys.forEach((key,i)=>{key.position.y=.166-.014*swell(t,.25+i*.6,.32+i*.6,.36+i*.6,.5+i*.6);});roll.position.x=-.018*(ramp(t,.3,.36)+ramp(t,.9,.96)+ramp(t,1.5,1.56))*(1-ramp(t,3.2,4));}});
    }
    const stand=w.group.getObjectByName('Eighth_Easel');if(!stand)return;
    const frame=piece(stand,'easel-frame',leaning(0x8a6d3c,.86,1.08),0,.70,.030);frame.rotation.x=-.10;const face=glow(frame,'easel-portrait',480,600,portrait,.74,.93,0,.54,.012);
    const cloth=piece(stand,'easel-veil',veil,0,1.16,.040);cloth.rotation.x=-.10;
    m.add(stand,{id:'STORE_PORTRAIT',label:'掀開蓋著的畫像',long:8.4,hold:3.6,when:2.0,say:['布自己滑下來。畫像上的臉被刮掉了，連眼鏡也沒有放過。','布又滑下來一次。清冊上寫：第八幅，不展出，不必問原因。'],sound:(s,p)=>S.flutter(s,p),play:t=>{const k=ramp(t,.3,1.5)-ramp(t,6.4,8.0);cloth.position.y=1.16-.86*k;cloth.scale.y=1-.62*k;cloth.position.z=.040+.10*k;lit(face,.62*k);}});
  },
  '8f_glasshouse'(w,m){
    const pane=w.group.getObjectByName('Wing_FogPane');
    if(pane){
      const {x,z,l}=HOUSE,hands=[[-.20,-.32,.20],[.16,-.12,.23]].map(([u,v,k],i)=>glow(w.group,'fog-hand-'+i,128,160,handprint,k,k*1.25,x-l-.036,1.32+v,z-1.30+u,-H));
      m.add(pane,{id:'FOG_PANE',label:'看看起霧的玻璃',long:9.4,hold:3.8,when:2.2,say:['玻璃上浮出一個手印，很小。我伸手去比，是從裡面按的。','旁邊又多了一個，按得比較高，像是踮起腳。裡面沒有人。'],sound:(s,p)=>S.knockSound(s,p,[.7,1.9],210),
        play:(t,n)=>{const again=n%2===0&&n>0;lit(hands[0],.92*swell(t,.7,1.0,6.0,9.0));lit(hands[1],again?.92*swell(t,1.9,2.2,6.6,9.2):0);}});
    }
    const dial=w.group.getObjectByName('Eighth_Sundial');
    if(dial){
      const shade=glow(dial,'dial-shadow',96,192,c=>{const g=c.createLinearGradient(0,192,0,0);g?.addColorStop?.(0,'rgba(8,10,10,.95)');g?.addColorStop?.(.8,'rgba(8,10,10,.80)');g?.addColorStop?.(1,'rgba(8,10,10,0)');c.fillStyle=g||'rgba(8,10,10,.8)';c.beginPath();c.moveTo(40,192);c.lineTo(56,192);c.lineTo(62,0);c.lineTo(34,0);c.fill();},.075,.215,0,.9095,0,0,-H);
      const point=a=>{shade.rotation.set(-H,a,0,'YXZ');shade.position.set(-sin(a)*.1075,.9095,-cos(a)*.1075);};point(2.06);
      m.add(dial,{id:'SUNDIAL',label:'看看那座日晷',long:8.6,hold:3.4,when:2.4,say:['沒有太陽，日晷上有影子。它停在沒有刻度的地方，四點零九分。','我把手電筒移開，影子還在。它往回走了一格，又停住。'],sound:(s,p)=>S.knockSound(s,p,[.6,1.6,2.6,3.6],900),
        play:(t,n)=>{const again=n%2===0&&n>0;point(2.06+(again?.26*(ramp(t,2.6,3.2)-ramp(t,8.2,8.6)):0));lit(shade,.9*swell(t,.5,1.8,6.6,8.2));}});
    }
    const scope=w.group.getObjectByName('Eighth_Telescope');
    if(scope){scope.userData.moves=true;m.add(scope,{id:'ROOF_TELESCOPE',label:'投一元看望遠鏡',long:8.4,hold:4.2,when:2.0,say:['對面五樓有一扇窗亮著。窗邊的人也拿著望遠鏡，看著這裡。','又投了一枚。天橋中間站著一個穿白袍的人，沒有在走。'],sound:(s,p)=>{S.clickSound(s,p);S.knockSound(s,p,[.35,.6],620);},play:t=>{scope.rotation.y=H+.42*(ramp(t,.6,2.0)-ramp(t,6.4,8.0));}});}
  }
});
