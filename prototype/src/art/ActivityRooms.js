// ActivityRooms.js - rooms where people do something: the kitchen behind the canteen, the two
// therapy rooms, the covered court, the garden on the roof, the Muslim prayer room and the
// reading end of the library. Furniture from ActivityKit.js and WingKit.js; what answers when it
// is tried stands in RoomMoments.js.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import * as A from './ActivityKit.js';
import {GARDEN,furnishGarden} from './RoofGarden.js';
import {pen,written,aged} from './FittedPieces.js';

const H=Math.PI/2,P=Math.PI,{words,printed}=K,loose={solid:false};
const row=(n,tone)=>s=>K.seatRow(s,n,tone);
const board=(title,sub,ink='#284640')=>words(420,200,c=>{
  c.fillStyle=ink;c.fillRect(0,0,420,74);c.fillStyle='#efe6cb';c.font='bold 36px sans-serif';c.fillText(title,22,51,380);
  c.fillStyle='#3a3a30';c.font='27px sans-serif';sub.split('\n').forEach((line,i)=>c.fillText(line,22,118+i*42,380));
});
const nightPane=seed=>printed(512,220,c=>{
  const g=c.createLinearGradient(0,0,0,220);g?.addColorStop?.(0,'#0b1722');g?.addColorStop?.(1,'#1d3540');c.fillStyle=g||'#12232d';c.fillRect(0,0,512,220);
  for(let i=0;i<34;i++){c.fillStyle='#b9cfd055';c.fillRect(i*97%512,(i*53+seed*29)%120,2,2);}
  c.fillStyle='#0a1619';c.beginPath();c.moveTo(0,220);for(let x=0;x<=512;x+=8)c.lineTo(x,150+20*Math.sin(x*.017+seed)+9*Math.sin(x*.05+seed*2));c.lineTo(512,220);c.fill();
});

// ---- first campus, ground floor: the kitchen behind the canteen ---------------------------------------
export function kitchen(zone){
  // Beside the lifts, where the pantry is on the ward floor: the lift for the meals goes straight up to it.
  addWing(zone,{id:'1f_kitchen',name:'中央廚房',shift:[-17.6,0],rect:[17.94,8.44,28.2,16.6],openings:[{axis:'z',at:17.6,center:11.25,width:1.3}],
    sign:{title:'中央廚房',width:1.35},dado:0x5a6f6a,point:[19.4,1.7,11.25],
    lamps:[{x:20.6,z:11.4,color:0xe2ead8,power:15,reach:8},{x:25.6,z:12.8,color:0xffdcae,power:15,reach:8}],borrow:['1f_records','1f_records'],
    tubes:[[20.6,11.0],[20.6,14.4],[25.4,11.0],[25.4,14.4]],
    furnish(w){
      // Along the south wall what is hot, under one hood; on the east what is washed.
      for(const x of [22.75,24.8])w.put('kitchen-range',K.kitchenRange,x,16.2,P);w.put('soup-kettle',A.kettle,21.12,15.68,P);w.put('kitchen-hood',s=>A.hood(s,4.6),23.6,16.12,P,loose);
      w.put('tray-line',s=>A.trayLine(s,5),23.4,12.35,0,{name:'Wing_TrayLine'});w.put('pot-rack',A.potRack,23.4,14.05,0,loose);
      w.put('steel-table',s=>K.steelTable(s,2.2,.8),23.4,14.25);w.put('rice-cookers',A.riceCookers,26.1,8.85);
      w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),27.88,14.9,-H);w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),27.88,13.15,-H);w.put('stock-shelf',s=>K.stockShelf(s,1.5),27.92,11.1,-H);
      w.put('fridge',K.fridge,18.55,8.84,0);w.put('fridge',K.fridge,19.52,8.84,0);
      w.put('food-cart',s=>K.foodCart(s),21.85,8.86,0);w.put('food-cart',s=>K.foodCart(s),22.78,8.86,0);w.put('stock-shelf-2',s=>K.stockShelf(s,2.0,8),24.35,8.76);
      w.put('goods-lift',A.goodsLift,19.51,16.52,P,{name:'Wing_GoodsLift'});
      w.paper(board('送餐貨梯','往四樓配膳間'),.62,.30,18.30,1.72,16.58,P);
      w.paper(board('配膳三核對','床號、姓名、飲食別。'),.72,.34,17.96,1.66,12.75,H);
      w.put('floor-drain',s=>{for(const [x,z] of [[21.2,13.3],[25.6,15.2]]){s.box(x-23,.006,z-13,.42,.008,.42,0x8d958e);for(let i=0;i<6;i++)s.box(x-23-.15+i*.06,.011,z-13,.022,.003,.36,0x1b201e);}},23,13,0,loose);
      w.put('bin',K.binSmall,27.45,16.3);
    }});
}

// ---- first campus, ground floor: west of the lifts, where the ward floor has its duty room ----------------------
export function musalla(zone){
  addWing(zone,{id:'1f_musalla',name:'伊斯蘭祈禱室',rect:[-21.89,8.2,-16.11,16.6],shared:['east'],openings:[{axis:'z',at:-16,center:12,width:1.4}],
    sign:{title:'伊斯蘭祈禱室',width:1.45},dado:0x35564b,floor:'floorTile',point:[-16.9,1.7,12],
    lamps:[{x:-19.9,z:12.6,color:0xffdcaa,power:15,reach:7.5,y:2.5},{x:-17.2,z:9.8,color:0xf3e2bd,power:9,reach:6}],borrow:['1f_records','1f_records'],
    tubes:[],furnish(w){
      // The wall of the lift hall ends before this room does.
      w.wall(-16.03,15.92,-16.03,16.62);
      // Shoes stay on the tiles by the door; everybody on the carpet faces the arch in the west wall.
      w.put('prayer-rows',s=>A.prayerCarpet(s,3,1.24,6.0),-19.92,12.7,0,{solid:false,name:'Wing_PrayerRows_floor'});
      w.put('mihrab',A.mihrab,-21.83,12.7,H,{name:'Wing_Mihrab'});for(const x of [-21.05,-19.7])w.put('quiet-shelf',A.quietShelf,x,16.38,P,{name:'Wing_QuietShelf'});
      w.put('prayer-shoe-rack',A.shoeRack,-18.55,8.42,0,{name:'Wing_ShoeRack'});
      w.put('foot-basin',A.footBasin,-16.41,9.45,-H,{name:'Wing_FootBasin'});for(const z of [9.0,9.9])w.put('low-stool',A.lowStool,-17.03,z,H);
      w.put('prayer-curtain',s=>K.curtain(s,1.9,2.0),-18.95,14.55,0,loose);w.solid(-18.95,14.55,1.9,.12,2.2);w.put('low-bench',s=>{s.of('wood');s.rounded(0,.40,0,1.5,.045,.36,.012,0x76543b);for(const x of [-.6,.6])s.box(x,.19,0,.06,.38,.30,0x4a3528);s.of();},-16.36,14.6,-H);
      for(const z of [11.2,14.2])w.put('hanging-lamp',A.hangingLamp,-20.0,z,0,loose);w.put('hanging-lamp',A.hangingLamp,-17.3,10.4,0,loose);
      w.paper(board('請脫鞋入內','鞋子放架上。','#35564b'),.62,.30,-18.55,1.42,8.225,0);
    }});
}

// ---- first campus, fourth floor: on from the exercise room ------------------------------------------------
export function therapyRooms(zone){
  // Two rooms more and no lamp more: the families' side, at the other end of the floor, lends three.
  const lights=[];zone.zoneGroup.traverse(o=>{if(o.name==='FamilyWingLamp')lights.push(o);});(zone.lenders??=[]).push({id:'4f_family',rect:[8.3,2,16.3,10.8],lights});
  addWing(zone,{id:'4f_pt',name:'物理治療室',parent:'4f_therapy',rect:[21.82,-9.2,31.4,1.78],shared:['west'],openings:[{axis:'z',at:21.72,center:-4.6,width:1.55}],
    sign:{title:'物理治療室',width:1.5},dado:0x4a6470,point:[23.2,1.7,-4.6],
    lamps:[{x:24.8,z:-4.4,color:0xdfe8dc,power:15,reach:8.5},{x:29.0,z:-3.4,color:0xe9dfc2,power:14,reach:8}],borrow:['4f_family','4f_family'],tubes:[[24.8,-6.6],[24.8,-1.6],[29,-6.6],[29,-1.6]],
    furnish(w){
      w.put('gait-mat',s=>A.walkway(s,6),24.55,-1.75,H,{solid:false,name:'Wing_GaitMat_floor'});w.solid(24.2,-4.9,.36,.16,1);
      w.put('traction-bed',A.tractionBed,30.6,-7.75);w.put('traction-bed',A.tractionBed,28.7,-7.75);w.put('curtain-pt',s=>K.curtain(s,1.9,2.4),29.65,-8.05,H,loose);
      w.put('treadmill',A.treadmill,26.7,-8.15);w.put('exercise-bicycle',A.bicycle,25.2,-8.45);w.put('exercise-bicycle',A.bicycle,24.2,-8.45);
      w.put('wall-bars',K.wallBars,31.28,-3.6,-H);w.put('wall-bars',K.wallBars,31.28,-1.9,-H);w.put('pulley-wall',A.pulleyWall,31.32,.2,-H);
      w.put('mat-table',K.matTable,28.4,-3.9,H);w.put('mat-table',K.matTable,28.4,-1.0,H);w.put('exercise-balls',K.balls,30.3,.95);w.put('stool',K.stool,26.85,-2.1,0,loose);
      w.put('desk',K.desk,22.9,1.32,P);w.put('desk-set',K.deskSet,22.77,1.32,P,{y:.775,solid:false});w.put('chair-'+0x526b67,s=>K.chair(s),22.95,.55,0,loose);
      w.put('cabinet-glass-2',s=>K.cabinetGlass(s,5),26.7,1.5,P);w.put('trolley',K.trolley,22.2,-7.5,H);w.put('plant-tall-dracaena-1',K.plantTall('dracaena',1),22.35,-8.7);
      w.put('mirror',s=>{s.box(0,1.15,0,1.2,1.9,.05,0x76543b);s.box(0,1.15,.03,1.08,1.78,.012,0x8fa9a4);s.box(-.2,1.3,.038,.05,1.5,.003,0xc4d6d0,-.25);s.box(.1,1.1,.038,.02,1.2,.003,0xb3c8c2,-.25);},24.55,1.75,P,loose);
    }});
  addWing(zone,{id:'4f_ot',name:'職能復健室',parent:'4f_therapy',rect:[12.4,-17.2,21.6,-9.42],shared:['south'],openings:[{axis:'x',at:-9.31,center:20.75,width:1.3}],
    sign:{title:'職能復健室',width:1.5},dado:0x6a6448,point:[20.4,1.7,-10.6],
    lamps:[{x:17.2,z:-13.2,color:0xf3dfb6,power:25,reach:10}],borrow:['4f_family'],tubes:[[14.6,-13.2,true],[19.2,-13.2,true]],
    furnish(w){
      w.put('hand-table',A.handTable,17.3,-13.1,0,{name:'Wing_HandTable'});for(const [x,z,yaw] of [[16.7,-12.15,P],[17.9,-12.15,P],[16.7,-14.0,0],[17.9,-14.0,0]])w.put('chair-'+0x7a5a3a,s=>K.chair(s,0x7a5a3a),x,z,yaw,loose);
      w.put('sand-tray',A.sandTray,14.2,-11.2,H,{name:'Wing_SandTray'});w.put('stool',K.stool,15.05,-11.2,0,loose);w.put('loom',A.loom,12.8,-13.6,H);w.put('latch-board',A.latchBoard,12.5,-15.4,H);
      // A kitchen to learn to live in again.
      w.put('sink-unit',s=>K.sinkUnit(s),14.3,-16.92);w.put('kitchen-range',K.kitchenRange,16.0,-16.78);w.put('day-table-ot',K.dayTable,20.2,-15.4);w.put('armchair',s=>K.armchair(s),21.05,-15.4,-H);
      w.put('bookcase-low',s=>K.bookcase(s,1.8,false,31),18.4,-16.98);w.put('stock-shelf',s=>K.stockShelf(s,1.5),21.36,-13.2,-H);w.put('plant-tall-monstera-3',K.plantTall('monstera',3),12.9,-9.95);
      w.paper(board('今天做得到的事','扣一顆釦子\n寫自己的名字','#6a5a34'),.76,.36,12.42,1.70,-11.2,H);
    }});
}

// ---- first campus, eighth floor: out from the lift hall ------------------------------------------------------
let night;
export const sky=()=>night??=Object.assign(printed(2048,1024,c=>{
  // y 0 is overhead, 709 the horizon, 1024 forty degrees below it.
  const g=c.createLinearGradient(0,0,0,1024),stop=(k,t)=>g?.addColorStop?.(k,t);stop(0,'#0a131f');stop(.45,'#132334');stop(.66,'#24404e');stop(.70,'#1a2f39');stop(1,'#0a1316');c.fillStyle=g||'#122330';c.fillRect(0,0,2048,1024);
  for(let i=0;i<900;i++){const e=Math.asin(((i*47)%900)/900),y=709-e*451,x=(i*761+i*i*13)%2048,r=(i%43===0?2.2:i%7===0?1.4:.85),wide=Math.min(6,1/Math.max(.16,Math.cos(e)));c.fillStyle=['#dfe8e6','#c9d7e2','#f0dcb4'][i%3];c.globalAlpha=(.28+.6*((i*17)%10)/10)*Math.min(1,(709-y)/90);c.beginPath();c.ellipse(x,y,r*wide,r,0,0,7);c.fill();}
  c.globalAlpha=.05;c.fillStyle='#cfe0ea';for(let i=0;i<90;i++){c.beginPath();c.ellipse(500+i*9,250+i*3+22*Math.sin(i*.7),46,15+7*Math.sin(i*1.9),.3,0,7);c.fill();}
  // A thin moon over the reservoir, its light on the haze
  c.globalAlpha=1;const m=c.createRadialGradient(1330,470,6,1330,470,120);m?.addColorStop?.(0,'rgba(214,222,206,.30)');m?.addColorStop?.(1,'rgba(214,222,206,0)');c.fillStyle=m||'rgba(214,222,206,.05)';c.fillRect(1200,340,260,260);
  c.fillStyle='#ece5c8';c.beginPath();c.moveTo(1330,455);c.arc(1330,470,15,-Math.PI/2,Math.PI/2);c.quadraticCurveTo(1343,470,1330,455);c.fill();
  // Ridges all the way round, the town at their foot, single lamps along a road
  for(const [y,h,tone,k] of [[668,30,'#162c35',1],[692,20,'#0f2027',2],[722,12,'#0a1619',3]]){c.fillStyle=tone;c.beginPath();c.moveTo(0,1024);for(let x=0;x<=2048;x+=8){const a=x/2048*Math.PI*2;c.lineTo(x,y-h*(.5*Math.sin(a*3+k)+.35*Math.sin(a*7+k*2)+.18*Math.sin(a*17+k)+.07*Math.sin(a*61)));}c.lineTo(2048,1024);c.fill();}
  for(let i=0;i<260;i++){const x=(i*127+i*i*3)%2048,dense=.5+.5*Math.sin(x/2048*Math.PI*4+1);if((i*7)%10/10>dense)continue;c.fillStyle=i%6?'#e3a95a':'#d6e2d8';c.globalAlpha=.35+.06*(i%9);c.fillRect(x,714+(i*29)%44,2.2,1.8);}
  for(let i=0;i<34;i++){c.fillStyle='#f0c070';c.globalAlpha=.7;c.fillRect(900+i*21,742+18*Math.sin(i*.35),2.6,2.4);}c.globalAlpha=1;
  otherHouse(c);
}),{userData:{sharedAsset:true},wrapS:THREE.RepeatWrapping});
/** East, a quarter of the way round: the second campus, five storeys on the hillside, nearly all of it dark. */
function otherHouse(c){
  const x=424,w=176,storey=26,ground=735,top=ground-storey*5;
  c.fillStyle='#0b161a';c.beginPath();c.moveTo(x-60,ground+16);c.lineTo(x-20,ground-4);c.lineTo(x+w+30,ground-4);c.lineTo(x+w+90,ground+22);c.fill();
  c.fillStyle='#101d22';c.fillRect(x,top,w,storey*5+6);c.fillStyle='#16262c';c.fillRect(x+118,top-storey*.8,40,storey*.8);c.fillStyle='#1f3239';c.fillRect(x-3,top-3,w+6,4);
  for(let r=0;r<5;r++)for(let i=0;i<13;i++){const lit=i===6?'#5f8574':r===0&&(i===3||i===4)?'#e0b061':r===3&&i===10?'#9a8a58':null;c.fillStyle=lit||(((i*7+r*5)%9)<2?'#1d3037':'#0a1316');c.fillRect(x+8+i*12.8,top+7+r*storey,7.4,12);}
  c.fillStyle='#d2472f';c.beginPath();c.arc(x+138,top-storey*.8-5,2.2,0,7);c.fill();
}
/** Drawn west of a hall, with its door to the east; it stands east of the lifts, left and right changed over, with the
    bridge along its north side and nothing but the parapet south of it. What lies behind the pergola is the glasshouse
    (EighthRooms.js), under the same night. */
export function roofGarden(zone){
  addWing(zone,{id:'8f_garden',name:'空中花園',mirror:true,shift:[25.62,1.19],rect:GARDEN.rect,horizon:[-39.4,2.61,-16.22,13],mass:[[-15.1,-19.7,6.2,2.45],[-47.4,-3.4,-15,1.01]],
    openings:[{axis:'z',at:-16,center:7.56,width:1.36},{axis:'z',at:-28.4,center:10.98,width:2.6}],free:['west'],through:[-3.1,3.5,20.6,14.4],parapet:['north','south'],sky:sky(),
    sign:{title:'空中花園',width:1.4},dado:null,point:[-17.6,1.7,7.56],cells:[[-28.6,2.4,-22.3,13.2],[-22.3,2.4,-16,13.2]],lamps:GARDEN.lamps,furnish:w=>furnishGarden(w,sky())});
}

// ---- second campus, ground floor: at the north end ----------------------------------------------------------
const courtRegister=()=>written(520,360,(c,w,h)=>{
  aged(c,w,h,'#ddd6bd');c.fillStyle='#2f4a3c';c.fillRect(0,0,w,62);pen(c,'運動場　使用登記',w/2,45,36,'#efe6cb',{align:'center'});
  [['五樓　復健組','八位'],['一樓　洗衣房','三位'],['五樓　504','一位']].forEach(([a,b],i)=>{pen(c,a,30,122+i*56,30,'#2b3a4a');pen(c,b,390,122+i*56,30,'#2b3a4a');c.strokeStyle='rgba(60,72,68,.35)';c.lineWidth=2;c.beginPath();c.moveTo(24,136+i*56);c.lineTo(w-24,136+i*56);c.stroke();});
  pen(c,'簽名：',30,292,30,'#8d3b30');pen(c,'空白的一格，沒有人補',130,292,28,'#8d3b30');
});
export function court(zone){
  // Drawn behind the lifts, with its door to the north; it stands at the other end of the floor, turned round, from the
  // entrance hall to the outer wall. It is as high as it wants to be.
  addWing(zone,{id:'s1_court',name:'運動場',turn:2,shift:[-2.09,-29.93],rect:[62.2,8.03,80.09,21.8],height:5,openings:[{axis:'x',at:7.92,center:68.2,width:1.8}],
    sign:{title:'運動場',subtitle:'住院病友活動用',width:1.5},dado:0x3f5a4c,point:[68.2,1.7,9.4],
    lamps:[{x:67.2,z:14.9,y:4.5,color:0xd9e6e0,power:36,reach:12.5},{x:74.8,z:14.9,y:4.5,color:0xe9dcb8,power:32,reach:12.5}],tubes:[[67,11.6],[74.8,11.6],[67,18.0],[74.8,18.0]],
    furnish(w){
      w.put('court-lines',s=>{
        const y=.009,c=0xc9c3ab,line=(x,z,l,d)=>s.box(x,y,z,l,.004,d,c);s.of('plain');s.box(0,.004,0,14.9,.008,9.4,0x5b4430);for(let i=0;i<15;i++)s.box(-7.2+i,.0085,0,.012,.001,9.3,0x4a3727);
        for(const z of [-4.6,4.6])line(0,z,14.6,.06);for(const x of [-7.3,0,7.3])line(x,0,.06,9.26);
        for(let i=0;i<30;i++){const a=i*Math.PI/15;s.box(Math.cos(a)*1.2,y,Math.sin(a)*1.2,.06,.004,.26,c,0,-a);}
        for(const e of [-1,1]){s.box(e*5.55,.0088,0,3.5,.002,2.6,0x3f5a4c);for(const z of [-1.3,1.3])line(e*5.55,z,3.5,.06);line(e*3.8,0,.06,2.6);for(let i=0;i<=16;i++){const a=(i/16-.5)*Math.PI;s.box(e*(3.8-Math.cos(a)*1.3),y,Math.sin(a)*1.3,.06,.004,.27,c,0,e*a);}}
        s.of();},70.9,14.55,0,{solid:false,name:'Wing_CourtLines_floor'});
      // Sheet metal above the plaster, as in every hall built that year.
      for(const [x,z,yaw,l] of [[71.145,8.055,0,17.89],[71.145,21.775,P,17.89],[62.225,14.915,H,13.77],[80.065,14.915,-H,13.77]])w.put('cladding-'+l,s=>{s.of('metal');s.box(0,4.09,0,l,1.80,.02,0x59655f);for(let i=0;i<=l/.36;i++)s.box(-l/2+.05+i*.36,4.09,.018,.07,1.80,.022,0x66736c);s.box(0,3.18,.02,l,.05,.05,0x4a5550);s.of();},x,z,yaw,loose);
      w.put('hoop',A.hoop,63.35,14.55,H);w.put('hoop',A.hoop,78.45,14.55,-H);w.put('bleachers',s=>A.bleachers(s,7),70.9,20.95,P);w.put('ball-cart',A.ballCart,66.9,19.05,P);
      w.put('row-court',row(4,0x3f5a4c),72.4,8.41);w.put('row-court',row(4,0x3f5a4c),75.4,8.41);w.put('mat-table',K.matTable,78.4,20.9,0);w.put('exercise-balls',K.balls,76.4,21.1,P);
      w.put('table-tennis',A.tableTennis,74.1,17.1,.06);w.put('luggage',K.luggage,64.2,21.2,P);w.put('plant-tall-ivy-1',K.plantTall('ivy',1),62.7,8.59);
      // At the door: where the shoes stay, and the sheet nobody has signed.
      w.put('shoe-rack',A.shoeRack,66.0,8.23);w.paper(courtRegister(),.78,.54,66.0,1.62,8.055,0,{name:'Wing_CourtRegister'});
      for(const [i,x] of [65.2,70.9,76.6].entries()){w.paper(nightPane(i+2),2.6,1.1,x,3.95,21.745,P,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put('sash-hall',A.highBars,x,21.73,P,{y:3.95,solid:false});}
      w.put('score-frame',s=>{s.of('wood');s.box(0,0,0,2.5,1.05,.08,0x2c3f38);s.of('metal');for(const y of [-.53,.53])s.box(0,y,.01,2.56,.05,.12,0x59655f);for(const x of [-1.26,1.26])s.box(x,0,.01,.05,1.1,.12,0x59655f);s.of();},70.9,8.12,0,{y:3.7,solid:false,name:'Wing_ScoreFrame'});
    }});
}

// ---- first campus, third floor: the far end of the library --------------------------------------------------------
export function readingRoom(zone){
  addWing(zone,{id:'3f_reading',name:'圖書室閱覽區',parent:'3f_library',turn:2,shift:[42.21,-13],rect:[-33.4,-7.4,-21.82,3.28],shared:['east'],openings:[{axis:'z',at:-21.72,center:-2.55,width:3.0,height:2.7}],
    sign:{title:'閱覽區',width:1.35},floor:'floor',dado:0x5a4636,point:[-26.6,1.7,-1.2],
    lamps:[{x:-28.6,z:-2.2,color:0xffd9a6,power:20,reach:10}],tubes:[[-23.4,-2.6],[-28.9,-4.75],[-28.9,.35]],furnish:shelvesAndTables});
}
function shelvesAndTables(w){
  for(const [i,x] of [-23.0,-24.85].entries()){w.put('bookcase-28-'+i,s=>K.bookcase(s,2.8,true,i+1),x,-5.75,H);w.put('bookcase-32-'+i,s=>K.bookcase(s,3.2,true,i+5),x,1.0,H);}
  for(const z of [-4.75,.35]){
    w.put('reading-long',s=>{K.table(s,2.9,1.15);s.of('wood');s.box(0,.80,0,2.7,.09,.04,0x4a3528);s.of();},-28.9,z,0,{name:'Wing_ReadingTable'});
    for(const x of [-29.7,-28.1])w.put('desk-lamp',K.lampDesk,x,z+.12,0,{y:.755,solid:false});
    for(const x of [-29.8,-28.0])for(const [d,yaw] of [[-.86,0],[.86,P]])w.put('chair-'+0x6d3832,s=>K.chair(s,0x6d3832),x,z+d,yaw,loose);
  }
  for(const z of [-5.6,-2.05,1.5])w.put('bookcase-wall-2',s=>K.bookcase(s,2.4,false,17),-33.18,z,H);
  for(const x of [-31.6,-30.6,-29.6])w.put('carrel',A.carrel,x,2.93,P);for(const x of [-31.6,-29.6])w.put('stool',K.stool,x,2.3,0,loose);
  w.put('bookcase-wall-2',s=>K.bookcase(s,2.4,false,17),-28.9,-7.22);w.put('globe',A.globe,-26.6,-6.9);
  w.put('book-stand',A.bookStand,-26.35,-2.45,-H,{name:'Wing_BookStand'});w.put('film-reader',A.filmReader,-26.9,2.93,P,{name:'Wing_FilmReader'});
  for(const z of [-3.0,-1.5])w.put('armchair-wine',s=>K.armchair(s,0x6d3832),-31.9,z,H);w.put('plant-tall-dracaena-2',K.plantTall('dracaena',2),-31.6,-6.95);
}
