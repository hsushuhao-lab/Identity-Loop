import * as THREE from 'three';
import {asset,solid} from './ArtDetails.js';
import {nightTexture} from './ArtPass2Assets.js';
import {drawSharedPhoto,preloadSharedPhoto} from './SharedMediaArt.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';

const finish=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function group(parent,name,x,y,z){
  const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(parent,geometry,material,x,y,z){
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
}
function print(parent,x,y,z,w,h,lines,{bg='#d7cdad',ink='#2d3831',flat=false}={}){
  const sheet=document.createElement('canvas');sheet.width=320;sheet.height=144;
  const ctx=sheet.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,320,144);
  ctx.fillStyle=ink;ctx.font='bold 30px sans-serif';ctx.fillText(lines[0],15,44,289);
  ctx.fillRect(16,57,288,2);ctx.font='22px sans-serif';ctx.fillText(lines[1],16,94,286);
  const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;
  const face=mesh(parent,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.88}),x,y,z);
  if(flat)face.rotation.x=-Math.PI/2;return face;
}
function readable(zone,object,id,label,title,pages){
  object.userData={interactable:true,id,type:'archive_document',label,documentTitle:title,pages};
  zone.interactables.push(object);
}
function drinkware(parent,x,y,z,pot){
  const profile=pot?[[0,0],[.100,0],[.117,.038],[.115,.30],[.082,.342],[.067,.35],[.067,.39],[0,.39]]:
    [[0,0],[.053,0],[.062,.088],[.062,.095],[.056,.095],[.052,.013],[0,.013]];
  const glaze=finish(pot?0x536b62:0xd6cbb4,.36);
  mesh(parent,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),24),glaze,x,y,z);
  const handle=mesh(parent,new THREE.TorusGeometry(pot?.085:.032,pot?.012:.008,7,20),glaze,x+(pot?.106:.06),y+(pot?.21:.054),z);
  handle.scale.set(.65,1,1);
  if(pot)mesh(parent,new THREE.CylinderGeometry(.073,.073,.026,20),finish(0x989a88,.34,.48),x,y+.37,z);
}
function blanket(parent){
  const mat=finish(0xbfae89);mat.side=THREE.DoubleSide;
  const map=document.createElement('canvas');map.width=map.height=64;
  const ctx=map.getContext('2d');ctx.fillStyle='#a9aaa0';ctx.fillRect(0,0,64,64);
  for(const [pos,width,color] of [[3,9,'#677267'],[16,2,'#575949'],[39,3,'#c4b194']]){
    ctx.fillStyle=color;ctx.fillRect(pos,0,width,64);ctx.fillRect(0,pos,64,width);
  }
  mat.map=new THREE.CanvasTexture(map);mat.map.colorSpace=THREE.SRGBColorSpace;
  mat.map.wrapS=mat.map.wrapT=THREE.RepeatWrapping;mat.map.repeat.set(2.5,4);
  const geo=new THREE.PlaneGeometry(.47,1,10,15),p=geo.attributes.position;
  // Follow the crest, back cushion, seat and front apron without levitating above them.
  const path=[[.96,-.222],[.96,-.18],[.93,-.145],[.59,-.10],[.534,-.063],[.515,.22],[.515,.37],[.48,.432],[.27,.445]];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=(.5-p.getY(i))*(path.length-1),j=Math.min(Math.floor(v),path.length-2),t=v-j;
    p.setXYZ(i,x-.81,THREE.MathUtils.lerp(path[j][0],path[j+1][0],t)+.007*Math.cos(x*48),THREE.MathUtils.lerp(path[j][1],path[j+1][1],t)+.006*Math.cos(x*39));
  }
  geo.computeVertexNormals();mesh(parent,geo,mat,0,0,0);
}

function wovenMat(parent){
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#696349';ctx.fillRect(0,0,480,256);
  for(const [inset,width,ink] of [[6,2,'#c4b48b'],[12,5,'#443b30'],[20,1,'#d1bd92'],[30,2,'#9d8c67']]){
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.strokeRect(inset,inset,480-2*inset,256-2*inset);
  }
  ctx.fillStyle='rgba(235,207,152,.13)';for(let j=1;j<256;j+=3)ctx.fillRect(0,j,480,1);
  ctx.fillStyle='rgba(41,34,24,.12)';for(let j=2;j<480;j+=4)ctx.fillRect(j,0,1,256);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  const rug=mesh(parent,new THREE.PlaneGeometry(3.75,1.98),new THREE.MeshStandardMaterial({map,roughness:1}),65.95,.006,-8.86);
  rug.rotation.x=-Math.PI/2;rug.raycast=()=>{};
}

export function dressGuardBreakRoom(zone){
  const {art,colliders}=zone,m=zone.gf.materials;
  wovenMat(art);
  const walnut=finish(0x4c352a),brass=finish(0x9b8960,.43,.42),cloth=finish(0x67745c,.95);
  const sofa=group(art,'Second2F_GuardSettee',66.70,0,-9.70);
  for(const x of [-1.11,1.11])for(const z of [-.21,.31])solid(sofa,walnut,[x,.095,z],[.095,.19,.095]);
  solid(sofa,walnut,[0,.255,.04],[2.48,.22,.72],.045);
  for(const x of [-.76,0,.76]){
    solid(sofa,cloth,[x,.436,.10],[.75,.16,.66],.065);
    solid(sofa,cloth,[x,.712,-.234],[.75,.49,.18],.07).rotation.x=-.13;
  }
  for(const x of [-1.18,1.18])solid(sofa,walnut,[x,.53,.045],[.085,.40,.76],.035);
  blanket(sofa);CollisionFactory.addBox(colliders,66.70,.48,-9.65,2.48,.96,.82);

  // One solid dining table supports the existing route tape at y=.8325.
  const table=group(art,'Second2F_GuardRestDesk',65.31,0,-8.58);
  solid(table,m.doorWood,[0,.795,0],[1.58,.075,.85],.035);
  for(const x of [-.66,.66])for(const z of [-.30,.30])solid(table,walnut,[x,.379,z],[.072,.758,.072]);
  drinkware(table,-.51,.8325,.18,false);
  CollisionFactory.addBox(colliders,65.31,.416,-8.58,1.58,.832,.85);

  const hutch=group(art,'Second2F_TeaCabinet',68.84,0,-9.61);
  solid(hutch,walnut,[0,.41,0],[1.62,.82,.82],.035);
  solid(hutch,m.doorWood,[0,.85,0],[1.72,.06,.90],.025);
  for(const x of [-.40,.40]){
    solid(hutch,m.doorWood,[x,.44,.418],[.74,.65,.028]);
    solid(hutch,brass,[x,.66,.449],[.16,.022,.035]);
  }
  drinkware(hutch,.32,.88,-.07,true);drinkware(hutch,.57,.88,.20,false);
  const book=group(hutch,'GuardBreakBook',-.32,.88,.08);book.rotation.y=-.16;
  solid(book,finish(0x674133),[0,.018,0],[.45,.036,.33]);
  print(book,0,.037,0,.415,.294,['夜班茶水簿','杯子洗好　杯口朝下'],{flat:true});
  readable(zone,book,'SECURITY_201_BREAK_BOOK','翻看茶水簿','201 警衛休息室｜茶水簿',[
    '封面帶著杯底印。第一欄記暖水瓶添水的時候，第二欄記換班的人喝了幾杯。好幾天都只畫著兩個圓圈。',
    '有人在末頁寫：「坐下來喝。上次你把茶放涼了，杯耳一直朝著門口。」下面多了一個很淡的圓圈。'
  ]);
  CollisionFactory.addBox(colliders,68.84,.44,-9.61,1.72,.88,.90);

  const lamp=group(art,'GuardReadingLamp',63.25,0,-9.56);
  mesh(lamp,new THREE.CylinderGeometry(.18,.23,.07,24),brass,0,.035,0);
  mesh(lamp,new THREE.CylinderGeometry(.018,.024,1.39,12),brass,0,.765,0);
  const shade=finish(0xc3a278);shade.side=THREE.DoubleSide;shade.emissive.setHex(0xcda873);shade.emissiveIntensity=.42;
  mesh(lamp,new THREE.CylinderGeometry(.18,.35,.39,32,1,true),shade,0,1.59,0);
  const glow=new THREE.PointLight(0xffbd7a,8.4,5.8,2);glow.position.set(0,1.46,0);lamp.add(glow);
  CollisionFactory.addBox(colliders,63.25,.73,-9.56,.38,1.46,.38);

  const frame=group(art,'GuardReservoirPainting',66.91,1.86,-10.258);
  solid(frame,walnut,[0,0,0],[1.87,1.30,.077],.016);
  solid(frame,finish(0xc5bca0),[0,0,.043],[1.78,1.20,.016]);
  const picture=new THREE.MeshStandardMaterial({map:nightTexture('guard-rest-reservoir','#807d65'),roughness:.94});
  mesh(frame,new THREE.PlaneGeometry(1.62,1.08),picture,0,0,.053);
  readable(zone,frame,'SECURITY_201_RESERVOIR','查看山水畫背的短箋','《末班以後》｜畫框背面',[
    '山腳的水快黑了。對岸只有兩扇窗還亮著，光在水面拖得很長。紙邊壓著一道舊指印。',
    '「借你們掛到春天。末班車走了，我在對岸煮麵。值夜班的人抬頭，總得有盞燈可看。」落款的地方只畫了兩扇小窗。'
  ]);
}

function cameraFeeds(parent){
  const wall=group(parent,'Second2F_CCTVWall',74,1.8,-10.19);
  const casing=finish(0x303934),bezel=finish(0x151e1e);
  solid(wall,casing,[0,0,0],[3.12,1.65,.20],.04);
  const channels=['station','desk','archive','dispatch','wheelchair','storage'];
  channels.forEach((key,i)=>{
    const x=(i%3-1)*1.00,y=i<3?.373:-.373;
    solid(wall,bezel,[x,y,.12],[.95,.69,.085],.036);
    const canvas=document.createElement('canvas');canvas.width=300;canvas.height=196;
    const ctx=canvas.getContext('2d'),map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    mesh(wall,new THREE.PlaneGeometry(.86,.55),new THREE.MeshBasicMaterial({map}),x,y+.016,.165);
    const paint=()=>{
      ctx.fillStyle='#1c3234';ctx.fillRect(0,0,300,196);
      drawSharedPhoto(ctx,key,0,0,300,196,{cctv:true});
      ctx.fillStyle='rgba(18,49,42,.21)';ctx.fillRect(0,0,300,196);
      ctx.fillStyle='rgba(6,16,16,.22)';for(let j=0;j<196;j+=4)ctx.fillRect(0,j,300,1);
      ctx.fillStyle='#cad7c8';ctx.font='15px monospace';ctx.fillText('CH 0'+(i+1)+'   PLAY',12,24);
      map.needsUpdate=true;
    };
    paint();if(typeof Image!=='undefined')void preloadSharedPhoto(key).then(()=>{if(wall.parent)paint();}).catch(()=>{});
  });
}

export function dressSecurityControlRoom(zone){
  const {art,colliders}=zone,m=zone.gf.materials;
  const steel=finish(0x53666a,.52,.32),casework=finish(0x344247),edge=finish(0x222e31,.50);
  const desk=group(art,'Second2F_SecurityControlDesk',73.0,0,-8.70);
  for(const x of [-.81,.81])solid(desk,casework,[x,.35,0],[.37,.70,.65],.035);
  solid(desk,steel,[0,.75,0],[2.10,.10,.91],.035);
  solid(desk,edge,[0,1.07,-.18],[1.12,.55,.22],.04);
  print(desk,0,1.07,-.064,.96,.435,['席位 01　即時回放','訊號已接入　▸'],{bg:'#183b3b',ink:'#bed1b2'});
  const controls=solid(desk,edge,[0,.835,.20],[.96,.085,.31],.025);
  for(let j=0;j<6;j++)solid(controls,j===5?m.wallBumper:steel,[-.365+j*.092,.054,.04],[.058,.025,.055],.006);
  const dial=mesh(controls,new THREE.CylinderGeometry(.078,.082,.024,20),steel,.325,.055,0);
  solid(dial,edge,[.033,.014,0],[.043,.006,.009]);
  asset(art,'officeChair',[73,0,-7.69],[.91,.91,.91],Math.PI);
  // A wide approach on either side leaves the keyboard and the archive independently reachable.
  CollisionFactory.addBox(colliders,73,.40,-8.70,2.1,.80,.91);
  cameraFeeds(art);

  const deck=group(art,'Second2F_Recorders',71.72,0,-9.91);
  solid(deck,casework,[0,.55,0],[1.15,1.1,.59],.028);
  for(const y of [.84,.52]){
    solid(deck,edge,[0,y,.31],[1.04,.24,.04]);
    solid(deck,steel,[-.17,y+.025,.336],[.55,.044,.015]);
    solid(deck,edge,[-.17,y+.02,.348],[.48,.011,.009]);
    mesh(deck,new THREE.CylinderGeometry(.041,.047,.018,16),steel,.34,y,.34).rotation.x=Math.PI/2;
  }
  print(deck,0,.216,.299,.91,.11,['錄影封存機　A / B','入帶前確認防寫鎖'],{bg:'#36464b',ink:'#d6d5bf'});
  solid(art,steel,[72.34,.83,-10.267],[1.24,.055,.042]);
  solid(art,steel,[72.92,.91,-10.267],[.055,.21,.042]);
  CollisionFactory.addBox(colliders,71.72,.55,-9.91,1.15,1.1,.60);

  const rack=group(art,'Second2F_SecurityArchiveShelf',76.63,0,-9.91);
  solid(rack,edge,[0,1.09,-.21],[1.72,2.18,.08]);
  for(const x of [-.84,.84])solid(rack,steel,[x,1.09,0],[.055,2.18,.48]);
  const tapes=new THREE.InstancedMesh(new THREE.BoxGeometry(.111,.252,.32),finish(0x283134),33);
  const labels=new THREE.InstancedMesh(new THREE.BoxGeometry(.072,.117,.007),finish(0xb9b8a4),33);
  rack.add(tapes,labels);const matrix=new THREE.Matrix4();let slot=0;
  for(let row=0;row<4;row++){
    const y=.18+row*.40;solid(rack,steel,[0,y,0],[1.72,.045,.47]);
    for(let i=0;i<(row===2?6:9);i++){
      const x=-.685+i*.15;
      tapes.setMatrixAt(slot,matrix.makeTranslation(x,y+.149,.028));
      labels.setMatrixAt(slot++,matrix.makeTranslation(x,y+.17,.191));
    }
  }
  const index=group(rack,'SecurityTapeIndex',0,1.89,.055);
  solid(index,steel,[0,0,0],[1.38,.33,.042]);
  print(index,0,0,.023,1.32,.282,['錄影帶索引','01–06　存檔架 / 調閱後歸位']);
  readable(zone,index,'SECURITY_202_TAPE_INDEX','閱讀帶庫索引','202 監控室｜錄影帶索引',[
    '帶盒豎著收，每盒在書脊貼一張日期籤。架上缺帶時，先把白色代用卡留在原格，等調閱的人送回來。',
    '背面註記：「牆上六格是存檔回放。要找現在的畫面，請用桌上操作台。」旁邊留著一枚已經褪色的倒帶箭頭。'
  ]);
  CollisionFactory.addBox(colliders,76.63,1.09,-9.91,1.72,2.18,.48);
  const glow=new THREE.PointLight(0x89c5bf,5.2,5.4,2);glow.position.set(74,1.67,-9.68);art.add(glow);
}
