import {furnishBridgeHall} from '../../art/BridgeHall.js';
import {hospitalPhone} from '../../art/HospitalPhone.js';
import { AccessDoor } from '../shared/AccessDoor.js';
// SecondCampus2F.js - Milestone M9: Second Campus 2F Special Bridge Landing & Gallery
import * as THREE from 'three';
import {bridgeSpan,buildFarShore} from '../../art/CampusBackdrop.js';
import { artRoot, solid, asset, monitor, counterFront, wallTrim } from '../../art/ArtDetails.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { Doorway } from '../shared/Doorway.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import {buildDeskCluster,buildSupplyCabinet} from '../../art/ClinicalDressing.js';
import {GUARD_TABLE,dressGuardBreakRoom,dressSecurityControlRoom} from '../../art/SecurityRooms.js';
import {stand,hang} from '../../art/CorridorKit.js';
import {bookcase,chair,controlDesk,plantTall,stool,television,words} from '../../art/WingKit.js';
import {guardLockers,roundsTable} from '../../art/NorthRooms.js';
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
    // North of the hall, up to the outer wall: 201 and 202, and behind each of them one more room (art/NorthRooms.js).
    // These three walls run through; what is behind 202 and the hall on the other side is the laboratory's.
    for(const at of [60,70,80])for(const [from,to] of [[-12.1,-4.5],[-19.62,-12.1]])this.gf.buildWall(this.zoneGroup,this.colliders,at,1.6,(from+to)/2,.4,3.2,to-from);
    for (const [index, x] of [66,74].entries()) {
      const middle=[65,75][index]; // the doors stand where they always stood, the rooms are ten metres wide
      this.gf.buildFloor(this.zoneGroup, this.walkables, middle, 0, -8.3, 10.04, 7.64);
      this.gf.buildCeiling(this.zoneGroup, middle, 3.2, -8.3, 10, 7.6);
      this.gf.buildWall(this.zoneGroup, this.colliders, middle, 1.6, -12.1, 9.6, 3.2, .2);
      Doorway.build({scene:this.zoneGroup,colliders:this.colliders,x,z:-4.5,width:1.4,height:2.4,wallHeight:3.2,isAlongX:true,includeLeaf:false});
      (this.passages??=[]).push({id:['s2_201','s2_202'][index],axis:'x',at:-4.5,center:x,width:1.3,height:2.36,near:-4.7,far:-4.3,into:-1,kind:['wood','iron'][index],title:['警衛休息室','監控室'][index]});
      const code = index === 0 ? '201' : '202';
      const label = index === 0 ? '警衛休息室' : '監控室';
      SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:x+(index?1.50:-1.50),y:1.85,z:-4.28,width:1.34,height:.48,rotationY:0,code,title:label,subtitle:index===0?'輪休・茶水':'即時值守・調帶',header:'第二院區 2F'});
      if(index===0){
        dressGuardBreakRoom(this);
        const tapeShell=new THREE.MeshStandardMaterial({color:0x272b28,roughness:.65});
        const [tableX,tableZ]=GUARD_TABLE,vhs=solid(this.art,tapeShell,[tableX-.03,.86,tableZ+.02],[.34,.055,.22]);
        vhs.name='LI_GuardLounge_CCTV_Tape';
        const tapeLabel=solid(this.art,this.gf.materials.bedSheet,[tableX-.03,.889,tableZ+.09],[.24,.003,.035]);
        tapeLabel.name='LI_GuardLounge_CCTV_Tape_Label';
        for(const dx of [-.089,.089]){
          const reel=new THREE.Mesh(new THREE.RingGeometry(.020,.043,20),this.gf.materials.stainless);
          reel.rotation.x=-Math.PI/2;reel.position.set(tableX-.03+dx,.888,tableZ-.005);this.art.add(reel);
        }
        const clueHit=new THREE.Mesh(
          new THREE.BoxGeometry(.78,.62,.72),
          new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
        );
        clueHit.position.set(tableX-.03,1.02,tableZ+.02);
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
        archiveWallHit.position.set(x,1.55,-11.45);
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
        cctvDeskHit.position.set(x-1.0,1.22,-10.42);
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
        phoneDesk.position.set(79.12,0,-6.05);this.art.add(phoneDesk);
        const phoneTop=solid(phoneDesk,this.gf.materials.doorWood,[0,.77,0],[1.18,.06,.68]);
        phoneTop.name='CCTVPhoneDeskTop';
        for(const dx of [-.49,.49])for(const dz of [-.25,.25])solid(phoneDesk,this.gf.materials.stainless,[dx,.37,dz],[.04,.74,.04]);
        CollisionFactory.addBox(this.colliders,79.12,.4,-6.05,1.18,.8,.68);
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
      this.gf.buildCeilingLight(this.zoneGroup,middle,3.15,-8.3,.75,7,index===0?0xffdab2:0xc1dadc);
      this.roomAreas.push({id:code,label,point:[[65,74.4][index],1.7,-8.8],door:[x,1.7,-4.5],corridor:[x,1.7,0]});
    }
    {
      const P=Math.PI,H=P/2;
      // 201: chairs at the table, a television that shows the lift hall of the other house, a plant for the draught.
      stand(this,'chair-guard',s=>chair(s,0x5a4632),GUARD_TABLE[0]-.55,GUARD_TABLE[1]+.85,P-.2);stand(this,'chair-guard',s=>chair(s,0x5a4632),GUARD_TABLE[0]+.30,GUARD_TABLE[1]-.83,.1);
      stand(this,'television',television,61.35,-5.06,P);stand(this,'plant-guard',plantTall('dracaena',9),69.32,-9.55);
      stand(this,'shelf-guard',s=>bookcase(s,1.8,false,41),63.55,-4.92,P);
      // 202: the second seat, and over it which camera hangs where. The numbers are those on the tapes behind the wall.
      stand(this,'second-seat',controlDesk,70.56,-8.55,H);stand(this,'chair-seat',s=>chair(s,0x495f6b),71.35,-8.55,-H);
      stand(this,'lockers-202',guardLockers(4,1),71.55,-4.95,P);stand(this,'rounds-table',roundsTable,77.15,-8.35);stand(this,'stool',stool,76.85,-9.15);
      hang(this,words(760,470,c=>{
        c.fillStyle='#1f3f49';c.fillRect(0,0,760,64);c.fillStyle='#e9e2ca';c.font='bold 36px serif';c.fillText('鏡頭位置　兩院區',24,46);
        c.strokeStyle='#5d6b62';c.lineWidth=5;c.strokeRect(36,104,240,300);c.strokeRect(484,104,240,300);c.beginPath();c.moveTo(276,180);c.lineTo(484,180);c.moveTo(276,212);c.lineTo(484,212);c.stroke();
        c.fillStyle='#3a3a30';c.font='bold 25px sans-serif';c.fillText('第一院區',52,140);c.fillText('第二院區',500,140);c.fillText('天橋',354,168);
        for(const [n,x,y,t] of [['01',78,250,'一樓大廳'],['02',380,196,'天橋'],['03',78,320,'急診'],['04',526,236,'二樓連通口'],['05',526,300,'五樓病房'],['06',526,364,'一樓警衛台']]){c.fillStyle=n==='02'?'#a03c2c':'#33565f';c.beginPath();c.arc(x,y,19,0,7);c.fill();c.fillStyle='#f0e9d2';c.font='bold 20px monospace';c.fillText(n,x-12,y+7);c.fillStyle='#3a3a30';c.font='23px sans-serif';if(n!=='02')c.fillText(t,x+30,y+8,170);}
      }),1.42,.88,70.225,1.86,-9.35,H,{name:'Second2F_CameraPlan'});
    }
    // Whoever has the night gets from any of these four rooms into the next without crossing the hall: there is a door in
    // the wall between 201 and 202, and one between the bunks and the tapes (guardDoors, once those rooms stand).
    // The lift hall behind the opening in the south wall, x 64 to 80, is that of every floor (VerticalCore.js); right of
    // it, where the fifth floor has its duty room, lies 203 (art/DoctorsLounge.js).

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
      text: '跨院天橋　往第一院區', reverseText: '電梯・203 醫師交誼廳　直走，右手邊'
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
    const oldBridgeDoor=this.zoneGroup.getObjectByName('Doorway_60_0');
    for(const leaf of oldBridgeDoor.children)if(leaf.geometry?.parameters.height===2.35||leaf.geometry?.parameters.height===2.45)leaf.visible=false;
    new AccessDoor(this,{id:'BRIDGE_ACCESS',x:60,z:0,yaw:Math.PI/2,width:2.8,title:'天橋感應門',portal:'bridge_from_second',portalFace:1,signDepth:.209});
    // What the open door shows: the whole bridge, the water on both sides of it, and the first house at the other end.
    buildFarShore(this.zoneGroup,'second_campus_2f',{bridge:'drawn'});
    bridgeSpan(artRoot(this.zoneGroup,'BridgeMouth'),this.gf.materials,0,59.8);
    furnishBridgeHall(this);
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
