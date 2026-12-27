import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {attachSeal} from './ClosureNotice.js';
import {nightTexture} from './ArtPass2Assets.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';

const pi=Math.PI;
// Anchors are the finished wall faces. Local +Z points into the room.
const rooms={
  first_campus_3f:[
    {x:-15.86,z:-9.3,yaw:pi/2,w:3.5,prints:[0,1],furniture:'cabinet'},
    {x:.92,z:2.28,yaw:pi,w:1.62,sill:1.04},
    {x:3.54,z:2.28,yaw:pi,w:1.0,prints:[2]},
    {x:7.6,z:2.28,yaw:pi,w:2.3,prints:[3]},
    {x:7.5,z:-2.19,yaw:0,w:16.8,sill:.88}
  ],
  first_campus_4f:[
    {x:-7.86,z:-6.25,yaw:pi/2,w:3.75,prints:[3,2],furniture:'bench'},
    {x:6.875,z:-11.66,yaw:-pi/2,w:1.05,prints:[0]},
    // The wall beside 407 already carries its room number. Hang the entire
    // bay, including the lamp and shadow, between the 406 jamb and the corner.
    {x:6.13,z:-15.87,yaw:0,w:1.36,prints:[1]}
  ],
  second_campus_5f:[
    {x:64.14,z:-6.25,yaw:pi/2,w:3.75,prints:[0,1],furniture:'bench'},
    {x:78.875,z:-11.66,yaw:-pi/2,w:1.05,prints:[3]},
    {x:78.13,z:-15.87,yaw:0,w:1.36,prints:[2]}
  ],
  first_campus_2f:[
    {x:-10.65,z:-6.97,yaw:0,w:3.3,prints:[1,3],furniture:'chairs'},
    {x:3.32,z:8.27,yaw:pi,w:3.44,sill:.86}
  ],
  first_campus_8f:[
    {x:-4.13,z:-6.73,yaw:-pi/2,w:20.24},
    {x:-6.27,z:-4.45,yaw:pi/2,w:15.4,sill:.80},
    {x:8.25,z:-12.075,yaw:0,w:24.2,sill:.72},
    {x:8.25,z:-7.925,yaw:pi,w:24.2,sill:.72},
    {x:30.5,z:-11.81,yaw:0,w:19.5,sill:.72},
    {x:30.5,z:-8.19,yaw:pi,w:19.5,sill:.72}
  ],
  skybridge:[
    {x:30,z:1.81,yaw:pi,w:59.5,sill:.79,prints:[2,1,0]},
    {x:30,z:-1.81,yaw:0,w:59.5,sill:.79}
  ]
};

function softPool(color,opacity){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,1,32,32,32);
  gradient.addColorStop(0,'white');gradient.addColorStop(.52,'rgba(255,255,255,.42)');gradient.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),color,transparent:true,opacity,depthWrite:false});
}

export function installNightInteriors(zone,id){
  const bays=rooms[id];if(!bays)return;
  const root=new THREE.Group();root.name='NightWardJoinery';zone.zoneGroup.add(root);
  const enamel=nightTexture('enamel-boards','#697762',true);
  const prints=nightTexture('night-prints','#817864');
  const tint={second_campus_5f:0x7bccdc,first_campus_2f:0xefad80,first_campus_8f:0xb59ac7,first_campus_3f:0xd3b172};
  const paint=new THREE.MeshStandardMaterial({map:enamel,color:tint[id]??0xe2e2d2,roughness:.67});
  const timber=new THREE.MeshStandardMaterial({color:0x4b382f,roughness:.63});
  const brass=new THREE.MeshStandardMaterial({color:0xbda471,metalness:.47,roughness:.46});
  const paper=new THREE.MeshStandardMaterial({color:0xc5bba2,roughness:.92});
  const ink=new THREE.MeshStandardMaterial({color:0x374940,roughness:.74});
  const vinyl=new THREE.MeshStandardMaterial({color:0x743e38,roughness:.44});
  const printFace=new THREE.MeshStandardMaterial({map:prints,emissiveMap:prints,emissive:0xffefd6,emissiveIntensity:.18,roughness:.93});
  printFace.name='hospital/framed-night-print';
  const lamp=new THREE.MeshBasicMaterial({color:0xffdda0});
  const wash=softPool(0xffcc84,.23),shadow=softPool(0x181713,.43);
  const groups=new Map();
  for(const bay of bays){
    const facing=new THREE.Matrix4().makeRotationY(bay.yaw).setPosition(bay.x,0,bay.z);
    function add(material,geometry,x,y,z){
      geometry.translate(x,y,z).applyMatrix4(facing);
      if(!groups.has(material))groups.set(material,[]);
      groups.get(material).push(geometry);
    }
    const box=(material,x,y,z,w,h,d)=>add(material,new THREE.BoxGeometry(w,h,d),x,y,z);
    const h=bay.sill??1.04;
    const panel=new THREE.PlaneGeometry(bay.w,h);
    const uv=panel.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*bay.w/.93,uv.getY(i)*h);
    add(paint,panel,0,h/2,.018);
    box(timber,0,.065,.027,bay.w,.13,.055);
    box(timber,0,h,.036,bay.w,.065,.068);
    box(brass,0,h+.025,.072,bay.w,.009,.009);
    if(!bay.prints)continue;
    for(const [i,tile] of bay.prints.entries()){
      const x=(i-(bay.prints.length-1)/2)*1.18,y=bay.sill ? .47 : 1.77;
      const w=bay.sill ? .52 : tile===1 ? 1.01 : .76;
      const size=bay.sill ? .36 : tile===1 ? .77 : .72;
      add(shadow,new THREE.PlaneGeometry(w+.38,size+.42),x+.016,y-.045,bay.sill ? .025 : .014);
      box(timber,x,y,.047,w+.12,size+.12,.075);
      box(brass,x,y,.087,w+.073,size+.073,.014);
      box(paper,x,y,.098,w+.058,size+.058,.016);
      const picture=new THREE.PlaneGeometry(w-.045,size-.045),coords=picture.attributes.uv;
      // Half-texel inset keeps the neighbouring print out of the frame.
      for(let j=0;j<coords.count;j++)coords.setXY(j,(tile%2+.002+coords.getX(j)*.996)/2,(1-Math.floor(tile/2)+.002+coords.getY(j)*.996)/2);
      add(printFace,picture,x,y,.11);
      box(brass,x,y-size/2-.14,.036,.22,.046,.012);
    }
    if(bay.sill)continue;
    add(wash,new THREE.PlaneGeometry(Math.min(bay.w,2.9),1.6),0,1.75,.019);
    // A hooded brass picture light, with its warm strip recessed in the lip.
    box(brass,0,2.38,.06,.13,.11,.1);
    box(timber,0,2.41,.13,.06,.05,.15);
    add(brass,new THREE.CylinderGeometry(.047,.047,.55,12).rotateZ(Math.PI/2),0,2.39,.23);
    box(lamp,0,2.353,.235,.46,.012,.08);
    if(!bay.furniture)continue;
    const cabinet=bay.furniture==='cabinet',w=cabinet?1.62:1.84;
    add(shadow,new THREE.PlaneGeometry(w+.45,.94).rotateX(-pi/2),0,.016,.30);
    for(const x of [-w*.42,w*.42])for(const z of [.13,.42])box(timber,x,.18,z,.07,.36,.07);
    if(cabinet){
      const bank=new THREE.Group();bank.applyMatrix4(facing);root.add(bank);
      for(const column of [-.53,0,.53])attachSeal(bank,column+.134,.525,.512,.119,.1);
      box(timber,0,.52,.26,w,.65,.44);
      box(timber,0,.85,.26,w+.06,.055,.48);
      for(const x of [-.53,0,.53])for(const y of [.33,.53,.73]){
        box(ink,x,y,.494,.497,.18,.03);
        box(brass,x,y+.03,.515,.138,.046,.019);
        box(paper,x,y+.03,.526,.087,.022,.005);
        box(brass,x,y-.034,.539,.093,.017,.034);
      }
      for(let i=0;i<3;i++)box(i%2?ink:paper,-.39+i*.012,.891+i*.026,.26,.34,.025,.24);
    }else if(bay.furniture==='chairs'){
      box(ink,0,.31,.27,1.78,.07,.08);
      // Rounded upholstery shares one material and one draw across the row.
      for(const x of [-.59,0,.59]){
        add(vinyl,new RoundedBoxGeometry(.52,.10,.43,2,.04),x,.44,.29);
        add(vinyl,new RoundedBoxGeometry(.52,.39,.08,2,.035),x,.69,.105);
        box(ink,x,.49,.12,.055,.46,.05);
      }
      for(const x of [-.88,-.295,.295,.88]){
        box(brass,x,.545,.29,.027,.22,.03);
        box(ink,x,.656,.29,.05,.029,.27);
      }
    }else{
      for(let i=0;i<5;i++)box(timber,0,.435,.095+i*.079,w,.067,.065);
      for(const x of [-.71,.71])box(ink,x,.52,.105,.049,.62,.047);
      for(const y of [.65,.78])box(timber,0,y,.12,w,.095,.057);
      for(const x of [-.81,.81])box(brass,x,.565,.26,.04,.038,.35);
    }
    const center=new THREE.Vector3(0,0,.28).applyMatrix4(facing);
    const side=Math.abs(Math.sin(bay.yaw))>.5;
    CollisionFactory.addBox(zone.colliders,center.x,.42,center.z,side ? .5 : w,.84,side ? w : .5);
  }
  for(const [material,parts] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(parts),material);
    mesh.receiveShadow=true;root.add(mesh);parts.forEach(part=>part.dispose());
  }
  root.userData.printCount=bays.reduce((sum,b)=>sum+(b.prints?.length??0),0);
}
