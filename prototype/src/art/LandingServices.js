import * as THREE from 'three';
import { addModel } from './NightFurnishings.js';
import { foyerDepth } from '../world/shared/FloorSkeleton.js';

const iron=0x303b38,steel=0x949c90,bone=0xd8cdae,teal=0x365e59,oak=0x76543b,red=0x954735;
function binBody(s,x,paint){
  s.rounded(x,.05,0,.393,.1,.392,.026,iron);
  s.rounded(x,.378,0,.406,.62,.407,.043,steel,0,(a,b)=>.89+.06*Math.cos(17*a+26*b)+.05*Math.sin(41*b));
  for(let n=-3;n<=3;n++)s.box(x+n*.044,.275,.203,.006,.283,.007,0x727970);
  s.rounded(x,.668,0,.42,.064,.42,.023,iron);
  s.rounded(x,.742,0,.423,.14,.422,.031,paint);
  s.rounded(x,.811,0,.278,.016,.24,.008,iron);
  s.rounded(x,.815,-.055,.255,.011,.126,.005,steel,-.07);
  s.box(x,.077,.232,.135,.026,.087,iron);
  s.box(x,.091,.247,.12,.006,.05,steel);
  for(let i=-2;i<=2;i++)s.box(x+i*.02,.095,.247,.005,.004,.046,iron);
  s.box(x,.542,.204,.32,.132,.012,paint);
  for(let j=0;j<3;j++)s.box(x-.12+.1*j,.659,.21,.036,.049,.005,iron,j*.24);
  for(const sign of [-1,1]){
    s.ring(x+sign*.142,.543,.212,.005,.002,steel);
    s.rounded(x+sign*.206,.603,0,.014,.047,.146,.006,iron);
    s.box(x+sign*.212,.612,0,.009,.011,.118,steel);
  }
}

export function washroomBin(parent){
  const bin=addModel(parent,'washroom-pedal-bin',s=>binBody(s,0,0x6c736e));
  bin.scale.set(.62,.48,.62);
  return bin;
}

function waste(s){
  // Rolled rims, liner folds, inset flaps, pedals and the rubber skirt underneath.
  binBody(s,-.223,0x6c736e);
  binBody(s,.223,teal);
  s.sheet(.206,.825,.021,.129,.137,bone,.29,(x,z)=>.012+.014*Math.sin(x*62)+.01*Math.cos(z*67));
}

function rack(s,kind){
  const cart=kind==='linen',rain=kind==='rain';
  for(const x of [-.48,.48])for(const z of [-.19,.19]){
    s.box(x,.545,z,.036,.924,.038,steel);
    if(cart){
      s.cylinder(x,.125,z,.022,.022,.08,iron);
      s.ring(x,.064,z,.045,.019,iron);s.box(x,.077,z,.026,.07,.02,steel);
    }else s.box(x,.05,z,.061,.1,.065,iron);
  }
  s.box(0,.185,0,1.035,.062,.49,iron);
  if(rain){
    for(const z of [-.185,.185])s.box(0,.675,z,.985,.044,.043,steel);
    for(let i=-2;i<=2;i++){
      const x=i*.188,h=.72+.064*((i+3)%3);
      s.cylinder(x,.226+h/2,0,.077,.021,h,[oak,teal,red,iron,0x5b6274][i+2]);
      s.cylinder(x,.229+h,0,.015,.015,.226,steel);
      s.ring(x-.048,.34+h,0,.049,.014,i===-1?bone:oak);
      s.cylinder(x,.782,0,.073,.069,.038,iron);
    }
    s.box(0,.978,-.192,1.03,.135,.035,teal);
    for(const x of [-.48,.48])s.box(x,1,0,.034,.034,.4,steel);
  }else if(cart){
    for(const y of [.225,.575,.936]){
      s.box(0,y,0,1.05,.045,.51,steel);
      for(let i=0;i<2;i++)for(let j=0;j<(y>.9?2:3);j++){
        const x=i*.47-.237;
        s.rounded(x,y+.068+j*.09,.004,.43,.09,.384,.035,(i+j)%3?bone:0x809e98);
        s.box(x+.11,y+.071+j*.09,.196,.033,.065,.005,teal);
      }
    }
    s.sheet(.197,1.147,.08,.435,.5,0xb2af92,.07,(x,z)=>.004*Math.cos(x*61)-Math.max(0,z-.13)*1.9);
  }else{
    s.box(0,.91,-.199,.96,1.456,.053,oak);
    for(let i=0;i<3;i++){
      const y=.46+i*.381;
      s.box(0,y-.052,0,1.02,.078,.456,oak);
      for(let j=-1;j<=1;j++){
        const x=j*.299;
        s.rounded(x,y+.14,.004,.252,.347,.068,.008,[teal,bone,red,0x78828a][(j+1+i)%4],-.23);
        for(let k=0;k<3;k++)s.box(x-.021,y+.235-.032*k,.021+.008*k,.14-k*.02,.013,.009,i+j===0?iron:bone);
      }
      s.box(0,y+.068,.187,1.026,.053,.033,steel);
    }
    s.box(0,1.595,-.162,1.03,.09,.025,teal);
  }
}

/** Where the rack stands on the floors that have no wall in front of the lifts. */
const RACKS={first_campus_2f:[7.49,-10.45,-Math.PI/2],first_campus_3f:[6.68,-15.45,-Math.PI/2],first_campus_5f:[7.58,-3.55,-Math.PI/2],first_campus_7f:[7.58,3.35,-Math.PI/2],first_campus_8f:[7.58,-3.85,-Math.PI/2]};
const BINS={first_campus_3f:[-.62,-16.27,0],first_campus_2f:[2.75,-4.18,-Math.PI/2],first_campus_5f:[-7.62,-2.75,Math.PI/2],first_campus_7f:[-6.95,3.55,Math.PI]};
export function landingFurniture(zone,id,root){
  function place(name,kind,build,x,z,yaw=0){
    const mesh=addModel(root,kind,build);
    mesh.name=name;mesh.position.set(x,0,z);mesh.rotation.y=yaw;
    mesh.updateWorldMatrix(true,false);
    zone.colliders.push(new THREE.Box3().setFromObject(mesh));
    return mesh;
  }
  const service=id==='b1_dispatch_hub',open=foyerDepth(id);
  const bin=service?place('LandingWaste','hospital-waste',waste,2.19,-.22,Math.PI):
    id==='phantom_6f'?place('LandingWaste','hospital-waste',waste,-2.68,1.53,Math.PI):
    place('LandingWaste','hospital-waste',waste,...(BINS[id]||[open?-5.2:-4.91,-3.45-open]));
  if(zone.verticalCore){
    const kind=zone.wardDoor||id.endsWith('2f')?'linen':id.endsWith('1f')?'rain':'reading';
    const [x,z,yaw]=RACKS[id]||[zone.wardDoor?-6.35:5.12,-3.43,0];
    place('LandingService','landing-'+kind,s=>rack(s,kind),x,z,yaw);
  }
  return bin;
}

export function recorder(parent){
  return addModel(parent,'call-recorder',s=>{
    s.rounded(0,.083,0,.392,.166,.216,.019,red);
    s.box(0,.11,.11,.34,.088,.008,iron);
    s.box(.073,.112,.117,.143,.06,.009,bone);
    for(const x of [.035,.112])s.ring(x,.112,.124,.014,.006,iron);
    for(let i=0;i<8;i++)s.box(-.14+.015*i,.11,.118,.006,.068,.008,steel);
    for(let i=0;i<5;i++)s.box(-.12+.053*i,.174,.051,.041,.025,.06,i===0?red:bone);
    s.box(.034,.04,.112,.203,.029,.005,bone);
    for(const x of [-.17,.17])s.box(x,.202,-.079,.018,.12,.019,iron);
    s.box(0,.26,-.079,.359,.023,.024,iron);
  });
}
