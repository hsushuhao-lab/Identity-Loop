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
  const core=zone.verticalCore;
  const compact=id==='second_campus_2f',service=id==='b1_dispatch_hub';
  const root=new THREE.Group();root.name='LiftLanding';
  if(core)core.root.add(root);
  else if(service||id==='phantom_6f'){
    zone.zoneGroup.add(root);
    if(service){root.position.set(8.7,0,-4.2);root.rotation.y=Math.PI/2;}
  }else return;
  const second=id.startsWith('second');
  const wings=[];
  if(core&&!compact){
    const color=second?0x215f68:id.endsWith('4f')||id.endsWith('2f')?0x953d30:0x526a52;
    for(const side of [-1,1]){
      const seat=addModel(root,'waiting-bench-'+color,s=>bench(s,color));
      seat.position.set(side*3.14,0,-3.65);seat.updateWorldMatrix(true,false);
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
  if(core){
    const bulb=new THREE.PointLight(second?0xffce91:0xbddfcf,6.2,5.5,2);
    bulb.position.set(-.62,2.53,.62);root.add(bulb);
  }
  const map=printed(128,512,paperCharm);
  const seal=face(root,map,.132,.52,-1.65,1.61,core?3.874:service?.135:1.84,Math.PI);
  seal.name='LiftPaperSeal';seal.rotation.z=-.022;
  if(core){
    seal.userData={interactable:true,id:'LIFT_SEAL_'+id,type:'archive_document',label:'讀符紙背面的值夜手記',
      documentTitle:'夜巡平安　／　'+text,pages:[notes[id]||'504B 的家屬說，走出電梯後別跟著穿制服的人走。問她為什麼，她指著牆說：「他還留在這裡。」',
        '紙角有兩行不同的字。\n「窗上的手印，擦裡面還是外面？」\n「兩面我都擦過了。」']};
    zone.interactables.push(seal);
  }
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
