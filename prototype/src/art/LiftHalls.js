import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {foliage} from './HospitalGardens.js';

// What stands in the middle of each lift hall, in the hall's own coordinates:
// the lift is at +Z, the way out at -Z. The way between the pillars stays clear.
const oak=0x76543b,edge=0xa07c4f,steel=0x9ba49a,iron=0x2c3836,ivory=0xd8cfb4,teal=0x35695f,red=0x94442f,linen=0xb9bdab;
const first={pillar:0x5d8f86,seam:0x44736c,rug:0x2f5650},second={pillar:0x8a5b4c,seam:0x6e4539,rug:0x6b352b};

function pillar(s,p){
  s.rounded(0,1.6,0,.54,3.2,.54,.05,0xc9c1a8);s.rounded(0,.62,0,.60,1.24,.60,.05,p.pillar);
  for(let i=1;i<5;i++)s.box(0,i*.25,0,.606,.008,.606,p.seam);
  for(const a of [-.15,.15]){s.box(a,.62,0,.007,1.22,.606,p.seam);s.box(0,.62,a,.606,1.22,.007,p.seam);}
  s.box(0,.07,0,.64,.14,.64,iron);s.box(0,1.26,0,.63,.045,.63,edge);s.box(0,3.12,0,.72,.16,.72,ivory);
}
function lounge(s,p){
  s.box(0,.006,0,3.0,.01,2.3,p.rug);for(const z of [-1.08,1.08])s.box(0,.012,z,2.9,.004,.05,edge);
  const seat=(x,z,wide,turn)=>{
    const at=(u,v)=>turn?[x+v,z-u]:[x+u,z+v],size=(w,d)=>turn?[d,w]:[w,d];
    const part=(u,y,v,w,h,d,r,c)=>{const [px,pz]=at(u,v),[pw,pd]=size(w,d);s.rounded(px,y,pz,pw,h,pd,r,c);};
    part(0,.2,0,wide,.24,.74,.03,iron);part(0,.62,-.31,wide,.56,.16,.06,p.pillar);
    const n=Math.round(wide/.62);for(let i=0;i<n;i++)part((i-(n-1)/2)*(wide-.24)/n,.4,.05,(wide-.28)/n,.16,.58,.05,p.pillar);
    for(const e of [-1,1])part(e*(wide/2-.06),.46,.02,.13,.38,.72,.05,p.seam);
  };
  seat(.1,-.72,2.0,false);seat(-1.12,.42,1.3,true);
  s.rounded(.35,.38,.42,1.0,.05,.62,.02,oak);for(const x of [-.08,.78])for(const z of [.18,.66])s.box(x,.18,z,.05,.36,.05,iron);
  for(let i=0;i<4;i++)s.sheet(.2+i*.12,.41+i*.006,.4+(i%2)*.07,.22,.29,[ivory,red,teal,linen][i],i*.5-.4,()=>0);
  s.cylinder(.72,.45,.3,.04,.032,.09,ivory);
  s.cylinder(1.28,.02,-.78,.17,.19,.04,iron);s.cylinder(1.28,.76,-.78,.016,.016,1.46,edge);s.cylinder(1.28,1.56,-.78,.13,.22,.28,0xe9cf9a);
}
function planted(s,p){
  s.rounded(0,.32,0,2.5,.64,.46,.04,p.pillar);s.box(0,.655,0,2.42,.03,.38,0x3a2d22);s.box(0,.05,0,2.54,.1,.5,iron);
  for(const side of [-1,1]){
    for(const x of [-.95,0,.95])s.box(x,.2,side*.52,.05,.4,.42,iron);
    s.rounded(0,.43,side*.52,2.4,.07,.5,.03,oak);
    for(let i=-1;i<=1;i++)s.rounded(i*.78,.485,side*.52,.7,.06,.44,.03,i?p.seam:red);
  }
}
function gurneys(s){
  for(const [x,z,k] of [[-.62,0,0],[.62,.18,1]]){
    for(const dx of [-.28,.28])for(const dz of [-.8,.8]){s.ring(x+dx,.08,z+dz,.065,.022,iron);s.box(x+dx,.36,z+dz,.035,.5,.035,steel);}
    s.box(x,.6,z,.68,.05,2.0,steel);s.rounded(x,.7,z,.64,.13,1.94,.05,0x3d5f66);
    s.sheet(x,.775,z+.18,.66,1.42,k?linen:ivory,0,(a,b)=>.012*Math.sin(a*19+b*8));s.rounded(x,.82,z-.72,.5,.11,.32,.05,ivory);
    for(const side of [-1,1]){s.box(x+side*.36,.88,z+.05,.02,.02,1.2,steel);for(const dz of [-.5,0,.5])s.box(x+side*.36,.76,z+.05+dz,.018,.24,.018,steel);}
  }
  s.cylinder(0,.03,-.95,.2,.22,.04,iron);s.cylinder(0,1.0,-.95,.015,.015,1.9,steel);s.box(0,1.94,-.95,.34,.02,.02,steel);s.rounded(.14,1.72,-.95,.14,.26,.05,.02,0xb9cfc9);
  s.box(0,.006,0,2.7,.008,.06,red);s.box(0,.006,1.25,2.7,.008,.06,red);s.box(0,.006,-1.2,2.7,.008,.06,red);
}
function desk(s,p){
  s.rounded(0,.52,.1,2.2,1.04,.5,.04,oak);s.rounded(0,1.07,.08,2.34,.06,.62,.02,ivory);s.box(0,.08,.36,2.16,.14,.02,iron);
  for(let i=-10;i<=10;i++)s.box(i*.1,.56,.357,.05,.76,.02,edge);
  for(const x of [-.98,.98])s.rounded(x,.4,-.42,.24,.8,.6,.03,oak);s.rounded(0,.8,-.46,2.2,.05,.62,.02,oak);
  s.rounded(-.5,1.17,.05,.3,.14,.22,.03,iron);s.box(-.5,1.25,.05,.26,.04,.07,iron);
  s.lathe(.35,1.1,.12,[[0,.07],[.03,.065],[.06,.03],[.07,0],[0,0]],edge);s.box(.72,1.13,.05,.3,.06,.36,red);s.box(.72,1.165,.05,.27,.012,.33,ivory);
  s.rounded(0,.46,-1.02,.46,.08,.44,.03,p.pillar);s.rounded(0,.78,-1.22,.44,.46,.06,.03,p.pillar);s.cylinder(0,.24,-1.02,.03,.03,.4,steel);
  for(let i=0;i<5;i++){const a=i*Math.PI*.4;s.box(Math.cos(a)*.13,.05,-1.02+Math.sin(a)*.13,.26,.03,.04,iron,0,-a);}
}
function vitrine(s,p){
  s.rounded(0,.38,0,2.3,.76,.95,.03,oak);s.box(0,.05,0,2.34,.1,.99,iron);s.box(0,.785,0,2.32,.05,.97,edge);s.box(0,.815,0,2.2,.012,.86,p.rug);
  for(const x of [-1.13,1.13])for(const z of [-.45,.45])s.box(x,1.18,z,.025,.74,.025,edge);
  for(const z of [-.45,.45])s.box(0,1.55,z,2.28,.025,.025,edge);for(const x of [-1.13,1.13])s.box(x,1.55,0,.025,.025,.92,edge);
  // The first and second hospital buildings and the bridge between them, in card.
  s.box(-.62,1.02,0,.6,.4,.36,ivory);s.box(.66,.98,0,.48,.32,.36,0xc9b59a);s.box(.05,1.1,0,.76,.05,.1,steel);
  for(let r=0;r<4;r++)for(let i=0;i<5;i++)s.box(-.85+i*.115,.89+r*.085,.183,.06,.04,.004,i===3&&r===2?0xf0b44e:0x39514d);
  for(let r=0;r<3;r++)for(let i=0;i<4;i++)s.box(.49+i*.115,.88+r*.09,.183,.06,.04,.004,0x39514d);
  for(let i=0;i<12;i++)s.oval(-1+i*.18,.86,-.33+(i%3)*.05,.05,.05,.05,0x55764a);
  for(const x of [-1.5,1.5])for(const z of [-.75,.75]){s.cylinder(x,.02,z,.13,.15,.04,iron);s.cylinder(x,.46,z,.02,.02,.88,edge);s.oval(x,.93,z,.035,.035,.035,edge);}
  for(const z of [-.75,.75])s.box(0,.8,z,3.0,.03,.03,0x7a2f26);
}
function meals(s){
  s.rounded(-.55,.79,0,.78,1.36,.62,.03,steel);s.box(-.55,.79,.315,.68,1.24,.012,iron);
  for(let i=0;i<7;i++){s.box(-.55,.27+i*.165,.33,.64,.018,.04,steel);if(i%3!==1){s.box(-.55,.3+i*.165,.345,.56,.03,.03,0xa9793f);s.box(-.68,.335+i*.165,.345,.18,.045,.02,ivory);}}
  for(const x of [-.86,-.24])for(const z of [-.24,.24])s.ring(x,.06,z,.05,.018,iron);s.box(-.98,1.05,0,.03,.6,.05,iron);
  for(const y of [.24,.6,.96])s.box(.62,y,.05,1.0,.035,.52,steel);for(const x of [.14,1.1])for(const z of [-.18,.28]){s.box(x,.56,z,.03,.96,.03,steel);s.ring(x,.06,z,.05,.018,iron);}
  for(let r=0;r<2;r++)for(let i=0;i<3;i++)for(let j=0;j<2+(i+r)%2;j++)s.rounded(.3+i*.32,.3+r*.36+j*.085,.05,.28,.08,.42,.03,(i+j)%3?ivory:0x7d9c96);
  for(let i=0;i<5;i++)s.cylinder(.28+i*.16,1.02,.05,.055,.045,.09,i%2?ivory:teal);
}
function baggage(s){
  s.box(0,.2,0,1.5,.05,.72,edge);for(const x of [-.66,.66])for(const z of [-.28,.28])s.ring(x,.09,z,.07,.022,iron);
  for(const x of [-.72,.72]){for(const z of [-.32,.32])s.box(x,.95,z,.035,1.5,.035,edge);s.box(x,1.7,0,.035,.035,.68,edge);}s.box(0,1.7,0,1.46,.04,.04,edge);
  s.rounded(-.4,.45,0,.56,.42,.42,.04,0x5b3527);s.rounded(.26,.41,.02,.62,.34,.46,.04,0x364d58);s.rounded(-.2,.78,0,.72,.24,.4,.05,0x7d6a43);
  for(const [x,y] of [[-.4,.68],[.26,.6]])s.ring(x,y,0,.07,.014,iron);
  for(const [x,c] of [[-.3,0x3f4e55],[.12,0x7b6a55]]){s.box(x,1.62,0,.3,.03,.03,iron);s.rounded(x,1.18,0,.38,.8,.12,.05,c);}
}

const LAYOUT={
  first_campus_1f:[[planted,'planted'],[desk,'desk']],first_campus_2f:[[gurneys,'gurneys'],[planted,'planted']],
  first_campus_3f:[[lounge,'lounge'],[desk,'desk']],first_campus_4f:[[lounge,'lounge'],[meals,'meals']],
  first_campus_8f:[[vitrine,'vitrine'],[planted,'planted']],second_campus_1f:[[lounge,'lounge'],[baggage,'baggage']],
  second_campus_5f:[[meals,'meals'],[lounge,'lounge']]
};

function numeral(root,floor,color){
  const paper=document.createElement('canvas');paper.width=paper.height=256;const c=paper.getContext('2d');
  c.strokeStyle=color;c.lineWidth=8;c.beginPath();c.arc(128,128,118,0,Math.PI*2);c.stroke();c.lineWidth=3;c.beginPath();c.arc(128,128,104,0,Math.PI*2);c.stroke();
  c.fillStyle=color;c.font='bold 122px serif';c.textAlign='center';c.fillText(floor+'F',128,170);
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;
  const inlay=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshStandardMaterial({map,transparent:true,opacity:.62,roughness:.6,depthWrite:false}));
  // Upright for whoever steps out of the lift.
  inlay.rotation.set(-Math.PI/2,0,0);inlay.position.set(0,.006,.6);inlay.name='LiftHallNumeral_floor';inlay.receiveShadow=true;root.add(inlay);
}

export function furnishLiftHall(zone,id,root){
  const plan=LAYOUT[id];if(!plan)return;
  const palette=id.startsWith('first')?first:second,campus=id.startsWith('first')?'first':'second';
  root.updateWorldMatrix(true,true);
  // tall: thin uprights (a lamp, a drip stand) that must not make the whole group block the view.
  const claim=(mesh,shrink=0,tall=null)=>{
    const box=new THREE.Box3().setFromObject(mesh);
    if(tall){
      const [x,z,height]=tall,at=mesh.localToWorld(new THREE.Vector3(x,0,z));
      zone.colliders.push(new THREE.Box3(new THREE.Vector3(at.x-.1,0,at.z-.1),new THREE.Vector3(at.x+.1,box.max.y,at.z+.1)));box.max.y=height;
    }box.min.x+=shrink;box.max.x-=shrink;box.min.z+=shrink;box.max.z-=shrink;zone.colliders.push(box);
  };
  // The pillars frame the way out. Across the hall one can still walk straight to
  // the paintings: along z=0 (2F: z=1) on the first campus, along x=-5 on the second.
  for(const x of [-1.93,1.93]){
    const post=addModel(root,'hall-pillar-'+campus,s=>pillar(s,palette));post.name='LiftHallPillar';post.position.set(x,0,-2.74);post.updateWorldMatrix(true,false);claim(post,.05);
  }
  plan.forEach(([build,kind],i)=>{
    const group=addModel(root,`hall-${kind}-${campus}`,s=>build(s,palette));
    group.name='LiftHall_'+kind;
    const painted=campus==='first'?i===1:i===0;
    if(painted)group.rotation.y=kind==='lounge'?-Math.PI/2:kind==='desk'||kind==='meals'?Math.PI:0;
    else if(kind!=='lounge'&&kind!=='gurneys'&&kind!=='vitrine'&&kind!=='planted')group.rotation.y=i?-Math.PI/2:Math.PI/2;
    if(kind==='lounge')group.scale.setScalar(.85);
    group.updateMatrix();group.geometry.computeBoundingBox();
    const span=group.geometry.boundingBox.clone().applyMatrix4(group.matrix);
    group.position.x=i?2.2-span.min.x:-2.2-span.max.x;
    // The paintings hang 1 m further in on 2F, so there the plants stand on the near side.
    // The other side leaves z=0 free too: on the wards that is the way to the duty room.
    group.position.z=!painted?.62-span.min.z:id==='first_campus_2f'?.34-span.max.z:(campus==='first'?.62:-.42)-span.min.z;
    group.updateWorldMatrix(true,false);claim(group,0,{lounge:[1.28,-.78,.92],gurneys:[0,-.95,1.05]}[kind]);
    if(kind==='planted')for(const x of [-.6,.6]){const green=foliage(group,'garden');green.scale.set(.6,.8,.62);green.position.set(x,.23,0);}
    if(kind==='vitrine'){
      const glass=new THREE.Mesh(new THREE.BoxGeometry(2.24,.72,.88),new THREE.MeshStandardMaterial({color:0x9fc3ba,roughness:.18,transparent:true,opacity:.13,depthWrite:false}));
      glass.position.y=1.18;glass.name='VitrineGlass';group.add(glass);
    }
    if(kind==='lounge'){
      const shade=new THREE.Mesh(new THREE.CylinderGeometry(.125,.215,.26,20,1,true),new THREE.MeshBasicMaterial({color:0xffd793,side:THREE.DoubleSide}));
      shade.position.set(1.28,1.56,-.78);shade.name='LoungeLampShade';group.add(shade);
    }
  });
  numeral(root,id.match(/_(\d)f/)[1],campus==='first'?'#2f5c54':'#6e3a2e');
}
