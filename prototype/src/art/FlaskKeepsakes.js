import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {nightTexture} from './ArtPass2Assets.js';
import {persistentMemory} from '../core/PersistentMemory.js';
import {flaskEnding} from '../story/FlaskProgress.js';

// The paper, its marks and the things lying on it form one pickable mesh.
// Camera rays therefore hit the visible prop itself, including its thin edge.
function craft(){
  const parts=[];
  const color=new THREE.Color();
  const place=(geometry,x,y,z,tint,yaw=0)=>{
    const rgb=new Float32Array(geometry.attributes.position.count*3);
    color.setHex(tint);
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i);
    geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    geometry.rotateY(yaw).translate(x,y,z);
    parts.push(geometry);
  };
  return {
    box(x,y,z,w,h,d,tint,yaw=0){place(new THREE.BoxGeometry(w,h,d),x,y,z,tint,yaw);},
    round(x,y,z,top,bottom,h,tint){place(new THREE.CylinderGeometry(top,bottom,h,14),x,y,z,tint);},
    loop(x,y,z,r,wire,tint){place(new THREE.TorusGeometry(r,wire,5,16),x,y,z,tint);},
    pencilCircle(x,y,z,r=.007,tint=ink){place(new THREE.RingGeometry(r,r+.0015,18).rotateX(-Math.PI/2),x,y,z,tint);},
    mesh(material){
      const merged=mergeGeometries(parts);
      for(const part of parts)part.dispose();
      return new THREE.Mesh(merged,material);
    }
  };
}

const paper=0xd6c6a3,carbon=0x435052,ink=0x635f55,seal=0xa14636,brass=0xa38d61,enamel=0x42635d;
function docket(c,kind){
  // Three layers meet edge to edge in height. A protruding blue leaf marks
  // the carbon copies even when the player sees them from across the room.
  c.box(0,.005,0,.294,.010,.212,kind==='station'?0x5b7171:0x765a40);
  c.box(-.004,.012,.004,.282,.004,.206,kind==='office'?0x788588:0xa59478);
  c.box(0,.016,0,.273,.004,.198,paper);
  c.box(-.03,.0185,-.071,.164,.001,.009,ink);
  for(let i=0;i<4;i++)c.box(-.012,.0185,-.044+i*.030,.215-i*.016,.001,.0025,0x8c8371);
  c.box(-.080,.0185,.012,.002,.001,.137,0xab8b7f);
  c.box(.079,.019,.045,.048,.001,.029,seal,-.15);
  c.box(.079,.020,.045,.034,.001,.017,paper,-.15);
}

function dress(c,kind){
  docket(c,kind);
  if(kind==='office'){
    // A worn rubber date stamp and a lidded tin of carbon clips.
    c.box(.235,.016,.04,.108,.032,.06,0x41372f);
    c.box(.235,.040,.04,.077,.016,.049,brass);
    c.round(.235,.066,.04,.014,.020,.036,0x654a36);
    c.round(.235,.099,.04,.031,.026,.030,0x664535);
    c.box(.22,.018,-.063,.116,.036,.067,0x536167);
    c.box(.22,.039,-.063,.119,.006,.070,brass);
  }else if(kind==='phone'){
    c.box(-.028,.037,-.053,.132,.038,.065,0x343f3f);
    c.box(-.028,.058,-.053,.118,.004,.052,0x693e3f);
    c.box(.094,.022,.037,.012,.008,.114,0x655747,-.15);
  }else if(kind==='station'){
    c.box(-.005,.025,-.088,.09,.014,.027,0x67706b);
    c.loop(-.005,.049,-.09,.020,.0035,brass);
    c.box(.030,.022,.020,.126,.008,.008,0x734338,.30);
  }else if(kind==='ward'){
    const ending=flaskEnding(persistentMemory);
    if(ending){
      c.box(0,.020,0,.255,.004,.179,0xddd2b3);
      if(ending==='tea')c.pencilCircle(.048,.023,-.003,.036,0x9d7246);
      for(let i=0;i<(ending==='tea'?2:4);i++)c.box(-.061+i*.006,.023,-.046+i*.016,.056-i*.007,.001,.003,ink,-.06*i);
    }else{
    // Low river postcard. Three pencil circles echo the dents in the lid.
    c.box(0,.019,0,.255,.002,.179,0x97a6a0);
    c.box(0,.021,.024,.245,.002,.081,0x6a807d);
    c.box(-.032,.023,.020,.102,.002,.007,0x585a4d,-.18);
    c.box(.039,.023,.027,.05,.002,.008,0x585a4d,.21);
    for(const x of [-.067,-.017,.033])c.box(x,.024,.007,.009,.002,.022,0x66665c);
    c.box(-.017,.026,-.004,.137,.002,.009,0x6a6156);
    for(const x of [.064,.085,.106])c.pencilCircle(x,.0225,.059);
    }
    c.round(.211,.052,-.022,.048,.038,.104,0xd7cfac);
    c.round(.211,.105,-.022,.040,.040,.002,0x77674b);
    c.loop(.259,.065,-.022,.028,.006,0xc4c09f);
  }else{
    // Mended enamel flask, cap and folded towel, with no new texture or light.
    c.round(.224,.013,-.047,.070,.064,.026,0x606b65);
    c.round(.224,.142,-.047,.071,.071,.232,enamel);
    c.round(.224,.276,-.047,.041,.071,.036,enamel);
    c.round(.224,.302,-.047,.042,.042,.016,brass);
    c.round(.224,.312,-.047,.034,.034,.004,0x403e35);
    c.loop(.291,.175,-.047,.048,.009,0x696353);
    for(const y of [.158,.168,.178,.188])c.box(.333,y,-.047,.017,.009,.020,0xc9bf9d);
    c.round(.135,.030,.087,.049,.042,.060,enamel);
    c.round(.135,.061,.087,.043,.043,.002,0x887153);
    for(const a of [-.60,0,.60])c.round(.135+Math.sin(a)*.046,.0605,.087+Math.cos(a)*.046,.003,.003,.001,0x3e443c);
    for(let i=0;i<3;i++){
      c.box(-.222,.010+i*.020,-.031,.123,.020,.15,i===1?0x90988c:0xa9ab98);
      c.box(-.222,.008+i*.020,.045,.119,.005,.004,0x7f877a);
    }
  }
}

import {attachSeal} from './ClosureNotice.js';

function cabinet(zone,material,x,z,height,yaw){
  const c=craft();
  c.box(0,.035,0,.62,.070,.32,0x443e36);
  c.box(0,(height+.034)/2,0,.66,height-.106,.37,0x6c5b47);
  c.box(0,height-.018,0,.72,.036,.42,0x87745a);
  for(const f of [.32,.72]){
    c.box(0,height*f,.191,.608,height*.31,.012,0x776650);
    c.box(0,height*f+.018,.205,.081,.013,.016,brass);
  }
  const stand=c.mesh(material);
  attachSeal(stand,.17,height*.52,.201,.071,.14);
  stand.name='FlaskBedsideCabinet';stand.position.set(x,0,z);stand.rotation.y=yaw;zone.zoneGroup.add(stand);
  const sideways=Math.abs(Math.sin(yaw))>.5;
  CollisionFactory.addBox(zone.colliders,x,height/2,z,sideways?.42:.72,height,sideways?.72:.42);
}

function deskHeight(desk,fallback){
  if(!desk)return fallback;
  const top=new THREE.Box3().setFromObject(desk).max.y;
  return Number.isFinite(top)?top:fallback;
}

export function installFlaskKeepsakes(zone,zoneId){
  if(zoneId!=='first_campus_3f'&&zoneId!=='first_campus_4f')return;
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.80});
  const add=(id,label,kind,x,y,z,yaw=0,frame)=>{
    const c=craft();dress(c,kind);
    frame?.(c);
    const mesh=c.mesh(material);
    mesh.name=id;mesh.position.set(x,y,z);mesh.rotation.y=yaw;
    mesh.userData={interactable:true,id,type:'flask_record',label};
    zone.zoneGroup.add(mesh);zone.interactables.push(mesh);
    return mesh;
  };
  if(zoneId==='first_campus_3f'){
    const mainDesk=zone.zoneGroup.getObjectByName('ArtRoot_3F_316')?.children.find(object=>object.position.x===6&&object.position.z===6.2);
    add('FLASK_302','翻看七號寄物存根','office',-9.76,.82,-6.25);
    add('FLASK_316','展開印台下的電話紙','phone',5.51,deskHeight(mainDesk,.82),6.53);
  }else{
    const stationDesk=zone.workstations.find(station=>station.id==='first_station_B')?.desk;
    add('FLASK_STATION','查看護理站寄物下聯','station',-2.03,deskHeight(stationDesk,.76),-2.23);
    const prints=nightTexture('night-prints','#817864');
    const printFace=new THREE.MeshStandardMaterial({map:prints,roughness:.91});
    const bedside=(id,label,kind,x,z,height,yaw,wall,tile)=>{
      cabinet(zone,material,x,z,height,yaw);
      const centerY=.68;
      // The ward and on-call walls are 22 cm thick. Local wall is the
      // finished face behind each cabinet; every frame sits against it.
      const prop=add(id,label,kind,x,height,z,yaw,c=>{
        c.box(0,centerY,wall+.015,.68,.48,.030,0x48352b);
        c.box(0,centerY,wall+.032,.655,.455,.004,brass);
        c.box(0,centerY,wall+.035,.642,.442,.002,0xbfb193);
      });
      const face=new THREE.PlaneGeometry(.570,.370),uv=face.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i, tile*.5+.015+.470*uv.getX(i),.590+.332*uv.getY(i));
      const print=new THREE.Mesh(face,printFace);print.position.set(0,centerY,wall+.037);
      prop.add(print);
    };
    bedside('FLASK_401','查看河岸畫與床頭明信片','ward',-11.65,-3,.69,Math.PI/2,-.24,1);
    bedside('FLASK_DUTY','查看夜班合照與青色熱水瓶','duty',-10.42,9.55,.83,Math.PI,-.34,0);
  }
}
