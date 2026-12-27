// WingRooms.js - what the added rooms are and what stands in them. The rooms
// themselves (walls, doorway, light) come from world/shared/FloorWings.js, the
// furniture from WingKit.js. Things to read are ordinary archive documents.
import * as THREE from 'three';
import {addWing,openPassage} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {galleryHall} from './GalleryHall.js';
import {adminHall} from './AdminHall.js';
import {emergencyHall} from './EmergencyHall.js';
import {wardNorth} from './OpenWard.js';
import {installLobbyWings} from './LobbyWings.js';
import {wreath} from './Greenery.js';
import {installDispensers} from './WaterDispensers.js';
import {zoneParts} from './RoomLife.js';
export {tendRooms} from './RoomLife.js';
import {installMoments} from './RoomMoments.js';
import {salon} from './Salon.js';
import {court,kitchen,musalla,readingRoom,roofGarden,therapyRooms} from './ActivityRooms.js';
import {groundClinics,upperClinics} from './ClinicRooms.js';
import {classroomBack,libraryDoor} from './TeachingRooms.js';
import {fifthFloor} from './FifthFloor.js';
import {seventhFloor} from './SeventhFloor.js';

const H=Math.PI/2,P=Math.PI,{words,printed}=K;
const doc=(id,label,documentTitle,...pages)=>({id:'WING_'+id,type:'archive_document',label,documentTitle,pages});
const row=(n,tone)=>s=>K.seatRow(s,n,tone);
const loose={solid:false};

// ---- printed things -------------------------------------------------------------------------------
const lines=(c,x,y,w,n,gap,ink='#6d6654')=>{c.fillStyle=ink;for(let i=0;i<n;i++)c.fillRect(x,y+i*gap,w*(.72+.28*Math.abs(Math.sin(i*2.3+w))),3);};
const notice=(title,sub='',ink='#284640')=>words(420,300,c=>{
  c.fillStyle=ink;c.fillRect(0,0,420,64);c.fillStyle='#efe6cb';c.font='bold 34px sans-serif';c.fillText(title,22,45,380);
  const body=sub.split('\n');
  c.fillStyle='#3a3a30';c.font='25px sans-serif';body.forEach((line,i)=>c.fillText(line,22,108+i*38,380));
  lines(c,22,120+body.length*38,300,3,20);
  c.strokeStyle='#7a3a2c';c.lineWidth=3;c.strokeRect(350,232,44,44);
});
const film=c=>{
  c.fillStyle='#c9ded8';c.fillRect(0,0,768,320);
  const plate=(x,w,draw)=>{
    const g=c.createRadialGradient(x+w/2,150,10,x+w/2,150,170);g.addColorStop(0,'#5d7f7b');g.addColorStop(1,'#0c1716');
    c.fillStyle=g;c.fillRect(x,14,w,292);c.save();c.translate(x+w/2,150);c.strokeStyle='#cfe4dc';c.fillStyle='#cfe4dc';draw();c.restore();
  };
  plate(16,236,()=>{
    c.globalAlpha=.55;c.fillRect(-9,-110,18,230);c.lineWidth=7;
    for(let i=0;i<8;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(s*8,-86+i*24);c.quadraticCurveTo(s*92,-96+i*25,s*80,-54+i*25);c.stroke();}
    c.globalAlpha=.3;c.beginPath();c.ellipse(18,36,40,52,.5,0,7);c.fill();c.globalAlpha=1;c.font='bold 22px monospace';c.fillText('0217',58,-116);
  });
  plate(270,220,()=>{
    c.globalAlpha=.6;c.lineWidth=12;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*13,60);c.lineTo(i*24,-12);c.lineTo(i*30,-54);c.lineTo(i*33,-86+Math.abs(i)*9);c.stroke();}
    c.globalAlpha=.45;c.fillRect(-30,62,60,60);
  });
  plate(508,244,()=>{
    c.globalAlpha=.5;c.lineWidth=9;c.beginPath();c.ellipse(0,-30,68,82,0,0,7);c.stroke();c.fillRect(-26,48,52,70);
    c.fillStyle='#0c1716';c.globalAlpha=.8;for(const s of [-1,1]){c.beginPath();c.ellipse(s*26,-26,18,15,0,0,7);c.fill();}
  });
};
const nightView=(seed,lit)=>printed(512,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0c1a26');g.addColorStop(.62,'#1c3440');g.addColorStop(1,'#0a1213');
  c.fillStyle=g;c.fillRect(0,0,512,256);
  for(let i=0;i<40;i++){c.fillStyle='#b9cfd044';c.fillRect(i*97%512,(i*53+seed*7)%110,2,2);}
  for(const [y,k,tone] of [[132,26,'#122630'],[166,18,'#0b1a1f'],[196,12,'#060f10']]){
    c.fillStyle=tone;c.beginPath();c.moveTo(0,256);
    for(let x=0;x<=512;x+=8)c.lineTo(x,y+k*Math.sin(x*.013+seed+y)+k*.4*Math.sin(x*.041+seed));
    c.lineTo(512,256);c.fill();
  }
  if(lit){
    c.fillStyle='#070d0e';c.fillRect(300,104,150,152);
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){c.fillStyle=(i*7+j*5+seed)%9===0?'#e9b765':'#152326';c.fillRect(310+i*23,114+j*23,14,14);}
  }
});
const chalk=(c,text,x,y,size=30,tone='#dfe5d2')=>{c.fillStyle=tone;c.globalAlpha=.9;c.font=size+'px serif';c.fillText(text,x,y);c.globalAlpha=1;};
const panel=(title,body,tone='#5a2f2a')=>words(560,420,c=>{
  c.fillStyle=tone;c.fillRect(0,0,560,74);c.fillStyle='#eadfc0';c.font='bold 38px serif';c.fillText(title,28,50,500);
  c.fillStyle='#8d8468';c.fillRect(28,98,236,176);c.fillStyle='#4c4a3c';c.fillRect(40,190,212,72);
  for(let i=0;i<5;i++){c.beginPath();c.arc(66+i*40,176,15,0,7);c.fill();c.fillRect(48+i*40,190,34,60);}
  c.fillStyle='#3d3b30';c.font='23px serif';body.split('\n').forEach((line,i)=>c.fillText(line,288,124+i*35,250));lines(c,28,304,500,4,24);
});
const sheet=(w,tone,title,rows)=>words(w,150,c=>{c.fillStyle=tone;c.font='bold 34px serif';c.fillText(title,22,56,w-40);c.font='26px serif';rows.forEach((r,i)=>c.fillText(r,22,108+i*36,w-40));});
// A real frame in front of a printed night: mullions, sill and a deep reveal.
const sash=(w,h=1.0,wood=0x6d5a40)=>s=>{
  const n=Math.max(2,Math.round(w/.75));
  for(let i=0;i<=n;i++)s.box(-w/2+i*w/n,1.75,0,.05,h+.08,.06,wood);
  for(const y of [1.75-h/2,1.75,1.75+h/2])s.box(0,y,0,w+.05,.05,.06,wood);
  s.box(0,1.75-h/2-.05,.07,w+.16,.04,.17,0x8a7a58);
};
const window_=(w,wide,tall,x,z,yaw,seed,lit)=>{
  // Glass, not a picture: the bars across it hide nothing anybody has to read.
  w.paper(nightView(seed,lit),wide,tall,x,1.75,z,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;
  w.put(`sash-${wide}-${tall}`,sash(wide,tall),x+Math.sin(yaw)*.025,z+Math.cos(yaw)*.025,yaw,loose);
};
const deskWith=(w,x,z,yaw,seat=0x526b67)=>{
  w.put('desk',K.desk,x,z,yaw);w.put('desk-set',K.deskSet,x+Math.cos(yaw)*.13,z-Math.sin(yaw)*.13,yaw,{y:.775,solid:false});
  w.put('desk-lamp',K.lampDesk,x-Math.cos(yaw)*.58-Math.sin(yaw)*.22,z+Math.sin(yaw)*.58-Math.cos(yaw)*.22,yaw,{y:.775,solid:false});
  w.put('chair-'+seat,s=>K.chair(s,seat),x+Math.sin(yaw)*.72,z+Math.cos(yaw)*.72,yaw+P,loose);
};

// ---- first campus -----------------------------------------------------------------------------------
/** The middle of the second floor: whoever has a number waits here until it is called. Open to the hall on three sides. */
function waitingRoom(zone){
  addWing(zone,{id:'2f_waiting',name:'急診等候區',rect:[-12.52,-7.02,-3.48,1.42],shared:['north'],free:['south','west','east'],through:[[-16.2,-14.8,.2,11.7],[0,-3.7,8.2,3.7],[-28.2,-3.8,-16,1.4]],
    openings:[{axis:'x',at:1.5,center:-8,width:9.04}],dado:0x4d6a70,
    lamps:[{x:-8,z:-5.2,color:0xcfe4e6,power:13,reach:8},{x:-8,z:-.8,color:0xe6dfc6,power:10,reach:7}],borrow:['2f_clinics','2f_clinics'],tubes:[[-10.4,-3.0],[-5.6,-3.0]],point:[-8,1.7,.4],
    furnish(w){
      for(const z of [-3.9,-2.5,-1.1])for(const [x,n] of [[-10.55,4],[-5.55,3]])w.put('row-er-'+n,s=>K.seatRow(s,n,0x3f625b),x,z,P);
      w.paper(words(1024,460,c=>{
        c.fillStyle='#131f1d';c.fillRect(0,0,1024,460);c.fillStyle='#24513a';c.fillRect(0,0,1024,84);c.fillStyle='#eae4cf';c.font='bold 46px sans-serif';c.fillText('急　診　　叫　號',44,60);
        c.fillStyle='#ff8062';c.font='bold 208px monospace';c.fillText('0216',58,304);c.fillStyle='#b9c4bb';c.font='34px sans-serif';c.fillText('請到檢傷櫃台',600,190);
        c.fillStyle='#2a3a36';c.fillRect(44,344,936,82);c.fillStyle='#d9b36a';c.font='bold 44px sans-serif';c.fillText('下一位　0217',68,400);c.fillStyle='#c0604c';c.fillText('過　號',780,400);
      },'#131f1d'),2.0,.90,-7.35,1.95,-6.965,0,{glow:true,name:'Wing_QueueBoard',data:doc('2F_QUEUE','看看牆上的叫號燈','叫號燈',
        '燈號停在 0216。下一行印著：「下一位　0217　過號」。',
        '底下貼著檢傷台的字條：「叫了三次，沒有人站起來。推他來的人說，他自己不會答。」')});
      w.put('queue-frame',s=>{s.of('metal');for(const y of [-.48,.48])s.box(0,y,.012,2.10,.05,.05,0x59655f);for(const x of [-1.03,1.03])s.box(x,0,.012,.05,1.0,.05,0x59655f);s.of();},-7.35,-6.99,0,{y:1.95,solid:false});
      w.put('ticket-stand',s=>{s.of('metal');s.cylinder(0,.52,0,.03,.05,1.04,0x59655f);s.cylinder(0,.02,0,.19,.21,.04,0x2c3532);s.of('plain');s.rounded(0,1.13,0,.26,.24,.17,.02,0x8d3b30);s.box(0,1.11,.089,.12,.03,.01,0x1d2422);s.box(.01,1.06,.11,.075,.09,.004,0xe9e2cc,-.3);s.of();},-10.1,.95,0);
    }});
}
function radiology(zone){
  addWing(zone,{id:'2f_radiology',name:'放射科',shift:[-2,-11],rect:[-11.78,-9.6,-.22,-3.62],shared:['south'],
    openings:[{axis:'x',at:-3.5,center:-5.55,width:1.5}],sign:{title:'放射科',subtitle:'X 光室・暗房',width:1.6},dado:0x4d6a70,
    lamps:[{x:-9.2,z:-6.4,color:0xcfe4e6,power:15,reach:8},{x:-1.8,z:-6.9,y:2.3,color:0xff3c22,power:7,reach:4.6}],
    tubes:[[-9.4,-5.2],[-5.2,-6.8,true]],point:[-5.4,1.7,-5],
    furnish(w){
      // Lead window between the operator and the table.
      w.wall(-6.9,-9.6,-6.9,-8.55);w.window(-6.9,-8.55,-6.9,-6.75);w.wall(-6.9,-6.75,-6.9,-3.62,{gap:[-5.05,1.35]});
      w.wall(-3.55,-9.6,-3.55,-3.62,{gap:[-8.1,1.2]});
      w.put('xray-table',K.xrayTable,-9.3,-7.1);w.put('xray-tube',K.xrayTube,-9.55,-8.42,0,{solid:false,name:'Wing_over_XrayTube'});w.solid(-9.55,-8.42,.5,.5,3);
      w.put('chest-stand',K.chestStand,-11.42,-5.0,H);w.put('lead-aprons',K.leadApron,-7.75,-9.56,0,loose);
      w.put('trolley',K.trolley,-11.46,-6.75,H);
      w.put('control-desk',K.controlDesk,-6.48,-7.65,H);w.put('stool',K.stool,-5.7,-7.55,0,loose);
      w.put('cassette-rack',K.cassetteRack,-5.0,-9.34);w.put('bin',K.binSmall,-6.55,-9.3);
      w.put('bench-3',row(3),-3.98,-5.55,-H);
      w.paper(printed(768,320,film),1.44,.6,-5.0,1.78,-9.575,0,{glow:true,name:'Wing_LightBox',data:doc('2F_FILM','看看燈箱上的片子','燈箱上的片子',
        '三張片子還夾在燈箱上，燈沒有人關。\n\n最左邊那張拍得很清楚，肋骨一根一根數得出來。右上角該貼姓名的地方，貼的是一張小紙條：「0217」。',
        '拍片的人在封套上寫：「姓名補來再發報告。」\n\n報告沒有發。')});
      w.paper(notice('請先核對姓名','無手圈者，請先問本人。\n問不出來，不照。'),.62,.44,-6.79,1.62,-4.05,H);
      w.paper(notice('曝光中請勿進入','紅燈亮時，門請關上。','#7a2f24'),.62,.44,-3.66,1.62,-6.95,-H);
      w.put('dark-sink',K.darkSink,-.6,-6.5,-H);w.put('film-line',K.filmLine,-1.85,-9.42,0,loose);
      w.put('enlarger',K.enlarger,-3.14,-5.3,H);w.put('crates',K.crateStack,-1.85,-4.1,P);w.put('stool',K.stool,-1.6,-7.6,0,loose);
    }});
  addWing(zone,{id:'2f_critical',name:'重症區',rect:[16.22,-10,21.98,-3.72],shared:['south'],
    openings:[{axis:'x',at:-3.5,center:19.1,width:2.8,height:2.5}],sign:{title:'重症區　19–22 床',width:1.95},dado:0x5b4a4a,
    lamps:[{x:19.1,z:-6.6,color:0xdbe8e0,power:14,reach:8}],tubes:[[17.8,-6.6],[20.6,-6.6]],point:[19.7,1.7,-5.6],
    furnish(w){
      wardNorth(zone,w.group);w.put('corner-post',s=>{s.of('paint');s.box(0,1.6,0,.16,3.2,.24,0x7f8a80);s.of();},21.93,-3.745);
      deskWith(w,17.4,-5.1,P);
      
      w.put('instrument-table',s=>K.steelTable(s,.95,.5,.86),21.7,-4.27,-H);
      w.put('wristbands',s=>{
        s.box(0,.045,0,.3,.09,.2,0x8d3b30);s.box(0,.093,0,.26,.006,.16,0x1d2422);
        for(let i=0;i<7;i++)s.box(-.1+i*.034,.1,0,.022,.012,.17,i===3?0xd8ccaa:0xd9d8c9);
        s.box(.02,.14,.02,.2,.004,.024,0xd9d8c9,.12,.4);
      },21.68,-4.25,-H+.2,{y:.86,solid:false,name:'Wing_Wristbands',data:doc('2F_WRISTBAND','翻看護理桌上的手圈盒','手圈盒',
        '一盒空白手圈，還有半盒沒用完。盒蓋上印著：「先問名字，再上手圈。」',
        '最上面那條已經寫好了，沒有戴過，扣子還是平的。\n\n姓名：不詳男\n編號：0217\n\n「再問一次」那一格，沒有人打勾。')});
      w.paper(notice('重症區','一次一人，先洗手。\n探視前請核對床號、姓名。','#7a2f24'),.62,.44,21.955,1.65,-6.55,-H);
    }});
}

function teachingFloor(zone){
  // Both rooms of the library stand north of the corridor, where the ward has its last rooms; drawn, they lie west of the
  // hall. The door is at the end of the passage beside the classroom, and what lies behind it is the library already.
  libraryDoor(zone);
  addWing(zone,{id:'3f_library',name:'醫學圖書室',turn:2,shift:[20.81,-13],rect:[-21.6,-7.4,-12.22,3.28],openings:[{axis:'z',at:-12,center:-5.0,width:3.0,height:2.7}],
    through:[-3.6,-14.6,-.8,1.6],floor:'floor',dado:0x5a4636,
    lamps:[{x:-14.3,z:1.0,y:2.1,color:0xffd29a,power:13,reach:7.5},{x:-18.2,z:-2.8,color:0xd9dcc4,power:13,reach:9}],
    tubes:[[-18.4,-2.8],[-14.2,-4.0]],point:[-14.2,1.7,-2.7],
    furnish(w){
      for(const [i,x] of [-20.45,-18.6,-16.75].entries()){
        w.put('bookcase-28-'+i,s=>K.bookcase(s,2.8,true,i+1),x,-5.75,H);
        w.put('bookcase-32-'+i,s=>K.bookcase(s,3.2,true,i+5),x,.85,H);
      }
      w.put('bookcase-wall',s=>K.bookcase(s,2.1,false,11),-14.6,-7.22);
      deskWith(w,-15.2,-5.0,0,0x6d3832);
      w.put('card-catalog',K.cardCatalog,-12.47,-.65,-H);
      w.put('reading-table',s=>K.table(s,2.3,1.05),-14.3,1.05);
      for(const [x,z,yaw] of [[-14.85,.32,0],[-13.75,.32,0],[-14.85,1.8,P],[-13.75,1.8,P]])w.put('chair-'+0x6d3832,s=>K.chair(s,0x6d3832),x,z,yaw,loose);
      for(const x of [-14.95,-13.65])w.put('desk-lamp',K.lampDesk,x,1.05,0,{y:.755,solid:false});
      w.put('open-manual',s=>{
        for(const d of [-1,1]){
          s.box(d*.115,.018,0,.225,.03,.3,0x8d3b30);s.box(d*.112,.038,0,.21,.014,.28,0xd8ccaa,d*-.05);
          for(let i=0;i<8;i++)s.box(d*.112,.05,-.1+i*.026,.15,.002,.004,0xaea37f,d*-.05);
        }
        s.box(.36,.02,.12,.2,.03,.26,0x2c3f4e,0,.4);s.box(-.36,.02,-.06,.19,.034,.25,0x526b67,0,-.3);s.box(.13,.055,.08,.12,.005,.007,0x4a3a2a,0,.7);
      },-14.3,1.05,0,{y:.755,solid:false,name:'Wing_OpenManual',data:doc('3F_MANUAL','翻看攤開的那本手冊','攤開的手冊',
        '院內印的緊急操作手冊，書背已經脫線。攤開的那一頁印著三個數字，用粗框框住。',
        '頁邊有人用鉛筆畫了一個問號，又寫：「這一頁舊了。新的寫在報修單上。」\n\n書是印的，問號是手寫的。')});
      w.put('bookcase-wall-2',s=>K.bookcase(s,2.4,false,17),-14.3,3.1,P);w.put('plant-tall-money-1',K.plantTall('money',1),-12.65,2.8);
      w.paper(notice('借閱請寫全名','職稱不算名字。','#5a2f2a'),.62,.44,-12.245,1.65,-2.72,-H);
      w.paper(panel('夜班編制','四樓三十二床\n409 封閉\n以名牌為準'),1.0,.75,-12.245,1.72,1.25,-H);
    }});
  readingRoom(zone);
  // The whole west side of the floor, from the glass front to the last wall. Its blackboard hangs on the wall of stone.
  addWing(zone,{id:'3f_classroom',name:'晨會教室',shift:[-27.3,-8.46],rect:[11.41,-5.93,23.79,9.88],shared:['north','south','west','east'],through:[-16.2,1.2,0.2,11.7],
    openings:[{axis:'x',at:9.96,center:19.3,width:2.4}],sign:{title:'晨會教室',width:1.7},floor:'floor',dado:0x4f6b60,
    lamps:[{x:17.6,z:2.2,color:0xe6e2c8,power:26,reach:14}],tubes:[[14.6,5.6],[18.6,5.6],[21.8,5.6],[14.6,-2.4],[20.0,-2.4]],point:[19.3,1.7,8.8],
    cells:[[11.3,1.6,23.9,10],[11.3,-6,23.9,1.6]],
    furnish(w){
      for(const x of [13.1,14.2,15.3,16.4,17.5,18.6])for(const z of [2.55,3.45,4.35,6.3,7.2])w.put('tablet-chair',K.tabletChair,x,z,H,{pad:-.03});
      w.put('projector',K.projector,21.75,5.95,H);w.put('lectern',K.lectern,22.75,3.25,-H);
      w.put('screen',s=>{
        s.box(0,2.72,0,2.5,.09,.09,0x2c3532);s.box(0,1.75,0,2.3,1.85,.012,0xe4e0cc);s.box(0,.81,0,2.36,.035,.03,0x2c3532);s.box(0,1.75,.008,2.0,1.45,.004,0xcfd6c2);
        for(const x of [-1.1,1.1])s.box(x,2.95,0,.02,.44,.02,0x2c3532);
      },23.72,7.1,-H,loose);
      w.paper(words(1024,460,c=>{
        chalk(c,'晨 會　　值班報告',44,72,48);c.fillStyle='#cdbf9044';c.fillRect(40,96,944,3);
        ['床號　408C','主訴　夜裡敲牆','處置　無'].forEach((t,i)=>chalk(c,t,60,156+i*58,38));chalk(c,'姓名',560,156,38);
        c.fillStyle='#cfd8c61c';for(let i=0;i<8;i++)c.fillRect(650+i*30,120+(i%3)*4,60,46);
        chalk(c,'誰問過本人？',560,300,42,'#e3c58a');
      },'#21362f'),2.25,1.0,23.765,1.62,4.05,-H,{name:'Wing_Blackboard',data:doc('3F_BOARD','看看黑板','晨會的黑板',
        '黑板上的格式寫得很整齊：床號、主訴、處置。\n\n姓名那一格被手掌抹過，粉筆灰還在上面。',
        '下面有另一行，字比較重：「誰問過本人？」\n\n底下沒有人回答。')});
      w.put('board-frame',s=>{for(const y of [-.53,.53])s.box(0,1.62+y,0,2.35,.05,.05,0x76543b);for(const x of [-1.15,1.15])s.box(x,1.62,0,.05,1.1,.05,0x76543b);s.box(0,1.07,.05,2.3,.025,.1,0x76543b);for(let i=0;i<4;i++)s.box(-.6+i*.35,1.09,.05,.08,.016,.016,i%2?0xe3c58a:0xd9d8c9);},23.74,4.05,-H,loose);
      w.put('coat-stand',K.coatStand,15.25,9.4,0,{pad:-.05});w.put('plant-tall-dracaena-2',K.plantTall('dracaena',2),23.35,9.4);
      classroomBack(w);
    }});
}

function therapy(zone){
  // The families' wing opens on the lift hall, outside the ward gate.
  openPassage(zone,{axis:'z',at:8.15,center:5.25,width:1.3});
  addWing(zone,{id:'4f_therapy',name:'復健室',rect:[12.22,-9.2,21.6,1.78],openings:[{axis:'z',at:12,center:1.0,width:1.3}],
    sign:{title:'復健室・配藥室',width:1.35},dado:0x4f6b60,
    lamps:[{x:15.6,z:-4.4,color:0xdfe6d6,power:16,reach:9.5},{x:19.4,z:-.4,color:0xffd9a4,power:10,reach:5.5}],
    tubes:[[14.2,-.6,true],[15.6,-5.6],[19.4,-6.4],[19.4,-.5]],point:[14.2,1.7,.9],
    furnish(w){
      w.wall(17.2,-2.75,17.2,1.78,{gap:[1.05,1.2]});w.wall(17.2,-2.75,21.6,-2.75);
      w.put('wheelchair-bay',s=>K.wheelchairBay(s,1,4),16.5,-1.42,-H,{name:'Wing_WheelchairBay',solid:false});w.solid(16.55,-1.42,1.0,3.1,1);
      w.paper(words(420,200,c=>{
        c.fillStyle='#284640';c.fillRect(0,0,420,52);c.fillStyle='#efe6cb';c.font='bold 30px sans-serif';c.fillText('輪椅借用',20,38);
        c.fillStyle='#38382e';c.font='25px sans-serif';c.fillText('四台　在架三台',20,96);c.fillText('借用人自己簽名',20,136);c.fillStyle='#8d3b30';c.fillText('未歸還　一',250,176);
      }),.72,.34,17.09,1.62,-1.42,-H,{name:'Wing_WheelchairSlip',data:doc('4F_WHEELCHAIR','看看輪椅架上的牌子','輪椅借用',
        '架上畫了四個格子，停著三台。空的那一格地板上，輪痕是新的，往電梯的方向去。',
        '牌子上寫：「借用人自己簽名。」\n\n未歸還那一欄釘過一張借用聯。紙撕走了，釘子還在。')});
      w.put('parallel-bars',K.parallelBars,15.4,-4.55);
      w.put('mat-table',K.matTable,15.35,-8.35);w.put('mat-table',K.matTable,17.55,-8.35);
      w.put('exercise-balls',K.balls,19.22,-8.55);
      w.put('step-trainer',K.stepTrainer,19.5,-5.1);w.put('weight-rack',K.weightRack,21.32,-7.3,-H);
      w.put('cabinet-glass-2',s=>K.cabinetGlass(s,5),12.48,-6.0,H);w.put('stool',K.stool,13.5,-6.6,0,loose);
      w.put('mirror',s=>{s.box(0,1.15,0,1.2,1.9,.05,0x76543b);s.box(0,1.15,.03,1.08,1.78,.012,0x8fa9a4);s.box(-.2,1.3,.038,.05,1.5,.003,0xc4d6d0,-.25);s.box(.1,1.1,.038,.02,1.2,.003,0xb3c8c2,-.25);},12.26,-3.7,H,loose);
      w.asset('plant',12.72,-1.6,0,[.72,.72,.72],.62,.62,1);
      // The dispensary. Its drug cooler and mixing bench stand there already (WardArchive.js).
      w.put('card-catalog',K.cardCatalog,17.98,-2.40);w.put('sink-unit',s=>K.sinkUnit(s),21.3,1.05,-H);
      w.put('cabinet-glass-2',s=>K.cabinetGlass(s,5),19.95,1.5,P);w.put('stool',K.stool,19.5,-1.62,0,loose);
    }});
}

function gallery(zone){
  addWing(zone,{id:'8f_history',name:'院史展示廳',rect:[-15.52,-4.98,-6.48,3.42],shared:['north','south','west','east'],through:[-19.4,-12.9,-2.8,13.7],
    // The glass box in the middle of the floor: straight in from the lifts, out at the back into the gallery.
    openings:[{axis:'x',at:3.5,center:-11,width:2.4},{axis:'x',at:-5.1,center:-7.5,width:1.3,sign:{title:'院史展示廳',width:1.35}}],
    sign:{title:'院史展示廳',width:1.7},floor:'floor',dado:0x5d2f2c,
    lamps:[{x:-13.0,z:-1.9,y:2.5,color:0xffd7a0,power:13,reach:7.5},{x:-9.0,z:-.6,y:2.5,color:0xffd7a0,power:13,reach:7.5}],
    tubes:[[-13.2,1.2],[-8.8,1.2]],point:[-11,1.7,2.2],
    furnish(w){
      const plates=doc('8F_PLATES','看看玻璃櫃裡的八塊名牌','玻璃櫃裡的名牌','八塊名牌排成兩排。前七塊的字都被刮掉，刮的人很用力，銅屑還留在絨布上。',
        '第八塊不一樣。它沒有刮痕，從來沒有刻過字。\n\n說明卡寫：「職員七名。另一名，身分不明。」');
      for(const x of [-14.3,-12.0,-9.7]){
        w.put('vitrine',s=>K.vitrine(s,1.5,.75),x,-2.2,0,x>-10?{name:'Wing_NamePlates',data:plates}:{});
        const pane=w.paper(printed(64,32,c=>{c.fillStyle='#cfe3da18';c.fillRect(0,0,64,32);}),1.46,.56,x,1.13,-1.83,0,{glow:true,name:'WingPane'});
        pane.material.transparent=true;pane.material.depthWrite=false;pane.raycast=()=>{};
      }
      w.put('exhibit-tools',s=>{
        s.ring(-.35,.02,0,.13,.012,0x1d2422,H);s.box(-.2,.02,.1,.2,.012,.012,0x1d2422,0,.5);s.cylinder(-.1,.02,.16,.035,.035,.02,0xb9c2bc);
        s.box(.2,.05,0,.34,.1,.2,0x4c3527);for(let i=0;i<5;i++)s.box(.08+i*.06,.11,0,.012,.02,.16,0xb9c2bc);s.box(.5,.02,.05,.2,.03,.14,0xd8ccaa,0,.2);
      },-14.3,-2.2,0,{y:.856,solid:false});
      w.put('exhibit-typewriter',s=>{
        s.rounded(0,.08,0,.44,.16,.36,.03,0x1d2422);for(let r=0;r<3;r++)for(let i=0;i<9;i++)s.cylinder(-.16+i*.04,.125+.022*(2-r),.06+r*.045,.014,.014,.014,0xd8ccaa);
        s.cylinder(0,.2,-.1,.035,.035,.5,0x2c3532,0,H);s.box(0,.3,-.12,.3,.2,.006,0xd9d8c9,0,0,-.15);s.box(-.55,.02,.02,.24,.03,.3,0x8d3b30,0,.15);
      },-12.0,-2.2,0,{y:.856,solid:false});
      w.put('exhibit-plates',s=>{
        for(let i=0;i<8;i++){const x=-.45+(i%4)*.3,z=i<4?-.13:.13;s.box(x,.016,z,.24,.022,.1,i===7?0x98a49e:0xb69961);if(i<7)for(let k=0;k<4;k++)s.box(x-.06+k*.04,.029,z,.028,.004,.05,0x6d5c36,0,.3*k);}
      },-9.7,-2.2,0,{y:.856,solid:false});
      w.put('coat-dummy',K.mannequinCoat,-14.75,2.3,P*.75);w.put('rope-posts',s=>K.ropePost(s,3,.85),-13.6,2.2,H);
      w.paper(words(360,150,c=>{c.fillStyle='#3a3a30';c.font='bold 28px serif';c.fillText('夜班醫師制服　1998',18,48);c.font='24px serif';c.fillText('使用人：',18,96);c.fillStyle='#a49a7c';c.fillRect(112,100,220,3);}),.5,.21,-15.50,.66,1.2,H);
      [['夜班人員','一人一塊名牌\n簽到寫全名\n職稱不算'],['跨院天橋','夜間推床過橋\n警衛登記\n人數與姓名'],['評鑑年度','床數三十二\n手冊第三版\n待核']].forEach(([t,b],i)=>w.paper(panel(t,b),1.35,1.01,-14.55+i*1.62,1.72,-4.965,0));
      w.paper(panel('那一年的夜班','合照洗了兩張\n一張在走廊\n一張找不到','#3a2a22'),1.35,1.01,-9.69,1.72,-4.965,0);
      w.put('gallery-seat',s=>{s.rounded(0,.42,0,1.6,.09,.46,.02,0x76543b);for(const x of [-.65,.65])s.box(x,.18,0,.08,.36,.4,0x2c3532);},-8.7,.6);
      w.put('plant-tall-monstera-3',K.plantTall('monstera',3),-7.05,2.8);
    }});
  addWing(zone,{id:'8f_auditorium',name:'舊禮堂',shift:[2.8,-8.9],rect:[-21.8,-11.8,-12.22,-3.72],shared:['south'],
    openings:[{axis:'x',at:-3.61,center:-17.2,width:1.7}],sign:{title:'舊禮堂',width:1.35},floor:'floor',dado:0x5d2f2c,
    lamps:[{x:-18.4,z:-7.8,y:2.8,color:0xffd3a0,power:21,reach:10.5}],tubes:[[-15.6,-7.8,true]],point:[-17.2,1.7,-4.6],
    furnish(w){
      for(const x of [-18.3,-17.2,-16.1,-15.0])for(const z of [-6.35,-10.05])w.put('fold-seats-4',s=>K.foldSeats(s,4),x,z,-H);
      w.put('stage',s=>{
        s.box(0,.17,0,7.2,.34,1.9,0x4c3527);s.box(0,.35,0,7.24,.03,1.96,0x76543b);for(let i=0;i<9;i++)s.box(-3.2+i*.8,.17,.955,.02,.3,.01,0x2c211a);
        for(let i=0;i<44;i++)s.box(-3.55+i*.165,1.75,-.82+.045*Math.sin(i*1.7),.18,2.75,.04,i%2?0x6d2b28:0x7d332d,0,.5*Math.cos(i*1.7));
        s.box(0,3.02,-.72,7.2,.2,.12,0x8a5a2f);
        for(const d of [-1,1])for(let i=0;i<6;i++)s.box(d*(2.95+i*.11),1.75,-.5+.04*Math.sin(i*2),.13,2.75,.05,0x5a2422,0,.4);
      },-20.83,-7.8,H);
      w.put('lectern',K.lectern,-20.45,-9.3,H,{y:.365,solid:false});
      w.paper(words(1024,120,c=>{c.fillStyle='#8d2f25';c.fillRect(0,0,1024,120);c.fillStyle='#ecd9a0';c.font='bold 62px serif';c.textAlign='center';c.fillText('青嶺醫療中心　評鑑說明會',512,82);}),3.6,.42,-21.38,2.5,-7.8,H);
      w.paper(words(520,300,c=>{
        c.fillStyle='#3a3a30';c.font='bold 34px serif';c.fillText('說明會座位表',24,48);
        for(let i=0;i<8;i++){const x=28+(i%4)*120,y=80+Math.floor(i/4)*100;c.strokeStyle='#6d6654';c.lineWidth=3;c.strokeRect(x,y,104,80);c.fillStyle='#b7ab8a';if(i<7)c.fillRect(x+10,y+24,84,30);}
      }),.9,.52,-15.4,1.62,-3.745,P,{name:'Wing_SeatPlan',data:doc('8F_SEATS','看看門邊的座位表','說明會座位表','第一排八個位子。名條全撕了，留下八塊膠痕。',
        '七塊膠痕發黃，貼過很久。\n\n第八塊是白的。那個位子排了，沒有人知道該貼誰。')});
    }});
}

// ---- the bridge and the second campus ------------------------------------------------------------------
function lookout(zone){
  addWing(zone,{id:'bridge_lookout',name:'觀景平台',rect:[28.9,2.42,36.1,7.2],glazed:['south','east','west'],
    openings:[{axis:'x',at:2,center:32.5,width:3.1,height:2.5}],sign:{title:'觀景平台',width:1.35},dado:null,
    lamps:[{x:32.5,z:4.9,y:2.7,color:0xc4dbe6,power:9,reach:7}],tubes:[[31,4.8],[34,4.8]],point:[32.5,1.7,3.3],
    furnish(w){
      w.put('row-lookout',row(4,0x4d6878),31.5,5.0,0);
      w.put('telescope',K.telescope,34.6,6.35,0,{name:'Wing_Telescope',data:doc('BRIDGE_SCOPE','從望遠鏡看出去','望遠鏡',
        '投幣孔塞著一枚舊硬幣，鏡筒卡在同一個角度，轉不動。\n\n鏡頭裡是第一院區的四樓。',
        '一扇一扇數過去，窗簾都拉上了。只有最邊邊那一間沒有窗簾，也沒有燈。\n\n從外面看，看不出裡面有沒有人。')});
      w.put('planter-18',s=>K.planterBox(s,1.8),29.2,4.9,H);w.put('planter-18',s=>K.planterBox(s,1.8),35.8,4.1,-H);
      w.put('lookout-table',s=>{
        s.box(0,.45,0,.56,.9,.4,0x5f7a73);s.box(0,.95,0,1.3,.05,.5,0xb69961,0,0,.35);s.box(0,.975,.01,1.2,.012,.44,0xd8ccaa,0,0,.35);
        for(let i=0;i<7;i++)s.box(-.5+i*.16,.985,-.02,.1,.012,.05+.03*(i%3),[0x4d6878,0x4f7348,0x8d3b30][i%3],0,.3*i,.35);
      },32.7,6.72,P);
    }});
}
function handoverFloor(zone){
  addWing(zone,{id:'s1_shuttle',name:'接駁候車室',rect:[57.2,-5.2,65.78,1.78],openings:[{axis:'z',at:66,center:-3.2,width:1.45}],
    sign:{title:'接駁候車室',width:1.45},dado:0x5b4a3a,lamps:[{x:61.4,z:-1.6,color:0xf1ddb4,power:15,reach:8.5}],tubes:[[59.6,-2.2],[63.4,-2.2]],point:[64.4,1.7,-3.2],
    furnish(w){
      for(const z of [-1.15,.95])for(const x of [59.6,62.3])w.put('row-shuttle',row(4,0x8a5a3a),x,z,P);
      w.put('ticket-booth',s=>K.ticketBooth(s),58.5,-4.72);
      w.paper(words(900,420,c=>{
        c.fillStyle='#17332f';c.fillRect(0,0,900,420);c.fillStyle='#e0cb92';c.font='bold 44px sans-serif';c.fillText('跨院接駁　夜間班次',34,64);c.font='34px sans-serif';
        [['091','20:30','已開'],['092','21:40','已開'],['093','22:50','已開'],['094','23:40','到院'],['095','—','停駛']].forEach((r,i)=>{c.fillStyle=i===3?'#f0b765':'#c9c6a8';r.forEach((t,k)=>c.fillText(t,[50,300,620][k],132+i*58));});
      }),1.9,.89,63.1,1.85,-5.175,0,{glow:true,name:'Wing_Timetable',data:doc('S1_TIMETABLE','看看牆上的班次表','跨院接駁班次表',
        '今晚最後一班是 094，23:40 開。再下一班停駛。',
        '094 那一列後面用鉛筆補了一句：「隨車文件一封。」\n\n要送去哪裡，寫了。要接的人叫什麼名字，沒有寫。')});
      w.put('luggage',K.luggage,64.95,1.25,0);w.put('plant-tall-ivy-1',K.plantTall('ivy',1),57.65,1.3);w.put('bin',K.binSmall,65.45,-1.75);
      window_(w,1.75,1.0,57.225,-1.6,H,1,false);
      w.paper(notice('候車請先登記','姓名、單位、去哪裡。'),.62,.44,65.755,1.65,-.4,-H);
    }});
  addWing(zone,{id:'s1_laundry',name:'洗衣房',rect:[78.22,-7.8,87.2,1.78],openings:[{axis:'z',at:78,center:-2.3,width:1.45}],
    sign:{title:'洗衣房',width:1.35},dado:0x4d6a70,lamps:[{x:82.7,z:-3.2,color:0xd3e4e2,power:16,reach:9}],tubes:[[80.6,-3.2,true],[84.6,-3.2,true]],point:[79.6,1.7,-2.3],
    furnish(w){
      for(const x of [80.0,81.25,82.5,83.75])w.put('washer',K.washer,x,-7.25);
      w.put('ironer',K.ironer,86.7,-5.2,-H);w.put('folding-table',K.foldingTable,83.2,-3.1);
      w.put('coat-rail-8',s=>K.coatRail(s,8),82.4,1.2,0,{name:'Wing_CoatRail',data:doc('S1_COATS','翻看待領的白袍','待領的白袍',
        '洗好的白袍掛了一排，領口縫著布條，布條上只有編號。\n\n洗衣房不認名字，只認編號。拿編號來，就給你衣服。',
        '最後一個衣架是空的。單子上寫：「已領。」\n\n旁邊那一格問「是不是本人」，沒有人填。')});
      
      w.put('stock-shelf-4',s=>K.stockShelf(s,1.5,19),84.4,1.52,P);
      w.put('linen-cart',K.linenCart,79.2,-4.9,H);w.put('linen-cart',K.linenCart,86.6,-2.6,H);
      w.put('sink-unit',s=>K.sinkUnit(s),85.5,-7.52);w.put('stock-shelf',s=>K.stockShelf(s,1.5),78.5,.6,H);
      w.put('pipes-9',s=>K.pipeRun(s,8.8),82.7,-7.6,0,loose);
    }});
}
function laboratory(zone){
  addWing(zone,{id:'s2_lab',name:'檢驗科',rect:[80.22,-4.28,89.4,4.28],openings:[{axis:'z',at:80,center:3.2,width:1.45}],
    sign:{title:'檢驗科',width:1.35},dado:0x5a7480,lamps:[{x:83.6,z:0,color:0xd8e9ea,power:14,reach:8.5},{x:87.6,z:-1.6,color:0xd8e9ea,power:9,reach:5.5}],
    tubes:[[83,1.4],[86.2,1.4],[86.2,-2.4]],point:[82,1.7,2.7],
    furnish(w){
      w.put('lab-bench',s=>K.labBench(s),84.7,-.55);
      for(const [x,z] of [[83.8,.5],[85.5,.5],[84.6,-1.6]])w.put('stool',K.stool,x,z,0,loose);
      w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),82.2,-4.0);w.put('cabinet-glass-3',s=>K.cabinetGlass(s,9),83.9,-4.05);w.put('cabinet-glass-4',s=>K.cabinetGlass(s,13),85.1,-4.05);
      w.put('fume-hood',K.fumeHood,87.2,-3.88);
      w.put('sample-fridge',K.sampleFridge,89.05,-1.9,-H,{name:'Wing_SampleFridge',data:doc('S2_SAMPLE','看看檢體冰箱','檢體冰箱',
        '每一管都貼著姓名。只有中間那一層有一支，貼的是編號：0217。',
        '管子外面捲著一張退件的紙條：「無姓名，無法核對。退回。」\n\n沒有寫退回給誰。')});
      deskWith(w,88.95,1.55,-H);w.put('bench-3',row(3),84.4,3.93,P);w.put('trolley',K.trolley,87.4,3.98,P);
      w.paper(notice('收件須知','姓名、床號、時間。\n缺一項，退件。','#7a2f24'),.72,.51,86.2,1.72,4.255,P);
      w.paper(notice('夜間窗口','按鈴，等一下。'),.62,.44,80.245,1.65,.9,H);
    }});
}
function dayRoom(zone){
  const s5=zone.floor===undefined||zone.floor===5;if(!s5)return;
  addWing(zone,{id:'s5_dayroom',name:'日光室',rect:[84.22,-9.2,92.8,1.78],openings:[{axis:'z',at:84,center:1.0,width:1.3}],
    sign:{title:'日光室',width:1.35},dado:0x6a7350,lamps:[{x:88.6,z:-1.6,color:0xf5dcae,power:16,reach:9},{x:86.1,z:-7.4,color:0xcfe3dd,power:8,reach:4.6}],
    tubes:[[87.2,-1.8],[90.6,-1.8],[86.1,-7.2]],point:[86,1.7,.6],
    furnish(w){
      w.wall(84.22,-5.5,88.3,-5.5,{gap:[85.7,1.2]});w.wall(88.3,-9.2,88.3,-5.5,{gap:[-7.3,1.2]});
      for(const [x,z] of [[86.7,-2.7],[90.7,-3.6],[90.6,.2]])w.put('day-table',K.dayTable,x,z);
      for(const [x,z,yaw] of [[85.65,-2.7,H],[87.8,-2.75,-H],[89.6,-3.6,H],[90.7,-2.55,P],[89.5,.2,H]])w.put('armchair',s=>K.armchair(s),x,z,yaw);
      w.put('armchair-wine',s=>K.armchair(s,0x7a4a3a),90.7,-4.7,0);
      w.paper(sheet(300,'#3a3a30','阿福伯的位子',['請到左邊跟他講話']),.34,.17,90.7,.8,-4.61,0,{pitch:-.12,name:'Wing_ChairNote',data:doc('S5_CHAIR','看看椅背上的紙條','阿福伯的位子',
        '椅墊中間凹下去，坐的人坐了很久。椅背上貼著紙條：「阿福伯的位子。請到左邊跟他講話。」',
        '紙條背面是另一個人的字：「他不是不應，是聽不到。問他叫什麼，要蹲下來問。」\n\n椅子對著門口。他在等他女兒。')});
      for(const [i,z] of [-7.4,-4.6,-1.8,.55].entries())window_(w,2.1,1.2,92.775,z,-H,7+i,i===2);
      w.put('planter-24',s=>K.planterBox(s,2.4),92.5,-2.0,-H);
      w.put('television',K.television,90.5,-8.9);w.put('bench-3',row(3),90.5,-6.75,P);w.put('plant-tall-dracaena-1',K.plantTall('dracaena',1),88.8,-8.7);
      w.asset('plant',84.72,-1.0,0,[.72,.72,.72],.62,.62,1);w.put('bookcase-low',s=>K.bookcase(s,1.8,false,31),87.6,1.58,P);
      // Isolation ante-room: one more door nobody opens.
      w.put('sink-unit',s=>K.sinkUnit(s),84.52,-8.45,H);w.put('gown-rack',K.gownRack,84.27,-7.0,H,loose);w.put('bin',K.binSmall,87.95,-8.9);
      w.put('sealed-door',s=>{
        s.box(0,1.1,0,1.3,2.2,.07,0x8d968d);s.box(0,1.1,.04,1.2,2.1,.01,0x9aa79c);s.box(0,1.62,.05,.42,.5,.012,0x101a19);s.box(.48,1.05,.07,.04,.22,.05,0xb9c2bc);
        for(const r of [-.5,.5])s.box(0,.95,.06,1.5,.1,.012,0xa98a45,r);
      },87.2,-9.15);
      w.paper(notice('隔離室　停用','內無病人。','#7a2f24'),.44,.31,87.2,1.16,-9.088,0);
    }});
}

// ---- the floors that are not on the plan ----------------------------------------------------------------
function mirrorRoom(zone){
  addWing(zone,{id:'6f_mirror',name:'觀察室',rect:[4.17,-7.4,10.9,1.0],openings:[{axis:'z',at:4,center:-3.25,width:1.25,paint:0x3a3029}],
    sign:{title:'觀察室',width:1.35},dado:0x3f3a33,casing:0x3a3029,
    lamps:[{x:5.8,z:-4.2,y:2.5,color:0xd98f6a,power:9,reach:6},{x:9.3,z:-4.2,y:2.5,color:0x8fb3b0,power:9,reach:6}],
    tubes:[[5.8,-1.4],[9.3,-1.4]],tubeColor:0xa68a74,point:[5.4,1.7,-2],
    furnish(w){
      // Both halves are the same room, the second one the wrong way round.
      w.wall(7.53,-7.4,7.53,-6.6);w.window(7.53,-6.6,7.53,-3.2,{sill:.9,head:2.3,tint:false});w.wall(7.53,-3.2,7.53,1.0,{gap:[-.4,1.2]});
      for(const d of [-1,1]){
        const x=v=>7.53+d*v;
        w.put('iron-bed',K.ironBed,x(1.75),-6.35,d>0?0:P);w.put('iv-pole',K.ivPole,x(2.95),-5.55);w.put('monitor-pole',K.monitorPole,x(.38),-7.05,0);
        w.put('chair-'+0x526b67,s=>K.chair(s),x(2.1),-4.75,P,loose);w.put('trolley',K.trolley,x(2.96),d>0?-3.6:-1.5,-d*H);
        w.put('mirror-clock-'+d,s=>{
          s.cylinder(0,2.35,0,.17,.17,.04,0x2c3532,H);s.cylinder(0,2.35,.02,.15,.15,.01,0xc9c2a6,H);
          s.box(.04*d,2.4,.03,.012,.13,.004,0x1d2422,-d*.7);s.box(.03*d,2.33,.03,.016,.09,.004,0x1d2422,-d*2);
        },x(1.75),-7.37,0,loose);
        w.paper(words(300,120,c=>{if(d<0){c.translate(300,0);c.scale(-1,1);}c.fillStyle='#22362b';c.fillRect(0,0,300,120);c.fillStyle='#d8ccaa';c.font='bold 72px sans-serif';c.fillText('409-A',36,86);}),.62,.25,x(1.75),1.75,-7.375,0,{name:'Wing_MirrorPlate'});
      }
      w.paper(words(300,190,c=>{c.fillStyle='#3a3a30';c.font='bold 30px serif';c.fillText('床頭卡',20,42);c.font='28px serif';c.fillText('姓名　不詳男',20,92);c.fillText('核對　',20,140);c.fillStyle='#8d3b30';c.fillText('無',110,140);}),.34,.22,10.345,.64,-6.35,H,{name:'Wing_BedCard',
        data:doc('6F_CARD','看看床尾的卡片','床尾的卡片',
          '窗子另一邊的房間，床、點滴架、椅子，位置全是反的。\n\n這張卡片是正的。姓名：不詳男。核對：無。',
          '回頭看剛才進來的那一半。那張床的床尾，沒有卡片。')});
      w.put('crates',K.crateStack,10.35,.5,0);w.put('stool',K.stool,5.0,.4,0,loose);
    }});
}
function underground(zone){
  addWing(zone,{id:'b1_mortuary',name:'太平間前室',rect:[9.17,-15.2,17.4,-6.2],openings:[{axis:'z',at:9,center:-10.3,width:1.7}],
    sign:{title:'太平間前室',width:1.6},dado:0x4a5a58,lamps:[{x:13.4,z:-10.6,color:0xbfd9d6,power:16,reach:9}],tubes:[[12.2,-10.4,true],[15,-10.4,true]],point:[10.8,1.7,-10.3],
    furnish(w){
      w.put('drawer-wall',s=>K.drawerWall(s,4,2),17.08,-10.5,-H,{name:'Wing_Drawers',data:doc('B1_DRAWERS','看看冰櫃上的名牌','冰櫃上的名牌',
        '冰櫃八格，門都關著。七格插過名牌，字刮掉了。',
        '第八格的名牌是新的，什麼都沒有刻。\n\n登記簿放在旁邊，那一列寫：「身分不明，一名。」後面問「由誰確認」，沒有人填。')});
      w.put('shroud-gurney',K.shroudGurney,13.6,-8.3);w.put('shroud-gurney',K.shroudGurney,13.9,-12.5);
      deskWith(w,10.4,-14.6,0);
      w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),14.2,-14.93);w.put('gown-rack',K.gownRack,12.2,-15.16,0,loose);
      w.put('trolley',K.trolley,16.7,-7.1,-H);w.put('bench-3',row(3),12.4,-6.55,P);w.put('iv-pole',K.ivPole,16.9,-14.6);
      w.put('funeral-wreath-0',s=>wreath(s,0),9.75,-7.5,H,{name:'Wing_Wreath'});w.put('funeral-wreath-1',s=>wreath(s,1),15.6,-6.65,P,{name:'Wing_Wreath'});
      w.put('pipes-8',s=>K.pipeRun(s,8),13.3,-15.0,0,loose);
      w.paper(notice('家屬等候處','認人之前，先坐一下。'),.62,.44,14.2,1.7,-6.225,P);
    }});
  addWing(zone,{id:'b1_garage',name:'救護車庫房',rect:[-19,-16.8,-9.17,-6.6],openings:[{axis:'z',at:-9,center:-11.6,width:2.6,height:2.6}],
    sign:{title:'救護車庫房',width:1.7},dado:null,lamps:[{x:-11.2,z:-13.2,color:0xf0d5a0,power:13,reach:8},{x:-16.6,z:-9.2,color:0xc9dcd8,power:12,reach:8}],
    tubes:[[-11.4,-11.7,true],[-15.6,-14.6],[-15.6,-8.6]],point:[-10.8,1.7,-11.6],
    furnish(w){
      w.put('ambulance',K.ambulance,-14.9,-11.75,H,{name:'Wing_Ambulance'});
      w.paper(words(340,440,c=>{
        c.fillStyle='#76543b';c.fillRect(0,0,340,440);c.fillStyle='#e4dcc3';c.fillRect(18,40,304,382);c.fillStyle='#98a49e';c.fillRect(120,14,100,40);
        c.fillStyle='#3a3a30';c.font='bold 30px sans-serif';c.fillText('上車核對',92,92);c.font='28px sans-serif';c.strokeStyle='#3a3a30';c.lineWidth=3;
        ['手圈','單號','目的地'].forEach((t,i)=>{const y=130+i*62;c.strokeStyle='#3a3a30';c.strokeRect(46,y,30,30);c.fillText(t,100,y+26);c.strokeStyle='#8d3b30';c.lineWidth=6;c.beginPath();c.moveTo(50,y+12);c.lineTo(60,y+26);c.lineTo(86,y-8);c.stroke();c.lineWidth=3;});
      }),.42,.54,-14.10,1.09,-10.812,0,{name:'Wing_CheckBoard',data:doc('B1_CHECKLIST','看看掛在車身上的核對板','上車核對',
        '手圈，打勾。單號，打勾。目的地，打勾。\n\n三個勾都一筆帶過，寫得很快。',
        '板子就這三格。\n\n沒有一格問：他叫什麼名字。')});
      w.put('shutter-36',s=>K.shutter(s,3.6),-18.93,-11.75,H,loose);
      w.put('tool-bench',K.toolBench,-14.4,-16.42);w.put('tyres',K.tyres,-18.4,-15.4);w.put('tyres',K.tyres,-17.5,-16.35);
      w.put('stock-shelf-2',s=>K.stockShelf(s,2.0,8),-11.6,-16.5);w.put('crates',K.crateStack,-9.75,-15.6,0);
      w.put('cabinet-panel',s=>K.cabinetPanel(s),-15.4,-6.85,P);w.put('stock-shelf',s=>K.stockShelf(s,1.5),-12.8,-6.88,P);w.put('crates',K.crateStack,-10.6,-7.0,P);
      w.put('floor-bay',s=>{for(const z of [-1.35,1.35])s.box(0,.005,z,5.6,.006,.1,0xa98a45);for(let i=0;i<7;i++)s.box(3.2,.005,-1.2+i*.4,.5,.006,.12,0xa98a45,0,.7);},-14.9,-11.75,0,loose);
    }});
}
function boilerRoom(zone){
  addWing(zone,{id:'b2_boiler',name:'舊鍋爐房',rect:[-15.8,-7.8,-5.17,1.8],openings:[{axis:'z',at:-5,center:-1.25,width:1.2}],
    sign:{title:'舊鍋爐房',width:1.35},dado:null,lamps:[{x:-11.6,z:-.9,y:1.6,color:0xff8f48,power:12,reach:8},{x:-7.6,z:-3.4,color:0xc7ccb4,power:11,reach:8}],
    tubes:[[-7.6,-2.2,true]],point:[-6.8,1.7,-1.25],
    furnish(w){
      for(const x of [-13.4,-10.7])w.put('boiler',K.boiler,x,-4.6);
      w.put('pipes-10',s=>K.pipeRun(s,10.4),-10.5,-7.55,0,loose);
      w.put('cabinet-panel',s=>K.cabinetPanel(s),-15.52,.2,H);w.put('tool-bench',K.toolBench,-12.0,1.42,P);
      w.put('repair-slips',s=>{
        s.box(0,.012,0,.3,.02,.4,0x76543b);for(let i=0;i<4;i++)s.box(.01*i,.026+i*.007,.01*i,.25,.005,.34,i%2?0xd9d8c9:0xd8ccaa,0,.06*i-.08);
        for(let i=0;i<6;i++)s.box(.03,.052,-.08+i*.04,.16,.002,.007,0x4a4a40,0,.1);s.box(.09,.053,.14,.07,.002,.05,0x8d3b30,0,.3);s.box(.3,.03,.02,.05,.04,.36,0x7a4a31,0,.35);
      },-12.75,1.22,P,{y:.9,solid:false,name:'Wing_RepairSlips',data:doc('B2_SLIPS','看看工作台上的報修單','四張報修單',
        '同一件事，寫了四次。日期一次比一次近，字一次比一次大。',
        '每一張的收件欄都蓋著同一個章：「已閱」。\n\n第四張背面寫：「我不是要你們看，是要你們來。」')});
      w.put('coal',s=>{for(let i=0;i<46;i++){const a=i*2.4,r=.09*Math.sqrt(i);s.box(Math.sin(a)*r,.08+Math.max(0,.34-r*.55),Math.cos(a)*r,.2,.17,.18,i%3?0x171816:0x242523,a,a*.7);}},-8.3,-6.6);
      w.put('shovel',s=>{s.box(0,.75,0,.035,1.3,.035,0x76543b,.12);s.box(.08,.14,0,.26,.3,.03,0x7f8a85,.12);},-7.2,-7.6,0,loose);
      w.put('crates',K.crateStack,-6.0,-5.4,0);w.put('stool',K.stool,-9.1,-.6,0,loose);w.put('pump',K.pump,-8.3,1.35,P);
      w.paper(notice('鍋爐停用','管線未拆。勿開。','#7a2f24'),.62,.44,-5.195,1.65,-3.4,-H);
    }});
}
function waterRoom(zone){
  addWing(zone,{id:'annex_water',name:'水塔機房',rect:[6.13,-8.8,13.9,1.8],openings:[{axis:'z',at:6,center:-2.0,width:1.35}],
    sign:{title:'水塔機房',width:1.4},dado:null,lamps:[{x:9.2,z:-3.2,color:0xbfdadb,power:15,reach:9}],tubes:[[8.6,-3.2,true]],point:[7.4,1.7,-2.0],
    furnish(w){
      w.put('water-tank',K.waterTank,12.5,-6.9,-H);w.put('water-tank',K.waterTank,12.5,-.1,-H);
      w.put('pump',K.pump,9.6,-7.8);w.put('pump',K.pump,9.6,-5.6);
      w.put('pipes-76',s=>K.pipeRun(s,7.6),10,-8.55,0,loose);w.put('cabinet-panel',s=>K.cabinetPanel(s),13.6,-3.5,-H);
      deskWith(w,8.3,1.38,P);
      w.put('level-log',s=>{
        s.box(0,.015,0,.34,.026,.44,0x2c3f4e);s.box(0,.034,0,.3,.014,.4,0xd9d8c9);for(let i=0;i<9;i++)s.box(-.02,.043,-.15+i*.036,.22,.002,.007,0x5a5a4c);s.box(.12,.05,.1,.012,.012,.16,0x8d3b30,0,.5);
      },7.98,1.3,P,{y:.79,solid:false,name:'Wing_LevelLog',data:doc('ANNEX_LOG','看看水位紀錄','水位紀錄',
        '每天抄一次水位，一天一行，抄的人換過好幾個。抄到十月十二日。',
        '下一行也是十月十二日。再下一行，還是。\n\n水位每一行都不一樣，日期沒有動過。')});
      w.put('stock-shelf',s=>K.stockShelf(s,1.5),6.42,-6.6,H);w.put('crates',K.crateStack,6.65,1.0,0);
      w.paper(notice('水錶每日抄錄','抄的人簽全名。'),.62,.44,6.155,1.65,.2,H);
    }});
}

const floors={
  first_campus_1f:zone=>{
    installLobbyWings(zone);groundClinics(zone);kitchen(zone);musalla(zone);
    // The check-up room is lent the prayer room's candle side: nobody sees both from inside.
    (zone.loans??=[]).push({rect:[18.2,0,25.8,7.7],bias:0,borrowed:[{from:'1f_prayer',nth:1,home:null,here:{position:new THREE.Vector3(21.2,3.1,4),color:new THREE.Color(0xdfe9d8),power:17,reach:9}}]});
  },first_campus_2f:zone=>{radiology(zone);upperClinics(zone);waitingRoom(zone);emergencyHall(zone);},first_campus_3f:zone=>{teachingFloor(zone);adminHall(zone);},first_campus_4f:zone=>{therapy(zone);therapyRooms(zone);},first_campus_5f:fifthFloor,first_campus_7f:seventhFloor,first_campus_8f:zone=>{gallery(zone);roofGarden(zone);galleryHall(zone);},skybridge:lookout,
  second_campus_1f:zone=>{handoverFloor(zone);salon(zone);court(zone);},second_campus_2f:laboratory,second_campus_5f:dayRoom,second_campus_std:dayRoom,
  phantom_6f:mirrorRoom,b1_dispatch_hub:underground,b2_archive:boilerRoom,ward_service_annex:waterRoom
};

/** Adds the new rooms of one floor. Call once, after the floor and its fixed
 * furniture stand and before the walls are papered. */
export function installFloorWings(zone,zoneId){floors[zoneId]?.(zone);installDispensers(zone,zoneId);installMoments(zone,zoneId);zoneParts(zone);}
