// CorridorKit.js - what stands and hangs in the corridors and in the middle of a floor: no room of its own.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {nightTexture} from './ArtPass2Assets.js';

/** One merged prop on the floor, +Z its front. */
export function stand(zone,kind,build,x,z,yaw=0,{y=0,solid=true,data,name}={}){
  const model=addModel(zone.zoneGroup,'hall-'+kind,build);model.name=name||'Hall_'+kind;model.position.set(x,y,z);model.rotation.y=yaw;model.updateWorldMatrix(true,false);
  if(solid){const box=new THREE.Box3().setFromObject(model);box.min.y=Math.max(0,box.min.y);zone.colliders.push(box);if(data)model.userData.footprint=box;}
  if(data){model.userData={...model.userData,interactable:true,...data};zone.interactables.push(model);}
  return model;
}
/** A printed sheet on a wall. */
export function hang(zone,map,w,h,x,y,z,yaw=0,{data,name='Hall_Sheet',glow=false}={}){
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glow?new THREE.MeshBasicMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:.86}));
  sheet.position.set(x,y,z);sheet.rotation.y=yaw;sheet.name=name;zone.zoneGroup.add(sheet);
  if(data){sheet.userData={interactable:true,...data};zone.interactables.push(sheet);}
  return sheet;
}
const moulding=(w,h,tone)=>s=>{
  s.of('wood');for(const e of [-1,1]){s.rounded(0,e*(h/2+.028),.012,w+.112,.056,.045,.008,tone);s.rounded(e*(w/2+.028),0,.012,.056,h+.002,.045,.008,tone);}
  s.of('metal');for(const e of [-1,1]){s.box(0,e*(h/2-.004),.026,w,.007,.008,0x9c8450);s.box(e*(w/2-.004),0,.026,.007,h,.008,0x9c8450);}s.box(0,h/2+.075,.006,.12,.03,.02,0x9c8450);s.of();
};
/** A framed picture out of the night art. cell: [columns, rows, which]; crop: how much of its height is shown. */
export function framed(zone,file,{x,y=1.68,z,yaw=0,w,h,cell=null,crop=null,tone=0x3b281d,name='Hall_Picture',data}={}){
  const root=new THREE.Group();root.name=name;root.position.set(x,y,z);root.rotation.y=yaw;zone.zoneGroup.add(root);
  addModel(root,`hall-frame-${w}-${h}-${tone}`,moulding(w,h,tone));
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,[cols,rows,i]=cell||[1,1,0],[from,to]=crop||[0,1],col=i%cols,row=Math.floor(i/cols);
  for(let k=0;k<uv.count;k++)uv.setXY(k,(col+uv.getX(k))/cols,(rows-1-row+from+uv.getY(k)*(to-from))/rows);
  const map=nightTexture(file,'#5b564a'),print=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,color:map?0xffffff:0x5b564a,roughness:.72}));
  print.position.z=.012;print.name=name+'_Print';root.add(print);
  if(data){print.userData={interactable:true,...data};zone.interactables.push(print);}
  return root;
}
