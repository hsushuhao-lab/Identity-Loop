import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {soundManager} from '../audio/SoundManager.js';

const oak=0x594233,brass=0xa18452,iron=0x33413c;
const headings={
  first_campus_1f:'掛號大廳　／　警衛台',first_campus_2f:'急診　／　檢傷站',
  first_campus_3f:'行政區　／　值班室 316',first_campus_4f:'護理站　／　401 – 409',
  first_campus_8f:'院史館　／　跨院天橋',second_campus_1f:'夜間出入口　／　警衛台',
  second_campus_2f:'連通道　／　監控室 202',phantom_6f:'臨床技能中心',
  b1_dispatch_hub:'後勤工務　／　電梯'
};
const notes={
  first_campus_1f:'門房說，閉院後只留一排椅子。每天早上，最靠電梯那張都還是熱的。',
  first_campus_2f:'檢傷站退回來一張空白掛號單。背面有腳趾的印子，像有人赤腳踩在還沒乾的墨上。',
  first_campus_3f:'老警衛用鉛筆寫在符背面。\n「電梯到了，別替後面的人按住門。我那晚多等了三秒，地上就多了一雙濕腳印。」',
  first_campus_4f:'408 的老先生說，牆上的人比他早一步下床。今夜替他把床推離牆邊，請勿關燈。',
  first_campus_8f:'院史館清點照片時，少了一位穿白袍的人。交班前在天橋另一側的玻璃上找到他的右手印。',
  second_campus_1f:'警衛交班。小女孩坐在最裡面，說媽媽在樓上。她畫了一張車票，叫我轉交給那個沒有影子的人。',
  second_campus_2f:'第二院區，凌晨二點十七分。監視器拍到我推著空床進了電梯。我當時就睡在簾子後面。醒來時，床輪上還滴著水。'
};

function printed(w,h,draw){
  const paper=document.createElement('canvas');paper.width=w;paper.height=h;
  draw(paper.getContext('2d'));
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

function face(parent,map,width,height,x,y,z,yaw=0){
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  plane.position.set(x,y,z);plane.rotation.y=yaw;parent.add(plane);
  return plane;
}

function paperCharm(c){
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

function screen(s,seat,color){
  for(const x of [-1.21,0,1.21]){
    s.box(x,1.21,0,.075,2.42,.135,oak);
    s.box(x,.1,0,.091,.2,.157,iron);
    s.box(x,1.07,0,.083,.04,.144,brass);
  }
  for(const y of [.09,.96,2.34])s.box(0,y,0,2.46,.11,.13,oak);
  for(const x of [-.605,.605]){
    s.box(x,.5,0,1.14,.75,.088,iron);
    s.box(x,.53,0,1.02,.61,.103,color);
    s.box(x,1.65,0,1.13,1.29,.036,0x8d9d8b);
    for(let i=-5;i<=5;i++)s.box(x+i*.097,1.65,0,.012,1.29,.05,0x61756b);
    for(const y of [1.17,2.12])s.box(x,y,0,1.14,.027,.077,oak);
  }
  if(!seat)return;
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

// The partitions are in the same local frame as the lift. Collision follows
// each screen including its bench, with the transverse aisle behind it.
export function dressLanding(zone,id){
  const core=zone.verticalCore;
  const compact=id==='second_campus_2f',service=id==='b1_dispatch_hub';
  const root=new THREE.Group();root.name='LiftLanding';
  if(core)core.root.add(root);
  else if(service||id==='phantom_6f'){
    zone.zoneGroup.add(root);
    if(service){root.position.set(8.7,0,-4.2);root.rotation.y=Math.PI/2;}
  }else return;
  const z=compact?-1.27:service?-1.55:core?-2:-2.96;
  const half=compact?1.26:service?1.85:core?1.68:1.55;
  const second=id.startsWith('second');
  const color=second?0x47615e:id.endsWith('4f')||id.endsWith('2f')?0x68504a:0x576553;
  root.updateWorldMatrix(true,false);
  const block=(x1,z1,x2,z2,h)=>zone.colliders.push(new THREE.Box3(
    new THREE.Vector3(x1,0,z1),new THREE.Vector3(x2,h,z2)).applyMatrix4(root.matrixWorld));
  const wings=[];
  for(const side of [-1,1]){
    const wing=new THREE.Group();root.add(wing);wings.push(wing);
    const along=compact||service;
    if(along){
      wing.position.set(side*half,0,compact?-.55:-1.4);
      wing.rotation.y=-side*Math.PI/2;
    }else wing.position.set(side*(half+1.25),0,z);
    const seat=!!core&&!compact;
    const panel=addModel(wing,'lift-screen-'+seat+'-'+color,s=>screen(s,seat,color));
    panel.name='LandingScreen';
    zone.colliders.push(new THREE.Box3().setFromObject(wing));
  }
  if(core&&!compact){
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
  const arch=addModel(root,'lift-header-'+half,s=>{
    for(const side of [-1,1]){
      s.box(side*(half-.04),1.59,0,.126,3.18,.18,iron);
      s.box(side*(half-.04),.12,0,.166,.24,.22,oak);
      s.box(side*(half-.04),1.04,0,.157,.042,.205,brass);
    }
    s.box(0,2.89,0,half*2,.54,.18,iron);
    s.box(0,2.635,0,half*2,.035,.235,brass);
    s.box(0,2.592,0,1.62,.052,.12,0xdad3b8);
  });
  arch.position.z=z;
  for(const side of [-1,1])block(side*(half-.04)-.07,z-.10,side*(half-.04)+.07,z+.10,3.18);
  const text=headings[id]||'護理站　／　病房區';
  if(core){
    const bulb=new THREE.PointLight(second?0xffce91:0xbddfcf,6.2,5.5,2);
    bulb.position.set(-.62,2.53,.62);root.add(bulb);
    if(compact)zone.colliders.push(new THREE.Box3().setFromObject(bedCurtain(root)));
  }
  const sign=printed(640,96,c=>{
    c.fillStyle='#183630';c.fillRect(0,0,640,96);c.strokeStyle='#998968';c.lineWidth=3;c.strokeRect(4,4,632,88);
    c.fillStyle='#dbd7b7';c.font='bold 44px serif';c.textAlign='center';c.fillText('↑　'+text,320,63);
  });
  face(root,sign,2.12,.318,0,2.87,z+(service?-.093:.093),service?Math.PI:0);
  const map=printed(128,512,paperCharm);
  const seal=face(root,map,.123,.492,-half+.04,1.64,z+.098);
  seal.name='LiftPaperSeal';seal.rotation.z=-.022;
  if(core){
    seal.userData={interactable:true,id:'LIFT_SEAL_'+id,type:'archive_document',label:'讀符紙背面的值夜手記',
      documentTitle:'夜巡平安　／　'+text,pages:[notes[id]||'504B 的家屬說，走出電梯後別跟著穿制服的人走。問她為什麼，她指著牆說：「他還留在這裡。」',
        '紙角有兩行不同的字。\n「窗上的手印，擦裡面還是外面？」\n「兩面我都擦過了。」']};
    zone.interactables.push(seal);
  }
  if(compact||!core){
    for(const [x,y,r] of [[.52,1.87,.12],[.2,1.67,-.08],[-.38,1.82,.04]]){
      const slip=face(wings[1],map,.115,.46,x,y,.044);slip.rotation.z=r;slip.raycast=()=>{};
    }
  }
  if(core)zone.updateLanding=watchLanding(root,core.origin,id);
}

function bedCurtain(root){
  const curtain=addModel(root,'203-curtain',s=>{
    s.box(0,2.66,0,1.62,.044,.044,brass);
    for(const x of [-.73,.73])s.cylinder(x,2.92,0,.012,.012,.52,iron);
    for(let i=0;i<10;i++){
      const x=i*.081-.047;
      s.ring(x,2.618,0,.052,.008,brass);
      const angle=i%2?.68:-.68;
      s.box(x,1.43,0,.107,2.3,.012,i%2?0x546f64:0x879484,0,angle);
      s.box(x,.44,0,.107,.052,.016,0xb8ad89,0,angle);
    }
  });
  curtain.position.set(2.04,0,1.06);
  return curtain;
}

function wetSole(c){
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

function wallVisitor(c){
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
function watchLanding(root,[cx,cz],id){
  const dir=new THREE.Vector3(),point=new THREE.Vector3(cx-2.38,1.48,cz+3.86);
  const delta=new THREE.Vector3();
  const haunted=['first_campus_3f','first_campus_4f','second_campus_2f','second_campus_5f'].includes(id);
  let away=0,seen=0,shadow,trail;
  return (camera,dt)=>{
    const x=camera.position.x-cx,z=camera.position.z-cz;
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
        const foot=face(trail,map,.202,.372,side*.11+Math.sin(i*.66)*.09,.006,3.34-i*.51);
        foot.rotation.set(-Math.PI/2,0,side*.13);foot.scale.x=side;foot.raycast=()=>{};
        foot.material.opacity=.96-i*.042;foot.visible=false;
      }
      soundManager.playSpatialCue('step',new THREE.Vector3(cx,.06,cz+2.6));
      if(haunted){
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
