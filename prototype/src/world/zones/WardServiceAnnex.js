import * as THREE from 'three';
import {PlanWalls} from '../shared/PlanArchitecture.js';
import {CollisionFactory} from '../shared/CollisionFactory.js';
import {solid,asset,workSurface} from '../../art/ArtDetails.js';
import {attachLabel} from '../../art/HospitalAtmosphere.js';
import {disposeZoneArt} from '../../art/ArtResources.js';
import {caseTarget,freshSideCase} from '../../core/HospitalSideCase.js';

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
    const paper=anchor('CASE_PAPER','看桌上的驗收單',[-4.1,top+.002,-3.28]);
    attachLabel(paper,['1998 / 風道驗收','指示燈亮起。','紙條沒有動。','完成章：時間缺角。'],[0,0,0],[.45,.30],[-Math.PI/2,0,0]);
    asset(g,'storageCabinet',[-4.9,0,-7.7],[1.1,1,1]);CollisionFactory.addBox(this.colliders,-4.9,.8,-7.7,1.1,1.6,.7);
    const bench=workSurface(this,4,-3.5,[1.1,1,1]);
    const relay=anchor('CASE_RELAY','看燻黑的接點',[3.65,bench+.06,-3.4]);
    const burnt=new THREE.MeshStandardMaterial({color:0x3b342a,roughness:.98});solid(relay,burnt,[0,0,0],[.20,.12,.21]);
    for(const x of [-.08,.08])solid(relay,m.stainless,[x,.035,.12],[.025,.025,.10]);
    const power=anchor('CASE_POWER','拉下風扇電源',[4.40,bench+.10,-3.40]);solid(power,m.metal,[0,0,0],[.26,.20,.21]);
    solid(power,m.stainless,[0,.025,.115],[.065,.064,.036]);
    this.switchLever=solid(power,m.stainless,[0,.025,.13],[.03,.13,.04]);
    const led=solid(power,m.lightWarm,[.075,.06,.11],[.026,.026,.012]);this.powerLED=led;
    solid(power,m.stainless,[0,.155,-.066],[.346,.202,.018]);
    attachLabel(power,['風扇電源','往下拉'],[0,.17,-.055],[.34,.16]);
    const damper=anchor('CASE_DAMPER','轉動風扇擋板',[1.46,1.28,-8.82]);solid(damper,m.metal,[0,0,0],[.32,.40,.16]);
    solid(damper,m.stainless,[0,0,.093],[.066,.066,.048]);
    solid(damper,m.metal,[0,.32,-.045],[.53,.28,.06]);
    this.damperHandle=solid(damper,m.stainless,[0,0,.115],[.19,.035,.035]);attachLabel(damper,['風扇擋板','轉到橫的'],[0,.338,-.013],[.52,.22]);
    const flow=anchor('CASE_FLOW','貼近風扇',[0,1.65,-8.69]);solid(flow,m.metal,[0,.30,-.05],[1.35,1.2,.23]);
    const shaft=new THREE.MeshStandardMaterial({color:0x060a0a,roughness:1}),iron=new THREE.MeshStandardMaterial({color:0x56615c,roughness:.42,metalness:.55,side:THREE.DoubleSide});
    solid(flow,shaft,[0,.30,.066],[1.08,1.04,.014]);
    solid(flow,m.stainless,[0,.30,.087],[.105,.105,.07]);
    this.fan=new THREE.Group();this.fan.position.set(0,.30,.096);flow.add(this.fan);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.40,.032,8,28),m.stainless);ring.position.set(0,.30,.094);flow.add(ring);
    // Five broad blades, set at an angle to the air.
    const leaf=new THREE.Shape();leaf.moveTo(-.035,.05);leaf.quadraticCurveTo(-.15,.22,-.11,.35);leaf.quadraticCurveTo(.02,.40,.13,.33);leaf.quadraticCurveTo(.10,.18,.035,.05);leaf.closePath();
    const leafShape=new THREE.ShapeGeometry(leaf,8);
    for(let i=0;i<5;i++){const arm=new THREE.Group(),blade=new THREE.Mesh(leafShape,iron);arm.rotation.z=i*Math.PI*2/5;blade.rotation.y=.42;blade.castShadow=true;arm.add(blade);this.fan.add(arm);}
    solid(this.fan,iron,[0,0,.02],[.09,.09,.05]);
    for(let i=0;i<7;i++)solid(flow,m.metal,[-.54+i*.18,.30,.156],[.018,.98,.02]);
    for(const y of [-.20,.80])solid(flow,m.stainless,[0,y,.112],[1.16,.035,.11]);
    // The paper turns around the clip, never around its centre.
    this.paperStrip=new THREE.Group();this.paperStrip.position.set(0,-.20,.171);flow.add(this.paperStrip);
    solid(this.paperStrip,m.bedSheet,[0,-.16,0],[.096,.32,.006]);
    solid(this.paperStrip,m.wallDark,[0,-.28,-.004],[.071,.02,.003]);
    solid(flow,m.doorWood,[0,-.195,.172],[.136,.047,.021]);
    flow.scale.setScalar(1.25);
    const report=anchor('CASE_REPORT','看 404 出院單',[5.86,1.38,-.6]);
    report.rotation.y=-Math.PI/2;
    solid(report,m.doorWood,[0,0,0],[.81,.63,.064]);
    attachLabel(report,['404 A　出院單','家屬簽名：','（右下角缺一塊）'],[0,-.029,.034],[.71,.49]);
    solid(report,m.stainless,[0,.258,.042],[.22,.049,.024]);
    // The chop nobody saw being put there, and the corner that was missing.
    const seal=new THREE.Group();seal.name='VentCase_Seal';seal.position.set(.16,-.10,.040);seal.rotation.z=-.16;report.add(seal);
    const red=new THREE.MeshStandardMaterial({color:0xb3261c,emissive:0x5a0d08,emissiveIntensity:.5,roughness:.35});
    seal.add(new THREE.Mesh(new THREE.RingGeometry(.062,.078,28),red));
    for(const y of [-.022,.022]){const bar=new THREE.Mesh(new THREE.PlaneGeometry(.075,.014),red);bar.position.y=y;seal.add(bar);}
    this.seal=seal;
    this.strike=solid(report,red,[.16,-.10,.046],[.23,.014,.003]);this.strike.rotation.z=.5;
    this.corner=solid(report,m.bedSheet,[.30,-.205,.042],[.11,.11,.004]);
    // Marks on the sheet; the sheet behind them is what is looked at.
    for(const mark of [...seal.children,this.strike,this.corner])mark.raycast=()=>{};
    // The fan's own lamp: dark, amber with the power on, green when the air moves, and it beats with the knocks.
    this.fanLamp=new THREE.PointLight(0xffc27a,0,7.5,1.8);this.fanLamp.position.set(0,2.55,-7.9);g.add(this.fanLamp);
    this.fanBulb=solid(flow,new THREE.MeshStandardMaterial({color:0x2a2a24,emissive:0xffc27a,emissiveIntensity:0}),[0,1.02,.10],[.13,.09,.09]);
    this.outcomeLamp=new THREE.PointLight(0xe3ae6d,1.8,5.5,2);this.outcomeLamp.position.set(4,2.2,-.5);g.add(this.outcomeLamp);
    const task=new THREE.SpotLight(0xffd6aa,26,7,.58,.55,2);task.position.set(4,2.95,-2.5);task.target.position.set(4,.75,-3.5);task.castShadow=true;task.shadow.mapSize.set(512,512);task.shadow.bias=-.0002;g.add(task,task.target);this.benchLamp=task;
    for(const x of [-5.5,5.5])solid(g,m.stainless,[x,2.87,-.5],[.09,.09,16.82]);
    for(const x of [-.72,.72])solid(g,m.stainless,[x,2.96,2.06],[.025,.4,.025]);
    solid(g,m.metal,[0,2.45,2.06],[1.84,.68,.076]);
    attachLabel(g,['4F 封存檢修廊','↑ 風扇　　　電源 →'],[0,2.45,2.1],[1.8,.65]);
    this.syncStoryState();return this;
  }
  get isServiceAnnex(){return true;}
  caseData(){return this.simulation?.data.sideCase||freshSideCase();}
  guideTarget(){const id=caseTarget(this.caseData());return this.interactables.find(item=>item.userData?.id===id)||null;}
  syncStoryState(){
    const data=this.caseData(),filed=data.outcome!=='pending',stamped=data.clues.includes('carbon404');
    this.switchLever.rotation.x=data.power?-.6:.6;this.powerLED.visible=data.power;
    this.damperHandle.rotation.z=data.damper?0:Math.PI/2;
    this.seal.visible=stamped&&data.outcome!=='archive';this.strike.visible=this.corner.visible=data.outcome==='verify';
    this.outcomeLamp.color.set(filed?0x9fc3a6:stamped?0xd8503c:0xe3ae6d);
  }
  /** The lamp gives one beat, as long as the knock. */
  beat(seconds=.25){this.beatLeft=seconds;}
  /** Every light in the corridor goes, and comes back by itself. */
  blackout(seconds=2){this.dark=seconds;}
  update(camera,delta){
    this.elapsed+=delta;
    const data=this.caseData(),running=data.power&&data.damper,dark=(this.dark=Math.max(0,(this.dark||0)-delta))>0;
    this.beatLeft=Math.max(0,(this.beatLeft||0)-delta);
    // It takes a moment to run up, and it runs down when the light goes.
    const want=running&&!dark?9:0;this.spin=(this.spin||0)+(want-(this.spin||0))*Math.min(1,delta*(want?1.1:2.2));
    // Power without air: the blades only strain.
    this.fan.rotation.z+=this.spin*delta+(data.power&&!running&&!dark?Math.sin(this.elapsed*31)*.004:0);
    const lift=Math.min(1,this.spin/6);
    this.paperStrip.rotation.x=lift*(-1.9+Math.sin(this.elapsed*13)*.16)+(data.damper&&!running?Math.sin(this.elapsed*2.3)*.12-.1:0);
    const lamp=dark||!data.power?0:this.beatLeft>0?1:running?.42:.3+.12*Math.sin(this.elapsed*17);
    this.fanLamp.intensity=lamp*11;this.fanLamp.color.set(running?0xbfe6c4:0xffb765);
    this.fanBulb.material.emissive.copy(this.fanLamp.color);this.fanBulb.material.emissiveIntensity=lamp*3;
    this.benchLamp.intensity=dark?0:26;this.outcomeLamp.intensity=dark?0:data.clues.includes('carbon404')&&data.outcome==='pending'?6:1.8;
  }
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];}
}
