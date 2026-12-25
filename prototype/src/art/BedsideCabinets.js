import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {attachSeal} from './ClosureNotice.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {nightTexture} from './ArtPass2Assets.js';

// The cabinet by the 401 bed and the one in the duty room, with what stands on them.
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
    mesh(material){
      const merged=mergeGeometries(parts);
      for(const part of parts)part.dispose();
      return new THREE.Mesh(merged,material);
    }
  };
}

const brass=0xa38d61,enamel=0x42635d;
function dress(c,kind){
  if(kind==='ward'){
    c.round(.211,.052,-.022,.048,.038,.104,0xd7cfac);
    c.round(.211,.105,-.022,.040,.040,.002,0x77674b);
    c.loop(.259,.065,-.022,.028,.006,0xc4c09f);
  }else{
    // A mended enamel bottle, its cap and folded towel, with no new texture or light.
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
  stand.name='BedsideCabinet';stand.position.set(x,0,z);stand.rotation.y=yaw;zone.zoneGroup.add(stand);
  const sideways=Math.abs(Math.sin(yaw))>.5;
  CollisionFactory.addBox(zone.colliders,x,height/2,z,sideways?.42:.72,height,sideways?.72:.42);
}

export function installBedsideCabinets(zone,zoneId){
  if(zoneId!=='first_campus_4f')return;
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.80});
  const add=(id,kind,x,y,z,yaw=0,frame)=>{
    const c=craft();dress(c,kind);
    frame?.(c);
    const mesh=c.mesh(material);
    mesh.name=id;mesh.position.set(x,y,z);mesh.rotation.y=yaw;
    zone.zoneGroup.add(mesh);
    return mesh;
  };
  const prints=nightTexture('night-prints','#817864');
  const printFace=new THREE.MeshStandardMaterial({map:prints,roughness:.91});
  const bedside=(id,kind,x,z,height,yaw,wall,tile)=>{
    cabinet(zone,material,x,z,height,yaw);
    const centerY=.68;
    // The ward and on-call walls are 22 cm thick. Local wall is the
    // finished face behind each cabinet; every frame sits against it.
    const prop=add(id,kind,x,height,z,yaw,c=>{
      c.box(0,centerY,wall+.015,.68,.48,.030,0x48352b);
      c.box(0,centerY,wall+.032,.655,.455,.004,brass);
      c.box(0,centerY,wall+.035,.642,.442,.002,0xbfb193);
    });
    const face=new THREE.PlaneGeometry(.570,.370),uv=face.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i, tile*.5+.015+.470*uv.getX(i),.590+.332*uv.getY(i));
    const print=new THREE.Mesh(face,printFace);print.position.set(0,centerY,wall+.037);
    prop.add(print);
  };
  bedside('BedsideCabinet_401','ward',-11.65,-3,.69,Math.PI/2,-.24,1);
  bedside('BedsideCabinet_Duty','duty',-10.42,9.55,.83,Math.PI,-.34,0);
}
