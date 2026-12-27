import * as THREE from 'three';
import {addModel,addFurnitureInstances} from './NightFurnishings.js';
import {arrowTo} from './Arrows.js';
import {face,printed} from './LiftLanding.js';
import {fallenLeaf,fern,peace,snake,treeLeaf,within} from './Greenery.js';
import {T,papers,seating,wheelchair} from './FinishPieces.js';

// The middle of the ground floor: what a visitor meets between the front doors,
// the registration windows and the lifts. Positions are in floor coordinates.
const {oak,steel,chrome}=T,edge=0x927150,ink=0x273230,teal=0x3f625b,ivory=0xcdc8b6,tile=0x5b7d75,cream=0xc4bda6;
const pine='#143d38',paper='#efe6c9',gold='#dcb873';
const say=(c,text,x,y,size,color=paper,align='center',family='sans-serif')=>{
  c.fillStyle=color;c.font='bold '+size+'px '+family;c.textAlign=align;c.fillText(text,x,y);
};
const block=(zone,x1,z1,x2,z2,h)=>zone.colliders.push(new THREE.Box3(new THREE.Vector3(x1,0,z1),new THREE.Vector3(x2,h,z2)));

export const LOBBY_COLUMNS=[[-1.45,-1.7],[-1.45,2.55],[8.15,-4.5],[8.15,4.75]];
/** Where each place of the ground floor is entered; the arrows on the four faces of a column are worked out from it. */
export const PLACES=Object.freeze({'電　梯':[-8,7.8],'掛號批價':[3,5.6],'藥　局':[15.5,-4],'正　門':[1,-8],'候診區':[11.4,0],'診　間':[11,-8],'服務台':[1,-.4]});
const columnSigns=[['電　梯','掛號批價','藥　局'],['電　梯','掛號批價','正　門'],['正　門','候診區','藥　局'],['掛號批價','診　間','服務台']];

/** The tree: the middle of the ground floor, straight ahead of whoever steps out of the lifts. */
export const TREE=Object.freeze([-8,1.35]);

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
    // Who reads a face looks against it: north, west, south, east.
    const map=heading=>printed(256,336,c=>{
      c.fillStyle=pine;c.fillRect(0,0,256,336);c.fillStyle=gold;c.fillRect(0,0,256,7);
      columnSigns[index].forEach((name,i)=>{
        say(c,arrowTo([x,z],heading,PLACES[name]),42,82+i*104,58,gold);say(c,name,156,78+i*104,40);
        if(i<2){c.fillStyle='#4e7b70';c.fillRect(16,112+i*104,224,2);}
      });
    });
    [[0,-1],[-1,0],[0,1],[1,0]].forEach((heading,side)=>face(post,map(heading),.67,.88,[0,.364,0,-.364][side],2.38,[.364,0,-.364,0][side],side*Math.PI/2));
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
  const group=new THREE.Group();group.name='LobbyRosterWall';group.position.set(6.85,0,-7.62);art.add(group);
  addModel(group,'lobby-roster',s=>{
    for(const x of [-2.15,2.15]){s.box(x,1.32,0,.11,2.64,.16,edge);s.box(x,.04,0,.26,.08,.52,ink);}
    s.box(0,1.62,0,4.3,1.92,.09,0x2c4b45);s.box(0,2.62,0,4.42,.08,.2,edge);s.box(0,.64,0,4.3,.05,.14,edge);
    s.box(0,.34,0,4.3,.5,.05,0x38504b);
  });
  const rooms=['健檢 01','內科 02','外科 03','骨科 04','小兒 05'],names=['林 ○ 誠','吳 ○ 秋','賴 ○ 弘','簡 ○ 良','許 ○ 芬','洪 ○ 遠','停　診','邱 ○ 儀'];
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
    // The sixth has a strip of its own and nothing on it, as on the panel of the lift.
    [['８Ｆ','舊禮堂　　院史館　　空中花園　　跨院天橋'],['７Ｆ','老人安養中心'],['',''],['５Ｆ','手術室　　加護病房　　洗腎室'],['４Ｆ','病房 401–409　　復健・物理・職能治療'],['３Ｆ','行政辦公室　　文史館　　圖書室'],['２Ｆ','急診　　放射科　　201–205 門診'],['１Ｆ','掛號批價　藥局　健檢　門診　福利社　兒童遊戲室　祈禱室']].forEach(([f,t],i)=>{
      const y=113+i*69;c.fillStyle=i===7?'#d4b978':i%2?'#d5ccb0':'#dcd4ba';c.fillRect(24,y,1488,62);if(!f)return;
      say(c,f,128,y+47,44,i===7?'#7a2f22':'#1f4a43');say(c,t,268,y+45,36,'#2d3833','left');
    });
  });
  const board=face(group,front,4.2,1.84,0,1.62,.05);
  // The guide to the floors hangs on the wall by the front doors, where one comes in.
  const guide=addModel(art,'lobby-guide',s=>{s.box(0,0,0,3.02,1.36,.05,0x2c4b45);for(const y of [-.70,.70])s.box(0,y,.012,3.10,.05,.09,edge);});
  guide.name='LobbyFloorGuide';guide.position.set(-6.0,2.02,-7.765);face(guide,back,2.92,1.28,0,0,.028);
  board.name='LobbyDoctorRoster';
  board.userData={interactable:true,id:'1F_DOCTOR_ROSTER',type:'archive_document',label:'查看今晚的值班名牌',documentTitle:'一樓大廳　／　門診時刻表',
    pages:['每一格都插著醫師的名牌。只有最下面「今晚　第一線值班醫師」那格是空的。\n\n名牌是抽出來的，不是掉的。插槽兩端的灰塵有手指推過的痕跡。',
      '插槽底板有兩道深淺不同的壓痕，疊在一起。\n\n同一個晚上，這一格換過一次人。']};
  zone.interactables.push(board);
  block(zone,4.6,-7.9,9.1,-7.36,2.66);
}

function waiting(zone,art){
  const seats=s=>seating(s,4,[teal,teal,0x54605a,teal],{pitch:.76,wide:.64});
  // Two blocks with a way between them: these wait for the registration windows, those in the east for the consulting rooms.
  const rows=[[5.75,0,-1.15],[5.75,0,.35],[5.75,0,1.85]];
  addFurnitureInstances(art,'lobby-seat-row',seats,rows).castShadow=true;
  for(const [x,,z] of rows)block(zone,x-1.58,z-.32,x+1.58,z+.3,.95);
}

function queue(zone,art){
  const lanes=addModel(art,'lobby-queue',s=>{
    for(const x of [-2.6,-.9,.62,2.55]){
      for(const z of [-.42,.42]){
        s.of('metal');s.lathe(x,0,z,[[.17,0],[.17,.012],[.14,.03],[.05,.045],[.028,.07]],0x4b5350,undefined,18);s.cylinder(x,.5,z,.024,.024,.90,chrome);
        s.of('rubber');s.cylinder(x,.955,z,.034,.034,.085,ink);s.of('metal');s.cylinder(x,1.005,z,.030,.034,.018,chrome);
      }
      // The belt hangs a little; its clip sits in the far post.
      s.of('cloth');for(let i=0;i<4;i++)s.box(x,.945-.022*Math.sin((i+.5)*Math.PI/4),-.30+i*.2,.004,.048,.205,0x6b3a30,0,0,[.10,.04,-.04,-.10][i]);s.of('rubber');s.box(x,.955,.375,.02,.055,.03,ink);
    }
    s.of('plain');for(const x of [-1.66,0,1.66]){s.cylinder(x,.004,-.02,.30,.30,.006,0x9c8450);s.cylinder(x,.006,-.02,.26,.26,.006,0x3a5752);for(const d of [-.075,.075])s.oval(x+d,.0095,-.02,.036,.001,.10,0xbdb8a4);}s.of();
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
    s.of('paint');s.cylinder(0,.27,0,.95,.95,.54,0x4c6f68);s.cylinder(0,.56,0,1.0,1.0,.05,cream);s.of('rubber');s.cylinder(0,.585,0,.9,.9,.03,0x261d16);
    s.of('wood');for(let i=0;i<20;i++){const a=(i+.5)*Math.PI/10;s.box(Math.cos(a)*1.19,.415,Math.sin(a)*1.19,.44,.045,.36,oak,0,-a);}
    s.of('metal');s.ring(0,.385,0,1.02,.018,steel,Math.PI/2);s.ring(0,.385,0,1.36,.018,steel,Math.PI/2);
    for(let i=0;i<10;i++){const a=i*Math.PI/5,c=Math.cos(a),n=Math.sin(a);s.tube([[c*1.36,.38,n*1.36],[c*1.34,.10,n*1.34],[c*1.30,.0,n*1.30]],.018,ink,4);}
    // A tree that has stood indoors for years: a forked trunk, thin at the bottom, leaves at the ends.
    const bark=0x5a4936,tips=[];
    s.of('wood');s.tube([[0,.55,0],[.04,1.0,.03],[-.02,1.5,.0],[.05,1.95,-.03]],.060,bark,10);
    for(let k=0;k<9;k++){
      const a=k*2.4,y=1.45+.10*(k%6),out=.45+.22*((k*7)%5)/4,up=2.15+.62*((k*3)%7)/6,x=Math.cos(a)*out,z=Math.sin(a)*out;
      s.tube([[.02,y,0],[x*.45,(y+up)/2-.03,z*.45],[x,up,z]],.020,bark,6);tips.push([x,up,z],[x*.62,(y+up)/2+.16,z*.62]);
    }
    s.of();
    tips.forEach(([x,y,z],k)=>{for(let i=0;i<17;i++){
      const a=i*2.4+k,r=.05+.17*((i*5+k)%7)/6;
      treeLeaf(s,x+Math.cos(a)*r,y+.13*(((i*3+k)%5)/4-.4),z+Math.sin(a)*r,Math.PI/2-a+.4*((i%3)-1),.30-.75*((i*3+k)%5)/4,.17+.05*((i+k)%3),i+k*17);
    }});
    for(let i=0;i<9;i++){const a=i*2.1,r=i%3===2?1.18:.62;fallenLeaf(s,Math.cos(a)*r,i%3===2?.45:.607,Math.sin(a)*r,i);}
    // What was planted round the trunk later, and never thinned.
    const low=s.mark();for(let i=0;i<7;i++){const a=i*Math.PI/3.5+.3;[peace,fern,snake,peace,fern,peace,fern][i](s,Math.cos(a)*.60,.60,Math.sin(a)*.60,[.44,.34,.46][i%3],i+2,[17,16,.07][i%3]);}
    within(s,low,[1.02,1.02,1.02,1.02]);
  });
  bed.name='LobbyTree';bed.scale.set(1.12,1.18,1.12);bed.position.set(TREE[0],0,TREE[1]);
  const [x,z]=TREE;block(zone,x-1.5,z-.9,x+1.5,z+.9,.7);block(zone,x-.9,z-1.5,x+.9,z+1.5,.7);
  // Stone in the floor round it instead of the hall's tiles, in rings, as far as the lamps above reach; let in level,
  // with a brass edge, so that nobody has to go round anything but the bench.
  const yard=addModel(art,'lobby-yard',s=>{
    s.of('plain');s.cylinder(0,.003,0,3.36,3.36,.006,0x3c4a38,0,0,72);
    for(const [r,n,turn] of [[1.79,18,0],[2.39,24,.13],[2.99,30,.05]])for(let i=0;i<n;i++){
      const a=(i+turn)*Math.PI*2/n,tone=[0x7d7f72,0x74776b,0x858575,0x6c7065][(i*3+n)%4];s.box(Math.cos(a)*r,.0085,Math.sin(a)*r,.575,.007,Math.PI*2*r/n-.045,tone,0,-a);
    }
    s.of('metal');for(let i=0;i<72;i++){const a=i*Math.PI/36;s.box(Math.cos(a)*3.35,.0075,Math.sin(a)*3.35,.05,.010,.298,edge,0,-a);}
    s.of();
  });
  yard.name='LobbyYard_floor';yard.receiveShadow=true;yard.castShadow=false;yard.position.set(TREE[0],0,TREE[1]);
}

function services(zone,art){
  const kiosks=addFurnitureInstances(art,'lobby-kiosk',s=>{
    s.of('metal');s.rounded(0,.03,0,.56,.06,.50,.015,ink);
    s.of('paint');s.shell(0,0,0,[[.20,.06],[.20,1.02],[.16,1.62],[.06,1.66],[-.02,1.62],[-.13,1.05],[-.155,1.0],[-.155,.06]],.48,ivory);
    for(const e of [-1,1])s.shell(e*.249,0,0,[[.215,.06],[.215,1.03],[.17,1.65],[.06,1.69],[-.035,1.64],[-.15,1.06],[-.172,1.0],[-.172,.06]],.018,0x566c65);
    // screen, leaning back with the face of the box
    s.of('rubber');s.rounded(0,1.34,-.082,.42,.40,.03,.014,0x1b201e,.19);s.of('lamp');s.box(0,1.34,-.0995,.36,.32,.004,0x6f8f88,0,0,.19);
    s.of('plain');s.box(0,1.462,-.0785,.36,.05,.004,0x31483f,0,0,.19);for(let i=0;i<3;i++)s.box(0,1.392-i*.07,-.092-i*.0135,.31,.052,.004,i===1?0xb09a62:0xbdc2b4,0,0,.19);
    // card reader with its lamp, keypad, printer mouth, a slip left hanging
    s.of('metal');s.box(0,1.015,-.163,.42,.012,.05,steel);s.box(-.12,.94,-.16,.14,.07,.016,steel);s.of('rubber');s.box(-.12,.945,-.169,.10,.008,.004,0x0f1312);s.of('lamp');s.box(-.065,.965,-.17,.012,.008,.004,0x7fae74);
    s.of('metal');s.box(.11,.92,-.162,.13,.14,.014,0x7d8883);s.of('rubber');for(let i=0;i<12;i++)s.box(.074+(i%3)*.036,.965-Math.floor(i/3)*.03,-.171,.026,.020,.008,0x2b3230);
    s.box(-.09,.80,-.16,.20,.022,.012,0x0f1312);s.of('plain');s.box(-.09,.765,-.172,.08,.075,.002,0xd2d1c5,.05,0,.12);
    s.of('metal');s.box(0,.40,-.1575,.38,.52,.006,0xaaa892);s.cylinder(.15,.42,-.163,.012,.012,.01,steel,Math.PI/2);for(let i=0;i<7;i++)s.box(-.02,.20+i*.022,-.162,.24,.006,.003,0x3b4442);
    s.of('plain');s.box(-.06,.55,-.1615,.17,.09,.002,0xbdb8a4);s.of('rubber');s.tube([[.20,.10,.20],[.21,.03,.24],[.10,.012,.30]],.008,0x1b201e,5);s.of();
  },[[-1.75,0,5.45],[-.9,0,5.45]]);
  kiosks.castShadow=true;block(zone,-2.04,5.17,-.61,5.71,1.7);
  const sign=addModel(art,'lobby-kiosk-sign',s=>{s.box(0,0,0,1.5,.3,.06,ink);for(const x of [-.55,.55])s.box(x,.66,0,.02,1.02,.02,steel);});
  sign.position.set(-1.32,2.5,5.45);
  face(sign,printed(640,120,c=>{c.fillStyle=pine;c.fillRect(0,0,640,120);say(c,'自動報到・繳費',320,80,64);}),1.44,.27,0,0,-.034,Math.PI);
  // Wheelchairs to borrow, folded against a rail under the guide to the floors.
  addFurnitureInstances(art,'lobby-folded-chair',s=>wheelchair(s,0,.22,0x3c4d55),[-7.1,-6.55,-6.0,-5.45,-4.9].map(x=>[x,0,-7.02]));
  const rail=addModel(art,'lobby-chair-rail',s=>{
    for(const x of [-1.5,1.5])s.box(x,.55,0,.05,1.1,.05,steel);s.box(0,1.06,0,3.05,.05,.05,edge);
    s.box(1.78,.72,0,.06,1.44,.06,steel);s.box(1.78,1.3,.04,.62,.36,.03,teal);
  });
  rail.position.set(-6.0,0,-6.62);
  face(rail,printed(320,180,c=>{c.fillStyle='#1c4b57';c.fillRect(0,0,320,180);say(c,'輪椅借用',160,78,58);say(c,'請向服務台登記',160,140,32,gold);}),.6,.34,1.78,1.3,.058);
  block(zone,-7.55,-7.5,-3.9,-6.56,1.1);
  const pressure=addModel(art,'lobby-pressure',s=>{
    s.of('paint');s.rounded(0,.725,0,1.1,.04,.62,.014,ivory);s.of('metal');for(const x of [-.48,.48]){s.tube([[x,.70,-.24],[x,.03,-.26],[x,.03,.24],[x,.70,.24]],.018,steel,12,.15);}s.tube([[-.48,.16,-.25],[.48,.16,-.25]],.012,steel,1);
    // The arm goes in at the front; the cuff inside is worn shiny.
    s.of('paint');s.shell(-.12,0,0,[[.12,.745],[.12,1.02],[.06,1.08],[-.16,1.12],[-.24,1.06],[-.24,.745]],.40,ivory);s.of('rubber');s.ring(-.12,.90,.122,.095,.020,0x31483f);s.cylinder(-.12,.90,.095,.09,.09,.06,0x14191a,Math.PI/2);
    s.box(-.12,1.065,.10,.26,.075,.012,ink,0,0,-.75);s.of('lamp');s.box(-.12,1.068,.106,.20,.045,.003,0x8fa08a,0,0,-.75);s.of('paint');s.cylinder(.03,.80,.123,.018,.018,.012,0x7a3d31,Math.PI/2);s.cylinder(-.27,.80,.123,.018,.018,.012,0x4b6b5c,Math.PI/2);
    s.of('metal');s.cylinder(-.12,.20,.62,.028,.028,.38,steel);s.cylinder(-.12,.015,.62,.17,.19,.03,ink);s.of('cloth');s.rounded(-.12,.42,.62,.36,.075,.36,.03,0x46493a);
    papers(s,.36,.746,.05,.1);s.of('metal');s.lathe(.36,.746,-.2,[[.04,0],[.045,.11],[.042,.115]],steel,undefined,12);s.of();
  });
  pressure.name='LobbyBloodPressure';pressure.position.set(14.78,0,-6.72);pressure.rotation.y=-Math.PI/2;
  block(zone,13.94,-7.29,15.12,-6.14,1.1);
}

function doorway(zone,art){
  // What stands just inside any hospital's doors: leaflets, masks and a bottle of hand gel.
  const table=addModel(art,'lobby-leaflets',s=>{
    s.of('wood');s.rounded(0,.78,0,1.25,.045,.52,.016,oak);for(const z of [-.2,.2])s.box(0,.715,z,1.12,.08,.022,0x5f432f);
    for(const x of [-.56,.56])for(const z of [-.2,.2]){s.box(x,.38,z,.045,.76,.045,0x5f432f);s.of('rubber');s.box(x,.008,z,.05,.016,.05,ink);s.of('wood');}
    // Wire rack, leaflets on both faces, some pockets empty.
    s.of('metal');for(const e of [-.58,.58])s.tube([[e,.80,-.04],[e,1.24,-.15],[e,1.24,-.17],[e,.80,-.28]],.006,steel,7,.2);
    const sheets=[ivory,0x7a5144,0x8aa196,0xbfb48f,0x54686c];
    for(const side of [-1,1])for(let r=0;r<2;r++){
      const y=.835+r*.20,z=-.16+side*(.105-r*.045);s.of('metal');s.tube([[-.58,y,z+side*.022],[.58,y,z+side*.022]],.004,steel,1);s.tube([[-.58,y+.07,z+side*.018],[.58,y+.07,z+side*.018]],.004,steel,1);
      for(let i=0;i<5;i++){
        if((i*3+r*2+side)%7===0)continue;
        const x=-.46+i*.23,c=sheets[(i+r*2+(side>0?0:3))%5],lean=side*-.2;s.of('plain');
        for(let k=0;k<2;k++)s.box(x+.006*k,y+.095+.004*k,z-side*.006*k,.145,.205,.004,k?ivory:c,0,0,lean);
        s.box(x,y+.155,z+side*-.009+side*.003,.115,.035,.0016,c===ivory?0x3f625b:ivory,0,0,lean);s.box(x,y+.09,z+side*.0055,.115,.05,.0016,c===ivory?0x8aa196:0x6f7a6c,0,0,lean);
      }
    }
    s.of('rubber');s.lathe(.44,.803,.13,[[.036,0],[.038,.01],[.038,.13],[.016,.155],[.016,.17]],0xa9bab2,undefined,14);s.of('metal');s.cylinder(.44,.985,.13,.006,.006,.03,steel);s.box(.44,1.0,.15,.022,.012,.06,ivory);s.of('plain');s.box(.44,.87,.169,.045,.06,.002,0x54686c);
    papers(s,-.2,.803,.12,.12);papers(s,.10,.803,.15,-.4,2);s.of();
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
  // Coloured lines on the terrazzo: red for the lifts, yellow for the windows, blue for the pharmacy, green for the consulting rooms.
  const lines=addModel(art,'lobby-floor-lines',s=>{
    const run=(c,...p)=>{for(let i=0;i+3<p.length;i+=2){const [x1,z1,x2,z2]=p.slice(i,i+4);s.box((x1+x2)/2,.004,(z1+z2)/2,Math.abs(x2-x1)+.09,.005,Math.abs(z2-z1)+.09,c);}};
    // Past the tree they go together, and part in the hall.
    run(0x9d4032,-7.8,7.7,-7.8,6.72,-2.56,6.72,-2.56,4.20,.1,4.20,.1,1.6,-.55,1.6,-.55,-5.1);
    run(0xc99d3f,-7.62,7.7,-7.62,6.90,-2.38,6.90,-2.38,4.38,.2,4.38);
    run(0x3c7288,-7.44,7.7,-7.44,7.08,-2.92,7.08,-2.92,-3.35,8.9,-3.35,8.9,-3.9,15.1,-3.9);
    run(0x4f7a52,-7.26,7.7,-7.26,7.26,-2.74,7.26,-2.74,-3.17,9.08,-3.17,9.08,-3.72,11,-3.72,11,-7.7);
  });
  lines.name='LobbyGuideLines_floor';lines.receiveShadow=true;lines.castShadow=false;
}

function ceiling(zone,art){
  const frames=addModel(art,'lobby-ceiling-frames',s=>{
    s.ring(TREE[0],3.9,TREE[1],1.5,.05,edge,Math.PI/2);s.ring(TREE[0],3.9,TREE[1],1.14,.05,edge,Math.PI/2);s.ring(TREE[0],3.9,TREE[1],2.9,.05,edge,Math.PI/2);s.ring(TREE[0],3.9,TREE[1],2.54,.05,edge,Math.PI/2);
    s.box(3,3.93,4.4,9.2,.12,.62,ink);
    for(const x of [-1.2,1.0,3.2,5.4])s.box(x,3.93,-5.0,1.7,.1,.62,ink);
  });
  frames.name='LobbyCeilingFrames';frames.castShadow=false;
  const glow=(name,color,geometry,x,y,z)=>{
    const lamp=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color}));lamp.name=name;lamp.position.set(x,y,z);
    lamp.userData.practicalEmitter=true;lamp.userData.baseColor=color;art.add(lamp);
  };
  glow('LobbyRingLamp',0xffe2b0,new THREE.TorusGeometry(1.32,.07,8,40).rotateX(Math.PI/2),TREE[0],3.86,TREE[1]);
  glow('LobbyYardLamp',0xcfe0ce,new THREE.TorusGeometry(2.72,.05,8,56).rotateX(Math.PI/2),TREE[0],3.87,TREE[1]);
  glow('LobbyWindowTrough',0xffe6bd,new THREE.BoxGeometry(8.9,.03,.4),3,3.86,4.4);
}

export function furnishLobbyHall(zone,art){
  columns(zone,art);nameWall(art);rosterWall(zone,art);waiting(zone,art);queue(zone,art);
  vestibule(zone,art);planter(zone,art);services(zone,art);doorway(zone,art);floorLines(art);ceiling(zone,art);
}
