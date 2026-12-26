// The numbers over the observation beds: a two-sided plate on rods at the foot of each bed and
// the same number on the floor before it, so that a bed is found from the door. One side of the
// corridor has 01 to 04, the other goes on from 05.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';

const COLS=4,ROWS=4,CELL=256;
let faces;
function material(){
  if(faces)return faces;
  const map=printed(COLS*CELL,ROWS*CELL,c=>{
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<8;i++){
      const n=String(i+1).padStart(2,'0'),x=(i%COLS)*CELL,y=Math.floor(i/COLS)*CELL;
      c.fillStyle='#17403b';c.fillRect(x,y,CELL,CELL);c.strokeStyle='#d8c48f';c.lineWidth=7;c.strokeRect(x+13,y+13,CELL-26,CELL-26);
      c.fillStyle='#f3ebcf';c.font='bold 158px sans-serif';c.fillText(n,x+CELL/2,y+110,214);c.font='bold 40px sans-serif';c.fillStyle='#d8c48f';c.fillText('留觀床',x+CELL/2,y+212,190);
      const fy=y+2*CELL;c.fillStyle='#a89a63';c.fillRect(x,fy,CELL,CELL);c.fillStyle='#22332e';c.font='bold 176px sans-serif';c.fillText(n,x+CELL/2,fy+136,220);
      c.fillStyle='rgba(60,54,36,.28)';for(let k=0;k<26;k++)c.fillRect(x+(k*67+i*31)%240,fy+(k*41+i*17)%244,5+k%9,2+k%4);
    }
  });
  map.userData.sharedAsset=true;
  faces=new THREE.MeshStandardMaterial({map,roughness:.8,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.16});faces.name='BedNumberFaces';faces.userData.sharedAsset=true;
  return faces;
}
function cell(number,row,size){
  const g=new THREE.PlaneGeometry(size,size),uv=g.attributes.uv,i=number-1,x=i%COLS,y=Math.floor(i/COLS)+row,e=2/CELL;
  for(let k=0;k<4;k++)uv.setXY(k,(x+e+uv.getX(k)*(1-2*e))/COLS,1-(y+1-e-uv.getY(k)*(1-2*e))/ROWS);
  return g;
}
/** beds: [[number,x,foot],...]; foot is the z of the foot end, out is the way to the aisle (+1 or -1 along z). */
export function numberBeds(root,beds,{out=1,ceiling=3.2}={}){
  const list=[],y=2.36,size=.40;
  for(const [number,x,foot] of beds){
    const z=foot+out*.06,plate=addModel(root,'bed-number',s=>{
      s.rounded(0,0,0,size+.05,size+.05,.03,.01,0x2c3532);
      for(const d of [-.15,.15]){s.cylinder(d,(size+.05)/2+(ceiling-y-(size+.05)/2)/2,0,.006,.006,ceiling-y-(size+.05)/2,0x8a918c);s.cylinder(d,ceiling-y-.008,0,.022,.022,.016,0x8a918c);}
    });
    plate.position.set(x,y,z);plate.name='BedNumber_'+String(number).padStart(2,'0');
    list.push(cell(number,0,size).translate(x,y,z+.0165),cell(number,0,size).rotateY(Math.PI).translate(x,y,z-.0165));
    list.push(cell(number,2,.46).rotateX(-Math.PI/2).rotateY(out>0?0:Math.PI).translate(x,.0075,foot+out*.42));
  }
  const mesh=new THREE.Mesh(mergeGeometries(list),material());list.forEach(g=>g.dispose());
  mesh.name='BedNumberFaces';mesh.raycast=()=>{};mesh.receiveShadow=true;root.add(mesh);
}
