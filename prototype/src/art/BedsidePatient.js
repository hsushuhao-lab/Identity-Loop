import * as THREE from 'three';
import {profileGeometry,mergedCharacterMesh} from './ClinicalCharacterGeometry.js';

// A self-contained silhouette for the first frame or offline fallback. The
// cotton folds and face texture are requested only when this bed is drawn.
export function addBedsidePatient(patient,skin,bandSide,bandMaterial){
  const rows=[[-.94,.30,-.17],[-.82,.37,-.04],[-.52,.38,-.02],[-.21,.34,-.01],[.13,.36,.059],[.30,.25,.060],[.42,.14,.025]];
  const points=[],index=[];
  for(const [z,width,top] of rows){
    for(const u of [-1,-.55,0,.55,1])points.push(u*width,top-(top+.176)*u*u,z);
  }
  for(let r=0;r<rows.length-1;r++)for(let c=0;c<4;c++){const a=r*5+c;index.push(a,a+5,a+1,a+1,a+5,a+6);}
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geometry.setIndex(index);geometry.computeVertexNormals();
  const preview=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:bandSide<0?0xbcbba9:0xcdc4ae,roughness:1,side:THREE.DoubleSide}));
  patient.add(preview);
  const neck=new THREE.Mesh(new THREE.CapsuleGeometry(.061,.133,5,14),skin);
  neck.name=patient.name+'_Neck';neck.rotation.x=Math.PI/2;neck.position.set(0,.003,.462);patient.add(neck);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.118,20,16),skin);
  face.name=patient.name+'_Face';face.scale.set(.76,.94,1.12);face.position.set(0,.015,.652);patient.add(face);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.114,20,14),new THREE.MeshStandardMaterial({color:0x302e2a,roughness:.95}));
  hair.scale.set(.80,.90,.77);hair.position.set(0,.016,.707);patient.add(hair);
  preview.onBeforeRender=()=>{
    preview.onBeforeRender=THREE.Object3D.prototype.onBeforeRender;
    void import('./BedsidePatientArt.js').then(({dressBedsidePatient,fitPatientHead})=>{
      if(!patient.parent)return;
      dressBedsidePatient(patient,skin,bandSide);
      preview.visible=false;patient.userData.beddingReady=true;
      fitPatientHead(patient,face,hair,bandSide);
    }).catch(error=>console.warn('[art] bedside clothing unavailable',error));
  };
  return buildRestingArms(patient,skin,bandSide,bandMaterial);
}

/** Build relaxed arms from shoulder to palm, then fit the band over its wrist. */
function buildRestingArms(patient,skin,bandSide,bandMaterial) {
  let wristband;
  for(const side of [-1,1]){
    const shoulder=new THREE.Vector3(side*.177,-.015,.214);
    const elbow=new THREE.Vector3(side*.284,-.111,-.035);
    const wrist=new THREE.Vector3(side*.291,-.129,-.247);
    for(const [start,end,radius,name] of [[shoulder,elbow,.062,'UpperArm'],[elbow,wrist,.047,'Forearm']]){
      const direction=end.clone().sub(start);
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(radius,direction.length(),5,12),skin);
      arm.name=`${patient.name}_${name}_${side}`;
      arm.position.copy(start).lerp(end,.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
      patient.add(arm);
    }
    const palm=profileGeometry([[-.099,.033,.014],[-.083,.043,.022],[-.048,.043,.026],[.013,.036,.031]]);
    const fingers=[.067,.073,.069,.055].map((length,i)=>{
      const finger=profileGeometry([[-length,.005,.006],[-length+.009,.008,.009],
        [-.029,.009,.011],[.007,.010,.012]],{segments:10,warp:p=>{p[2]+=p[1]*p[1]*4;return p;}});
      return finger.rotateZ((1.5-i)*side*.052).translate((i-1.5)*.019*side,-.089,0);
    });
    const thumb=profileGeometry([[-.06,.008,.009],[-.049,.011,.012],[-.018,.014,.016],[.005,.013,.017]]);
    thumb.rotateZ(-side*.4).translate(-side*.032,-.032,0);
    const hand=mergedCharacterMesh(patient,[palm,thumb,...fingers],skin,patient.name+'_Hand_'+side);
    hand.rotation.x=Math.PI/2;
    hand.position.copy(wrist);
    if(side===bandSide){
      wristband=new THREE.Mesh(new THREE.TorusGeometry(.047,.009,8,20),bandMaterial);
      wristband.name=`${patient.name}_Wristband`;wristband.position.copy(elbow).lerp(wrist,.87);
      wristband.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),wrist.clone().sub(elbow).normalize());
      patient.add(wristband);
    }
  }
  return wristband;
}
