import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {asset} from './ArtDetails.js';
import {buildDeskCluster,buildSupplyCabinet} from './ClinicalDressing.js';
import {oneMeshEach} from './HidingSpots.js';
import * as K from './WingKit.js';
import {nightWindow} from './WingWindows.js';
import {coatHung,linens,sofa} from './FinishPieces.js';
import {rug} from './CareHomeKit.js';
import {Fitted,aged,bookRow,hungCoat,mug,noodleCup,paperStack,pen,slippers,tableLamp,thrownBlanket,written} from './FittedPieces.js';

// Three rooms for sleeping between two calls. 4F has belonged to the same careful
// people for twenty years; 203 is a bed that is never quite cold, used by whoever comes
// off the bridge; 5F is where the youngest doctors live out of their bags.
// Nothing here is a clue and nothing stands in front of one.
const ink=0x2c3633,cream=0xd9d1b8,moss=0x5d7a6d,brass=0xb29a63,brick=0x8a4a38,sky=0x6b8790,white=0xd8d6c9,khaki=0x9a8b66;

function calendar(month,marks,note){
  return written(420,600,(c,w,h)=>{
    aged(c,w,h,'#e8e0ca');c.fillStyle='#6f8f86';c.fillRect(0,0,w,226);
    // A mountain, a lake and a printer's sky.
    c.fillStyle='#c4cfbd';c.fillRect(0,0,w,120);c.fillStyle='#5c7a72';c.beginPath();c.moveTo(0,150);c.lineTo(90,66);c.lineTo(170,128);c.lineTo(270,48);c.lineTo(w,140);c.lineTo(w,226);c.lineTo(0,226);c.fill();c.fillStyle='#87a39a';c.fillRect(0,176,w,50);
    pen(c,month,w/2,280,46,'#7a3328',{align:'center',family:'serif'});
    for(let d=0;d<31;d++){const x=36+((d+4)%7)*58,y=334+Math.floor((d+4)/7)*46;pen(c,String(d+1),x,y,24,(d+4)%7===0?'#a03c2c':'#39443f',{align:'center'});
      if(marks.includes(d+1)){c.strokeStyle='#a03c2c';c.lineWidth=3;c.beginPath();c.ellipse(x,y-8,22,17,.2,0,7);c.stroke();}}
    pen(c,note,24,h-16,21,'#28536a',{family:'cursive'});
  });
}
const note=(lines,color='#e9dfa6')=>written(200,200,(c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);c.fillStyle='rgba(90,70,30,.16)';c.fillRect(0,0,w,18);lines.forEach((t,i)=>pen(c,t,16,58+i*40,26,'#3a4a44',{family:'cursive'}));});

function hookRail(k,x,z,yaw,width,hang){
  k.at(x,0,z,yaw,r=>{r.box('oak',0,1.72,.014,width,.09,.026,0xffffff,{r:.006});
    const n=Math.round(width/.26);for(let i=0;i<n;i++){const hx=(i-(n-1)/2)*(width/n);r.rod('steel',hx,1.72,.045,.007,.009,.05,0xffffff,{rx:Math.PI/2,seg:10});r.rod('steel',hx,1.735,.072,.012,.012,.014,0xffffff,{rx:Math.PI/2,seg:12});}
    hang(r,n,i=>(i-(n-1)/2)*(width/n));});
}
function lanyard(k,x,color,z=.075){k.pipe('plastic',[[x-.012,1.72,z],[x-.055,1.52,z+.006],[x,1.33,z+.01],[x+.055,1.52,z+.006],[x+.012,1.72,z]],.0035,color);k.box('plastic',x,1.285,z+.012,.062,.088,.004,cream,{r:.002});k.box('plastic',x,1.312,z+.0145,.062,.020,.001,color,{r:.0002});}
function kettle(k,x,y,z,color=0xb8b2a2){
  k.turned('steel',x,y,z,[[0,0],[.082,0],[.088,.02],[.082,.10],[.055,.145],[.03,.152],[.012,.165],[0,.165]],color,26);k.box('plastic',x,y+.02,z,.18,.018,.18,ink,{r:.008});
  k.pipe('plastic',[[x-.055,y+.13,z],[x-.115,y+.175,z],[x-.125,y+.09,z],[x-.085,y+.045,z]],.010,ink);k.pipe('steel',[[x+.072,y+.07,z],[x+.10,y+.105,z],[x+.118,y+.135,z]],.012,color);k.rod('plastic',x,y+.176,z,.012,.014,.022,ink);
}
function clockRadio(k,x,y,z,yaw){
  k.at(x,y,z,yaw,r=>{r.box('walnut',0,.055,0,.27,.105,.12,0xffffff,{r:.012});r.box('plastic',-.045,.062,.0605,.13,.05,.003,0x1d2522,{r:.002});for(let i=0;i<4;i++)r.box('plastic',-.09+i*.03+(i>1?.008:0),.062,.063,.013,.026,.001,0xd07a45,{r:.0004});
    for(let i=0;i<6;i++)r.box('plastic',.082,.034+i*.011,.061,.07,.004,.002,0xb9ac8a,{r:.0008});for(const s of [-.02,.03])r.rod('plastic',s,.112,0,.012,.013,.01,cream);});
}
function crate(k,x,z,yaw,w,h,d,color=0x9a7c56){k.at(x,0,z,yaw,r=>{r.box('plastic',0,h/2,0,w,h,d,color,{r:.004});r.box('plastic',0,h+.002,0,w*.96,.003,.05,0xc9b887,{r:.001});for(const s of [-1,1])r.box('plastic',s*w*.25,h+.012,d*.2,w*.46,.004,d*.5,color,{r:.001,rz:s*.34});});}

/** 4F, first campus: kept in order. A made bed behind a curtain, books by height. */
export function furnishFirstDutyRoom(zone){
  const k=new Fitted(zone,{name:'DutyRoom4F_Lived'});
  // The curtain round the bed runs on an old brass rail and is always drawn as far as the pillow.
  k.pipe('iron',[[-13.86,2.24,6.60],[-12.4,2.24,6.60],[-11.72,2.24,6.68],[-11.62,2.24,7.2],[-11.62,2.24,9.86]],.011,0xffffff);
  for(const [x,z] of [[-12.4,6.60],[-11.62,8.4]])k.rod('iron',x,2.72,z,.006,.006,.95);
  k.drape((u,v)=>[-13.84+u*.98,2.22-v*1.78,6.60+.044*Math.sin(u*40)*(.6+.4*v)],0x7e9385,90,4);
  for(let i=0;i<8;i++)k.ring('iron',-13.80+i*.13,2.235,6.60,.018,.0035,0xffffff,{ry:Math.PI/2});
  // Rug, worn where two feet land.
  for(let i=0;i<9;i++)k.box('cloth',-10.93,.006,6.72+i*.135,.92,.010,.128,[0x6b4a3f,0x8c8064,0x596a62][i%3],{r:.003});
  for(const s of [-1,1])for(let i=0;i<24;i++)k.box('cloth',-11.37+i*.038,.004,7.26+s*.62,.007,.004,.055,0x8c8064,{r:.001});
  // Shelf with everything that has been left to whoever comes next. East wall, past the door.
  k.at(-8.28,0,7.72,-Math.PI/2,s=>{
    s.box('walnut',0,.045,0,1.16,.09,.29,0xffffff);for(const x of [-.57,.57])s.box('walnut',x,.55,0,.028,1.1,.30,0xffffff,{r:.005});for(const y of [.10,.44,.78,1.10])s.box('walnut',0,y,0,1.16,.024,.30,0xffffff,{r:.005});s.box('walnut',0,.6,-.142,1.13,1.0,.010,0xffffff,{r:.002});
    bookRow(s,-.54,.112,.02,1.02,.20,3);bookRow(s,-.54,.452,.02,.74,.19,8);bookRow(s,-.30,.792,.02,.80,.18,5);
    s.box('oak',.39,.53,.02,.24,.14,.18,0xffffff,{r:.006});s.box('plastic',-.44,.87,.03,.15,.15,.13,brick,{r:.01});
    clockRadio(s,-.33,1.113,.02,.12);tableLamp(s,.40,1.113,-.01,0x7a3f31);mug(s,.10,1.113,.05,0x9fb0a6);
    s.box('oak',-.02,1.20,-.09,.17,.21,.012,0xffffff,{r:.004,rx:-.16});
  });
  k.block(-8.44,7.13,-8.12,8.31,1.12);
  // Hooks between the desk and the door: two coats that are washed every Friday.
  hookRail(k,-8.11,3.95,-Math.PI/2,1.04,(r,n,at)=>{hungCoat(r,at(0),1.68,white,1.02);hungCoat(r,at(1)+.05,1.68,0xcfcbb9,.98,.02);lanyard(r,at(3),0x35645a);});
  // The small refrigerator hums all night. Tea on top of it, never on the desk.
  k.box('enamel',-8.43,.435,2.44,.52,.83,.54,cream,{r:.03});k.box('enamel',-8.43,.60,2.722,.50,.46,.03,cream,{r:.014});k.box('enamel',-8.43,.20,2.722,.50,.28,.03,cream,{r:.014});k.box('steel',-8.64,.58,2.752,.02,.17,.022,0xffffff,{r:.006});k.box('plastic',-8.43,.015,2.44,.48,.03,.5,ink);
  k.box('plastic',-8.43,.856,2.44,.40,.012,.30,0x7d5f45,{r:.004});kettle(k,-8.32,.862,2.42);mug(k,-8.54,.862,2.36,moss,false);mug(k,-8.55,.862,2.52,0xc7b27c,false);k.turned('enamel',-8.44,.862,2.56,[[0,0],[.035,0],[.037,.10],[.03,.112],[0,.115]],brick,18);
  k.block(-8.71,2.16,-8.15,2.76,1.0);
  k.sheet(note(['名牌自己插','別替人插'],'#d9e0c4'),.10,.10,-8.40,.63,2.739,0,{roll:.05});
  // Desk: only what tonight needs.
  paperStack(k,-10.70,.764,2.98,5,.06);k.box('plastic',-10.70,.792,2.98,.18,.004,.05,0x5c4a34,{r:.001});k.turned('enamel',-9.27,.762,2.86,[[0,0],[.036,0],[.038,.098],[.034,.098],[.032,.008],[0,.008]],0x55786d,18);for(let i=0;i<4;i++)k.rod('plastic',-9.285+i*.011,.875,2.855+(i%2)*.012,.004,.004,.15,[0x27445c,0x8a3222,ink,0x3f6b54][i],{rz:(i-1.5)*.14,seg:8});
  k.sheet(calendar('10 月',[12],'十二日　值班'),.40,.57,-8.92,1.62,2.118,0,{name:'DutyRoom4F_Calendar'});
  k.rod('steel',-8.92,1.915,2.13,.006,.006,.02,0xffffff,{rx:Math.PI/2,seg:8});
  // By the bathroom door a towel, and a bag for the laundry.
  k.pipe('steel',[[-11.385,1.24,2.38],[-11.32,1.24,2.38],[-11.32,1.24,2.96],[-11.385,1.24,2.96]],.009);k.drape((u,v)=>[-11.305+.010*Math.sin(u*9),1.25-v*.62,2.46+u*.42+.012*Math.sin(v*7)],0xb4a987,14,12);k.drape((u,v)=>[-11.335-.008*Math.sin(u*9),1.25-v*.44,2.46+u*.42],0xa99d7c,10,8);
  // Under the bed: a suitcase that has not been opened for some time.
  k.box('walnut',-11.98,.135,7.35,.22,.23,.62,0xffffff,{r:.02});for(const z of [7.18,7.52])k.box('steel',-11.866,.16,z,.006,.045,.05,0xffffff,{r:.002});k.box('plastic',-11.866,.19,7.35,.02,.02,.14,0x4a3527,{r:.006});
  // A folded blanket at the foot, corners square.
  for(let i=0;i<3;i++)k.box('cloth',-12.5,.70+i*.045,8.55,.66-.02*i,.044,.36,i===1?0x99a68f:0x7f8f80,{r:.016});
  k.sheet(written(560,300,(c,w,h)=>{aged(c,w,h,'#dcd7c4');c.fillStyle='#204d37';c.fillRect(0,0,w,56);pen(c,'值班室公約',w/2,41,34,'#ece4c6',{align:'center'});['一、名牌自己插，自己拔','二、交班要見到人','三、有人在睡，燈只開床頭那盞'].forEach((t,i)=>pen(c,t,28,116+i*62,29));}),.62,.33,-8.118,1.58,4.86,-Math.PI/2,{name:'DutyRoom4F_Rules'});
  k.done();
  const lamp=new THREE.PointLight(0xffc386,3.2,3.4,2);lamp.position.set(-8.62,1.42,7.36);lamp.name='DutyRoom4F_ShelfLamp';zone.zoneGroup.add(lamp);
}

/** 203, second campus: right of the lifts, like the duty room three floors higher, and as far as the outer wall. Everybody
    who comes off the bridge lies down here for ten minutes, nobody stays: two beds, a sofa, a tap. The half by the door
    was drawn with that door to the south; the whole of it is turned. */
export function passageDutyRoom(zone){
  addWing(zone,{id:'s2_duty',name:'醫師值班室',code:'203',rect:[80.11,4.72,92.68,12.39],shared:['west'],openings:[{axis:'z',at:80,center:8.5,width:1.4}],sign:{title:'203　醫師值班室',width:1.75},
    dado:0x5a6f66,point:[81.35,1.7,8.5],cells:[[80,4.6,86,12.6],[86,4.6,92.8,12.6]],lamps:[{x:83.1,z:8.1,y:2.7,color:0xe6dcbc,power:11,reach:7},{x:82.12,z:11.7,y:.92,color:0xffc081,power:3.6,reach:3.6},{x:88.9,z:8.4,y:2.7,color:0xe6dcbc,power:12,reach:7.5}],
    // Two of the laboratory next door and one of the hall come over while somebody is in here.
    borrow:['s2_lab','s2_lab','bridge_bay'],tubes:[[83.0,8.0],[88.9,8.4]],
    furnish(w){
      const turned=new THREE.Group();turned.name='DutyRoom203';turned.position.set(...TURNED);turned.rotation.y=-Math.PI/2;w.group.add(turned);turned.updateMatrixWorld(true);
      const m=zone.gf.materials,own={gf:zone.gf,zoneGroup:turned,colliders:[],interactables:zone.interactables},box=(x,z,wide,deep,h)=>own.colliders.push(new THREE.Box3(new THREE.Vector3(x-wide/2,0,z-deep/2),new THREE.Vector3(x+wide/2,h,z+deep/2)).applyMatrix4(turned.matrixWorld));
      buildDeskCluster(turned,m,{x:69.62,z:7.95,chairs:1,name:'Second2F_DoctorDutyDesk'});const stock=buildSupplyCabinet(turned,own,{x:69.25,z:-1.77,name:'Second2F_DoctorShelf'});
      stock.traverse(o=>{if(o.material===m.lightWarm)o.material=m.bedSheet;});oneMeshEach(stock);asset(turned,'hospitalBed',[74.02,0,8.38],[1,1,.9]);
      box(69.62,7.95,1.65,.8,.78);box(69.2,8.87,.58,.58,1.1);box(74.02,8.38,1.14,2.06,.96);lived(zone,w.group);zone.colliders.push(...own.colliders);
      w.put('coat-stand-duty',K.coatStand,80.55,11.35);
      // The far half: the second bed, a tap, a sofa, and a table for whoever cannot sleep.
      w.put('sink-unit',s=>K.sinkUnit(s),84.95,5.02);w.put('sofa-duty',s=>sofa(s,3,0x5a5148),87.35,5.16);
      w.put('rug-duty',rug(3.0,2.2,0x6b5a48,0xa9966c),86.9,8.85,0,{solid:false});w.put('day-table',K.dayTable,86.95,8.9);w.put('armchair-duty',s=>K.armchair(s,0x5f6a52),85.75,8.95,Math.PI/2);w.put('chair-'+0x5a4632,s=>K.chair(s,0x5a4632),88.0,8.75,-Math.PI/2);w.put('duty-supper',supper,86.95,8.9,.2,{y:.742,solid:false});
      const second=w.asset('hospitalBed',90.4,11.7,Math.PI/2,[1,1,.9],2.06,1.12,.96);second.name='DutyRoom203_SecondBed';w.put('spare-blanket',s=>linens(s,0,0,0,.60,.42,3,4),89.72,11.72,Math.PI/2,{y:.66,solid:false});
      w.put('plant-tall-duty',K.plantTall('snake',7),88.75,11.95);nightWindow(w,1.75,1.05,86.55,12.365,Math.PI,41,false);nightWindow(w,1.2,1.05,92.655,7.85,-Math.PI/2,42,true);
      w.put('coat-rail-duty',coatRail,84.75,12.365,Math.PI,{solid:false});
    }});
  zone.wings.at(-1).bias=0;
}
/** What two people had between two calls, and the cards they did not finish. */
const supper=s=>{
  s.of('plain');for(const [x,z,t] of [[-.20,.10,.2],[-.13,.13,.5],[-.05,.12,.9]])s.box(x,.002,z,.058,.0025,.088,0xd2d1c5,0,t);
  s.of('paint');for(const [x,z,c] of [[.16,-.10,0xb3472f],[-.14,-.18,0x55786d]]){s.lathe(x,0,z,[[0,0],[.036,0],[.049,.095],[.052,.10],[.046,.10],[.034,.012]],c,undefined,18);s.of('wood');s.box(x+.01,.108,z,.19,.006,.006,0xc9a26c,0,.5);s.box(x+.01,.108,z+.014,.19,.006,.006,0xc9a26c,0,.42);s.of('paint');}
  s.cylinder(.20,.058,.16,.031,.031,.115,0x6b8790,0,0,14);s.of();
};
/** Where wet things hang, over a sheet of newspaper. The coat on it is a piece of its own: it answers (RoomMoments.js). */
const coatRail=s=>{
  s.of('wood');s.rounded(0,1.80,.012,.96,.09,.026,.006,0x4a3528);for(const x of [-.32,0,.32]){s.of('metal');s.tube([[x,1.82,.03],[x,1.815,.08],[x,1.855,.095]],.007,0x9c8450,5);}
  s.of('plain');s.box(0,.003,.16,.62,.004,.42,0xb3ad98,0,.08);for(let i=0;i<7;i++)s.box(-.18+i*.06,.0055,.16,.040,.001,.30,0x8d8a7c,0,.08);s.of();
};
/** From its hook downwards. The hem is dark: wet as far as the knee. */
export const wetCoat=s=>{coatHung(s,0,-.02,0,0xd2d1c5,0,.76);s.of('cloth');for(const e of [-1,1])s.drape(0,-.755,e*.054,.495,-1.06,2.4,.026,0x827c69,1.05);s.of();};
/** Where the drawing of the room begins, once it is turned. */
const TURNED=[90.5,0,-63.5];
function lived(zone,parent){
  const k=new Fitted(zone,{name:'DutyRoom203_Lived',x:TURNED[0],z:TURNED[2],yaw:-Math.PI/2,parent});
  // Half a curtain, because the door is always open.
  k.pipe('steel',[[75.78,2.30,7.05],[74.1,2.30,7.05],[73.32,2.30,7.18],[73.26,2.30,7.9],[73.26,2.30,9.7],[73.5,2.30,9.84],[75.78,2.30,9.84]],.012);for(const [x,z] of [[74.1,7.05],[73.26,8.8],[74.6,9.84]])k.rod('steel',x,2.75,z,.006,.006,.9);
  k.drape((u,v)=>[73.26+.055*Math.sin(u*42)*(.75+.35*v),2.28-v*1.72,7.62+u*1.02],0xa08f6a,90,4);
  k.sheet(written(420,170,(c,w,h)=>{aged(c,w,h,'#e6dcb8');pen(c,'有人在睡',w/2,74,54,'#7a3328',{align:'center',family:'serif'});pen(c,'過橋回來的人請輕聲',w/2,132,28,'#3a4a44',{align:'center'});}),.36,.146,73.185,1.52,8.12,-Math.PI/2,{roll:.03,name:'DutyRoom203_Sleeper'});
  thrownBlanket(k,74.02,.665,8.02,.96,1.25,0x77858c,{hang:.30,side:-1});
  // Crate for a bedside table; the alarm clock has been dropped more than once.
  k.at(75.34,0,8.25,-Math.PI/2,s=>{for(let i=0;i<4;i++){s.box('pine',0,.07+i*.125,.215,.46,.085,.014,0xffffff,{r:.004});s.box('pine',0,.07+i*.125,-.215,.46,.085,.014,0xffffff,{r:.004});}for(const x of [-.215,.215]){s.box('pine',x,.26,0,.018,.50,.42,0xffffff,{r:.004});}s.box('pine',0,.515,0,.50,.022,.47,0xffffff,{r:.004});
    tableLamp(s,-.13,.527,-.08,0x8a5a3a);s.rod('enamel',.10,.59,.05,.052,.052,.045,brick,{rx:Math.PI/2});s.rod('plastic',.10,.59,.0745,.045,.045,.003,cream,{rx:Math.PI/2});s.box('plastic',.10,.605,.077,.003,.03,.001,ink,{r:.0002});s.box('plastic',.112,.588,.077,.022,.003,.001,ink,{r:.0002});for(const a of [-1,1])s.rod('steel',.10+a*.033,.652,.05,.017,.017,.012,0xffffff,{rz:a*.5});
    s.box('plastic',-.02,.535,.12,.12,.018,.175,sky,{r:.002,ry:.4});});
  k.block(75.08,8.0,75.62,8.52,.55);
  // Lockers without names. The strips have been peeled off and written over.
  k.at(68.42,0,9.86,Math.PI/2,s=>{for(let i=0;i<3;i++){const x=(i-1)*.345;s.box('enamel',x,.93,0,.338,1.80,.40,[0x6f8a80,0x687f78,0x73897a][i],{r:.008});s.box('enamel',x,.93,.204,.318,1.74,.014,[0x789488,0x6f8a80,0x7a9184][i],{r:.004});for(let j=0;j<4;j++)s.box('plastic',x,1.60-j*.032,.2125,.17,.008,.002,ink,{r:.0006});
      s.box('steel',x+.115,.98,.222,.020,.10,.022,0xffffff,{r:.006});s.box('plastic',x,1.42,.2125,.12,.034,.002,[0xcfc6a8,0xb9ae90,0xd6cdb2][i],{r:.0006,rz:(i-1)*.03});}
    s.box('iron',0,.03,0,1.03,.06,.38,0xffffff);s.box('plastic',-.345,1.18,.2125,.075,.075,.002,0xb3472f,{r:.0006,rz:.3});s.rod('plastic',-.27,1.10,.2125,.032,.032,.002,0xc9a24a,{rx:Math.PI/2});s.box('plastic',.35,1.24,.2125,.10,.06,.002,sky,{r:.0006,rz:-.12});s.rod('iron',.115,.905,.24,.016,.016,.02,0xffffff,{rx:Math.PI/2});s.ring('steel',.115,.928,.24,.012,.003);
    s.box('plastic',.08,1.93,-.02,.52,.19,.30,0x9a7c56,{r:.004,ry:.06});s.box('plastic',.08,2.026,-.02,.50,.003,.05,0xc9b887,{r:.001,ry:.06});});
  k.block(68.2,9.33,68.64,10.39,1.86);
  // Whoever is awake writes it on the board above the desk.
  k.box('oak',68.225,1.72,7.95,.026,.78,1.22,0xffffff,{r:.006});
  k.sheet(written(768,480,(c,w,h)=>{c.fillStyle='#dfe0d6';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(90,110,120,.05)';c.fillRect((i*97)%w,(i*53)%h,150,14);}
    pen(c,'誰在睡　寫全名',34,66,40,'#7a3328');[['值班醫師','？'],['值班醫師','？'],['','寫職稱叫不到人']].forEach(([a,b],i)=>{pen(c,a,40,150+i*78,36,'#2f5a73',{family:'cursive'});pen(c,b,i===2?40:220,150+i*78,36,'#2f5a73',{family:'cursive'});});
    c.fillStyle='rgba(120,130,130,.35)';c.fillRect(420,120,260,56);pen(c,'燈不要全開',430,430,32,'#5a6b62',{family:'cursive'});}),1.14,.70,68.241,1.72,7.95,Math.PI/2,{name:'DutyRoom203_Board'});
  k.box('oak',68.27,1.335,7.95,.06,.014,.80,0xffffff,{r:.004});for(let i=0;i<3;i++)k.rod('plastic',68.275,1.352,7.72+i*.16,.008,.008,.12,[brick,0x2f5a73,ink][i],{rx:Math.PI/2,seg:10});
  // Desk of people who eat standing up.
  noodleCup(k,69.02,.762,8.20);noodleCup(k,69.13,.762,8.12,0x55786d);k.box('plastic',70.22,.772,7.80,.23,.016,.31,0x3c4b47,{r:.004,ry:.3});paperStack(k,70.22,.782,7.80,2,.3);
  // Boxes from the shop, water, and shoes that stand where they fell.
  crate(k,70.28,-1.77,.10,.42,.30,.32);k.at(0,.30,0,0,s=>crate(s,70.25,-1.79,-.12,.36,.22,.28,0xa98a60));
  for(let i=0;i<3;i++)k.turned('plastic',70.22,0,-1.38+i*.13,[[0,0],[.043,0],[.045,.02],[.045,.19],[.02,.235],[.016,.26],[0,.262]],0x9fb6b4,16);
  k.block(70.05,-1.96,70.52,-1.05,.55);
  slippers(k,73.02,8.15,Math.PI/2+.25);slippers(k,73.05,9.05,Math.PI/2-.5,0x7a4a3c);
  k.box('cloth',72.86,.006,8.65,.52,.010,1.5,0x6b5a48,{r:.004});for(const z of [8.05,9.25])k.box('cloth',72.86,.0085,z,.52,.008,.06,0xa9966c,{r:.002});
  // Raincoats and one umbrella for the bridge, next to the coat hooks.
  k.box('enamel',75.62,.20,10.02,.26,.38,.26,ink,{r:.02});for(const [dx,dz,c,l] of [[.04,.03,moss,.05],[-.05,-.04,brick,-.09]]){k.rod('cloth',75.62+dx,.56,10.02+dz,.026,.012,.72,c,{rz:l});k.pipe('oak',[[75.62+dx-l*.5,.92,10.02+dz],[75.62+dx-l*.6,1.0,10.02+dz],[75.66+dx-l*.6,1.03,10.02+dz],[75.69+dx-l*.6,.99,10.02+dz]],.010,0xffffff);}
  k.block(75.48,9.88,75.78,10.16,.9);
  k.done();
}

/** 5F, second campus: three first-years, one bed. o is the campus offset. */
export function furnishSecondDutyRoom(zone,o){
  const k=new Fitted(zone,{name:'DutyRoom5F_Lived',x:o}),E=13.89,N=2.11;
  // Nobody has made this bed since it was delivered.
  thrownBlanket(k,12.3,.665,6.62,.92,1.10,0x9a6a52,{hang:.34,side:-1});
  k.drape((u,v)=>[12.05+u*.62+.03*Math.sin(v*6),.735+.05*Math.sin(u*7)*Math.sin(v*5)+.025,7.45+v*.42],0xb9bdb4,16,12);
  // Cork board over the desk: timetable, polaroids, one bad drawing, the number of a noodle shop.
  k.box('oak',12.0,1.79,N+.018,1.66,.92,.030,0xffffff,{r:.006});k.box('plastic',12.0,1.79,N+.030,1.58,.84,.014,0xa58a5f,{r:.004});
  const pin=(map,w,h,x,y,roll)=>{k.sheet(map,w,h,x,y,N+.0405,0,{roll,name:'DutyRoom5F_Pinned'});const up=h*.5+.002,side=w*.06;k.rod('plastic',x+side*Math.cos(roll)-up*Math.sin(roll),y+up*Math.cos(roll)+side*Math.sin(roll),N+.048,.008,.006,.014,[brick,0x2f5a73,0xc9a24a][Math.round(x*7)%3],{rx:Math.PI/2,seg:10});};
  pin(written(480,340,(c,w,h)=>{aged(c,w,h,'#e5e0d0');pen(c,'輪班',20,44,30,'#7a3328');for(let r=0;r<4;r++)for(let i=0;i<7;i++){c.strokeStyle='#9a9480';c.strokeRect(18+i*63,64+r*62,63,62);if((r*7+i*3)%4===0){c.fillStyle=['#8fa89a','#c9a76a','#b88072'][(r+i)%3];c.fillRect(22+i*63,68+r*62,55,54);}}}),.46,.325,11.52,1.93,.02);
  const polaroid=(tone,sun)=>written(200,236,(c,w,h)=>{c.fillStyle='#e9e4d6';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,14,0,180);g.addColorStop(0,sun);g.addColorStop(1,tone);c.fillStyle=g;c.fillRect(14,14,w-28,166);c.fillStyle='rgba(30,34,32,.62)';for(const [x,s] of [[62,1],[104,1.12],[144,.94]]){c.beginPath();c.arc(x,96,15*s,0,7);c.fill();c.beginPath();c.ellipse(x,160,27*s,46*s,0,Math.PI,0);c.fill();}});
  pin(polaroid('#5c6a58','#c9b98d'),.15,.177,12.02,1.99,-.07);pin(polaroid('#4b5d66','#b7a98c'),.15,.177,12.20,1.94,.09);pin(polaroid('#6a5646','#d3b98a'),.15,.177,12.10,1.72,.02);
  pin(note(['宵夜','牛肉麵']),.15,.15,11.42,1.60,-.05);pin(note(['考試','下禮拜！！'],'#d8c1a8'),.15,.15,11.64,1.57,.08);pin(note(['便當','在桌上'],'#c9d8cc'),.15,.15,12.46,1.62,-.04);
  pin(written(300,380,(c,w,h)=>{aged(c,w,h,'#e8e4d4');c.strokeStyle='#39443f';c.lineWidth=5;c.beginPath();c.ellipse(150,170,62,84,0,0,7);c.stroke();for(let i=0;i<6;i++){c.beginPath();c.ellipse(150,120+i*22,50,16,0,.2,2.94);c.stroke();}pen(c,'胸腔（大概）',150,320,28,'#39443f',{align:'center',family:'cursive'});}),.24,.304,12.50,1.94,.03);
  // The clamp lamp is the only one that works.
  k.box('iron',12.98,1.80,N+.05,.04,.07,.06,0xffffff,{r:.006});k.pipe('iron',[[12.98,1.83,N+.08],[13.02,1.98,N+.24],[13.08,2.06,N+.46]],.007,0xffffff);k.turned('enamel',13.09,1.95,N+.50,[[.028,.12],[.045,.10],[.095,0],[.09,.002],[.04,.09]],brick,24);
  // Desk: last night's dinner, and the night before.
  noodleCup(k,11.24,.762,3.32);noodleCup(k,11.20,.762,3.20,0xc9a24a);noodleCup(k,11.33,.762,3.42,0x55786d);
  for(const [x,z,c] of [[11.36,3.27,0x3f6f7a],[12.80,2.80,brick]]){k.rod('steel',x,.823,z,.031,.031,.115,c);k.rod('steel',x,.8815,z,.026,.026,.004,0xffffff);}
  k.at(11.24,.762,2.86,.35,s=>{for(const d of [-1,1]){s.box('plastic',d*.105,.012,0,.21,.022,.28,0xe2dcc8,{r:.004,rz:-d*.05});for(let i=0;i<9;i++)s.box('plastic',d*.105,.0245,-.11+i*.026,.15,.001,.004,0x8d8a7c,{r:.0002,rz:-d*.05});}s.box('plastic',0,.003,0,.44,.005,.30,0x6d3b32,{r:.001});});
  // Shelf that was full in the first week.
  k.at(E-.17,0,3.32,-Math.PI/2,s=>{for(const x of [-.43,.43])s.box('iron',x,.92,0,.024,1.84,.28,0xffffff,{r:.004});for(const [i,y] of [.06,.48,.90,1.32,1.74].entries()){s.box('enamel',0,y,0,.86,.022,.29,0x7f8c86,{r:.004});if(i<4)bookRow(s,-.41,y+.012,.01,[.80,.62,.78,.46][i],.19,11+i*3);}
    for(let i=0;i<4;i++)s.box('plastic',.27,.93+i*.030,.0,.26,.028,.19,[brick,sky,khaki,moss][i],{r:.002,ry:(i-1.5)*.13});
    // The fan only turns to the left.
    s.rod('plastic',.14,1.77,.02,.075,.085,.03,cream);s.rod('plastic',.14,1.85,.02,.012,.014,.15,cream);s.ring('steel',.14,1.98,.05,.115,.004);s.ring('steel',.14,1.98,.05,.075,.003);for(let i=0;i<8;i++){const a=i*Math.PI/4;s.pipe('steel',[[.14,1.98,.062],[.14+Math.cos(a)*.06,1.98+Math.sin(a)*.06,.066],[.14+Math.cos(a)*.115,1.98+Math.sin(a)*.115,.05]],.0016);}for(let i=0;i<3;i++)s.box('plastic',.14+Math.cos(i*2.1)*.05,1.98+Math.sin(i*2.1)*.05,.03,.085,.045,.006,moss,{r:.002,rz:i*2.1,rx:0});s.rod('plastic',.14,1.98,.0,.032,.032,.06,cream,{rx:Math.PI/2});
    s.box('cloth',-.24,1.80,.02,.30,.10,.22,khaki,{r:.04});});
  k.block(E-.33,2.86,E,3.78,1.9);
  // A line along the wall with what was washed in the sink.
  k.pipe('cloth',[[E-.10,2.16,5.45],[E-.10,2.10,6.5],[E-.10,2.09,7.1],[E-.10,2.16,8.05]],.003,0xb9b29a);
  const shirt=(z,color,w=.25)=>{k.drape((u,v)=>{const s=u*2-1;return [E-.10-.022-.02*Math.sin(s*7+v*3)*v,2.115-v*.60-.035*Math.abs(s)*(1-Math.min(1,v*5)),z+s*w*(1+.06*Math.sin(v*4))];},color,14,14);for(const d of [-1,1])k.drape((u,v)=>[E-.10-.03+Math.sin(u*Math.PI)*-.028,2.07-v*.23-u*.0,z+d*(w+.02+v*.055)+(u-.5)*.10],color,6,6);};
  shirt(5.85,0x5f8577);shirt(6.62,0x6a7f92);k.drape((u,v)=>[E-.12-.016*Math.sin(u*8+v*4),2.10-v*.66,7.22+u*.40],0xb9ae90,14,12);
  for(const [i,z] of [7.76,7.86].entries()){k.drape((u,v)=>[E-.12-.02*Math.sin(u*Math.PI),2.12-v*.26,z+(u-.5)*.055+v*.03*(i?1:-1)],0x8d8f88,6,10);}
  for(const z of [5.64,6.06,6.41,6.83,7.26,7.58,7.76,7.86])k.box('pine',E-.10,2.115,z,.014,.055,.010,0xffffff,{r:.002});
  // Piles: read, unread, and somebody's chair.
  const pile=(x,z,n,seed)=>{let y=0;for(let i=0;i<n;i++){const h=.022+((i*7+seed)%4)*.009;k.box('plastic',x+Math.sin(i*2.3+seed)*.018,y+h/2,z+Math.cos(i*1.7+seed)*.018,.21+((i+seed)%3)*.02,h,.29,[0x6d3b32,0x3f5a55,khaki,0x4b5666,cream,brick][(i+seed)%6],{r:.002,ry:Math.sin(i*3.1+seed)*.22});y+=h;}return y;};
  // Out of the way, in the corner behind the bed: both lanes to the settee stay open.
  const top=pile(13.64,9.10,11,1);mug(k,13.62,top,9.10,0x8a4a38,false);pile(13.63,9.46,7,4);pile(13.30,9.46,14,2);
  k.block(13.16,8.94,13.85,9.64,.42);
  // Sports bag against the wall, a badminton racket nobody has time for.
  k.at(9.02,0,7.70,.06,s=>{s.box('cloth',0,.135,0,.58,.25,.27,0x3f4f5c,{r:.10});s.box('cloth',0,.262,0,.44,.008,.03,0xb9b29a,{r:.002});for(const z of [-.07,.07])s.pipe('cloth',[[-.17,.22,z*1.7],[-.12,.33,z],[.12,.33,z],[.17,.22,z*1.7]],.009,0x2f3b45);});
  k.block(8.71,7.54,9.33,7.86,.3);
  slippers(k,11.42,6.42,.5,0x8a4a38);k.at(11.30,0,6.98,2.1,s=>{for(const d of [-1,1]){s.box('plastic',d*.06,.03,d*.03,.088,.05,.27,0xb9b4a4,{r:.02});s.box('cloth',d*.06,.07,d*.03+.04,.078,.05,.15,0x55606a,{r:.022});}});
  // Coats by the door, one of them on the floor of the wardrobe side.
  hookRail(k,8.11,7.55,Math.PI/2,.78,(r,n,at)=>{hungCoat(r,at(0),1.68,0xc9c6b6,.96,.03);hungCoat(r,at(2),1.68,0x5f8577,.70);lanyard(r,at(1),brick,.09);lanyard(r,at(1)+.03,0x2f5a73,.10);});
  // Rug bought by the three of them together.
  k.rod('cloth',10.55,.006,6.75,.72,.72,.010,0x54706a,{seg:36});k.ring('cloth',10.55,.011,6.75,.60,.02,0xb09a70,{rx:Math.PI/2});k.ring('cloth',10.55,.011,6.75,.34,.02,0x9a5a45,{rx:Math.PI/2});
  k.sheet(note(['淋浴間','水很燙','先開冷的'],'#e4d99a'),.13,.13,10.55,1.60,5.375,0,{roll:-.06});
  k.done();
  const lamp=new THREE.PointLight(0xffd29c,4.2,4.2,2);lamp.position.set(o+13.1,2.0,3.0);lamp.name='DutyRoom5F_DeskLamp';zone.zoneGroup.add(lamp);
}
