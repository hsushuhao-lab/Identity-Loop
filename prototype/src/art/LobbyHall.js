import * as THREE from 'three';
import {addModel,addFurnitureInstances} from './NightFurnishings.js';
import {face,printed} from './LiftLanding.js';
import {foliage} from './HospitalGardens.js';

// The middle of the ground floor: what a visitor meets between the front doors,
// the registration windows and the lifts. Positions are in floor coordinates.
const oak=0x714933,edge=0x9f774b,steel=0xa8aba0,ink=0x273735,teal=0x30675f,ivory=0xddd2b6,tile=0x5d8f86,cream=0xcfc6ad,rust=0xb0643a;
const pine='#143d38',paper='#efe6c9',gold='#dcb873';
const say=(c,text,x,y,size,color=paper,align='center',family='sans-serif')=>{
  c.fillStyle=color;c.font='bold '+size+'px '+family;c.textAlign=align;c.fillText(text,x,y);
};
const block=(zone,x1,z1,x2,z2,h)=>zone.colliders.push(new THREE.Box3(new THREE.Vector3(x1,0,z1),new THREE.Vector3(x2,h,z2)));

export const LOBBY_COLUMNS=[[-4.3,-3.5],[-4.3,3.5],[8.15,-4.5],[8.15,4.75]];
const columnSigns=[
  [['↖','電　梯'],['↑','掛號批價'],['↗','藥　局']],
  [['←','電　梯'],['→','掛號批價'],['↘','正　門']],
  [['←','正　門'],['↑','候診區'],['→','藥　局']],
  [['←','掛號批價'],['→','診　間'],['↙','服務台']]
];

function columns(zone,art){
  LOBBY_COLUMNS.forEach(([x,z],index)=>{
    const post=addModel(art,'lobby-column',s=>{
      s.rounded(0,2,0,.64,4,.64,.05,cream);
      s.rounded(0,.69,0,.70,1.38,.70,.05,tile);
      for(let i=1;i<6;i++)s.box(0,i*.23,0,.708,.008,.708,0x44736c);
      for(const a of [-.175,0,.175]){s.box(a,.69,0,.007,1.36,.708,0x44736c);s.box(0,.69,a,.708,1.36,.007,0x44736c);}
      s.box(0,.075,0,.74,.15,.74,ink);s.box(0,1.40,0,.73,.05,.73,edge);
      s.box(0,3.9,0,.86,.2,.86,ivory);s.box(0,3.77,0,.74,.06,.74,edge);
      s.box(0,2.38,0,.72,.92,.72,ink);
    });
    post.name='LobbyColumn_'+(index+1);post.position.set(x,0,z);
    const map=printed(256,336,c=>{
      c.fillStyle=pine;c.fillRect(0,0,256,336);c.fillStyle=gold;c.fillRect(0,0,256,7);
      columnSigns[index].forEach(([arrow,name],i)=>{
        say(c,arrow,42,82+i*104,58,gold);say(c,name,156,78+i*104,40);
        if(i<2){c.fillStyle='#4e7b70';c.fillRect(16,112+i*104,224,2);}
      });
    });
    for(let side=0;side<4;side++)face(post,map,.67,.88,[0,.364,0,-.364][side],2.38,[.364,0,-.364,0][side],side*Math.PI/2);
    block(zone,x-.35,z-.35,x+.35,z+.35,4);
  });
}

function nameWall(art){
  // The hospital's name stands on the canopy of the registration windows, lit from its lower edge.
  const wall=addModel(art,'lobby-name',s=>{
    s.box(0,0,0,8.7,.70,.10,0x173f39);s.box(0,.37,0,8.8,.05,.16,edge);s.box(0,-.37,.01,8.8,.05,.18,edge);
    for(const x of [-3.9,-1.3,1.3,3.9])s.box(x,.42,-.02,.05,.12,.05,steel);
  });
  wall.name='LobbyNameWall';wall.position.set(3,3.52,5.56);wall.rotation.y=Math.PI;
  face(wall,printed(1536,124,c=>{
    c.fillStyle='#173f39';c.fillRect(0,0,1536,124);
    const glow=c.createLinearGradient?.(0,124,0,0);
    if(glow?.addColorStop){glow.addColorStop(0,'rgba(255,214,140,.42)');glow.addColorStop(.7,'rgba(255,214,140,0)');c.fillStyle=glow;c.fillRect(0,0,1536,124);}
    c.fillStyle='#e6c987';c.fillRect(52,48,72,26);c.fillRect(75,25,26,72);
    say(c,'青 嶺 醫 療 中 心',540,88,78,'#f6e6bb','center','serif');
    say(c,'CHINGLING MEDICAL CENTER',1190,82,42,'#cdb98a','center','serif');
  }),8.56,.69,0,0,.056);
}

function rosterWall(zone,art){
  const group=new THREE.Group();group.name='LobbyRosterWall';group.position.set(-4.3,0,0);group.rotation.y=Math.PI/2;art.add(group);
  addModel(group,'lobby-roster',s=>{
    for(const x of [-2.15,2.15]){s.box(x,1.32,0,.11,2.64,.16,edge);s.box(x,.04,0,.26,.08,.52,ink);}
    s.box(0,1.62,0,4.3,1.92,.09,0x2c4b45);s.box(0,2.62,0,4.42,.08,.2,edge);s.box(0,.64,0,4.3,.05,.14,edge);
    s.box(0,.34,0,4.3,.5,.05,0x38504b);
  });
  const rooms=['內科 01','內科 02','外科 03','骨科 04','小兒 05'],names=['林 ○ 誠','吳 ○ 秋','賴 ○ 弘','簡 ○ 良','許 ○ 芬','洪 ○ 遠','停　診','邱 ○ 儀'];
  const front=printed(1536,672,c=>{
    c.fillStyle='#1b3f3a';c.fillRect(0,0,1536,672);
    say(c,'門 診 時 刻 表',250,72,54,'#f0dfb1','center','serif');say(c,'夜間門診至 21:00　　逾時請上二樓急診',1090,66,34,gold);
    const day=['一','二','三','四','五','六'];
    c.fillStyle='#0f2c29';c.fillRect(28,98,1480,54);
    day.forEach((d,i)=>say(c,'星期'+d,358+i*200,137,33,'#d9caa0'));
    rooms.forEach((room,r)=>{
      const y=164+r*76;c.fillStyle=r%2?'#234a44':'#28544d';c.fillRect(28,y,1480,70);
      say(c,room,136,y+47,35,'#e9ddb8');
      day.forEach((_,i)=>{const n=names[(r*3+i*2)%8];c.fillStyle=n==='停　診'?'#7c3b2d':'#d9d1b6';c.fillRect(268+i*200,y+11,180,48);say(c,n,358+i*200,y+46,30,n==='停　診'?'#f0d9bb':'#263630');});
    });
    c.fillStyle='#5b2a20';c.fillRect(28,558,1480,92);
    say(c,'今 晚　第一線值班醫師',300,618,46,'#f3dcae');
    c.fillStyle='#17110d';c.fillRect(588,572,360,64);c.strokeStyle='#c29a5f';c.lineWidth=4;c.strokeRect(588,572,360,64);
    c.strokeStyle='#4d4136';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(600,588+i*15);c.lineTo(930,586+i*16);c.stroke();}
    say(c,'分機　四〇九　／　總機轉接',1240,616,38,'#e4c691');
  });
  const back=printed(1536,672,c=>{
    c.fillStyle='#e4dcc2';c.fillRect(0,0,1536,672);c.fillStyle='#1b3f3a';c.fillRect(0,0,1536,104);
    say(c,'樓 層 導 覽',200,72,56,'#f0dfb1','center','serif');say(c,'第一院區',1370,68,38,gold);
    [['８Ｆ','院史展示廳　　跨院天橋'],['４Ｆ','護理站　　病房 401–409'],['３Ｆ','行政辦公室　　文史館　　圖書室'],['２Ｆ','急診　　放射科　　201・202 門診'],['１Ｆ','掛號批價　　藥局　　福利社　　電梯大廳']].forEach(([f,t],i)=>{
      const y=124+i*106;c.fillStyle=i===4?'#d4b978':i%2?'#d5ccb0':'#dcd4ba';c.fillRect(24,y,1488,96);
      say(c,f,128,y+67,58,i===4?'#7a2f22':'#1f4a43');say(c,t,268,y+65,44,'#2d3833','left');
    });
  });
  const board=face(group,front,4.2,1.84,0,1.62,.05);
  face(group,back,4.2,1.84,0,1.62,-.05,Math.PI);
  board.name='LobbyDoctorRoster';
  board.userData={interactable:true,id:'1F_DOCTOR_ROSTER',type:'archive_document',label:'查看今晚的值班名牌',documentTitle:'一樓大廳　／　門診時刻表',
    pages:['每一格都插著醫師的名牌。只有最下面「今晚　第一線值班醫師」那格是空的。\n\n名牌是抽出來的，不是掉的。插槽兩端的灰塵有手指推過的痕跡。',
      '插槽底板有兩道深淺不同的壓痕，疊在一起。\n\n同一個晚上，這一格換過一次人。']};
  zone.interactables.push(board);
  block(zone,-4.56,-2.3,-4.04,2.3,2.66);
}

function waiting(zone,art){
  const seats=(s)=>{
    for(const x of [-1.2,1.2]){s.box(x,.2,0,.07,.4,.09,steel);s.box(x,.025,0,.09,.05,.58,ink);}
    s.box(0,.385,0,3.1,.06,.09,steel);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.76,c=i===2?rust:teal;
      s.rounded(x,.45,.03,.66,.07,.5,.03,c);s.rounded(x,.74,-.24,.66,.46,.06,.025,c,-.14);
    }
    for(let i=0;i<5;i++)s.rounded((i-2)*.76,.6,0,.05,.045,.4,.015,ink);
  };
  const rows=[[5.5,0,-1.5],[5.5,0,0],[5.5,0,1.5]];
  addFurnitureInstances(art,'lobby-seat-row',seats,rows).castShadow=true;
  for(const [x,,z] of rows)block(zone,x-1.58,z-.32,x+1.58,z+.3,.95);
}

function queue(zone,art){
  const lanes=addModel(art,'lobby-queue',s=>{
    for(const x of [-2.6,-.9,.62,2.55]){
      for(const z of [-.42,.42]){s.cylinder(x,.02,z,.15,.17,.04,ink);s.cylinder(x,.5,z,.026,.026,.94,steel);s.cylinder(x,.98,z,.042,.042,.06,edge);}
      s.box(x,.9,0,.012,.055,.82,0x8f3a2b);
    }
    for(const x of [-1.66,0,1.66]){s.cylinder(x,.004,-.02,.30,.30,.006,0xc9a55c);s.cylinder(x,.006,-.02,.26,.26,.006,0x2f5d56);}
  });
  lanes.name='LobbyQueueLanes';lanes.position.set(3,0,4.47);
  for(const x of [.4,2.1,3.62,5.55])block(zone,x-.08,3.96,x+.08,4.98,1);
}

function vestibule(zone,art){
  const porch=addModel(art,'lobby-vestibule',s=>{
    for(const x of [-2.18,2.18]){
      for(const z of [-1.2,0,1.2])s.box(x,1.36,z,.075,2.72,.075,steel);
      for(const y of [.06,1.0,2.68])s.box(x,y,0,.06,.07,2.44,steel);
      s.box(x,.52,0,.03,.86,2.36,0x46615c);
    }
    s.box(0,2.93,1.2,4.5,.46,.16,ink);s.box(0,3.18,1.2,4.6,.05,.24,edge);
    s.box(0,.008,-.1,3.7,.014,2.1,0x2b2d2a);
    for(let i=-9;i<=9;i++)s.box(i*.19,.016,-.1,.04,.006,2.06,0x4a4c46);
  });
  porch.name='LobbyVestibule';porch.position.set(1,0,-6.5);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(2.36,1.6),new THREE.MeshStandardMaterial({color:0x8bb8ae,roughness:.25,transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false}));
  for(const x of [-2.18,2.18]){const p=pane.clone();p.position.set(x,1.85,0);p.rotation.y=Math.PI/2;p.userData.wardPane=true;porch.add(p);block(zone,1+x-.06,-7.74,1+x+.06,-5.26,2.7);}
  face(porch,printed(1024,104,c=>{
    c.fillStyle='#4b2119';c.fillRect(0,0,1024,104);
    say(c,'正 門　夜間關閉　　急診請搭電梯上二樓',512,70,48,'#f3dfb4');
  }),4.4,.42,0,2.93,1.285);
}

function planter(zone,art){
  const bed=addModel(art,'lobby-tree',s=>{
    s.cylinder(0,.27,0,.95,.95,.54,0x4e7c74);s.cylinder(0,.56,0,1.0,1.0,.05,cream);s.cylinder(0,.585,0,.9,.9,.03,0x3b2f24);
    s.cylinder(0,.415,0,1.42,1.42,.07,edge);
    for(let i=0;i<10;i++){const a=i*Math.PI/5;s.box(Math.cos(a)*1.25,.19,Math.sin(a)*1.25,.07,.38,.07,ink,0,-a);}
    s.cylinder(.02,1.35,0,.055,.09,1.6,0x5c4634);s.cylinder(-.08,2.0,.05,.03,.05,.7,0x5c4634);
    // Three open crowns, so the ceiling light still falls through them.
    for(const [x,y,z,r] of [[0,2.55,0,.62],[.42,2.25,.24,.4],[-.4,2.3,-.22,.44],[.1,2.95,-.2,.36]])
      for(let i=0;i<26;i++){
        const a=i*2.4,t=(i+.5)/26*2-1,k=Math.sqrt(1-t*t);
        s.oval(x+r*k*Math.cos(a),y+r*.72*t,z+r*k*Math.sin(a),.16,.045,.10,[0x3d6b4c,0x567f4b,0x2f5a49][i%3]);
      }
  });
  bed.name='LobbyTree';bed.position.set(-8.6,0,-2.3);
  const low=foliage(bed,'garden');low.position.set(0,.16,.42);low.scale.set(.72,.8,.8);
  const low2=low.clone();low2.position.z=-.42;low2.rotation.y=Math.PI;bed.add(low2);
  block(zone,-9.95,-3.1,-7.25,-1.5,.6);block(zone,-9.4,-3.65,-7.8,-.95,.6);
}

function services(zone,art){
  const kiosks=addFurnitureInstances(art,'lobby-kiosk',s=>{
    s.rounded(0,.05,0,.56,.1,.5,.02,ink);s.rounded(0,.62,.03,.46,1.06,.34,.03,ivory);s.box(0,.52,-.146,.36,.05,.02,ink);
    s.box(0,.35,-.146,.3,.12,.02,teal);s.rounded(0,1.32,0,.54,.5,.13,.03,ink,-.0);s.box(0,1.33,-.07,.46,.38,.012,0x5ea69c);
    for(let i=0;i<3;i++)s.box(0,1.43-i*.1,-.079,.38,.066,.006,i===1?0xe2b45c:0xd8e6da);
    s.box(0,1.63,0,.54,.1,.16,teal);
  },[[-3.35,0,5.0],[-2.5,0,5.0]]);
  kiosks.castShadow=true;block(zone,-3.64,4.72,-2.21,5.26,1.7);
  const sign=addModel(art,'lobby-kiosk-sign',s=>{s.box(0,0,0,1.5,.3,.06,ink);for(const x of [-.55,.55])s.box(x,.66,0,.02,1.02,.02,steel);});
  sign.position.set(-2.92,2.5,5.0);
  face(sign,printed(640,120,c=>{c.fillStyle=pine;c.fillRect(0,0,640,120);say(c,'自動報到・繳費',320,80,64);}),1.44,.27,0,0,-.034,Math.PI);
  // Wheelchairs to borrow, folded against a rail under the outpatient directory.
  addFurnitureInstances(art,'lobby-folded-chair',s=>{
    for(const x of [-.11,.11]){s.ring(x,.31,0,.29,.022,ink);s.box(x,.31,0,.02,.02,.5,steel);s.box(x,.31,0,.02,.5,.02,steel);s.box(x,.74,.18,.03,.5,.03,steel);s.box(x,.6,-.12,.03,.05,.5,teal);s.cylinder(x,.98,.25,.02,.02,.16,ink);s.ring(x,.09,-.3,.075,.02,ink);}
    s.box(0,.56,0,.12,.34,.38,0x2f4a57);s.box(0,.78,.17,.14,.32,.04,0x2f4a57);
  },[-10.9,-10.35,-9.8,-9.25,-8.7].map(x=>[x,0,-7.05]));
  const rail=addModel(art,'lobby-chair-rail',s=>{
    for(const x of [-1.5,1.5])s.box(x,.55,0,.05,1.1,.05,steel);s.box(0,1.06,0,3.05,.05,.05,edge);
    s.box(1.78,.72,0,.06,1.44,.06,steel);s.box(1.78,1.3,.04,.62,.36,.03,teal);
  });
  rail.position.set(-9.8,0,-6.62);
  face(rail,printed(320,180,c=>{c.fillStyle='#1c4b57';c.fillRect(0,0,320,180);say(c,'輪椅借用',160,78,58);say(c,'請向服務台登記',160,140,32,gold);}),.6,.34,1.78,1.3,.058);
  block(zone,-11.35,-7.5,-7.7,-6.56,1.1);
  const pressure=addModel(art,'lobby-pressure',s=>{
    s.box(0,.72,0,1.1,.05,.62,ivory);for(const x of [-.48,.48])s.box(x,.35,0,.05,.7,.56,steel);
    s.rounded(-.12,.92,-.05,.42,.34,.36,.05,ivory);s.ring(-.12,.94,.15,.11,.035,teal);s.box(-.12,1.1,.1,.26,.07,.1,ink);
    s.rounded(-.12,.42,.62,.36,.08,.36,.03,teal);s.cylinder(-.12,.2,.62,.03,.16,.4,steel);
    s.box(.36,.77,.05,.22,.05,.3,0xb9c7b2);
  });
  pressure.name='LobbyBloodPressure';pressure.position.set(17.28,0,1.62);pressure.rotation.y=-Math.PI/2;
  block(zone,16.44,1.05,17.62,2.2,1.1);
}

function doorway(zone,art){
  // What stands just inside any hospital's doors: leaflets, masks and a bottle of hand gel.
  const table=addModel(art,'lobby-leaflets',s=>{
    s.rounded(0,.78,0,1.25,.05,.52,.02,oak);for(const x of [-.56,.56])for(const z of [-.2,.2])s.box(x,.38,z,.045,.76,.045,ink);
    s.box(0,.98,-.16,1.16,.36,.03,0x46615c);
    for(let i=0;i<5;i++){s.box(-.46+i*.23,.93,-.09,.18,.25,.05,[ivory,0xb0643a,0x9dbfb2,ivory,0xc9a55c][i],0,.0);s.box(-.46+i*.23,.99,-.063,.13,.05,.006,teal);}
    s.cylinder(.44,.9,.13,.045,.05,.2,0xc8dcd2);s.cylinder(.44,1.02,.13,.012,.012,.07,steel);s.box(.44,1.05,.16,.03,.015,.09,steel);
    for(let i=0;i<4;i++)s.sheet(-.2,.812+i*.004,.12,.21,.28,ivory,.12*i,()=>0);
  });
  table.name='LobbyLeafletTable';table.position.set(-1.75,0,-3.85);table.rotation.y=Math.PI;
  block(zone,-2.38,-4.12,-1.12,-3.58,1.1);
  const stand=addModel(art,'lobby-mask-stand',s=>{
    s.cylinder(0,.03,0,.24,.27,.06,ink);s.cylinder(0,.62,0,.028,.028,1.16,steel);
    s.rounded(0,.92,.05,.32,.2,.24,.03,ivory);s.box(0,1.36,0,.5,.62,.03,teal);s.box(0,1.36,.018,.44,.56,.008,ivory);
  });
  stand.name='LobbyMaskStand';stand.position.set(3.75,0,-3.9);stand.rotation.y=Math.PI;
  face(stand,printed(256,320,c=>{c.fillStyle='#e8dfc4';c.fillRect(0,0,256,320);c.fillStyle='#7c2f22';c.fillRect(0,0,256,74);say(c,'入　院　須　知',128,50,30,'#f3e2ba');
    ['請戴口罩','請洗手','請向服務台','說出病人姓名'].forEach((t,i)=>say(c,t,128,128+i*50,32,'#2c3a34'));}),.43,.54,0,1.36,.026);
  block(zone,3.48,-4.18,4.02,-3.62,1.7);
}

function floorLines(art){
  // Coloured lines on the terrazzo: red for the lifts, yellow for the windows, blue for the pharmacy.
  const lines=addModel(art,'lobby-floor-lines',s=>{
    const run=(c,...p)=>{for(let i=0;i+3<p.length;i+=2){const [x1,z1,x2,z2]=p.slice(i,i+4);s.box((x1+x2)/2,.004,(z1+z2)/2,Math.abs(x2-x1)+.09,.005,Math.abs(z2-z1)+.09,c);}};
    run(0x9d4032,-7.8,7.7,-7.8,2.2,1,2.2,1,-5.1);
    run(0xc99d3f,-7.62,7.7,-7.62,2.38,3,2.38,3,3);
    run(0x3c7288,-7.44,7.7,-7.44,2.02,7.5,2.02,7.5,-5.3,17.6,-5.3);
  });
  lines.name='LobbyGuideLines_floor';lines.receiveShadow=true;lines.castShadow=false;
}

function ceiling(zone,art){
  const frames=addModel(art,'lobby-ceiling-frames',s=>{
    s.ring(-8.6,3.9,-2.3,1.5,.05,edge,Math.PI/2);s.ring(-8.6,3.9,-2.3,1.14,.05,edge,Math.PI/2);
    s.box(3,3.93,4.4,9.2,.12,.62,ink);
    for(const x of [-1.2,1.0,3.2,5.4])s.box(x,3.93,-5.0,1.7,.1,.62,ink);
  });
  frames.name='LobbyCeilingFrames';frames.castShadow=false;
  const glow=(name,color,geometry,x,y,z)=>{
    const lamp=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color}));lamp.name=name;lamp.position.set(x,y,z);
    lamp.userData.practicalEmitter=true;lamp.userData.baseColor=color;art.add(lamp);
  };
  glow('LobbyRingLamp',0xffe2b0,new THREE.TorusGeometry(1.32,.07,8,40).rotateX(Math.PI/2),-8.6,3.86,-2.3);
  glow('LobbyWindowTrough',0xffe6bd,new THREE.BoxGeometry(8.9,.03,.4),3,3.86,4.4);
}

export function furnishLobbyHall(zone,art){
  columns(zone,art);nameWall(art);rosterWall(zone,art);waiting(zone,art);queue(zone,art);
  vestibule(zone,art);planter(zone,art);services(zone,art);doorway(zone,art);floorLines(art);ceiling(zone,art);
}
