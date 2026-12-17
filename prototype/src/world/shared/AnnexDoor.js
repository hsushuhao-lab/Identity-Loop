import * as THREE from 'three';
import {solid} from '../../art/ArtDetails.js';
import {attachLabel} from '../../art/HospitalAtmosphere.js';

export function annexDoor(zone,position,yaw,id,action) {
  const root=new THREE.Group();root.position.set(...position);root.rotation.y=yaw;zone.zoneGroup.add(root);
  const m=zone.gf.materials;
  for(const side of [-1,1])solid(root,m.stainless,[side*.75,1.15,0],[.09,2.3,.17]);
  solid(root,m.stainless,[0,2.31,0],[1.59,.08,.17]);
  const leaf=solid(root,m.metal,[0,1.13,0],[1.42,2.24,.07]);
  leaf.userData={interactable:true,id,type:'hospital_annex',action,label:action==='enter'?'進入封存檢修廊（可隨時返回）':'返回 4F 儲藏室'};zone.interactables.push(leaf);
  solid(root,m.stainless,[.51,1.05,.08],[.035,.32,.045]);
  attachLabel(root,[action==='enter'?'4F / 封存檢修廊':'返回 / 4F 儲藏室','SERVICE ACCESS','風道驗收 / 原件保留'],[0,1.73,.041],[1.1,.53]);
  return leaf;
}
