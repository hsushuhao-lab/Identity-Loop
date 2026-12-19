import * as THREE from 'three';
import {PlanWalls} from '../shared/PlanArchitecture.js';
import {CollisionFactory} from '../shared/CollisionFactory.js';
import {solid,asset,workSurface} from '../../art/ArtDetails.js';
import {attachLabel} from '../../art/HospitalAtmosphere.js';
import {disposeZoneArt} from '../../art/ArtResources.js';
import {freshSideCase} from '../../core/HospitalSideCase.js';

import {annexDoor} from '../shared/AnnexDoor.js';
export {annexDoor};
export class WardServiceAnnex {
  constructor(scene,gf,{hospitalSimulation}={}){Object.assign(this,{scene,gf,simulation:hospitalSimulation});this.zoneGroup=new THREE.Group();this.zoneGroup.name='WardServiceAnnex';this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.elapsed=0;}
  build(){
    const g=this.zoneGroup,m=this.gf.materials;this.scene.add(g);
    this.gf.buildFloor(g,this.walkables,0,0,-.5,12,17,m.floorTile);
    this.gf.buildCeiling(g,0,3.15,-.5,12,17);
    const walls=new PlanWalls(this);walls.rect(-6,-9,6,8);walls.line('x',2,-6,6);walls.cut('x',2,0,2.2);
    walls.line('z',-2,-9,-2);walls.cut('z',-2,-4.7,1.6);walls.line('z',2,-9,-2);walls.cut('z',2,-4.7,1.6);walls.build();
    annexDoor(this,[0,0,7.86],Math.PI,'CASE_EXIT','return');
    const anchor=(id,label,position)=>{const object=new THREE.Group();object.position.set(...position);object.userData={interactable:true,id,type:'hospital_case',label};g.add(object);this.interactables.push(object);return object;};
    const top=workSurface(this,-4.15,-3.5);
    const paper=anchor('CASE_PAPER','查看 1998 年驗收原件',[-4.1,top+.002,-3.28]);
    attachLabel(paper,['1998 / 風道驗收','指示燈亮起。','紙條沒有動。','完成章：時間缺角。'],[0,0,0],[.45,.30],[-Math.PI/2,0,0]);
    asset(g,'storageCabinet',[-4.9,0,-7.7],[1.1,1,1]);CollisionFactory.addBox(this.colliders,-4.9,.8,-7.7,1.1,1.6,.7);
    const bench=workSurface(this,4,-3.5,[1.1,1,1]);
    const relay=anchor('CASE_RELAY','檢查燻黑接點',[3.65,bench+.06,-3.4]);
    const burnt=new THREE.MeshStandardMaterial({color:0x3b342a,roughness:.98});solid(relay,burnt,[0,0,0],[.20,.12,.21]);
    for(const x of [-.08,.08])solid(relay,m.stainless,[x,.035,.12],[.025,.025,.10]);
    const power=anchor('CASE_POWER','切換低壓測試電源',[4.40,bench+.10,-3.40]);solid(power,m.metal,[0,0,0],[.26,.20,.21]);
    solid(power,m.stainless,[0,.025,.115],[.065,.064,.036]);
    this.switchLever=solid(power,m.stainless,[0,.025,.13],[.03,.13,.04]);
    const led=solid(power,m.lightWarm,[.075,.06,.11],[.026,.026,.012]);this.powerLED=led;
    solid(power,m.stainless,[0,.155,-.066],[.346,.202,.018]);
    attachLabel(power,['TEST DC','隔離回路'],[0,.17,-.055],[.34,.16]);
    const damper=anchor('CASE_DAMPER','調整測試風道擋板',[1.46,1.28,-8.82]);solid(damper,m.metal,[0,0,0],[.32,.40,.16]);
    solid(damper,m.stainless,[0,0,.093],[.066,.066,.048]);
    solid(damper,m.metal,[0,.32,-.045],[.53,.28,.06]);
    this.damperHandle=solid(damper,m.stainless,[0,0,.115],[.19,.035,.035]);attachLabel(damper,['TEST ONLY','測試擋板'],[0,.338,-.013],[.52,.22]);
    const flow=anchor('CASE_FLOW','觀察風口紙條',[0,1.65,-8.69]);solid(flow,m.metal,[0,.30,-.05],[1.35,1.2,.23]);
    solid(flow,m.wallDark,[0,.30,.066],[1.08,1.04,.014]);
    solid(flow,m.stainless,[0,.30,.087],[.105,.105,.07]);
    this.fan=new THREE.Group();this.fan.position.set(0,.30,.096);flow.add(this.fan);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.40,.032,8,28),m.stainless);ring.position.set(0,.30,.094);flow.add(ring);
    for(let i=0;i<4;i++){const blade=solid(this.fan,m.stainless,[0,.17,.012],[.10,.40,.025]);blade.rotation.z=i*Math.PI/2;blade.position.set(Math.sin(i*Math.PI/2)*.18,Math.cos(i*Math.PI/2)*.18,.012);}
    for(let i=0;i<7;i++)solid(flow,m.metal,[-.54+i*.18,.30,.156],[.018,.98,.02]);
    for(const y of [-.20,.80])solid(flow,m.stainless,[0,y,.112],[1.16,.035,.11]);
    // The paper turns around the clip, never around its centre.
    this.paperStrip=new THREE.Group();this.paperStrip.position.set(0,-.20,.171);flow.add(this.paperStrip);
    solid(this.paperStrip,m.bedSheet,[0,-.16,0],[.096,.32,.006]);
    solid(this.paperStrip,m.wallDark,[0,-.28,-.004],[.071,.02,.003]);
    solid(flow,m.doorWood,[0,-.195,.172],[.136,.047,.021]);
    const report=anchor('CASE_REPORT','對照 404 出院單・留下回執',[5.86,1.38,-.6]);
    report.rotation.y=-Math.PI/2;
    solid(report,m.doorWood,[0,0,0],[.81,.63,.064]);
    attachLabel(report,['404 / 複寫回執','驗收紀錄　・　出院單','核對紙條後再簽名'],[0,-.029,.034],[.71,.49]);
    solid(report,m.stainless,[0,.258,.042],[.22,.049,.024]);
    this.outcomeLamp=new THREE.PointLight(0xe3ae6d,1.8,5.5,2);this.outcomeLamp.position.set(4,2.2,-.5);g.add(this.outcomeLamp);
    const task=new THREE.SpotLight(0xffd6aa,26,7,.58,.55,2);task.position.set(4,2.95,-2.5);task.target.position.set(4,.75,-3.5);task.castShadow=true;task.shadow.mapSize.set(512,512);task.shadow.bias=-.0002;g.add(task,task.target);
    for(const x of [-5.5,5.5])solid(g,m.stainless,[x,2.87,-.5],[.09,.09,16.82]);
    for(const x of [-.72,.72])solid(g,m.stainless,[x,2.96,2.06],[.025,.4,.025]);
    solid(g,m.metal,[0,2.45,2.06],[1.84,.68,.076]);
    attachLabel(g,['4F / 封存檢修廊','← 驗收原件　　測試台 →','↑ 風口紙條　　回執在右牆'],[0,2.45,2.1],[1.8,.65]);
    this.syncStoryState();return this;
  }
  syncStoryState(){const data=this.simulation?.data.sideCase||freshSideCase();this.switchLever.rotation.x=data.power?-.6:.6;this.powerLED.visible=data.power;this.damperHandle.rotation.z=data.damper?Math.PI/2:0;this.outcomeLamp.color.set(data.outcome==='verify'?0x9abbb0:0xe3ae6d);}
  update(camera,delta){this.elapsed+=delta;const data=this.simulation?.data.sideCase;const running=data?.power && data?.damper;this.fan.rotation.z+=running?delta*3.8:0;this.paperStrip.rotation.x=running?-.85+Math.sin(this.elapsed*11)*.22:0;}
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];}
}
