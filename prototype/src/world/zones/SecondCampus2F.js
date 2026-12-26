import {furnishBridgeHall} from '../../art/BridgeHall.js';
import {furnishPassageDutyRoom} from '../../art/DutyRooms.js';
import {hospitalPhone} from '../../art/HospitalPhone.js';
import { AccessDoor } from '../shared/AccessDoor.js';
// SecondCampus2F.js - Milestone M9: Second Campus 2F Special Bridge Landing & Gallery
import * as THREE from 'three';
import {buildFarShore} from '../../art/CampusBackdrop.js';
import { artRoot, solid, asset, monitor, counterFront, wallTrim } from '../../art/ArtDetails.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { Doorway } from '../shared/Doorway.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import {buildDeskCluster,buildSupplyCabinet} from '../../art/ClinicalDressing.js';
import {dressGuardBreakRoom,dressSecurityControlRoom} from '../../art/SecurityRooms.js';
import { gameState } from '../../core/GameState.js';

export class SecondCampus2F {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.roomAreas = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'SecondCampus2F_Zone';
  }

  build() {
    this.scene.add(this.zoneGroup);
    this.art = artRoot(this.zoneGroup, 'SecondCampus2F');

    // ==========================================
    // 1. BRIDGE ARRIVAL GALLERY FLOOR & CEILING (x: 60 to 80, z: -4.5 to 4.5)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, 70, 0, 0, 20, 9, this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup, 70, 3.2, 0, 20, 9);

    // North wall
    this.gf.buildWall(this.zoneGroup,this.colliders,65.2,1.6,4.5,10.4,3.2,.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,76.8,1.6,4.5,6.4,3.2,.4);
    // South wall
    for (const [x, width] of [[62.65,5.3],[68.35,3.3],[71.65,3.3],[77.35,5.3]]) {
      this.gf.buildWall(this.zoneGroup, this.colliders, x, 1.6, -4.5, width, 3.2, .4);
    }
    for (const [index, x] of [66,74].entries()) {
      this.gf.buildFloor(this.zoneGroup, this.walkables, x, 0, -7.5, 8.04, 6.04);
      this.gf.buildCeiling(this.zoneGroup, x, 3.2, -7.5, 8, 6);
      this.gf.buildWall(this.zoneGroup, this.colliders, x, 1.6, -10.5, 8, 3.2, .4);
      // The partition at x=70 serves both rooms.
      for(const side of (index===0?[-1,1]:[1]))this.gf.buildWall(this.zoneGroup, this.colliders, x+side*4, 1.6, -7.5, .4, 3.2, 6);
      Doorway.build({scene:this.zoneGroup,colliders:this.colliders,x,z:-4.5,width:1.4,height:2.4,wallHeight:3.2,isAlongX:true,isOpen:true,doorMaterial:this.gf.materials.doorWood});
      const code = index === 0 ? '201' : '202';
      const label = index === 0 ? '警衛休息室' : '監控室';
      SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:x+1.50,y:1.85,z:-4.28,width:1.34,height:.48,rotationY:0,code,title:label,subtitle:index===0?'輪休・茶水':'即時值守・調帶',header:'第二院區 2F'});
      if(index===0){
        dressGuardBreakRoom(this);
        const tapeShell=new THREE.MeshStandardMaterial({color:0x272b28,roughness:.65});
        const vhs=solid(this.art,tapeShell,[x-.72,.86,-8.56],[.34,.055,.22]);
        vhs.name='LI_GuardLounge_CCTV_Tape';
        const tapeLabel=solid(this.art,this.gf.materials.bedSheet,[x-.72,.889,-8.49],[.24,.003,.035]);
        tapeLabel.name='LI_GuardLounge_CCTV_Tape_Label';
        for(const dx of [-.089,.089]){
          const reel=new THREE.Mesh(new THREE.RingGeometry(.020,.043,20),this.gf.materials.stainless);
          reel.rotation.x=-Math.PI/2;reel.position.set(x-.72+dx,.888,-8.585);this.art.add(reel);
        }
        const clueHit=new THREE.Mesh(
          new THREE.BoxGeometry(.78,.62,.72),
          new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
        );
        clueHit.position.set(x-.72,1.02,-8.56);
        clueHit.userData={
          interactable:true,
          id:'LI_GUARD_LOUNGE_CCTV_CLUE',
          type:'identity_route_context_event',
          label:'查看警衛桌上的監視錄影帶'
        };
        this.zoneGroup.add(clueHit);this.interactables.push(clueHit);
        this.liGuardLoungeCctvClue=clueHit;
      }else{
        dressSecurityControlRoom(this);
        // Wall-mounted historical recordings are always optional exploration.
        const archiveWallHit=new THREE.Mesh(
          new THREE.BoxGeometry(3.2,2.0,1.2),
          new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
        );
        archiveWallHit.position.set(x,1.55,-9.75);
        archiveWallHit.userData={
          interactable:true,
          id:'SECOND_2F_CCTV_ARCHIVE_WALL',
          type:'archive_document',
          label:'查看牆面的過去監視錄影',
          documentTitle:'第二院區 2F｜過去監視錄影',
          pages:[
            '六格螢幕都在放同一捲帶子。天橋，二樓連通口。穿白袍的走過去，警衛走過去，推工具車的走過去。時間一格一格跳，中間缺了好幾格。',
            '到了 02:17，六格各走各的。右下角那一格多出一件白袍，站著不動。倒回去看，他沒有走進來過。',
            '螢幕底下貼著一條膠帶：「牆上放的是以前。現在的，看桌上那台。」'
          ]
        };
        this.zoneGroup.add(archiveWallHit);
        this.interactables.push(archiveWallHit);

        // Current CCTV workstation: visible at all times but locked as an interaction
        // until Zhang has heard the guard's coffee-room hint.
        const cctvDeskHit=new THREE.Mesh(
          new THREE.BoxGeometry(1.45,.95,1.10),
          new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
        );
        cctvDeskHit.position.set(x-1.0,1.22,-8.72);
        cctvDeskHit.userData={
          interactable:gameState.getFlag('ZHANG_CCTV_HINT_RECEIVED')===true,
          id:'SECOND_2F_CCTV_DESK',
          type:'security_monitor_anomaly',
          label:'使用桌上監控電腦'
        };
        this.zoneGroup.add(cctvDeskHit);
        this.interactables.push(cctvDeskHit);
        this.cctvDeskHit=cctvDeskHit;

        // Identity Loop monitoring-room phone; same visual language as the 316 desk phone.
        const cctvPhone=new THREE.Group();
        cctvPhone.name='Second2F_CCTV_Phone';
        const phoneDesk=new THREE.Group();phoneDesk.name='Second2F_CCTV_PhoneDesk';
        phoneDesk.position.set(x+2.4,0,-6.45);this.art.add(phoneDesk);
        const phoneTop=solid(phoneDesk,this.gf.materials.doorWood,[0,.77,0],[1.18,.06,.68]);
        phoneTop.name='CCTVPhoneDeskTop';
        for(const dx of [-.49,.49])for(const dz of [-.25,.25])solid(phoneDesk,this.gf.materials.stainless,[dx,.37,dz],[.04,.74,.04]);
        CollisionFactory.addBox(this.colliders,x+2.4,.4,-6.45,1.18,.8,.68);
        cctvPhone.position.set(0,.8,0);phoneDesk.add(cctvPhone);
        cctvPhone.userData={surface:'Second2F_CCTV_PhoneDesk'};
        this.lineLamp=hospitalPhone(cctvPhone,'202').lamp;
        const cctvPhoneHit=new THREE.Mesh(
          new THREE.BoxGeometry(.62,.42,.50),
          new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
        );
        cctvPhoneHit.position.set(0,.12,0);
        cctvPhoneHit.userData={
          interactable:true,
          id:'IDENTITY_SECOND_2F_CCTV_PHONE',
          type:'identity_cctv_phone',
          label:'接聽監控室電話'
        };
        cctvPhone.add(cctvPhoneHit);
        this.cctvPhoneDesk=phoneDesk;
        this.interactables.push(cctvPhoneHit);
        this.identityCctvPhone=cctvPhoneHit;
      }
      this.gf.buildCeilingLight(this.zoneGroup,x,3.15,-7.5,.75,7,index===0?0xffdab2:0xc1dadc);
      this.roomAreas.push({id:code,label,point:[x,1.7,-7.5],door:[x,1.7,-4.5],corridor:[x,1.7,0]});
    }
    // The lift core already supplies the floor and ceiling up to z=12.5.
    this.gf.buildWall(this.zoneGroup,this.colliders,72,1.6,13.2,8,3.2,.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,76,1.6,8.85,.4,3.2,8.7);
    // Room 203 opens onto the full-width duty equipment bay.
    this.gf.buildWall(this.zoneGroup,this.colliders,68,1.6,7.45,.4,3.2,5.9);
    for(const [x,width] of [[69.5,3],[74.5,3]])this.gf.buildWall(this.zoneGroup,this.colliders,x,1.6,4.5,width,3.2,.4);
    // Keep the elevator-side opening unobstructed: no door leaf/frame in front of this passage.
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:69.95,y:1.9,z:4.28,rotationY:Math.PI,code:'203',title:'醫師值班室',subtitle:'DUTY ROOM',header:'第二院區 2F'});
    buildDeskCluster(this.art,this.gf.materials,{x:69.62,z:7.95,chairs:1,name:'Second2F_DoctorDutyDesk'});
    buildSupplyCabinet(this.art,this,{x:69.25,z:5.02,name:'Second2F_DoctorShelf'});
    asset(this.art,'hospitalBed',[74.02,0,8.38],[1,1,.9]);
    CollisionFactory.addBox(this.colliders,69.62,.39,7.95,1.65,.78,.8);
    CollisionFactory.addBox(this.colliders,69.2,.55,8.87,.58,1.1,.58);
    CollisionFactory.addBox(this.colliders,74.02,.48,8.38,1.14,.96,2.06);
    this.gf.buildCeilingLight(this.zoneGroup,72,3.15,7.5);
    this.roomAreas.push({id:'203',label:'醫師值班室',point:[72,1.7,7.5],door:[72,1.7,4.5],corridor:[72,1.7,0]});

    // West wall with bridge entrance portal (at x = 60)
    // Left segment (z: -4.5 to -1.4)
    this.gf.buildWall(this.zoneGroup, this.colliders, 60.0, 1.6, -2.95, 0.4, 3.2, 3.1);
    // Right segment (z: 1.4 to 4.5)
    this.gf.buildWall(this.zoneGroup, this.colliders, 60.0, 1.6, 2.95, 0.4, 3.2, 3.1);

    // Bridge portal doorway
    Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 60.0,
      y: 0,
      z: 0.0,
      width: 2.8,
      height: 2.5,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: false,
      isOpen: true,
      frameMaterial: this.gf.materials.metal
    });

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: 63.0,
      y: 2.65,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2,
      text: '跨院天橋往第一院區 ｜ 二院電梯請走 203 值班室旁通道'
    });

    // ==========================================
    // 2. BRIDGE SECURITY & ACCESS CONTROL STATION (No nursing station on 2F)
    // ==========================================
    const counterBody = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.1, 0.8),
      this.gf.materials.wallDark
    );
    counterBody.position.set(67.0, 0.55, 3.2);
    this.zoneGroup.add(counterBody);

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.08, 0.95),
      this.gf.materials.counterTop
    );
    counterTop.position.set(67.0, 1.14, 3.2);
    this.zoneGroup.add(counterTop);
    CollisionFactory.addBox(this.colliders, 67.0, 0.6, 3.2, 4.4, 1.2, 0.95);

    // Security monitor on counter facing inward (+Z toward back wall)
    monitor(this.art, this.gf.materials, 67.0, 1.18, 3.2, 0);

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 67.0,
      y: 2.2,
      z: 4.28,
      rotationY: Math.PI,
      code: 'SEC-2',
      title: '2F 連通道警衛室 ｜ 出入口管制台',
      subtitle: 'BRIDGE SECURITY & ACCESS CONTROL',
      header: '青嶺醫療中心 ｜ 第二院區 2F'
    });

    // ==========================================
    // 3. ELEVATOR CORE (at East wall x = 80)
    // ==========================================
    this.gf.buildWall(this.zoneGroup,this.colliders,80,1.6,0,.4,3.2,9);

    // Ceiling lights
    this.gf.buildCeilingLight(this.zoneGroup, 65, 3.15, 0, 0.8, 7.5);
    this.gf.buildCeilingLight(this.zoneGroup, 75, 3.15, 0, 0.8, 7.5);

    // Narrative lure: while passing the monitoring-room doorway after M4, the light
    // glitches hard enough to pull the player's attention into room 202.
    this.cctvLureLight=new THREE.PointLight(0xddebe2,0,8,2);
    this.cctvLureLight.name='Second2F_CCTV_LureLight';
    this.cctvLureLight.position.set(74,2.35,-4.8);
    this.zoneGroup.add(this.cctvLureLight);
    this.cctvLureElapsed=0;
    this.cctvLureActive=false;

    const art = this.art;
    counterFront(art, this.gf.materials, 67, 2.78, 4.2, 1.1);
    asset(art, 'bench', [70.72, 0, -3.85]);
    const oldBridgeDoor=this.zoneGroup.getObjectByName('Doorway_60_0');
    for(const leaf of oldBridgeDoor.children)if(leaf.geometry?.parameters.height===2.35||leaf.geometry?.parameters.height===2.45)leaf.visible=false;
    new AccessDoor(this,{id:'BRIDGE_ACCESS',x:60,z:0,yaw:Math.PI/2,width:2.8,title:'天橋感應門',portal:'bridge_from_second',portalFace:1,signDepth:.209});
    // What the open door shows: the first metres of the bridge, and the water on both sides of it.
    buildFarShore(this.zoneGroup,[40,3,0],.4);
    {
      const m=this.gf.materials,mouth=artRoot(this.zoneGroup,'BridgeMouth'),part=(x,y,z,w,h,d,c)=>solid(mouth,c,[x,y,z],[w,h,d]);
      part(51.9,-.06,0,15.8,.12,4.2,m.pathGravel);part(51.9,3.12,0,15.8,.14,4.2,m.wallDark);
      for(const z of [-2.02,2.02]){part(51.9,.46,z,15.8,.92,.14,m.wallDark);part(51.9,.95,z,15.8,.07,.22,m.metal);part(51.9,2.86,z,15.8,.40,.16,m.wallDark);for(let x=45;x<59;x+=2.7)part(x,1.85,z,.16,1.75,.16,m.metal);}
    }
    furnishBridgeHall(this);
    furnishPassageDutyRoom(this);
    wallTrim(this.zoneGroup,this.gf.materials);
    return this;
  }

  update(camera,delta=0){
    if(!camera||gameState.getFlag('CCTV_SELF_DUPLICATE_SEEN')){
      if(this.cctvLureLight)this.cctvLureLight.intensity=0;
      return;
    }
    const nearDoor=camera.position.x>71.0&&camera.position.x<77.0&&camera.position.z>-6.4&&camera.position.z<-2.1;
    if(nearDoor&&!gameState.getFlag('SECOND_2F_CCTV_LURE_SEEN')){
      gameState.setFlag('SECOND_2F_CCTV_LURE_SEEN',true);
      this.cctvLureActive=true;
      this.cctvLureElapsed=0;
    }
    if(this.cctvLureActive){
      this.cctvLureElapsed+=delta;
      const t=this.cctvLureElapsed;
      const pulse=(Math.sin(t*29)>0?.95:.05)+(Math.sin(t*11)>.35?.45:0);
      this.cctvLureLight.intensity=pulse;
      if(t>2.8){this.cctvLureActive=false;this.cctvLureLight.intensity=.10;}
    }else if(this.cctvLureLight){
      this.cctvLureLight.intensity=.06;
    }
  }

  cleanup() {
    if (this.zoneGroup) {
      this.scene.remove(this.zoneGroup);
      disposeZoneArt(this.zoneGroup);
    }
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.roomAreas = [];
  }
}
