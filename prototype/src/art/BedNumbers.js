// The numbers over the observation beds: a two-sided plate on rods at the foot of each bed and
// the same number on the floor before it, so that a bed is found from the way in. They run on
// through the whole ward without a gap.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';

export const MOST_BEDS=24;
/** Beds 19 to 22 stand in the room for the gravely ill; their plates are red. */
export const critical=n=>n>=19&&n<=22;
const COLS=6,ROWS=8,CELL=170;
let faces;
function material(){
  if(faces)return faces;
  const map=printed(COLS*CELL,ROWS*CELL,c=>{
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<MOST_BEDS;i++){
      const n=String(i+1).padStart(2,'0'),x=(i%COLS)*CELL,y=Math.floor(i/COLS)*CELL;
      c.fillStyle=critical(i+1)?'#6a2620':'#17403b';c.fillRect(x,y,CELL,CELL);c.strokeStyle='#d8c48f';c.lineWidth=5;c.strokeRect(x+9,y+9,CELL-18,CELL-18);
      c.fillStyle='#f3ebcf';c.font='bold 105px sans-serif';c.fillText(n,x+CELL/2,y+73,142);c.font='bold 27px sans-serif';c.fillStyle='#d8c48f';c.fillText(critical(i+1)?'重症床':'留觀床',x+CELL/2,y+141,126);
      const fy=y+ROWS/2*CELL;c.fillStyle=critical(i+1)?'#a35a4c':'#a89a63';c.fillRect(x,fy,CELL,CELL);c.fillStyle='#22332e';c.font='bold 117px sans-serif';c.fillText(n,x+CELL/2,fy+90,146);
      c.fillStyle='rgba(60,54,36,.28)';for(let k=0;k<26;k++)c.fillRect(x+(k*67+i*31)%(CELL-12),fy+(k*41+i*17)%(CELL-8),4+k%7,2+k%3);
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
/** beds: [[number,x,z,out],...]: x,z is the middle of the foot end, or of the open side of a bed that
    stands along a wall; out is the way to the aisle, +1 or -1 along z. */
export function numberBeds(root,beds,{ceiling=3.2,y=2.36,size=.40}={}){
  const list=[];
  for(const [number,x,foot,out=1] of beds){
    const z=foot+out*.06,plate=addModel(root,'bed-number',s=>{
      s.rounded(0,0,0,size+.05,size+.05,.03,.01,0x2c3532);
      for(const d of [-.15,.15]){s.cylinder(d,(size+.05)/2+(ceiling-y-(size+.05)/2)/2,0,.006,.006,ceiling-y-(size+.05)/2,0x8a918c);s.cylinder(d,ceiling-y-.008,0,.022,.022,.016,0x8a918c);}
    });
    plate.position.set(x,y,z);plate.name='BedNumber_'+String(number).padStart(2,'0');
    list.push(cell(number,0,size).translate(x,y,z+.0165),cell(number,0,size).rotateY(Math.PI).translate(x,y,z-.0165));
    list.push(cell(number,ROWS/2,.46).rotateX(-Math.PI/2).rotateY(out>0?0:Math.PI).translate(x,.0075,foot+out*.42));
  }
  const mesh=new THREE.Mesh(mergeGeometries(list),material());list.forEach(g=>g.dispose());
  mesh.name='BedNumberFaces';mesh.raycast=()=>{};mesh.receiveShadow=true;root.add(mesh);
}
