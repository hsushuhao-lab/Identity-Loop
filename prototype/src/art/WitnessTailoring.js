import * as T from 'three';
import {profileGeometry,characterMesh,mergedCharacterMesh,strokeGeometry} from './ClinicalCharacterGeometry.js';

// A swept hairline, fitted to the forehead and ears of the portrait mesh.
function comb(id){
  const curl=id==='clerk',grey=id==='history'||id==='patient';
  const fullness=curl?1.16:grey?1.04:1;
  return profileGeometry([[0,.091,.097],[.012,.095,.102],[.038,.097,.103],[.058,.094,.10],[.076,.083,.092],
    [.095,.068,.079],[.108,.047,.057],[.116,.022,.032],[.118,.004,.009]],{
    segments:96,
    warp:([x,y,z],angle,i)=>{
      const front=Math.max(0,-Math.cos(angle));
      const wave=Math.sin(angle*(curl?14:37)+y*(curl?95:14));
      const line=-.061+.095*T.MathUtils.smoothstep(front,.01,.46)+.038*front**2+
        .009*Math.sin(angle*5+(grey?1:0))+.0025*wave;
      const radius=fullness*(1+wave*(curl?.045:.009));
      const depth=z<0?-.101*front**.48*(1-i*.012):z;
      return [x*radius,line+(.126-line)*y/.118,(i<4?depth:z)*radius+.004];
    },
    color:([x,y],a)=>{
      const grain=.77+.15*Math.cos(a*47+y*11)+.13*Math.sin(a*31+y*6);
      const shade=grain*(grey?1+.3*Math.abs(x)*10:1);
      return [shade,shade,shade*.95];
    }
  });
}

export function tailorWitness(root,rig,id){
  const find=name=>root.getObjectByName('Attendant_'+name);
  const replace=(name,g)=>{const m=find(name);m.geometry.dispose();m.geometry=g;};
  rig.head.position.y=.654;
  find('Ears').scale.set(.945,1.1,1.28);
  replace('CroppedHair',comb(id));
  const skin=find('AdultFace').material;
  skin.color.multiplyScalar(.48);
  replace('Neck',profileGeometry([[.444,.094,.07],[.475,.084,.063],[.50,.066,.055],[.538,.05,.049],
    [.582,.049,.049],[.617,.057,.057]],{segments:24,color:([,y],a)=>{
      const k=.68+.24*Math.cos(a*2)+.14*Math.cos(a*5)+(.58-y);
      return [k,k*.94,k*.88];
    }}));
  const fabric=find('ScrubTop').material;
  const trim=fabric.clone();trim.color.multiplyScalar(id==='lin'?.57:.76);trim.side=T.DoubleSide;
  const points=[],indices=[],uv=[];
  for(const side of [-1,1]){
    const n=points.length/3;
    for(const [x,y,z] of [[.012,.457,-.112],[.064,.515,-.049],[.108,.48,-.076],[.061,.408,-.113],[.030,.449,-.116]]){
      points.push(side*x,y,z);uv.push(x*5,y*5);
    }
    for(const k of [0,1,2,0,2,4,2,3,4])indices.push(n+k);
  }
  const collar=new T.BufferGeometry();
  collar.setAttribute('position',new T.Float32BufferAttribute(points,3));collar.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  collar.setIndex(indices);collar.computeVertexNormals();
  characterMesh(rig.torso,collar,trim,'Witness_FoldedCollar');
  characterMesh(rig.torso,profileGeometry([[.478,.076,.073],[.526,.066,.059],[.536,.063,.057]],{segments:28,
    warp:(p,a)=>{p[1]-=.043*Math.max(0,-Math.cos(a))**6;return p;}}),trim,'Witness_CollarBand');
  const seams=[],studs=[];
  for(const s of [-1,1]){
    seams.push(strokeGeometry([[s*.065,.51,-.055],[s*.033,.474,-.102],[s*.061,.414,-.114],[s*.104,.478,-.079]],.0013));
    seams.push(strokeGeometry([[s*.109,.47,-.075],[s*.158,.449,-.073],[s*.183,.415,-.069]],.0016));
  }
  seams.push(strokeGeometry([[.008,.444,-.111],[.008,.326,-.113],[.008,.235,-.109],[.008,.066,-.111]],.002));
  for(let j=0;j<5;j++)studs.push(new T.CylinderGeometry(.006,.006,.004,10).rotateX(Math.PI/2).translate(0,.384-j*.072,-.113));
  mergedCharacterMesh(rig.torso,seams,find('TopSeams').material,'Witness_Piping');
  mergedCharacterMesh(rig.torso,studs,new T.MeshStandardMaterial({color:id==='watch'?0xbd995c:0xbbb8a8}),'Witness_Buttons');
}
