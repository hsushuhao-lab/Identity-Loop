import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {face,printed,sealDesign} from './LiftLanding.js';

const gold=0xc29a55,wood=0x431b17,lacquer=0x281815,red=0x982c1f;

// Use one of the existing housings. The back plate and wiring stay at the ceiling.
function dropTube(root){
  const lights=root.children.filter(m=>m.name==='CeilingLightHousing'&&m.geometry.parameters.width>1);
  if(!lights.length)return;
  const housing=lights[Math.floor(lights.length*.4)];
  const {x,y,z}=housing.position;
  const tube=root.children.find(m=>m.userData.practicalEmitter&&m.position.x===x&&m.position.z===z);
  if(!tube)return;
  const angle=-.59;
  housing.rotation.z=angle;
  housing.position.y-=.46;
  tube.rotation.z=angle;
  tube.position.copy(housing.position).add(new THREE.Vector3(.038*Math.sin(angle),-.038*Math.cos(angle),0));
  tube.userData.baseColor=0x737969;
  tube.material.color.setHex(tube.userData.baseColor);
  const mount=addModel(root,'BrokenBallast',s=>{
    s.box(0,.022,0,1.43,.062,.36,0x3e423e);
    s.box(0,-.016,0,1.24,.02,.23,0x252a27);
    for(const side of [-1,1]){
      const length=.46+side*.55*Math.sin(.59);
      for(const dz of [-.1,.1])s.cylinder(side*.55*Math.cos(.59),-length/2,dz,.007,.007,length,0x574637);
    }
    s.box(.22,-.16,.03,.014,.35,.014,red,.67);
    s.box(.325,-.52,.03,.014,.5,.014,red);
  });
  mount.position.set(x,y,z);mount.raycast=()=>{};
}

function fracture(c){
  // Leave the centre open to the moving landscape. Fractures fork at the rim.
  c.translate(253,245);
  const rim=[];
  for(let i=0;i<19;i++){
    const a=i*2*Math.PI/19,r=48+33*Math.sin(17*i)**2;
    rim.push([Math.cos(a)*r,Math.sin(a)*r*1.3]);
  }
  c.beginPath();rim.forEach(p=>c.lineTo(...p));c.closePath();
  c.shadowColor='#091315';c.shadowBlur=6;
  c.strokeStyle='#142222d0';c.lineWidth=6;c.stroke();
  c.strokeStyle='#d6e6da';c.lineWidth=1.7;c.stroke();
  c.shadowBlur=0;
  for(const [i,[x,y]] of rim.entries()){
    const next=rim[(i+1)%rim.length];
    c.beginPath();c.moveTo(x,y);c.lineTo(x*1.55,y*1.72);c.lineTo(...next);
    c.fillStyle=i%3?'#98bbb62b':'#dce8d575';c.fill();
    c.beginPath();c.moveTo(x,y);
    for(let k=1;k<=5;k++){
      const t=1+k*(.34+.1*(i%4)),u=t*x+8*Math.sin(i+k),v=t*y+12*Math.cos(k*i);
      c.lineTo(u,v);
      if(k===2){c.lineTo(u+.51*x+.49*y,v+.51*y-.49*x);c.moveTo(u,v);}
    }
    c.strokeStyle='#142424aa';c.lineWidth=2.6;c.stroke();
    c.strokeStyle='#daeee8bf';c.lineWidth=.92;c.stroke();
  }
}

function shrine(s,id){
  const cloth=id==='phantom_6f'?0xb3ab90:id==='b1_dispatch_hub'?0x254241:red;
  for(const x of [-.57,.57])for(const z of [-.225,.225]){
    s.box(x,.42,z,.091,.84,.091,wood);
    s.box(x,.104,z,.11,.046,.11,gold);
  }
  s.box(0,.24,0,1.22,.062,.5,wood);
  s.box(0,.84,0,1.36,.085,.64,wood);
  s.box(0,.889,0,1.3,.018,.63,cloth);
  s.cloth([[-.63,.9],[.63,.9],[.63,.61],[.31,.51],[.22,.53],[0,.42],[-.51,.57],[-.63,.56]],.31,cloth);
  if(id==='phantom_6f'){
    for(const sign of [-1,1]){
      s.box(sign*.579,1.391,-.254,.028,.986,.028,wood);
      const x=sign*.346;
      s.cloth([[x-.09,1.85],[x+.09,1.85],[x+.09,1.185],[x,1.27],[x-.09,1.14]],-.21,cloth);
    }
    s.box(0,1.86,-.246,1.29,.043,.043,wood);
  }else if(id==='b1_dispatch_hub'){
    // A folded paper ambulance tucked beneath the offerings.
    for(const x of [-.19,.19]){
      s.ring(x,.325,.129,.04,.014,lacquer);
      s.box(x,.476,.119,.123,.055,.009,0x374448);
    }
    s.box(0,.411,0,.498,.181,.23,0xdfceaa);
    s.box(.04,.50,0,.42,.046,.23,0xdfceaa);
    s.box(0,.408,.119,.5,.018,.008,red);
    s.box(-.1,.54,0,.061,.034,.094,red);
    for(const w of [.014,.062])s.box(.041,.474,.121,w,.076-w,.009,red);
  }else{
    for(const sign of [-1,1])for(let i=0;i<(sign<0?3:2);i++){
      const x=sign*(.227+i*.016),y=.31+i*.078;
      s.box(x,y,0,.35,.078,.34,i%2?0x48504a:lacquer);
      s.box(x,y,.17,.327,.059,.005,0xbda579);
      s.box(x-.12,y,.174,.03,.078,.005,0x6b3420);
    }
  }
  for(let i=-8;i<=8;i++)s.box(i*.071,.736,.334,.007,.295,.005,i%3?0x782314:gold);
  for(let i=0;i<3;i++)s.box(0,.93+i*.06,-.139,.53-i*.085,.06,.26,i===1?gold:lacquer);
  s.box(0,1.35,-.152,.25,.59,.086,lacquer);
  s.cloth([[-.154,1.61],[-.14,1.706],[0,1.789],[.14,1.706],[.154,1.61]],-.135,gold);
  for(const sign of [-1,1]){
    s.box(sign*.116,1.344,-.106,.009,.55,.01,gold);
    const x=sign*.446;
    s.lathe(x,.898,-.066,[[0,0],[.1,0],[.1,.026],[.036,.063],[.025,.184],[.09,.20],[.09,.213],[0,.213]],gold);
    s.cylinder(x,1.247,-.066,.036,.038,.28,id==='phantom_6f'?0xd9cba8:red);
    s.cylinder(x,1.40,-.066,.002,.004,.03,lacquer);
    s.lathe(sign*.271,.898,.18,[[0,0],[.044,0],[.04,.015],[.074,.066],[.068,.068],[0,.052]],0xcab791);
  }
  s.lathe(0,.898,.155,[[0,0],[.082,0],[.073,.026],[.126,.06],[.102,.119],[.12,.14],[0,.13]],0x937245);
  s.cylinder(0,1.036,.155,.102,.1,.008,0x817461);
  for(const i of [-1,0,1])s.box(i*.034,1.17,.155,.006,.27,.006,0x973823,-i*.095);
}

function coffin(s){
  for(const x of [-.62,.62])s.box(x,.099,0,.14,.198,.72,wood);
  for(const [y,w,h,d,c] of [[.235,2.05,.074,.64,wood],[.46,1.99,.39,.61,lacquer],[.659,2.12,.05,.70,gold],[.725,2.15,.085,.73,wood],[.807,2.05,.079,.63,lacquer],[.872,1.96,.052,.5,wood]]){
    s.rounded(0,y,0,w,h,d,.019,c);
  }
  for(const x of [-.66,0,.66]){
    s.box(x,.466,.315,.17,.096,.019,gold);s.ring(x,.402,.349,.064,.009,gold);
    s.box(x,.905,0,.068,.012,.5,red);
    s.box(x,.775,.338,.068,.28,.02,red);
  }
}

const sites={
  first_campus_3f:[21.74,-2.29,Math.PI,'無名之靈'],
  phantom_6f:[-2.24,-13.42,0,'無名之靈'],
  b1_dispatch_hub:[5.25,-16.36,0,'一路好走'],
  b2_archive:[-4.36,-9.3,Math.PI/2]
};
const panes={
  first_campus_3f:[7.85,1.77,-2.207,0],
  first_campus_4f:[4.562,1.72,-4.52,-Math.PI/2],
  first_campus_8f:[2.5,1.77,1.975,Math.PI],
  skybridge:[17.37,1.77,1.939,Math.PI]
};

export function installRuins(zone,id){
  const root=zone.zoneGroup;
  dropTube(root);
  if(id==='phantom_6f'){
    const tray=addModel(root,'ScorchedTray',s=>{
      s.rounded(0,.023,0,.92,.046,.67,.018,0x4b4136);
      for(const sign of [-1,1]){
        s.box(0,.064,sign*.32,.9,.05,.02,0x8a7764);
        s.box(sign*.447,.064,0,.02,.05,.65,0x8a7764);
        s.box(sign*.368,.078,.07,.091,.064,.38,0x282322);
        for(let i=0;i<3;i++)s.box(sign*.368,.113,.17-i*.038,.09,.008,.013,0x9f8a68);
      }
      s.rounded(0,.088,-.206,.51,.084,.13,.025,0x302925);
      s.box(0,.132,-.206,.28,.006,.085,0xbaa478);
    });
    const search=zone.stethoscopeSearch.position;
    tray.position.set(search.x,0,search.z);
    tray.raycast=()=>{};
  }
  if(panes[id]){
    const pane=face(root,printed(512,512,fracture),1.39,1.39,...panes[id]);
    pane.name='ShatteredPane';pane.raycast=()=>{};
  }
  if(!sites[id])return;
  const [x,z,yaw,title]=sites[id];
  const group=new THREE.Group();
  group.name=title?'VotiveTable':'SealedCasket';
  group.position.set(x,0,z);group.rotation.y=yaw;root.add(group);
  const model=addModel(group,group.name+id,title?s=>shrine(s,id):coffin);
  group.updateWorldMatrix(true,true);
  zone.colliders.push(new THREE.Box3().setFromObject(model));
  const charm=printed(128,512,sealDesign(id,true));
  if(title){
    const plaque=printed(128,512,c=>{
      c.fillStyle='#dab373';c.textAlign='center';c.font='92px serif';
      [...title].forEach((letter,i)=>c.fillText(letter,64,108+i*118));
    });
    face(group,plaque,.148,.52,0,1.345,-.102);
    const fire=printed(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,62);
      g.addColorStop(0,'#fffddd');g.addColorStop(.12,'#ffbe58cc');g.addColorStop(1,'#ec521000');
      c.fillStyle=g;c.fillRect(0,0,128,128);c.fillStyle='#fff4bf';c.beginPath();c.ellipse(64,64,4,11,.12,0,7);c.fill();
    });
    for(const side of [-1,1]){
      if(id==='phantom_6f')face(group,charm,.113,.453,side*.346,1.568,-.206);
      face(group,fire,.29,.35,.446*side,1.438,-.066);
      face(group,charm,.083,.332,side*.49,.724,.342).rotation.z=side*.057;
    }
  }else{
    for(const i of [-1,1])face(group,charm,.124,.496,i*.31,.913,0).rotation.set(-Math.PI/2,0,i*.29);
    face(group,charm,.115,.46,0,.52,.37);
  }
  group.traverse(o=>{o.raycast=()=>{};});
}
