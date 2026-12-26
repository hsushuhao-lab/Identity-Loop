import * as T from 'three';
import {BARE,hairLocks,hairShell} from './HairStyles.js';
import {profileGeometry,characterMesh,mergedCharacterMesh,strokeGeometry} from './ClinicalCharacterGeometry.js';

// A swept hairline, fitted to the forehead and ears of the portrait mesh.
export function comb(id){
  const curl=id==='clerk'||id==='salon',grey=['history','patient','office','monitor','volunteer'].includes(id);
  const fullness=curl?1.085:id==='watch'?.94:.984;
  const part=id==='er'?-.37:id==='lin'?.19:.38;
  const fringe=({patient:.086,history:.082,clerk:.065,salon:.066,er:.061,watch:.077,lin:.074,cleaner:.078,pharmacist:.067,outpatient:.112,volunteer:.083,office:.082,monitor:.078,rounds:.071,bridge:.065})[id]??.074;
  return profileGeometry([[0,.091,.097],[.012,.095,.102],[.038,.097,.103],[.058,.094,.10],[.076,.083,.092],
    [.095,.068,.079],[.108,.047,.057],[.116,.022,.032],[.118,.004,.009]],{
    segments:128,
    warp:([x,y,z],angle,i)=>{
      const front=Math.max(0,-Math.cos(angle));
      const wave=Math.sin(angle*(curl?14:33)+y*(curl?95:68));
      const temple=curl?-.035:id==='er'?-.002:.011;
      const sweep=Math.sin(angle)-part;
      const fall=front**2*(id==='er'?.024:id==='pharmacist'?.019:id==='lin'?.014:.006);
      const ear=T.MathUtils.smoothstep(-Math.cos(angle),-.66,-.02);
      const line=T.MathUtils.lerp(-.068,temple,ear)+(fringe-temple)*front**1.22+
        .005*Math.sin(angle*(curl?7:4)+(grey?1:0))+.002*wave+
        fall*(Math.exp(-80*sweep*sweep)-.86*Math.exp(-8*(sweep-.38)**2));
      const radius=fullness*(1+wave*(curl?.052:.005))*(i===0?.946:1);
      const depth=z<0&&i<4?-.090*front**.58*(1-i*.012):z;
      return [x*radius+.008*Math.sin(y*24)*front,line+(.125-line)*y/.118,(depth-.001)*radius];
    },
    color:([x,y],a)=>{
      const grain=.86+.20*Math.cos(a*37+y*83)+.22*Math.sin(a*27+y*59);
      const shade=grain*(grey?.81+.33*Math.abs(x)*10:1);
      return [shade,shade,shade*.95];
    }
  });
}

// Lock the direction of the fine strands to the swept profile, including the part.
export function hairGrain(grey){
  const w=512,h=64,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x*Math.PI*2/w,t=y/h;
    const strand=a+.14*Math.sin(a-.4)*Math.sin(t*3.4)+.032*Math.sin(9*a+t*4);
    const light=.68+.19*Math.sin(strand*93)+.12*Math.sin(strand*218+5*t);
    const silver=grey?Math.max(0,Math.sin(strand*129))**8*.64:0;
    const v=Math.min(255,(light+silver)*211);
    data.set([v,v,v,255],(y*w+x)*4);
  }
  const tex=new T.DataTexture(data,w,h);
  tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export function tailorWitness(root,rig,id,own=id){
  const find=name=>root.getObjectByName('Attendant_'+name);
  const replace=(name,g)=>{const m=find(name);m.geometry.dispose();m.geometry=g;};
  rig.head.position.y=.637;
  const ear=find('Ears');
  ear.visible=false;
  const ears=[];
  for(const s of [-1,1]){
    const outer=profileGeometry([[-.032,.003,.004],[-.026,.008,.009],[-.008,.011,.014],[.012,.012,.017],[.026,.008,.012],[.029,.003,.004]],{
      segments:18,color:([,y],a)=>{const k=.83+Math.cos(3*a)*.15+y*4;return [k,k*.82,k*.72];}
    });
    outer.rotateX(.26);outer.rotateZ(-s*.13);outer.translate(s*.085,-.005,.004);ears.push(outer);
  }
  mergedCharacterMesh(rig.head,ears,ear.material,'Witness_Ears');
  replace('CroppedHair',comb(id));
  const hair=find('CroppedHair').material;
  hair.map=hairGrain(['history','patient','office','monitor','volunteer'].includes(id));
  hair.bumpMap=hair.map;hair.bumpScale=.00062;
  hair.roughness=.68;
  hair.color.multiplyScalar(1.5);
  const skin=find('AdultFace').material;
  skin.color.multiplyScalar(.86);
  const locks=hairLocks(own);
  if(locks){
    // His own hair over the cap, which is only the shadow underneath now, or his bare crown.
    const bare=BARE.includes(own);rig.head.add(locks);replace('CroppedHair',hairShell(bare));
    if(bare)find('CroppedHair').material=new T.MeshStandardMaterial({name:'Witness_BareCrown',color:0x776a50,vertexColors:true,roughness:.52});
    else{hair.map=hair.bumpMap=null;hair.color.multiplyScalar(.55);}
  }
  replace('Neck',profileGeometry([[.448,.068,.044],[.475,.067,.049],[.50,.057,.051],[.538,.05,.049],
    [.582,.049,.049],[.617,.057,.057]],{segments:24,color:([,y],a)=>{
      const k=.74+.12*Math.cos(a*2)+.09*Math.cos(a*5)-.30*T.MathUtils.smoothstep(y,.505,.565);
      return [k,k*.94,k*.88];
    }}));
  const top=find('ScrubTop').geometry.attributes.position;
  for(let i=0;i<top.count;i++){
    if(top.getY(i)>.49&&top.getZ(i)<0)top.setY(i,top.getY(i)-.062*Math.max(0,1-Math.abs(top.getX(i))/.062));
  }
  find('ScrubTop').geometry.computeVertexNormals();
  const fabric=find('ScrubTop').material;
  const trim=fabric.clone();trim.color.multiplyScalar(id==='lin'?.57:.76);trim.side=T.DoubleSide;
  const points=[],indices=[],uv=[];
  for(const side of [-1,1]){
    const n=points.length/3;
    for(const [x,y,z] of [[.012,.45,-.112],[.052,.529,-.051],[.091,.48,-.077],[.064,.43,-.115],[.030,.461,-.116]]){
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
  if(id==='watch'||id==='er'){
    const tie=new T.MeshStandardMaterial({color:id==='watch'?0x1c2c36:0x50362e,roughness:.86});
    const knot=profileGeometry([[.40,.009,.006,-.116],[.431,.023,.011,-.116],[.442,.018,.009,-.11]],{segments:10});
    const blade=profileGeometry([[.127,.001,.002,-.114],[.155,.028,.005,-.114],[.311,.019,.006,-.117],[.404,.01,.006,-.115]],{segments:10});
    mergedCharacterMesh(rig.torso,[knot,blade],tie,'Witness_Tie');
  }
  const seams=[],studs=[];
  for(const s of [-1,1]){
    seams.push(strokeGeometry([[s*.052,.529,-.052],[s*.031,.461,-.117],[s*.064,.43,-.116],[s*.091,.48,-.078]],.0013));
    seams.push(strokeGeometry([[s*.109,.47,-.075],[s*.158,.449,-.073],[s*.183,.415,-.069]],.0016));
  }
  seams.push(strokeGeometry([[.008,.444,-.111],[.008,.326,-.113],[.008,.235,-.109],[.008,.066,-.111]],.002));
  for(let j=id==='watch'||id==='er'?4:0;j<5;j++)studs.push(new T.CylinderGeometry(.006,.006,.004,10).rotateX(Math.PI/2).translate(0,.384-j*.072,-.113));
  mergedCharacterMesh(rig.torso,seams,find('TopSeams').material,'Witness_Piping');
  mergedCharacterMesh(rig.torso,studs,new T.MeshStandardMaterial({color:id==='watch'?0xbd995c:0xbbb8a8}),'Witness_Buttons');
}
