import * as THREE from 'three';
import {addFurnitureInstances,addModel} from './NightFurnishings.js';

const wood=0x635042,steel=0x6f7770,trim=0xa6a58e,paper=0xd2c3a2,ink=0x515246;

function model(zone,kind,position,build,yaw=0){
  const root=new THREE.Group();
  root.name='NightFurnishing_'+kind;
  root.userData.furnishingKind=kind;
  root.position.set(...position);root.rotation.y=yaw;
  const mesh=addModel(root,kind,build);
  zone.zoneGroup.add(root);
  return {root,mesh};
}

function grounded(zone,name,position,build,yaw=0){
  const {root}=model(zone,name,position,build,yaw);
  zone.colliders.push(new THREE.Box3().setFromObject(root));
  return root;
}

// Original bed mesh uses a mattress at .625 m and a cotton cover at .658 m.
// All details occupy the existing frame footprint and keep wall plaques clear.
function bedDetails(s,second,cloth){
  const color=second?0x456266:0x627762,edge=second?0x6f999b:0xaea683;
  s.box(.04,.845,1.067,.221,.130,.009,steel);
  s.box(.04,.843,1.073,.185,.104,.005,paper);
  s.box(.04,.890,1.075,.117,.021,.006,color);
  for(const y of [.828,.849])s.box(.034,y,1.076,.102,.004,.002,ink);
  if(!cloth)return;
  const fold=(x,z)=>.026*Math.exp(-80*(z+.08)**2)+.007*Math.sin(x*33+z*4)+.018;
  s.rounded(0,.669,.57,.70,.022,.51,.006,color);
  s.sheet(0,.658,.57,.70,.505,color,.012,fold);
  for(const stripe of [-.187,.20])s.sheet(0,.660,.57+stripe,.691,.011,edge,.012,(x,z)=>fold(x,z+stripe));
  s.box(-.336,.73,1.054,.064,.032,.017,0x5e635b,0,-.12);
}

function seat(s,second,single=false){
  const width=single?.52:1.50,dy=second?.03:0;
  const cloth=second?0x146479:0x823331,light=second?0x4f96a1:0xb36444,frame=second?0x594339:wood;
  for(const x of [-width/2+.10,width/2-.10])for(const z of [-.20,.20])s.box(x,.11,z,.057,.22,.057,frame);
  s.rounded(0,.265+dy,.028,width,.115,.57,.023,frame);
  const cushions=single?[0]:[-.353,.353];
  for(const x of cushions){
    const w=single?.48:.673;
    s.rounded(x,.366+dy,.057,w,.105,.494,.037,cloth,0,(u,v,z)=>.91+.11*Math.sin(u*27+z*13));
    s.rounded(x,.562+dy,-.242,w,.360,.102,.031,cloth,-.12);
    s.box(x,.385+dy,.291,w-.052,.009,.011,light);
    s.box(x,.708+dy,-.219,w-.07,.007,.010,light);
  }
  for(const x of [-width/2+.025,width/2-.025]){
    s.rounded(x,.37+dy,-.015,.05,.315,.52,.015,frame);
    s.rounded(x,.543+dy,-.001,.073,.05,.60,.016,frame);
  }
  if(second&&!single){
    s.rounded(.42,.604,-.151,.29,.225,.104,.034,0x997960,-.19);
    // The cloth rests just above the padded surface; only the far edge falls
    // over the front piping. Keep folds from cutting through the cushion.
    const fold=(u,v)=>.012+.007*Math.sin(u*23+v*40)-Math.max(0,v-.165)*.52;
    s.sheet(-.378,.452,.137,.43,.405,0x9b9a8e,-.06,fold);
    for(const offset of [-.112,.115])s.sheet(-.378,.454,.137+offset,.416,.014,0x746652,-.06,(u,v)=>fold(u,v+offset));
  }
}

function lowTable(s,second){
  const top=second?0x644b40:0x756b52;
  for(const x of [-.34,.34])for(const z of [-.15,.15])s.rounded(x,.247,z,.055,.495,.055,.012,wood);
  s.rounded(0,.512,0,.81,.040,.43,.013,top);
  s.box(0,.423,0,.71,.022,.32,wood);
}

function printedNote(zone,id,title,pages,table,offset,size,rotation=0){
  const card=new THREE.Group();card.name=id;card.position.set(...offset);card.rotation.y=rotation;table.add(card);
  addModel(card,id,s=>{
    s.box(0,.012,0,size[0]+.028,.024,size[1]+.026,0x665341);
    s.box(0,.027,0,size[0]+.009,.011,size[1]+.006,0xb1a287);
    s.box(-size[0]*.43,.033,0,.014,.009,size[1]+.014,0x6d5746);
  });
  const c=document.createElement('canvas');c.width=320;c.height=216;
  const ctx=c.getContext('2d');ctx.fillStyle='#d7c5a3';ctx.fillRect(0,0,320,216);
  for(let row=0;row<9;row++){
    ctx.fillStyle=row===3?'#ad8e69':'#bfb28f';ctx.fillRect(19,53+row*15,278-(row%3)*3,1);
  }
  ctx.fillStyle='#414238';ctx.font='bold 34px sans-serif';ctx.fillText(title,23,41,278);
  ctx.fillStyle='#7e5c45';ctx.font='21px serif';ctx.fillText(id==='WARD_4F_ACTIVITY_LOG'?'最後一次清點　02:16':id==='WARD_5F_ACTIVITY_LOG'?'末班車已經過站。':'毯子抖過，再摺兩道。',31,171,256);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(...size),new THREE.MeshStandardMaterial({map,roughness:.92}));
  face.rotation.x=-Math.PI/2;face.position.y=.033;card.add(face);
  card.userData={interactable:true,id,type:'archive_document',label:'翻閱'+title,documentTitle:title,pages};
  zone.interactables.push(card);
}

function activityCorner(zone,second){
  const o=zone.planOrigin,x=o-3.85,z=-12.1;
  // The families folded these from visiting slips. The last one hangs lower.
  model(zone,second?'Ward5F_Ferry':'Ward4F_Cranes',[x,3.2,z+.53],s=>{
    s.cylinder(0,-.15,0,.009,.009,.30,trim);
    s.box(0,-.30,0,1.13,.024,.024,wood);
    for(const [i,u] of [-.43,0,.43].entries()){
      const y=-.58-i*.155;
      s.cylinder(u,(y-.30)/2,0,.004,.004,-y-.30,0xa13526);
      s.ring(u,y+.028,0,.026,.006,0xe2ae54);
      const fold=(points,color,z)=>s.cloth(points.map(([a,b])=>[u+a,y+b]),z,color);
      if(second){
        fold([[-.2,0],[.18,0],[.10,-.09],[-.10,-.09]],0x197c88,-.012);
        fold([[-.09,0],[0,.12],[.1,0]],0xe8bd78,-.012);
        fold([[.18,0],[-.1,-.09],[.1,-.09]],0x173e60,.009);
      }else{
        fold([[-.19,.06],[0,-.025],[.14,.105],[.19,.054],[.14,.068],[.064,-.078],[-.055,-.083]],0xb02a23,-.012);
        fold([[-.07,-.075],[-.14,.15],[.065,-.078]],0xf16a40,.009);
        fold([[0,-.08],[.072,.1],[.07,-.078]],0x812021,-.033);
      }
      s.cylinder(u,y-.135,0,.004,.004,.12,trim);
      s.lathe(u,y-.23,0,[[.032,0],[.023,.012],[.02,.04],[0,.044]],0xce9142);
    }
  });
  grounded(zone,second?'Ward5F_VisitorBench':'Ward4F_ActivityBench',[x,0,z-.44],s=>seat(s,second));
  grounded(zone,second?'Ward5F_CompanionChair':'Ward4F_EmptyChair',[x+1.27,0,z+.49],s=>seat(s,second,true),-.77);
  const table=grounded(zone,second?'Ward5F_FamilyTea':'Ward4F_ActivityTable',[x,0,z+.53],s=>{
    lowTable(s,second);
    s.box(.25,.544,-.043,.116,.025,.146,second?0x657c75:0x828271,0,-.10);
    if(second){
      s.lathe(.235,.532,.145,[[0,0],[.041,0],[.05,.006],[.048,.078],[.043,.08],[.041,.072],[.034,.013],[0,.013]],0xc2b59b);
      s.ring(.285,.576,.145,.023,.006,trim);
      s.box(.11,.544,.088,.151,.023,.11,0xa28972,0,.1);
    }else{
      s.box(.25,.563,-.048,.092,.013,.124,0x7b624b,0,-.19);
      s.box(.28,.571,-.081,.041,.004,.038,0xc8b795,0,-.19);
    }
  });
  printedNote(zone,second?'WARD_5F_ACTIVITY_LOG':'WARD_4F_ACTIVITY_LOG',second?'家屬留言簿':'活動點名冊',second?[
    '紙角摺出一道船尖。翻面有行小字「如果有人穿著白袍來接我，先問他外面下雨嗎。」',
    '下頁是同一幅畫，車窗裡貼著一隻手，指尖朝下。'
  ]:[
    '拍球、摺報紙、喝水。最後一欄是收椅子，有人只圈了邊角那把。',
    '「結束後三十二把椅子都歸位。」背面有人補了一行：「第 33 把朝著電梯，先別搬。」'
  ],table,[-.13,.533,.032],[.269,.186],.12);
}

function stationWork(zone,second){
  const desk=zone.workstations.find(w=>w.id===(second?'second_station_C':'first_station_C'))?.desk;
  const y=new THREE.Box3().setFromObject(desk).max.y;
  const {mesh}=model(zone,second?'Ward5F_EnvelopeTray':'Ward4F_HandoffTray',[desk.position.x+.64,Number.isFinite(y)?y:.76,desk.position.z],s=>{
    s.rounded(0,.013,0,.335,.026,.238,.008,second?0x146476:0x8e2923);
    const fold=(x,z)=>.003+Math.max(z,0)*Math.max(z,0)*1.30+.003*Math.sin(x*44);
    for(let layer=0;layer<3;layer++){
      s.sheet(-.022,.026+layer*.004,layer*.005,.228,.159,layer%2?0xc4b993:paper,.06-layer*.13,fold);
    }
    s.box(-.104,.046,-.026,.086,.024,.044,steel,0,-.24);
    s.box(.111,.0325,.052,.104,.013,.011,second?0x735551:0x354649,0,.63);
    s.box(.153,.0325,.019,.018,.013,.011,trim,0,.63);
  });
  mesh.castShadow=false;
}

function dutyCorner(zone,second){
  if(second){
    grounded(zone,'Ward5F_DutySettee',[81.82,0,9.53],s=>seat(s,true),Math.PI);
    const sideTable=grounded(zone,'Ward5F_DutyReadingTable',[82.13,0,8.35],s=>{
      lowTable(s,true);
      s.cylinder(.226,.545,.130,.068,.075,.026,wood);
      s.cylinder(.226,.716,.130,.012,.012,.316,steel);
      s.lathe(.226,.861,.130,[[.106,0],[.103,.012],[.057,.158],[.055,.161],[.054,.151],[.095,.011],[.106,0]],0xd88742);
    });
    printedNote(zone,'WARD_5F_DUTY_BLANKET','夜班借物簿',[
      '陶杯放在右邊，摺毯留給等到天亮的人。借出不寫姓名，只在早班來時把空欄劃掉。',
      '靠前的一頁用鉛筆補了「沿著回程的燈回來」。借出時間是一行磨掉的鉛字，歸還欄已經蓋章。'
    ],sideTable,[-.14,.533,.02],[.235,.156],-.11);
  }else{
    // Leave the table lamp, phone and album in their story-authorised places.
    const {mesh}=model(zone,'Ward4F_DutyBedCover',[-12.5,.626,7.8],s=>{
      const fold=(x,z)=>.013+.018*Math.cos(z*12)+.010*Math.sin(x*41+z*21)+.01;
      s.rounded(0,.007,.28,.86,.014,.88,.006,0x8f7259);
      s.sheet(0,.010,.28,.86,.88,0x95775e,-.02,fold);
      for(const offset of [-.26,.29])s.sheet(0,.012,.28+offset,.851,.017,0xc3a783,-.02,(x,z)=>fold(x,z+offset));
      s.rounded(.22,.029,.48,.29,.058,.27,.020,0x786a58);
      s.sheet(.22,.059,.46,.29,.25,0x9a846e,.12,(x,z)=>.007*Math.sin(x*41+z*14)+.006);
    });
    mesh.castShadow=false;
    grounded(zone,'Ward4F_DutySlippers',[-11.52,0,7.37],s=>{
      for(const [x,z,turn] of [[-.094,-.027,-.12],[.094,.046,.27]]){
        s.rounded(x,.015,z,.127,.030,.243,.013,0x716751,.02);
        s.rounded(x,.032,z-.025,.122,.030,.145,.013,0x605544,0);
        s.box(x,.048,z-.029,.098,.007,.06,0x927b65,0,turn);
      }
    });
  }
}

export function furnishWardNight(zone){
  const second=zone.campus==='second';
  if(zone.floor!==(second?5:4))return;
  const beds=zone.bedAreas.filter(bed=>bed.id!=='504B');
  addFurnitureInstances(zone.zoneGroup,second?'Ward5F_BedDressing':'Ward4F_BedDressing',s=>bedDetails(s,second,true),beds.map(b=>b.position));
  if(second){
    const attended=zone.bedAreas.find(bed=>bed.id==='504B');
    addFurnitureInstances(zone.zoneGroup,'Ward5F_AssessmentCard',s=>bedDetails(s,true,false),[attended.position]);
  }
  stationWork(zone,second);
  activityCorner(zone,second);
  dutyCorner(zone,second);
}
