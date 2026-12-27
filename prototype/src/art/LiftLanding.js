import {furnishLiftHall} from './LiftHalls.js';
import * as THREE from 'three';
import {landingFurniture,recorder} from './LandingServices.js';
import {addModel} from './NightFurnishings.js';
import {lostProperty,mountLostProperty} from './LostProperty.js';
import {closureNotice} from './ClosureNotice.js';
import {soundManager} from '../audio/SoundManager.js';
import {foyerDepth} from '../world/shared/FloorSkeleton.js';

const oak=0x594233,brass=0xa18452,iron=0x33413c;
/** Halls without a wall in front of the lifts: where the two benches and the notice board stand instead, [x,z,yaw]. */
const H=Math.PI/2,SEATS={first_campus_5f:[[-5.05,-5.65,0],[6.84,-5.65,0]],first_campus_7f:[[-5.5,3.52,2*H],[7.7,-3.28,-H]]};
const BOARDS={first_campus_5f:[-2.72,-5.746,0],first_campus_7f:[-7.746,-1.62,H]};
const headings={
  first_campus_1f:'掛號大廳　／　警衛台',first_campus_2f:'急診檢傷　／　201・202 門診',
  first_campus_3f:'↑　晨會教室　　圖書室・316・文史館　→',first_campus_4f:'護理站　／　401 – 409',
  first_campus_5f:'←　手術　　加護病房　　洗腎　→',first_campus_7f:'←　值班室　　交誼廳　　配膳間　→',
  first_campus_8f:'←　院史館　　↑　舊禮堂・天橋　　空中花園　→',second_campus_1f:'夜間出入口　／　警衛台',
  second_campus_5f:'護理站　／　五樓病房',second_campus_2f:'連通道　／　監控室 202',phantom_6f:'臨床技能中心',
  b1_dispatch_hub:'後勤工務　／　電梯'
};
export function printed(w,h,draw){
  const paper=document.createElement('canvas');paper.width=w;paper.height=h;
  draw(paper.getContext('2d'));
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function face(parent,map,width,height,x,y,z,yaw=0){
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  plane.position.set(x,y,z);plane.rotation.y=yaw;parent.add(plane);
  return plane;
}

export function sealDesign(id,insideArchive=false){
  return id==='phantom_6f'||id==='b2_archive'||(id==='first_campus_3f'&&insideArchive)?paperCharm:closureNotice;
}

export function paperCharm(c){
  c.fillStyle='#c69946';c.fillRect(3,2,122,498);
  c.fillStyle='#e5bc60';c.fillRect(6,3,116,489);
  c.strokeStyle='#972e1c';c.lineWidth=3;c.strokeRect(11,13,106,467);
  c.lineCap='round';c.lineJoin='round';
  const ink=(w,...points)=>{
    c.lineWidth=w;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke();
  };
  for(const x of [32,64,96])ink(6,x-12,53,x+4,23,x+11,62,x-7,81);
  ink(8,23,111,104,95,51,154,29,159,64,114,99,152);
  ink(4,25,183,102,169,35,210,95,203,64,232,25,246,55,194);
  ink(7,68,138,62,308,40,350,30,302,94,270,80,345,104,321);
  ink(3,38,272,22,260,25,312,96,231,105,281,64,313,57,387,83,366);
  c.strokeRect(29,398,70,66);c.strokeRect(34,403,60,56);
  c.fillStyle='#992f1e';c.font='bold 26px serif';c.textAlign='center';
  c.fillText('夜巡',64,429);c.fillText('平安',64,454);
  for(let i=0;i<1300;i++){
    c.fillStyle=i%3?'#4a25121c':'#ffdd8455';c.fillRect(i*271%127,i*i*11%499,1+i%4,2);
  }
  for(const y of [119,287,460]){
    c.fillStyle='#50261935';c.fillRect(4,y,118,3);c.fillStyle='#ffe09b8a';c.fillRect(4,y+3,118,2);
  }
}

function bench(s,color){
  for(const x of [-.82,.82]){
    s.box(x,.225,.31,.065,.45,.07,iron);s.box(x,.03,.31,.085,.06,.46,iron);
  }
  s.box(0,.385,.32,2.12,.09,.09,iron);
  for(const x of [-.7,0,.7]){
    s.rounded(x,.476,.33,.66,.092,.50,.036,color);
    s.rounded(x,.753,.132,.66,.405,.094,.042,color,-.095);
    s.box(x,.77,.184,.55,.008,.006,iron);
  }
  for(const x of [-1.06,1.06]){
    s.box(x,.54,.475,.033,.27,.033,brass);s.rounded(x,.68,.32,.056,.046,.4,.015,oak);
  }
}

export function dressLanding(zone,id){
  if(id==='b2_archive')return;
  const core=zone.verticalCore;
  const compact=id==='second_campus_2f',service=id==='b1_dispatch_hub';
  const root=new THREE.Group();root.name='LiftLanding';
  if(core)core.root.add(root);
  else if(service||id==='phantom_6f'){
    zone.zoneGroup.add(root);
    if(service){root.position.set(8.7,0,-4.2);root.rotation.y=Math.PI/2;}
  }else return;
  const second=id.startsWith('second'),open=foyerDepth(id);
  const wings=[];
  if(core&&!compact){
    const color=second?0x215f68:id.endsWith('4f')||id.endsWith('2f')?0x953d30:0x526a52;
    for(const side of [-1,1]){
      const seat=addModel(root,'waiting-bench-'+color,s=>bench(s,color));
      const [sx,sz,yaw]=SEATS[id]?.[side<0?0:1]||[side*3.14,-3.65-open,0];seat.position.set(sx,0,sz);seat.rotation.y=yaw;seat.updateWorldMatrix(true,false);
      zone.colliders.push(new THREE.Box3().setFromObject(seat));
      wings.push(seat);
    }
    const ward=!!zone.wardDoor;
    const keepsake=addModel(wings[second?0:1],ward?'landing-folded-blanket':'landing-effects',s=>{
      if(ward){
        for(let i=0;i<3;i++){
          s.rounded(0,.036+i*.072,0,.38,.072,.27,.026,i===1?0x939483:0xb8b69b);
          s.box(-.106,.036+i*.072,.136,.032,.056,.003,0x56716d);
        }
        s.sheet(0,.219,.042,.37,.38,0xa8ac95,.08,(u,v)=>.004*Math.sin(u*64)-Math.max(0,v-.097)*.72);
      }else{
        s.box(0,.135,0,.23,.27,.14,0xb09265);
        s.box(0,.249,0,.234,.035,.145,0x805c3f);
        s.box(0,.14,.071,.127,.101,.003,0xd2c29c);
        for(let i=0;i<4;i++)s.box(-.012,.165-i*.017,.074,.074,.005,.002,0x695b49);
        for(const x of [-.055,.055])s.ring(x,.27,0,.042,.005,oak);
        s.sheet(-.218,.003,.029,.155,.195,0xcbc49e,.21,(u,v)=>.002+.14*Math.max(0,v-.05));
      }
    });
    keepsake.position.set(second?.7:-.7,.522,.336);
  }
  const text=headings[id]||'護理站　／　病房區';
  const bins=landingFurniture(zone,id,root);
  mountLostProperty(zone,root,id,printed,face);
  face(bins,printed(512,66,c=>{
    c.fillStyle='#ece6cd';c.textAlign='center';c.font='bold 38px sans-serif';
    c.fillText('一般垃圾',119,47);c.fillText('資源回收',394,47);
  }),.83,.11,0,.541,.214);
  if(core){
    const trim=second?0x644039:0x285952;
    const header=addModel(root,'landing-sign-'+trim,s=>{
      for(const x of [-1.01,1.01])s.box(x,.301,0,.025,.41,.027,iron);
      s.box(0,0,0,2.89,.45,.135,iron);
      s.box(0,-.214,.033,2.83,.016,.088,brass);
      s.box(0,0,.069,2.806,.383,.012,trim);
    });
    header.name='LandingHeader';header.position.set(0,2.694,-2.84);
    face(header,printed(1024,136,c=>{
      c.fillStyle=second?'#572f28':'#123b38';c.fillRect(0,0,1024,136);
      c.fillStyle='#d8cc9e';c.fillRect(0,0,173,136);
      c.textAlign='center';c.fillStyle='#263630';c.font='bold 79px serif';c.fillText(id.match(/_(\d)f/)?.[1]+'F',86,96);
      c.fillStyle='#ede4c6';c.font='bold 59px sans-serif';c.fillText(text,557,89,690);
      c.font='bold 80px sans-serif';if(!/[←→]/.test(text))c.fillText('↑',948,92);
    }),2.78,.373,0,0,.077);
    face(header,printed(768,104,c=>{
      c.fillStyle=second?'#572f28':'#123b38';c.fillRect(0,0,768,104);
      c.fillStyle='#eee2bf';c.font='bold 47px sans-serif';c.textAlign='center';
      c.fillText(lostProperty[id]?'←　失 物 招 領　　　 電 梯　↑':'電 梯　↑',384,68);
    }),2.78,.373,0,0,-.07,Math.PI);
    const directory=addModel(root,'landing-directory',s=>{
      s.box(0,0,0,1.018,1.27,.074,iron);
      for(const y of [-.613,.613])s.box(0,y,.038,1.036,.026,.029,brass);
    });
    directory.position.set(compact?2.86:3.37,1.72,3.852);directory.rotation.y=Math.PI;directory.name='LandingDirectory';
    const floors=second?[[5,'病房・日光室'],[2,'監控室・檢驗科'],[1,'候車室・洗衣房','運動場・理髮部']]:
      [[8,'院史館・跨院天橋','空中花園・舊禮堂'],[7,'老人安養中心','露台花園・佛堂'],[5,'手術室・加護病房','洗腎室'],[4,'病房・復健室','物理治療・職能復健'],[3,'316・圖書室','閱覽區・晨會教室'],[2,'急診・放射科','門診 203–208'],[1,'掛號・福利社','中央廚房・祈禱室']];
    face(directory,printed(400,492,c=>{
      c.fillStyle=second?'#422d26':'#17332f';c.fillRect(0,0,400,492);
      c.font='bold 36px serif';c.fillStyle='#dfce9e';c.fillText('青 嶺　樓 層 索 引',36,61);
      floors.forEach(([floor,title,more],i)=>{
        const step=second?116:Math.min(75,Math.floor(399/floors.length)),y=(second?93:84)+i*step,here=id.includes('_'+floor+'f');
        c.fillStyle=here?'#cab88a':'#98896b';c.fillRect(13,y,374,here?Math.min(67,step-4):1);
        c.fillStyle=here?'#26332b':'#d4cbae';c.font='bold '+(step<70?31:38)+'px serif';c.fillText(floor+'F',32,y+(step<70?37:47));
        c.font=(step<70?25:29)+'px sans-serif';c.fillText(title,111,y+(more?step<70?26:33:45),272);if(more){c.font=(step<70?19:22)+'px sans-serif';c.fillText(more,112,y+(step<70?48:60),268);}
      });
    }),.954,1.175,0,0,.038);
    if(!compact){
      const board=addModel(root,'landing-bulletin',s=>{
        s.box(0,0,-.057,1.77,.94,.18,oak);
        s.box(0,0,.036,1.704,.87,.016,0x354d42);
        s.box(0,-.462,.042,1.78,.045,.104,brass);
      });
      // On an open floor there is masonry only to the left of the glass.
      const [bx,bz,yaw]=BOARDS[id]||[open?-5.6:3.24,-3.746-open,0];board.position.set(bx,1.786,bz);board.rotation.y=yaw;
      face(board,printed(768,386,c=>{
        const heading=id==='first_campus_5f'?'手術・探病須知':zone.wardDoor?'病房探視須知':id.endsWith('1f')?'夜間門診公告':id.endsWith('2f')?'急診陪病須知':'院內公佈欄';
        c.font='bold 37px serif';c.fillStyle='#d7cdab';c.fillText(heading,38,48);
        c.fillStyle='#afa477';c.fillRect(37,65,697,2);
        for(const [i,title] of ['值班簽全名','借鑰匙要書面','不詳者協尋'].entries()){
          c.save();c.translate(47+i*235,93);c.rotate([.023,-.032,.016][i]);
          c.fillStyle=['#b6b6a2','#c9ba96','#b4997c'][i];c.fillRect(0,0,198,252);
          c.fillStyle='#682f28';c.fillRect(93,-2,13,13);
          c.font='bold 24px serif';c.fillText(title,23,48);
          for(let k=0;k<10;k++){
            c.fillStyle='#70634f';c.fillRect(20,74+k*14,157-(k%4)*9,3);
          }
          if(i===1)for(let k=0;k<4;k++)c.fillRect(36+k*36,73,2,129);
          c.strokeStyle='#813e33';c.lineWidth=3;c.strokeRect(132,196,42,42);c.restore();
        }
      }),1.66,.835,0,0,.046);
    }
    if(['first_campus_4f','first_campus_2f','second_campus_5f'].includes(id)){
      const deck=recorder(wings[0]);
      deck.position.set(0,.522,.335);
      face(deck,printed(240,34,c=>{
        c.font='bold 29px monospace';c.fillStyle='#661f12';c.fillText('017  ● REC',22,28);
      }),.2,.028,.034,.04,.116);
      deck.userData={id:'call:'+id,type:'last_call',interactable:true,label:'播放長椅上的紅色錄音機'};
      zone.interactables.push(deck);
    }
  }
  if(core){
    const halls=!compact;
    for(const x of halls?[-3.7,3.7]:[-.62]){
      const bulb=new THREE.PointLight(second?0xffce91:0xd9e4c9,halls?13:9.2,halls?8.6:7.8,2);
      bulb.position.set(x,halls?2.7:2.53,halls?-.35:-1.45);root.add(bulb);
    }
    furnishLiftHall(zone,id,root);
  }
  const map=printed(128,512,sealDesign(id));
  const seal=face(root,map,.132,.52,-1.65,1.61,core?3.874:service?.135:1.84,Math.PI);
  seal.name='LiftPaperSeal';seal.rotation.z=-.022;
  if(compact){
    for(const [x,y,r] of [[1.48,1.79,.09],[1.71,1.68,-.08],[1.94,1.62,.04]]){
      const slip=face(root,map,.11,.44,x,y,-3.79);slip.rotation.z=r;slip.raycast=()=>{};
    }
  }
  if(core)zone.updateLanding=watchLanding(root,core.origin,id);
}

export function wetSole(c){
  c.fillStyle='#170f0bf5';c.strokeStyle='#b4c8b8a8';c.lineWidth=2;
  c.beginPath();c.moveTo(46,96);
  c.bezierCurveTo(17,38,120,38,109,102);
  c.bezierCurveTo(92,169,119,203,78,221);
  c.bezierCurveTo(44,231,31,201,53,166);
  c.quadraticCurveTo(75,128,46,96);c.stroke();c.fill();
  for(const [x,y,r] of [[32,39,15],[58,30,10],[79,34,9],[95,44,7],[107,56,5]]){
    c.beginPath();c.ellipse(x,y,r,r*1.26,-.15,0,Math.PI*2);c.stroke();c.fill();
  }
  for(let i=0;i<620;i++){
    c.fillStyle=i%7?'#140e0a4a':'#b5c3ae65';c.fillRect((i*71)%127,(i*i*31)%251,1+i%3,1+i%4);
  }
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<770;i++){c.fillStyle='#0008';c.fillRect(i*101%127,i*i*61%253,1+i%5,1+i%2);}
}

export function wallVisitor(c){
  c.filter='blur(6px)';c.fillStyle='#060807';
  c.beginPath();c.moveTo(36,512);c.lineTo(52,301);
  c.bezierCurveTo(57,206,27,137,99,124);
  c.bezierCurveTo(102,105,72,92,95,47);
  c.bezierCurveTo(132,-6,182,41,164,90);
  c.lineTo(150,120);c.quadraticCurveTo(188,127,192,153);
  c.lineTo(211,320);c.lineTo(196,354);c.lineTo(179,235);
  c.lineTo(195,512);c.fill();
  for(let i=0;i<10;i++){
    c.lineWidth=2;c.strokeStyle='#0a0a08';c.beginPath();c.moveTo(108+i*5,41);
    c.quadraticCurveTo(174+i,71,168+i*3,127+i*6);c.stroke();
  }
}

// Leave a trail behind the camera only. A player coming to call the lift
// sees the undisturbed wall until they turn their back on it.
const origin=new THREE.Vector3(),axis=new THREE.Vector3(),offset=new THREE.Vector3();
export function torchHits(camera,figure){
  const light=camera.getObjectByName('RoundsTorch');
  if(!light?.visible||!light.intensity)return false;
  light.getWorldPosition(origin);
  figure.getWorldPosition(offset).sub(origin);
  light.target.getWorldPosition(axis).sub(origin).normalize();
  return offset.length()<=light.distance && offset.normalize().dot(axis)>Math.cos(light.angle*.88);
}

function watchLanding(root,[cx,cz],id){
  const dir=new THREE.Vector3(),point=new THREE.Vector3(cx-2.38,1.48,cz+3.86);
  const delta=new THREE.Vector3();
  const haunted=['first_campus_3f','first_campus_4f','second_campus_2f','second_campus_5f'].includes(id);
  const drift=Math.random()*.46-.23;
  let away=0,seen=0,shadow,trail;
  return (camera,dt)=>{
    const x=camera.position.x-cx,z=camera.position.z-cz;
    // The duty-room doorway is outside the landing, but within the torch's reach.
    if(shadow&&torchHits(camera,shadow)){shadow.visible=false;shadow=null;}
    if(Math.abs(x)>3.5||z< -4||z>3.68)return;
    camera.getWorldDirection(dir);
    if(!trail){
      if(Math.abs(x)>1.1||z>1.9||z< -2.7||dir.z>-.81){away=0;return;}
      away+=dt;
      if(away<.24)return;
      trail=new THREE.Group();trail.name='WetFootsteps';root.add(trail);
      const map=printed(128,256,wetSole);
      for(let i=0;i<8;i++){
        const side=i%2?1:-1;
        const foot=face(trail,map,.202,.372,side*.11+Math.sin(i*.66)*.09+drift*(1-i/8),.006,3.34-i*.51);
        foot.rotation.set(-Math.PI/2,0,side*.13);foot.scale.x=side;foot.raycast=()=>{};
        foot.material.opacity=.96-i*.042;foot.visible=false;
      }
      soundManager.playSpatialCue('step',new THREE.Vector3(cx,.06,cz+2.6));
      if(haunted||Math.random()<.36){
        shadow=face(root,printed(256,512,wallVisitor),1.23,2.46,-2.38,1.23,3.86,Math.PI);
        shadow.name='LiftWallVisitor';shadow.raycast=()=>{};
      }
    }
    if(dir.z<-.81&&Math.abs(x)<1.1){
      for(const foot of trail.children)if(foot.position.z>z+.28)foot.visible=true;
    }
    if(!shadow)return;
    const gaze=dir.dot(delta.subVectors(point,camera.position).normalize());
    if(gaze>.74||seen>0){
      seen+=dt;
      shadow.position.x=-2.38-Math.min(.44,seen*.19);
      shadow.material.opacity=.94*(1-THREE.MathUtils.smoothstep(seen,.85,2.2));
      if(seen>=2.2){shadow.visible=false;shadow=null;}
    }
  };
}
