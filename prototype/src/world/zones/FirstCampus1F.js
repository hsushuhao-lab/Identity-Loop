import { isIdentityRouteMode } from '../../story/IdentityPrivacy.js';
import {hospitalPhone} from '../../art/HospitalPhone.js';
import {hospitalKey} from '../../art/HospitalKey.js';
// FirstCampus1F.js - Milestone M5: First Campus 1F Public Lobby
import * as THREE from 'three';
import { addStaff } from '../../art/NightWitnesses.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { artRoot, asset, storageCabinet, solid, monitor, wallTrim } from '../../art/ArtDetails.js';
import { furnishOutpatients, waitingRowPitch, waitingRowsAt } from '../../art/OutpatientHall.js';
import { furnishLobbyHall } from '../../art/LobbyHall.js';
import { dressFirstReception } from '../../art/ReceptionEmergencyDecor.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
import { buildRoomWing } from '../shared/RoomWing.js';
import { Doorway } from '../shared/Doorway.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import { gameState } from '../../core/GameState.js';

/** The guard's desk in the corner between the records room and the front doors, looking over the hall; behind it,
    on the wall, the panel that is not painted over quite well enough. */
/** Where the hall ends and the pharmacy and the check-ups begin, and the outer wall behind them, as on every floor. */
const HALL=15.5,EAST=23.5;
const GUARD=Object.freeze({x:-11.6,z:-4.85,yaw:.73}),PANEL=Object.freeze({x:-13.0,z:-7.8,yaw:-Math.PI/2});

export class FirstCampus1F {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'FirstCampus1F_Zone';
  }

  build() {
    this.scene.add(this.zoneGroup);

    const lobbyHeight = 4.0; // Higher ceiling for public lobby

    // ==========================================
    // 1. GRAND PUBLIC LOBBY FLOOR & CEILING (x: -16 to HALL, z: -8 to 8)
    //    Straight ahead of the lifts, where the floors above have their box, a tree stands in the middle of the
    //    hall (LobbyHall.js), with nothing round it but its bench. To the east one waits.
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, (HALL-16)/2, 0, 0, HALL+16, 16, this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup, (HALL-16)/2, lobbyHeight, 0, HALL+16, 16);

    // Two open 3.2 m bays lead to the outpatient wing.
    this.gf.buildWall(this.zoneGroup, this.colliders, HALL, lobbyHeight / 2, -6.8, 0.4, lobbyHeight, 2.4);
    this.gf.buildWall(this.zoneGroup, this.colliders, HALL, lobbyHeight / 2, 0.0, 0.4, lobbyHeight, 4.8);
    this.gf.buildWall(this.zoneGroup, this.colliders, HALL, lobbyHeight / 2, 6.8, 0.4, lobbyHeight, 2.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,-12.8,lobbyHeight/2,8,6.4,lobbyHeight,.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,(HALL-6.4)/2,lobbyHeight/2,8,HALL+6.4,lobbyHeight,.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,-8,3.6,8,3.2,.8,.4);  // North wall

    for(const z of [-4,4]){
      this.gf.buildFloor(this.zoneGroup,this.walkables,HALL+4,0,z,8,7.8,this.gf.materials.floorTile);
      this.gf.buildCeiling(this.zoneGroup,HALL+4,lobbyHeight,z,8,7.8);
      this.gf.buildWall(this.zoneGroup,this.colliders,HALL,3.4,z,.4,1.2,3.2);
      this.gf.buildWall(this.zoneGroup,this.colliders,EAST,2,z,.4,4,8);
      this.gf.buildCeilingLight(this.zoneGroup,HALL+3.5,3.95,z,1.35,7,z<0?0xd4efe8:0xffdfb7);
    }
    for(const z of [-7.9,0,7.9])this.gf.buildWall(this.zoneGroup,this.colliders,HALL+4,2,z,8,4,.25);

    // West wall with elevator / stairs core
    this.gf.buildWall(this.zoneGroup, this.colliders, -16, lobbyHeight / 2, 0, 0.4, lobbyHeight, 16);

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: -2.6,
      y: 3.3,
      z: 6.1,
      ceilingY: lobbyHeight,
      rotationY: Math.PI / 2,
      width: 3.2,
      text: '↑ 電梯 ｜ 2F 急診・4F 病房・5F 手術室・7F 安養中心',
      reverseText: '↑　掛號批價・福利社'
    });

    // South wall with main entrance (z = -8)
    // Left wall segment (x: -16 to -1)
    this.gf.buildWall(this.zoneGroup, this.colliders, -8.5, lobbyHeight / 2, -8, 15, lobbyHeight, 0.4);
    // Right wall segment (x: 3 to HALL)
    this.gf.buildWall(this.zoneGroup, this.colliders, (HALL+3)/2, lobbyHeight / 2, -8, HALL-3, lobbyHeight, 0.4);

    // Main entrance doorway (x: -1 to 3, width 4m, height 3m, lintel: 3.0 to 4.0m)
    const mainEntranceDoorway = Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 1.0,
      y: 0,
      z: -8.0,
      width: 4.0,
      height: 3.0,
      wallHeight: lobbyHeight,
      wallThickness: 0.4,
      isAlongX: true,
      isOpen: true,
      doorMaterial: this.gf.materials.glass
    });
    // Hide Doorway's generic propped-open leaf; the real night state is represented
    // by the two closed glass leaves below.
    for (const child of mainEntranceDoorway.children) {
      const p = child.geometry?.parameters;
      if (p?.width === 0.05 && p?.height === 2.95) child.visible = false;
    }

    // Left and right glass leaves (visual representation)
    const glassDoorL = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.8, 0.08), this.gf.materials.glass);
    glassDoorL.position.set(0.05, 1.45, -7.95);
    this.zoneGroup.add(glassDoorL);

    const glassDoorR = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.8, 0.08), this.gf.materials.glass);
    glassDoorR.position.set(1.95, 1.45, -7.95);
    this.zoneGroup.add(glassDoorR);

    // Keycard / Intercom access terminal on right frame
    const intercom = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.08), this.gf.materials.metal);
    intercom.position.set(3.08, 1.3, -7.78);
    this.zoneGroup.add(intercom);

    // Main entrance closed signage
    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 1.0,
      y: 3.2,
      z: -7.78,
      rotationY: Math.PI,
      code: '關閉',
      title: '夜間正門已關閉 ｜ 門禁管制',
      subtitle: '急診請上二樓',
      header: '青嶺醫療中心 ｜ 總務保全課'
    });

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 1.0,
      y: 1.6,
      z: -7.898,
      rotationY: 0,
      width: 1.1,
      height: 0.45,
      code: '關閉',
      title: '【夜間大門已關閉】',
      subtitle: '夜間到勤／急診洽公請由 2F 急診夜間出入口進出',
      header: ''
    });

    // Make the door interactable to trigger dialogue: 「值班時間都會關起來，出不去。」
    const mainDoorHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 2.6, 0.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    mainDoorHitbox.position.set(1.0, 1.3, -7.8);
    mainDoorHitbox.userData = {
      interactable: true,
      id: '1F_MAIN_DOOR',
      type: 'exit_door',
      label: '檢視夜間鎖閉的正門玻璃門'
    };
    this.zoneGroup.add(mainDoorHitbox);
    this.interactables.push(mainDoorHitbox);

    // Legacy service door concealed by later wall finish; only becomes meaningful after 3F archive evidence.
    const hiddenDoorMat=new THREE.MeshStandardMaterial({color:0xd8d6cf,roughness:.96});
    // Drawn on a wall along z, turned and set down behind the guard's desk.
    const behind=new THREE.Group();behind.name='FirstFloor_BPanel';behind.rotation.y=PANEL.yaw;this.zoneGroup.add(behind);
    behind.position.set(-13.8,0,4.55).applyAxisAngle(new THREE.Vector3(0,1,0),PANEL.yaw).multiplyScalar(-1).add(new THREE.Vector3(PANEL.x,0,PANEL.z));
    const hiddenPanel=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.15,.008),hiddenDoorMat);hiddenPanel.name='FirstFloor_BPanel_ConcealedDoor';
    hiddenPanel.userData.wallpaper=true;
    hiddenPanel.position.set(-13.785,1.18,4.55);hiddenPanel.rotation.y=Math.PI/2;behind.add(hiddenPanel);
    const seamMat=new THREE.MeshStandardMaterial({color:0x8f918d,roughness:.95});
    for(const zOff of [-.57,.57]){
      const seam=new THREE.Mesh(new THREE.BoxGeometry(.012,2.16,.018),seamMat);
      seam.name=`FirstFloor_BPanel_Seam_${zOff}`;
      seam.position.set(-13.77,1.18,4.55+zOff);behind.add(seam);
    }
    const topSeam=new THREE.Mesh(new THREE.BoxGeometry(.012,.018,1.16),seamMat);
    topSeam.name='FirstFloor_BPanel_Seam_Top';
    topSeam.position.set(-13.77,2.25,4.55);behind.add(topSeam);
    const oldKeyhole=new THREE.Mesh(new THREE.CircleGeometry(.022,12),new THREE.MeshBasicMaterial({color:0x4a4239}));
    oldKeyhole.name='FirstFloor_BPanel_OldKeyhole';oldKeyhole.position.set(-13.755,1.05,4.86);oldKeyhole.rotation.y=Math.PI/2;behind.add(oldKeyhole);
    const discoveredFrame=new THREE.Group();
    discoveredFrame.name='FirstFloor_BPanel_DiscoveredFrame';discoveredFrame.visible=false;behind.add(discoveredFrame);
    const frameMat=new THREE.MeshStandardMaterial({color:0x75664b,metalness:.32,roughness:.78,emissive:0x201a10,emissiveIntensity:.22});
    const addFramePiece=(name,size,position)=>{
      const piece=new THREE.Mesh(new THREE.BoxGeometry(...size),frameMat);
      piece.name=name;piece.position.set(...position);discoveredFrame.add(piece);
    };
    addFramePiece('FirstFloor_BPanel_Frame_Left',[.045,2.18,.045],[-13.72,1.18,3.95]);
    addFramePiece('FirstFloor_BPanel_Frame_Right',[.045,2.18,.045],[-13.72,1.18,5.15]);
    addFramePiece('FirstFloor_BPanel_Frame_Top',[.045,.045,1.24],[-13.72,2.25,4.55]);
    addFramePiece('FirstFloor_BPanel_Frame_Bottom',[.045,.045,1.24],[-13.72,.11,4.55]);
    const lockPlate=new THREE.Mesh(new THREE.BoxGeometry(.026,.17,.09),this.gf.materials.wallDark);
    lockPlate.name='FirstFloor_BPanel_LockPlate';lockPlate.position.set(-13.675,1.05,4.86);discoveredFrame.add(lockPlate);
    oldKeyhole.position.x=-13.655;discoveredFrame.add(oldKeyhole);
    const discoveredLed=new THREE.Mesh(new THREE.CircleGeometry(.036,20),new THREE.MeshBasicMaterial({color:0x382646}));
    discoveredLed.name='FirstFloor_BPanel_PurpleIndicator';discoveredLed.position.set(-13.655,1.05,4.72);discoveredLed.rotation.y=Math.PI/2;discoveredLed.visible=false;behind.add(discoveredLed);
    const discoveredLight=new THREE.PointLight(0x9a69c1,0,2.2,2);
    discoveredLight.name='FirstFloor_BPanel_DiscoverySpill';discoveredLight.position.set(-13.45,1.48,4.55);behind.add(discoveredLight);
    const hiddenHit=new THREE.Mesh(new THREE.BoxGeometry(.38,2.3,1.35),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    hiddenHit.name='FirstFloor_BPanel_InteractionHitbox';
    hiddenHit.position.set(-13.58,1.18,4.55);
    hiddenHit.userData={
      interactable:false,
      id:'1F_HIDDEN_SERVICE_DOOR',type:'hidden_service_door_1f',label:'警衛台後面的配電盤'
    };
    behind.add(hiddenHit);this.interactables.push(hiddenHit);
    this.hiddenServiceHit=hiddenHit;this.hiddenServiceFrame=discoveredFrame;this.hiddenServiceKeyhole=oldKeyhole;this.hiddenServiceLed=discoveredLed;this.hiddenServiceLight=discoveredLight;
    this.hiddenServiceDoor={id:'1F_HIDDEN_SERVICE_DOOR',position:[PANEL.x,1.18,PANEL.z+.02],requires:'FIRST_FLOOR_GUARD_KEY',revealedBy:'HOOK_1F_HIDDEN_DOOR'};
    behind.updateMatrixWorld(true);

    const guardPost=new THREE.Group();guardPost.name='FirstCampus1F_OldGuardPost';guardPost.position.set(GUARD.x,0,GUARD.z);guardPost.rotation.y=GUARD.yaw;
    guardPost.userData={interactable:true,id:'OLD_GUARD_POST',type:'guard_post_inspection',label:'檢查警衛台'};
    this.zoneGroup.add(guardPost);this.guardPostObject=guardPost;this.interactables.push(guardPost);
    solid(guardPost,this.gf.materials.doorWood,[0,.53,0],[2.1,1.06,.78]);
    solid(guardPost,this.gf.materials.counterTop,[0,1.10,0],[2.18,.08,.84]);

    // Identy Loop: Zhou's second photo clue is wall-mounted and deliberately
    // large enough to inspect from normal first-person distance. It must not sit
    // on the guard desk, where the telephone/logbook compete for the same view.
    const canLoadIdentityImage=typeof document!=='undefined'&&typeof document.createElementNS==='function';
    const reflectionTexture=canLoadIdentityImage
      ? new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL || './'}assets/identity-v03/history-reflection.webp`)
      : null;
    if(reflectionTexture)reflectionTexture.colorSpace=THREE.SRGBColorSpace;
    const reflectionFrame=new THREE.Group();
    reflectionFrame.name='IdentityGuardReflectionPhoto_Frame';
    reflectionFrame.position.set(-15.76,1.92,-4.35);
    reflectionFrame.rotation.y=Math.PI/2;
    const reflectionBacking=new THREE.Mesh(
      new THREE.BoxGeometry(2.70,1.80,.07),
      new THREE.MeshStandardMaterial({color:0x30271d,roughness:.8})
    );
    reflectionFrame.add(reflectionBacking);
    const reflectionPhoto=new THREE.Mesh(
      new THREE.PlaneGeometry(2.52,1.62),
      reflectionTexture
        ? new THREE.MeshBasicMaterial({map:reflectionTexture,toneMapped:false})
        : new THREE.MeshBasicMaterial({color:0x615b50})
    );
    reflectionPhoto.position.z=.041;
    reflectionPhoto.name='IdentityGuardReflectionPhoto';
    reflectionPhoto.userData={
      interactable:true,
      id:'IDENTITY_GUARD_REFLECTION_PHOTO',
      type:'identity_photo',
      label:'查看牆上的事故前設備照片'
    };
    reflectionFrame.add(reflectionPhoto);
    this.zoneGroup.add(reflectionFrame);
    this.interactables.push(reflectionPhoto);
    const photoLamp=new THREE.PointLight(0xffdfad,.22,3.8,2);
    photoLamp.position.set(-14.95,2.75,-4.35);
    this.zoneGroup.add(photoLamp);
    const cctv=monitor(guardPost,this.gf.materials,-.48,1.14,-.18,0);cctv.name='OldGuardPost_CCTVMonitor';
    solid(guardPost,this.gf.materials.metal,[.50,1.20,-.1],[.30,.12,.22]);
    solid(guardPost,this.gf.materials.lightWarm,[.06,1.149,.08],[.36,.018,.24]).name='OldGuardPost_NightLogbook';
    // Use the same visual language as the 316 / duty-room extension phones:
    // dark base, keypad, separate handset and coiled cord. The hitbox is normally
    // disabled and becomes active only when the Zhou route actually rings it.
    const deskPhone=new THREE.Group();deskPhone.name='OldGuardPost_DeskPhone';deskPhone.position.set(.72,1.13,.20);guardPost.add(deskPhone);
    this.lineLamp=hospitalPhone(deskPhone,'警衛',{height:.01,handsetName:'OldGuardPost_DeskPhone_Handset'}).lamp;
    const guardPhoneHit=new THREE.Mesh(
      new THREE.BoxGeometry(.56,.38,.46),
      new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
    );
    guardPhoneHit.position.set(0,.13,0);
    guardPhoneHit.name='OldGuardPost_DeskPhone_Hit';
    guardPhoneHit.userData={
      interactable:false,
      id:'IDENTITY_GUARD_PHONE',
      type:'identity_guard_phone',
      label:'接聽警衛台電話'
    };
    deskPhone.add(guardPhoneHit);
    this.interactables.push(guardPhoneHit);
    const keyRing=hospitalKey('OldGuardPost_KeyRing','工務',{desk:true,panel:true});
    keyRing.position.set(.76,1.14,-.32);guardPost.add(keyRing);this.panelKey=keyRing;
    const taskLamp=new THREE.Group();taskLamp.name='OldGuardPost_TaskLamp';taskLamp.position.set(-.92,1.14,.20);guardPost.add(taskLamp);
    const lampStem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.016,.30,12),this.gf.materials.metal);lampStem.position.y=.15;taskLamp.add(lampStem);
    const lampHead=new THREE.Mesh(new THREE.ConeGeometry(.09,.10,20,1,true),this.gf.materials.wallBumper);lampHead.position.set(0,.31,.03);lampHead.rotation.x=Math.PI;taskLamp.add(lampHead);
    const lampLight=new THREE.PointLight(0xe9dfc0,.18,1.8,2);lampLight.name='OldGuardPost_WarmTaskLight';lampLight.position.set(0,.28,.08);taskLamp.add(lampLight);
    // Keep the story hit target and the exact centre of the receiver in both versions.
    void attachRemaster(guardPost,'guardDesk',root=>{
      root.position.y=1.14;
      guardPost.getObjectByName('OldGuardPost_NightLogbook').visible=false;
      lampStem.visible=lampHead.visible=false;
      lampLight.position.set(.134,.255,0);
    });
    storageCabinet(this,guardPost,[-1.25,0,-.16],[.45,.9,.55]);
    CollisionFactory.addBox(this.colliders,GUARD.x,.55,GUARD.z,2.1,1.1,2.1);
    SignAnchor.buildWallPlaque({scene:guardPost,x:0,y:.72,z:.43,rotationY:0,width:1.2,height:.34,code:'1F',title:'警衛台',subtitle:'借鑰匙請出示書面',header:''});
    this.guardPost={id:'OLD_GUARD_POST',position:[GUARD.x,0,GUARD.z],cctv:'OldGuardPost_CCTVMonitor',logbook:'OldGuardPost_NightLogbook',phone:'OldGuardPost_DeskPhone',keys:'OldGuardPost_KeyRing',lamp:'OldGuardPost_TaskLamp',serviceDoor:'1F_HIDDEN_SERVICE_DOOR'};

    // ==========================================
    // 3. PUBLIC WAITING LOUNGE (x: 8 to 16, z: -5 to 5)
    // ==========================================
    for (let row = -1; row <= 1; row++) {
      CollisionFactory.addBox(this.colliders, waitingRowsAt, 0.35, row * waitingRowPitch, 5.5, 0.7, 0.7);
    }

    // Lobby grand chandelier / ceiling fixtures
    this.gf.buildCeilingLight(this.zoneGroup, 2.0, lobbyHeight - 0.05, -3.0, 1.1, 10.0, 0xfff6ea);
    this.gf.buildCeilingLight(this.zoneGroup, 2.0, lobbyHeight - 0.05, 3.0, 1.1, 10.0, 0xfff6ea);
    this.gf.buildCeilingLight(this.zoneGroup, 12.0, lobbyHeight - 0.05, 0.0, 0.9, 9.0, 0xfff6ea);
    this.gf.buildCeilingLight(this.zoneGroup, -8.0, lobbyHeight - 0.05, -5.2, 0.9, 9.0, 0xfff6ea);
    this.gf.buildCeilingLight(this.zoneGroup, -14.2, lobbyHeight - 0.05, 1.2, 0.8, 8.0, 0xfff6ea);

    const art = artRoot(this.zoneGroup, 'Lobby');
    dressFirstReception(this,art);
    asset(art,'plant',[HALL-.55,0,7.2]);
    for(const [x,z,scale] of [[-3.0,-6.9,.65],[12.3,-7.42,.65]])asset(art,'plant',[x,0,z],[scale,scale,scale]);
    for(const [i,x] of [-10.75,-2,3.95,9.45,13.6].entries()){
      const stand=new THREE.Group();stand.name=`Lobby_PublicInformationStand_${i+1}`;const z=[-7.5,-6.65,-7.5,-6.65,-4.95][i];stand.position.set(x,0,z);art.add(stand);CollisionFactory.addBox(this.colliders,x,.6,z,.40,1.2,.30);
      solid(stand,this.gf.materials.metal,[0,.60,0],[.045,1.20,.045]);
      solid(stand,this.gf.materials.wallBumper,[0,1.02,0],[.80,.52,.055]);
      solid(stand,this.gf.materials.lightWarm,[0,1.02,-.033],[.69,.42,.012]);
      solid(stand,this.gf.materials.metal,[0,.03,0],[.72,.06,.42]);
    }
    for(const [x,title,subtitle] of [[-4,'失物招領','請本人簽全名'],[8.95,'候診區','聽見姓名再起身']])SignAnchor.buildWallPlaque({scene:art,x,y:2.35,z:7.76,rotationY:Math.PI,width:1.45,height:.48,code:'',title,subtitle,header:''});
    furnishOutpatients(this,art);
    furnishLobbyHall(this,art);
    this.volunteer=addStaff(this,['volunteer','楊阿姨','夜班志工',1.24,.92,0,0xbb573c]);
    this.interactables.at(-1).userData.type='volunteer';
    // The shared elevator-core opening is clear; no legacy directory board across it.
    wallTrim(this.zoneGroup,this.gf.materials);
    const exterior=buildCampusBackdrop(this.zoneGroup,{groundView:true});
    exterior.position.y=11.5;
    this.syncStoryState();
    return this;
  }

  update(camera,delta){
    this.volunteer(delta,camera.position,this.volunteerSpeaking?.(),false);
  }

  setEntranceClosed(closed) {
    this.entranceClosed = closed;
    if (closed) {
      if (!this.entranceCollider) {
        this.entranceCollider = new THREE.Box3(
          new THREE.Vector3(-1.0, 0, -8.2),
          new THREE.Vector3(3.0, 3.0, -7.8)
        );
        this.colliders.push(this.entranceCollider);
      }
    } else if (this.entranceCollider) {
      const idx = this.colliders.indexOf(this.entranceCollider);
      if (idx !== -1) this.colliders.splice(idx, 1);
      this.entranceCollider = null;
    }
  }

  setNightGuardOnDuty(present) {
    if(present && !this.nightGuard && typeof document!=='undefined' && typeof document.createElementNS==='function'){
      this.nightGuard=new THREE.Group();
      this.nightGuard.position.set(.16,.005,-.87);
      this.nightGuard.rotation.y=.08;
      this.guardPostObject.add(this.nightGuard);
      void import('../../art/NightGuard.js').then(({createNightGuard})=>{
        if(this.zoneGroup.parent)this.nightGuard.add(createNightGuard(()=>{
          const kind=gameState.getFlag('PHONE_CALL_KIND');
          return gameState.getFlag('PHONE_RING_ACTIVE') && (kind==='IDENTITY_ZHOU_ER' || kind==='IDENTITY_CHEN_ER');
        }));
      }).catch(error=>console.warn('[art] night guard unavailable',error));
    }
    if(this.nightGuard)this.nightGuard.visible=present;
  }

  syncStoryState(){
    const unlocked=gameState.getFlag('M6_FLOOR6_RESOLVED')===true&&!gameState.getFlag('B2_EXITED_PERMANENTLY');
    const discovered=unlocked&&gameState.getFlag('HIDDEN_SERVICE_DOOR_DISCOVERED')===true&&!gameState.getFlag('B2_EXITED_PERMANENTLY');
    // On a shift the desk can always be looked at; what it answers depends on the hour.
    if(this.guardPostObject)this.guardPostObject.userData.interactable=isIdentityRouteMode()||(unlocked&&!discovered);
    if(this.panelKey)this.panelKey.visible=!gameState.getFlag('FIRST_FLOOR_GUARD_KEY');
    if(this.hiddenServiceHit)this.hiddenServiceHit.userData.interactable=discovered;
    if(this.hiddenServiceFrame)this.hiddenServiceFrame.visible=discovered;
    if(this.hiddenServiceKeyhole)this.hiddenServiceKeyhole.visible=discovered;
    if(this.hiddenServiceLed)this.hiddenServiceLed.visible=discovered;
    if(this.hiddenServiceLight)this.hiddenServiceLight.intensity=discovered ? .42 : 0;
    this.zoneGroup.traverse(object=>{
      if(object.name.startsWith('FirstFloor_BPanel_Seam'))object.material.color.setHex(discovered?0x76654c:0x8f918d);
    });
  }

  cleanup() {
    if (this.zoneGroup) {
      this.scene.remove(this.zoneGroup);
      disposeZoneArt(this.zoneGroup);
    }
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
  }
}
