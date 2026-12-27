// FifthFloor.js - three departments, each behind a door of its own on the foyer: left of the lifts the operating
// suite (change, scrub, two theatres, recovery, and from there an electric door to intensive care), straight ahead
// intensive care, on the right dialysis, with an inner way to intensive care. A line on the floor leads to each. The
// walls stand already (world/zones/FirstCampusUpper.js); a service corridor along the back joins the three again, so
// that nobody can be driven into a department and find only one way out. The rooms in front, in between and outside
// are in FifthRooms.js. What can be read is in story/UpperFloors.js.
import {addWing} from '../world/shared/FloorWings.js';
import {AccessDoor} from '../world/shared/AccessDoor.js';
import {PlaneGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {viewer,steriliser,dressing,basin,doctorChair,bins} from './ClinicKit.js';
import {kettle} from './ActivityKit.js';
import {ALL,board,hang,loose,nightPane,on,pane,paneFrame,plate,read,seat,stand,whiteboard} from './UpperParts.js';
import {changingRoom,fifthRooms,HALL_SHIFT,INNER} from './FifthRooms.js';

const H=Math.PI/2,P=Math.PI,{words}=K;
const GREEN=0x4d6a5a,BLUE=0x4f6a7a,OCHRE=0x7a6238;
/** Inside a department all of it is drawn: its rooms look into one another. */
const SUITE=[-14.8,-19.4,-6.2,2.1],DIALYSIS=[12.2,-19.4,20.2,.1],BACK=[-14.8,-21.7,20.2,-19.2],FOYER=[-8,0,8,10];

const running=()=>words(360,180,c=>{c.fillStyle='#0e3a33';c.fillRect(0,0,360,180);c.fillStyle='#9ff0c4';c.font='bold 44px monospace';c.fillText('05',20,54);c.font='bold 30px monospace';c.fillText('RUN',250,50);c.strokeStyle='#9ff0c4';c.lineWidth=5;c.beginPath();c.moveTo(16,122);for(let x=16;x<346;x+=6)c.lineTo(x,122-(x%84<18?34*Math.sin(x%84/18*Math.PI):0));c.stroke();c.fillStyle='#e8c25a';c.font='bold 26px monospace';c.fillText('00:00',20,162);});
/** What the bedside screen of the sixth bed shows, and the tube at the post that repeats it. */
export const vitals=(name='6')=>words(360,280,c=>{
  c.fillStyle='#0a1512';c.fillRect(0,0,360,280);c.fillStyle='#d8dccb';c.font='bold 30px sans-serif';c.fillText(name,14,36);c.fillStyle='#8c9a90';c.font='20px sans-serif';c.fillText('姓名　＿＿＿',70,33);
  const trace=(y,color,f)=>{c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.moveTo(12,y);for(let x=12;x<262;x+=3)c.lineTo(x,y-f(x));c.stroke();};
  trace(96,'#7fe0a4',x=>{const u=(x-12)%62;return u<5?-7:u<10?34-7*(u-5)*2:u<14?-10:u>30&&u<44?8*Math.sin((u-30)/14*Math.PI):0;});trace(170,'#d9c25a',x=>12+12*Math.sin((x-12)/62*Math.PI*2-1.2));trace(240,'#8fc0d8',x=>17*Math.max(0,Math.sin((x-12)/125*Math.PI*2)));
  c.textAlign='right';for(const [t,y,k] of [['64','104','#7fe0a4'],['98','178','#d9c25a'],['16','250','#8fc0d8']]){c.fillStyle=k;c.font='bold 46px monospace';c.fillText(t,350,+y);}c.textAlign='left';
});
const idle=()=>words(360,280,c=>{c.fillStyle='#0b1210';c.fillRect(0,0,360,280);c.strokeStyle='#23443a';c.lineWidth=3;for(const y of [96,170,240]){c.beginPath();c.moveTo(12,y);c.lineTo(262,y);c.stroke();}c.fillStyle='#365a4e';c.font='bold 40px monospace';c.textAlign='right';for(const y of [104,178,250])c.fillText('--',346,y);c.textAlign='left';});
const arrow=(text,ink,left)=>words(560,130,c=>{c.fillStyle=ink;c.fillRect(0,0,560,130);c.fillStyle='#ede4c6';c.font='bold 62px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(left?'←　'+text:text+'　→',280,68,520);});

/** Along the headwall: x the wall, side +1 where the bed points east. */
function icuPlace(w,n,x,z,side,state){
  const yaw=side*H,at=(u,v)=>{const [px,,pz]=on(x,z,yaw,[u,0,v]);return [px,pz];},six=n===6;
  w.put('icu-head-'+(six?'lit':'dark'),I.icuHead(six),x,z,yaw,loose);
  const [bx,bz]=at(0,1.24);w.put('icu-bed-'+state,I.icuBed(state,n%2?0x7d929a:0x8c9c94),bx,bz,yaw,six?{name:'Upper_SixthBed',data:read('vigil')}:{});
  if(state==='bare')return w.paper(...plate(String(n),.34,.17,'#2c4a58'),...on(x,z,yaw,[0,2.12,.012]),yaw);
  const [vx,vz]=at(-.98,.44),[px,pz]=at(.86,.42);w.put('ventilator',I.ventilator,vx,vz,yaw);w.put('pump-pole',I.pumpPole,px,pz,yaw,loose);
  w.paper(...plate(String(n),.34,.17,'#2c4a58'),...on(x,z,yaw,[0,2.12,.012]),yaw);
  if(six)w.paper(vitals(),.28,.225,...on(x,z,yaw,[.585,1.915,.5435]),yaw,{glow:true,name:'Upper_SixthScreen'});
}

export function fifthFloor(zone){
  changingRoom(zone);
  // ---- the operating suite -------------------------------------------------------------------------------
  addWing(zone,{id:'5f_prep',name:'手術準備區',rect:[-14.1,-3,-7.11,1.89],shared:ALL,through:[SUITE,[-14,2,-8,10]],dado:GREEN,casing:0x3f5248,
    openings:[{axis:'x',at:2,center:-11.6,width:1.4}],sign:{title:'刷手・開刀房',width:1.7},point:[-11.6,1.7,.4],
    lamps:[{x:-11.4,z:-.6,color:0xe2ead8,power:13,reach:8.5}],tubes:[[-9.2,-.6,true],[-12.6,-.6,true]],
    furnish(w){
      w.put('cot-holding',s=>K.cot(s,0x7f9a88),-13.68,.74,H);w.put('curtain-holding',s=>K.curtain(s,1.0,2.4,0x8fa79b),-12.86,-.52,0,loose);
      w.put('cot-holding',s=>K.cot(s,0x7f9a88),-12.98,-1.22);w.put('trolley-green',s=>K.trolley(s,GREEN),-11.4,-1.22,H);w.put('row-holding',seat(2,GREEN),-9.35,1.48,P);
      w.put('ask-desk',I.askDesk,-7.44,-.62,-H);w.put('chair',K.chair,-8.0,-.55,H,loose);
      w.paper(board('推床在這裡等','護理師念一次名字，\n病人自己再說一次。','#4d6a5a'),.74,.35,-7.125,1.72,-.62,-H);
      w.paper(whiteboard('手術排程　10/12　夜間',[['19:10','第二室　疝氣　完成'],['20:30','第一室　灼傷清創　不詳男','cut'],['','取消：同意書無姓名','late']],'#4d6a5a'),1.5,.93,-12.55,1.62,-2.985,0,{name:'Upper_TheatreSchedule',data:read('schedule')});
      w.paper(words(330,460,c=>{aged(c,330,460,'#d3cbb0');pen(c,'術前核對單',165,56,34,'#2b2a26',{align:'center'});for(let i=0;i<3;i++){c.strokeStyle='#4a4a40';c.lineWidth=3;c.strokeRect(28,112+i*92,24,24);c.fillStyle='#6d6654';c.fillRect(66,120+i*92,220-i*28,5);c.fillRect(66,138+i*92,170,3);}c.strokeStyle='#8d3b30';c.lineWidth=4;c.strokeRect(60,100,240,48);}),.34,.47,-10.75,1.5,-2.985,0,{name:'Upper_CheckSheet',data:read('check')});
    }});
  addWing(zone,{id:'5f_scrub',name:'刷手區',rect:[-8.78,-14.2,-6.31,-3.22],shared:ALL,through:SUITE,parent:'5f_prep',dado:GREEN,casing:0x3f5248,
    openings:[{axis:'x',at:-3.11,center:-8.02,width:1.3}],sign:{title:'刷手區',width:1.4},point:[-7.9,1.7,-9.2],
    lamps:[{x:-7.6,z:-8.6,color:0xdfe8d8,power:11,reach:7}],borrow:['5f_dialysis'],tubes:[[-7.6,-6.2,true],[-7.6,-11.4,true]],
    furnish(w){
      w.put('scrub-trough',s=>U.scrubTrough(s,2.7),-6.6,-6.5,-H);w.put('sterile-shelf',U.sterileShelf,-6.56,-9.6,-H);w.put('gown-hooks',U.gownHooks,-6.42,-12.3,-H,loose);w.put('bin',K.binSmall,-6.56,-13.75);
      w.paper(board('刷手三分鐘','先看時鐘，再開水。\n念出病人的名字。'),.74,.35,-6.325,2.02,-4.35,-H);
    }});
  addWing(zone,{id:'5f_or1',name:'第一手術室',rect:[-14.1,-8.6,-9,-3.22],shared:ALL,through:SUITE,parent:'5f_scrub',dado:GREEN,casing:0x3f5248,
    openings:[{axis:'z',at:-8.89,center:-5.8,width:1.5}],sign:{title:'第一手術室',width:1.6},point:[-9.9,1.7,-5.8],
    lamps:[{x:-11.68,z:-5.7,y:2.0,color:0xf2ecd2,power:15,reach:6.5}],tubes:[[-13.8,-4.2],[-10.2,-7.4]],
    furnish(w){
      w.put('or-table',U.orTable,-11.68,-5.7);w.put('or-lamp',U.orLamp,-11.68,-5.7,0,{...loose,name:'Upper_TheatreLamp'});w.put('anaesthesia',U.anaesthesia,-13.56,-6.75,H*.8);
      w.put('theatre-instruments',U.instrumentTable,-11.2,-7.95);w.put('stool',K.stool,-12.2,-7.9,0,loose);w.put('iv',K.ivPole,-12.65,-4.55,0,loose);
      w.put('viewer-86',viewer(.86),-11.5,-3.28,P,{y:1.62,solid:false});w.put('cabinet-glass',s=>K.cabinetGlass(s,2),-13.44,-3.5,P);
      w.put('buckets',s=>{for(const x of [-.32,.32]){s.of('metal');s.lathe(x,.10,0,[[0,0],[.13,0],[.17,.26],[.18,.27],[.16,.26]],0xa9b1ab,undefined,18);s.ring(x,.08,0,.17,.012,0x59645d,H);}s.of();},-10.0,-8.1,0,loose);
    }});
  addWing(zone,{id:'5f_or2',name:'第二手術室',rect:[-14.1,-14.2,-9,-8.82],shared:ALL,through:SUITE,parent:'5f_scrub',dado:GREEN,casing:0x3f5248,
    openings:[{axis:'z',at:-8.89,center:-11.5,width:1.5}],sign:{title:'第二手術室',width:1.6},point:[-9.9,1.7,-11.5],
    lamps:[{x:-11.68,z:-11.3,y:2.0,color:0xe8e4cc,power:10,reach:6.5}],tubes:[[-10.2,-9.8]],
    furnish(w){
      w.put('or-table',U.orTable,-11.68,-11.3);w.put('or-lamp',U.orLamp,-11.68,-11.3,0,loose);w.put('anaesthesia',U.anaesthesia,-13.56,-11.35,H*.8);w.put('theatre-instruments',U.instrumentTable,-10.35,-13.75);
      w.put('crates',K.crateStack,-13.68,-9.2,0);w.put('screen-gown',s=>K.gownRack(s),-10.1,-8.9,P);w.put('cabinet-glass-s3',s=>K.cabinetGlass(s,3),-12.6,-9.08,P);
    }});
  addWing(zone,{id:'5f_sterile',name:'器械室',rect:[-14.1,-19.2,-11.11,-14.42],shared:ALL,through:SUITE,parent:'5f_or2',dado:0x4f6b60,casing:0x3f5248,
    openings:[{axis:'x',at:-14.31,center:-12.6,width:1.3}],sign:{title:'器械室',width:1.35},point:[-12.6,1.7,-15.6],
    lamps:[{x:-12.8,z:-16.8,color:0xdfe8d8,power:11,reach:7}],borrow:['5f_icu'],tubes:[[-12.8,-16.8]],
    furnish(w){
      w.put('steriliser',steriliser,-13.66,-18.8);w.put('steel-table-19',s=>K.steelTable(s,1.9,.72),-12.12,-18.78);w.put('kettle',kettle,-12.7,-18.75,0,{y:.9,solid:false,scale:.55});w.put('linen-stack',U.linenStack,-11.75,-18.78,.05,{y:.88,solid:false});
      w.put('sterile-shelf',U.sterileShelf,-13.83,-16.7,H);w.put('trolley-green',s=>K.trolley(s,GREEN),-13.05,-17.3,.2);
    }});
  addWing(zone,{id:'5f_recovery',name:'恢復室',rect:[-10.89,-19.2,-6.31,-14.42],shared:ALL,through:[SUITE,BACK,[-6.2,-19.3,-1.5,-13.4]],parent:'5f_scrub',dado:0x4f6b60,casing:0x3f5248,
    openings:[{axis:'x',at:-14.31,center:-7.55,width:1.4,sign:{title:'恢復室',width:1.35}},{axis:'z',at:-11,center:-16.75,width:1.3},{axis:'x',at:-19.31,center:-7.55,width:1.5,sign:{title:'手術室',width:1.35}}],point:[-7.6,1.7,-15.6],
    lamps:[{x:-8.8,z:-16.9,color:0xe6e4cc,power:12,reach:7.5}],tubes:[[-8.6,-15.6],[-8.6,-18.1]],
    furnish(w){
      for(const [i,z] of [-15.35,-18.45].entries()){w.put('cot-rec-'+i,s=>K.cot(s,[0x8c9c94,0x7f9a88][i]),-9.82,z);w.put('monitor-pole',K.monitorPole,-10.6,z+(i?.71:.65),H,loose);w.put('curtain-rec',s=>K.curtain(s,1.0,2.0),-9.35,z+(i?.92:-.68),0,loose);}
      w.put('iv',K.ivPole,-8.45,-15.05,0,loose);
      w.put('line-to-icu',s=>{s.of('paint');s.box(0,.004,0,3.6,.003,.12,0x4a86a6);s.of();},-8.1,-16.8,0,{solid:false,name:'Upper_Lines_floor'});
      w.paper(board('醒來先問一句','「您叫什麼名字？」\n答得出來，才送回病房。'),.86,.41,-6.325,1.72,-14.98,-H);
    }});

  // ---- intensive care -------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_icu',name:'加護病房',rect:[-6.09,-19.2,6.89,-.11],shared:ALL,through:[FOYER,[-11,-21.7,9,-19.2],INNER],dado:BLUE,casing:0x3c4f58,
    openings:[{axis:'x',at:0,center:0,width:2},{axis:'x',at:-19.31,center:-1.2,width:1.5,sign:{title:'加護病房',width:1.5}},{axis:'z',at:7,center:-1.2,width:1.5},{axis:'z',at:-6.2,center:-16.8,width:1.7}],sign:{title:'加護病房',width:2},point:[0,1.7,-4.6],
    lamps:[{x:.4,z:-8.0,y:2.5,color:0xcfe2ea,power:15,reach:9},{x:0,z:-16.2,color:0xd9e6e0,power:11,reach:8}],tubes:[[-3.2,-1.6],[-3.1,-6.2,true],[3.9,-6.2,true],[-3.1,-12.4,true],[3.9,-12.4,true],[-.2,-16.6]],
    cells:[[-6.1,-9,.4,0],[.4,-9,7,0],[-6.1,-19.3,.4,-9],[.4,-19.3,7,-9]],
    furnish(w){
      // The gowning lock: wash, gown, then in. Glass, so that whoever waits is seen.
      w.wall(-6.09,-3.2,-2.9,-3.2);w.window(-2.9,-3.2,-.9,-3.2,{sill:1,head:2.35});w.wall(-.9,-3.2,.9,-3.2,{gap:[0,1.6]});w.window(.9,-3.2,2,-3.2,{sill:1,head:2.35});w.window(2,-3.12,2,-.11,{sill:1,head:2.35});
      w.put('screen-gown',s=>K.gownRack(s),-4.75,-3.02,0,loose);w.put('shoe-bench-20',s=>I.shoeBench(s,2.0),-4.7,-.36,P);w.put('basin',basin,-5.88,-1.75,H);w.put('bins',bins,-2.75,-.33,P);
      w.paper(board('進去以前','洗手，穿隔離衣。\n說出你要看的人。','#2c4a58'),.70,.33,-3.30,1.72,-3.114,0);
      // Six places, heads to the walls; the numbers run round from the door on the right.
      const rows=[-5.45,-8.8,-12.15];
      rows.forEach((z,i)=>{icuPlace(w,i+1,6.89,z,-1,['left','bare','left'][i]);icuPlace(w,6-i,-6.09,z,1,['made','left','bare'][i]);});
      for(const z of [-7.12,-10.47]){w.put('curtain-icu',s=>K.curtain(s,.66,2.3,0x8fa3a6),5.68,z,P,loose);w.put('curtain-icu',s=>K.curtain(s,.66,2.3,0x8fa3a6),-4.88,z,0,loose);}
      // The post in the middle: from the chair one sees six tubes, and over them six beds.
      w.put('post-counter-44',s=>I.postCounter(s,4.4),.4,-7.5);w.put('post-frame-44',s=>I.postFrame(s,4.4),.4,-7.5,0,loose);pane(w,4.36,1.0,.4,1.6,-7.3);w.solid(.4,-7.3,4.4,.08,1.05,1.06);
      w.put('post-counter-44',s=>I.postCounter(s,4.4),.4,-11.1,P);w.put('post-frame-44',s=>I.postFrame(s,4.4),.4,-11.1,P,loose);pane(w,4.36,1.0,.4,1.6,-11.3);w.solid(.4,-11.3,4.4,.08,1.05,1.06);
      for(const x of [-1.72,2.52])for(const z of [-8.26,-10.34]){w.put('post-end',s=>{s.of('paint');s.box(0,.52,0,.10,1.04,.52,0x6d8790);s.of('metal');for(const v of [-.24,.24])s.box(0,1.60,v,.045,1.04,.035,0x7f8a85);for(const y of [1.08,2.12])s.box(0,y,0,.055,.04,.52,0x7f8a85);s.of();},x,z);}
      const lit=on(.1,-10.86,0,[0,.77,0]);w.put('monitor-bank',I.monitorBank,lit[0],lit[2],0,{y:lit[1],solid:false});
      const quiet=w.idle??=idle(),sixth=vitals();w.paper(sixth,.355,.265,lit[0]+I.MONITOR_SPOTS[5][0],lit[1]+I.MONITOR_SPOTS[5][1],lit[2]+.1525,0,{glow:true,name:'Upper_PostScreen_6'});
      // The other five show the same, which is nothing: one mesh.
      const dark=w.paper(quiet,.355,.265,...lit.slice(0,2),lit[2]+.1525,0,{glow:true,name:'Upper_PostScreens'});dark.geometry=mergeGeometries(I.MONITOR_SPOTS.slice(0,5).map(([x,y])=>new PlaneGeometry(.355,.265).translate(x,y,0)));
      w.put('doctor-chair',doctorChair,.75,-9.75,P*.92);w.put('register',I.register,-1.18,-10.72,0,{y:.769,solid:false,name:'Upper_Rounds',data:read('rounds')});w.put('desk-set',K.deskSet,1.2,-7.72,P,{y:.769,solid:false});w.put('lamp-desk',K.lampDesk,1.95,-10.8,0,{y:.769,solid:false});
      w.put('post-sign',s=>{s.of('metal');for(const x of [-1.9,1.9])for(const z of [-1.5,1.5])s.cylinder(x,2.98,z,.009,.009,.44,0x59645d);for(const z of [-1.62,1.62])s.box(0,2.62,z,4.2,.30,.06,0x2c3b42);for(const x of [-2.07,2.07])s.box(x,2.62,0,.06,.30,3.2,0x2c3b42);s.of();},.4,-9.3,0,loose);
      const name=words(900,100,c=>{c.fillStyle='#2c4a58';c.fillRect(0,0,900,100);c.fillStyle='#ede4c6';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('看　視　站',450,53);});w.paper(name,2.6,.27,.4,2.62,-7.645);w.paper(name,2.6,.27,.4,2.62,-10.955,P);
      // North: what the bay lives from, and the room of glass for whoever must lie alone.
      w.put('crash-cart',I.crashCart,-5.72,-14.35,H);w.put('sink-unit-12',s=>K.sinkUnit(s,1.2),-5.78,-18.5,H);
      w.put('steel-table-16',s=>K.steelTable(s,1.6,.7),-.95,-14.7);w.put('dressing-set',s=>{K.deskSet(s);},-.95,-14.7,0,{y:.885,solid:false,scale:.8});w.put('mobile-xray',I.mobileXray,1.75,-13.9,-.5);
      w.put('sterile-shelf',U.sterileShelf,-2.86,-18.95);w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),-4.3,-18.8);w.put('linen-stack',U.linenStack,-4.3,-18.8,0,{y:.885,solid:false});w.put('stock-lockers',I.smallLockers,1.6,-18.96);w.put('cot-icu',s=>K.cot(s,0x8c9c94),1.55,-16.7,H);
      w.wall(3.3,-19.2,3.3,-18.0);w.window(3.3,-18.0,3.3,-16.35,{sill:1,head:2.35});w.wall(3.3,-16.35,3.3,-14.92,{gap:[-15.65,1.2]});w.window(3.22,-15,5.3,-15,{sill:1,head:2.35});w.wall(5.3,-15,6.89,-15);
      w.put('icu-bed-bare',I.icuBed('bare'),5.65,-18.0,-H);w.put('pump-pole',I.pumpPole,6.5,-16.75,-H,loose);
      w.put('screen-gown',s=>K.gownRack(s),6.08,-14.82,0);w.paper(...plate('隔離室',.62,.20,'#2c4a58'),3.205,2.62,-15.65,-H,{name:'Upper_IsolationPlate'});
      // By the family window: what is told is told sitting down.
      w.put('row-family',seat(2,0x4f6a7a),4.95,-.46,P);
    }});

  // ---- dialysis -----------------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_dialysis',name:'洗腎室',shift:HALL_SHIFT,rect:[7.11,-14.2,14.9,-.11],shared:ALL,through:[DIALYSIS,[8.4,.1,16.2,10.7],INNER,[20.2,-9.3,31.4,1.9]],dado:0x6f6244,casing:0x55483a,
    openings:[{axis:'z',at:7,center:-1.2,width:1.5,sign:{title:'洗腎室',width:1.5}}],point:[9.7,1.7,-2.2],
    lamps:[{x:11.0,z:-4.2,color:0xd6e6e2,power:14,reach:9},{x:11.0,z:-10.8,color:0xe9e2c8,power:14,reach:9}],tubes:[[10.6,-3.2],[10.6,-7.6],[10.6,-12]],
    furnish(w){
      // Four chairs to a side; the fifth, the small one, is the one nearest to the nurse.
      const places=[[13.95,-3.5,-H],[13.95,-5.75,-H],[13.95,-10.2,-H],[13.95,-12.55,-H],[8.06,-11.0,H],[8.06,-8.75,H],[8.06,-6.5,H],[8.06,-4.25,H]];
      places.forEach(([x,z,yaw],i)=>{
        const child=i===4,side=yaw<0?1:-1;
        w.put(child?'dialysis-chair-small':'dialysis-chair-'+i%2,U.dialysisChair([0x5a4a42,0x4b5a54][i%2],child),x-(yaw<0?.10:-.10),z,yaw,child?{name:'Upper_FifthChair',data:read('chair')}:{});
        w.put(child?'dialysis-machine-on':'dialysis-machine',U.dialysisMachine(child),x+(yaw<0?.45:-.45),z+side*1.0,yaw);
        w.paper(...plate(String(i+1),.30,.15,'#6a552c'),yaw<0?14.885:7.125,2.05,z,yaw);
        if(child)w.paper(running(),.36,.18,x+(yaw<0?.45-.142:-.45+.142),1.56,z+side*1.0,yaw,{glow:true,name:'Upper_FifthScreen'});
      });
      w.put('desk-nurse',s=>K.desk(s,1.4),10.72,-13.8);w.put('desk-set',K.deskSet,10.72,-13.8,0,{y:.775,solid:false});w.put('chair',K.chair,10.45,-13.05,P,loose);
      w.paper(whiteboard('洗腎室　一、三、五　夜班',[['1','林○○　✓'],['2','高○○　✓'],['3','吳○○　✓'],['4','蔡○○　✓'],['5','小朋友（爸爸在院內）　✓　20:00 下機','late'],['6','鄭○○　✓'],['7','王○○　✓'],['8','何○○　✓']],'#6a552c'),1.62,1.0,10.72,1.72,-14.185,0,{name:'Upper_DialysisBoard',data:read('board')});
      w.put('trolley-dressing',dressing,11.0,-3.9,H);w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),11.0,-8.6,H);w.put('jug-row',I.jugs,11.0,-8.6,H,{y:.885,solid:false});w.put('row-family-3',seat(2,0x6f6244),11.0,-6.1,H);w.put('ceiling-tv',I.ceilingTv,11.0,-6.6,0,loose);w.put('bin',K.binSmall,14.55,-2.05);
      w.put('line-ochre-h',s=>{s.of('paint');s.box(0,.004,-.62,.12,.003,1.24,0xb58f3c);s.box(-.95,.004,-1.2,2.0,.003,.12,0x4a86a6);s.of();},9.0,-.1,0,{solid:false,name:'Upper_Lines_floor'});
    }});
  addWing(zone,{id:'5f_weigh',name:'洗腎準備區',shift:HALL_SHIFT,rect:[7.11,-19.2,10.4,-14.42],shared:ALL,through:[DIALYSIS,BACK],parent:'5f_dialysis',dado:0x6f6244,casing:0x55483a,
    openings:[{axis:'x',at:-14.31,center:8.7,width:1.5},{axis:'x',at:-19.31,center:8.7,width:1.5,sign:{title:'洗腎室',width:1.35}}],sign:{title:'洗腎準備區',width:1.6},point:[8.7,1.7,-15.7],
    lamps:[{x:8.8,z:-16.8,color:0xe6dcc0,power:10,reach:6.5}],borrow:['5f_recovery'],tubes:[[8.8,-16.8,true]],
    furnish(w){
      w.put('scale',s=>{s.of('metal');s.rounded(0,.045,0,.62,.09,.62,.02,0x59645d);s.of('rubber');s.box(0,.093,0,.54,.008,.54,0x23292a);s.of('metal');s.box(0,.72,-.30,.05,1.30,.05,0xa9b1ab);s.rounded(0,1.40,-.28,.36,.36,.08,.02,0x3b4744);s.of('plain');s.cylinder(0,1.41,-.236,.145,.145,.006,0xd2d1c5,H,0,28);for(let i=0;i<16;i++){const a=(i/16*1.6-.8)*P;s.box(Math.sin(a)*.122,1.41+Math.cos(a)*.122,-.2325,.004,i%4?.012:.026,.002,0x2b3230,-a);}s.of();},7.55,-16.2,H);
      w.put('small-lockers',I.smallLockers,10.16,-16.9,-H);w.put('low-seat',s=>{s.of('wood');s.rounded(0,.42,0,1.5,.05,.36,.012,0x76543b);for(const x of [-.6,.6])s.box(x,.20,0,.06,.40,.30,0x4a3528);s.of();},7.36,-18.1,H);
      w.paper(written(520,360,(c,W,Y)=>{aged(c,W,Y,'#d8cda8');pen(c,'體重　上機前／下機後',W/2,48,30,'#3a2f22',{align:'center'});for(let i=0;i<8;i++){const y=92+i*32;pen(c,String(i+1),30,y,22,'#5a4a36');for(let k=0;k<6;k++)pen(c,i===4?'21':String(48+(i*7+k)%19),96+k*70,y,20,i===4?'#8d3b30':'#26332d');}}),.78,.54,7.125,1.62,-17.55,H);
    }});
  addWing(zone,{id:'5f_water',name:'水處理室',shift:HALL_SHIFT,rect:[10.62,-19.2,14.9,-14.42],shared:ALL,through:DIALYSIS,parent:'5f_dialysis',dado:null,
    openings:[{axis:'x',at:-14.31,center:12.75,width:1.35}],sign:{title:'水處理室',width:1.4},point:[12.75,1.7,-15.6],
    lamps:[{x:12.6,z:-16.8,color:0xbfdadb,power:12,reach:7}],borrow:['5f_or1'],tubes:[[12.7,-16.8,true]],
    furnish(w){
      w.put('osmosis',U.osmosis,12.55,-18.75);w.put('pipes-40',s=>K.pipeRun(s,4.0),12.76,-19.04,0,loose);w.put('pump',K.pump,13.25,-16.95);
      w.put('standby-socket',s=>{
        s.of('paint');s.rounded(0,0,.03,.46,.62,.06,.02,0x59645d);s.rounded(0,.12,.075,.24,.24,.05,.02,0x6a4c86);s.of('rubber');s.cylinder(0,.12,.115,.075,.075,.05,0x23292a,H);s.tube([[0,.11,.14],[.02,-.02,.24],[.10,-.34,.20],[.16,-.96,.10],[.40,-1.28,.10]],.017,0x23292a,22);
        s.of('lamp');s.cylinder(.15,-.16,.065,.022,.022,.02,0xb58ae0,H);s.of('plain');s.box(-.09,-.20,.066,.20,.15,.006,0xd8ccaa,-.05);for(let i=0;i<4;i++)s.box(-.09,-.155-i*.026,.071,.15-.02*(i%2),.006,.002,0x3a3a30,-.05);s.tube([[-.09,-.12,.07],[-.05,-.02,.09],[-.02,.02,.10]],.003,0x8d8468,6);s.of();
      },14.86,-15.75,-H,{y:1.42,solid:false,name:'Upper_StandbySocket',data:read('tag')});
      w.put('salt',s=>{for(let i=0;i<5;i++){s.of('cloth');s.rounded((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3),.44,.19,.56,.07,i%2?0xb9b7a6:0xa9aa98);s.of('plain');s.box((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3)+.282,.22,.08,.002,0x4d6878);}s.of();},11.0,-16.6,H);
    }});

  fifthRooms(zone);

  // The doors themselves, once the masonry is cut: steel before the theatres, glass before the beds. Out of recovery
  // the bed is pushed with both hands: that door sees it coming.
  new AccessDoor(zone,{id:'theatre_door',x:-8,z:6,yaw:H,width:1.4,title:'往電梯廳',signSide:-1});
  zone.innerWardDoor=new AccessDoor(zone,{id:'icu_door',x:0,z:0,width:2,title:'往電梯廳',material:zone.gf.materials.glass,signSide:-1});zone.innerWardGateClosed=true;
  zone.electricDoor=new AccessDoor(zone,{id:'recovery_door',x:-6.2,z:-16.8,yaw:H,width:1.7,title:'恢復室',motion:true});
  hang(zone,words(560,110,c=>{c.fillStyle='#2c4a58';c.fillRect(0,0,560,110);c.fillStyle='#ede4c6';c.font='bold 60px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('加護病房',280,58);}),1.5,.30,-6.33,2.69,-16.8,-H);
  hang(zone,words(560,110,c=>{c.fillStyle='#2c4a58';c.fillRect(0,0,560,110);c.fillStyle='#ede4c6';c.font='bold 60px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('加護病房',280,58);}),1.4,.275,7.135,2.70,-1.2,H);
  // The inner way: blue to the beds, ochre to the chairs.
  stand(zone,'inner-lines',s=>{s.of('paint');s.box(-1.24,.004,0,2.5,.003,.12,0x4a86a6);s.box(1.24,.004,0,2.5,.003,.12,0xb58f3c);s.of();},9.6,-1.2,0,{solid:false,name:'Upper_Lines_floor'});

  // ---- the foyer and the way behind --------------------------------------------------------------------------------
  stand(zone,'floor-lines-5',s=>{
    s.of('paint');// Side by side out of the lifts, and there they part: left, straight on, right.
    s.box(-4.06,.004,6.0,7.60,.003,.12,0x4f8f6c);s.box(-.26,.006,7.4,.12,.003,2.9,0x4f8f6c);s.box(0,.006,4.44,.12,.003,8.8,0x4a86a6);s.box(4.06,.004,5.25,7.60,.003,.12,0xb58f3c);s.box(.26,.006,7.02,.12,.003,3.66,0xb58f3c);s.of();
  },0,0,0,{solid:false,name:'Upper_Lines_floor'});
  // In sight from the lifts, past the pillar: three names in the colours of the three lines.
  stand(zone,'department-board',s=>{s.of('metal');s.rounded(0,0,-.012,1.74,1.13,.03,.010,0x2c3532);for(const y of [-.575,.575])s.box(0,y,.004,1.78,.028,.05,0xa18452);s.of();},-5.05,.142,0,{y:1.86,solid:false});
  for(const [i,[name,ink,to]] of [['手術室','#3f6b55','左手邊'],['加護病房','#3b6680','這裡'],['洗腎室','#8a6a2c','右手邊']].entries())hang(zone,words(640,136,c=>{c.fillStyle=ink;c.fillRect(0,0,640,136);c.fillStyle='#efe6cb';c.textBaseline='middle';c.font='bold 76px sans-serif';c.fillText(name,30,72,390);c.font='bold 44px sans-serif';c.textAlign='right';c.fillText(['←　','↑　','→　'][i]+to,612,72);c.textAlign='left';}),1.64,.345,-5.05,2.222-i*.362,.162,0,{name:'Upper_DepartmentPlate'});
  stand(zone,'family-ledge',s=>I.familyLedge(s,2.6),4.2,.11);
  hang(zone,words(400,520,c=>{aged(c,400,520,'#d8d2b8');c.fillStyle='#2c4a58';c.fillRect(0,0,400,78);pen(c,'探病須知',200,54,40,'#ede4c6',{align:'center'});for(let i=0;i<5;i++){pen(c,['一','二','三','四','五'][i],30,136+i*62,26,'#2b3a4a');c.fillStyle='#5f6a62';c.fillRect(70,124+i*62,290-(i*47)%90,5);c.fillRect(70,142+i*62,210-(i*31)%80,4);}c.strokeStyle='#8d3b30';c.lineWidth=5;c.strokeRect(238,430,130,58);pen(c,'無家屬',303,470,34,'#8d3b30',{align:'center'});}),.56,.73,1.92,1.52,.125,0,{name:'Upper_VisitRules',data:read('visit')});
  for(const [i,x] of [-12.2,-4.4,3.4,11.2,17.6].entries()){hang(zone,nightPane(i+2),1.02,1.0,x,1.55,-21.585);stand(zone,'pane-frame',paneFrame(1.02,1.0,0x4c5a55),x,-21.59,0,{y:1.55,solid:false});}
  for(const x of [-11.6,-5.6,.4,6.4])stand(zone,'pipes-6',s=>K.pipeRun(s,6),x,-21.42,0,{solid:false});stand(zone,'pipes-6',s=>K.pipeRun(s,6),12.4,-21.42,0,{solid:false});stand(zone,'pipes-45',s=>K.pipeRun(s,4.5),17.7,-21.42,0,{solid:false});
  stand(zone,'waste-cart',I.wasteCart,-10.2,-21.18);stand(zone,'linen-cart-5',s=>K.linenCart(s),-6.0,-21.16);stand(zone,'crates-5',K.crateStack,-2.3,-21.3);stand(zone,'waste-cart',I.wasteCart,8.0,-21.18);stand(zone,'bins-5',bins,12.5,-21.35);stand(zone,'trolley-5',s=>K.trolley(s),19.6,-20.9,-H);stand(zone,'crates-5',K.crateStack,16.2,-21.3);
  hang(zone,board('後走道','被服、器械、垃圾走這裡。\n病人不走這裡。','#3a453f'),.86,.41,-3.6,1.72,-19.435,P);
}
