import * as THREE from 'three';
import {attachSeal} from './ClosureNotice.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Anchors are on the room side of the masonry. Yaw is in quarter turns.
const arrangements = {
  first_campus_1f: [
    ['queue',17.8,-1.55,-1,'夜間候位','末班志工收走號碼牌之前，會把長椅逐排看過一遍。最後一格留給自己走不到窗口的人。'],
    ['rain',-13.8,-1.15,1,'訪客寄傘處']
  ],
  first_campus_2f: [
    ['linen',18.05,-3.3,0,'急診備用毯','值夜的人把毛毯摺成三層，開口朝外。這樣等候的人單手就能抽出一條。'],
    ['tea',9.2,-6.25,1,'值班茶水']
  ],
  first_campus_3f: [
    ['tea',6.25,2.70,0,'辦公室茶櫃','保溫壺底的圓印已經洗不掉。有人在杯墊背面寫了「要去巡房，先等茶涼」。'],
    ['files',-21.89,4.43,1,'行政留件'],
    ['archive',-11.47,-6.65,1,'科秘書舊卷'],
    ['archive',21.85,1.7,2,'院史索引'],
    ['peg',15.88,4.55,-1,'器材保養']
  ],
  first_campus_8f: [
    ['archive',-6.6,-3.3,0,'展廊寄存','棉布手套、鉛筆和一排空卡套都在這裡。展間閉館時，只收照片，玻璃上的指印要留到隔天才能擦。']
  ],
  skybridge: [
    ['gauge',6.95,1.80,2,'西端伸縮縫','銅尺記錄的是兩棟樓之間的距離。冷天和暖天，指針會停在不同的刻痕。'],
    ['gauge',52.9,-1.80,0,'東端風雨尺']
  ],
  second_campus_1f: [
    ['rain',77.8,-.55,-1,'山側值勤雨具','雨傘照長短分格放回。最短那把的木柄早已磨亮，傘布卻很新，像是有人換過好幾回。'],
    ['files',69.0,-7.80,0,'訪客簿留存']
  ],
  second_campus_2f: [
    ['linen',76.85,4.30,2,'連通口備毯'],
    ['coat',62.2,-6.05,1,'夜班外套'],
    ['peg',77.8,-6.05,-1,'回放機檢修掛板'],
    ['coat',75.8,11.35,-1,'值班室衣鉤']
  ],
  b1_dispatch_hub: [
    ['peg',8.85,-13.75,-1,'工務線盤','兩卷接線按長度分開。靠門那卷纏得很鬆，橡膠套上是一圈又一圈拆開再繞回去的灰印。'],
    ['files',-2.15,2.85,2,'交車單留存']
  ],
  b2_archive: [
    ['archive',-2.95,1.85,2,'封存室移交架','封條每年換一種紙色。褪成米白的幾冊另用棉帶綁起，免得後來的人把顏色看錯。'],
    ['files',4.85,-.75,-1,'舊案索引']
  ],
  ward_service_annex: [
    ['peg',3.25,7.89,2,'檢修前室工具板','扳手掛鉤旁留著一圈沒上漆的舊印。工具換過，掛回去的位置一直沒變。'],
    ['linen',-5.89,.25,1,'工務擦拭布']
  ],
  phantom_6f: [
    ['files',3.85,-1.15,-1,'舊課程講義','上課用的講義沿著舊釘孔重新裝訂過。紙邊焦黑，摸得到的地方卻還有一層滑亮的油墨。']
  ]
};

const enamel=0x526b67, timber=0x654a38, lip=0x947451, brass=0xb69961, steel=0x98a49e;
const dark=0x363e3a, cream=0xd8ccaa, wine=0x794a42, blue=0x546d77, linen=0xb6baaa;
const geometries=new Map();
const finish=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
finish.userData.sharedAsset=true;

// Batch static parts once per finished piece. The text face remains independently pickable.
function shapes() {
  const parts=[];
  function put(g,color,x,y,z,rx=0,ry=0,rz=0,wear){
    const position=g.attributes.position;
    const rgb=new THREE.Color(color),colors=new Float32Array(position.count*3);
    for(let i=0;i<position.count;i++){
      const light=wear?.(position.getX(i),position.getY(i),position.getZ(i))??1;
      colors[i*3]=rgb.r*light;colors[i*3+1]=rgb.g*light;colors[i*3+2]=rgb.b*light;
    }
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));parts.push(g);
  }
  return {
    box:(x,y,z,w,h,d,c,rz=0,ry=0,rx=0)=>put(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz),
    rounded:(x,y,z,w,h,d,r,c,rx=0,wear)=>put(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,rx,0,0,wear),
    cylinder:(x,y,z,top,bottom,h,c,rx=0,rz=0)=>put(new THREE.CylinderGeometry(top,bottom,h,16),c,x,y,z,rx,0,rz),
    ring:(x,y,z,r,wire,c,rx=0,ry=0)=>put(new THREE.TorusGeometry(r,wire,7,24),c,x,y,z,rx,ry),
    oval:(x,y,z,rx,ry,rz,c,wear)=>put(new THREE.SphereGeometry(1,16,10).scale(rx,ry,rz),c,x,y,z,0,0,0,wear),
    lathe:(x,y,z,profile,c,wear)=>put(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24),c,x,y,z,0,0,0,wear),
    sheet(x,y,z,width,depth,c,yaw,fold){
      const g=new THREE.PlaneGeometry(width,depth,6,6).rotateX(-Math.PI/2);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,fold(p.getX(i),p.getZ(i)));
      g.computeVertexNormals();
      put(g,c,x,y,z,0,yaw,0,(u,h,v)=>.87+.08*Math.sin(u*65)*Math.cos(v*26)+Math.min(h*5,.16));
    },
    cloth:(outline,z,c)=>{
      const shape=new THREE.Shape();
      outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
      shape.closePath();
      put(new THREE.ExtrudeGeometry(shape,{depth:.021,bevelEnabled:false}),c,0,0,z);
    },
    merge(){
      const merged=mergeGeometries(parts);
      for(const g of parts)g.dispose();
      return merged;
    }
  };
}

function modelGeometry(kind,build){
  if(!geometries.has(kind)){
    const s=shapes();build(s);
    const geometry=s.merge();geometry.userData.sharedAsset=true;geometries.set(kind,geometry);
  }
  return geometries.get(kind);
}

export function addModel(root,kind,build){
  const model=new THREE.Mesh(modelGeometry(kind,build),finish);
  model.castShadow=model.receiveShadow=true;root.add(model);
  return model;
}

export function addFurnitureInstances(root,kind,build,positions){
  const mesh=new THREE.InstancedMesh(modelGeometry(kind,build),finish,positions.length);
  const transform=new THREE.Matrix4();
  positions.forEach(([x,y,z],index)=>mesh.setMatrixAt(index,transform.makeTranslation(x,y,z)));
  mesh.name=kind;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
  mesh.receiveShadow=true;root.add(mesh);
  return mesh;
}

function cabinet(s){
  s.box(0,.075,.31,1.14,.15,.35,dark);
  s.box(0,.421,.30,1.23,.68,.44,timber);
  for(const x of [-.305,.305]){
    s.box(x,.432,.529,.58,.57,.022,enamel);
    s.box(x,.432,.542,.50,.47,.012,0x465c58);
    s.box(x,.64,.560,.12,.019,.034,brass);
  }
  s.box(0,.775,.30,1.28,.05,.48,lip);
}

function foldedLinen(s){
  for(let side=0;side<2;side++)for(let i=0;i<3+side;i++){
    const x=-.295+side*.58+(i%2)*.014,y=.831+i*.069,z=.31+(i%2)*.013;
    s.box(x,y,z,.47,.062,.337,i%2===0?linen:cream);
    s.box(x-.15,y,z+.171,.019,.045,.008,side?blue:enamel);
    s.box(x,y-.014,z+.172,.397,.006,.006,0x85857c);
  }
}

function wornWardLinen(s){
  // A pulled corner and two pushed-back folds break the silhouette of the pile.
  for(let stack=0;stack<2;stack++){
    for(let layer=0;layer<3+stack;layer++){
      const x=(stack?1:-1)*.275+layer*.008,y=.800+layer*.055;
      const z=.293-.012*layer,shade=layer%2?0xb7b7a2:0xc8c4ac;
      const fold=(u,v)=>.015*Math.cos(v*8)+.005*Math.cos(u*32+v*20)+Math.max(0,-u-.08)*.14;
      s.box(x,y+.023,z,.417,.044,.32,shade,0,layer*.012);
      s.sheet(x,y+.049,z,.418,.319,shade,layer*.012,fold);
      s.sheet(x,y+.05,z+.14,.414,.020,stack?blue:enamel,layer*.012,(u,v)=>fold(u,v+.14));
      s.sheet(x,y+.05,z+.109,.413,.004,0x8f8c72,layer*.012,(u,v)=>fold(u,v+.109));
    }
  }
}

function teaService(s,withCups=true){
  s.box(0,.81,.31,.94,.021,.34,enamel);
  s.cylinder(-.25,1.01,.29,.095,.099,.38,0x748579);
  s.cylinder(-.25,1.225,.29,.063,.09,.052,brass);
  s.cylinder(-.25,1.272,.29,.061,.061,.043,cream);
  s.ring(-.147,1.08,.29,.076,.012,timber);
  if(!withCups)return;
  for(const x of [.095,.31]){
    s.cylinder(x,.829,.34,.082,.069,.012,cream);
    s.cylinder(x,.887,.34,.060,.047,.104,0xc8c3ab);
    s.cylinder(x,.941,.34,.050,.050,.003,dark);
    s.ring(x+.066,.892,.34,.023,.007,brass);
  }
}

function wornTeaService(s){
  // Polished high spots on a chipped enamel bottle and its screw cap.
  const bottle=[ [0,0],[.068,0],[.088,.016],[.092,.055],[.094,.23],[.089,.276],
    [.065,.30],[.051,.308],[.049,.334],[.041,.339],[.041,.297],[0,.292] ];
  s.box(0,.81,.31,.97,.02,.39,0x435751);
  for(const x of [-.465,.465])s.box(x,.833,.31,.014,.028,.39,0x757b62);
  for(const z of [.123,.497])s.box(0,.831,z,.94,.025,.014,0x747b63);
  s.ring(-.257,.824,.285,.103,.007,0x594537,-Math.PI/2);
  s.lathe(-.283,.82,.266,bottle,0x759079,(x,y,z)=>{
    const chip=Math.sin(x*420+y*190+z*184)*Math.cos(y*163+z*83);
    if(chip>.77&&(y<.051||y>.265))return .29;
    return .89+.16*Math.sin(x*11+z*20)+.04*Math.sin(y*357);
  });
  s.lathe(-.283,1.146,.266,[[0,0],[.051,0],[.056,.008],[.057,.039],[.05,.048],[0,.048]],0x917d59,
    (x,y,z)=>.83+.17*Math.cos(29*Math.atan2(x,z)));
  s.ring(-.283,1.172,.266,.056,.004,0xa99a78,-Math.PI/2);
  s.ring(-.181,1.016,.266,.057,.01,0x5d503b);
  for(const [x,z,size] of [[.052,.318,1],[.275,.263,.88]]){
    s.lathe(x,.82,z,[[0,0],[.039,0],[.057,.009],[.061,.016],[.047,.018],[0,.012]],0x9b9781);
    s.lathe(x,.833,z,[[0,0],[.035*size,0],[.043*size,.019],[.051*size,.078],
      [.049*size,.084],[.044*size,.083],[.041*size,.071],[.033*size,.015],[0,.015]],0xd8c7a5,
      (u,y,v)=>.92+.09*Math.cos(v*17)+.05*Math.sin(u*90+y*87));
    s.ring(x+.053*size,.881,z,.025,.009,0x9f8d6c);
    s.cylinder(x,.898,z,.039*size,.036*size,.003,0x35291d);
  }
  s.sheet(.22,.823,.429,.38,.118,0x8e806d,-.07,(u,v)=>.009*Math.cos(u*27+v*31)+.012);
  for(const offset of [-.042,.04])s.sheet(.22,.825,.429+offset,.375,.009,0x6e4f45,-.07,
    (u,v)=>.009*Math.cos(u*27+(v+offset)*31)+.012);
}

function bindings(s,x,y,z,count){
  const covers=[blue,wine,0x596953,timber,0x8e8068];
  for(let i=0;i<count;i++){
    const h=.27+(i%3)*.024,xx=x+i*.065;
    s.box(xx,y+h/2,z,.059,h,.207,covers[i%5]);
    s.box(xx,y+h*.72,z+.106,.038,.065,.006,cream);
    s.box(xx,y+.036,z+.106,.051,.011,.006,brass);
  }
}

function archiveTray(s){
  bindings(s,-.49,.8,.29,8);
  s.box(.29,.852,.31,.36,.103,.27,0x99815f);
  s.box(.29,.913,.31,.374,.018,.282,lip);
  s.box(.29,.925,.31,.026,.008,.28,cream);
  s.box(.29,.927,.31,.36,.008,.023,cream);
}

function galleryDeposit(s){
  bindings(s,-.49,.8,.26,7);
  for(const [offset,color] of [[0,0x6d5145],[.016,0x82755e],[.038,0x494f45]]){
    s.box(.26,.809+offset,.322,.45,.018,.308,color,0,-.08);
    s.box(.27,.815+offset,.463,.425,.006,.012,0x9c926f,0,-.08);
  }
  // Negative sleeves trail from the album instead of covering its caption.
  for(const [x,z,turn] of [[.22,.332,-.19],[.35,.316,.18]]){
    s.sheet(x,.862,z,.162,.230,0x958b6f,turn,(u,v)=>.003+Math.pow(Math.abs(v)*8,4)*.007);
    for(const dz of [-.064,0,.064]){
      s.box(x,.868,z+dz,.104,.003,.052,0x45463d,0,turn);
      s.box(x-.017,.870,z+dz,.058,.002,.030,0x666852,0,turn);
    }
  }
}

function wallRack(s,kind){
  for(const x of [-.46,.46])s.box(x,1.52,.016,.056,.10,.066,steel);
  s.box(0,1.39,.082,1.16,.78,.12,kind==='peg'?timber:enamel);
  s.box(0,1.39,.15,1.09,.705,.026,kind==='peg'?0x625b49:dark);
  s.box(0,1.01,.192,1.21,.037,.24,lip);
  if(kind==='peg'){
    for(const [i,x] of [-.4,-.25,-.1].entries()){
      const y=1.49-i*.042;
      s.cylinder(x,y-.132,.203,.014,.019,.23,steel);
      s.ring(x,y,.203,.036,.011,steel);s.box(x,y+.01,.183,.018,.02,.049,brass);
    }
    s.box(.25,1.51,.205,.045,.052,.1,brass);
    for(let i=0;i<3;i++)s.ring(.25,1.377,.219+i*.014,.143-i*.007,.011,i===0?dark:0x656157);
    s.box(.399,1.205,.241,.018,.165,.019,dark,-.16);
  }else{
    for(let i=0;i<3;i++){
      const x=-.35+i*.35;
      s.box(x,1.34,.175,.28,.37,.022,[cream,linen,0xc9b49a][i],(i-1)*.025);
      s.box(x,1.534,.21,.12,.033,.026,brass);
      for(let row=0;row<4;row++)s.box(x-.022,1.44-row*.054,.194,.163-(row%2)*.054,.008,.005,0x72746b);
      s.box(x,1.115,.22,.31,.115,.09,enamel);
    }
  }
}

function coatHooks(s){
  s.box(0,1.70,.037,.83,.09,.076,timber);
  for(const x of [-.28,0,.28]){
    s.box(x,1.70,.102,.028,.066,.086,brass);
    s.cylinder(x,1.734,.14,.018,.012,.04,brass);
  }
  s.ring(-.23,1.68,.136,.045,.006,brass);
  s.box(-.23,1.61,.125,.31,.016,.027,lip);
  s.cloth([[-.23,1.65],[-.39,1.58],[-.48,1.27],[-.392,1.21],[-.344,1.36],
    [-.374,.93],[-.245,.91],[-.17,.926],[-.073,.94],[-.108,1.36],[-.057,1.22],[.025,1.26],[-.058,1.57]],.128,0x536465);
  s.box(-.228,1.284,.156,.009,.594,.008,0x394949,-.013);
  s.box(-.307,1.233,.157,.069,.07,.006,0x697876);
  s.ring(.26,1.65,.125,.075,.010,timber);
  s.box(.26,1.495,.137,.27,.20,.072,0x846a50);
  s.box(.26,1.54,.184,.266,.073,.025,timber);
  s.box(.26,1.508,.202,.037,.044,.009,brass);
}

function rainStand(s){
  s.box(0,.055,.28,.86,.11,.38,dark);
  for(const x of [-.40,.40])for(const z of [.12,.45])s.cylinder(x,.29,z,.012,.012,.47,steel);
  for(const z of [.12,.45])s.box(0,.535,z,.82,.025,.026,brass);
  for(const x of [-.4,0,.4])s.box(x,.535,.285,.025,.025,.33,brass);
  for(const [i,x] of [-.26,.03,.24].entries()){
    const h=.74+i*.054,z=.27+(i%2)*.077;
    s.cylinder(x,.39,z,.058,.014,.54,[wine,blue,enamel][i]);
    s.cylinder(x,.116,z,.014,.009,.016,steel);
    s.cylinder(x,.68,z,.007,.008,.16,steel);
    s.box(x,.77,z,.018,.18,.018,lip);s.ring(x+.031,.854,z,.032,.009,timber);
    s.cylinder(x,.52,z,.051,.047,.022,0x968576);
  }
}

function gauge(s){
  for(const x of [-.43,.43])s.box(x,.48,.027,.061,.14,.10,dark);
  s.box(0,.496,.077,1.10,.425,.075,enamel);
  s.box(0,.530,.124,.99,.115,.031,cream);
  for(let i=0;i<21;i++)s.box(-.451+i*.045,.54,.142,.005,i%5?.039:.085,.006,dark);
  s.box(.09,.536,.155,.015,.118,.013,wine);
  for(const x of [-.49,.49])for(const y of [.337,.655])s.box(x,y,.124,.019,.019,.01,brass);
}

function bedsideRack(s,variant){
  // Between two beds, clear of the bedside numbers and above the nightstand.
  const y=1.82;
  for(const x of [-.27,.27])s.box(x,y,.010,.038,.11,.036,steel);
  s.box(0,y,.028,.64,.30,.045,timber);
  s.box(0,y-.12,.10,.66,.025,.155,lip);
  for(const x of [-.27,.27])s.box(x,y-.06,.08,.026,.12,.09,brass);
  if(variant===0){
    for(let i=0;i<3;i++)s.box(-.135+i*.117,y+.055,.095+i*.008,.183,.245,.013,[cream,blue,linen][i],(i-1)*.08);
    s.box(0,y-.046,.173,.6,.066,.018,enamel);
  }else if(variant===1){
    for(const x of [-.13,.12]){
      s.box(x,y-.063,.132,.191,.064,.076,linen);
      s.box(x,y+.016,.132,.191,.084,.055,cream);
      s.box(x-.056,y+.013,.164,.016,.138,.006,blue);
    }
  }else{
    s.cylinder(-.11,y-.004,.112,.047,.043,.195,cream);
    s.cylinder(-.11,y+.104,.112,.036,.035,.02,brass);
    s.box(.082,y-.007,.081,.158,.197,.012,0xac8775,-.06);
    s.box(.10,y-.064,.151,.214,.076,.022,enamel);
  }
}

function label(root,title,at,width){
  const tag=globalThis.document.createElement('canvas');tag.width=384;tag.height=72;
  const ctx=tag.getContext('2d');ctx.fillStyle='#4b5751';ctx.fillRect(0,0,384,72);
  ctx.strokeStyle='#b5a382';ctx.lineWidth=3;ctx.strokeRect(5,5,374,62);
  ctx.textAlign='center';ctx.font='600 34px sans-serif';ctx.fillStyle='#eee1c6';ctx.fillText(title,192,48,348);
  const map=new THREE.CanvasTexture(tag);map.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(width,width*72/384),new THREE.MeshStandardMaterial({map,roughness:.68}));
  face.position.set(...at);root.add(face);
}

function addGuardDeskPacking(zone){
  const table=zone.zoneGroup.getObjectByName('Second2F_GuardRestDesk');
  const root=new THREE.Group();root.name='NightFurnishing_GuardDeskPacking';root.userData.furnishingKind='guardDesk';
  root.position.set(.495,.8325,-.092);
  // Rest the address book and carbon slips to the right of the active tape.
  // Their creased edges remain inside the table footprint.
  const built=addModel(root,'guardDesk',s=>{
    const crease=(x,z)=>.003+.014*Math.pow(Math.max(0,x/.13),3)+.004*Math.sin(z*23);
    s.box(0,.011,0,.277,.022,.235,0x5e422b,0,-.10);
    s.box(-.001,.025,0,.252,.015,.218,0x9b8d6e,0,-.10);
    s.sheet(.007,.032,-.003,.272,.229,0x745649,-.09,(x,z)=>.002+.016*Math.pow(Math.max(0,x/.13),3));
    s.sheet(-.017,.040,.007,.211,.174,0xbfb293,.23,crease);
    s.sheet(.018,.043,-.007,.199,.162,0xd9c7a4,-.14,crease);
    for(let line=0;line<6;line++){
      const z=-.052+line*.019;
      s.sheet(.006,.044,z,.143-(line%3)*.015,.002,0x716c5b,-.14,(x,v)=>crease(x,v+z+.007));
    }
    s.box(.034,.052,.033,.17,.008,.008,0x43372a,0,.66);
    s.box(.097,.052,-.015,.020,.009,.009,0x9c8f66,0,.66);
  });
  // These flats have grounded shading under the papers. Their small geometry
  // is decorative and cannot divert the adjacent videotape interaction.
  built.raycast=()=>{};
  table.add(root);
}

function place(zone,id,index,[kind,x,z,turn,title,page]){
  const root=new THREE.Group();root.name='NightFurnishing_'+kind+'_'+index;
  root.position.set(x,0,z);root.rotation.y=turn*Math.PI/2;root.userData.furnishingKind=kind;
  const cabinetVariation={
    first_campus_3f:{tea:'316Tea'},first_campus_4f:{linen:'4FLinen',tea:'4FTea'},first_campus_8f:{archive:'galleryDeposit'}
  }[id]?.[kind]??kind;
  const countertop={
    tea:teaService,'4FTea':s=>teaService(s,false),linen:foldedLinen,archive:archiveTray,'316Tea':wornTeaService,'4FLinen':wornWardLinen,galleryDeposit
  }[cabinetVariation],standing=!!countertop;
  addModel(root,cabinetVariation,s=>{
    if(standing){cabinet(s);countertop(s);}
    else if(kind==='rain')rainStand(s);
    else if(kind==='gauge')gauge(s);
    else if(kind==='coat')coatHooks(s);
    else wallRack(s,kind);
  });
  if(standing)attachSeal(root,0,.33,.551,.076,1.31);
  const at=standing?[-.305,.425,.549]:kind==='rain'?[0,.54,.464]:kind==='gauge'?[0,.38,.116]:[0,1.66,.164];
  if(kind!=='coat')label(root,title,at,kind==='gauge'?.51:.44);
  if(page)Object.assign(root.userData,{
    interactable:true,id:'NIGHT_FURNISHING_'+id+'_'+index,type:'archive_document',label:'查看'+title,documentTitle:title,pages:[page]
  });
  zone.zoneGroup.add(root);
  if(page)zone.interactables.push(root);
  root.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(root);
  zone.colliders.push(box);
}

function furnishBedWalls(zone){
  for(const room of zone.roomAreas){
    if(room.kind!=='ward'||!zone.bedAreas.some(bed=>bed.roomId===room.id))continue;
    const [x1,z1,x2,z2]=room.rect,[doorX,,doorZ]=room.door;
    const root=new THREE.Group();
    const alongX=doorZ===z1||doorZ===z2;
    const inward=alongX?(doorZ===z1?-1:1):(doorX===x1?-1:1);
    root.rotation.y=alongX?(inward>0?0:Math.PI):inward*Math.PI/2;
    root.position.set(alongX?(x1+x2)/2:(inward>0?x1+.11:x2-.11),0,alongX?(inward>0?z1+.11:z2-.11):(z1+z2)/2);
    root.name='NightFurnishing_BedRack_'+room.id;root.userData.furnishingKind='bedside';
    const variant=Number(room.id)%3;
    addModel(root,'bedside'+variant,s=>bedsideRack(s,variant));zone.zoneGroup.add(root);
  }
}

export function furnishNightRooms(zone,id){
  const list=[...(arrangements[id]||[])];
  if(zone.bedAreas?.length&&zone.roomAreas?.some(r=>r.kind==='ward')){
    const o=zone.planOrigin||0;
    list.push(['linen',o-7.89,-11.35,1,'護理站清潔布巾','布巾的藍線朝外，洗衣房就知道少了哪一疊。櫃門內側仍黏著前一班留下的紙膠帶。'],
      ['tea',o+5.65,2.11,0,'陪病茶水'],['files',o-9.45,.11,0,'儲藏室清點']);
    if(o)list.push(['archive',o+11.25,9.89,2,'值班室交接冊']);
    furnishBedWalls(zone);
  }
  list.forEach((entry,index)=>place(zone,id,index,entry));
  if(id==='second_campus_2f')addGuardDeskPacking(zone);
}
