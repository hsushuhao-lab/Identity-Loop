// FifthFloor.js - three departments round one hall where the relatives wait: left of the lifts dialysis (DialysisUnit.js),
// straight ahead intensive care, on the right the operating suite (TheatreSuite.js). A line on the floor leads to each. The
// walls stand already (world/zones/FirstCampusUpper.js). Intensive care lies between the other two and has a door to
// both: an electric one from recovery, for the bed that comes back. A service corridor along the back joins the three
// again, so that nobody can be driven into a department and find only one way out; at its ends are the stairs, locked.
// What stands in the hall is in FamilyHall.js, what can be read in story/UpperFloors.js.
import {addWing,trimLinings} from '../world/shared/FloorWings.js';
import {AccessDoor} from '../world/shared/AccessDoor.js';
import {PlaneGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as I from './IcuKit.js';
import {basin,bins,doctorChair} from './ClinicKit.js';
import {ALL,board,hang,loose,nightPane,on,pane,paneFrame,plate,read,seat,stand,whiteboard} from './UpperParts.js';
import {dialysisUnit,overDoor} from './DialysisUnit.js';
import {theatreSuite} from './TheatreSuite.js';
import {familyHall} from './FamilyHall.js';
import {lockedDoor} from '../world/shared/RoomDoor.js';

const H=Math.PI/2,P=Math.PI,{words}=K;
const BLUE=0x4f6a7a,FOYER=[-8,0,8,10];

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
  dialysisUnit(zone);
  // ---- intensive care -------------------------------------------------------------------------------------
  addWing(zone,{id:'5f_icu',name:'加護病房',rect:[-6.09,-19.2,6.89,-.11],shared:ALL,through:[FOYER,[-11,-21.7,9,-19.2],[7,-14.2,17.8,-6.6],[-14.1,-14.3,-6.2,-8]],dado:BLUE,casing:0x3c4f58,
    openings:[{axis:'x',at:0,center:0,width:2},{axis:'x',at:-19.31,center:-1.2,width:1.5,kind:'iron',sign:{title:'加護病房',width:1.5}}],sign:{title:'加護病房',width:2},point:[0,1.7,-4.6],
    lamps:[{x:.4,z:-8.0,y:2.5,color:0xcfe2ea,power:15,reach:9},{x:0,z:-16.2,color:0xd9e6e0,power:11,reach:8}],tubes:[[-3.2,-1.6],[-3.1,-6.2,true],[3.9,-6.2,true],[-3.1,-12.4,true],[3.9,-12.4,true],[-.2,-16.6]],
    cells:[[-6.1,-9,.4,0],[.4,-9,7,0],[-6.1,-19.3,.4,-9],[.4,-19.3,7,-9]],
    furnish(w){
      // The gowning lock: wash, gown, then in. Glass, so that whoever waits is seen.
      w.wall(-6.09,-3.2,-2.9,-3.2);w.window(-2.9,-3.2,-.9,-3.2,{sill:1,head:2.35});w.wall(-.9,-3.2,.9,-3.2,{gap:[0,1.6]});w.window(.9,-3.2,2,-3.2,{sill:1,head:2.35});w.window(2,-3.12,2,-.11,{sill:1,head:2.35});
      w.put('screen-gown',s=>K.gownRack(s),-4.75,-3.075,0,loose);w.put('shoe-bench-20',s=>I.shoeBench(s,2.0),-4.7,-.36,P);w.put('basin',basin,-5.88,-1.75,H);w.put('bins',bins,-2.75,-.33,P);
      w.paper(board('進去以前','洗手，穿隔離衣。\n說出你要看的人。','#2c4a58'),.70,.33,-3.30,1.72,-3.114,0);
      // Six places, heads to the walls; the numbers run round from the door on the right. In the west there is room left for
      // the door to dialysis, in the east for the one the beds come back through.
      [-5.3,-8.2,-12.7].forEach((z,i)=>icuPlace(w,i+1,6.89,z,-1,['left','bare','left'][i]));[-4.75,-7.5,-10.25].forEach((z,i)=>icuPlace(w,6-i,-6.09,z,1,['made','left','bare'][i]));
      w.put('curtain-icu',s=>K.curtain(s,.66,2.3,0x8fa3a6),5.68,-6.75,P,loose);for(const z of [-6.2,-8.95])w.put('curtain-icu',s=>K.curtain(s,.66,2.3,0x8fa3a6),-4.88,z,0,loose);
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
      w.put('crash-cart',I.crashCart,-5.72,-15.3,H);overDoor(w,'洗腎室',-6.09,-12.9,H);w.put('sink-unit-12',s=>K.sinkUnit(s,1.2),-5.78,-18.5,H);
      w.put('steel-table-16',s=>K.steelTable(s,1.6,.7),-.95,-14.7);w.put('dressing-set',s=>{K.deskSet(s);},-.95,-14.7,0,{y:.885,solid:false,scale:.8});w.put('mobile-xray',I.mobileXray,1.75,-13.9,-.5);
      w.put('sterile-shelf',U.sterileShelf,-2.86,-18.95);w.put('steel-table-14',s=>K.steelTable(s,1.4,.66),-4.3,-18.8);w.put('linen-stack',U.linenStack,-4.3,-18.8,0,{y:.885,solid:false});w.put('stock-lockers',I.smallLockers,1.6,-18.96);w.put('cot-icu',s=>K.cot(s,0x8c9c94),1.55,-16.7,H);
      w.wall(3.3,-19.2,3.3,-18.0);w.window(3.3,-18.0,3.3,-16.35,{sill:1,head:2.35});w.wall(3.3,-16.35,3.3,-14.92,{gap:[-15.65,1.2]});w.window(3.22,-15,5.3,-15,{sill:1,head:2.35});w.wall(5.3,-15,6.89,-15);
      w.put('icu-bed-bare',I.icuBed('bare'),5.65,-18.0,-H);w.put('pump-pole',I.pumpPole,6.5,-16.75,-H,loose);
      w.put('screen-gown',s=>K.gownRack(s),6.08,-14.875,0);w.paper(...plate('隔離室',.62,.20,'#2c4a58'),3.205,2.62,-15.65,-H,{name:'Upper_IsolationPlate'});
      // By the family window: what is told is told sitting down.
      w.put('row-family',seat(2,0x4f6a7a),4.95,-.46,P);
    }});

  theatreSuite(zone);

  // Two doors of their own, once the masonry is cut: glass before the beds, and out of recovery one that sees the bed
  // coming, because it is pushed with both hands. All the others are hung by RoomDoor.js.
  zone.innerWardDoor=new AccessDoor(zone,{id:'icu_door',x:0,z:0,width:2,title:'往電梯廳',material:zone.gf.materials.glass,signSide:-1});zone.innerWardGateClosed=true;
  zone.electricDoor=new AccessDoor(zone,{id:'recovery_door',x:7,z:-10.5,yaw:-H,width:1.9,title:'恢復室',motion:true});
  // ---- the foyer and the way behind --------------------------------------------------------------------------------
  stand(zone,'floor-lines-5',s=>{
    s.of('paint');// Side by side out of the lifts, and there they part: left, straight on, right.
    s.box(-4.06,.004,4.2,7.60,.003,.12,0xb58f3c);s.box(-.26,.006,6.5,.12,.003,4.72,0xb58f3c);s.box(0,.006,4.44,.12,.003,8.8,0x4a86a6);s.box(4.12,.004,5.25,7.84,.003,.12,0x4f8f6c);s.box(.26,.006,7.02,.12,.003,3.66,0x4f8f6c);s.of();
  },0,0,0,{solid:false,name:'Upper_Lines_floor'});
  // In sight from the lifts, past the pillar: three names in the colours of the three lines.
  stand(zone,'department-board',s=>{s.of('metal');s.rounded(0,0,-.012,1.74,1.13,.03,.010,0x2c3532);for(const y of [-.575,.575])s.box(0,y,.004,1.78,.028,.05,0xa18452);s.of();},-5.05,.142,0,{y:1.86,solid:false});
  for(const [i,[name,ink,to]] of [['洗腎室','#8a6a2c','左手邊'],['加護病房','#3b6680','這裡'],['手術室','#3f6b55','右手邊']].entries())hang(zone,words(640,136,c=>{c.fillStyle=ink;c.fillRect(0,0,640,136);c.fillStyle='#efe6cb';c.textBaseline='middle';c.font='bold 76px sans-serif';c.fillText(name,30,72,390);c.font='bold 44px sans-serif';c.textAlign='right';c.fillText(['←　','↑　','→　'][i]+to,612,72);c.textAlign='left';}),1.64,.345,-5.05,2.222-i*.362,.162,0,{name:'Upper_DepartmentPlate'});
  stand(zone,'family-ledge',s=>I.familyLedge(s,2.6),4.2,.11);
  hang(zone,words(400,520,c=>{aged(c,400,520,'#d8d2b8');c.fillStyle='#2c4a58';c.fillRect(0,0,400,78);pen(c,'探病須知',200,54,40,'#ede4c6',{align:'center'});for(let i=0;i<5;i++){pen(c,['一','二','三','四','五'][i],30,136+i*62,26,'#2b3a4a');c.fillStyle='#5f6a62';c.fillRect(70,124+i*62,290-(i*47)%90,5);c.fillRect(70,142+i*62,210-(i*31)%80,4);}c.strokeStyle='#8d3b30';c.lineWidth=5;c.strokeRect(238,430,130,58);pen(c,'無家屬',303,470,34,'#8d3b30',{align:'center'});}),.56,.73,1.92,1.52,.125,0,{name:'Upper_VisitRules',data:read('visit')});
  for(const [i,x] of [-12.2,-4.4,3.4,11.2,17.6].entries()){hang(zone,nightPane(i+2),1.02,1.0,x,1.55,-21.585);stand(zone,'pane-frame',paneFrame(1.02,1.0,0x4c5a55),x,-21.59,0,{y:1.55,solid:false});}
  for(const x of [-11.6,-5.6,.4,6.4])stand(zone,'pipes-6',s=>K.pipeRun(s,6),x,-21.42,0,{solid:false});stand(zone,'pipes-6',s=>K.pipeRun(s,6),12.4,-21.42,0,{solid:false});stand(zone,'pipes-45',s=>K.pipeRun(s,4.5),17.7,-21.42,0,{solid:false});
  // At either end the stairs, for whoever carries out what is soiled. By night they are locked.
  lockedDoor(zone,{id:'stairs_west',x:-14.1,z:-20.45,yaw:H,title:'安全梯',fixed:'「安全梯鎖著。污物車明早才收。」'});lockedDoor(zone,{id:'stairs_east',x:21.19,z:-20.45,yaw:-H,title:'安全梯',fixed:'「鎖著。門上寫：病人不走這裡。」'});
  stand(zone,'waste-cart',I.wasteCart,-11.2,-21.18);stand(zone,'linen-cart-5',s=>K.linenCart(s),-6.0,-21.16);stand(zone,'crates-5',K.crateStack,-2.3,-21.3);stand(zone,'waste-cart',I.wasteCart,8.0,-21.18);stand(zone,'bins-5',bins,12.5,-21.35);stand(zone,'trolley-5',s=>K.trolley(s),16.9,-21.25);stand(zone,'crates-5',K.crateStack,15.9,-21.3);
  hang(zone,board('後走道','被服、器械、垃圾走這裡。\n病人不走這裡。','#3a453f'),.86,.41,-3.6,1.72,-19.435,P);
  familyHall(zone);trimLinings(zone);
}
