// TheatreSuite.js - the east of the fifth floor: three theatres and everything a patient and those who work there pass on
// the way to them. Two ways that never cross. The bed comes from the lifts to the desk (5f_checkin), is changed there for
// one of the suite, waits (5f_prep), crosses the clean corridor (5f_scrub) into a theatre, goes back over it to wake up
// (5f_recovery), and from there through the electric door to intensive care, or the way it came. Whoever works here goes
// in by a door of their own (5f_staffway), changes (5f_change), scrubs, and has a room to sit down in (5f_rest).
// The walls stand already (world/zones/FirstCampusUpper.js). What can be read is in story/UpperFloors.js.
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {viewer,steriliser,basin,bins} from './ClinicKit.js';
import {kettle} from './ActivityKit.js';
import {homeChair,rug} from './CareHomeKit.js';
import {linens,papers,sofa} from './FinishPieces.js';
import {ALL,board,loose,on,plate,read,seat,whiteboard} from './UpperParts.js';
import {chuteFlap,hamper,lockerDoor,reception,shrouded,chuteFrame,tallLockers} from './FifthPieces.js';
import {nightOutside,outerWall,overDoor,teaCounter,lowTable} from './DialysisUnit.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin}=Math;
const {iron,steel,chrome,cream,oak,walnut,brass,rubber}=K.C;
const GREEN=0x4d6a5a,PALE=0x4f6b60,CASING=0x3f5248;
/** The three theatres: x and z of the middle of the table. */
export const TABLES=Object.freeze({'5f_or1':[26.6,-3.6],'5f_or2':[26.6,-10.7],'5f_or3':[26.6,-18.0]});
/** One looks from the corridor into all that opens on it, and across it. */
const CORRIDOR=[18,-19.3,21.2,0],AROUND=[7,-19.3,21.3,0];

// ---- pieces nobody else has -----------------------------------------------------------------------------------
/** It prints a strip for the wrist; the strip is a piece of its own. */
const bandPrinter=s=>{s.of('paint');s.rounded(0,.075,0,.24,.15,.20,.02,0x59645d);s.rounded(0,.155,-.03,.20,.03,.12,.01,0x3b4744);s.of('plain');s.box(0,.075,.1015,.15,.018,.003,0x0d1110);s.of('lamp');s.cylinder(.085,.125,.101,.006,.006,.006,0x7fe0a4,H);s.of('cloth');s.cylinder(-.02,.19,-.03,.032,.032,.05,cream,0,H,16);s.of();};
const wristBand=s=>{s.of('plain');s.box(0,0,.055,.12,.0016,.11,0xe9e6da);s.box(-.02,.0012,.045,.05,.0008,.010,0x59503f);s.box(.02,.0012,.075,.035,.0008,.020,0xb9b4a0);s.of();};
/** A clock that stamps cards, and the two racks beside it. */
const punchClock=s=>{
  s.of('paint');s.rounded(0,0,.09,.30,.40,.18,.02,0x59645d);s.of('plain');s.cylinder(0,.07,.184,.105,.105,.008,cream,H,0,28);for(let i=0;i<12;i++){const a=i*P/6;s.box(sin(a)*.088,.07+Math.cos(a)*.088,.190,.005,.016,.002,0x26302c,-a);}s.of('metal');s.box(0,.105,.192,.006,.066,.003,0x1b201e);s.box(.022,.07,.192,.048,.006,.003,0x1b201e);s.box(0,-.11,.184,.12,.012,.010,0x0d1110);
  for(const e of [-1,1]){s.of('wood');s.box(e*.40,0,.035,.30,.72,.05,walnut);for(let i=0;i<6;i++){s.box(e*.40,-.28+i*.115,.070,.27,.045,.02,0x7d5b40);if((i*2+(e>0?1:0))%5!==3){s.of('plain');s.box(e*.40+.01*(i%3),-.235+i*.115,.062,.10,.085,.002,i%4?0xe0d8bd:0xc9b98a);s.of('wood');}}}
  s.of();
};
const timeCard=s=>{s.of('plain');s.box(0,.045,0,.085,.13,.002,0xe4dcc2);for(let i=0;i<4;i++)s.box(-.008,.085-i*.022,.0015,.055,.003,.0008,0x59503f);s.box(.016,.019,.0015,.030,.012,.0008,0x8d3b30);s.of();};
/** Somebody's supper, begun on the table: a bowl of paper, its lid a piece of its own. */
const noodleBowl=s=>{s.of('plain');s.lathe(0,0,0,[[.045,0],[.052,.004],[.075,.085],[.080,.088],[.072,.080],[.048,.012],[0,.012]],0xb8402c,undefined,24);s.cylinder(0,.072,0,.070,.070,.004,0x9a7a45,0,0,24);s.of('wood');for(const e of [-.012,.012])s.box(.17,.006,e,.20,.008,.008,0xc9a26a);s.of('paint');s.rounded(-.24,.04,.02,.11,.08,.06,.012,0x3f5262);s.of('plain');s.box(-.24,.042,.051,.075,.045,.002,0x16211e);s.of();};
const noodleLid=s=>{s.of('plain');s.cylinder(0,.0,.078,.079,.079,.003,0xd8ccaa,0,0,24);s.box(0,.003,.078,.07,.001,.02,0xb8402c);s.of();};
/** Two bottles on a trolley and a hose that goes nowhere. */
const suction=s=>{
  for(const x of [-.20,.20])for(const z of [-.16,.16]){s.of('rubber');s.cylinder(x,.04,z,.04,.04,.028,rubber,0,H,12);}s.of('metal');s.box(0,.10,0,.50,.04,.42,iron);s.rounded(0,.33,-.05,.44,.42,.28,.02,0x7f8a85);s.box(0,.56,0,.50,.03,.42,steel);s.tube([[-.24,.56,-.18],[-.24,1.02,-.20],[.24,1.02,-.20],[.24,.56,-.18]],.014,chrome,12,.2);
  for(const x of [-.12,.12]){s.of('plain');s.cylinder(x,.70,.05,.075,.075,.24,0x9fb6b2,0,0,20);s.box(x,.70,.127,.03,.18,.002,cream);s.of('rubber');s.cylinder(x,.835,.05,.078,.078,.03,0x23292a,0,0,20);}
  s.tube([[-.12,.85,.05],[-.08,.96,.05],[.08,.96,.05],[.12,.85,.05]],.010,0x5a3b32,10);s.tube([[.12,.86,.05],[.30,.90,.14],[.42,.50,.24],[.50,.05,.30],[.66,.02,.40]],.010,0x5a3b32,20);s.of('metal');s.cylinder(0,.40,.095,.05,.05,.015,cream,H,0,20);s.of();
};
/** From the ceiling: gases, sockets, two hoses. */
const gasColumn=s=>{s.of('metal');s.cylinder(0,2.85,0,.05,.05,.70,0x98a19b);s.rounded(0,2.12,0,.26,.86,.24,.03,0x8d968d);for(let i=0;i<4;i++){s.of('paint');s.cylinder(-.07+(i%2)*.14,2.02-Math.floor(i/2)*.16,.122,.030,.030,.02,[0x47606a,0xd2d1c5,0x3a3a36,0xb18a45][i],H);}s.of('rubber');s.tube([[-.07,2.02,.14],[-.10,1.75,.26],[-.04,1.45,.20],[.0,1.30,.05]],.010,0x47606a,14);s.of('plain');for(let i=0;i<3;i++)s.box(-.07+i*.07,1.76,.121,.045,.045,.004,cream);s.of();};
const lineOf=(w,strips,tone)=>s=>{s.of('paint');for(const [x,z,a,b] of strips)s.box(x,.004,z,a,.003,b,tone);s.of();};
const hanging=(w,text,x,z,yaw,ink='#3f6b55')=>{
  w.put('reception-sign',s=>{s.of('metal');for(const u of [-.55,.55])s.box(u,.42,0,.02,.72,.02,steel);s.of('wood');s.rounded(0,.0,0,1.5,.34,.06,.012,walnut);s.of();},x,z,yaw,{y:2.42,solid:false});
  const name=words(640,130,c=>{c.fillStyle=ink;c.fillRect(0,0,640,130);c.fillStyle='#f0e6c6';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,320,68,600);c.textAlign='left';});
  for(const e of [0,P]){const [a,b,d]=on(x,z,yaw+e,[0,2.42,.035]);w.paper(name,1.42,.28,a,b,d,yaw+e);}
};

export function theatreSuite(zone){
  // ---- where the bed comes in --------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_checkin',name:'手術報到區',rect:[8.41,.11,16.19,7.99],shared:['north','south','east'],through:[[4.5,.2,8.3,9],[7,-6.4,17.9,0]],dado:GREEN,casing:CASING,
    openings:[{axis:'z',at:8.1,center:5.25,width:2,kind:'glass',leaf:'slide'},{axis:'x',at:0,center:11.6,width:2,kind:'glass',sign:{title:'手術報到區',width:1.7}}],sign:{title:'手術室　報到',width:1.7},point:[11.4,1.7,5.0],
    lamps:[{x:12.0,z:4.6,color:0xe6ead6,power:15,reach:9.5}],tubes:[[10.4,2.6,true],[10.4,6.4,true],[14.4,4.4,true]],
    furnish(w){
      w.put('reception-24',reception(2.4),14.6,5.1,-H,{name:'Fifth_CheckDesk'});w.put('chair',K.chair,15.5,4.9,-H,loose);hanging(w,'報　到',14.3,5.1,-H);
      // The bed of the ward stays on this side of the red line, the one of the suite waits on the other.
      w.put('cot-ward',s=>K.cot(s,0x8c9c94),9.55,1.24,H);w.put('cot-holding',s=>K.cot(s,0x7f9a88),13.75,1.24,H);w.put('linen-cart-5',s=>K.linenCart(s),15.68,1.05,H);w.put('iv',K.ivPole,14.62,.55,0,loose);
      w.put('line-red-c',lineOf(w,[[0,0,3.9,.09]],0x8d3b30),11.6,2.62,0,{solid:false,name:'Upper_RedLine_floor'});
      w.put('row-family-4',seat(4,GREEN),10.35,7.66,P);w.put('small-lockers',I.smallLockers,12.75,7.75,P);w.put('plant-tall-r1',K.plantTall('snake',5),8.78,3.55);w.put('bin',K.binSmall,11.72,7.72);
      w.paper(board('換床在這裡','病房的床停在紅線外，\n裡面的推床過來接。','#4d6a5a'),.86,.41,13.75,1.80,.125,0);
      w.paper(words(520,700,c=>{aged(c,520,700,'#dcd5bb');c.fillStyle='#3f6b55';c.fillRect(0,0,520,92);c.fillStyle='#efe6cb';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('推床走這條路',260,62);c.textAlign='left';['報到','換床','術前等候','手術室','恢復室','加護或回病房'].forEach((t,i)=>{const y=160+i*88;c.fillStyle='#8d3b30';c.beginPath();c.arc(64,y-12,25,0,7);c.fill();c.fillStyle='#efe6cb';c.font='bold 32px sans-serif';c.textAlign='center';c.fillText(String(i+1),64,y);c.textAlign='left';c.fillStyle='#3a3a30';c.font='bold 36px sans-serif';c.fillText(t,112,y+1);if(i<5){c.fillStyle='#a9a48c';c.fillRect(61,y+18,6,36);}});}),.62,.835,14.9,1.62,7.975,P);
      w.put('line-green-c',lineOf(w,[[-1.45,2.62,3.2,.12],[.15,0,.12,5.24]],0x4f8f6c),11.45,2.63,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  // ---- and where nobody comes in who does not work here --------------------------------------------------------------
  addWing(zone,{id:'5f_staffway',name:'醫護專用通道',rect:[8.41,8.21,16.19,10.69],shared:['north','east'],parent:'5f_change',dado:0x5a5346,casing:0x4c3f34,
    openings:[{axis:'z',at:8.1,center:9.2,width:1.2,kind:'iron'},{axis:'z',at:16.3,center:9.4,width:1.3,sign:{title:'醫護更衣室',width:1.5}}],sign:{title:'醫護專用通道',width:1.7},point:[12.4,1.7,9.5],
    lamps:[{x:12.3,z:9.4,color:0xf0dcb4,power:10,reach:6.5}],borrow:['5f_icu#1'],tubes:[[12.3,9.4]],
    furnish(w){
      w.put('punch-clock',punchClock,10.3,8.215,0,{y:1.42,solid:false,name:'Fifth_PunchClock'});w.put('shoe-bench-20',s=>I.shoeBench(s,2.0),12.75,8.45,0);w.put('coat-stand',K.coatStand,14.5,8.56);
      w.put('low-seat-s',s=>{s.of('wood');s.rounded(0,.42,0,1.6,.05,.34,.012,0x76543b);for(const x of [-.65,.65])s.box(x,.20,0,.06,.40,.28,walnut);s.of();},11.1,10.48,P);w.put('bins',bins,14.6,10.44,P);w.put('plant-tall-t',K.plantTall('snake',3),8.72,10.36);
      w.paper(board('醫護專用','病人和家屬請走報到區。\n識別證掛在外面。','#4c3f34'),.86,.41,12.75,1.72,10.675,P);
    }});
  addWing(zone,{id:'5f_change',name:'醫護更衣室',rect:[16.41,.11,23.39,10.69],shared:['north','west','east'],through:CORRIDOR,dado:GREEN,casing:CASING,
    openings:[{axis:'x',at:0,center:19.6,width:1.5,sign:{title:'更衣室',width:1.4}}],point:[19.6,1.7,5.4],
    lamps:[{x:19.6,z:5.2,color:0xe2ead8,power:15,reach:9}],borrow:['5f_dialysis'],tubes:[[19.6,2.4,true],[19.6,5.6,true],[19.6,8.8,true]],
    cells:[[16.3,0,19.9,10.8],[19.9,0,23.5,10.8]],
    furnish(w){
      w.put('lockers-4',tallLockers(4),16.66,7.35,H);w.put('lockers-4-ajar',tallLockers(4,2),16.66,5.55,H,{name:'Fifth_Lockers'});for(const z of [5.62,4.12])w.put('lockers-4',tallLockers(4),23.14,z,-H);
      const bench=s=>{s.of('wood');s.rounded(0,.43,0,1.7,.05,.36,.012,0x76543b);for(const x of [-.7,.7])s.box(x,.21,0,.06,.42,.30,walnut);s.of('cloth');s.rounded(-.46,.50,.02,.40,.10,.28,.04,0x7f9a88);s.of('plain');s.box(.40,.475,.0,.22,.03,.15,0x49687a);s.of();};
      w.put('change-bench',bench,18.35,6.35,H);w.put('change-bench',bench,21.35,5.3,H);
      // Whoever goes on steps over: street shoes stay on this side of the line.
      w.put('shoe-bench-20',s=>I.shoeBench(s,2.0),21.65,.38,0);w.put('line-red-w',lineOf(w,[[0,0,3.4,.09]],0x8d3b30),19.6,1.35,0,{solid:false,name:'Upper_RedLine_floor'});
      for(const z of [1.85,3.55]){w.put('curtain-cubicle',s=>K.curtain(s,1.1,1.75,0x8fa79b),17.3,z,0,loose);w.put('stool',K.stool,16.85,z-.75,0,loose);}
      for(const x of [18.2,19.9]){w.put('basin',basin,x,10.42,P);w.put('mirror-basin',s=>{s.of('metal');s.box(0,0,0,.62,.80,.02,chrome);s.of('lamp');s.box(0,0,.012,.56,.74,.004,0x6f8783);s.of();},x,10.66,P,{y:1.60,solid:false});}
      w.put('hamper',hamper(),23.02,10.35);w.put('hamper-2',hamper(0x5a6b74),22.42,10.35);w.put('screen-gown',s=>K.gownRack(s),21.16,10.645,P);
      w.paper(board('紅線以內','換鞋，戴帽，說出名字。','#6b332b'),.74,.35,21.65,1.72,.125,0);
      w.paper(written(420,560,(c,W,Y)=>{aged(c,W,Y,'#d8cda8');pen(c,'更衣櫃　十月',W/2,52,34,'#3a2f22',{align:'center'});['一　林','二　麻醉科','三　流動','四　刷手'].forEach((t,i)=>pen(c,t,44,116+i*56,28,'#26332d'));for(let i=4;i<7;i++){c.fillStyle='rgba(70,60,44,.35)';c.fillRect(96,104+i*56,210,3);pen(c,['五','六','七'][i-4],44,116+i*56,28,'#26332d');}pen(c,'七號：誰的？',W-40,Y-40,28,'#8d3b30',{align:'right'});}),.40,.53,16.425,1.55,4.42,H);
    }});
  addWing(zone,{id:'5f_rest',name:'醫護休息區',rect:[23.61,.11,31.4,10.69],shared:['north','west','east'],parent:'5f_change',dado:0x6f6244,casing:0x55483a,floor:'floorWood',
    openings:[{axis:'z',at:23.5,center:2.5,width:1.3,sign:{title:'醫護休息區',width:1.5}},{axis:'z',at:23.5,center:8.6,width:1.4,sign:{title:'醫護休息區',width:1.5}}],point:[24.9,1.7,2.5],
    lamps:[{x:25.8,z:3.6,color:0xffe2b4,power:18,reach:9.5},{x:28.4,z:7.4,color:0xffdcae,power:18,reach:9.5}],borrow:['5f_dialysis#1','5f_icu'],tubes:[[25.6,1.8,true],[27.6,9.0,true]],
    cells:[[23.5,0,27.6,10.8],[27.6,0,31.5,10.8]],
    furnish(w){
      nightOutside(w,5.4,9.2);outerWall(w,.11,10.69,[[.9,3.5],[4.2,6.8],[7.5,10.1]]);overDoor(w,'更衣室',23.61,2.5,H);
      w.put('tea-counter',teaCounter(3.4),26.35,.42);w.put('blanket-shelf',s=>{s.of('wood');for(const x of [-.72,.72])s.box(x,.62,0,.03,1.24,.42,0x84673f);for(let j=0;j<3;j++){s.of('wood');s.box(0,.08+j*.40,0,1.44,.024,.42,0x8d7146);if(j<3)for(let i=0;i<3;i++)linens(s,-.46+i*.46,.092+j*.40,0,.40,.36,2+(i+j)%3,i+j*4);}s.of();},30.55,.36,0);
      for(const [i,[x,z]] of [[26.1,3.3],[28.6,3.2]].entries()){w.put('day-table',K.dayTable,x,z,0,i?{}:{name:'Fifth_RestTable'});for(const [u,v,yaw] of [[-.72,.12,H],[.74,-.08,-H]])w.put('home-chair-l',homeChair(0x5f5a45),x+u,z+v,yaw);}
      // The bulletins, for whoever is between two operations.
      w.put('television',K.television,27.0,10.38,P);w.put('rug-tv',rug(2.7,1.5,0x4b5a54,0xa8895a),27.0,8.6,0,{solid:false,name:'Wing_rug-tv_floor'});w.put('sofa-3',s=>sofa(s,3,0x4d5f58),27.0,7.0,0);w.put('armchair-l',s=>K.armchair(s,0x6b5346),25.25,8.05,H-.3);w.put('low-table',lowTable,27.0,8.3);
      // Two to lie down on.
      for(const [i,z] of [5.55,8.9].entries()){w.put('cot-nap-'+i,s=>K.cot(s,[0x6d7f86,0x8a7f66][i]),30.75,z,H);w.put('curtain-nap',s=>K.curtain(s,.9,2.0,0x9c8f74),30.35,z+(i?-1.25:1.25),0,loose);}w.put('lamp-floor-cabinet',s=>{s.of('wood');s.rounded(0,.26,0,.42,.52,.40,.012,0x6b4c35);s.box(0,.34,.205,.36,.14,.010,0x7d5b40);s.of('metal');s.box(0,.34,.214,.10,.012,.012,brass);s.of();},31.1,7.15,-H);w.put('lamp-desk',K.lampDesk,31.1,7.15,-H,{y:.525,solid:false});
      w.put('plant-tall-l1',K.plantTall('money',6),24.1,10.15);w.put('coat-stand',K.coatStand,24.05,.55);w.put('bin',K.binSmall,24.42,.35);w.put('file-shelf-s',s=>K.bookcase(s,1.5,false,14),23.82,5.5,H);
      w.paper(whiteboard('手術室　夜班　10/12',[['第一室','20:30　灼傷清創','cut'],['第二室','19:10　疝氣　完成'],['第三室','今晚沒有排刀'],['刷手','待命'],['流動','待命'],['麻醉','待命']],'#4d6a5a'),1.36,.85,29.2,1.72,10.675,P);
    }}).bias=9;

  // ---- waiting, and waking up ----------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_prep',name:'術前等候區',rect:[7.11,-6.39,17.79,-.11],shared:ALL,through:[CORRIDOR,[8.4,.1,16.2,8]],dado:GREEN,casing:CASING,
    openings:[{axis:'z',at:17.9,center:-3.3,width:2,kind:'glass',sign:{title:'術前等候區',width:1.7}},{axis:'x',at:-6.5,center:12.4,width:1.8,kind:'glass',sign:{title:'術前等候區',width:1.7}}],point:[12.4,1.7,-2.6],
    lamps:[{x:12.4,z:-3.0,color:0xe2ead8,power:14,reach:9.5}],tubes:[[9.6,-2.6,true],[15.2,-2.6,true]],
    furnish(w){
      for(const [i,x] of [8.45,10.35,14.55,16.45].entries()){w.put('cot-rec-'+i%2,s=>K.cot(s,[0x8c9c94,0x7f9a88][i%2]),x,-5.33,-H);w.put('monitor-pole',K.monitorPole,x+.66,-6.08,0,loose);}
      for(const x of [9.38,15.48])w.put('curtain-rec',s=>K.curtain(s,1.0,2.0),x,-5.36,H,loose);
      w.put('ask-desk',I.askDesk,7.44,-2.3,H);w.put('chair',K.chair,8.05,-2.3,-H,loose);w.put('row-holding',seat(2,GREEN),9.05,-.46,P);w.put('trolley-green',s=>K.trolley(s,GREEN),14.2,-.44,0);w.put('cabinet-glass',s=>K.cabinetGlass(s,2),15.5,-.40,P);w.put('bins',bins,16.75,-.36,P);w.put('iv',K.ivPole,12.95,-.45,0,loose);
      w.paper(board('推床在這裡等','護理師念一次名字，\n病人自己再說一次。','#4d6a5a'),.86,.41,14.0,1.74,-.125,P);
      w.paper(whiteboard('手術排程　10/12　夜間',[['19:10','第二室　疝氣　完成'],['20:30','第一室　灼傷清創　不詳男','cut'],['','取消：同意書無姓名','late']],'#4d6a5a'),1.5,.93,7.125,1.72,-2.3,H,{name:'Upper_TheatreSchedule',data:read('schedule')});
      w.paper(words(330,460,c=>{aged(c,330,460,'#d3cbb0');pen(c,'術前核對單',165,56,34,'#2b2a26',{align:'center'});for(let i=0;i<3;i++){c.strokeStyle='#4a4a40';c.lineWidth=3;c.strokeRect(28,112+i*92,24,24);c.fillStyle='#6d6654';c.fillRect(66,120+i*92,220-i*28,5);c.fillRect(66,138+i*92,170,3);}c.strokeStyle='#8d3b30';c.lineWidth=4;c.strokeRect(60,100,240,48);}),.34,.47,7.125,1.5,-3.72,H,{name:'Upper_CheckSheet',data:read('check')});
      w.put('line-green-p',lineOf(w,[[0,1.6,.12,3.2],[3.05,0,6.2,.12]],0x4f8f6c),11.6,-3.3,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  addWing(zone,{id:'5f_recovery',name:'恢復室',rect:[7.11,-14.2,17.79,-6.61],shared:ALL,through:[CORRIDOR,[7,-6.4,17.9,0],[2,-14,6.9,-7]],parent:'5f_prep',dado:PALE,casing:CASING,
    openings:[{axis:'z',at:17.9,center:-10.4,width:2,kind:'glass',sign:{title:'恢復室',width:1.35}},{axis:'z',at:7,center:-10.5,width:1.9},{axis:'x',at:-14.31,center:9.6,width:1.3,sign:{title:'恢復室',width:1.35}}],point:[13.0,1.7,-10.4],
    lamps:[{x:12.4,z:-10.4,color:0xe6e4cc,power:15,reach:9.5}],tubes:[[9.6,-10.4,true],[12.8,-10.4,true],[16.0,-10.4,true]],
    furnish(w){
      for(const [i,[x,z,yaw]] of [[12.35,-13.14,-H],[14.35,-13.14,-H],[16.35,-13.14,-H],[8.75,-7.67,H],[15.45,-7.67,H]].entries()){w.put('cot-rec-'+i%2,s=>K.cot(s,[0x8c9c94,0x7f9a88][i%2]),x,z,yaw);w.put('monitor-pole',K.monitorPole,x+(yaw<0?.66:-.66),z+(yaw<0?-.75:.75),yaw<0?0:P,loose);}
      for(const x of [11.45,13.35,15.35])w.put('curtain-rec',s=>K.curtain(s,1.0,2.0),x,-13.16,H,loose);for(const x of [9.75,14.45])w.put('curtain-rec',s=>K.curtain(s,1.0,2.0),x,-7.64,H,loose);
      w.put('desk-nurse',s=>K.desk(s,1.4),17.42,-7.75,-H);w.put('desk-set',K.deskSet,17.42,-7.75,-H,{y:.775,solid:false});w.put('chair',K.chair,16.75,-7.85,H,loose);w.put('crash-cart',I.crashCart,7.45,-12.85,H);w.put('iv',K.ivPole,10.75,-7.0,0,loose);w.put('trolley-green',s=>K.trolley(s,GREEN),7.45,-8.95,H);w.put('trolley-green',s=>K.trolley(s,GREEN),13.85,-8.7,H);w.put('linen-cart-5',s=>K.linenCart(s),10.75,-8.55,H);
      w.put('line-to-icu',lineOf(w,[[0,0,10.4,.12]],0x4a86a6),12.4,-10.4,0,{solid:false,name:'Upper_Lines_floor'});
      w.paper(board('醒來先問一句','「您叫什麼名字？」\n答得出來，才送回病房。'),.86,.41,13.85,1.74,-6.625,P);overDoor(w,'加護病房',7.11,-10.5,H);overDoor(w,'術前等候區',12.4,-6.61,P);
    }});
  addWing(zone,{id:'5f_stock',name:'器材・被服室',rect:[7.11,-19.2,12.29,-14.42],shared:ALL,through:[7,-21.7,21.2,-19.2],parent:'5f_recovery',dado:null,
    openings:[{axis:'x',at:-19.31,center:9.6,width:1.4,kind:'iron',sign:{title:'器材・被服室',width:1.6}}],point:[9.6,1.7,-16.2],
    lamps:[{x:9.7,z:-16.8,color:0xe2e2cc,power:11,reach:7}],borrow:['5f_or1'],tubes:[[9.6,-16.8]],
    furnish(w){
      w.put('linen-shelf',s=>{s.of('metal');for(const x of [-.95,.95])for(const z of [-.2,.2])s.box(x,.95,z,.034,1.9,.034,iron);for(let j=0;j<4;j++){s.of('metal');s.box(0,.22+j*.48,0,1.94,.022,.46,steel);for(let i=0;i<4;i++)linens(s,-.70+i*.47,.232+j*.48,0,.40,.38,3+(i+j)%3,i+j*5);}s.of();},7.42,-15.85,H);
      w.put('stock-shelf',s=>K.stockShelf(s,1.5),7.40,-17.95,H);w.put('shrouded',shrouded,11.80,-18.45,-H,{name:'Fifth_Shrouded'});w.put('mobile-xray',I.mobileXray,11.45,-15.25,-H);w.put('hamper',hamper(),11.95,-17.42);
      w.put('chute-frame',chuteFrame,12.275,-16.45,-H,{y:1.18,solid:false,name:'Fifth_ChuteFrame'});
      w.paper(board('污衣投入口','口袋先翻一遍。\n名牌要拿下來。','#3a453f'),.70,.33,12.275,2.02,-16.45,-H);w.paper(board('借出請寫單','儀器、去處、姓名，\n三樣都要。','#3a453f'),.74,.35,7.125,2.32,-17.0,H);
    }});
  addWing(zone,{id:'5f_sterile',name:'器械準備室',rect:[12.51,-19.2,17.79,-14.42],shared:ALL,through:CORRIDOR,parent:'5f_scrub',dado:PALE,casing:CASING,
    openings:[{axis:'z',at:17.9,center:-16.0,width:1.3,sign:{title:'器械・麻醉準備',width:1.7}}],point:[16.6,1.7,-16.2],
    lamps:[{x:15.2,z:-16.8,color:0xdfe8d8,power:11,reach:7}],borrow:['5f_dialysis'],tubes:[[15.2,-16.8,true]],
    furnish(w){
      w.put('steriliser',steriliser,13.0,-18.86);w.put('steel-table-19',s=>K.steelTable(s,1.9,.72),14.6,-18.80);w.put('kettle',kettle,14.0,-18.78,0,{y:.9,solid:false,scale:.55});w.put('linen-stack',U.linenStack,15.0,-18.80,.05,{y:.88,solid:false});w.put('sterile-shelf',U.sterileShelf,16.75,-18.95);
      w.put('cabinet-glass-s3',s=>K.cabinetGlass(s,3),15.25,-14.70,P);w.put('trolley-green',s=>K.trolley(s,GREEN),15.05,-16.75,.2);w.put('anaesthesia-spare',U.anaesthesia,12.98,-17.4,H);
      w.paper(board('器械三遍','開刀前點，縫合前點，\n離開前再點一次。','#4d6a5a'),.86,.41,13.7,1.72,-14.435,P);
    }});

  // ---- the clean corridor and the three theatres ---------------------------------------------------------------------------
  addWing(zone,{id:'5f_scrub',name:'潔淨走道',rect:[18.01,-19.2,21.19,-.11],shared:ALL,through:[AROUND,[21.3,-21.7,31.5,0]],parent:'5f_prep',dado:GREEN,casing:CASING,
    openings:[{axis:'x',at:-19.31,center:19.6,width:1.5,kind:'iron',sign:{title:'手術室',width:1.35}}],point:[19.6,1.7,-7.2],
    lamps:[{x:19.6,z:-5.6,color:0xdfe8d8,power:12,reach:8.5},{x:19.6,z:-14.4,color:0xdfe8d8,power:11,reach:8.5}],borrow:['5f_dialysis','5f_dialysis#1'],tubes:[[19.6,-2.6],[19.6,-6.6],[19.6,-10.6],[19.6,-14.6],[19.6,-17.8]],
    cells:[[17.9,-10,21.3,0],[17.9,-19.3,21.3,-10]],
    furnish(w){
      w.put('scrub-trough',s=>U.scrubTrough(s,2.7),18.26,-6.85,H);w.put('sterile-shelf',U.sterileShelf,18.25,-13.2,H);w.put('gown-hooks',U.gownHooks,21.08,-7.15,-H,loose);w.put('bin',K.binSmall,18.26,-8.45);w.put('bins',bins,18.22,-1.3,H);
      w.put('cabinet-glass',s=>K.cabinetGlass(s,2),20.92,-14.2,-H);w.put('trolley-green',s=>K.trolley(s,GREEN),20.93,-1.1,-H);w.put('stool',K.stool,20.9,-12.75,0,loose);w.put('stretcher',s=>K.cot(s,0x7f9a88),18.46,-18.05,H);w.put('trolley-green',s=>K.trolley(s,GREEN),20.56,-8.8,H);
      w.paper(board('刷手三分鐘','先看時鐘，再開水。\n念出病人的名字。'),.74,.35,18.025,2.02,-4.92,H);
      w.put('line-green-s',lineOf(w,[[0,-8.9,.12,17.2],[-.82,-3.3,1.6,.12]],0x4f8f6c),19.6,0,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  const theatre=(id,name,door,{lamp,borrow,tube,more})=>{
    const [x,z]=TABLES[id],z1={'5f_or1':-6.99,'5f_or2':-14.2,'5f_or3':-21.6}[id],z2={'5f_or1':-.11,'5f_or2':-7.21,'5f_or3':-14.42}[id];
    addWing(zone,{id,name,rect:[21.41,z1,31.4,z2],shared:ALL,through:CORRIDOR,parent:'5f_scrub',dado:GREEN,casing:CASING,
      openings:[{axis:'z',at:21.3,center:door,width:2,kind:'iron'}],sign:{title:name,width:1.7},point:[23.6,1.7,door],lamps:[{x,z,y:2.0,...lamp}],...(borrow?{borrow}:{}),tubes:[[23.2,(z1+z2)/2],[30.2,(z1+z2)/2],...(tube||[])],
      furnish(w){
        w.put('or-table',U.orTable,x,z,P);w.put('or-lamp',U.orLamp,x,z,P,{...loose,name:id==='5f_or1'?'Upper_TheatreLamp':'Wing_or-lamp'});w.put('anaesthesia',U.anaesthesia,x+2.04,z+1.05,-H);w.put('gas-column',gasColumn,x+1.55,z-1.35,-H,loose);
        w.paper(...plate(name.slice(1,2),.46,.30,'#3f6b55'),31.385,2.42,(z1+z2)/2,-H);more(w,x,z,z1,z2);
      }});
  };
  theatre('5f_or1','第一手術室',-3.4,{lamp:{color:0xf2ecd2,power:15,reach:7.5},more(w,x,z,z1,z2){
    w.put('theatre-instruments',U.instrumentTable,x-.4,z+1.95,P);w.put('steel-table-16',s=>K.steelTable(s,1.6,.7),x-2.3,z-2.35);w.put('linen-stack',U.linenStack,x-2.6,z-2.35,.1,{y:.885,solid:false});w.put('stool',K.stool,x+.6,z+2.75,0,loose);w.put('stool',K.stool,x-.9,z-1.35,0,loose);w.put('iv',K.ivPole,x+1.15,z-1.05,0,loose);
    w.put('viewer-86',viewer(.86),x,z1+.06,0,{y:1.62,solid:false});w.put('cabinet-glass',s=>K.cabinetGlass(s,2),23.1,z2-.29,P);w.put('cabinet-glass-s3',s=>K.cabinetGlass(s,3),24.4,z2-.29,P);w.put('desk-nurse',s=>K.desk(s,1.4),29.9,z1+.38);w.put('desk-set',K.deskSet,29.9,z1+.38,0,{y:.775,solid:false});w.put('chair',K.chair,29.8,z1+1.1,P,loose);w.put('sterile-shelf',U.sterileShelf,31.12,z+.1,-H);
    w.put('buckets',s=>{for(const u of [-.32,.32]){s.of('metal');s.lathe(u,.10,0,[[0,0],[.13,0],[.17,.26],[.18,.27],[.16,.26]],0xa9b1ab,undefined,18);s.ring(u,.08,0,.17,.012,0x59645d,H);}s.of();},x-1.55,z+1.3,0,loose);w.put('warm-blankets',s=>K.trolley(s,GREEN),27.9,z2-.35);
  }});
  theatre('5f_or2','第二手術室',-10.9,{lamp:{color:0xe8e4cc,power:11,reach:7.5},more(w,x,z,z1,z2){
    w.put('theatre-instruments',U.instrumentTable,x-.5,z-1.95,0);w.put('screen-gown',s=>K.gownRack(s),23.0,z2-.045,P);w.put('crates',K.crateStack,30.95,z1+.35);w.put('crates',K.crateStack,30.2,z1+.32,.2);w.put('cabinet-glass-s3',s=>K.cabinetGlass(s,3),24.9,z2-.29,P);w.put('cabinet-glass',s=>K.cabinetGlass(s,2),26.2,z2-.29,P);
    w.put('steel-table-16',s=>K.steelTable(s,1.6,.7),x-2.2,z1+.42);w.put('jars',s=>{K.deskSet(s);},x-2.2,z1+.42,0,{y:.885,solid:false,scale:.8});w.put('stool',K.stool,x-.9,z+1.35,0,loose);w.put('iv',K.ivPole,x+.6,z+2.0,0,loose);w.put('viewer-86',viewer(.86),x+1.2,z1+.06,0,{y:1.62,solid:false});w.put('sterile-shelf',U.sterileShelf,31.12,z-.6,-H);w.put('hamper',hamper(),29.4,z2-.35);w.put('hamper-2',hamper(0x5a6b74),28.85,z2-.35);
  }});
  theatre('5f_or3','第三手術室',-17.6,{lamp:{color:0xe6ead8,power:10,reach:7.5},tube:[[26.6,-20.6,true]],more(w,x,z,z1,z2){
    w.put('suction',suction,x-1.55,z+1.55,.3,{name:'Fifth_Suction'});w.put('mobile-xray',I.mobileXray,23.0,z1+.75,.4);w.put('theatre-instruments',U.instrumentTable,x+.2,z+2.05,P);w.put('cabinet-glass',s=>K.cabinetGlass(s,2),26.1,z1+.29);w.put('cabinet-glass-s3',s=>K.cabinetGlass(s,3),27.4,z1+.29);w.put('steel-table-19',s=>K.steelTable(s,1.9,.72),24.6,z1+.42);w.put('folded-greens',U.linenStack,24.2,z1+.42,0,{y:.88,solid:false});w.put('folded-greens',U.linenStack,25.0,z1+.42,.1,{y:.88,solid:false});
    w.put('stool',K.stool,x-.9,z-1.4,0,loose);w.put('iv',K.ivPole,x+1.5,z+2.3,0,loose);w.put('sterile-shelf',U.sterileShelf,31.12,z-1.2,-H);w.put('stock-lockers',I.smallLockers,29.9,z2-.25,P);w.put('viewer-86',viewer(.86),x+2.6,z1+.06,0,{y:1.62,solid:false});w.put('trolley-green',s=>K.trolley(s,GREEN),23.2,z2-.36);
  }});
}

/** What answers in them (RoomMoments.js). */
export const theatreMoments=({piece,glow,lit,ramp,swell},S)=>({
  '5f_checkin'(w,m){
    const desk=w.group.getObjectByName('Fifth_CheckDesk');if(!desk)return;const set=piece(desk,'band-printer',bandPrinter,-.42,1.088,.17),strip=piece(set,'wrist-band',wristBand,0,.075,-.02);
    m.add(set,{id:'BAND_PRINTER',label:'看看手圈機',long:6.8,hold:3,when:1.8,say:['機器自己印出一條手圈。姓名那一格，是空的。','又印了一條。日期印的是十月十二，姓名還是空的。'],sound:(s,p)=>{S.motorSound(s,p,1.8);S.clickSound(s,p);},play:t=>{strip.position.z=-.02+.125*(ramp(t,.2,1.9)-ramp(t,5.4,6.6));}});
  },
  '5f_staffway'(w,m){
    const set=w.group.getObjectByName('Fifth_PunchClock');if(!set)return;const card=piece(set,'time-card',timeCard,0,-.06,.19);
    m.add(set,{id:'PUNCH_CLOCK',label:'看看打卡鐘',long:6.4,hold:3,when:1.4,say:['喀一聲，一張卡自己打了一格。今晚只有上班，沒有人打下班。','又喀一聲。卡片上沒有寫名字，只寫著：值班。'],sound:(s,p)=>S.clickSound(s,p),play:t=>{const k=swell(t,.1,.35,.5,.9)+swell(t,4.8,5.0,5.1,5.5)*.6;card.position.y=-.06-.05*k;}});
  },
  '5f_change'(w,m){
    const row=w.group.getObjectByName('Fifth_Lockers');if(!row)return;
    const door=piece(row,'locker-door',lockerDoor,.41,1.0,.238);
    m.add(door,{id:'CHANGE_LOCKER',label:'拉一下七號櫃的門',long:7.4,hold:3,when:1.6,say:['櫃子自己開了。裡面掛著一件白袍，名條是空的。','又開了一條縫。白袍還在，底下的鞋換了方向。'],sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,1.0);},play:t=>{door.rotation.y=-1.75*(ramp(t,.1,1.5)-ramp(t,5.2,7.0));}});
  },
  '5f_rest'(w,m){
    const table=w.group.getObjectByName('Fifth_RestTable');if(!table)return;const bowl=piece(table,'noodle-bowl',noodleBowl,.12,.765,.20),lid=piece(bowl,'noodle-lid',noodleLid,0,.091,-.078);
    m.add(table,{id:'REST_NOODLES',label:'看看那碗泡麵',long:6.8,hold:3,when:1.4,say:['碗蓋自己掀起一角，還在冒煙。麵泡爛了，沒有人回來吃。','又掀起來。筷子還沒有拆，計時器早就停了。'],sound:(s,p)=>S.spraySound(s,p,1.0),play:t=>{lid.rotation.x=-.62*swell(t,.2,1.2,4.8,6.3);}});
  },
  '5f_or3'(w,m){
    const set=w.group.getObjectByName('Fifth_Suction');if(!set)return;const float=piece(set,'suction-float',s=>{s.of('plain');s.cylinder(0,0,0,.062,.062,.012,0x5b7a78,0,0,18);s.of();},.12,.60,.05);
    m.add(set,{id:'SUCTION',label:'看看抽吸瓶',long:7,hold:2.6,when:2.0,say:['瓶子咕嚕了一聲，管子抖了一下。瓶子是乾的，今晚沒有排刀。','又響了一聲。管子垂在地上，另一頭沒有接人。'],sound:(s,p)=>S.waterSound(s,p),play:t=>{float.position.y=.60+.10*swell(t,.2,1.6,2.4,5.8)+.006*Math.sin(t*21)*swell(t,.2,.6,2.6,3.6);}});
  },
  '5f_stock'(w,m){
    const {cos}=Math,set=w.group.getObjectByName('Fifth_Shrouded');
    if(set){
      const cover=piece(set,'dust-cover',s=>{s.of('lamp');s.form('dust-cover',()=>{const position=[],index=[],n=20,k=9;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,v=j/k,r=(j===0?0:.33+.03*v+.018*sin(a*7+v*9))*(j<2?.55+.45*j:1),q=Math.max(Math.abs(cos(a)),Math.abs(sin(a)));position.push(cos(a)*r/q**.6,1.36-(j<2?.0:1)*(v-.11)*1.30+.0,sin(a)*r/q**.6);}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;index.push(a,a+1,b,b,a+1,b+1);}return {position,index};},0,0,0,0,0,0,1,0x93a39d);s.of();},0,0,0);
      cover.material=cover.material.clone();Object.assign(cover.material,{transparent:true,opacity:.24,depthWrite:false});cover.raycast=()=>{};
      m.add(set,{id:'STOCK_COVER',label:'掀一下防塵套',long:7.8,hold:1.5,when:2.4,say:['塑膠布自己鼓起來，又貼回去。牌子上寫：停用。','又鼓了一次。這台機器沒有插電，它還在替誰送氣。'],sound:(s,p)=>S.lungSound(s,p,[.3,2.8]),play:t=>{const k=Math.max(swell(t,.3,1.4,1.6,2.7),swell(t,2.8,3.9,4.1,5.2));cover.scale.set(1+.13*k,1+.015*k,1+.13*k);}});
    }
    const frame=w.group.getObjectByName('Fifth_ChuteFrame');if(!frame)return;const flap=piece(frame,'chute-flap',chuteFlap,0,-.36,.045);
    m.add(flap,{id:'LINEN_CHUTE',label:'拉開污衣投入口',long:9,hold:2,when:4.4,say:['有東西滑下去，過了很久才落地。底下有人把它接住了。','這次什麼都沒有丟。底下還是傳來落地的聲音。'],sound:(s,p)=>{S.slideSound(s,p,2.6);S.knockSound(s,{x:p.x,y:.1,z:p.z},[4.0],72);},play:t=>{flap.rotation.x=.95*(ramp(t,.1,.7)-ramp(t,6.6,7.6))+.05*swell(t,7.6,7.7,7.7,7.95);}});
  }
});
