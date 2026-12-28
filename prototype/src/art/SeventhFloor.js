// SeventhFloor.js - the home for old people on the seventh floor. From the lifts one stands before the post of those who
// care: it is in the middle, and one sees everything from it. Behind it all eat together, in the middle of the hall; four
// chairs in a row still face whoever comes. Two double and two single bedrooms lie behind on a passage of their own, six for
// three on a corridor in the east (SeventhRooms.js); in the west the showers, the bath, a room to rest for the staff and the
// pantry, in the north-east the toilets and the laundry (SeventhWet.js) and the Buddhist hall (SeventhHall.js), and between
// them the terrace. The walls stand already (world/zones/FirstCampusUpper.js); what can be read, and the four name cards, are
// in story/UpperFloors.js.
import * as THREE from 'three';
import {addWing,trimLinings} from '../world/shared/FloorWings.js';
import {lockedDoor} from '../world/shared/RoomDoor.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as E from './CareHomeKit.js';
import {gardenBench,bicycle} from './ActivityKit.js';
import {basin} from './ClinicKit.js';
import {linens,wheelchair} from './FinishPieces.js';
import {register} from './IcuKit.js';
import {openNight} from './SiteView.js';
import {BED_SIGNS,UPPER_TEXT} from '../story/UpperFloors.js';
import {ALL,board,hang,loose,nightPane,on,paneFrame,plate,read,stand,whiteboard} from './UpperParts.js';
import {awning,bookStand,corridorRooms,restRoom,vegetableGarden} from './SeventhRooms.js';
import {greatTable,ownChair,bayTable,careChair,birthdayTable,bunting,banner,menu,pantryRoom,smallTable} from './SeventhDining.js';
import {bathRoom,laundryRoom,showerRoom,toilets,towelRow} from './SeventhWet.js';
import {prayerHall} from './SeventhHall.js';

const H=Math.PI/2,P=Math.PI,{words}=K;
const DADO=0x7a6248,DOOR=0x4a3528,INK='#5b4632';
/** The day room is seen from the whole of the lift hall. */
const LOBBY=[-8,-.1,8,10];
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
    const x=(panes>2?1.5:.5)*256,edge=[[-78,104],[-41,92],[-6,101],[33,86],[62,93],[70,121],[88,146],[66,171],[58,204],[21,211],[-12,228],[-49,214],[-61,188],[-90,163],[-80,137]];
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

/** A window that belongs to a room with an outer wall in the north, its curtains drawn aside. */
function northWindow(w,x,z,seed){w.paper(nightPane(seed),1.3,1.0,x,1.72,z+.015);w.put('pane-frame-13',paneFrame(1.3,1.0),x,z+.01,0,{y:1.72,solid:false});w.put('curtain-home',s=>{s.drape(-.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.drape(.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.of('wood');s.box(0,2.39,.07,2.3,.04,.04,DOOR);s.of();},x,z+.02,0,loose);}

export function seventhFloor(zone){
  pantryRoom(zone);restRoom(zone);
  // ---- the hall: one eats here, and sits ------------------------------------------------------------------------------
  addWing(zone,{id:'7f_day',name:'交誼廳',rect:[-7.89,-11.99,6.89,0],shared:['north','west','east'],free:['south'],through:LOBBY,floor:'floor',dado:DADO,casing:DOOR,
    openings:[{axis:'x',at:0,center:5.0,width:3.6},{axis:'x',at:-12.1,center:-.5,width:2,kind:'glass',sign:{title:'交誼廳',width:1.5}}],point:[5.0,1.7,-2.2],tubeColor:0xffe9c4,
    lamps:[{x:-4.6,z:-4.6,color:0xffd9a4,power:17,reach:10,y:2.6},{x:3.2,z:-7.0,color:0xffdcae,power:17,reach:10,y:2.6}],tubes:[[-5.0,-3.4],[-5.0,-9.0],[-.5,-9.6,true],[3.8,-4.2],[3.8,-10.4]],
    cells:[[-8,-6,-2.6,0],[-2.6,-6,2.4,0],[2.4,-6,7,0],[-8,-12.1,-2.6,-6],[-2.6,-12.1,2.4,-6],[2.4,-12.1,7,-6]],
    furnish(w){
      // The round table for all of them, six chairs with a name and one without: where the light well was.
      const [gx,gz]=[-.55,-6.75];w.put('great-table',greatTable,gx,gz,0,{name:'Seventh_GreatTable'});
      for(let i=0;i<7;i++){const a=i*P*2/7,r=i?1.24:1.42;w.put('own-chair-'+(i?i%2:'blank'),ownChair([0x5f6a4c,0x7a5f42][i%2],!!i),gx+Math.sin(a)*r,gz+Math.cos(a)*r,a+P+(i?0:.35),loose);}
      w.put('bay-table',bayTable,3.9,-7.55,0);for(const a of [-1.15,.9])w.put('care-chair-'+(a<0?0:1),careChair(a<0?0x4f6a66:0x6a4a44),3.9+Math.sin(a)*1.80,-7.55+Math.cos(a)*1.80,a+P);w.put('stool',K.stool,3.9,-8.55,0,loose);
      w.put('mahjong',E.mahjongTable,-4.65,-9.05,0,{name:'Upper_Mahjong'});for(let i=0;i<4;i++){const a=i*H;w.put('home-chair-'+(i%2),E.homeChair([0x5f6a4c,0x7a5f42][i%2]),-4.65+Math.sin(a)*(i===1?.98:.86),-9.05+Math.cos(a)*(i===1?.98:.86),a+P+(i===1?.5:0),loose);}
      for(const [n,x,z,left] of [[0,-4.75,-5.75,1],[1,3.5,-3.35,3]]){w.put('small-table-'+n,smallTable(n),x,z);for(let i=0;i<4;i++){if(i===left)continue;const a=i*H+.45;w.put('home-chair-'+(i%2),E.homeChair([0x5f6a4c,0x7a5f42][i%2]),x+Math.sin(a)*.92,z+Math.cos(a)*.92,a+P,loose);}}
      // Four chairs in a row, facing the lifts. The tea is poured.
      for(const [i,x] of [-1.75,-.95,-.10,.70].entries())w.put('home-chair-tea',E.homeChair(0x7a4f4a),x,-3.25+.02*(i%2),0,{name:'Wing_TeaChair'});w.put('tea-row',E.teaRow,-.5,-2.40);w.put('rug-tea',E.rug(4.2,1.9),-.5,-2.75,0,{solid:false,name:'Upper_Rug_floor'});
      // Television corner.
      w.put('television',K.television,-7.6,-1.35,H);w.put('armchair-brown',s=>K.armchair(s,0x57473a),-4.85,-.62,-H);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),-4.85,-1.42,-H);w.put('rocker',E.rocker,-4.9,-2.30,-H-.18);w.put('low-table',s=>{K.table(s,.8,.46,0x76543b,.42);},-6.3,-1.35,H,{name:'Wing_LowTable'});w.put('rug-tv',E.rug(2.6,2.5,0x55604a),-6.1,-1.35,0,{solid:false,name:'Upper_Rug_floor'});
      // North: the table for the birthdays of the month, what there is to eat, and what each of them can swallow.
      w.put('birthday-table',birthdayTable,3.45,-11.45);w.paper(banner(),2.3,.43,3.45,2.12,-11.975,0);w.put('bunting',bunting(3.4),3.45,-11.95,0,{y:2.92,solid:false});w.paper(birthdays(),1.14,.72,1.30,1.45,-11.975,0,{name:'Upper_Birthdays'});
      w.put('menu-frame',s=>{s.of('wood');s.box(0,0,0,1.62,1.14,.03,DOOR);s.box(0,-.60,.04,1.62,.03,.09,DOOR);s.of('plain');s.cylinder(.3,-.575,.05,.006,.006,.08,0xe8e4d4,0,H,6);s.of();},-2.75,-11.972,0,{y:1.78,solid:false});w.paper(menu(),1.50,1.02,-2.75,1.78,-11.950,0);
      w.paper(words(560,420,c=>{aged(c,560,420,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,560,70);pen(c,'吃得下什麼，問他本人',280,50,34,'#efe6cb',{align:'center'});[['江','軟飯'],['余','碎食'],['簡','軟飯'],['連','一般'],['涂','一般'],['盧','稀飯'],['　','＿＿＿']].forEach(([a,b],i)=>{const x=40+(i%2)*260,y=122+Math.floor(i/2)*74;pen(c,a,x,y,32,'#3a2f22');pen(c,b,x+70,y,30,i===6?'#8d3b30':'#26332d');});}),.86,.645,-4.35,1.72,-11.975,0);w.put('sideboard-7',s=>{s.of('wood');s.rounded(0,.45,0,1.7,.90,.44,.014,0x7d5b40);s.rounded(0,.915,0,1.78,.035,.50,.012,0x8a6d4b);for(const x of [-.54,0,.54]){s.rounded(x,.46,.225,.50,.70,.014,.006,0x8a6d4b);s.of('metal');s.box(x+.18,.60,.238,.02,.10,.016,0xb18a45);s.of('wood');}s.of();linens(s,-.5,.935,0,.34,.32,3,8);},-3.3,-11.72);
      // West: what one learns to care with. It used to have a room of its own; now it stands here, along the wall.
      w.put('figure-stand',U.figureStand,-7.45,-4.60,H,{name:'Upper_FigureStand',data:read('stand')});w.paper(words(300,90,c=>{aged(c,300,90,'#e2dcc6');pen(c,'安妮',150,62,46,'#2b2a26',{align:'center'});}),.29,.085,...on(-7.45,-4.60,H,[0,1.86,-.11]),H);
      w.put('trolley',s=>K.trolley(s),-7.58,-5.75,H,{name:'Wing_PracticeTrolley'});w.paper(whiteboard('照護練習',[['一','翻身　兩小時一次'],['二','餵飯　先問他要不要'],['三','叫人　叫名字，不叫床號','late'],['四','（人偶外借，暫停）','cut']],INK),1.36,.85,-7.875,1.72,-5.85,H);
      const band=w.put('band-board',E.bandBoard,-7.885,-7.05,H,{y:1.60,solid:false}),face=w.paper(words(480,500,c=>{aged(c,480,500,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,480,92);pen(c,'戴手圈',34,64,52,'#efe6cb');['一、先問：您叫什麼名字','二、他自己說了，再寫','三、寫好了，才扣'].forEach((t,i)=>pen(c,t,34,186+i*112,37,i?'#3a2f22':'#8d3b30'));}),.48,.50,0,0,0);
      band.add(face);face.position.set(-.115,0,.0255);w.put('table-band',s=>K.table(s,.8,.42),-7.63,-7.05,H);w.put('lamp-desk',K.lampDesk,-7.65,-6.78,H,{y:.755,solid:false});w.put('wheelchair-0',s=>wheelchair(s),-7.35,-7.92,H);
      // East: moving a little, the week, the book for those who stayed the night, something to read.
      w.put('bicycle',bicycle,6.45,-9.1,-H);w.paper(whiteboard('本週活動',[['一','剪紙花'],['二','慶生會　（評鑑，改期）','cut'],['三','唱歌'],['四','點名遊戲　盧老師','late'],['五','家屬探訪']],INK),1.7,.95,6.875,1.72,-7.95,-H);
      w.paper(calendar(),.36,.50,6.875,1.62,-6.35,-H);w.put('book-stand',bookStand,6.45,-3.55,-H,{name:'Seventh_GuestBook'});w.put('bookcase-7',s=>K.bookcase(s,1.8,false,5),6.70,-1.95,-H);w.paper(board('佛堂','在露台花園裡面，\n走到最裡面，左手邊。',INK),.74,.35,6.875,1.80,-3.55,-H);w.put('walker-b',E.walker(0x7a5a5a),6.5,-.55,-H);
      w.paper(picture(3),.56,.40,-7.875,1.68,-10.18,H);for(const [z,l] of [[-8.0,2.0]])w.put('hand-rail-'+l,s=>E.handRail(s,l),6.885,z,-H,loose);
      for(const [x,z] of [[gx,gz],[3.9,-6.6]])w.put('ceiling-fan',E.ceilingFan,x,z,0,loose);
    }});

  // ---- the bedrooms behind: two for two, two for one ---------------------------------------------------------------------
  addWing(zone,{id:'7f_701',name:'701 住房',rect:[-7.89,-16.6,-1.82,-12.21],shared:ALL,parent:'7f_day',floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:-1.71,center:-13.7,width:1.3}],sign:{title:'701',width:1.35},point:[-2.65,1.7,-13.6],
    lamps:[{x:-4.8,z:-14.2,y:2.4,color:0xffd6a0,power:15,reach:8.5}],borrow:['7f_corridor'],tubes:[[-4.8,-14.2]],
    furnish(w){
      place(w,-3.25,-16.6,{tone:0x4f5a47,what:'telegraph',seed:0,id:'JIAN'});place(w,-6.35,-16.6,{tone:0x7a4f4a,what:'lift',seed:1,id:'LIAN'});
      w.put('wardrobe-1',E.wardrobe(1),-7.2,-12.52,P);w.put('wardrobe-0',E.wardrobe(0),-6.05,-12.52,P);w.put('photo-wall-2',E.photoWall(2),-7.885,-14.0,H,{y:1.62,solid:false});w.put('home-chair-0',E.homeChair(0x5f6a4c),-3.75,-12.62,P-.3,loose);w.put('slippers-7',U.slippers,-4.75,-15.2,0,loose);
    }});
  addWing(zone,{id:'7f_702',name:'702 住房',rect:[-7.89,-21.6,-1.82,-16.82],shared:ALL,floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:-1.71,center:-17.85,width:1.3}],sign:{title:'702',width:1.35},point:[-2.7,1.7,-17.9],
    lamps:[{x:-4.8,z:-18.9,y:2.4,color:0xffd6a0,power:15,reach:8.5}],borrow:['7f_corridor#1'],tubes:[[-4.8,-18.9]],
    furnish(w){
      // A room for one: her bed, her chair at the window, and everybody she has ever photographed.
      place(w,-6.35,-21.6,{tone:0x7a5a5f,seed:0});northWindow(w,-3.75,-21.6,4);
      w.put('armchair-green',s=>K.armchair(s,0x4f5a47),-3.0,-20.95,.35);w.put('low-table',s=>{K.table(s,.8,.46,0x76543b,.42);},-4.05,-20.6,.2);w.put('frame-stand',s=>{s.of('wood');s.box(0,.002,0,.20,.004,.07,DOOR);s.of();},-4.05,-20.6,.2,{y:.422,solid:false,name:'Seventh_FrameStand'});
      w.put('dresser-7',s=>{s.of('wood');s.rounded(0,.40,0,1.20,.80,.44,.012,0x76543b);for(let i=0;i<3;i++)for(const e of [-1,1]){s.rounded(e*.29,.17+i*.25,.224,.54,.22,.012,.005,0x8a6d4b);s.of('metal');s.box(e*.29,.17+i*.25,.234,.10,.012,.012,0xb18a45);s.of('wood');}s.of('plain');s.box(0,.803,0,.70,.004,.34,0xd8d0b8);s.of();},-7.66,-18.35,H);for(const [k,z] of [[1,-18.35],[3,-19.55]])w.put('photo-wall-'+k,E.photoWall(k),-7.885,z,H,{y:1.62,solid:false});
      w.put('wardrobe-0',E.wardrobe(0),-7.2,-17.13,P);w.put('table-round',K.dayTable,-3.35,-19.25);w.put('home-chair-1',E.homeChair(0x7a5f42),-4.15,-19.2,H,loose);w.put('walker-a',E.walker(0x5f7a73),-5.0,-21.05,0);
    }});
  // A room for one again, and nobody has moved in yet. The six others keep it as if somebody lived here: one bed, turned down every evening, a
  // game somebody has begun and waits with, and whose turn it is to light the lamp.
  addWing(zone,{id:'7f_703',name:'703 住房',rect:[.82,-21.6,6.89,-16.82],shared:ALL,floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:.71,center:-17.85,width:1.3}],sign:{title:'703',width:1.35},point:[1.75,1.7,-17.85],
    lamps:[{x:3.7,z:-19.0,y:2.4,color:0xffd6a0,power:14,reach:8}],borrow:['7f_corridor'],tubes:[[3.7,-19.0]],
    furnish(w){
      w.put('care-bed-plain',E.careBed(0x5f6a63,''),5.35,-20.5,0);w.put('care-rug-1',E.rug(1.5,.9,0x7a5a50,0xb0a27a),4.1,-20.25,H,{solid:false,name:'Upper_Rug_floor'});
      w.put('care-chest-1',E.bedsideChest(1),4.50,-21.34,0,{name:'Seventh_SeventhLamp'});w.put('new-slippers',s=>{for(const e of [-1,1]){s.of('cloth');s.rounded(e*.055,.018,0,.09,.030,.25,.012,0x495f6b);s.rounded(e*.055,.045,.055,.088,.040,.13,.016,0x5d7480);}s.of('plain');s.box(0,.066,.10,.05,.002,.03,0xe2dcc6);s.of();},4.62,-19.95,H,loose);
      w.paper(words(260,120,c=>{aged(c,260,120,'#e6e0cc');c.fillStyle='#8d8468';c.fillRect(0,0,260,14);}),.26,.12,5.35,1.46,-21.582,0);
      // Two chairs and a board between them. Red has moved; black has nobody yet.
      w.put('chess-table',s=>{K.table(s,.62,.62,0x76543b,.60);s.of('wood');s.box(0,.612,0,.50,.022,.50,0x9c7f58);s.of('plain');for(let i=0;i<9;i++)s.box(-.20+i*.05,.6238,0,.0022,.001,.44,0x3a2f22);for(let i=0;i<10;i++)s.box(0,.6238,-.22+i*.0489,.402,.001,.0022,0x3a2f22);s.box(0,.6243,0,.40,.001,.044,0x9c7f58);
        const man=(x,z,c)=>{s.of('wood');s.cylinder(-.20+x*.05,.632,-.22+z*.0489,.0205,.0205,.016,0xc9ad7c,0,0,14);s.of('plain');s.cylinder(-.20+x*.05,.6405,-.22+z*.0489,.013,.013,.001,c,0,0,10);};for(let i=0;i<9;i++){man(i,0,0x26332d);man(i,9,0x8d3b30);}for(const i of [0,2,4,6,8]){man(i,3,0x26332d);man(i,i===4?5:6,0x8d3b30);}for(const i of [1,7]){man(i,2,0x26332d);man(i,7,0x8d3b30);}s.of();},2.55,-20.45,0,{name:'Wing_ChessTable'});
      w.put('home-chair-chess',E.homeChair(0x5f6a4c),1.72,-20.5,H+.12,loose);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),3.36,-20.85,-H+.45);
      w.paper(words(420,520,c=>{aged(c,420,520,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,420,72);pen(c,'703　點燈',210,51,40,'#efe6cb',{align:'center'});['連','簡','江','余','涂','盧'].forEach((t,i)=>{const x=44+(i%2)*186,y=134+Math.floor(i/2)*62;pen(c,'一二三四五六'[i],x,y,32,'#6d6654');pen(c,t,x+62,y,38,'#3a2f22');});pen(c,'日',44,320,32,'#6d6654');c.strokeStyle='#3a2f22';c.lineWidth=2;c.beginPath();c.moveTo(106,324);c.lineTo(190,324);c.stroke();['晚上七點點，天亮才關。','名牌等他來了，自己寫。'].forEach((t,i)=>pen(c,t,36,392+i*56,30,i?'#8d3b30':'#26332d'));}),.58,.72,1.30,1.64,-16.835,P);
      w.put('photo-wall-empty',s=>{E.photoWall(4)(s);s.of('plain');s.box(.02,.26,.0272,.295,.205,.001,0xcfc4a4);s.of();},6.885,-18.75,-H,{y:1.62,solid:false});
      w.put('towel-stool',s=>{K.stool(s);linens(s,0,.55,0,.30,.26,2,5);s.of('plain');s.box(0,.655,.10,.12,.002,.035,0xe2dcc6);s.of();},6.55,-17.45);
      w.paper(calendar(),.36,.50,6.875,1.66,-19.85,-H);w.put('plant-snake',K.plantTall('snake',3),3.45,-17.15);northWindow(w,2.6,-21.6,6);w.put('wardrobe-1',E.wardrobe(1),4.6,-17.13,P);
    }});

  addWing(zone,{id:'7f_704',name:'704 住房',rect:[.82,-16.6,6.89,-12.21],shared:ALL,parent:'7f_day',floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:.71,center:-13.7,width:1.3}],sign:{title:'704',width:1.35},point:[1.65,1.7,-13.6],
    lamps:[{x:3.8,z:-14.2,y:2.4,color:0xffd6a0,power:15,reach:8.5}],borrow:['7f_corridor#1'],tubes:[[3.8,-14.2]],
    furnish(w){
      place(w,2.35,-16.6,{tone:0x4d5f6a,what:'roll',seed:2,id:'LU'});place(w,5.75,-16.6,{tone:0x8a6a4a,what:'needle',seed:3,id:'TU'});
      w.put('wardrobe-0',E.wardrobe(0),6.3,-12.52,P);w.put('photo-wall-3',E.photoWall(3),6.885,-13.7,-H,{y:1.62,solid:false});
      w.put('home-chair-clothes',E.homeChair(0x7a5f42),6.5,-14.85,-H,loose);w.put('named-clothes',E.namedClothes,6.46,-14.85,-H,{y:.50,solid:false});w.put('table-small',s=>K.table(s,.9,.55),2.75,-12.55);w.put('books-lu',K.deskSet,2.75,-12.55,0,{y:.755,solid:false,scale:.7});w.put('home-chair-1',E.homeChair(0x7a5f42),2.75,-13.15,P,loose);
    }});

  bathRoom(zone);showerRoom(zone,mirror);

  // ---- east: the garden, the toilets, the laundry, the Buddhist hall ------------------------------------------------------------------------------------
  // Garden first, then the vegetables, as far as the building goes.
  addWing(zone,{id:'7f_terrace',name:'露台花園',rect:[7.11,-8.18,31.4,-.11],shared:['north','south','west'],parent:'7f_day',through:[[7,-15.9,31.5,-8.2],[8.4,.1,31.5,10.7]],parapet:['east'],sky:openNight('first_campus_7f'),dado:null,casing:DOOR,
    openings:[{axis:'z',at:7,center:-5.0,width:1.5,kind:'glass'}],sign:{title:'露台花園',width:1.5},point:[8.4,1.7,-5],
    lamps:[{x:9.0,z:-4.6,y:2.4,color:0xb8cfe0,power:12,reach:9.5},{x:25.2,z:-6.2,y:2.3,color:0xffdca0,power:13,reach:10}],borrow:[null,'7f_corridor'],cells:[[7,-8.3,14.6,0],[14.6,-8.3,22,0],[22,-8.3,31.6,0]],
    furnish(w){
      vegetableGarden(w);
      // Dry feet from the door of the day room to the laundry and on to the Buddhist hall: one long roof before the wall,
      // and a short one over the door. A few cloths hang in its shelter.
      const [ax,bx,wall,edge]=[7.12,29.45,-8.17,-6.02],posts=[9.55,13.75,19.35,23.35,26.55,29.3];
      w.put('awning-long',awning(bx-ax,edge-wall,posts.map(x=>x-(ax+bx)/2)),(ax+bx)/2,wall,0,{solid:false,name:'Seventh_Awning'});w.put('awning-door',awning(2.15,2.30,[1.0],{high:3.04,fall:.22}),7.12,(-3.85-6.0)/2,H,{solid:false,name:'Seventh_AwningDoor'});
      for(const x of posts)w.solid(x,edge-.06,.09,.09,2.5);w.solid(7.12+2.24,(-3.85-6.0)/2-1.0,.09,.09,2.5);
      w.put('towel-row-14',towelRow(1.5),19.42,-8.165,0,{y:1.62,solid:false});w.put('planter-18',s=>K.planterBox(s,1.8),7.45,-1.75,H);w.put('garden-bench',gardenBench,9.0,-7.78);w.put('plant-tall-g1',K.plantTall('monstera',9),7.62,-.52);w.put('plant-tall-g2',K.plantTall('money',11),12.9,-.62);
      w.put('sheet-line-2',s=>U.sheetLine(s,3.0,2),11.0,-3.55,0,{solid:false,name:'Upper_SheetLine'});w.put('sheet-line-3',s=>U.sheetLine(s,3.0,3),11.0,-5.0,0,{solid:false,name:'Upper_SheetLine'});for(const z of [-3.55,-5.0])for(const e of [-1,1])w.solid(11.0+e*1.62,z,.14,.14,2.0);
      w.put('loop-path',s=>{s.of('paint');const ring=(x,z,l,d)=>s.box(x,.004,z,l,.003,d,0x9c8450);ring(11,-1.75,4.4,.07);ring(11,-6.8,4.4,.07);ring(8.8,-4.27,.07,5.05);ring(13.2,-4.27,.07,5.05);for(const [x,z,a] of [[10,-1.75,0],[13.2,-3.2,H],[12,-6.8,P],[8.8,-5.4,-H]]){s.box(x+.06*Math.cos(a)+.05*Math.sin(a),.005,z-.06*Math.sin(a)+.05*Math.cos(a),.22,.003,.05,0xb9a26a,0,a-.6);s.box(x+.06*Math.cos(a)-.05*Math.sin(a),.005,z-.06*Math.sin(a)-.05*Math.cos(a),.22,.003,.05,0xb9a26a,0,a+.6);}s.of();},0,0,0,{solid:false,name:'Upper_LoopPath_floor'});
      w.paper(board('散步道','跟著線走，一圈四十步。\n走完會回到原來的地方。',INK),.86,.41,7.125,1.62,-7.35,H);
      // Hung out from the wall, so that it is read on the way along it.
      w.paper(words(620,130,c=>{c.fillStyle=INK;c.fillRect(0,0,620,130);c.fillStyle='#ede4c6';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('洗衣間・佛堂　↑',310,68,590);}),1.20,.25,14.366,2.42,-7.52,-H);w.put('flag-sign',s=>{s.of('wood');s.box(0,0,0,.03,.31,1.26,DOOR);s.of('metal');s.box(0,.19,-.02,.022,.022,1.30,0x59645d);s.of();},14.385,-7.52,0,{y:2.42,solid:false});
      w.put('basket-wash',s=>{s.of('plain');s.lathe(0,0,0,[[.20,0],[.26,.24],[.27,.25],[.25,.24]],0x8a6d4b,undefined,18);s.of('cloth');s.rounded(0,.22,0,.40,.12,.38,.06,0xc6c2ae);s.of();},9.35,-3.0);
    }});
  corridorRooms(zone);toilets(zone);laundryRoom(zone);prayerHall(zone);

  // ---- the passage, and the hall one comes out into ----------------------------------------------------------------------
  hang(zone,reminder(),.42,.56,-1.595,1.52,-15.75,H,{name:'Upper_Rules',data:read('rules')});
  // At its end the stairs, locked by night. In the door is a small pane with frosted film on it, and a corner of that is torn.
  lockedDoor(zone,{id:'stairs_passage',x:-.5,z:-21.6,yaw:0,title:'安全梯',fixed:'「安全梯鎖著。夜裡沒有人走這裡。」'});
  stand(zone,'stair-pane',s=>{s.of('metal');for(const e of [-1,1])s.box(e*.205,0,0,.03,.66,.022,0x3f4b46);for(const e of [-1,1])s.box(0,e*.325,0,.44,.03,.022,0x3f4b46);s.of();},-.5,-21.515,0,{y:1.62,solid:false});
  hang(zone,film(1,true),.38,.62,-.5,1.62,-21.508,0,{name:'Upper_WellFilm'}).material=new THREE.MeshBasicMaterial({map:film(1,true)});
  const tear=hang(zone,words(8,8,c=>{c.fillStyle='#000';c.fillRect(0,0,8,8);}),.44,.64,-.5,1.62,-21.500,0,{name:'Upper_WellTear',data:read('gallery')});tear.material.visible=false;
  hang(zone,board('請勿往下看','底下那一層沒有人。\n　　　　　　七樓照護站','#6b332b'),.62,.295,.594,1.80,-21.15,-H);
  stand(zone,'runner-7',s=>{s.of('cloth');s.box(0,.006,0,1.0,.010,7.6,0x5d4034);s.box(0,.008,0,.86,.010,7.46,0x6d4c3c);for(let i=0;i<9;i++)s.box(0,.0095,-3.3+i*.82,.30,.010,.30,0x8a6d4b,0,Math.PI/4);s.of();},-.5,-16.6,0,{solid:false,name:'Upper_Runner_floor'});
  for(const [x,z,l,yaw] of [[-1.595,-15.75,2.2,H],[.595,-15.75,2.2,-H]])stand(zone,'hand-rail-22',s=>E.handRail(s,2.2),x,z,yaw,{solid:false});
  stand(zone,'photo-wall-hall',E.photoWall(5),.595,-15.75,-H,{y:1.60,solid:false});stand(zone,'home-chair-hall',E.homeChair(0x7a4f4a),.33,-16.4,-H);
  // The box with the four cards stands on a small table by the wall.
  stand(zone,'card-stand',s=>{s.of('wood');s.rounded(0,.70,0,.60,.03,.34,.010,0x76543b);for(const x of [-.26,.26])for(const z of [-.13,.13])s.box(x,.34,z,.035,.68,.035,0x4a3528);s.box(0,.20,0,.52,.02,.28,0x4a3528);s.of('metal');s.box(0,.755,0,.30,.075,.20,0x59645d);s.shell(0,.79,-.10,[[0,0],[.02,.19],[.005,.195],[-.012,.005]],.30,0x6b7770);s.of('plain');for(let i=0;i<4;i++)s.box(-.10+i*.066,.798,0,.055,.010,.15,0xe2dcc6,0,.05*(i-1));s.of();},.40,-20.05,-H,{name:'Upper_CardBox',data:{id:'UPPER_CARDS',type:'upper_cards',label:UPPER_TEXT.box.label}});
  // The name of the house hangs where the floor changes: one is in already.
  stand(zone,'home-name',s=>{s.of('wood');s.rounded(0,0,0,3.06,.56,.06,.014,DOOR);s.of('metal');for(const x of [-1.2,1.2])s.cylinder(x,.42,0,.009,.009,.32,0x59645d);s.of();},-.5,-.06,0,{y:2.62,solid:false});
  const name=words(900,150,c=>{c.fillStyle='#5b4632';c.fillRect(0,0,900,150);c.fillStyle='#ede4c6';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('青嶺老人安養中心',450,78);});
  hang(zone,name,2.9,.44,-.5,2.62,-.028);hang(zone,words(900,150,c=>{c.fillStyle='#5b4632';c.fillRect(0,0,900,150);c.fillStyle='#ede4c6';c.font='bold 70px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('電　梯　↑',450,78);}),2.9,.44,-.5,2.62,-.092,P);
  // Along the west wall of the hall: the fish, a basin for the hands, shoes; along the east wall two pictures and a rail.
  stand(zone,'fish-tank-7',E.fishTank,-7.62,.78,H);stand(zone,'basin-7',basin,-7.66,2.15,H);stand(zone,'shoe-shelf-7',s=>K.bookcase(s,.78,false,8),-7.69,3.07,H);hang(zone,visitors(),.62,.46,7.875,1.72,2.25,-H);
  hang(zone,picture(7),.62,.44,7.875,1.76,3.15,-H);
  careStation(zone);trimLinings(zone);
}
/** The post of those who care: four sides of counters round a square, before the two columns. One goes in from the side of the
    lifts, through a flap that hangs open; from here one sees the tables, the doors in the west and the corridor in the east. */
export const CARE_POST=Object.freeze({x:2.2,z1:-1.05,z2:2.85,gap:.5});
function careStation(zone){
  const {x:X,z1,z2,gap}=CARE_POST,mid=(z1+z2)/2,long=X-.05-gap;
  for(const x of [-1.075,1.075])stand(zone,'care-counter-215',s=>E.careCounter(s,2.15),x,z1+.25,P);for(const e of [-1,1])stand(zone,'care-counter-26',s=>E.careCounter(s,2.6),e*(X-.25),mid,e*H);
  for(const e of [-1,1])stand(zone,'care-counter-165',s=>E.careCounter(s,long),e*(gap+long/2),z2-.25,0);
  stand(zone,'care-flap',s=>{s.of('wood');s.rounded(.43,.60,0,.86,.72,.030,.010,0x7d5539);s.rounded(.43,.98,0,.86,.04,.05,.012,0x5b4632);s.of('metal');for(const y of [.36,.86])s.cylinder(.005,y,0,.012,.012,.10,0x9c8450,0,0,10);s.box(.78,.80,.024,.05,.09,.016,0x9c8450);s.of();},-gap-.005,z2-.06,H*.94,{solid:false,name:'Seventh_CareFlap'});
  stand(zone,'care-set',E.careSet,-X+.22,mid+.3,-H,{y:1.052,solid:false});stand(zone,'register-7',register,-1.05,z1+.40,P,{y:.759,solid:false,name:'Upper_NightLog',data:read('night')});stand(zone,'lamp-desk-7',K.lampDesk,-.30,z1+.36,P,{y:.759,solid:false});stand(zone,'desk-set-7',K.deskSet,1.05,z1+.40,P,{y:.759,solid:false,scale:.85});
  for(const [x,a] of [[-.95,.12],[.95,-.2]])stand(zone,'chair-station',K.chair,x,z1+1.15,a,{solid:false});stand(zone,'bin-7',K.binSmall,1.28,z2-.82,0,{solid:false});
  stand(zone,'station-board',s=>{s.of('wood');for(const z of [-1.0,1.0])s.box(0,2.62,z,1.5,.32,.05,DOOR);s.of('metal');for(const z of [-1.0,1.0])for(const x of [-.6,.6])s.cylinder(x,2.98,z,.008,.008,.44,0x59645d);s.of();},0,mid,0,{solid:false});
  const name=words(560,120,c=>{c.fillStyle=INK;c.fillRect(0,0,560,120);c.fillStyle='#ede4c6';c.font='bold 70px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('照　護　站',280,63);});
  for(const [z,yaw] of [[mid-1.028,P],[mid-.972,0],[mid+.972,P],[mid+1.028,0]])hang(zone,name,1.36,.29,0,2.62,z,yaw,{name:'Upper_Sheet'});
}
const visitors=()=>words(420,310,c=>{aged(c,420,310,'#d8cda8');pen(c,'訪客登記',210,54,36,'#3a2f22',{align:'center'});['看誰　＿＿＿＿＿','您是　＿＿＿＿＿'].forEach((t,i)=>pen(c,t,40,118+i*56,30,'#26332d'));pen(c,'請先到照護站說一聲',40,252,28,'#8d3b30');});
