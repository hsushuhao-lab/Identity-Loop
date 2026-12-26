// UpperRooms.js - the rooms of the fifth and the seventh floor of the first campus, round the corridor the
// fourth floor has (world/zones/FirstCampusUpper.js). Theatres and dialysis below, the residents' quarters
// above. Furniture from UpperKit.js and WingKit.js; what can be read is in story/UpperFloors.js.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {addModel} from './NightFurnishings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import {viewer,steriliser,dressing} from './ClinicKit.js';
import {kettle} from './ActivityKit.js';
import {sky} from './ActivityRooms.js';
import {BED_SIGNS,FIND_BY_ID,UPPER_TEXT} from '../story/UpperFloors.js';

const H=Math.PI/2,P=Math.PI,{words}=K,loose={solid:false};
const seat=(n,tone)=>s=>K.seatRow(s,n,tone);
const nightPane=seed=>words(512,340,c=>{const g=c.createLinearGradient(0,0,0,340);g?.addColorStop?.(0,'#0b1722');g?.addColorStop?.(1,'#1d3540');c.fillStyle=g||'#12232d';c.fillRect(0,0,512,340);for(let i=0;i<40;i++){c.fillStyle='#b9cfd066';c.fillRect(i*97%512,(i*53+seed*29)%180,2,2);}c.fillStyle='#0a1619';c.beginPath();c.moveTo(0,340);for(let x=0;x<=512;x+=8)c.lineTo(x,232+20*Math.sin(x*.017+seed)+9*Math.sin(x*.05+seed*2));c.lineTo(512,340);c.fill();c.fillStyle='#0c1417';c.fillRect(250,0,12,340);});
const read=id=>({id:'UPPER_'+id.toUpperCase(),type:'upper_find',find:id,label:FIND_BY_ID[id].label});
const board=(title,sub,ink='#284640')=>words(420,200,c=>{
  c.fillStyle=ink;c.fillRect(0,0,420,74);c.fillStyle='#efe6cb';c.font='bold 36px sans-serif';c.fillText(title,22,51,380);
  c.fillStyle='#3a3a30';c.font='27px sans-serif';sub.split('\n').forEach((line,i)=>c.fillText(line,22,118+i*42,380));
});
/** Furniture in the corridor and in the box: no room of its own to stand in. */
function stand(zone,kind,build,x,z,yaw=0,{y=0,solid=true,data,name}={}){
  const model=addModel(zone.zoneGroup,'upper-'+kind,build);model.name=name||'Upper_'+kind;model.position.set(x,y,z);model.rotation.y=yaw;model.updateWorldMatrix(true,false);
  if(solid){const box=new THREE.Box3().setFromObject(model);box.min.y=Math.max(0,box.min.y);zone.colliders.push(box);}
  if(data){model.userData={interactable:true,...data};zone.interactables.push(model);}
  return model;
}
function hang(zone,map,w,h,x,y,z,yaw=0,{data,name='Upper_Sheet'}={}){
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.86}));sheet.name=name;sheet.position.set(x,y,z);sheet.rotation.y=yaw;zone.zoneGroup.add(sheet);
  if(data){sheet.userData={interactable:true,...data};zone.interactables.push(sheet);}
  return sheet;
}
const plate=(text,w=.30,h=.13)=>[words(300,130,c=>{c.fillStyle='#17403b';c.fillRect(0,0,300,130);c.fillStyle='#ede4c6';c.font='bold 66px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,150,68,280);}),w,h];

// ---- fifth floor -------------------------------------------------------------------------------------
const whiteboard=(title,rows,ink)=>written(900,560,(c,w,h)=>{
  c.fillStyle='#d9dcd2';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=`rgba(90,104,100,${.03+.03*(i%3)})`;c.fillRect(i*137%w,i*i*31%h,60+i*7%160,6+i%9);}
  c.fillStyle=ink;c.fillRect(0,0,w,86);pen(c,title,34,60,44,'#efe6cb');
  rows.forEach(([a,b,off],i)=>{const y=142+i*46;pen(c,a,40,y,30,'#2b3a4a');pen(c,b,170,y,30,off?'#8d3b30':'#26332d');if(off==='cut'){c.strokeStyle='#8d3b30';c.lineWidth=4;c.beginPath();c.moveTo(36,y-10);c.lineTo(w-60,y-16);c.stroke();}c.strokeStyle='rgba(60,72,68,.28)';c.lineWidth=2;c.beginPath();c.moveTo(30,y+13);c.lineTo(w-30,y+13);c.stroke();});
});
const running=()=>words(360,180,c=>{c.fillStyle='#0e3a33';c.fillRect(0,0,360,180);c.fillStyle='#9ff0c4';c.font='bold 44px monospace';c.fillText('05',20,54);c.font='bold 30px monospace';c.fillText('RUN',250,50);c.strokeStyle='#9ff0c4';c.lineWidth=5;c.beginPath();c.moveTo(16,122);for(let x=16;x<346;x+=6)c.lineTo(x,122-(x%84<18?34*Math.sin(x%84/18*Math.PI):0));c.stroke();c.fillStyle='#e8c25a';c.font='bold 26px monospace';c.fillText('00:00',20,162);});
export function theatreFloor(zone){
  addWing(zone,{id:'5f_dialysis',name:'洗腎室',rect:[7.11,-16.2,14.9,-.11],shared:['west'],height:3.2,dado:0x4d6878,
    openings:[{axis:'z',at:7,center:-3,width:1.6},{axis:'z',at:7,center:-12,width:1.6,sign:{title:'洗腎室',width:1.35}}],sign:{title:'洗腎室',width:1.35},point:[9.4,1.7,-3],
    lamps:[{x:11.2,z:-4.2,color:0xd6e6e2,power:14,reach:9},{x:11.2,z:-11.6,color:0xe9e2c8,power:14,reach:9}],tubes:[[10.4,-3.4],[10.4,-8.2],[10.4,-13]],
    furnish(w){
      const places=[[13.95,-1.55,-H],[13.95,-3.9,-H],[13.95,-6.25,-H],[13.95,-8.6,-H],[13.95,-10.95,-H],[13.95,-13.3,-H],[8.02,-6.35,H],[8.02,-8.75,H]];
      places.forEach(([x,z,yaw],i)=>{
        const child=i===4,side=yaw<0?1:-1;
        w.put(child?'dialysis-chair-small':'dialysis-chair-'+i%2,U.dialysisChair([0x5a4a42,0x4b5a54][i%2],child),x-(yaw<0?.10:-.10),z,yaw,child?{name:'Upper_FifthChair',data:read('chair')}:{});
        w.put(child?'dialysis-machine-on':'dialysis-machine',U.dialysisMachine(child),x+(yaw<0?.45:-.45),z+side*.92,yaw);
        w.paper(...plate(String(i+1),.30,.15),yaw<0?14.885:7.125,2.05,z,yaw);
        if(child)w.paper(running(),.36,.18,x+.45-.142,1.56,z+.92,yaw,{glow:true,name:'Upper_FifthScreen'});
      });
      w.put('desk-nurse',s=>K.desk(s,1.4),10.6,-15.75);w.put('desk-set',K.deskSet,10.6,-15.75,0,{y:.775,solid:false});w.put('chair',K.chair,10.6,-15.02,P);
      w.paper(whiteboard('洗腎室　一、三、五　夜班',[['1','林○○　✓'],['2','高○○　✓'],['3','吳○○　✓'],['4','蔡○○　✓'],['5','小朋友（爸爸在院內）　✓　20:00 下機','late'],['6','鄭○○　✓'],['7','王○○　✓'],['8','何○○　✓']],'#4d6878'),1.62,1.0,8.55,1.62,-16.185,0,{name:'Upper_DialysisBoard',data:read('board')});
      w.put('scale',s=>{s.of('metal');s.rounded(0,.045,0,.62,.09,.62,.02,0x59645d);s.of('rubber');s.box(0,.093,0,.54,.008,.54,0x23292a);s.of('metal');s.box(0,.72,-.30,.05,1.30,.05,0xa9b1ab);s.rounded(0,1.40,-.28,.28,.18,.08,.02,0x3b4744);s.box(0,1.41,-.238,.18,.08,.004,0x8fae9c);s.of();},7.62,-10.25,H);
      w.put('trolley-dressing',dressing,8.0,-13.95,H);w.put('row-family',seat(3,0x4d6878),8.0,-1.0,P);w.put('bin',K.binSmall,12.5,-.45);
    }});
  addWing(zone,{id:'5f_water',name:'水處理室',parent:'5f_dialysis',rect:[9.2,-21.6,14.9,-16.42],shared:['south'],openings:[{axis:'x',at:-16.31,center:13.0,width:1.35}],sign:{title:'水處理室',width:1.4},dado:null,
    lamps:[{x:12.2,z:-18.8,color:0xbfdadb,power:12,reach:7}],borrow:['5f_or1'],tubes:[[12.2,-18.8,true]],point:[13,1.7,-17.4],
    furnish(w){
      w.put('osmosis',U.osmosis,11.9,-21.15);w.put('osmosis',U.osmosis,9.72,-18.9,H);w.put('pipes-5',s=>K.pipeRun(s,5.4),12.05,-21.42,0,loose);w.put('pump',K.pump,14.3,-20.2,-H);
      w.put('standby-socket',s=>{
        s.of('paint');s.rounded(0,0,.03,.46,.62,.06,.02,0x59645d);s.rounded(0,.12,.075,.24,.24,.05,.02,0x6a4c86);s.of('rubber');s.cylinder(0,.12,.115,.075,.075,.05,0x23292a,H);s.tube([[0,.11,.14],[.02,-.02,.24],[.10,-.34,.20],[.16,-.96,.10],[.40,-1.28,.10]],.017,0x23292a,22);
        s.of('lamp');s.cylinder(.15,-.16,.065,.022,.022,.02,0xb58ae0,H);s.of('plain');s.box(-.09,-.20,.066,.20,.15,.006,0xd8ccaa,-.05);for(let i=0;i<4;i++)s.box(-.09,-.155-i*.026,.071,.15-.02*(i%2),.006,.002,0x3a3a30,-.05);s.tube([[-.09,-.12,.07],[-.05,-.02,.09],[-.02,.02,.10]],.003,0x8d8468,6);s.of();
      },14.86,-17.75,-H,{y:1.42,solid:false,name:'Upper_StandbySocket',data:read('tag')});
      w.put('salt',s=>{for(let i=0;i<5;i++){s.of('cloth');s.rounded((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3),.44,.19,.56,.07,i%2?0xb9b7a6:0xa9aa98);s.of('plain');s.box((i%2)*.42-.2,.12+Math.floor(i/2)*.19,.03*(i%3)+.282,.22,.08,.002,0x4d6878);}s.of();},9.75,-21.0,H);
    }});
  addWing(zone,{id:'5f_or1',name:'第一手術室',rect:[-14.6,-6.9,-8.11,-.11],shared:['east'],openings:[{axis:'z',at:-8,center:-3,width:1.6}],sign:{title:'第一手術室',width:1.6},dado:0x4d6a5a,point:[-9.4,1.7,-3],
    lamps:[{x:-11.5,z:-3.6,y:2.0,color:0xf2ecd2,power:15,reach:6.5}],tubes:[[-13.2,-1.6],[-9.6,-5.6]],
    furnish(w){
      w.put('or-table',U.orTable,-11.5,-3.6);w.put('or-lamp',U.orLamp,-11.5,-3.6,0,{...loose,name:'Upper_TheatreLamp'});w.put('anaesthesia',U.anaesthesia,-13.75,-4.1,H*.8);
      w.put('instrument-table',U.instrumentTable,-11.2,-5.75);w.put('stool',K.stool,-12.6,-5.7,0,loose);w.put('iv',K.ivPole,-12.45,-2.35,0,loose);
      w.put('viewer-86',viewer(.86),-11.4,-.17,P,{y:1.62,solid:false});w.put('cabinet-glass',s=>K.cabinetGlass(s,2),-13.4,-.42,P);
      w.paper(words(330,460,c=>{aged(c,330,460,'#d3cbb0');pen(c,'術前核對單',165,56,34,'#2b2a26',{align:'center'});for(let i=0;i<3;i++){c.strokeStyle='#4a4a40';c.lineWidth=3;c.strokeRect(28,112+i*92,24,24);c.fillStyle='#6d6654';c.fillRect(66,120+i*92,220-i*28,5);c.fillRect(66,138+i*92,170,3);}c.strokeStyle='#8d3b30';c.lineWidth=4;c.strokeRect(60,100,240,48);}),.34,.47,-9.35,1.5,-.125,P,{name:'Upper_CheckSheet',data:read('check')});
      w.put('buckets',s=>{for(const x of [-.32,.32]){s.of('metal');s.lathe(x,.10,0,[[0,0],[.13,0],[.17,.26],[.18,.27],[.16,.26]],0xa9b1ab,undefined,18);s.ring(x,.08,0,.17,.012,0x59645d,H);}s.of();},-9.9,-5.95,0,loose);
    }});
  addWing(zone,{id:'5f_scrub',name:'刷手準備區',rect:[-14.6,-11.6,-8.11,-7.12],shared:['east'],openings:[{axis:'z',at:-8,center:-9.4,width:1.6}],sign:{title:'刷手準備區',width:1.6},dado:0x4d6a5a,point:[-9.4,1.7,-9.4],
    lamps:[{x:-11.4,z:-9.4,color:0xdfe8d8,power:11,reach:7}],borrow:['5f_dialysis'],tubes:[[-11.4,-9.4]],
    furnish(w){
      w.put('scrub-trough',s=>U.scrubTrough(s,2.7),-14.32,-9.35,H);w.put('gown-hooks',U.gownHooks,-11.2,-7.2,P,loose);w.put('sterile-shelf',U.sterileShelf,-11.9,-11.3);w.put('sterile-shelf',U.sterileShelf,-10.2,-11.3);
      w.put('low-seat',s=>{s.of('wood');s.rounded(0,.42,0,1.5,.05,.36,.012,0x76543b);for(const x of [-.6,.6])s.box(x,.20,0,.06,.40,.30,0x4a3528);s.of();},-13.1,-7.42,P);
      w.paper(board('刷手三分鐘','先看時鐘，再開水。\n念出病人的名字。'),.74,.35,-14.585,2.24,-11.0,H);
    }});
  addWing(zone,{id:'5f_or2',name:'第二手術室',rect:[-14.6,-18.9,-8.11,-11.82],shared:['east'],openings:[{axis:'z',at:-8,center:-13.4,width:1.6}],sign:{title:'第二手術室',width:1.6},dado:0x4d6a5a,point:[-9.4,1.7,-13.4],
    lamps:[{x:-11.6,z:-15.2,y:2.0,color:0xe8e4cc,power:10,reach:6.5}],tubes:[[-9.6,-17.4]],
    furnish(w){
      w.put('or-table',U.orTable,-11.6,-15.4);w.put('or-lamp',U.orLamp,-11.6,-15.4,0,loose);w.put('anaesthesia',U.anaesthesia,-13.85,-15.9,H*.8);w.put('instrument-table',U.instrumentTable,-11.3,-17.75);
      w.put('crates',K.crateStack,-14.1,-18.4,0);w.put('screen-gown',s=>K.gownRack(s),-9.1,-18.35);w.put('cabinet-glass-3',s=>K.cabinetGlass(s,3),-13.4,-12.13,P);
    }});
  addWing(zone,{id:'5f_recovery',name:'恢復室',rect:[-7.89,-21.6,1.9,-16.11],shared:['south'],openings:[{axis:'x',at:-16,center:-.5,width:1.6}],sign:{title:'恢復室',width:1.35},dado:0x4f6b60,point:[-.5,1.7,-17.4],
    lamps:[{x:-3.2,z:-18.8,color:0xe6e4cc,power:13,reach:8.5}],tubes:[[-5,-18.8],[-1,-18.8]],
    furnish(w){
      for(const [i,x] of [-6.75,-4.3,-1.85].entries()){w.put('cot-'+i%2,s=>K.cot(s,[0x8c9c94,0x7f9a88][i%2]),x,-20.45,H);w.put('monitor-pole',K.monitorPole,x+.85,-21.1,0,loose);w.put('iv',K.ivPole,x-.80,-21.15,0,loose);if(i<2)w.put('curtain-recovery',s=>K.curtain(s,1.1,2.3),x+1.22,-20.45,H,loose);}
      w.put('stock-shelf',s=>K.stockShelf(s,1.5),1.60,-20.4,-H);w.put('row-wait',seat(3,0x4f6b60),-5.6,-16.55,P);
      w.paper(board('醒來先問一句','「您叫什麼名字？」\n答得出來，才送回病房。'),.86,.41,-3.1,1.72,-16.125,P);
    }});
  addWing(zone,{id:'5f_sterile',name:'器械室',rect:[2.12,-21.6,6.9,-16.11],shared:['south'],openings:[{axis:'x',at:-16,center:4.5,width:1.4}],sign:{title:'器械室',width:1.35},dado:0x4f6b60,point:[4.5,1.7,-17.4],
    lamps:[{x:4.5,z:-18.8,color:0xdfe8d8,power:11,reach:7}],borrow:['5f_or2'],tubes:[[4.5,-18.8,true]],
    furnish(w){
      w.put('steriliser',steriliser,3.1,-21.2);w.put('steel-table',s=>K.steelTable(s,2.0,.8),5.55,-21.1);w.put('sterile-shelf',U.sterileShelf,6.62,-18.6,-H);w.put('sterile-shelf',U.sterileShelf,2.42,-18.4,H);w.put('kettle',kettle,5.1,-21.05,0,{y:.9,solid:false,scale:.55});
    }});
  hang(zone,whiteboard('手術排程　10/12　夜間',[['19:10','第二室　疝氣　完成'],['20:30','第一室　灼傷清創　不詳男','cut'],['','取消：同意書無姓名','late']],'#4d6a5a'),1.5,.93,-7.872,1.62,-6.35,H,{name:'Upper_TheatreSchedule',data:read('schedule')});
  stand(zone,'gurney-5',s=>K.cot(s,0x7f9a88),6.45,-8.2,H);stand(zone,'linen-cart-5',s=>K.linenCart(s),-7.45,-15.35,H);
  stand(zone,'row-lobby-5',seat(4,0x4d6878),9.6,.42);stand(zone,'plant-lobby-5',K.plantTall('money',4),11.5,1.35);
}

// ---- seventh floor -----------------------------------------------------------------------------------
const mirror=(w,h)=>words(w,h,c=>{const g=c.createLinearGradient(0,0,w,h);g?.addColorStop?.(0,'#3a4a4a');g?.addColorStop?.(.5,'#5b6d6a');g?.addColorStop?.(1,'#222e2f');c.fillStyle=g||'#46585a';c.fillRect(0,0,w,h);c.fillStyle='rgba(210,224,216,.07)';c.beginPath();c.moveTo(w*.1,0);c.lineTo(w*.4,0);c.lineTo(w*.15,h);c.lineTo(0,h);c.fill();for(let i=0;i<40;i++){c.fillStyle='rgba(24,26,22,.30)';c.beginPath();c.arc(i*61%w,(i%5?h-4-(i*7)%22:i*i*17%h),1+i%4,0,7);c.fill();}});
const rules=()=>written(420,560,(c,w,h)=>{
  aged(c,w,h,'#d8cda8');pen(c,'703　寢室公約',w/2,70,40,'#3a2f22',{align:'center'});
  for(let i=0;i<4;i++){pen(c,['一','二','三','四'][i],40,142+i*86,30,'#3a2f22');c.fillStyle='rgba(58,47,34,.62)';for(let k=0;k<2;k++)c.fillRect(88,130+i*86+k*24,280-(i*37+k*61)%110,6);}
  for(let i=0;i<4;i++){c.save?.();c.translate?.(86+i*84,506);c.rotate?.(.2*(i-1));c.strokeStyle='rgba(150,48,38,.72)';c.lineWidth=3;for(let r=4;r<24;r+=5){c.beginPath();c.ellipse(0,0,r*.72,r,0,0,7);c.stroke();}c.restore?.();}
});
const blacked=()=>written(1400,520,(c,w,h)=>{
  c.fillStyle='#0d100f';c.fillRect(0,0,w,h);for(let i=0;i<220;i++){c.fillStyle=`rgba(${60+i%30},${66+i%26},${60+i%22},.10)`;c.fillRect(i*173%w,i*97%h,30+i*13%170,10+i%16);}
  // Scraped with a finger nail, at the height of the eyes.
  const g=c.createRadialGradient(700,214,4,700,214,46);g?.addColorStop?.(0,'#d9a866');g?.addColorStop?.(.6,'#8a5b34');g?.addColorStop?.(1,'#0d100f');c.fillStyle=g||'#a87444';c.beginPath();c.ellipse(700,214,44,30,.12,0,7);c.fill();
  c.strokeStyle='#c99a5e';c.lineWidth=3;for(let i=0;i<13;i++){c.beginPath();c.moveTo(664+i*6,196+(i*7)%34);c.lineTo(676+i*6,226-(i*5)%26);c.stroke();}
});
export function residentsFloor(zone){
  addWing(zone,{id:'7f_dorm',name:'703 寢室',rect:[-14.2,-18.5,-8.11,-11.82],shared:['east'],openings:[{axis:'z',at:-8,center:-13.4,width:1.6}],sign:{title:'703 寢室',width:1.45},dado:0x6b5a45,casing:0x4a3528,point:[-9.4,1.7,-13.4],
    lamps:[{x:-11.4,z:-15.4,color:0xffdcaa,power:19,reach:10,y:2.6}],tubes:[[-11.4,-15.8,true]],
    furnish(w){
      // Head ends at the walls: by the door, under the window, in the corner, furthest in.
      w.put('dorm-rug',s=>{s.of('cloth');s.box(0,.008,0,2.7,.014,1.9,0x5d4034);s.box(0,.010,0,2.5,.013,1.7,0x6d4c3c);for(const x of [-1,1])for(let i=0;i<9;i++)s.box(x*1.38,.006,-.84+i*.21,.07,.006,.03,0x8a6d4b);s.of();},-11.2,-15.2,0,{solid:false,name:'Upper_Rug_floor'});
      w.put('dorm-bed-made',U.dormBed(0x51605a,true),-8.64,-15.95,H,{name:'Upper_Bed_ZHANG',data:bed('ZHANG')});
      w.put('dorm-bed-1',U.dormBed(0x5a4a42),-13.1,-12.4,0,{name:'Upper_Bed_LI',data:bed('LI')});
      w.put('dorm-bed-2',U.dormBed(0x3f4f5a),-13.1,-17.98,0,{name:'Upper_Bed_ZHOU',data:bed('ZHOU')});
      w.put('dorm-bed-3',U.dormBed(0x5a5440),-10.35,-17.98,P,{name:'Upper_Bed_CHEN',data:bed('CHEN')});
      w.put('dorm-desk-0',U.dormDesk(0),-8.42,-17.55,-H);w.put('dorm-desk-1',U.dormDesk(1),-13.9,-13.6,H);w.put('dorm-desk-2',U.dormDesk(2),-13.9,-16.7,H);w.put('dorm-desk-3',U.dormDesk(3),-11.75,-18.2);
      w.put('dorm-lockers',U.dormLockers,-10.95,-12.08,P);w.put('slippers',U.slippers,-10.95,-12.6,0,loose);
      w.paper(nightPane(3),1.02,1.0,-14.185,1.72,-15.14,H);w.put('curtain-dorm',s=>{s.of('wood');s.box(0,2.34,.05,2.1,.05,.06,0x4a3528);for(const x of [-.80,.80])s.box(x*.67,1.72,.012,.05,1.06,.03,0x4a3528);for(const y of [1.195,2.245])s.box(0,y,.012,1.12,.05,.03,0x4a3528);s.of();s.drape(-.80,2.31,.06,.42,.62,4,.040,0x6a5a48);s.drape(.82,2.31,.06,.42,.62,4,.040,0x6a5a48);},-14.17,-15.15,H,loose);
      w.put('photo-line',s=>{s.of('rubber');s.tube([[-1.0,0,0],[-.3,-.05,.01],[.4,-.05,.01],[1.0,0,0]],.003,0xaeb2a6,12);for(let i=0;i<4;i++){const x=-.80+i*.36;s.of('plain');s.box(x,-.13,.012,.16,.12,.003,0xd8d2bd,.05*(i%3-1));s.box(x,-.125,.015,.135,.085,.002,[0x4b5a5a,0x5f5a4c,0x39484c,0x55605a][i],.05*(i%3-1));s.of('wood');s.box(x,-.055,.012,.014,.045,.012,0x8a6d4b);}s.of('wood');s.box(.72,-.045,.012,.014,.045,.012,0x8a6d4b);s.of();},-13.1,-18.47,0,{y:1.62,solid:false});
      w.paper(written(420,240,(c,W,Y)=>{aged(c,W,Y,'#e2dcc6');c.strokeStyle='#23303a';c.lineWidth=9;for(let i=0;i<6;i++){const x=54+i*62;c.beginPath();c.moveTo(x,66);c.lineTo(x,172);c.moveTo(x-22,94+i%3*18);c.lineTo(x+24,94+i%3*18);c.moveTo(x-22,150);c.lineTo(x+24,150);c.stroke();}}),.50,.29,-14.185,1.52,-12.45,H);
      w.paper(rules(),.42,.56,-8.125,1.52,-14.72,-H,{name:'Upper_Rules',data:read('rules')});
      w.put('card-stand',s=>{s.of('wood');s.rounded(0,.70,0,.46,.03,.32,.010,0x76543b);for(const x of [-.19,.19])for(const z of [-.12,.12])s.box(x,.34,z,.035,.68,.035,0x4a3528);s.of('metal');s.box(0,.755,0,.30,.075,.20,0x59645d);s.shell(0,.79,-.10,[[0,0],[.02,.19],[.005,.195],[-.012,.005]],.30,0x6b7770);s.of('plain');for(let i=0;i<4;i++)s.box(-.10+i*.066,.798,0,.055,.010,.15,0xe2dcc6,0,.05*(i-1));s.of();},-8.42,-12.18,-H,{name:'Upper_CardBox',data:{id:'UPPER_CARDS',type:'upper_cards',label:UPPER_TEXT.box.label}});
    }});
  addWing(zone,{id:'7f_wash',name:'盥洗室',rect:[-13.6,-11.6,-8.11,-7.12],shared:['east'],openings:[{axis:'z',at:-8,center:-9.4,width:1.4}],sign:{title:'盥洗室',width:1.35},dado:0x5f7a73,point:[-9.4,1.7,-9.4],
    lamps:[{x:-11,z:-9.4,color:0xd6e6e2,power:12,reach:7}],borrow:['7f_study'],tubes:[[-11,-9.4]],
    furnish(w){
      w.put('sink-unit-3',s=>K.sinkUnit(s,2.4),-11.4,-11.3);w.paper(mirror(640,240),2.3,.62,-11.4,1.82,-11.585,0,{name:'Upper_Mirror'});
      w.put('tooth-cups',s=>{for(let i=0;i<4;i++){const x=-.66+i*.44;s.of('plain');s.lathe(x,0,0,[[.03,0],[.036,.09],[.032,.09],[.028,.01]],[0xc9c3b0,0x7f9a88,0x8fae9c,0xb9a58c][i],undefined,12);s.box(x+.012,.10,0,.010,.15,.010,[0x7d3b31,0x2f4c6b,0x8f7a45,0x3f5a53][i],-.18);}s.of();},-11.4,-11.42,0,{y:.90,solid:false});
      for(const x of [-12.9,-11.6])w.wall(x+.65,-8.32,x+.65,-7.12,{tall:2.0,thick:.06});
      w.put('shower-curtain',s=>K.curtain(s,.9,1.2,0xa9b8b0),-12.92,-8.34,0,loose);w.put('shower-curtain',s=>K.curtain(s,.9,1.2,0xa9b8b0),-11.62,-8.34,0,loose);w.put('bin',K.binSmall,-9.6,-11.25);
    }});
  addWing(zone,{id:'7f_laundry',name:'洗衣間',rect:[-13.6,-6.9,-8.11,-.11],shared:['east'],openings:[{axis:'z',at:-8,center:-3,width:1.5}],sign:{title:'洗衣間',width:1.35},dado:0x5f6a60,point:[-9.4,1.7,-3],
    lamps:[{x:-11,z:-3.4,color:0xe6e4cc,power:12,reach:7.5}],tubes:[[-11,-3.4,true]],
    furnish(w){
      for(const z of [-1.0,-1.95,-5.3])w.put('washer',K.washer,-13.2,z,H);w.put('folding-table',s=>K.foldingTable(s),-10.6,-6.2);w.put('linen-stack',U.linenStack,-10.9,-6.2,.08,{y:.9,solid:false});w.put('ironer',K.ironer,-13.0,-3.6,H);
      w.put('coat-rail',s=>K.coatRail(s),-10.4,-.62,P);w.put('row-laundry',seat(2,0x5f6a60),-8.55,-5.6,-H);
    }});
  addWing(zone,{id:'7f_gallery',name:'教學觀摩廊',rect:[-7.89,-21.6,1.9,-16.11],shared:['south'],openings:[{axis:'x',at:-16,center:-.5,width:1.6}],sign:{title:'教學觀摩廊',width:1.6},dado:0x4a3f38,casing:0x4a3528,point:[-.5,1.7,-17.2],
    lamps:[{x:-3,z:-18.6,color:0xf0cf9a,power:10,reach:8}],tubes:[[1.2,-18.4,true]],
    furnish(w){
      w.paper(blacked(),6.56,1.94,-3.4,1.63,-21.585,0,{name:'Upper_GalleryGlass',data:read('gallery')});
      w.put('gallery-frame',s=>{s.of('wood');s.box(0,2.66,0,6.8,.10,.10,0x4a3528);s.box(0,.60,0,6.8,.10,.14,0x4a3528);for(const x of [-3.35,3.35])s.box(x,1.62,0,.07,2.0,.08,0x4a3528);s.of();},-3.4,-21.52,0,loose);
      w.put('gallery-rail',s=>{s.of('metal');s.tube([[-3.3,.56,0],[3.3,.56,0]],.024,0x9c8450,4);for(const x of [-3.1,-1.0,1.0,3.1])s.box(x,.28,0,.035,.56,.035,0x59645d);s.of();},-3.4,-21.12,0,loose);
      w.solid(-3.4,-21.12,6.7,.10,1.0);w.put('risers',s=>U.risers(s,5.0),-4.2,-18.15,P);
      w.put('projector',K.projector,1.05,-20.9,-H);w.put('lectern',K.lectern,1.25,-18.9,-H);
      w.paper(board('觀摩規則','只看，不出聲。\n底下的人看不見你。','#4a3f38'),.86,.41,-6.4,1.72,-16.125,P);
    }});
  addWing(zone,{id:'7f_props',name:'教具室',rect:[2.12,-21.6,6.9,-16.11],shared:['south'],openings:[{axis:'x',at:-16,center:4.5,width:1.4}],sign:{title:'教具室',width:1.35},dado:0x4a3f38,point:[4.5,1.7,-17.4],
    lamps:[{x:4.5,z:-18.8,color:0xe6dcc0,power:11,reach:7}],borrow:['7f_laundry'],tubes:[[4.5,-18.8]],
    furnish(w){
      w.put('figure-stand',U.figureStand,4.5,-21.25,0,{name:'Upper_FigureStand',data:read('stand')});w.paper(words(300,90,c=>{aged(c,300,90,'#e2dcc6');pen(c,'安妮',150,62,46,'#2b2a26',{align:'center'});}),.29,.085,4.5,1.86,-21.36,0);
      w.put('stock-shelf-2',s=>K.stockShelf(s,2.0,8),2.45,-19.4,H);w.put('stock-shelf',s=>K.stockShelf(s,1.5),6.58,-19.2,-H);w.put('crates',K.crateStack,6.4,-21.1,-H);w.put('trolley',s=>K.trolley(s),2.6,-17.2,H);
    }});
  addWing(zone,{id:'7f_study',name:'研討室',rect:[7.11,-16.2,14.2,-8.4],shared:['west'],openings:[{axis:'z',at:7,center:-12,width:1.6}],sign:{title:'研討室',width:1.35},dado:0x5b4a3a,casing:0x4a3528,point:[8.4,1.7,-12],
    lamps:[{x:10.8,z:-12.2,color:0xffe0b0,power:15,reach:9}],tubes:[[10.8,-10.4],[10.8,-14.2]],
    furnish(w){
      w.put('table-long',s=>K.table(s,3.0,1.1),11.0,-12.3);for(const x of [10.0,11.0,12.0]){w.put('chair',K.chair,x,-11.35,P,loose);if(x!==11)w.put('chair',K.chair,x,-13.25,0,loose);}
      for(const x of [8.6,10.9])w.put('bookcase-w'+x,s=>K.bookcase(s,2.2,false,Math.round(x)),x,-16.0);w.put('card-catalog',K.cardCatalog,13.75,-15.2,-H);w.put('plant-tall-study',K.plantTall('monstera',2),13.7,-8.95);
      w.paper(whiteboard('晨會　下週報告',[['一','不詳男的處置流程　（未排人）'],['三','排煙與病房撤離　（取消）','cut'],['五','夜班交接：漏掉的那一句']],'#5b4a3a'),2.1,1.02,14.185,1.62,-12.3,-H);
    }});
  addWing(zone,{id:'7f_terrace',name:'晾衣台',rect:[7.11,-8.18,14.2,-.11],shared:['west'],openings:[{axis:'z',at:7,center:-3,width:1.5}],parapet:['east'],sky:sky(),sign:{title:'晾衣台',width:1.35},dado:null,point:[8.4,1.7,-3],
    lamps:[{x:8.2,z:-5.2,y:2.4,color:0xb8cfe0,power:11,reach:9}],borrow:['7f_dorm'],
    furnish(w){
      for(const [x,z,seed] of [[10.6,-1.35,1],[11.4,-4.6,2],[10.8,-6.6,3]])w.put('sheet-line-'+seed,s=>U.sheetLine(s,3.4,seed),x,z,0,{solid:false,name:'Upper_SheetLine'});
      for(const [x,z] of [[10.6,-1.35],[11.4,-4.6],[10.8,-6.6]])for(const e of [-1,1])w.solid(x+e*1.82,z,.14,.14,2.0);
      w.put('basket-wash',s=>{s.of('plain');s.lathe(0,0,0,[[.20,0],[.26,.24],[.27,.25],[.25,.24]],0x8a6d4b,undefined,18);s.of('cloth');s.rounded(0,.22,0,.40,.12,.38,.06,0xc6c2ae);s.of();},8.1,-7.6);
    }});
  // The common room, in the box where the nurses sit on the other floors.
  stand(zone,'armchair-7',s=>K.armchair(s,0x57473a),-4.06,-3.75,H);stand(zone,'armchair-7b',s=>K.armchair(s,0x4f5a47),-4.06,-4.68,H);stand(zone,'television-7',K.television,-.9,-8.05,0);
  stand(zone,'day-table-7',K.dayTable,.9,-4.4);for(const [x,z,yaw] of [[.9,-5.35,0],[.9,-3.45,P],[1.9,-4.5,-H]])stand(zone,'chair-7',K.chair,x,z,yaw);stand(zone,'bookcase-7',s=>K.bookcase(s,2.2,false,5),-3.0,-.32,P);stand(zone,'fridge-7',K.fridge,4.12,-1.2,-H);stand(zone,'sink-7',s=>K.sinkUnit(s,1.2),4.2,-2.6,-H);stand(zone,'low-table-7',s=>{K.table(s,.9,.5,0x76543b,.42);},-2.95,-4.2,H);
  hang(zone,words(420,300,c=>{aged(c,420,300,'#d8cda8');pen(c,'便當統計',210,54,36,'#3a2f22',{align:'center'});['四個。','四個。','四個。','三個。'].forEach((t,i)=>{pen(c,'10/'+(9+i),50,108+i*46,27,'#5a4a36');pen(c,t,210,108+i*46,29,'#26332d');});}),.52,.37,4.505,1.55,-4.4,-H);
  stand(zone,'row-lobby-7',seat(3,0x57473a),9.6,.42);stand(zone,'plant-lobby-7',K.plantTall('money',5),11.5,1.35);stand(zone,'coat-stand-7',K.coatStand,-7.5,-15.4);stand(zone,'slipper-rack-7',U.slippers,-7.4,-11.4,H,{solid:false});
}
function bed(id){return {id:'UPPER_BED_'+id,type:'upper_bed',bed:id,label:BED_SIGNS[id].label};}
