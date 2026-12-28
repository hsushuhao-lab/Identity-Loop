// DialysisUnit.js - the east of the fifth floor: the hall with the eight chairs, up to the outer wall, and the room
// where the relatives wait, over against the reception. In the hall the chairs stand in an angle, one to four along
// the wall of the water room, five to eight along the west wall, and the nurses' desk looks at all of them; behind
// two rows of columns with half-height walls are the seats by the windows, the bays for what is kept ready, and
// behind glass the tanks with the clean water. Weighing and water treatment are in FifthFloor.js.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {bins,dressing,giraffe,heightScale,playCorner} from './ClinicKit.js';
import {fishTank,homeChair,rocker,rug} from './CareHomeKit.js';
import {linens,mug,papers,sofa} from './FinishPieces.js';
import {openNight} from './SiteView.js';
import {ALL,board,loose,on,pane,paneFrame,plate,read,seat,whiteboard} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,brass,rubber}=K.C;
const OCHRE=0x6f6244,SAND=0x94835a,CASING=0x55483a;
/** The inside of the outer wall; the hall, its part by the windows, the relatives' room. */
const EAST=31.4,HALL=[12.31,-14.2,26.6,-.11],WINDOWS=[26.6,-14.2,EAST,-.11],LOUNGE=[16.41,.11,EAST,10.69];

const running=()=>words(360,180,c=>{c.fillStyle='#0e3a33';c.fillRect(0,0,360,180);c.fillStyle='#9ff0c4';c.font='bold 44px monospace';c.fillText('05',20,54);c.font='bold 30px monospace';c.fillText('RUN',250,50);c.strokeStyle='#9ff0c4';c.lineWidth=5;c.beginPath();c.moveTo(16,122);for(let x=16;x<346;x+=6)c.lineTo(x,122-(x%84<18?34*sin(x%84/18*P):0));c.stroke();c.fillStyle='#e8c25a';c.font='bold 26px monospace';c.fillText('00:00',20,162);});

// ---- pieces ---------------------------------------------------------------------------------------------------
/** A desk one can look over from the inside, w wide. kit: what lies on it. Front towards +Z. */
const nursesDesk=(w,kit)=>s=>{
  const n=Math.round(w/.62),k=w/n;s.of('paint');s.box(0,.53,.21,w,1.02,.07,OCHRE);for(let i=0;i<n;i++)s.rounded(-w/2+(i+.5)*k,.58,.252,k-.05,.74,.016,.006,SAND);
  s.of('metal');s.box(0,.075,.262,w,.15,.010,steel);s.of('wood');s.rounded(0,1.06,.14,w+.05,.04,.34,.012,0x8a6d4b);s.rounded(0,.75,-.18,w-.02,.035,.62,.010,oak);
  for(const x of [-w/2+.02,w/2-.02])s.box(x,.52,-.13,.04,1.02,.62,walnut);
  for(const x of [-w/2+.32,w/2-.32]){s.box(x,.42,-.16,.46,.58,.52,walnut);for(let i=0;i<3;i++){s.box(x,.23+i*.19,-.426,.42,.17,.012,0x7d5b40);s.of('metal');s.box(x,.25+i*.19,-.438,.13,.012,.014,brass);s.of('wood');}}
  if(kit===0){
    s.of('rubber');s.rounded(-.55,.805,-.20,.21,.07,.22,.02,0x23292a);s.rounded(-.55,.865,-.20,.22,.04,.055,.018,0x1b201e);mug(s,.10,.768,-.32,0x7a4d3f);papers(s,.45,.768,-.18,.1,5);papers(s,-.9,1.080,.14,-.05,3);
    s.of('metal');s.lathe(1.15,1.080,.14,[[.055,0],[.055,.006],[.040,.034],[.012,.052],[.010,.060]],brass,undefined,18);s.of('plain');for(let i=0;i<8;i++)s.box(1.10+i*.045,.88,-.12,.035,.22,.24,i===4?0x8d3b30:[0x8a7a50,0x5b6d64,cream][i%3]);
  }else if(kit===1){
    // A cuff with its bulb, gloves, the trays for the next change.
    s.of('cloth');s.rounded(-.55,.80,-.16,.30,.05,.16,.02,0x3f5262);s.of('rubber');s.tube([[-.42,.80,-.14],[-.28,.79,-.05],[-.18,.80,-.14]],.007,0x23292a,9);s.oval(-.13,.80,-.16,.055,.032,.032,0x23292a);s.of('plain');s.box(.52,.81,-.26,.26,.085,.14,0x9fb6ab);s.box(.52,.853,-.26,.12,.004,.04,white);
    s.of('metal');for(const x of [-.62,-.10]){s.rounded(x,1.092,.13,.38,.022,.24,.006,chrome);s.of('cloth');s.box(x,1.106,.13,.32,.010,.19,0x7f9a88);s.of('metal');}s.of('plain');for(let i=0;i<4;i++)s.cylinder(.36+i*.09,1.12,.13,.026,.026,.08,i%2?0x2f4c6b:0x7d2f2a);
  }else{
    s.of('plain');for(let i=0;i<3;i++){s.box(-.30,.80+i*.075,-.18,.34,.055,.26,0x5b6d64);s.box(-.30,.80+i*.075,-.047,.18,.030,.003,cream);}mug(s,.34,.768,-.26,0x9a9a88);papers(s,.20,1.080,.14,.12,4);
  }
  s.of();
};
/** Hangs over the desk from four rods and carries its name. */
const deskFrame=(w,d)=>s=>{s.of('metal');for(const x of [-w/2+.1,w/2-.1])for(const z of [-d/2,d/2])s.cylinder(x,2.98,z,.009,.009,.44,0x59645d);for(const z of [-d/2,d/2])s.box(0,2.62,z,w,.30,.06,0x3a3222);for(const x of [-w/2+.03,w/2-.03])s.box(x,2.62,0,.06,.30,d,0x3a3222);s.of();};
/** What a column wears up to the height of a hand, and its foot and head. k: its thickness. */
const columnDress=k=>s=>{s.of('paint');s.box(0,.55,0,k+.03,.86,k+.03,OCHRE);s.box(0,3.13,0,k+.07,.10,k+.07,0x9fa89b);s.of('wood');s.box(0,1.0,0,k+.055,.05,k+.055,0x8a7a58);s.of('metal');s.box(0,.07,0,k+.05,.14,k+.05,0x2f3a35);for(const e of [-1,1])for(const f of [-1,1])s.box(e*(k/2+.012),1.55,f*(k/2+.012),.026,1.04,.026,steel);s.of();};
/** The wooden top of a half-height wall and its two painted sides, long along x. */
const wallCap=(long,tall)=>s=>{s.of('paint');for(const e of [-1,1])s.box(0,tall/2+.05,e*.084,long,tall-.12,.008,OCHRE);s.of('metal');s.box(0,.07,0,long,.14,.19,0x2f3a35);s.of('wood');s.rounded(0,tall+.02,0,long+.02,.04,.22,.010,0x8a6d4b);s.of();};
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
const recliner=(tone,flat=false,jacket=false)=>s=>{
  s.of('metal');for(const e of [-1,1]){s.tube([[e*.33,.03,.40],[e*.33,.03,-.40]],.018,chrome,2);s.box(e*.33,.22,.10,.030,.38,.030,chrome);s.box(e*.33,.22,-.22,.030,.38,.030,chrome);}
  s.of('cloth');s.rounded(0,.42,.02,.60,.13,.62,.045,tone);const lean=flat?-1.05:-.42,l=.76,y=.46+l/2*cos(lean),z=-.27+l/2*sin(lean);s.rounded(0,y,z,.58,l,.13,.05,tone,lean);
  s.rounded(0,.46+(l-.08)*cos(lean)+.05,-.27+(l-.08)*sin(lean)+.07,.42,.17,.08,.035,0xb6b3a0,lean);const rise=flat?.05:.75;s.rounded(0,.40-.23*sin(rise),.32+.23*cos(rise),.54,.09,.48,.035,tone,rise);
  for(const e of [-1,1]){s.rounded(e*.36,.63,.0,.085,.055,.58,.022,walnut);s.of('metal');s.box(e*.36,.50,.22,.026,.24,.026,chrome);s.box(e*.36,.50,-.20,.026,.24,.026,chrome);s.of('cloth');}
  s.rounded(.02,.505,.10,.50,.035,.40,.014,[0x7d8a7a,0x8a6f5a][flat?1:0]);
  if(jacket){s.drape(-.36,.675,.02,.46,.22,3,.030,0x3f5262,1.1,H);s.rounded(-.36,.668,.02,.12,.022,.46,.010,0x3f5262);s.of('plain');s.box(-.405,.50,.06,.004,.05,.13,0xb0913c);}
  s.of();
};
/** Beside each of them: a cup, a paper, a lamp on an arm. */
const sideTable=s=>{s.of('metal');s.cylinder(0,.02,0,.15,.17,.03,iron,0,0,20);s.cylinder(0,.27,0,.016,.016,.50,chrome);s.of('wood');s.cylinder(0,.535,0,.21,.21,.028,oak,0,0,24);mug(s,-.07,.549,.05,0x9a9a88);papers(s,.05,.550,-.05,.5,2);s.of();};
/** Sink, urn, cups and tins, w along the wall. */
const teaCounter=w=>s=>{
  s.of('wood');s.box(0,.44,0,w,.80,.52,0x6b4c35);const n=Math.round(w/.56),k=w/n;for(let i=0;i<n;i++){s.rounded(-w/2+(i+.5)*k,.46,.266,k-.03,.68,.014,.005,0x7d5b40);s.of('metal');s.box(-w/2+(i+.5)*k+(i%2?-.18:.18),.62,.280,.014,.10,.014,brass);s.of('wood');}
  s.of('metal');s.box(0,.05,.0,w-.02,.10,.48,iron);s.of('paint');s.rounded(0,.875,.01,w+.03,.05,.58,.010,0xaaa892);s.box(0,1.16,-.252,w,.50,.012,0xaeb2a6);for(let i=1;i<w/.17;i++)s.box(-w/2+i*.17,1.16,-.245,.004,.50,.002,0x8b9188);for(const y of [1.07,1.24])s.box(0,y,-.245,w,.004,.002,0x8b9188);
  // The sink with its tap, a cloth over it.
  const u=-w/2+.55;s.of('metal');s.rounded(u,.897,.02,.58,.012,.42,.005,chrome);s.of('plain');s.box(u,.9045,.02,.48,.004,.32,0x56625f);s.of('metal');s.tube([[u,.90,-.19],[u,1.16,-.19],[u,1.20,-.10],[u,1.12,-.02]],.013,chrome,12,.3);s.of('cloth');s.drape(u+.20,.99,.245,.20,.70,3,.012,0x8fa7ac);
  // The urn: hot on the left tap, cold on the right.
  const t=-w/2+1.32;s.of('metal');s.lathe(t,.90,-.03,[[.16,0],[.165,.02],[.165,.42],[.15,.47],[.06,.50],[.02,.53]],0xa9b1ab,undefined,26);for(const e of [-.06,.06]){s.cylinder(t+e,1.0,.15,.012,.012,.06,brass,H);s.of('plain');s.cylinder(t+e,1.03,.17,.018,.018,.02,e<0?0x8d3b30:0x2f4c6b);s.of('metal');}s.rounded(t,.905,.18,.26,.014,.14,.005,0x6d7871);
  for(let i=0;i<6;i++)mug(s,-w/2+1.72+(i%3)*.12,.90,-.10+Math.floor(i/3)*.13,[0x7a4d3f,0x9a9a88,0x5b6d64][i%3]);s.of('metal');for(let i=0;i<3;i++){s.cylinder(-w/2+2.16+i*.14,.98,-.14,.055,.055,.16,[0x7a4238,0x4d6a5a,0x9a854a][i],0,0,16);s.cylinder(-w/2+2.16+i*.14,1.066,-.14,.057,.057,.018,brass,0,0,16);}s.of();
};
/** For lunch boxes, a drawer of steam. Its door is a piece of its own. */
const steamer=s=>{s.of('metal');s.box(0,.22,-.19,.56,.44,.02,chrome);for(const e of [-1,1])s.box(e*.27,.22,0,.02,.44,.40,chrome);for(const y of [.01,.43])s.box(0,y,0,.56,.02,.40,chrome);s.box(0,.22,-.01,.52,.008,.36,steel);s.of('plain');s.box(0,.22,-.178,.52,.40,.004,0x2b3230);s.of('metal');s.rounded(-.02,.262,.01,.24,.07,.17,.018,0xb9bfb8);s.box(-.02,.300,.01,.25,.008,.18,0xa9b1ab);s.of('plain');s.box(-.02,.3055,.03,.13,.002,.09,cream,0,.12);s.of('wood');for(const z of [-.05,-.03])s.box(.20,.232,z,.012,.010,.22,0xc9a26a);s.of('rubber');s.cylinder(.22,.455,.10,.03,.03,.03,rubber);s.of();};
const steamerDoor=s=>{s.of('metal');s.rounded(-.27,0,0,.54,.42,.018,.006,0xa9b1ab);s.box(-.46,0,.035,.018,.24,.018,chrome);for(const y of [-.10,.10])s.box(-.46,y,.020,.014,.014,.030,chrome);s.of('plain');s.box(-.22,.06,.0105,.22,.10,.002,0x16211e);s.box(-.22,-.10,.0105,.16,.05,.002,cream);s.of();};
/** Picture books with their fronts to the room; one lies open on the lowest board. */
const pictureShelf=s=>{
  const C=[0x8a4639,0x47606a,0x9a854a,0x566d5c,0x7d6a86,0xa07850];s.of('wood');for(const x of [-.74,.74])s.box(x,.60,0,.03,1.20,.34,0x84673f);s.box(0,.60,-.155,1.46,1.16,.012,walnut);
  for(let r=0;r<3;r++){const y=.40+r*.31;s.of('wood');s.box(0,y,.035-.035*r,1.45,.018,.20,0x8d7146);s.box(0,y+.035,.13-.035*r,1.45,.05,.012,0x8d7146);s.of('plain');for(let i=0;i<5;i++){if((r*5+i)%7===5)continue;const x=-.56+i*.28,c=C[(r*2+i)%6];s.box(x,y+.135,.050-.035*r,.215,.25,.012,c,0,0,-.20);s.box(x,y+.150,.062-.035*r,.13,.09,.003,[cream,0xd8b45a,0xb7c6c4][(r+i)%3],0,0,-.20);s.box(x,y+.235,.043-.035*r,.15,.018,.003,cream,0,0,-.20);}}
  s.of('wood');s.box(0,.27,.03,1.45,.025,.36,0x8d7146);s.box(0,.03,.0,1.45,.05,.32,0x84673f);s.of('plain');for(let i=0;i<9;i++)s.box(-.58+i*.045,.165+.01*(i%3),-.02,.034,.19+.02*(i%3),.22,C[(i*5)%6]);
  s.box(.36,.288,.05,.44,.010,.28,0x47606a);for(const e of [-1,1])s.box(.36+e*.108,.297,.05,.205,.008,.26,white);s.box(.36-.108,.3015,.03,.15,.001,.14,0xd8b45a);s.of('cloth');for(let i=0;i<2;i++)s.rounded(1.02,.05+i*.09,-.02+i*.02,.44,.09,.42,.04,[0x7a4238,0x47606a][i]);s.of();
};
const pageLeaf=s=>{s.of('plain');s.box(.10,0,0,.20,.0016,.25,0xe8e2cc);s.box(.10,.0014,-.02,.15,.0008,.13,0x8fae9c);s.box(.10,.0014,.09,.14,.0008,.010,0x59503f);s.of();};
const lowTable=s=>{s.of('wood');s.rounded(0,.40,0,1.15,.04,.56,.012,0x6b4c35);for(const x of [-.5,.5])for(const z of [-.21,.21])s.box(x,.19,z,.045,.38,.045,walnut);s.box(0,.15,0,1.0,.02,.42,walnut);mug(s,-.36,.42,.12,0x7a4d3f);papers(s,.22,.421,.02,.2,4);s.of('plain');for(let i=0;i<4;i++)s.box(-.10+.01*i,.168+i*.012,0,.22,.011,.29,[0x8a4e42,0x49687a,0xb8a468,0x5e7360][i],0,.05*i);s.of();};
const drawing=s=>{s.of('plain');s.box(0,.001,0,.30,.002,.21,0xece6d2);s.box(-.055,.0025,-.045,.055,.001,.055,0xe2b84c,0,.78);for(let i=0;i<6;i++){const a=i*P/3;s.box(-.055+cos(a)*.058,.0025,-.045+sin(a)*.058,.026,.001,.005,0xd8923f,0,-a);}s.box(-.055,.0025,.040,.028,.001,.060,0x47606a);s.oval(-.055,.0025,.002,.014,.001,.014,0xb98b6a);s.box(.065,.0025,.050,.020,.001,.036,0x8a4639);s.oval(.065,.0025,.026,.010,.001,.010,0xb98b6a);s.box(0,.0025,.080,.24,.001,.004,0x566d5c);s.of();};
const crayon=s=>{s.of('plain');s.cylinder(0,0,0,.011,.011,.09,0x8a4639,0,H,10);s.cylinder(.054,0,0,.003,.010,.018,0x8a4639,0,-H,10);s.box(-.004,0,0,.05,.0225,.012,0xd8ccaa);s.of();};

/** Three sheets somebody pinned up over the books. */
const childrensWall=()=>words(900,300,c=>{
  c.fillStyle='#b99f78';c.fillRect(0,0,900,300);c.lineCap='round';
  const sheet=(x,tilt,draw)=>{c.save?.();c.translate?.(x,150);c.rotate?.(tilt);c.fillStyle='#ebe5d0';c.fillRect(-125,-110,250,220);draw();c.fillStyle='#8d3b30';c.beginPath();c.arc(0,-100,7,0,7);c.fill();c.restore?.();};
  const line=(ink,w,...p)=>{c.strokeStyle=ink;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();},dot=(ink,x,y,r)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill();},man=(x,y,k,ink)=>{dot('#caa07a',x,y-34*k,12*k);line(ink,9*k,[x,y-20*k],[x,y+14*k]);line(ink,5*k,[x-18*k,y-4*k],[x,y-12*k],[x+18*k,y-4*k]);line('#4a4a44',5*k,[x-10*k,y+42*k],[x,y+14*k],[x+10*k,y+42*k]);};
  sheet(150,-.05,()=>{line('#5a7a5c',7,[-105,82],[105,82]);line('#47606a',6,[-80,80],[-80,-30],[10,-30],[10,80]);for(let i=0;i<6;i++)c.fillStyle='#e2b84c',c.fillRect(-68+(i%3)*26,-16+Math.floor(i/3)*38,14,20);dot('#d8923f',70,-55,20);});
  sheet(450,.03,()=>{line('#6d6a5a',5,[0,-85],[0,-50]);dot('#e8c25a',0,-34,22);for(let i=0;i<8;i++){const a=i*P/4;line('#d8923f',4,[34*cos(a),-34+34*sin(a)],[46*cos(a),-34+46*sin(a)]);}line('#8a7a50',5,[-58,86],[-40,0]);line('#8a7a50',5,[-20,86],[-40,0]);man(-36,14,.8,'#3f5262');man(48,52,.6,'#a04a44');});
  sheet(750,-.02,()=>{line('#7d6a86',9,[-70,60],[-70,10],[30,10],[70,60]);dot('#caa07a',-52,-10,14);line('#2f6f78',4,[-30,12],[10,-40],[60,-46]);c.fillStyle='#9aa39b';c.fillRect(56,-70,40,90);dot('#7fe0a4',76,-50,8);});
});
const hills=()=>words(440,280,c=>{const g=c.createLinearGradient(0,0,0,280);g?.addColorStop?.(0,'#b9a98a');g?.addColorStop?.(1,'#6f7d6a');c.fillStyle=g||'#93947c';c.fillRect(0,0,440,280);for(const [y,h,ink] of [[150,34,'#7f8d80'],[182,26,'#5f7266'],[214,18,'#46584c']]){c.fillStyle=ink;c.beginPath();c.moveTo(0,280);for(let x=0;x<=440;x+=10)c.lineTo(x,y-h*(sin(x*.013+y)+.4*sin(x*.041)));c.lineTo(440,280);c.fill();}c.fillStyle='#c9c7ae';c.fillRect(0,236,440,14);});

// ---- what both rooms are built of ----------------------------------------------------------------------------
/** The outer wall, with windows in it: list of [from,to] along z. */
function outerWall(w,z1,z2,windows){
  const x=EAST+.11;let from=z1;for(const [a,b] of windows){w.wall(x,from-(from>z1?.01:0),x,a+.01,{thick:.22});w.window(x,a,x,b,{sill:1.06,head:2.64,thick:.22,tint:false});
    const long=b-a;pane(w,long,1.58,x,1.85,(a+b)/2,H);w.put('mullions-'+long.toFixed(1),s=>{s.of('wood');for(const u of [-long/6,long/6])s.box(u,1.85,0,.05,1.50,.07,0x4c3527);s.box(0,2.28,0,long-.1,.045,.06,0x4c3527);s.rounded(0,1.085,.14,long+.10,.035,.16,.010,0x6d5a42);s.of();},x,(a+b)/2,-H,{...loose,name:'WingLining'});from=b;}
  w.wall(x,from-.01,x,z2,{thick:.22});
}
/** The night before all these windows, one for both rooms: half a ball round the outer wall. The map is the one that
    hangs over the roof garden, with the other campus in the east (nightSky in FloorWings.js reads it the same way). */
function nightOutside(w){
  const cz=-1.76,R=13.6,position=[],uv=[],index=[],turns=20,rows=16;
  for(let j=0;j<=rows;j++)for(let i=0;i<=turns;i++){const a=i/turns*P,e=(-78+160*j/rows)*P/180;position.push(EAST+.24+R*cos(e)*sin(a),1.6+R*sin(e),cz+R*cos(e)*cos(a));uv.push(a/P/2,Math.max(0,(e*180/P+40)/130));}
  for(let j=0;j<rows;j++)for(let i=0;i<turns;i++){const a=j*(turns+1)+i,b=a+turns+1;index.push(a,a+1,b,b,a+1,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:openNight('first_campus_5f'),side:THREE.DoubleSide}));mesh.name='WingNight';w.group.add(mesh);
}
function column(w,x,z,k=.46){w.wall(x-k/2,z,x+k/2,z,{thick:k});w.put('column-'+k,columnDress(k),x,z,0,{...loose,name:'WingLining'});}
/** Chest high: one sees over it and walks round it. */
function halfWall(w,ax,az,bx,bz,tall=1.12){w.wall(ax,az,bx,bz,{tall,thick:.16});const long=Math.abs(bx-ax)+Math.abs(bz-az);w.put(`cap-${long.toFixed(2)}-${tall}`,wallCap(long,tall),(ax+bx)/2,(az+bz)/2,az===bz?0:H,{...loose,name:'WingLining'});}
/** Over a door, on the side of the room: where it goes. */
export function overDoor(w,text,x,z,yaw,wide=1.35){const [px,py,pz]=on(x,z,yaw,[0,2.71,.03]),[qx,,qz]=on(x,z,yaw,[0,0,.062]);w.put('over-door-'+wide,s=>{s.box(0,0,0,wide,.36,.05,0x2c3532);s.box(0,-.168,.008,wide,.02,.055,0xa18452);},px,pz,yaw,{y:py,solid:false});
  w.paper(words(512,124,c=>{c.fillStyle='#17403b';c.fillRect(0,0,512,124);c.fillStyle='#ede4c6';c.textAlign='center';c.textBaseline='middle';c.font='bold 62px sans-serif';c.fillText(text,256,66,480);}),wide-.05,.30,qx,py,qz,yaw);}
/** Chair and machine at a wall: x,z on the wall, yaw away from it. */
function station(w,i,x,z,yaw){
  const at=(u,v)=>{const [px,,pz]=on(x,z,yaw,[u,0,v]);return [px,pz];},child=i===4;
  w.put(child?'dialysis-chair-small':'dialysis-chair-'+i%2,U.dialysisChair([0x5a4a42,0x4b5a54][i%2],child),...at(0,1.05),yaw,child?{name:'Upper_FifthChair',data:read('chair')}:{});
  w.put(child?'dialysis-machine-on':'dialysis-machine',U.dialysisMachine(child),...at(1.0,.50),yaw);
  const [px,pz]=at(0,.014);w.paper(...plate(String(i+1),.30,.15,'#6a552c'),px,2.05,pz,yaw);
  if(child){const [sx,sz]=at(1.0,.642);w.paper(running(),.36,.18,sx,1.56,sz,yaw,{glow:true,name:'Upper_FifthScreen'});}
}

// ---- the hall ----------------------------------------------------------------------------------------------------
export function dialysisHall(zone,inner){
  addWing(zone,{id:'5f_dialysis',name:'洗腎室',rect:HALL,shared:['north','south','west'],free:['east'],through:[[12.2,-19.4,20.2,.1],[8.4,.1,16.2,10.7],inner,WINDOWS],dado:OCHRE,casing:CASING,
    openings:[{axis:'z',at:12.2,center:-1.2,width:1.5,sign:{title:'洗腎室',width:1.5}}],point:[14.9,1.7,-2.2],
    lamps:[{x:15.3,z:-7.2,color:0xd6e6e2,power:15,reach:9.5},{x:22.0,z:-11.2,color:0xd6e6e2,power:14,reach:9.5},{x:21.6,z:-3.4,color:0xe9e2c8,power:14,reach:9.5}],
    tubes:[[15.4,-4.6],[15.4,-9.4],[20.6,-11.2,true],[25.2,-11.2,true],[21.9,-6.7,true],[20.0,-2.2,true],[24.6,-2.6,true]],
    cells:[[12,-15,18.8,1],[18.8,-15,27,-4.9],[18.8,-4.9,27,1]],
    furnish(w){
      // One to four along the wall of the water room, five to eight along the west: the small one is at the turn.
      [25.45,23.5,21.55,19.6].forEach((x,i)=>station(w,i,x,-14.2,0));[-11.0,-8.75,-6.5,-4.25].forEach((z,i)=>station(w,i+4,12.31,z,H));
      for(const x of [21.0,22.95,24.9])w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),x,-13.14,-H,loose);for(const z of [-10.28,-8.03,-5.78])w.put('curtain-bay',s=>K.curtain(s,.42,1.9,0x9c9a80),13.37,z,0,loose);
      w.put('loop-north',waterLoop(8.3,[-2.45,-.5,1.45,3.4],-4.05),23.05,-14.2,0,{...loose,name:'WingLining'});w.put('loop-west',waterLoop(8.65,[-2.725,-.475,1.775,4.025],-4.25),12.31,-7.975,H,{...loose,name:'WingLining'});
      // The columns, and half-height walls between them: treatment on this side, waiting and passing on the other.
      column(w,17.4,-4.4);column(w,17.4,-10.2);column(w,26.4,-4.4);column(w,26.4,-10.2);
      halfWall(w,17.4,-6.3,17.4,-4.63);halfWall(w,17.4,-9.97,17.4,-8.3);halfWall(w,26.4,-9.97,26.4,-6.6);
      // The nurses look at all eight; the way in is from the south.
      w.put('nurses-desk-42',nursesDesk(4.2,0),22.0,-8.75,P);w.put('nurses-desk-26',nursesDesk(2.6,1),19.95,-6.85,-H);w.put('nurses-desk-20',nursesDesk(2.0,2),24.05,-7.15,H);
      w.put('desk-frame',deskFrame(4.7,3.6),22.0,-7.2,0,loose);const name=words(900,100,c=>{c.fillStyle='#6a552c';c.fillRect(0,0,900,100);c.fillStyle='#f0e6c6';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('護　理　站',450,53);});
      for(const [x,z,yaw] of [[22.0,-9.035,P],[22.0,-5.365,0],[19.645,-7.2,-H],[24.355,-7.2,H]])w.paper(name,2.4,.265,x,2.62,z,yaw);
      w.put('chair',K.chair,21.6,-7.72,.15,loose);w.put('chair',K.chair,22.95,-7.55,.5,loose);w.put('lamp-desk',K.lampDesk,23.35,-8.55,P,{y:.769,solid:false});w.put('register',I.register,22.35,-8.52,P,{y:.769,solid:false});w.put('bin',K.binSmall,20.75,-5.75);
      // By the way to the weighing: the board of the night, a desk under it.
      w.put('desk-nurse',s=>K.desk(s,1.4),15.92,-13.8);w.put('desk-set',K.deskSet,15.92,-13.8,0,{y:.775,solid:false});w.put('chair',K.chair,15.65,-13.05,P,loose);
      w.paper(whiteboard('洗腎室　一、三、五　夜班',[['1','林○○　✓'],['2','高○○　✓'],['3','吳○○　✓'],['4','蔡○○　✓'],['5','小朋友（爸爸在院內）　✓　20:00 下機','late'],['6','鄭○○　✓'],['7','王○○　✓'],['8','何○○　✓']],'#6a552c'),1.62,1.0,15.92,1.72,-14.185,0,{name:'Upper_DialysisBoard',data:read('board')});
      w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),16.95,-9.15,-H);w.put('jug-row',I.jugs,16.95,-9.15,-H,{y:.885,solid:false});w.put('trolley-dressing',dressing,16.95,-5.45,-H);w.put('trolley-dressing-2',s=>K.trolley(s,OCHRE),25.45,-9.55,.3);w.put('bins',bins,17.95,-9.2,H);
      // Before one's turn: seats back to back under the television.
      w.put('row-family-4',seat(4,OCHRE),22.6,-3.12,0);w.put('row-family-4',seat(4,OCHRE),22.6,-3.72,P);w.put('ceiling-tv',I.ceilingTv,22.6,-1.1,P,loose);w.put('plant-tall-d1',K.plantTall('snake',5),20.95,-3.42);w.put('height-scale',heightScale,17.4,-3.84,0);
      halfWall(w,24.3,-1.9,24.3,-.11,1.24);w.put('wheelchairs-h',s=>K.wheelchairBay(s,-1,2),25.5,-.72,P);
      w.paper(board('下機以後','壓好傷口，再量一次體重。\n家屬在隔壁，請先叫一聲。','#6a552c'),.86,.41,21.55,1.74,-.125,P);
      w.put('line-ochre-h',s=>{s.of('paint');s.box(0,.004,-.62,.12,.003,1.24,0xb58f3c);s.box(-.95,.004,-1.2,2.0,.003,.12,0x4a86a6);s.box(2.93,.004,-1.2,5.75,.003,.12,0xb58f3c);s.box(5.8,.004,-.62,.12,.003,1.24,0xb58f3c);s.of();},14.2,-.1,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  // The same hall goes on to the outer wall: no door between them.
  addWing(zone,{id:'5f_windows',name:'洗腎等候區',rect:WINDOWS,shared:['north','south','east'],free:['west'],through:[[12.2,-14.4,31.5,.1],[2,-2.4,12.3,-.1],[8.4,.1,31.5,10.7]],parent:'5f_dialysis',dado:OCHRE,casing:CASING,
    openings:[{axis:'z',at:26.6,center:-3.0,width:2.6},{axis:'z',at:26.6,center:-5.6,width:1.9},{axis:'z',at:26.6,center:-11.45,width:2}],point:[28.0,1.7,-3.4],
    lamps:[{x:28.8,z:-6.2,color:0xe9d8b4,power:15,reach:9.5}],tubes:[[29.2,-5.6],[30.2,-12.3,true]],
    cells:[[26,-15,32,1]],
    furnish(w){
      nightOutside(w);outerWall(w,-14.2,-.11,[[-13.6,-11.5],[-10.3,-7.9],[-6.9,-4.5],[-3.6,-1.2]]);
      // Seats that look out, something to read, a corner for children.
      w.put('sofa-3',s=>sofa(s,3,0x5f5a45),26.98,-8.2,H);w.put('armchair-hall',s=>K.armchair(s,0x5b5a45),30.45,-5.0,-H-.25);w.put('armchair-hall',s=>K.armchair(s,0x5b5a45),30.45,-6.5,-H+.25);w.put('low-table',lowTable,29.2,-5.75,H);
      w.put('play-corner',playCorner,30.05,-8.02,-.1,{name:'Fifth_PlayCorner'});w.put('plant-tall-h2',K.plantTall('snake',4),31.0,-6.75);
      // Along the south wall what is kept ready, bay by bay.
      for(const x of [26.7,29.05])halfWall(w,x,-1.9,x,-.11,1.24);w.put('stock-shelf-3',s=>K.stockShelf(s,1.5,9),27.62,-.36,P);w.put('iv',K.ivPole,28.68,-.55,0,loose);w.put('iv',K.ivPole,28.66,-1.05,.6,loose);
      // Behind glass, with a way in: the tanks everything here lives from.
      w.window(28.5,-14.2,28.5,-10.8,{sill:1.06,head:2.6});w.window(28.58,-10.8,29.5,-10.8,{sill:1.06,head:2.6});w.wall(29.5,-10.8,31.4,-10.8,{gap:[30.16,1.2]});
      w.put('clean-tank',cleanTank,29.13,-13.58);w.put('clean-tank',cleanTank,29.13,-12.42);w.put('pump',K.pump,31.0,-12.75,H);w.put('pipes-28',s=>K.pipeRun(s,2.75),29.97,-14.04,0,loose);w.put('fan-ring',fanRing,30.55,-14.19,0,{y:1.62,solid:false,name:'Fifth_FanRing'});
      overDoor(w,'純水設備',30.16,-10.72,0,1.25);
    }});
}

// ---- where the relatives wait -----------------------------------------------------------------------------------
export function relativesRoom(zone){
  addWing(zone,{id:'5f_lounge',name:'家屬休息室',rect:LOUNGE,shared:['north','west','east'],through:[[8.4,.1,16.2,10.7]],parent:'5f_reception',dado:OCHRE,casing:CASING,floor:'floorWood',
    openings:[{axis:'z',at:16.3,center:8.1,width:1.4},{axis:'x',at:0,center:20.0,width:1.4,sign:{title:'家屬休息室',width:1.6}}],sign:{title:'家屬休息室',width:1.6},point:[18.2,1.7,7.4],
    lamps:[{x:19.2,z:4.6,color:0xffe2b4,power:19,reach:9.5},{x:24.2,z:7.6,color:0xffdcae,power:18,reach:9.5},{x:28.6,z:4.2,color:0xffe2b4,power:19,reach:9.5}],borrow:['5f_or1','5f_prep','5f_recovery'],tubes:[[18.8,8.4,true],[19.4,2.8,true],[24.0,2.4,true],[29.4,5.4]],
    cells:[[16.3,0,21.4,10.8],[21.4,0,26.7,10.8],[26.7,0,31.5,10.8]],
    furnish(w){
      outerWall(w,.11,10.69,[[.9,3.5],[4.2,6.8],[7.5,10.1]]);overDoor(w,'報到處',16.41,8.1,H);overDoor(w,'洗腎室',20.0,.11,0);
      column(w,21.7,5.4);column(w,26.4,5.4);halfWall(w,21.93,5.4,26.17,5.4,1.2);
      // For the ones who come along because nobody is at home: books, a rug, somebody's chair to read from.
      w.put('picture-shelf',pictureShelf,16.62,1.75,H,{name:'Fifth_PictureShelf'});w.put('rug-read',rug(1.8,1.7,0x5b6d64,0xa8895a),18.0,1.75,0,{solid:false,name:'Wing_rug_floor'});w.put('rocker',rocker,18.25,2.55,-2.6);w.put('giraffe',giraffe,17.55,.125,0,loose);w.paper(childrensWall(),1.5,.50,16.425,1.62,1.75,H);
      // Something hot, and a table to eat at.
      w.put('tea-counter',teaCounter(3.4),23.95,.42);w.put('steamer',steamer,25.25,.36,0,{y:.90,solid:false,name:'Fifth_Steamer'});
      for(const [x,z] of [[23.0,3.1],[25.3,3.0]]){w.put('day-table',K.dayTable,x,z);for(const [u,v,yaw] of [[-.72,.12,H],[.74,-.08,-H]])w.put('home-chair-l',homeChair(0x5f5a45),x+u,z+v,yaw);}
      // The television, for the hours between.
      w.put('television',K.television,24.05,5.80);w.put('rug-tv',rug(2.7,1.5,0x7a5a44,0xa8895a),24.05,7.35,0,{solid:false,name:'Wing_rug-tv_floor'});w.put('sofa-3',s=>sofa(s,3,0x5f5a45),24.05,8.75,P);w.put('armchair-l',s=>K.armchair(s,0x6b5346),22.0,7.55,H+.25);w.put('armchair-l',s=>K.armchair(s,0x6b5346),26.1,7.55,-H-.25);w.put('low-table',lowTable,24.05,7.4);
      // Lockers, and a bench to change shoes on.
      for(const x of [18.05,19.35])w.put('small-lockers',I.smallLockers,x,10.44,P);w.put('low-seat-l',s=>{s.of('wood');s.rounded(0,.42,0,1.6,.05,.36,.012,0x76543b);for(const x of [-.65,.65])s.box(x,.20,0,.06,.40,.30,walnut);s.of('cloth');s.rounded(.42,.49,0,.36,.09,.26,.035,0x57382a);s.of();},18.7,9.25);
      w.put('fish-tank',fishTank,22.3,10.42,P);w.put('blanket-shelf',s=>{s.of('wood');for(const x of [-.72,.72])s.box(x,.62,0,.03,1.24,.42,0x84673f);for(let j=0;j<3;j++){s.of('wood');s.box(0,.08+j*.40,0,1.44,.024,.42,0x8d7146);if(j<3)for(let i=0;i<3;i++)linens(s,-.46+i*.46,.092+j*.40,0,.40,.36,2+(i+j)%3,i+j*4);}s.of();},25.2,10.44,P);
      w.put('planter-18',s=>K.planterBox(s,1.8),19.85,5.75,H);
      w.paper(hills(),1.10,.70,28.4,1.68,10.675,P);w.put('frame-hills',paneFrame(1.10,.70,0x4a3528),28.4,10.685,P,{y:1.68,solid:false});
      // Four to lie back in, looking at the hill.
      [[1.75,0,0],[3.75,1,0],[6.6,0,1],[8.65,1,0]].forEach(([z,k,j])=>{w.put(`recliner-${k}${j}`,recliner([0x6b5346,0x4b5a54][k],!!k,!!j),28.75,z,H,j?{name:'Fifth_JacketChair'}:{});w.put('side-table',sideTable,28.9,z+.78);});
      for(const z of [2.75,5.15,7.75])w.put('curtain-rest',s=>K.curtain(s,.7,2.0,0x9c8f74),28.6,z,0,loose);
      w.put('plant-tall-l1',K.plantTall('money',6),30.9,10.2);w.put('plant-tall-l2',K.plantTall('snake',9),30.95,.62);w.put('bin',K.binSmall,21.95,.32);
      w.paper(board('家屬休息室','借躺椅，先登記姓名。\n叫到號碼，再進洗腎室。','#6a552c'),.86,.41,16.425,1.72,6.75,H);
      w.paper(written(520,700,(c,W,Y)=>{aged(c,W,Y,'#dcd5bb');c.fillStyle='#6a552c';c.fillRect(0,0,W,84);pen(c,'陪同家屬登記　10/12',W/2,56,38,'#efe6cb',{align:'center'});[['1','太太','20:45 接走'],['2','兒子','20:40 接走'],['3','女兒','20:50 接走'],['4','先生','20:40 接走'],['5','爸爸','去看燈，馬上回來'],['6','太太','20:45 接走'],['7','孫子','20:55 接走'],['8','弟弟','20:50 接走']].forEach(([a,b,t],i)=>{const y=142+i*62,late=i===4;pen(c,a,34,y,30,'#5a4a36');pen(c,b,96,y,30,'#26332d');pen(c,t,214,y,30,late?'#8d3b30':'#26332d');c.fillStyle='rgba(70,60,44,.30)';c.fillRect(28,y+16,W-56,2);});pen(c,'第五格沒有人來簽。',W-34,Y-34,28,'#8d3b30',{align:'right'});}),.62,.835,21.45,1.60,.125,0);
    }}).bias=9; // seen from the hall it is lit before the store rooms are
}

/** What answers in them (RoomMoments.js). */
export const dialysisMoments=({piece,ramp,swell},S)=>({
  '5f_dialysis'(w,m){
    // The one machine that is on.
    const set=w.group.getObjectByName('Wing_dialysis-machine-on');if(!set)return;
    const wheels=[-.11,.12].map((x,i)=>piece(set,'pump-wheel-'+i,s=>{s.of('metal');s.box(0,0,0,.125,.026,.014,0x23292a);s.cylinder(0,0,.004,.020,.020,.022,0xa9b1ab,H);for(const e of [-1,1])s.cylinder(e*.055,0,.006,.014,.014,.024,0xc6ccc6,H);s.of();},x,1.27,.226));
    m.add(set,{id:'DIALYSIS_PUMP',label:'看一下 5 號機',long:7,hold:3,when:1.4,say:['轉子轉了一圈又一圈，管子裡沒有血。螢幕從 20:00 一直數到現在。','又轉起來了。沒有人來按結束，姓名那一格只寫「小朋友」。'],sound:(s,p)=>S.motorSound(s,p,5.6),
      play:t=>wheels.forEach((wheel,i)=>{wheel.rotation.z=(i?-1:1)*P*6*ramp(t,.2,6.6)*(t>=7?0:1);})});
  },
  '5f_windows'(w,m){
    const table=w.group.getObjectByName('Fifth_PlayCorner');
    if(table){piece(table,'child-drawing',drawing,.10,.410,.16,.3);const pen=piece(table,'child-crayon',crayon,-.13,.421,.24,.5);
      m.add(table,{id:'PLAY_CRAYON',label:'看看桌上的畫',long:6.8,hold:3,when:1.8,say:['蠟筆自己滾了半圈。紙上畫著一盞燈，燈下面站著爸爸。','又滾了半圈。旁邊歪歪地寫著：「修好了就回家。」'],sound:(s,p)=>S.slideSound(s,p,.8),
        play:t=>{const k=swell(t,.3,1.7,5.0,6.5);pen.position.x=-.13+.12*k;pen.position.z=.24-.065*k;pen.rotation.x=P*1.5*k;}});}
    const ring=w.group.getObjectByName('Fifth_FanRing');
    if(ring){const vanes=piece(ring,'fan-vanes',fanVanes,0,0,.078);
      m.add(ring,{id:'WATER_FAN',label:'拍一下排風扇',long:8.6,hold:3,when:2.8,say:['風扇轉了幾圈，慢慢停住。兩桶水都是滿的，今晚只用掉八個人的份。','又轉起來。風是熱的，帶一點焦味。'],sound:(s,p)=>{S.knockSound(s,p,[0],120);S.motorSound(s,p,6.8);},play:t=>{vanes.rotation.z=P*14*ramp(t,.2,8.4)*(t>=8.6?0:1);}});}
  },
  '5f_lounge'(w,m){
    const box=w.group.getObjectByName('Fifth_Steamer');
    if(box){const door=piece(box,'steamer-door',steamerDoor,.27,.22,.212);
      m.add(box,{id:'LOUNGE_STEAMER',label:'打開蒸飯箱',long:7.6,hold:3,when:1.6,say:['便當還是溫的。條子上寫：「妳先吃，爸爸看完燈就上來。」','還是溫的。旁邊兩雙筷子，都沒有拆。'],sound:(s,p)=>{S.clickSound(s,p);S.spraySound(s,p,1.6);},play:t=>{door.rotation.y=1.85*swell(t,.2,1.3,5.6,7.2);}});}
    const shelf=w.group.getObjectByName('Fifth_PictureShelf');
    if(shelf){const leaf=piece(shelf,'picture-page',pageLeaf,.36,.303,.05);
      m.add(shelf,{id:'LOUNGE_BOOK',label:'看看攤開的圖畫書',long:6.8,hold:3,when:1.6,say:['書自己翻了一頁。借書卡上沒有名字，只寫了「小朋友」。','又翻一頁。畫裡的小女孩坐在椅子上，等人來接。'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{leaf.rotation.z=P*.985*swell(t,.3,1.5,5.0,6.4);}});}
  }
});
