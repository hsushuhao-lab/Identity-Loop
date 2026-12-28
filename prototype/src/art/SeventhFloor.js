// SeventhFloor.js - the home for old people on the seventh floor. Nothing is shut here: from the lifts one is in the
// day room already; four chairs in front of the light well face whoever comes. The bedrooms, two beds each, lie behind it on a
// passage of their own; bath, laundry and practice room west, garden, activity room, guest room and Buddhist hall east,
// each group joined behind so that there is a second way out. Left and right of the lifts, where the ward has its
// duty room and its pantry, the home has them too (SeventhRooms.js, SeventhDining.js); the hall is in SeventhHall.js. The walls stand already
// (world/zones/FirstCampusUpper.js); what can be read, and the four name cards, are in story/UpperFloors.js.
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as E from './CareHomeKit.js';
import {gardenBench,bicycle} from './ActivityKit.js';
import {basin,bins,screen} from './ClinicKit.js';
import {linens} from './FinishPieces.js';
import {wheelchair} from './FinishPieces.js';
import {register} from './IcuKit.js';
import {openNight} from './SiteView.js';
import {BED_SIGNS,UPPER_TEXT} from '../story/UpperFloors.js';
import {ALL,board,hang,loose,nightPane,on,paneFrame,plate,read,stand,whiteboard} from './UpperParts.js';
import {dutyRoom,guestRoom,vegetableGarden} from './SeventhRooms.js';
import {pantryRoom} from './SeventhDining.js';
import {prayerHall} from './SeventhHall.js';

const H=Math.PI/2,P=Math.PI,{words}=K;
const DADO=0x7a6248,DOOR=0x4a3528,INK='#5b4632';
/** The day room is seen from the whole of the lift hall. */
const LOBBY=[-8,-.1,8,10];
export const WELL=Object.freeze([-2.4,-9.6,1.4,-6.4]);
const bed=id=>({id:'UPPER_BED_'+id,type:'upper_bed',bed:id,label:BED_SIGNS[id].label});

const grad=(c,x1,y1,x2,y2,stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([t,k])=>g?.addColorStop?.(t,k));return g||stops[0][1];};
/** Frosted film on the panes, warm from below: something is lit down there. torn: the third pane has lost a corner. */
const film=(panes,torn)=>words(256*panes,420,(c)=>{
  const W=256*panes;c.fillStyle=grad(c,0,0,0,420,[[0,'#2b2a24'],[.55,'#4d4231'],[1,'#8a6a40']]);c.fillRect(0,0,W,420);
  for(let i=0;i<260;i++){c.fillStyle=`rgba(${190+i%40},${170+i%40},${130+i%30},.045)`;c.fillRect(i*173%W,i*97%420,18+i*13%90,3+i%7);}
  for(let k=0;k<panes;k++){c.fillStyle='rgba(20,18,14,.35)';c.fillRect(k*256+(k*61)%180,40+(k*83)%200,2,120);c.fillStyle='rgba(230,214,170,.10)';c.fillRect(k*256+14,12,60,396);}
  if(torn){
    // Peeled at the height of the eyes. Black glass; and far down, small and out of focus, a floor with the lamps on:
    // something long and pale in the middle, people standing round it.
    const x=1.5*256,edge=[[-78,104],[-41,92],[-6,101],[33,86],[62,93],[70,121],[88,146],[66,171],[58,204],[21,211],[-12,228],[-49,214],[-61,188],[-90,163],[-80,137]];
    const path=(k=1)=>{c.beginPath();edge.forEach(([u,v],i)=>i?c.lineTo(x+u*k,157+(v-157)*k):c.moveTo(x+u*k,157+(v-157)*k));c.closePath();};
    path(1.05);c.fillStyle='#a8966c';c.fill();path();c.fillStyle='#0b0a08';c.fill();c.save?.();path(.97);c.clip?.();c.filter='blur(3px)';
    c.fillStyle='#6b4a22';c.beginPath();c.moveTo(x-22,128);c.lineTo(x+52,136);c.lineTo(x+70,215);c.lineTo(x-74,212);c.fill();c.fillStyle='#a87a3c';c.beginPath();c.ellipse(x+2,178,48,27,.1,0,7);c.fill();
    c.fillStyle='#d8c08c';c.save?.();c.translate?.(x+4,176);c.rotate?.(.32);c.fillRect(-30,-7,60,14);c.restore?.();
    for(const [u,v,r] of [[-31,158,.5],[-4,150,.1],[41,163,-.4],[-14,199,.2]]){c.fillStyle='#cfc6a4';c.beginPath();c.ellipse(x+u,v,8.5,5,r,0,7);c.fill();c.fillStyle='#1d140a';c.beginPath();c.ellipse(x+u+1,v-1.5,3.1,2.9,0,0,7);c.fill();}
    c.filter='none';c.restore?.();c.fillStyle='#c2b083';c.beginPath();c.moveTo(x+62,93);c.lineTo(x+70,121);c.lineTo(x+88,146);c.lineTo(x+112,118);c.lineTo(x+96,84);c.fill();c.strokeStyle='#756543';c.lineWidth=2;c.stroke();
  }
});
const reminder=()=>written(420,560,(c,w,h)=>{
  aged(c,w,h,'#ddd3b0');c.fillStyle='#6a5236';c.fillRect(0,0,w,78);pen(c,'夜間照顧提醒',w/2,53,40,'#efe6cb',{align:'center'});
  for(let i=0;i<4;i++){pen(c,['一','二','三','四'][i],36,146+i*84,30,'#3a2f22');c.fillStyle='rgba(58,47,34,.62)';for(let k=0;k<2;k++)c.fillRect(84,134+i*84+k*24,284-(i*37+k*61)%110,6);}
  for(let i=0;i<4;i++){c.save?.();c.translate?.(86+i*84,508);c.rotate?.(.2*(i-1));c.strokeStyle='rgba(150,48,38,.72)';c.lineWidth=3;for(let r=4;r<24;r+=5){c.beginPath();c.ellipse(0,0,r*.72,r,0,0,7);c.stroke();}c.restore?.();}
});
const calendar=()=>words(260,360,c=>{c.fillStyle='#e8e0c6';c.fillRect(0,0,260,360);c.fillStyle='#8d3b30';c.fillRect(0,0,260,64);c.fillStyle='#efe6cb';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText('十月',130,45);c.fillStyle='#26332d';c.font='bold 170px serif';c.fillText('12',130,232);c.font='bold 40px sans-serif';c.fillText('星期一',130,292);c.fillStyle='#6d6654';c.font='22px sans-serif';c.fillText('宜 訪友　忌 出行',130,336);c.textAlign='left';});
const birthdays=()=>written(760,480,(c,w,h)=>{aged(c,w,h,'#c9b98f');pen(c,'十月壽星',w/2,74,50,'#8d3b30',{align:'center'});for(let i=0;i<5;i++){const x=88+i*146;c.fillStyle='#e8dfc4';c.fillRect(x-56,120,112,142);c.fillStyle=['#8f7f63','#7d7a66','#a28d6d','#7f7260','#c9bfa0'][i];c.fillRect(x-46,130,92,104);if(i<4){c.fillStyle='#4f4534';c.beginPath();c.arc(x,172,20,0,7);c.fill();c.fillRect(x-30,194,60,40);}pen(c,['連','簡','涂','盧','　'][i],x,254,20,'#3a2f22',{align:'center'});}pen(c,'切蛋糕：星期二下午兩點',w/2,336,32,'#3a2f22',{align:'center'});pen(c,'評鑑當天，活動暫停一次',w/2,392,28,'#8d3b30',{align:'center'});});
const picture=seed=>words(420,300,c=>{c.fillStyle=grad(c,0,0,0,300,[[0,'#8fa3a0'],[.5,'#b8b08c'],[1,'#5f6a4c']]);c.fillRect(0,0,420,300);c.fillStyle='#4d5a4a';c.beginPath();c.moveTo(0,190);for(let x=0;x<=420;x+=10)c.lineTo(x,150+34*Math.sin(x*.013+seed)+12*Math.sin(x*.04+seed*2));c.lineTo(420,300);c.lineTo(0,300);c.fill();c.fillStyle='#8a7a50';c.fillRect(0,232,420,68);for(let i=0;i<40;i++){c.fillStyle=i%2?'#a39458':'#6f6a40';c.fillRect(i*53%420,236+i*17%60,16,4);}});
const mirror=(w,h)=>words(w,h,c=>{c.fillStyle=grad(c,0,0,w,h,[[0,'#3a4a4a'],[.5,'#5b6d6a'],[1,'#222e2f']]);c.fillRect(0,0,w,h);c.fillStyle='rgba(210,224,216,.07)';c.beginPath();c.moveTo(w*.1,0);c.lineTo(w*.4,0);c.lineTo(w*.15,h);c.lineTo(0,h);c.fill();for(let i=0;i<40;i++){c.fillStyle='rgba(24,26,22,.30)';c.beginPath();c.arc(i*61%w,(i%5?h-4-(i*7)%22:i*i*17%h),1+i%4,0,7);c.fill();}});

/** The two halves of a bedroom: rug, bed, chest, wardrobe, the empty slot for a card. */
function place(w,x,north,{tone,what='',seed,id,card=true}){
  const z=north+1.10;
  w.put('care-bed-'+(what||seed),E.careBed(tone,what),x,z,0,id?{name:'Upper_Bed_'+id,data:bed(id)}:{});
  w.put('care-rug-'+seed%2,E.rug(1.5,.9,[0x6a5f45,0x7a5a50][seed%2],0xb0a27a),x+.05,z+1.62,0,{solid:false,name:'Upper_Rug_floor'});
  w.put('care-chest-'+seed%4,E.bedsideChest(seed),x-.82,north+.26);
  w.paper(card&&!id?words(260,120,c=>{aged(c,260,120,'#e2dcc6');c.fillStyle='#8d8468';c.fillRect(0,0,260,14);pen(c,['江','余'][seed%2],130,86,58,'#3a2f22',{align:'center'});}):words(260,120,c=>{c.fillStyle='#6f6a56';c.fillRect(0,0,260,120);c.fillStyle='#4d4a3c';c.fillRect(12,14,236,92);}),.26,.12,x,1.46,north+.018,0,{name:'WingPaper'});
}

export function seventhFloor(zone){
  pantryRoom(zone);
  // ---- the day room -------------------------------------------------------------------------------------------
  addWing(zone,{id:'7f_day',name:'交誼廳',rect:[-7.89,-11.99,6.89,0],shared:['north','west','east'],free:['south'],through:LOBBY,floor:'floor',dado:DADO,casing:DOOR,
    openings:[{axis:'x',at:0,center:-.5,width:14.7},{axis:'x',at:-12.1,center:-.5,width:2,sign:{title:'交誼廳',width:1.5}}],point:[0,1.7,-2.6],tubeColor:0xffe9c4,
    lamps:[{x:-4.6,z:-4.6,color:0xffd9a4,power:17,reach:10,y:2.6},{x:3.6,z:-6.2,color:0xffdcae,power:15,reach:9.5,y:2.6}],tubes:[[-5.0,-3.4],[-5.0,-9.0],[3.8,-5.2],[3.8,-10.4]],
    cells:[[-8,-6,-.5,0],[-.5,-6,7,0],[-8,-12.1,-.5,-6],[-.5,-12.1,7,-6]],
    furnish(w){
      // The light well: nobody can go in, and hardly anybody can look.
      const [x1,z1,x2,z2]=WELL,mx=(x1+x2)/2,mz=(z1+z2)/2;w.put('light-well',s=>E.lightWell(s,x2-x1,z2-z1),mx,mz,0,{name:'Upper_LightWell'});
      const plain=film(4,false);for(const [x,z,yaw,l,map] of [[mx,z2+.045,0,3.8,plain],[mx,z1-.045,P,3.8,film(4,true)],[x2+.045,mz,H,3.2,plain],[x1-.045,mz,-H,3.2,plain]])w.paper(map,l-.06,1.58,x,1.69,z,yaw,{glow:true,name:'Upper_WellFilm'});
      const tear=on(mx,z1-.053,P,[-.475,1.90,0]);w.paper(film.tear??=words(8,8,c=>{c.fillStyle='#000';c.fillRect(0,0,8,8);}),.72,.58,...tear,P,{name:'Upper_WellTear',data:read('gallery')}).material.visible=false;
      w.paper(board('請勿往下看','底下那一層沒有人。\n　　　　　　七樓照護站','#6b332b'),.62,.295,mx+1.40,2.12,z1-.06,P);
      // Four chairs in a row, facing the lifts. The tea is poured.
      for(const [i,x] of [-1.75,-.95,-.10,.70].entries())w.put('home-chair-tea',E.homeChair(0x7a4f4a),x,-5.72+.02*(i%2),0,{name:'Wing_TeaChair'});w.put('tea-row',E.teaRow,-.5,-4.86);
      // Television corner.
      w.put('television',K.television,-7.6,-1.6,H);w.put('armchair-brown',s=>K.armchair(s,0x57473a),-4.72,-.92,-H);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),-4.72,-1.74,-H);w.put('rocker',E.rocker,-4.78,-2.62,-H-.18);w.put('low-table',s=>{K.table(s,.8,.46,0x76543b,.42);},-6.25,-1.7,H,{name:'Wing_LowTable'});
      // Two round tables, one square.
      for(const [n,x,z] of [[0,-5.2,-6.3],[1,-5.3,-9.6]]){w.put('dining-table-'+n,E.diningTable(n*3+1),x,z);for(let i=0;i<4;i++){const a=i*H+(n?.35:.1);if(n&&i===2)continue;w.put('home-chair-'+(i%2),E.homeChair([0x5f6a4c,0x7a5f42][i%2]),x+Math.sin(a)*.92,z+Math.cos(a)*.92,a+P,loose);}}
      w.put('mahjong',E.mahjongTable,4.05,-7.75,0,{name:'Upper_Mahjong'});for(let i=0;i<4;i++){const a=i*H;w.put('home-chair-'+(i%2),E.homeChair([0x5f6a4c,0x7a5f42][i%2]),4.05+Math.sin(a)*(i===1?.98:.86),-7.75+Math.cos(a)*(i===1?.98:.86),a+P+(i===1?.5:0),loose);}
      // The station sees the lifts through the window behind it.
      w.put('care-counter-17',s=>E.careCounter(s,1.7),3.95,-2.30,-H);w.put('care-counter-225',s=>E.careCounter(s,2.25),4.77,-3.62,P);w.put('care-set',E.careSet,3.80,-2.3,-H,{y:1.052,solid:false});
      w.put('register-7',register,4.75,-3.50,0,{y:.759,solid:false,name:'Upper_NightLog',data:read('night')});w.put('lamp-desk',K.lampDesk,5.45,-3.42,0,{y:.759,solid:false});w.put('chair-station',K.chair,4.95,-2.75,P,loose);w.put('cabinet-glass-s4',s=>K.cabinetGlass(s,4),6.64,-1.35,-H);w.put('bin',K.binSmall,6.65,-.42);
      w.paper(...plate('照護站',.86,.24,INK),4.88,2.62,-3.62,P,{name:'WingPaper'});w.put('station-board',s=>{s.of('wood');s.box(0,2.62,0,1.0,.32,.05,DOOR);for(const x of [-.38,.38])s.cylinder(x,2.98,0,.008,.008,.44,0x59645d);s.of();},4.88,-3.585,0,loose);w.paper(...plate('照護站',.86,.24,INK),4.88,2.62,-3.555,0);
      // Along the north wall: books, water, the board of birthdays.
      w.put('bookcase-7',s=>K.bookcase(s,1.8,false,5),-2.75,-11.80);w.put('sink-unit-18',s=>K.sinkUnit(s,1.8),2.35,-11.70);w.put('fridge',K.fridge,3.85,-11.62);w.paper(birthdays(),1.14,.72,-5.6,1.62,-11.975,0,{name:'Upper_Birthdays'});
      w.paper(calendar(),.36,.50,6.875,1.62,-6.3,-H);w.paper(board('佛堂','在露台花園裡面，\n走到最裡面，左手邊。',INK),.74,.35,6.875,1.72,-3.75,-H);w.paper(picture(1),.62,.44,-7.875,1.68,-6.1,H);w.paper(picture(3),.62,.44,-7.875,1.68,-9.7,H);
      for(const [z,l] of [[-5.75,2.0],[-9.45,1.8]])w.put('hand-rail-'+l,s=>E.handRail(s,l),-7.885,z,H,loose);for(const [z,l] of [[-7.6,2.6]])w.put('hand-rail-'+l,s=>E.handRail(s,l),6.885,z,-H,loose);w.put('photo-wall-day',E.photoWall(6),5.65,-11.985,0,{y:1.62,solid:false});w.put('hand-rail-1.8',s=>E.handRail(s,1.8),5.65,-11.985,0,loose);
      w.put('walker-a',E.walker(0x5f7a73),-7.55,-9.1,H);w.put('walker-b',E.walker(0x7a5a5a),-7.55,-5.35,H);w.put('plant-tall-7',K.plantTall('monstera',3),6.35,-8.75);w.put('plant-tall-7b',K.plantTall('money',6),-7.4,-.42);w.put('rug-tea',E.rug(4.2,1.9),-.5,-5.15,0,{solid:false,name:'Upper_Rug_floor'});w.put('rug-tv',E.rug(2.6,2.5,0x55604a),-6.1,-1.75,0,{solid:false,name:'Upper_Rug_floor'});for(const [x,z] of [[-5.2,-6.4],[4.1,-5.9]])w.put('ceiling-fan',E.ceilingFan,x,z,0,loose);w.put('coat-stand',K.coatStand,2.3,-.62);
    }});

  // ---- the bedrooms -------------------------------------------------------------------------------------------
  addWing(zone,{id:'7f_701',name:'701 住房',rect:[-7.89,-16.6,-1.82,-12.21],shared:ALL,parent:'7f_day',floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:-1.71,center:-13.7,width:1.3}],sign:{title:'701',width:1.35},point:[-2.65,1.7,-13.9],
    lamps:[{x:-4.6,z:-14.2,y:2.4,color:0xffd6a0,power:12,reach:7.5}],borrow:['7f_activity'],tubes:[[-4.6,-14.2]],
    furnish(w){
      place(w,-6.2,-16.6,{tone:0x6a5f45,seed:0});place(w,-3.9,-16.6,{tone:0x7a5a5f,seed:1});
      w.put('wardrobe-0',E.wardrobe(0),-7.2,-12.52,P);w.put('wardrobe-1',E.wardrobe(1),-6.05,-12.52,P);w.put('photo-wall-1',E.photoWall(1),-7.885,-14.4,H,{y:1.62,solid:false});w.paper(picture(2),.62,.44,-4.1,1.68,-12.225,P);
      w.put('rocker',E.rocker,-3.72,-12.82,P-.2);w.put('walker-a',E.walker(0x5f7a73),-7.5,-15.35,H);
    }});
  addWing(zone,{id:'7f_702',name:'702 住房',rect:[-7.89,-21.6,-1.82,-16.82],shared:ALL,floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:-1.71,center:-17.85,width:1.3}],sign:{title:'702',width:1.35},point:[-2.9,1.7,-17.9],
    lamps:[{x:-4.8,z:-18.9,y:2.4,color:0xffd6a0,power:16,reach:9}],tubes:[[-4.8,-18.9]],
    furnish(w){
      place(w,-3.05,-21.6,{tone:0x4f5a47,what:'telegraph',seed:0,id:'JIAN'});place(w,-6.35,-21.6,{tone:0x7a4f4a,what:'lift',seed:1,id:'LIAN'});
      w.paper(nightPane(4),1.3,1.0,-5.55+.78,1.72,-21.585);w.put('pane-frame-13',paneFrame(1.3,1.0),-4.77,-21.59,0,{y:1.72,solid:false});w.put('curtain-home',s=>{s.drape(-.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.drape(.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.of('wood');s.box(0,2.39,.07,2.3,.04,.04,DOOR);s.of();},-4.77,-21.58,0,loose);
      w.put('wardrobe-1',E.wardrobe(1),-7.2,-17.13,P);w.put('wardrobe-0',E.wardrobe(0),-6.05,-17.13,P);w.put('photo-wall-2',E.photoWall(2),-7.885,-19.0,H,{y:1.62,solid:false});w.put('table-round',K.dayTable,-4.75,-17.55);w.put('home-chair-0',E.homeChair(0x5f6a4c),-3.95,-17.35,-H-.3,loose);w.put('slippers-7',U.slippers,-4.75,-20.2,0,loose);
    }});
  addWing(zone,{id:'7f_703',name:'703 住房',rect:[.82,-21.6,6.89,-16.82],shared:ALL,floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:.71,center:-17.85,width:1.3}],sign:{title:'703',width:1.35},point:[1.9,1.7,-17.9],
    lamps:[{x:3.8,z:-18.9,y:2.4,color:0xffd6a0,power:16,reach:9}],tubes:[[3.8,-18.9]],
    furnish(w){
      place(w,2.35,-21.6,{tone:0x4d5f6a,what:'roll',seed:2,id:'LU'});place(w,5.75,-21.6,{tone:0x8a6a4a,what:'needle',seed:3,id:'TU'});
      w.paper(nightPane(6),1.3,1.0,3.95,1.72,-21.585);w.put('pane-frame-13',paneFrame(1.3,1.0),3.95,-21.59,0,{y:1.72,solid:false});w.put('curtain-home',s=>{s.drape(-.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.drape(.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.of('wood');s.box(0,2.39,.07,2.3,.04,.04,DOOR);s.of();},3.95,-21.58,0,loose);
      w.put('wardrobe-0',E.wardrobe(0),6.2,-17.13,P);w.put('wardrobe-1',E.wardrobe(1),5.05,-17.13,P);w.put('photo-wall-3',E.photoWall(3),6.885,-18.7,-H,{y:1.62,solid:false});
      w.put('home-chair-clothes',E.homeChair(0x7a5f42),6.5,-19.75,-H,loose);w.put('named-clothes',E.namedClothes,6.46,-19.75,-H,{y:.50,solid:false});w.put('table-small',s=>K.table(s,.9,.55),3.3,-17.2);w.put('books-lu',K.deskSet,3.3,-17.2,0,{y:.755,solid:false,scale:.7});w.put('home-chair-1',E.homeChair(0x7a5f42),3.3,-17.85,P,loose);
    }});
  // Nobody has moved in yet. The six others keep it as if somebody lived here: one bed, turned down every evening, a
  // game somebody has begun and waits with, and whose turn it is to light the lamp.
  addWing(zone,{id:'7f_704',name:'704 住房',rect:[.82,-16.6,6.89,-12.21],shared:ALL,parent:'7f_day',floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:.71,center:-13.7,width:1.3}],sign:{title:'704',width:1.35},point:[1.75,1.7,-13.7],
    lamps:[{x:3.7,z:-14.3,y:2.4,color:0xffd6a0,power:13,reach:7.5}],borrow:['7f_bath'],tubes:[[3.7,-14.3]],
    furnish(w){
      w.put('care-bed-plain',E.careBed(0x5f6a63,''),5.35,-15.5,0);w.put('care-rug-1',E.rug(1.5,.9,0x7a5a50,0xb0a27a),4.1,-15.25,H,{solid:false,name:'Upper_Rug_floor'});
      w.put('care-chest-1',E.bedsideChest(1),4.50,-16.34,0,{name:'Seventh_SeventhLamp'});w.put('new-slippers',s=>{for(const e of [-1,1]){s.of('cloth');s.rounded(e*.055,.018,0,.09,.030,.25,.012,0x495f6b);s.rounded(e*.055,.045,.055,.088,.040,.13,.016,0x5d7480);}s.of('plain');s.box(0,.066,.10,.05,.002,.03,0xe2dcc6);s.of();},4.62,-14.95,H,loose);
      w.paper(words(260,120,c=>{aged(c,260,120,'#e6e0cc');c.fillStyle='#8d8468';c.fillRect(0,0,260,14);}),.26,.12,5.35,1.46,-16.582,0);
      // Two chairs and a board between them. Red has moved; black has nobody yet.
      w.put('chess-table',s=>{K.table(s,.62,.62,0x76543b,.60);s.of('wood');s.box(0,.612,0,.50,.022,.50,0x9c7f58);s.of('plain');for(let i=0;i<9;i++)s.box(-.20+i*.05,.6238,0,.0022,.001,.44,0x3a2f22);for(let i=0;i<10;i++)s.box(0,.6238,-.22+i*.0489,.402,.001,.0022,0x3a2f22);s.box(0,.6243,0,.40,.001,.044,0x9c7f58);
        const man=(x,z,c)=>{s.of('wood');s.cylinder(-.20+x*.05,.632,-.22+z*.0489,.0205,.0205,.016,0xc9ad7c,0,0,14);s.of('plain');s.cylinder(-.20+x*.05,.6405,-.22+z*.0489,.013,.013,.001,c,0,0,10);};for(let i=0;i<9;i++){man(i,0,0x26332d);man(i,9,0x8d3b30);}for(const i of [0,2,4,6,8]){man(i,3,0x26332d);man(i,i===4?5:6,0x8d3b30);}for(const i of [1,7]){man(i,2,0x26332d);man(i,7,0x8d3b30);}s.of();},2.55,-15.55,0,{name:'Wing_ChessTable'});
      w.put('home-chair-chess',E.homeChair(0x5f6a4c),1.72,-15.6,H+.12,loose);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),3.32,-15.95,-H+.45);
      w.paper(words(420,520,c=>{aged(c,420,520,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,420,72);pen(c,'704　點燈',210,51,40,'#efe6cb',{align:'center'});['連','簡','江','余','涂','盧'].forEach((t,i)=>{const x=44+(i%2)*186,y=134+Math.floor(i/2)*62;pen(c,'一二三四五六'[i],x,y,32,'#6d6654');pen(c,t,x+62,y,38,'#3a2f22');});pen(c,'日',44,320,32,'#6d6654');c.strokeStyle='#3a2f22';c.lineWidth=2;c.beginPath();c.moveTo(106,324);c.lineTo(190,324);c.stroke();['晚上七點點，天亮才關。','名牌等他來了，自己寫。'].forEach((t,i)=>pen(c,t,36,392+i*56,30,i?'#8d3b30':'#26332d'));}),.58,.72,3.55,1.64,-16.582,0);
      w.put('photo-wall-empty',s=>{E.photoWall(4)(s);s.of('plain');s.box(.02,.26,.0272,.295,.205,.001,0xcfc4a4);s.of();},6.885,-14.05,-H,{y:1.62,solid:false});
      w.put('towel-stool',s=>{K.stool(s);linens(s,0,.55,0,.30,.26,2,5);s.of('plain');s.box(0,.655,.10,.12,.002,.035,0xe2dcc6);s.of();},6.55,-13.55);
      w.paper(picture(5),.62,.44,2.1,1.68,-12.225,P);w.paper(calendar(),.36,.50,1.45,1.66,-16.582,0);w.put('plant-snake',K.plantTall('snake',3),1.22,-12.62);
    }});

  // ---- west: bath, laundry, practice --------------------------------------------------------------------------------
  addWing(zone,{id:'7f_bath',name:'助浴室',rect:[-14.2,-5,-8.11,-.11],shared:ALL,parent:'7f_day',through:[[-14.3,-10.4,-8,-5],[-9.9,-15.1,-8,-10.4],[-14,.1,-8,10]],dado:null,casing:DOOR,
    openings:[{axis:'z',at:-8,center:-3.85,width:1.4}],sign:{title:'助浴室',width:1.4},point:[-9.4,1.7,-3.7],
    lamps:[{x:-11.4,z:-2.4,color:0xd6e6e2,power:14,reach:8}],tubes:[[-11.4,-2.6]],
    furnish(w){
      for(const [z,l] of [[-2.55,4.7]])w.put('tiled-'+l,s=>E.tiledWall(s,l),-14.195,z,H,loose);w.put('tiled-30',s=>E.tiledWall(s,3.0),-12.66,-.115,P,loose);w.put('tiled-14',s=>E.tiledWall(s,1.4),-8.86,-.115,P,loose);
      w.put('high-tub',E.highTub,-12.3,-1.75);w.put('curtain-bath',s=>K.curtain(s,1.1,2.6,0xa9b8b0),-12.1,-2.85,0,loose);
      w.put('shower-chair',E.showerChair,-9.0,-.75,P);w.put('curtain-shower',s=>K.curtain(s,.7,1.5,0xa9b8b0),-9.0,-1.45,P,loose);w.put('grab-rail',s=>E.grabRail(s,.7),-9.0,-.13,P,loose);w.put('shower-head',s=>{s.of('metal');s.tube([[0,1.05,.01],[0,1.06,.06],[.02,1.45,.05],[0,1.95,.03],[0,2.02,.12]],.010,0xa9b1ab,14);s.cylinder(0,2.0,.14,.05,.03,.03,0xa9b1ab,.4);for(const e of [-1,1])s.cylinder(e*.07,1.05,.04,.022,.022,.04,0xa9b1ab,H);s.of();},-8.6,-.13,P,loose);
      w.put('sink-unit-20',s=>K.sinkUnit(s,2.0),-10.45,-4.72);w.paper(mirror(560,220),1.9,.62,-10.45,1.82,-4.985,0,{name:'Upper_BathMirror'});w.put('towel-shelf',s=>K.stockShelf(s,1.5),-13.95,-4.1,H);w.put('bins',bins,-8.4,-2.45,-H);
      w.paper(board('先試水溫','手肘先放下去。\n問一聲：「水會不會燙？」'),.74,.35,-14.18,1.86,-1.75,H);
    }});
  addWing(zone,{id:'7f_laundry',name:'洗衣間',rect:[-14.2,-10.3,-8.11,-5.22],shared:ALL,parent:'7f_day',through:[[-14.3,-5.2,-8,0],[-14.3,-21.7,-8,-10.4]],dado:0x5f6a60,casing:DOOR,
    openings:[{axis:'z',at:-8,center:-7.6,width:1.4},{axis:'x',at:-5.11,center:-12.5,width:1.3}],sign:{title:'洗衣間',width:1.4},point:[-9.4,1.7,-7.6],
    lamps:[{x:-11,z:-7.8,color:0xe6e4cc,power:12,reach:7.5}],borrow:['7f_703'],tubes:[[-11,-7.8,true]],
    furnish(w){
      for(const z of [-8.45,-7.25,-6.05])w.put('washer',K.washer,-13.68,z,H);w.put('folding-table',s=>K.foldingTable(s),-11.4,-9.68);w.put('linen-stack',U.linenStack,-11.9,-9.68,.08,{y:.9,solid:false});w.put('linen-cart',s=>K.linenCart(s),-13.45,-9.72);w.put('coat-rail-6',s=>K.coatRail(s,6),-10.05,-5.6,P);
      w.paper(words(520,300,c=>{aged(c,520,300,'#d8cda8');c.fillStyle='#5b4632';c.fillRect(0,0,520,62);pen(c,'衣服要縫名條',260,44,34,'#efe6cb',{align:'center'});['縫在領口，一件一條。','沒有名條的，不洗。','不知道是誰的，問涂奶奶。'].forEach((t,i)=>pen(c,t,34,116+i*62,29,'#3a2f22'));}),.86,.50,-10.6,1.76,-10.285,0);
    }});
  addWing(zone,{id:'7f_props',name:'照護練習室',rect:[-14.2,-21.6,-8.11,-10.52],shared:ALL,parent:'7f_day',dado:0x4a3f38,casing:DOOR,
    openings:[{axis:'z',at:-8,center:-11.2,width:1.3},{axis:'x',at:-10.41,center:-9.2,width:1.3,sign:{title:'照護練習室',width:1.35}}],sign:{title:'照護練習室',width:1.5},point:[-9.3,1.7,-11.4],
    lamps:[{x:-11,z:-13.2,color:0xe6dcc0,power:12,reach:7.5},{x:-10.9,z:-18.9,y:2.4,color:0xffdcae,power:13,reach:8.5}],borrow:['7f_activity','7f_703'],tubes:[[-11,-13.2],[-10.9,-18.9,true]],cells:[[-14.2,-15.9,-8.1,-10.5],[-14.2,-21.7,-8.1,-15.9]],
    furnish(w){
      w.put('figure-stand',U.figureStand,-11.1,-15.45,0,{name:'Upper_FigureStand',data:read('stand')});w.paper(words(300,90,c=>{aged(c,300,90,'#e2dcc6');pen(c,'安妮',150,62,46,'#2b2a26',{align:'center'});}),.29,.085,-11.1,1.86,-15.56,0);
      w.put('practice-bed',s=>K.cot(s,0x8c9c94),-13.05,-12.9,0);w.put('trolley',s=>K.trolley(s),-11.35,-12.6,H,{name:'Wing_PracticeTrolley'});w.put('stock-shelf-2',s=>K.stockShelf(s,2.0,8),-8.42,-13.6,-H);w.put('stock-shelf',s=>K.stockShelf(s,1.5),-13.3,-15.52);
      w.paper(whiteboard('照護練習',[['一','翻身　兩小時一次'],['二','餵飯　先問他要不要'],['三','叫人　叫名字，不叫床號','late'],['四','（人偶外借，暫停）','cut']],INK),1.5,.93,-11.3,1.62,-10.535,P);
      // Behind the partition everything is as it will be at a bedside: linen and bandages, the bed with its hoist, getting
      // into the wheelchair, a track to walk along; behind the screen a bathroom to hold on in.
      w.wall(-14.2,-15.89,-10.35,-15.89,{tall:2.2,thick:.12});w.put('practice-partition',s=>{s.of('wood');s.rounded(0,2.215,0,3.90,.05,.20,.010,DOOR);s.box(1.925,1.10,0,.05,2.20,.17,DOOR);for(const e of [-1,1]){s.of('paint');s.box(0,.55,e*.064,3.84,.82,.008,0x4a3f38);s.box(0,.07,e*.070,3.84,.14,.020,0x2f3a35);s.of('wood');s.box(0,.98,e*.074,3.84,.045,.030,0x8a7a58);}s.of();},-12.275,-15.89,0,loose);
      w.put('bandage-shelf',E.bandageShelf,-13.1,-16.16,P);w.put('practice-bed-2',s=>K.cot(s,0x7a6a58),-13.13,-18.75);w.put('sling-hoist_over_bed',E.slingHoist,-12.95,-18.10,P,loose);w.solid(-12.95,-17.70,.60,.36,1.9);w.put('care-chest-2',E.bedsideChest(2),-13.93,-19.50);
      w.put('transfer-marks',E.transferMarks,-9.20,-17.15,0,{solid:false,name:'Upper_Marks_floor'});w.put('home-chair-0',E.homeChair(0x5f6a4c),-8.50,-17.95,-H);w.put('wheelchair-0',s=>wheelchair(s),-9.05,-16.75,P+.35);
      w.put('walk-track',s=>E.walkTrack(s,4),-10.75,-18.75,0,{solid:false,name:'Upper_Track_floor'});w.put('walker-a',E.walker(0x5f7a73),-10.75,-20.95);
      w.put('practice-screen',screen(),-13.18,-20.12);for(const [l,x,z,yaw] of [[1.3,-14.145,-20.95,H],[1.4,-13.50,-21.545,0]])w.put('tiled-out-'+l,s=>{s.of('paint');s.box(0,.76,-.0275,l,1.52,.055,0x9ba39a);E.tiledWall(s,l);},x,z,yaw,loose);w.put('grab-rail',s=>E.grabRail(s,.7),-13.55,-21.53,0,loose);w.put('grab-rail',s=>E.grabRail(s,.7),-14.13,-20.95,H,loose);w.put('shower-chair',E.showerChair,-13.55,-21.12);
      // At the end the window, and beside it the board with the band.
      w.paper(nightPane(9),1.9,1.1,-10.55,1.72,-21.585);w.put('pane-frame-19',paneFrame(1.9,1.1),-10.55,-21.59,0,{y:1.72,solid:false});w.put('curtain-practice',s=>{for(const e of [-1,1])s.drape(e*1.12,2.42,.08,.42,.88,4,.040,0x8c7a58);s.of('wood');s.box(0,2.45,.08,2.75,.04,.04,DOOR);for(const x of [-.32,.32])s.box(x,1.72,.018,.04,1.1,.03,DOOR);s.box(0,1.95,.018,1.9,.03,.028,DOOR);s.of();},-10.55,-21.58,0,loose);
      const band=w.put('band-board',E.bandBoard,-12.30,-21.6,0,{y:1.60,solid:false}),face=w.paper(words(480,500,c=>{aged(c,480,500,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,480,92);pen(c,'戴手圈',34,64,52,'#efe6cb');['一、先問：您叫什麼名字','二、他自己說了，再寫','三、寫好了，才扣'].forEach((t,i)=>pen(c,t,34,186+i*112,37,i?'#3a2f22':'#8d3b30'));}),.48,.50,0,0,0);
      band.add(face);face.position.set(-.115,0,.0255);w.put('table-band',s=>K.table(s,.8,.42),-12.30,-21.34);w.put('lamp-desk',K.lampDesk,-12.58,-21.36,0,{y:.755,solid:false});
      w.paper(board('坐上輪椅','先鎖輪椅，再扶他的腰。\n先叫名字，他點頭才起身。',INK),.80,.38,-8.125,1.66,-17.35,-H);
    }});

  // ---- east: garden, activity room ------------------------------------------------------------------------------------
  // Garden first, then the vegetables, as far as the building goes.
  addWing(zone,{id:'7f_terrace',name:'露台花園',rect:[7.11,-8.18,31.4,-.11],shared:['north','south','west'],parent:'7f_day',through:[[7,-15.9,31.5,-8.2],[8.4,.1,31.5,10.7]],parapet:['east'],sky:openNight('first_campus_7f'),dado:null,casing:DOOR,
    openings:[{axis:'z',at:7,center:-5.0,width:1.5},{axis:'x',at:0,center:10.3,width:1.5,sign:{title:'露台花園',width:1.5}}],sign:{title:'露台花園',width:1.5},point:[8.4,1.7,-5],
    lamps:[{x:9.0,z:-4.6,y:2.4,color:0xb8cfe0,power:12,reach:9.5},{x:25.2,z:-6.2,y:2.3,color:0xffdca0,power:13,reach:10}],borrow:['7f_702','7f_bath'],cells:[[7,-8.3,14.6,0],[14.6,-8.3,22,0],[22,-8.3,31.6,0]],
    furnish(w){
      vegetableGarden(w);w.put('planter-18',s=>K.planterBox(s,1.8),7.45,-1.75,H);w.put('garden-bench',gardenBench,9.0,-7.78);w.put('plant-tall-g1',K.plantTall('monstera',9),10.85,-7.68);w.put('plant-tall-g2',K.plantTall('money',11),12.9,-.62);
      w.put('sheet-line-2',s=>U.sheetLine(s,3.0,2),11.0,-3.55,0,{solid:false,name:'Upper_SheetLine'});w.put('sheet-line-3',s=>U.sheetLine(s,3.0,3),11.0,-5.0,0,{solid:false,name:'Upper_SheetLine'});for(const z of [-3.55,-5.0])for(const e of [-1,1])w.solid(11.0+e*1.62,z,.14,.14,2.0);
      w.put('loop-path',s=>{s.of('paint');const ring=(x,z,l,d)=>s.box(x,.004,z,l,.003,d,0x9c8450);ring(11,-1.75,4.4,.07);ring(11,-6.8,4.4,.07);ring(8.8,-4.27,.07,5.05);ring(13.2,-4.27,.07,5.05);for(const [x,z,a] of [[10,-1.75,0],[13.2,-3.2,H],[12,-6.8,P],[8.8,-5.4,-H]]){s.box(x+.06*Math.cos(a)+.05*Math.sin(a),.005,z-.06*Math.sin(a)+.05*Math.cos(a),.22,.003,.05,0xb9a26a,0,a-.6);s.box(x+.06*Math.cos(a)-.05*Math.sin(a),.005,z-.06*Math.sin(a)-.05*Math.cos(a),.22,.003,.05,0xb9a26a,0,a+.6);}s.of();},0,0,0,{solid:false,name:'Upper_LoopPath_floor'});
      w.paper(board('散步道','跟著線走，一圈四十步。\n走完會回到原來的地方。',INK),.86,.41,7.125,1.62,-7.35,H);
      // Hung out from the wall, so that it is read on the way along it.
      w.paper(words(620,130,c=>{c.fillStyle=INK;c.fillRect(0,0,620,130);c.fillStyle='#ede4c6';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('陪宿室・佛堂　↑',310,68,590);}),1.20,.25,14.366,2.42,-7.52,-H);w.put('flag-sign',s=>{s.of('wood');s.box(0,0,0,.03,.31,1.26,DOOR);s.of('metal');s.box(0,.19,-.02,.022,.022,1.30,0x59645d);s.of();},14.385,-7.52,0,{y:2.42,solid:false});
      w.put('basket-wash',s=>{s.of('plain');s.lathe(0,0,0,[[.20,0],[.26,.24],[.27,.25],[.25,.24]],0x8a6d4b,undefined,18);s.of('cloth');s.rounded(0,.22,0,.40,.12,.38,.06,0xc6c2ae);s.of();},9.35,-3.0);
    }});
  addWing(zone,{id:'7f_activity',name:'活動室',rect:[7.11,-15.8,14.2,-8.4],shared:ALL,parent:'7f_day',through:[7,-8.3,14.3,0],floor:'floor',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:7,center:-10.35,width:1.5},{axis:'x',at:-8.29,center:12.6,width:1.4}],sign:{title:'活動室',width:1.4},point:[8.4,1.7,-10.4],
    lamps:[{x:10.6,z:-12.2,color:0xffe0b0,power:16,reach:9.5}],tubes:[[10.6,-10.4],[10.6,-14.0]],
    furnish(w){
      w.put('table-craft',s=>K.table(s,2.4,1.0),10.6,-12.7);w.put('craft-set',E.craftSet,10.6,-12.7,0,{y:.752,solid:false});for(const x of [9.8,10.6,11.4]){w.put('home-chair-1',E.homeChair(0x7a5f42),x,-11.85,P,loose);if(x!==10.6)w.put('home-chair-0',E.homeChair(0x5f6a4c),x,-13.55,0,loose);}
      w.put('sewing-machine',E.sewingMachine,13.85,-13.2,-H);w.put('home-chair-1',E.homeChair(0x7a5f42),13.2,-13.2,H,loose);w.put('bicycle',bicycle,13.6,-10.75,-H);w.put('bicycle',bicycle,13.6,-11.75,-H);w.put('bookcase-22',s=>K.bookcase(s,2.2,false,4),8.75,-15.58);w.put('cupboard-act',s=>K.cabinetGlass(s,6),10.7,-15.52);w.put('plant-tall-act',K.plantTall('monstera',2),7.62,-8.92);
      w.paper(whiteboard('本週活動',[['一','剪紙花'],['二','慶生會　（評鑑，改期）','cut'],['三','唱歌'],['四','點名遊戲　盧老師','late'],['五','家屬探訪']],INK),1.9,1.06,14.185,1.66,-14.35,-H);
    }});

  dutyRoom(zone);guestRoom(zone);prayerHall(zone);

  // ---- the passage, and the hall one comes out into ----------------------------------------------------------------------
  hang(zone,reminder(),.42,.56,-1.595,1.52,-15.75,H,{name:'Upper_Rules',data:read('rules')});
  hang(zone,nightPane(3),1.02,1.0,-.5,1.72,-21.585);stand(zone,'pane-frame-7',paneFrame(1.02,1.0),-.5,-21.59,0,{y:1.72,solid:false});
  stand(zone,'card-stand',s=>{s.of('wood');s.rounded(0,.70,0,.60,.03,.34,.010,0x76543b);for(const x of [-.26,.26])for(const z of [-.13,.13])s.box(x,.34,z,.035,.68,.035,0x4a3528);s.box(0,.20,0,.52,.02,.28,0x4a3528);s.of('metal');s.box(0,.755,0,.30,.075,.20,0x59645d);s.shell(0,.79,-.10,[[0,0],[.02,.19],[.005,.195],[-.012,.005]],.30,0x6b7770);s.of('plain');for(let i=0;i<4;i++)s.box(-.10+i*.066,.798,0,.055,.010,.15,0xe2dcc6,0,.05*(i-1));s.of();},-.5,-21.38,0,{name:'Upper_CardBox',data:{id:'UPPER_CARDS',type:'upper_cards',label:UPPER_TEXT.box.label}});
  stand(zone,'runner-7',s=>{s.of('cloth');s.box(0,.006,0,1.0,.010,7.6,0x5d4034);s.box(0,.008,0,.86,.010,7.46,0x6d4c3c);for(let i=0;i<9;i++)s.box(0,.0095,-3.3+i*.82,.30,.010,.30,0x8a6d4b,0,Math.PI/4);s.of();},-.5,-16.6,0,{solid:false,name:'Upper_Runner_floor'});
  for(const [x,z,l,yaw] of [[-1.595,-15.75,2.2,H],[.595,-15.75,2.2,-H]])stand(zone,'hand-rail-22',s=>E.handRail(s,2.2),x,z,yaw,{solid:false});
  stand(zone,'photo-wall-hall',E.photoWall(5),.595,-15.75,-H,{y:1.60,solid:false});stand(zone,'home-chair-hall',E.homeChair(0x7a4f4a),.33,-16.4,-H);stand(zone,'plant-hall-7',s=>K.plantTall('money',8)(s),.22,-19.75);
  // The name of the house hangs where the floor changes: one is in already.
  stand(zone,'home-name',s=>{s.of('wood');s.rounded(0,0,0,3.06,.56,.06,.014,DOOR);s.of('metal');for(const x of [-1.2,1.2])s.cylinder(x,.42,0,.009,.009,.32,0x59645d);s.of();},-.5,-.06,0,{y:2.62,solid:false});
  const name=words(900,150,c=>{c.fillStyle='#5b4632';c.fillRect(0,0,900,150);c.fillStyle='#ede4c6';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('青嶺老人安養中心',450,78);});
  hang(zone,name,2.9,.44,-.5,2.62,-.028);hang(zone,words(900,150,c=>{c.fillStyle='#5b4632';c.fillRect(0,0,900,150);c.fillStyle='#ede4c6';c.font='bold 70px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('電　梯　↑',450,78);}),2.9,.44,-.5,2.62,-.092,P);
  // Along the west wall of the hall: the fish, a basin for the hands, shoes; along the east wall two pictures and a rail.
  stand(zone,'fish-tank-7',E.fishTank,-7.62,.78,H);stand(zone,'basin-7',basin,-7.66,2.15,H);stand(zone,'shoe-shelf-7',s=>K.bookcase(s,1.3,false,8),-7.69,3.45,H);hang(zone,visitors(),.62,.46,7.875,1.72,2.25,-H);
  hang(zone,picture(7),.62,.44,7.875,1.76,3.15,-H);
}
const visitors=()=>words(420,310,c=>{aged(c,420,310,'#d8cda8');pen(c,'訪客登記',210,54,36,'#3a2f22',{align:'center'});['看誰　＿＿＿＿＿','您是　＿＿＿＿＿'].forEach((t,i)=>pen(c,t,40,118+i*56,30,'#26332d'));pen(c,'請先到照護站說一聲',40,252,28,'#8d3b30');});
