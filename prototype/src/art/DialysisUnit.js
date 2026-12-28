// DialysisUnit.js - the west of the fifth floor. Left of the lifts one says one's name (5f_reception) or is told something
// sitting down (5f_talk), with a door between the two; behind the reception begins the hall with its twelve places in two
// rows: by the door the scales and three places nobody has had yet (5f_weigh), further in the nine of the old hall
// (5f_dialysis), eight in use and one kept ready, from where a glass door leads to intensive care. North of the hall what
// it lives from: the water (5f_water) and the stores (5f_spare). The pieces for those who wait are made here as well; where
// they stand is in FamilyHall.js. The walls stand already (world/zones/FirstCampusUpper.js).
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {basin,bins,dressing,heightScale} from './ClinicKit.js';
import {mug,papers} from './FinishPieces.js';
import {openNight} from './SiteView.js';
import {ALL,board,loose,on,pane,plate,read,seat,whiteboard} from './UpperParts.js';
import {magazines,rampScale,reception,slipBoard,slipLeaf,talkTable,tissue,tissueBox} from './FifthPieces.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,brass,rubber}=K.C;
const OCHRE=0x6f6244,SAND=0x94835a,CASING=0x55483a;
/** The inside of the outer wall in the east. */
const EAST=31.4;

const running=()=>words(360,180,c=>{c.fillStyle='#0e3a33';c.fillRect(0,0,360,180);c.fillStyle='#9ff0c4';c.font='bold 44px monospace';c.fillText('05',20,54);c.font='bold 30px monospace';c.fillText('RUN',250,50);c.strokeStyle='#9ff0c4';c.lineWidth=5;c.beginPath();c.moveTo(16,122);for(let x=16;x<346;x+=6)c.lineTo(x,122-(x%84<18?34*sin(x%84/18*P):0));c.stroke();c.fillStyle='#e8c25a';c.font='bold 26px monospace';c.fillText('00:00',20,162);});

// ---- pieces ---------------------------------------------------------------------------------------------------
/** The two pipes that run past every machine, blue there and grey back, with a tap and a hose at each: taps in metres
    along x from the middle; riser: where they come down from the ceiling. */
const waterLoop=(long,taps,riser)=>s=>{
  s.of('metal');for(const [y,r,c] of [[1.24,.020,0x4a6d86],[1.33,.026,0x7f8a85]]){s.cylinder(0,y,.045,r,r,long,c,0,H,10);s.cylinder(riser+(y>1.3?.08:0),(y+3.2)/2,.045,r,r,3.2-y,c,0,0,10);}
  for(let x=-long/2+.2;x<long/2;x+=1.05)s.box(x,1.285,.024,.03,.18,.048,iron);
  for(const x of taps){s.box(x,1.285,.055,.20,.26,.09,0x59645d);s.cylinder(x-.05,1.32,.115,.020,.020,.04,brass,H);s.cylinder(x+.05,1.24,.115,.020,.020,.04,0x4a6d86,H);s.of('rubber');s.tube([[x-.05,1.32,.13],[x-.07,1.16,.24],[x-.03,1.0,.26]],.012,0x59645d,8);s.tube([[x+.05,1.24,.13],[x+.08,1.10,.22],[x+.04,.94,.26]],.012,0x2f4c6b,8);s.of('metal');}s.of();
};
/** Clean water for one evening: a ribbed tank with a level tube. */
const cleanTank=s=>{
  s.of('metal');s.cylinder(0,.06,0,.50,.50,.12,iron);s.of('plain');s.lathe(0,.12,0,[[.46,0],[.49,.03],[.49,.52],[.475,.55],[.49,.58],[.49,1.06],[.475,1.09],[.49,1.12],[.49,1.58],[.42,1.74],[.20,1.82],[.19,1.88],[0,1.90]],0x9fb0b0,undefined,28);
  s.of('metal');for(const y of [.66,1.20])s.ring(0,y,0,.488,.008,0x59645d,H);s.of('plain');s.cylinder(.30,.98,.40,.014,.014,1.36,0xc9d6d4);s.cylinder(.30,.80,.40,.010,.010,.98,0x4a6d86);s.box(.36,.98,.375,.05,1.30,.006,cream);for(let i=0;i<11;i++)s.box(.352,.40+i*.115,.380,.03,.004,.004,iron);
  s.box(-.10,1.22,.482,.34,.20,.006,cream);s.box(-.10,1.26,.4865,.26,.028,.002,0x2f5c78);s.box(-.10,1.20,.4865,.20,.010,.002,0x6d6a5a);
  s.of('metal');s.cylinder(-.20,.26,.50,.030,.030,.10,brass,H);s.box(-.20,.31,.53,.09,.014,.014,0x7d3b31);s.tube([[.12,1.98,0],[.12,2.28,-.02],[.12,2.44,-.24],[.12,2.46,-.40]],.030,0x4a6d86,10,.2);s.of();
};
/** A round hole in the wall with a cage before it; the blades are a piece of their own. */
const fanRing=s=>{s.of('metal');s.rounded(0,0,.02,.74,.74,.05,.02,0x59645d);s.of('plain');s.cylinder(0,0,.047,.31,.31,.008,0x0e1615,H,0,28);s.of('metal');s.ring(0,0,.056,.32,.016,0x7f8a85);for(const r of [.12,.22])s.ring(0,0,.105,r,.004,0x7f8a85);for(let i=0;i<4;i++)s.box(0,0,.105,.64,.007,.007,0x7f8a85,i*P/4);s.of();};
const fanVanes=s=>{s.of('paint');for(let i=0;i<5;i++){const a=i*P*.4;s.box(cos(a)*.165,sin(a)*.165,0,.21,.105,.006,0x98a59f,a,0,.42);}s.of('metal');s.cylinder(0,0,.004,.050,.050,.03,iron,H,0,16);s.of();};
/** A reclining chair for whoever stays the evening. flat: somebody has let it down. jacket: and left something on it. */
export const recliner=(tone,flat=false,jacket=false)=>s=>{
  s.of('metal');for(const e of [-1,1]){s.tube([[e*.33,.03,.40],[e*.33,.03,-.40]],.018,chrome,2);s.box(e*.33,.22,.10,.030,.38,.030,chrome);s.box(e*.33,.22,-.22,.030,.38,.030,chrome);}
  s.of('cloth');s.rounded(0,.42,.02,.60,.13,.62,.045,tone);const lean=flat?-1.05:-.42,l=.76,y=.46+l/2*cos(lean),z=-.27+l/2*sin(lean);s.rounded(0,y,z,.58,l,.13,.05,tone,lean);
  s.rounded(0,.46+(l-.08)*cos(lean)+.05,-.27+(l-.08)*sin(lean)+.07,.42,.17,.08,.035,0xb6b3a0,lean);const rise=flat?.05:.75;s.rounded(0,.40-.23*sin(rise),.32+.23*cos(rise),.54,.09,.48,.035,tone,rise);
  for(const e of [-1,1]){s.rounded(e*.36,.63,.0,.085,.055,.58,.022,walnut);s.of('metal');s.box(e*.36,.50,.22,.026,.24,.026,chrome);s.box(e*.36,.50,-.20,.026,.24,.026,chrome);s.of('cloth');}
  s.rounded(.02,.505,.10,.50,.035,.40,.014,[0x7d8a7a,0x8a6f5a][flat?1:0]);
  if(jacket){s.drape(-.36,.675,.02,.46,.22,3,.030,0x3f5262,1.1,H);s.rounded(-.36,.668,.02,.12,.022,.46,.010,0x3f5262);s.of('plain');s.box(-.405,.50,.06,.004,.05,.13,0xb0913c);}
  s.of();
};
/** Beside each of them: a cup, a paper, a lamp on an arm. */
export const sideTable=s=>{s.of('metal');s.cylinder(0,.02,0,.15,.17,.03,iron,0,0,20);s.cylinder(0,.27,0,.016,.016,.50,chrome);s.of('wood');s.cylinder(0,.535,0,.21,.21,.028,oak,0,0,24);mug(s,-.07,.549,.05,0x9a9a88);papers(s,.05,.550,-.05,.5,2);s.of();};
/** Sink, urn, cups and tins, w along the wall. */
export const teaCounter=w=>s=>{
  s.of('wood');s.box(0,.44,0,w,.80,.52,0x6b4c35);const n=Math.round(w/.56),k=w/n;for(let i=0;i<n;i++){s.rounded(-w/2+(i+.5)*k,.46,.266,k-.03,.68,.014,.005,0x7d5b40);s.of('metal');s.box(-w/2+(i+.5)*k+(i%2?-.18:.18),.62,.280,.014,.10,.014,brass);s.of('wood');}
  s.of('metal');s.box(0,.05,.0,w-.02,.10,.48,iron);s.of('paint');s.rounded(0,.875,.01,w+.03,.05,.58,.010,0xaaa892);s.box(0,1.16,-.252,w,.50,.012,0xaeb2a6);for(let i=1;i<w/.17;i++)s.box(-w/2+i*.17,1.16,-.245,.004,.50,.002,0x8b9188);for(const y of [1.07,1.24])s.box(0,y,-.245,w,.004,.002,0x8b9188);
  // The sink with its tap, a cloth over it.
  const u=-w/2+.55;s.of('metal');s.rounded(u,.897,.02,.58,.012,.42,.005,chrome);s.of('plain');s.box(u,.9045,.02,.48,.004,.32,0x56625f);s.of('metal');s.tube([[u,.90,-.19],[u,1.16,-.19],[u,1.20,-.10],[u,1.12,-.02]],.013,chrome,12,.3);s.of('cloth');s.drape(u+.20,.99,.245,.20,.70,3,.012,0x8fa7ac);
  // The urn: hot on the left tap, cold on the right.
  const t=-w/2+1.32;s.of('metal');s.lathe(t,.90,-.03,[[.16,0],[.165,.02],[.165,.42],[.15,.47],[.06,.50],[.02,.53]],0xa9b1ab,undefined,26);for(const e of [-.06,.06]){s.cylinder(t+e,1.0,.15,.012,.012,.06,brass,H);s.of('plain');s.cylinder(t+e,1.03,.17,.018,.018,.02,e<0?0x8d3b30:0x2f4c6b);s.of('metal');}s.rounded(t,.905,.18,.26,.014,.14,.005,0x6d7871);
  for(let i=0;i<6;i++)mug(s,-w/2+1.72+(i%3)*.12,.90,-.10+Math.floor(i/3)*.13,[0x7a4d3f,0x9a9a88,0x5b6d64][i%3]);s.of('metal');for(let i=0;i<3;i++){s.cylinder(-w/2+2.16+i*.14,.98,-.14,.055,.055,.16,[0x7a4238,0x4d6a5a,0x9a854a][i],0,0,16);s.cylinder(-w/2+2.16+i*.14,1.066,-.14,.057,.057,.018,brass,0,0,16);}s.of();
};
/** Somebody's lunch: a tin box on the cloth it was tied up in, a note leaning on it, chopsticks for two. The lid is a piece
    of its own. */
export const lunch=s=>{
  s.of('cloth');s.box(0,.003,0,.44,.004,.40,0x5b6d86);for(const [x,z,a] of [[-.17,.15,.5],[.18,.14,-.6],[-.18,-.15,-.5],[.17,-.16,.6]])s.block(x,.010,z,.13,.012,.09,.005,0x6d7f98,0,a);
  s.of('metal');s.rounded(0,.040,0,.24,.068,.165,.016,0xb9bfb8);s.of('plain');s.box(0,.0745,0,.212,.002,.138,0xe6e2d2);s.box(.055,.0765,.0,.085,.006,.12,0x7a8a4a);s.box(.055,.081,-.03,.07,.006,.05,0xa8703a);s.oval(-.05,.077,.0,.012,.006,.012,0xa03a30);
  s.box(-.02,.075,-.118,.15,.105,.003,cream,-.18);for(let i=0;i<4;i++)s.box(-.03+.006*(i%2),.105-i*.020,-.1155+.0036*i,.10-.02*(i%2),.004,.002,0x59503f,-.18);
  s.of('wood');for(const z of [.115,.128,.150,.163])s.box(.02,.012,z,.21,.007,.007,z<.14?0xc9a26a:0x8a4639,0,.04);s.of();
};
export const lunchLid=s=>{s.of('metal');s.rounded(0,.006,0,.248,.014,.173,.007,0xc3c9c2);s.box(0,.014,0,.16,.002,.10,0xa9b1ab);s.of();};
/** n chairs on one rail, for a hall in which one waits long. */
export const rowSeat=n=>seat(n,n%2?0x6f6a4a:0x5b6d64);
/** Picture books with their fronts to the room; one lies open on the lowest board. */
export const pictureShelf=s=>{
  const C=[0x8a4639,0x47606a,0x9a854a,0x566d5c,0x7d6a86,0xa07850];s.of('wood');for(const x of [-.74,.74])s.box(x,.60,0,.03,1.20,.34,0x84673f);s.box(0,.60,-.155,1.46,1.16,.012,walnut);
  for(let r=0;r<3;r++){const y=.40+r*.31;s.of('wood');s.box(0,y,.035-.035*r,1.45,.018,.20,0x8d7146);s.box(0,y+.035,.13-.035*r,1.45,.05,.012,0x8d7146);s.of('plain');for(let i=0;i<5;i++){if((r*5+i)%7===5)continue;const x=-.56+i*.28,c=C[(r*2+i)%6];s.box(x,y+.135,.050-.035*r,.215,.25,.012,c,0,0,-.20);s.box(x,y+.150,.062-.035*r,.13,.09,.003,[cream,0xd8b45a,0xb7c6c4][(r+i)%3],0,0,-.20);s.box(x,y+.235,.043-.035*r,.15,.018,.003,cream,0,0,-.20);}}
  s.of('wood');s.box(0,.27,.03,1.45,.025,.36,0x8d7146);s.box(0,.03,.0,1.45,.05,.32,0x84673f);s.of('plain');for(let i=0;i<9;i++)s.box(-.58+i*.045,.165+.01*(i%3),-.02,.034,.19+.02*(i%3),.22,C[(i*5)%6]);
  s.box(.36,.288,.05,.44,.010,.28,0x47606a);for(const e of [-1,1])s.box(.36+e*.108,.297,.05,.205,.008,.26,white);s.box(.36-.108,.3015,.03,.15,.001,.14,0xd8b45a);s.of();
};
export const floorCushions=s=>{s.of('cloth');for(let i=0;i<2;i++)s.rounded(0,.05+i*.09,i*.02,.44,.09,.42,.04,[0x7a4238,0x47606a][i]);s.of();};
export const pageLeaf=s=>{s.of('plain');s.box(.10,0,0,.20,.0016,.25,0xe8e2cc);s.box(.10,.0014,-.02,.15,.0008,.13,0x8fae9c);s.box(.10,.0014,.09,.14,.0008,.010,0x59503f);s.of();};
export const lowTable=s=>{s.of('wood');s.rounded(0,.40,0,1.15,.04,.56,.012,0x6b4c35);for(const x of [-.5,.5])for(const z of [-.21,.21])s.box(x,.19,z,.045,.38,.045,walnut);s.box(0,.15,0,1.0,.02,.42,walnut);mug(s,-.36,.42,.12,0x7a4d3f);papers(s,.22,.421,.02,.2,4);s.of('plain');for(let i=0;i<4;i++)s.box(-.10+.01*i,.168+i*.012,0,.22,.011,.29,[0x8a4e42,0x49687a,0xb8a468,0x5e7360][i],0,.05*i);s.of();};
export const drawing=s=>{s.of('plain');s.box(0,.001,0,.30,.002,.21,0xece6d2);s.box(-.055,.0025,-.045,.055,.001,.055,0xe2b84c,0,.78);for(let i=0;i<6;i++){const a=i*P/3;s.box(-.055+cos(a)*.058,.0025,-.045+sin(a)*.058,.026,.001,.005,0xd8923f,0,-a);}s.box(-.055,.0025,.040,.028,.001,.060,0x47606a);s.oval(-.055,.0025,.002,.014,.001,.014,0xb98b6a);s.box(.065,.0025,.050,.020,.001,.036,0x8a4639);s.oval(.065,.0025,.026,.010,.001,.010,0xb98b6a);s.box(0,.0025,.080,.24,.001,.004,0x566d5c);s.of();};
export const crayon=s=>{s.of('plain');s.cylinder(0,0,0,.011,.011,.09,0x8a4639,0,H,10);s.cylinder(.054,0,0,.003,.010,.018,0x8a4639,0,-H,10);s.box(-.004,0,0,.05,.0225,.012,0xd8ccaa);s.of();};

/** Three sheets somebody pinned up over the books. */
export const childrensWall=()=>words(900,300,c=>{
  c.fillStyle='#b99f78';c.fillRect(0,0,900,300);c.lineCap='round';
  const sheet=(x,tilt,draw)=>{c.save?.();c.translate?.(x,150);c.rotate?.(tilt);c.fillStyle='#ebe5d0';c.fillRect(-125,-110,250,220);draw();c.fillStyle='#8d3b30';c.beginPath();c.arc(0,-100,7,0,7);c.fill();c.restore?.();};
  const line=(ink,w,...p)=>{c.strokeStyle=ink;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();},dot=(ink,x,y,r)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill();},man=(x,y,k,ink)=>{dot('#caa07a',x,y-34*k,12*k);line(ink,9*k,[x,y-20*k],[x,y+14*k]);line(ink,5*k,[x-18*k,y-4*k],[x,y-12*k],[x+18*k,y-4*k]);line('#4a4a44',5*k,[x-10*k,y+42*k],[x,y+14*k],[x+10*k,y+42*k]);};
  sheet(150,-.05,()=>{line('#5a7a5c',7,[-105,82],[105,82]);line('#47606a',6,[-80,80],[-80,-30],[10,-30],[10,80]);for(let i=0;i<6;i++)c.fillStyle='#e2b84c',c.fillRect(-68+(i%3)*26,-16+Math.floor(i/3)*38,14,20);dot('#d8923f',70,-55,20);});
  sheet(450,.03,()=>{line('#6d6a5a',5,[0,-85],[0,-50]);dot('#e8c25a',0,-34,22);for(let i=0;i<8;i++){const a=i*P/4;line('#d8923f',4,[34*cos(a),-34+34*sin(a)],[46*cos(a),-34+46*sin(a)]);}line('#8a7a50',5,[-58,86],[-40,0]);line('#8a7a50',5,[-20,86],[-40,0]);man(-36,14,.8,'#3f5262');man(48,52,.6,'#a04a44');});
  sheet(750,-.02,()=>{line('#7d6a86',9,[-70,60],[-70,10],[30,10],[70,60]);dot('#caa07a',-52,-10,14);line('#2f6f78',4,[-30,12],[10,-40],[60,-46]);c.fillStyle='#9aa39b';c.fillRect(56,-70,40,90);dot('#7fe0a4',76,-50,8);});
});
export const hills=()=>words(440,280,c=>{const g=c.createLinearGradient(0,0,0,280);g?.addColorStop?.(0,'#b9a98a');g?.addColorStop?.(1,'#6f7d6a');c.fillStyle=g||'#93947c';c.fillRect(0,0,440,280);for(const [y,h,ink] of [[150,34,'#7f8d80'],[182,26,'#5f7266'],[214,18,'#46584c']]){c.fillStyle=ink;c.beginPath();c.moveTo(0,280);for(let x=0;x<=440;x+=10)c.lineTo(x,y-h*(sin(x*.013+y)+.4*sin(x*.041)));c.lineTo(440,280);c.fill();}c.fillStyle='#c9c7ae';c.fillRect(0,236,440,14);});

// ---- what both rooms are built of ----------------------------------------------------------------------------
/** The outer wall, with windows in it: list of [from,to] along z. */
export function outerWall(w,z1,z2,windows){
  const x=EAST+.11;let from=z1;for(const [a,b] of windows){w.wall(x,from-(from>z1?.01:0),x,a+.01,{thick:.22});w.window(x,a,x,b,{sill:1.06,head:2.64,thick:.22,tint:false});
    const long=b-a;pane(w,long,1.58,x,1.85,(a+b)/2,H);w.put('mullions-'+long.toFixed(1),s=>{s.of('wood');for(const u of [-long/6,long/6])s.box(u,1.85,0,.05,1.50,.07,0x4c3527);s.box(0,2.28,0,long-.1,.045,.06,0x4c3527);s.rounded(0,1.085,.14,long+.10,.035,.16,.010,0x6d5a42);s.of();},x,(a+b)/2,-H,{...loose,name:'WingLining'});from=b;}
  w.wall(x,from-.01,x,z2,{thick:.22});
}
/** The night before all the windows of a room: half a ball round the outer wall. The map is the one that
    hangs over the roof garden, with the other campus in the east (nightSky in FloorWings.js reads it the same way). */
export function nightOutside(w,cz=5.4,R=9.2){
  const position=[],uv=[],index=[],turns=20,rows=16;
  for(let j=0;j<=rows;j++)for(let i=0;i<=turns;i++){const a=i/turns*P,e=(-78+160*j/rows)*P/180;position.push(EAST+.24+R*cos(e)*sin(a),1.6+R*sin(e),cz+R*cos(e)*cos(a));uv.push(a/P/2,Math.max(0,(e*180/P+40)/130));}
  for(let j=0;j<rows;j++)for(let i=0;i<turns;i++){const a=j*(turns+1)+i,b=a+turns+1;index.push(a,a+1,b,b,a+1,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:openNight('first_campus_5f'),side:THREE.DoubleSide}));mesh.name='WingNight';w.group.add(mesh);
}
/** Over a door, on the side of the room: where it goes. */
export function overDoor(w,text,x,z,yaw,wide=1.35){const [px,py,pz]=on(x,z,yaw,[0,2.71,.03]),[qx,,qz]=on(x,z,yaw,[0,0,.062]);w.put('over-door-'+wide,s=>{s.box(0,0,0,wide,.36,.05,0x2c3532);s.box(0,-.168,.008,wide,.02,.055,0xa18452);},px,pz,yaw,{y:py,solid:false});
  w.paper(words(512,124,c=>{c.fillStyle='#17403b';c.fillRect(0,0,512,124);c.fillStyle='#ede4c6';c.textAlign='center';c.textBaseline='middle';c.font='bold 62px sans-serif';c.fillText(text,256,66,480);}),wide-.05,.30,qx,py,qz,yaw);}
/** Chair and machine at a wall: x,z on the wall, yaw away from it. */
function station(w,i,x,z,yaw){
  const at=(u,v)=>{const [px,,pz]=on(x,z,yaw,[u,0,v]);return [px,pz];},child=i===4;
  w.put(child?'dialysis-chair-small':'dialysis-chair-'+i%2,U.dialysisChair([0x5a4a42,0x4b5a54][i%2],child),...at(0,1.05),yaw,child?{name:'Upper_FifthChair',data:read('chair')}:{});
  w.put(child?'dialysis-machine-on':'dialysis-machine',U.dialysisMachine(child),...at(1.0,.50),yaw);
  const [px,pz]=at(0,.014);w.paper(...plate(i===8?'備用':String(i+1),.30,.15,'#6a552c'),px,2.05,pz,yaw);
  if(child){const [sx,sz]=at(1.0,.642);w.paper(running(),.36,.18,sx,1.56,sz,yaw,{glow:true,name:'Upper_FifthScreen'});}
}

// ---- where one is received, and where one is told ------------------------------------------------------------------
const CARE=[-14.2,-14.3,-6.2,-3.1],FRONT=[-14.1,-3.1,-7,2];
export function dialysisUnit(zone){
  addWing(zone,{id:'5f_reception',name:'洗腎報到處',rect:[-13.89,2.11,-8.11,5.69],shared:['north','east','south'],through:[[-8.2,.2,4,10],FRONT,[-13.9,5.9,-8.1,9.9]],dado:OCHRE,casing:CASING,
    openings:[{axis:'z',at:-8,center:4.2,width:1.4,kind:'glass'},{axis:'x',at:5.8,center:-11.55,width:1.1,kind:'wood',shut:true,sign:{title:'會談室',width:1.2}}],sign:{title:'洗腎室　報到',width:1.5},point:[-9.9,1.7,4.2],
    lamps:[{x:-10.4,z:4.0,color:0xe9e2c8,power:12,reach:8}],borrow:['5f_prep'],tubes:[[-11.2,3.9]],
    furnish(w){
      w.put('reception-22',reception(2.2),-11.75,3.28,H);w.put('chair',K.chair,-12.65,3.2,H,loose);w.put('file-shelf',s=>K.bookcase(s,2.4,false,23),-13.68,3.95,H);
      w.put('reception-sign',s=>{s.of('metal');for(const x of [-.55,.55])s.box(x,.42,0,.02,.72,.02,steel);s.of('wood');s.rounded(0,.0,0,1.5,.34,.06,.012,walnut);s.of();},-11.45,3.28,H,{y:2.42,solid:false});
      const name=words(640,130,c=>{c.fillStyle='#6a552c';c.fillRect(0,0,640,130);c.fillStyle='#f0e6c6';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('報　到',320,68);c.textAlign='left';});w.paper(name,1.42,.28,-11.415,2.42,3.28,H);w.paper(name,1.42,.28,-11.485,2.42,3.28,-H);
      w.put('row-family-4',seat(4,OCHRE),-9.6,5.36,P);w.put('magazines',magazines,-12.95,5.50,P);w.put('plant-tall-r1',K.plantTall('snake',7),-8.42,2.45);
      w.paper(words(520,700,c=>{aged(c,520,700,'#dcd5bb');c.fillStyle='#6a552c';c.fillRect(0,0,520,92);c.fillStyle='#efe6cb';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('洗腎時段',260,62);c.textAlign='left';[['一、三、五','早　午　夜'],['二、四、六','早　午'],['夜班','17:00 – 21:00']].forEach(([a,b],i)=>{const y=126+i*112;c.fillStyle=i%2?'#cfc7aa':'#e3dcc4';c.fillRect(28,y,464,96);c.fillStyle='#3a3a30';c.font='bold 34px sans-serif';c.fillText(a,48,y+60);c.font='32px sans-serif';c.fillText(b,250,y+60);});c.fillStyle='#8d3b30';c.font='bold 32px sans-serif';c.fillText('下機後請等家屬來接。',48,520);c.font='26px serif';c.fillStyle='#5d5846';c.fillText('沒有人來的，請先到一樓大廳等。',48,570);}),.62,.835,-9.6,1.72,5.675,P);
      w.paper(...plate('5',.46,.30,'#3a1f12'),-11.0,2.44,2.128,0,{name:'Fifth_CallLamp'});overDoor(w,'洗腎室',-9.6,2.11,0);
      w.put('line-ochre-r',s=>{s.of('paint');s.box(.75,.004,0,1.6,.003,.12,0xb58f3c);s.box(0,.004,-1.0,.12,.003,2.1,0xb58f3c);s.of();},-9.6,4.2,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  addWing(zone,{id:'5f_talk',name:'會談室',rect:[-13.89,5.91,-8.11,9.89],shared:['north','east'],through:[[-8.2,.2,4,10],[-13.9,2.1,-8.1,5.7],[-12,-4,-8,2]],dado:0x5a5346,casing:0x4c3f34,floor:'floorWood',
    openings:[{axis:'z',at:-8,center:7.8,width:1.3}],sign:{title:'會談室',width:1.4},point:[-9.4,1.7,7.8],
    lamps:[{x:-11.2,z:7.9,y:2.3,color:0xffdcae,power:11,reach:6}],borrow:['5f_recovery'],
    furnish(w){
      w.put('talk-table',talkTable,-11.45,7.85);for(const [x,z,yaw] of [[-12.95,7.75,H],[-11.65,9.35,P],[-10.05,6.7,-.55]])w.put('armchair-talk',s=>K.armchair(s,0x5b5a45),x,z,yaw);w.put('chair',K.chair,-10.3,9.1,-2.4,loose);
      w.put('low-cabinet',s=>{s.of('wood');s.rounded(0,.40,0,1.5,.74,.40,.012,0x6b4c35);for(const x of [-.37,.37]){s.rounded(x,.40,.204,.70,.64,.012,.006,0x7d5b40);s.of('metal');s.box(x*.16,.44,.215,.02,.10,.016,brass);s.of('wood');}s.of();},-13.02,6.13);w.put('lamp-desk',K.lampDesk,-13.45,6.13,0,{y:.775,solid:false});
      w.put('plant-tall-t',K.plantTall('snake',3),-13.55,9.5);w.put('tissue-box',tissueBox,-11.36,8.06,.3,{y:.60,solid:false,name:'Fifth_Tissues'});
      w.paper(board('會談室','講病情之前，\n先核對病人的姓名。','#4c3f34'),.74,.35,-13.875,1.72,6.75,H);
      w.paper(words(400,300,c=>{const g=c.createLinearGradient(0,0,0,300);g?.addColorStop?.(0,'#8fa3a0');g?.addColorStop?.(1,'#5d7468');c.fillStyle=g||'#7f9488';c.fillRect(0,0,400,300);c.fillStyle='#4c6156';c.beginPath();c.moveTo(0,190);c.lineTo(120,120);c.lineTo(210,180);c.lineTo(300,110);c.lineTo(400,170);c.lineTo(400,300);c.lineTo(0,300);c.fill();c.fillStyle='#a9b7a6';c.fillRect(0,230,400,70);}),.96,.70,-11.65,1.66,9.875,P);w.put('frame-talk',s=>{s.of('wood');for(const e of [-1,1]){s.box(e*.505,0,.01,.05,.80,.04,walnut);s.box(0,e*.375,.01,1.06,.05,.04,walnut);}s.of();},-11.65,9.885,P,{y:1.66,solid:false});
    }});
  // ---- one hall. What lies next to the door is a room of its own only for the lamps: the scale, chair and all, the locker,
  // the basin, and three of the twelve places --------------------------------------------------------------------------------
  addWing(zone,{id:'5f_weigh',name:'洗腎室',rect:[-14.1,-3,-7.11,1.89],shared:ALL,free:['north'],through:[CARE,[-13.9,2.1,-8.1,5.7],[-6.1,-15,-2,-10]],parent:'5f_reception',dado:OCHRE,casing:CASING,
    openings:[{axis:'x',at:2,center:-9.6,width:1.4},{axis:'x',at:-3,center:-10.6,width:6.98}],point:[-9.7,1.7,.6],
    lamps:[{x:-10.4,z:-.6,color:0xe6dcc0,power:12,reach:8}],borrow:['5f_or3'],tubes:[[-9.8,-.6,true],[-12.4,-.6,true]],
    furnish(w){
      w.put('scale',s=>{s.of('metal');s.rounded(0,.045,0,.62,.09,.62,.02,0x59645d);s.of('rubber');s.box(0,.093,0,.54,.008,.54,0x23292a);s.of('metal');s.box(0,.72,-.30,.05,1.30,.05,0xa9b1ab);s.rounded(0,1.40,-.28,.36,.36,.08,.02,0x3b4744);s.of('plain');s.cylinder(0,1.41,-.236,.145,.145,.006,0xd2d1c5,H,0,28);for(let i=0;i<16;i++){const a=(i/16*1.6-.8)*P;s.box(Math.sin(a)*.122,1.41+Math.cos(a)*.122,-.2325,.004,i%4?.012:.026,.002,0x2b3230,-a);}s.of();},-13.70,1.0,H);
      w.put('ramp-scale',rampScale,-12.05,.98);w.put('height-scale',heightScale,-13.72,-.42,H);w.put('basin',basin,-10.95,1.62,P);w.put('bins',bins,-13.72,1.66,P);
      w.put('small-lockers',I.smallLockers,-8.36,1.65,P);
      w.paper(written(520,360,(c,W,Y)=>{aged(c,W,Y,'#d8cda8');pen(c,'體重　上機前／下機後',W/2,48,30,'#3a2f22',{align:'center'});for(let i=0;i<8;i++){const y=92+i*32;pen(c,String(i+1),30,y,22,'#5a4a36');for(let k=0;k<6;k++)pen(c,i===4?'21':String(48+(i*7+k)%19),96+k*70,y,20,i===4?'#8d3b30':'#26332d');}}),.78,.54,-14.085,1.66,.02,H);
      w.paper(board('上機以前','量體重，連輪椅一起量。\n再說一次自己的名字。','#6a552c'),.86,.41,-12.75,1.80,1.875,P);
      // Ten to twelve: put up in summer, for the ones who are to come after the inspection.
      station(w,9,-14.1,-1.85,H);station(w,10,-7.11,-2.25,-H);station(w,11,-7.11,-.15,-H);
      w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),-13.1,-1.15,0,loose);w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),-8.1,-.85,P,loose);w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),-13.1,-3.35,0,loose);
      w.put('loop-door-west',waterLoop(2.2,[.35],.8),-14.1,-2.5,H,{...loose,name:'WingLining'});w.put('loop-door-east',waterLoop(3.6,[-.35,1.75],1.5),-7.11,-.9,-H,{...loose,name:'WingLining'});
      w.put('line-ochre-w',s=>{s.of('paint');s.box(.2,.004,-.55,.12,.003,4.9,0xb58f3c);s.box(-.62,.004,.98,1.55,.003,.12,0xb58f3c);s.of();},-9.8,0,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  // ---- the hall ------------------------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_dialysis',name:'洗腎室',rect:[-14.1,-14.2,-6.31,-2.995],shared:ALL,free:['south'],through:[FRONT,[-6.1,-15,-2,-10],[-13.9,2.1,-8.1,5.7]],parent:'5f_weigh',dado:OCHRE,casing:CASING,
    openings:[{axis:'z',at:-6.2,center:-12.9,width:1.6,kind:'glass'}],sign:{title:'洗腎室',width:1.5},point:[-9.2,1.7,-4.6],
    lamps:[{x:-10.2,z:-10.8,color:0xd6e6e2,power:15,reach:9.5},{x:-10.2,z:-5.8,color:0xe2e4d2,power:14,reach:9.5}],
    tubes:[[-11.4,-5.2],[-11.4,-9.2],[-11.4,-12.6],[-8.6,-5.2],[-8.6,-9.2]],cells:[[-14.3,-14.3,-10.5,-3],[-10.5,-14.3,-6.2,-3]],
    furnish(w){
      // One to five along the west, the small one nearest to the way in; six to eight over against them, and one kept ready.
      const west=[-12.85,-10.65,-8.45,-6.25,-4.05],east=[-4.55,-6.7,-8.85,-11.0];
      west.forEach((z,i)=>station(w,i,-14.1,z,H));east.forEach((z,i)=>station(w,i+5,-6.31,z,-H));
      for(const z of west.slice(0,4))w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),-13.1,z+.70,0,loose);for(const z of east.slice(0,3))w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),-7.3,z-.70,P,loose);
      w.put('loop-west',waterLoop(10.1,[4.85,2.65,.45,-1.75,-3.95],-4.75),-14.1,-9.0,H,{...loose,name:'WingLining'});w.put('loop-east',waterLoop(7.2,[3.35,1.2,-.95,-3.1],-3.4),-6.31,-6.9,-H,{...loose,name:'WingLining'});
      // The board of the night, and the desk under it: from there one sees all of them.
      w.put('desk-nurse',s=>K.desk(s,1.4),-9.8,-13.8);w.put('desk-set',K.deskSet,-9.8,-13.8,0,{y:.775,solid:false});w.put('chair',K.chair,-10.05,-13.05,P,loose);w.put('register',I.register,-9.35,-13.75,0,{y:.775,solid:false});
      w.paper(whiteboard('洗腎室　一、三、五　夜班',[['1','林○○　✓'],['2','高○○　✓'],['3','吳○○　✓'],['4','蔡○○　✓'],['5','小朋友（爸爸在院內）　✓　20:00 下機','late'],['6','鄭○○　✓'],['7','王○○　✓'],['8','何○○　✓']],'#6a552c'),1.55,.96,-9.8,1.72,-14.185,0,{name:'Upper_DialysisBoard',data:read('board')});
      w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),-10.2,-8.75,H);w.put('jug-row',I.jugs,-10.2,-8.75,H,{y:.885,solid:false});w.put('trolley-dressing',dressing,-10.2,-6.55,H);w.put('trolley-dressing-2',s=>K.trolley(s,OCHRE),-10.3,-10.85,.2);
      w.paper(board('下機以後','壓好傷口，再量一次體重。\n家屬在電梯廳，請先叫一聲。','#6a552c'),.86,.41,-6.325,1.80,-3.72,-H);overDoor(w,'加護病房',-6.31,-12.9,-H);
      w.put('line-ochre-h',s=>{s.of('paint');s.box(0,.004,-.85,.12,.003,1.7,0xb58f3c);s.box(.62,.004,-1.7,1.3,.003,.12,0x4a86a6);s.box(1.27,.004,-5.7,.12,.003,8.0,0x4a86a6);s.box(2.45,.004,-9.66,2.45,.003,.12,0x4a86a6);s.of();},-10,-3.22,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  // ---- what it lives from ----------------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_water',name:'水處理室',rect:[-14.1,-19.2,-10.51,-14.42],shared:ALL,through:CARE,parent:'5f_dialysis',dado:null,
    openings:[{axis:'x',at:-14.31,center:-11.4,width:1.3,kind:'iron'}],sign:{title:'水處理室',width:1.4},point:[-11.9,1.7,-15.7],
    lamps:[{x:-12.2,z:-16.6,color:0xbfdadb,power:12,reach:7}],borrow:['5f_or1'],tubes:[[-12.1,-16.6,true]],
    furnish(w){
      w.put('osmosis',U.osmosis,-12.45,-18.75);w.put('pipes-34',s=>K.pipeRun(s,3.4),-12.3,-19.04,0,loose);w.put('pump',K.pump,-10.86,-17.35,H);for(const z of [-17.25,-16.1])w.put('clean-tank',cleanTank,-13.56,z,H);
      w.put('fan-ring',fanRing,-14.09,-15.1,H,{y:1.72,solid:false,name:'Fifth_FanRing'});
      w.put('standby-socket',s=>{
        s.of('paint');s.rounded(0,0,.03,.46,.62,.06,.02,0x59645d);s.rounded(0,.12,.075,.24,.24,.05,.02,0x6a4c86);s.of('rubber');s.cylinder(0,.12,.115,.075,.075,.05,0x23292a,H);s.tube([[0,.11,.14],[.02,-.02,.24],[.10,-.34,.20],[.16,-.96,.10],[.40,-1.28,.10]],.017,0x23292a,22);
        s.of('lamp');s.cylinder(.15,-.16,.065,.022,.022,.02,0xb58ae0,H);s.of('plain');s.box(-.09,-.20,.066,.20,.15,.006,0xd8ccaa,-.05);for(let i=0;i<4;i++)s.box(-.09,-.155-i*.026,.071,.15-.02*(i%2),.006,.002,0x3a3a30,-.05);s.tube([[-.09,-.12,.07],[-.05,-.02,.09],[-.02,.02,.10]],.003,0x8d8468,6);s.of();
      },-10.55,-15.55,-H,{y:1.42,solid:false,name:'Upper_StandbySocket',data:read('tag')});
      w.put('salt',s=>{for(let i=0;i<5;i++){s.of('cloth');s.rounded((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3),.44,.19,.56,.07,i%2?0xb9b7a6:0xa9aa98);s.of('plain');s.box((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3)+.282,.22,.08,.002,0x4d6878);}s.of();},-13.7,-14.95,H);
    }});
  addWing(zone,{id:'5f_spare',name:'洗腎備品室',rect:[-10.29,-19.2,-6.31,-14.42],shared:ALL,through:[CARE,[-14.8,-21.7,21.2,-19.2]],parent:'5f_dialysis',dado:null,
    openings:[{axis:'x',at:-14.31,center:-8.2,width:1.3},{axis:'x',at:-19.31,center:-8.2,width:1.5,kind:'iron',sign:{title:'洗腎備品室',width:1.5}}],sign:{title:'備品室',width:1.35},point:[-8.2,1.7,-16.6],
    lamps:[{x:-8.3,z:-16.8,color:0xe6dcc0,power:10,reach:6.5}],borrow:['5f_or2'],tubes:[[-8.2,-16.8]],
    furnish(w){
      w.put('stock-shelf',s=>K.stockShelf(s,1.5),-10.02,-17.86,H);w.put('stock-shelf-2',s=>K.stockShelf(s,1.5,17),-10.02,-15.80,H);w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),-6.68,-17.6,-H);w.put('jug-row',I.jugs,-6.68,-17.6,-H,{y:.885,solid:false});w.put('crates',K.crateStack,-6.6,-15.0,.1);w.put('iv',K.ivPole,-6.75,-18.85,0,loose);w.put('trolley-dressing-2',s=>K.trolley(s,OCHRE),-7.29,-16.9,H);
      w.put('slip-board',slipBoard,-6.32,-15.95,-H,{y:1.52,solid:false,name:'Fifth_SlipBoard'});
    }});
}

/** What answers in them (RoomMoments.js). */
export const dialysisMoments=({piece,glow,lit,ramp,swell},S)=>({
  '5f_reception'(w,m){
    const lamp=w.group.getObjectByName('Fifth_CallLamp');if(!lamp)return;const {x,y,z}=lamp.position,on=glow(w.group,'call-five',230,150,c=>{c.fillStyle='#2a0f08';c.fillRect(0,0,230,150);c.fillStyle='#ff9a5c';c.font='bold 118px monospace';c.textAlign='center';c.fillText('5',115,116);c.textAlign='left';},.46,.30,x,y,z+.004);
    m.add(lamp,{id:'DIALYSIS_CALL',label:'看看叫號燈',long:7,hold:2.6,when:2.0,say:['燈跳到 5，叮了一聲。沒有人站起來，裡面有一台機器動了。','又叫五號。報到本上那一格寫著：小朋友，等爸爸來接。'],sound:(s,p)=>S.bellSound(s,p,740,2),play:t=>lit(on,(t>.2&&t<.4||t>.6?1:0)*(1-ramp(t,5.6,6.8)))});
  },
  '5f_talk'(w,m){
    const box=w.group.getObjectByName('Fifth_Tissues');if(!box)return;const sheet=piece(box,'tissue',tissue,0,.075,0);
    m.add(box,{id:'TALK_TISSUE',label:'抽一張面紙',long:6.6,hold:2.2,when:1.6,say:['我還沒伸手，面紙自己抬起一角。桌上那張單子，姓名是空的。','又抬起來一次。這間房間裡，講的都是別人的名字。'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{const k=swell(t,.3,1.3,4.6,6.2);sheet.position.y=.075+.085*k;sheet.rotation.y=.5*k;sheet.scale.set(1+.12*k,1+.9*k,1+.12*k);}});
  },
  '5f_dialysis'(w,m){
    // The one machine that is on.
    const set=w.group.getObjectByName('Wing_dialysis-machine-on');if(!set)return;
    const wheels=[-.11,.12].map((x,i)=>piece(set,'pump-wheel-'+i,s=>{s.of('metal');s.box(0,0,0,.125,.026,.014,0x23292a);s.cylinder(0,0,.004,.020,.020,.022,0xa9b1ab,H);for(const e of [-1,1])s.cylinder(e*.055,0,.006,.014,.014,.024,0xc6ccc6,H);s.of();},x,1.27,.226));
    m.add(set,{id:'DIALYSIS_PUMP',label:'看一下 5 號機',long:7,hold:3,when:1.4,say:['轉子轉了一圈又一圈，管子裡沒有血。螢幕從 20:00 一直數到現在。','又轉起來了。沒有人來按結束，姓名那一格只寫「小朋友」。'],sound:(s,p)=>S.motorSound(s,p,5.6),
      play:t=>wheels.forEach((wheel,i)=>{wheel.rotation.z=(i?-1:1)*P*6*ramp(t,.2,6.6)*(t>=7?0:1);})});
  },
  '5f_spare'(w,m){
    const set=w.group.getObjectByName('Fifth_SlipBoard');if(!set)return;const leaf=piece(set,'slip-leaf',slipLeaf,0,.24,.026);
    m.add(set,{id:'SUPPLY_SLIP',label:'翻一下領料單',long:6.6,hold:3,when:1.4,say:['單子自己掀起來。今晚領了八份管路，有一份是小的。','又掀一次。小的那一份後面寫著：「她自己會撕膠帶。」'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{leaf.rotation.x=-1.25*swell(t,.2,1.2,4.6,6.1);}});
  },
  '5f_water'(w,m){
    const X=-11.75,Z=-18.60,board=piece(w.group,'gauge-board',s=>{s.of('metal');s.box(0,0,0,1.12,.26,.03,0x59645d);for(let i=0;i<4;i++){s.cylinder(-.40+i*.267,0,.02,.09,.09,.03,0xa9b1ab,H,0,24);s.of('plain');s.cylinder(-.40+i*.267,0,.037,.078,.078,.006,0xd2d1c5,H,0,24);s.of('metal');}s.box(.40,-.105,.018,.12,.03,.006,0x6a4c86);s.of();},X,1.62,Z);
    const needles=[0,1,2,3].map(i=>piece(w.group,'gauge-needle-'+i,s=>{s.of('plain');s.box(0,.030,0,.007,.066,.004,0x7d3b31);s.of();},X-.40+i*.267,1.62,Z+.044));
    m.add(board,{id:'WATER_GAUGES',label:'敲一下壓力錶',long:6.4,hold:2.4,when:1.8,say:['三個錶一起掉到零。只有貼紫色膠帶的那個沒有動。','又掉了。底下有鉛筆字：「02:17 四個一起掉。」'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3);},
      play:t=>needles.forEach((n,i)=>{n.rotation.z=.7-(i<3?1.55*swell(t,.2+i*.18,1.1+i*.18,3.6,6):.10*Math.sin(t*14)*swell(t,.2,.4,5,6.2))-(t>0&&t<6.4?.0:0);})});
    const ring=w.group.getObjectByName('Fifth_FanRing');
    if(ring){const vanes=piece(ring,'fan-vanes',fanVanes,0,0,.078);
      m.add(ring,{id:'WATER_FAN',label:'拍一下排風扇',long:8.6,hold:3,when:2.8,say:['風扇轉了幾圈，慢慢停住。兩桶水都是滿的，今晚只用掉八個人的份。','又轉起來。風是熱的，帶一點焦味。'],sound:(s,p)=>{S.knockSound(s,p,[0],120);S.motorSound(s,p,6.8);},play:t=>{vanes.rotation.z=P*14*ramp(t,.2,8.4)*(t>=8.6?0:1);}});}
  }
});
