import { FLOOR_CORNERS, OUTLINE, SKELETON, corridorPlan } from '../shared/FloorSkeleton.js';
import {furnishOpenWard,BEDS} from '../../art/OpenWard.js';
import {wardMiddle} from '../../art/EmergencyRooms.js';
import {hospitalPhone} from '../../art/HospitalPhone.js';
import {clearDoorways} from '../shared/FloorWings.js';
import {wardrobe} from '../../art/NightCabinets.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import {worldNarrative,isIdentityRouteMode} from '../../story/IdentityPrivacy.js';
import { installNightStation } from '../../art/NightShiftStations.js';
import {drawSharedPhoto,preloadSharedPhoto,MEDIA_FRAME_COLOR} from '../../art/SharedMediaArt.js';
// FirstCampus2FER.js - Milestone M4: First Campus 2F Emergency / Acute Floor
import * as THREE from 'three';
import { persistentMemory } from '../../core/PersistentMemory.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { artRoot, asset, solid, counterFront, monitor, wallTrim } from '../../art/ArtDetails.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { buildRoomWing } from '../shared/RoomWing.js';
import { Doorway } from '../shared/Doorway.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import { gameState } from '../../core/GameState.js';
import {buildClinicalCart,buildDeskCluster,buildIvStand,buildSupplyCabinet} from '../../art/ClinicalDressing.js';
import {addBedsidePatient} from '../../art/BedsidePatient.js';
import {dressEmergency} from '../../art/ReceptionEmergencyDecor.js';
import {attachRemaster} from '../../art/RemasterAsset.js';

/** The outer wall of the building, as on the ward floor: where the ambulances come in, and behind the heads of the beds.
    BACK: the one wall behind the treatment room, the doctors' room and the critical room (WingRooms.js); BETWEEN: the wall
    that the first two share. */
const EAST=23.5,SOUTH=12.3,BACK=-10,BETWEEN=8.2;

export class FirstCampus2FER {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.acuteGateClosed = true;
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'FirstCampus2FER_Zone';
  }

  build() {
    this.scene.add(this.zoneGroup);
    this.art = artRoot(this.zoneGroup, 'ER');

    // ==========================================
    // 1. THE PLAN OF EVERY FLOOR (FloorSkeleton.js), but where others have the box in the middle one waits here, and
    //    nothing stands between the chairs and the hall. The emergency department begins behind the gate at x = 0.
    // ==========================================
    const at=FLOOR_CORNERS.first_campus_2f,[ox,oz]=at,tile=this.gf.materials.floorTile;
    const walls=corridorPlan(this,{at,hollow:true,hall:true,lobby:[-8,8],west:[-16.11,2],east:null,north:[-8.11,8.11]});
    // One wall stands free behind the chairs, for the numbers that are called.
    walls.line('x',oz+SKELETON.box[1],ox+SKELETON.box[0]-.08,ox+SKELETON.box[2]+.08);
    walls.line('z',0,oz-16.11,BACK-.22);
    walls.build();
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:ox,y:2.74,z:oz-.6,ceilingY:3.2,width:2.3,height:.44,rotationY:0,text:'急診等候區',reverseText:'電梯'});
    this.gf.buildFloor(this.zoneGroup,this.walkables,-.5,0,-6.5,1,16,tile);this.gf.buildCeiling(this.zoneGroup,-.5,3.2,-6.5,1,16);
    for(const [x,z] of [[-8,2.5],[-1.8,-4.8],[-8,-10.8],[-14.3,-4.4]])this.gf.buildCeilingLight(this.zoneGroup,x,3.15,z,.7,8);

    // Enclosed Acute Ward Gate Partition at x = 0 (separates outer arrival corridor from inner acute ward)
    // South partition wall (z: -3.5 to -1.0)
    this.gf.buildWall(this.zoneGroup, this.colliders, 0, 1.6, -2.25, 0.4, 3.2, 2.5);
    // North partition wall (z: 1.0 to 3.5)
    this.gf.buildWall(this.zoneGroup, this.colliders, 0, 1.6, 2.25, 0.4, 3.2, 2.5);

    // Iron security gate doorway (width 2.0m, height 2.4m)
    const acuteDoorway = Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 0,
      y: 0,
      z: 0,
      width: 2.0,
      height: 2.4,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: false,
      isOpen: true,
      includeLeaf: false,
      doorMaterial: this.gf.materials.metal
    });
    // The controlled AccessDoor below is the only door assembly in this aperture.

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: -0.25,
      y: 2.35,
      z: 1.2,
      rotationY: -Math.PI / 2,
      code: '2F-ER',
      title: '2F 急診',
      subtitle: '檢傷櫃台直走',
      header: '青嶺醫療中心 ｜ 2F 急診'
    });

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: -4.6,
      y: 2.78,
      z: 2.5,
      ceilingY: 3.2,
      width: 2.5,
      rotationY: -Math.PI / 2,
      text: '←　放射科　　急診檢傷　↑',
      reverseText: '↑　門診　201–205'
    });
    const arrivalPhoto=new THREE.Group();arrivalPhoto.name='ER_ArrivalPhoto';arrivalPhoto.position.set(-4.75,1.75,-6.965);
    const frame=solid(arrivalPhoto,new THREE.MeshStandardMaterial({color:MEDIA_FRAME_COLOR,roughness:.9}),[0,0,0],[.80,1.04,.035]);
    const photoCanvas=document.createElement('canvas');photoCanvas.width=720;photoCanvas.height=960;
    const photoMap=new THREE.CanvasTexture(photoCanvas);photoMap.colorSpace=THREE.SRGBColorSpace;
    const photoFace=new THREE.Mesh(new THREE.PlaneGeometry(.72,.96),new THREE.MeshStandardMaterial({map:photoMap,roughness:.9}));
    photoFace.position.z=.02;photoFace.userData={interactable:true,id:'ER_ARRIVAL_PHOTO',type:'identity_photo',photoKey:'er',label:'查看急診入口的工作留影'};
    arrivalPhoto.add(photoFace);this.zoneGroup.add(arrivalPhoto);this.interactables.push(photoFace);
    const paintPhoto=()=>{const ctx=photoCanvas.getContext('2d');ctx.fillStyle='#151b18';ctx.fillRect(0,0,720,960);drawSharedPhoto(ctx,'er',0,0,720,960);photoMap.needsUpdate=true;};
    paintPhoto();void preloadSharedPhoto('er').then(()=>{if(arrivalPhoto.parent)paintPhoto();}).catch(error=>console.warn('[shared-media] ER arrival photo unavailable',error));
    const arrivalPlant=asset(this.zoneGroup,'plant',[-13.05,0,-7.02],[.62,.62,.62]);arrivalPlant.name='ER_ArrivalPlant';
    CollisionFactory.addBox(this.colliders,-13.05,.45,-7.02,.58,.9,.58);


    // ==========================================
    // 2. MAIN ER CORRIDOR (x: 0 to EAST, z: -3.5 to 3.5)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, EAST/2, 0, 0, EAST, 7, this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup, EAST/2, 3.2, 0, EAST, 7);

    // The critical room's wall towards the corridor, and the ward's own towards the room with the drugs.
    this.gf.buildWall(this.zoneGroup,this.colliders,(16+EAST)/2,1.6,-3.5,EAST-16,3.2,.4);
    this.gf.buildWall(this.zoneGroup,this.colliders,9,1.6,(8.7+SOUTH)/2,.4,3.2,SOUTH-8.7);
    // One wall between the nurses' station and the beds, in line with the glass doors; the door in it is ER_NURSE_BEDS.
    for(const z of [4.3,7.7])this.gf.buildWall(this.zoneGroup,this.colliders,8,1.6,z,.22,3.2,1.6);
    this.gf.buildWall(this.zoneGroup,this.colliders,7.55,1.6,3.5,1.1,3.2,.4);
    this.gf.buildFloor(this.zoneGroup,this.walkables,8.5,0,6,1,5,tile);this.gf.buildCeiling(this.zoneGroup,8.5,3.2,6,1,5);

    // Corridor handrails
    [[1.35, 2.5], [5.65, 2.5], [10.4, 2.6], [14.6, 2.6]].forEach(([x, width]) => {
      this.gf.buildHandrail(this.zoneGroup, null, x, 1.05, -3.28, width);
    });

    this.gf.buildCeilingLight(this.zoneGroup, 0, 3.15, 0, 0.85, 7.5);
    this.gf.buildCeilingLight(this.zoneGroup, 8, 3.15, 0, 0.85, 7.5);
    this.gf.buildCeilingLight(this.zoneGroup, 16, 3.15, 0, 0.85, 7.5);

    // ==========================================
    // 3. ER NURSING & TRIAGE WORK ZONE (x: 0 to 8, z: 3.5 to 8.5)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, 4, 0, 6.0, 8, 5, this.gf.materials.floor);
    this.gf.buildCeiling(this.zoneGroup, 4, 3.2, 6.0, 8, 5);

    this.gf.buildWall(this.zoneGroup, this.colliders, 4.6, 1.6, 8.5, 9.2, 3.2, 0.4); // Back wall, the drug room behind it
    this.gf.buildWall(this.zoneGroup, this.colliders, 0.0, 1.6, 6.0, 0.4, 3.2, 5.0); // West wall

    // Triage Counter (at z = 3.5)
    const triageCounter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.1, 0.7), this.gf.materials.wallDark);
    triageCounter.name='ER_TriageCounter';
    triageCounter.position.set(3.5, 0.55, 3.5);
    this.zoneGroup.add(triageCounter);
    CollisionFactory.addBox(this.colliders, 3.5, 0.55, 3.5, 4.8, 1.1, 0.7);

    // Protective reinforced clear glass partition over triage counter
    const triageGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.2), this.gf.materials.glass);
    triageGlass.name='ER_TriageCounter_GlassPartition';
    triageGlass.position.set(3.5, 1.75, 3.125);
    this.zoneGroup.add(triageGlass);
    CollisionFactory.addBox(this.colliders,3.5,1.8,3.5,4.8,2.8,.12);
    this.gf.buildWall(this.zoneGroup,this.colliders,.55,1.6,3.5,1.1,3.2,.22);
    const clearGlass=this.gf.materials.glass.clone();
    clearGlass.transparent=true;clearGlass.opacity=.23;clearGlass.depthWrite=false;clearGlass.side=THREE.DoubleSide;
    new AccessDoor(this,{id:'ER_NURSE_ENTRY',x:6.4,z:3.5,width:1.0,title:'護理站',material:clearGlass,readerSide:-1});
    // Transparent card-controlled link directly from protected station to observation beds.
    new AccessDoor(this,{id:'ER_NURSE_BEDS',x:8,z:6,yaw:Math.PI/2,width:1.6,title:'留觀區感應玻璃門',material:clearGlass});

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 3.5,
      y: 2.6,
      z: 3.38,
      rotationY: Math.PI,
      code: 'ER',
      title: '急診檢傷與護理站',
      subtitle: '到院先報姓名',
      header: '青嶺醫療中心 ｜ 急診醫學部'
    });

    this.gf.buildCeilingLight(this.zoneGroup, 3.5, 3.15, 6.0, 0.8, 6.0);
    buildDeskCluster(this.art,this.gf.materials,{x:2.0,z:6.15,yaw:Math.PI,chairs:1,name:'ER_NurseDesk_A'});
    buildDeskCluster(this.art,this.gf.materials,{x:5.1,z:6.15,yaw:Math.PI,chairs:1,name:'ER_NurseDesk_B'});
    buildSupplyCabinet(this.art,this,{x:1.0,z:8.1,name:'ER_MedicationCabinet_A'});
    buildSupplyCabinet(this.art,this,{x:7.6,z:7.55,yaw:-Math.PI/2,name:'ER_RecordCabinet_B'});
    buildClinicalCart(this.art,this,{x:.62,z:6.72,yaw:Math.PI/2,name:'ER_MedicationCart'});
    const slipCanvas=document.createElement('canvas');slipCanvas.width=512;slipCanvas.height=720;
    const slipContext=slipCanvas.getContext('2d');
    slipContext.fillStyle='#e7e2d3';slipContext.fillRect(0,0,512,720);
    slipContext.fillStyle='#365447';slipContext.fillRect(24,28,464,62);
    slipContext.fillStyle='#f5f3e9';slipContext.font='bold 28px sans-serif';slipContext.fillText('急診掛號紀錄',42,69);
    slipContext.fillStyle='#29342f';slipContext.font='24px sans-serif';
    ['1998-ER-0217','建檔時間　00:33','病人姓名　＿＿＿＿','床位　未指定'].forEach((line,index)=>slipContext.fillText(line,42,166+index*76));
    const slipTexture=new THREE.CanvasTexture(slipCanvas);slipTexture.colorSpace=THREE.SRGBColorSpace;
    this.ghostRegistrationSlip=new THREE.Mesh(new THREE.PlaneGeometry(.23,.32),new THREE.MeshBasicMaterial({map:slipTexture,side:THREE.DoubleSide}));
    this.ghostRegistrationSlip.name='ER_GhostRegistration_Printout';
    // The print belongs in the triage output tray, including on a slow link.
    const printBed=solid(this.art,this.gf.materials.wallDark,[3.593,1.1885,3.568],[.323,.092,.423]);
    this.ghostRegistrationSlip.position.set(3.593,1.235,3.602);this.ghostRegistrationSlip.rotation.x=-Math.PI/2;
    this.ghostRegistrationSlip.visible=false;this.art.add(this.ghostRegistrationSlip);
    asset(this.art,'plant',[.55,0,4.25],[.7,.7,.7]);

    // ==========================================
    // 4. ER ACUTE OBSERVATION BED BAYS (x: 9 to EAST, z: 3.5 to SOUTH)
    // ==========================================
    // One open ward with the corridor: no wall towards it, only columns under the old beam (OpenWard.js).
    {
      const wide=EAST-9,deep=SOUTH-3.5,cx=(9+EAST)/2,cz=(3.5+SOUTH)/2;
      this.gf.buildFloor(this.zoneGroup,this.walkables,cx,0,cz,wide,deep,this.gf.materials.floorTile);this.gf.buildCeiling(this.zoneGroup,cx,3.2,cz,wide,deep);
      this.gf.buildWall(this.zoneGroup,this.colliders,cx,1.6,SOUTH,wide,3.2,.4);this.gf.buildWall(this.zoneGroup,this.colliders,EAST,1.6,cz+.1,.4,3.2,deep+.2);
    }
    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 14.8,
      y: 2.63,
      z: 3.41,
      rotationY: Math.PI,
      width: 2.7,
      height: .36,
      code: 'OBS',
      title: '急診留觀區　01–18 床',
      subtitle: '01–08 靠窗　19–22 在對面',
      header: ''
    });
    asset(this.art,'bench',[10.2,0,2.55]);

    // ==========================================
    // 5. ACUTE TREATMENT ROOM / ECT PREP FOOTPRINT (x: 0 to BETWEEN, z: BACK to -3.5)
    // ==========================================
    const depth=-3.5-BACK,middle=BACK+depth/2;
    this.gf.buildFloor(this.zoneGroup,this.walkables,BETWEEN/2,0,middle,BETWEEN,depth,tile);
    this.gf.buildCeiling(this.zoneGroup,BETWEEN/2,3.2,middle,BETWEEN,depth);

    // One wall behind both rooms, in line with that of the critical room, and one between them.
    this.gf.buildWall(this.zoneGroup,this.colliders,7.9,1.6,BACK-.11,16.2,3.2,.22);
    for(const x of [0,BETWEEN])this.gf.buildWall(this.zoneGroup,this.colliders,x,1.6,middle,.4,3.2,depth);

    // Corridor front wall (at z = -3.5) with doorway opening from x = 2.8 to 4.2
    this.gf.buildWall(this.zoneGroup, this.colliders, 1.4, 1.6, -3.5, 2.8, 3.2, 0.4);
    this.gf.buildWall(this.zoneGroup, this.colliders, 6.2, 1.6, -3.5, 4, 3.2, 0.4);

    Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 3.5,
      y: 0,
      z: -3.5,
      width: 1.4,
      height: 2.4,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: true,
      includeLeaf: false
    });
    (this.passages??=[]).push({id:'2f_acute',axis:'x',at:-3.5,center:3.5,width:1.4-.1,height:2.36,near:-3.7,far:-3.3,into:-1,kind:'iron',title:'急性處置室'});

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 2.2,
      y: 1.85,
      z: -3.28,
      rotationY: 0,
      code: 'TR-1',
      title: '急性處置室 ｜ ECT 準備／集合區',
      subtitle: '護理站對面',
      header: '青嶺醫療中心 ｜ 急診醫學部'
    });

    // Treatment table
    asset(this.art, 'hospitalBed', [3.5, 0, -6.6], [1.1 / .992, 1, 2.2 / 2.135]);
    CollisionFactory.addBox(this.colliders, 3.5, 0.4, -6.6, 1.1, 0.8, 2.2);

    this.gf.buildCeilingLight(this.zoneGroup, 3.5, 3.15, -6.5, 0.9, 6.5, 0xffffff);
    buildSupplyCabinet(this.art,this,{x:.75,z:-9.5,name:'ER_TreatmentSupply_A'});
    buildSupplyCabinet(this.art,this,{x:6.25,z:-9.5,name:'ER_TreatmentSupply_B'});
    buildClinicalCart(this.art,this,{x:1.15,z:-5.2,name:'ER_TreatmentCart_A'});
    buildClinicalCart(this.art,this,{x:5.4,z:-4.75,yaw:Math.PI,name:'ER_TreatmentCart_B'});
    buildIvStand(this.art,this.gf.materials,{x:2.55,z:-7.15,name:'ER_IVStand_A'});
    buildIvStand(this.art,this.gf.materials,{x:4.45,z:-7.15,name:'ER_IVStand_B'});

    // ==========================================
    // 6. DOCTOR ON-DUTY CHARTING ROOM (x: BETWEEN to 16, z: BACK to -3.5)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup,this.walkables,(BETWEEN+16)/2,0,middle,16-BETWEEN,depth,this.gf.materials.floor);
    this.gf.buildCeiling(this.zoneGroup,(BETWEEN+16)/2,3.2,middle,16-BETWEEN,depth);

    this.gf.buildWall(this.zoneGroup,this.colliders,16,1.6,middle,.4,3.2,depth); // East wall

    // Keep the wall collision edges flush with the 208 frame.
    const officeDoorWidth = 1.6;
    for(const [a,b] of [[BETWEEN,12.5-officeDoorWidth/2],[12.5+officeDoorWidth/2,16]])this.gf.buildWall(this.zoneGroup,this.colliders,(a+b)/2,1.6,-3.5,b-a,3.2,.4);

    Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 12.5,
      y: 0,
      z: -3.5,
      width: officeDoorWidth,
      height: 2.4,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: true,
      includeLeaf: false
    });
    (this.passages??=[]).push({id:'2f_office',axis:'x',at:-3.5,center:12.5,width:officeDoorWidth-.1,height:2.36,near:-3.7,far:-3.3,into:-1,kind:'wood',title:'急診醫師室'});

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 11.1,
      y: 1.85,
      z: -3.288,
      rotationY: 0,
      code: '208',
      title: '急診醫師診療研究室',
      subtitle: '夜間請敲門',
      header: '青嶺醫療中心 ｜ 急診醫學部'
    });

    // Charting desk & computer
    asset(this.art, 'workDesk', [13, 0, -9.25], [2 / 1.405, 1, 1 / .725]);
    // Privacy: the doctor's screen faces the inner/back wall, never the doorway.
    const doctorScreen=monitor(this.art,this.gf.materials,13,.76,-9.25,0);
    this.ghostRegistrationScreen=doctorScreen.children.find(child=>child.isMesh&&child.material?.map);
    this.workstations=[{id:'ER_DOCTOR',screen:doctorScreen,chair:[13,0,-8.15],yaw:0}];
    const doctorChartHit=new THREE.Mesh(
      new THREE.BoxGeometry(1.35,.82,.48),
      new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
    );
    doctorChartHit.position.set(13,1.20,-8.98);
    doctorChartHit.userData={
      interactable:true,
      id:'ER_DOCTOR_CHARTING',
      type:'identity_er_doctor_charting',
      label:'使用急診醫師電腦書寫紀錄'
    };
    this.zoneGroup.add(doctorChartHit);this.interactables.push(doctorChartHit);
    this.identityErDoctorCharting=doctorChartHit;
    asset(this.art,'officeChair',[12.42,0,-8.15],[1,1,1],Math.PI);
    wardrobe(this,this.art,'er','急診備品櫃',[10.2,0,-9.25],[.9,.9,.9],0);
    CollisionFactory.addBox(this.colliders,10.2,.82,-9.25,.81,1.64,.50);
    asset(this.art,'hospitalBed',[14.65,0,-6.2],[1.05,.95,.95],Math.PI/2);
    solid(this.art,this.gf.materials.doorWood,[14.5,.78,-9.80],[2.5,.06,.42]);
    for(let i=0;i<9;i++)solid(this.art,i%2?this.gf.materials.wallBumper:this.gf.materials.bedSheet,[13.50+i*.25,1.05,-9.76],[.18,.48,.22]);
    CollisionFactory.addBox(this.colliders, 13.0, 0.4, -9.25, 2.0, 0.8, 1.0);
    CollisionFactory.addBox(this.colliders,14.65,.45,-6.2,2.04,.9,1.05);

    // ==========================================
    // 7. HILLSIDE EXTERIOR AMBULANCE ENTRANCE (x = EAST, z = 0)
    // ==========================================
    // East wall with ambulance doorway
    this.gf.buildWall(this.zoneGroup, this.colliders, EAST, 1.6, 2.2, 0.4, 3.2, 2.6);
    this.gf.buildWall(this.zoneGroup, this.colliders, EAST, 1.6, -2.2, 0.4, 3.2, 2.6);

    // Automatic sliding glass entrance threshold
    Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: EAST,
      y: 0,
      z: 0.0,
      width: 2.4,
      height: 2.6,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: false,
      isOpen: true,
      includeLeaf: false, // only the controlled steel leaves below exist
      frameMaterial: this.gf.materials.stainless
    });

    // Exterior covered ramp / ambulance bay (x: EAST to EAST + 8, z: -4 to 4)
    this.gf.buildFloor(this.zoneGroup, this.walkables, EAST+4, 0, 0, 8, 8, this.gf.materials.pathGravel);
    this.gf.buildCeiling(this.zoneGroup, EAST+4, 3.8, 0, 8, 8, this.gf.materials.wallDark);

    // Exterior support pillars
    this.gf.buildWall(this.zoneGroup, this.colliders, EAST+8, 1.9, 3.8, 0.6, 3.8, 0.6, this.gf.materials.metal);
    this.gf.buildWall(this.zoneGroup, this.colliders, EAST+8, 1.9, -3.8, 0.6, 3.8, 0.6, this.gf.materials.metal);

    // Exterior boundary containment collider so player cannot fall off the ramp
    CollisionFactory.addBox(this.colliders, EAST+8.5, 1.0, 0, 0.4, 2.0, 8.0);
    CollisionFactory.addBox(this.colliders, EAST+4, 1.0, 4.2, 8.0, 2.0, 0.4);
    CollisionFactory.addBox(this.colliders, EAST+4, 1.0, -4.2, 8.0, 2.0, 0.4);

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: EAST-1,
      y: 2.931,
      height: .355,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2,
      text: '急診夜間出入口 ｜ 此門只進不出'
    });

    const ghostTerminal=new THREE.Mesh(new THREE.BoxGeometry(1.35,.95,.75),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    ghostTerminal.name='ER_GhostRegistrationTerminal';
    ghostTerminal.position.set(13,1.18,-9.15);
    ghostTerminal.userData={interactable:gameState.getFlag('GHOST_REGISTRATION_AVAILABLE')===true,id:'ER_GHOST_REGISTRATION',type:'er_ghost_registration',label:'查詢 00:33 異常掛號紀錄'};
    this.zoneGroup.add(ghostTerminal);this.interactables.push(ghostTerminal);this.ghostRegistrationTerminal=ghostTerminal;

    const exitNotice=new THREE.Mesh(new THREE.BoxGeometry(.9,.42,.10),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    exitNotice.position.set(EAST-.28,1.75,.95);
    exitNotice.userData={interactable:true,id:'ER_EXIT_NOTICE',type:'er_exit_notice',label:'查看急診夜間出入口告示'};
    this.zoneGroup.add(exitNotice);this.interactables.push(exitNotice);

    this.erNoteInteraction={type:'p1_action',action:'ER_NOTE',label:'完成急診評估紀錄',position:new THREE.Vector3(13,1.2,-8.8),radius:2.5,interactable:!gameState.isTaskComplete('P1_ER_NOTE_DONE')};
    this.interactables.push(this.erNoteInteraction);
    this.buildArtDetails();
    dressEmergency(this);
    installNightStation(this,'er',[-.24,1.68,-6.2],-Math.PI/2);
    this.buildAcuteGate();
    // The one way in from triage: glass doors across the corridor. They stand open; the card shuts them.
    const wardDoor=new AccessDoor(this,{id:'ER_BEDS',x:8,z:0,yaw:Math.PI/2,width:2.4,title:'急診留觀區',material:clearGlass,signSide:-1});
    wardDoor.standsOpen=true;wardDoor.setClosed(false);
    furnishOpenWard(this,clearGlass);wardMiddle(this);
    // No generic fixed-open leaf is built at the ambulance entrance.
    new AccessDoor(this,{id:'ER_HILLSIDE',x:EAST,z:0,yaw:Math.PI/2,width:1.8,title:'急診山側感應門',signSide:-1,signDepth:.209,signY:2.55});
    const exterior=buildCampusBackdrop(this.zoneGroup,'first_campus_2f');
    // The trees outside reach up to this floor: none of them grows through the building.
    exterior.updateMatrixWorld(true);
    const house=new THREE.Box3(new THREE.Vector3(ox+OUTLINE[0]-.4,0,oz+OUTLINE[1]-.4),new THREE.Vector3(ox+OUTLINE[2]+.4,3.2,oz+OUTLINE[3]+.4));
    for(const child of exterior.children) {
      if(child.name.startsWith('ArtAsset/') && new THREE.Box3().setFromObject(child).intersectsBox(house)) child.visible=false;
    }
    this.syncStoryState();
    void attachRemaster(this.zoneGroup,'emergency2',root=>{
      clearDoorways(this,root);
      // What hangs on the back wall was modelled for a wall further forward.
      for(const name of ['Treatment2','Linen2','Charting2'])root.getObjectByName(name).position.z=BACK;
      printBed.visible=false;
      const cabinet=root.getObjectByName('Treatment2');
      cabinet.userData={interactable:true,id:'ER_TREATMENT_INVENTORY',type:'archive_document',
        label:'查看處置室清點紀錄',documentTitle:'處置室・夜間交接',
        pages:['上層少了一瓶。清點的人在空格旁畫了一個圈，底下寫著「送回空盤」。',
          '洗手台上的沖洗表也留著一筆空盤紀錄。兩處的筆跡一樣，只有這裡的字，是從紙背透過來的。']};
      this.interactables.push(cabinet);
      root.updateWorldMatrix(true,true);
    });
    return this;
  }

  showHandoffReceipt(){
    if(!this.handoffReceipt){
      const paper=document.createElement('canvas');
      paper.width=384;paper.height=512;
      const ctx=paper.getContext('2d');
      ctx.fillStyle='#ece3c6';ctx.fillRect(0,0,384,512);
      ctx.fillStyle='#762f24';ctx.fillRect(0,0,384,100);
      ctx.fillStyle='#fff4d4';ctx.font='bold 46px serif';ctx.fillText('急診原始存根',52,69);
      ctx.fillStyle='#30291e';ctx.font='bold 44px monospace';ctx.fillText('1998-ER-0217',32,178);
      ctx.font='30px serif';ctx.fillText('掛號時間　00:33',32,256);
      ctx.fillText('接收人　＿＿＿＿',32,323);
      ctx.translate(192,414);ctx.rotate(-.095);
      ctx.lineWidth=6;ctx.strokeStyle=ctx.fillStyle='#9e3022';
      ctx.strokeRect(-118,-48,236,96);ctx.font='bold 58px serif';ctx.fillText('待交接',-87,20);
      const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;
      const holder=new THREE.Group();holder.name='ER_HandoffReceipt';
      holder.position.set(3.59,1.1425,3.205);
      solid(holder,this.gf.materials.doorWood,[0,.013,0],[.38,.026,.15]);
      solid(holder,this.gf.materials.wallDark,[0,.251,0],[.35,.45,.018]);
      const ink=new THREE.MeshBasicMaterial({map});
      for(const side of [-1,1]){
        const sheet=new THREE.Mesh(new THREE.PlaneGeometry(.312,.416),ink);
        sheet.position.set(0,.251,side*.01);
        sheet.rotation.y=side<0?Math.PI:0;
        holder.add(sheet);
      }
      this.zoneGroup.add(holder);this.handoffReceipt=holder;
    }
    this.handoffReceipt.visible=true;
    return this.handoffReceipt;
  }

  syncStoryState(){
    const ghostAvailable=gameState.getFlag('GHOST_REGISTRATION_AVAILABLE')===true;
    const registrationStage=this.registrationStage ?? (gameState.getFlag('CG_00_33_GHOST_REGISTRATION_PLAYED') ? 3 : 0);
    if(this.ghostRegistrationSlip)this.ghostRegistrationSlip.visible=ghostAvailable&&registrationStage>=3;
    if(ghostAvailable&&this.ghostRegistrationScreen?.material?.map){
      const canvas=this.ghostRegistrationScreen.material.map.image;
      const context=canvas.getContext('2d');
      context.fillStyle='#07110e';context.fillRect(0,0,canvas.width,canvas.height);
      context.fillStyle='#17392c';context.fillRect(0,0,canvas.width,65);
      context.fillStyle='#b8d1c1';context.font='bold 28px sans-serif';context.fillText('急診掛號系統　／　夜間紀錄',28,43);
      context.fillStyle='#e4ece4';context.font='bold 42px monospace';if(registrationStage>=1)context.fillText('00:33　1998-ER-0217',38,178);
      context.font='26px sans-serif';if(registrationStage>=2){context.fillText(worldNarrative('劉志遠／ENG-860214'),38,225);context.fillText('資料狀態：已存在',38,266);}if(registrationStage>=3)context.fillText('病人位置：未回報',38,298);
      context.fillStyle='#718779';context.fillRect(38,350,820,3);
      this.ghostRegistrationScreen.material.map.needsUpdate=true;
    }
    if(this.ghostRegistrationTerminal){
      this.ghostRegistrationTerminal.userData.interactable=ghostAvailable;
    }
    if(this.erNoteInteraction){
      this.erNoteInteraction.interactable=!gameState.isTaskComplete('P1_ER_NOTE_DONE')&&!ghostAvailable;
    }
    if(this.janeDoePatient){
      this.janeDoePatient.visible=isIdentityRouteMode()?this.identityAssessmentActive===true:gameState.getFlag('ER_JANE_PRESENT')===true;
      this.janeDoeHit.userData.interactable=this.janeDoePatient.visible;
      this.janeDoeHit.userData.label=isIdentityRouteMode()?'評估留觀區 01 床病人':((gameState.getFlag('ER_LIU_IDENTITY_REVEALED')||persistentMemory.data.journalNotes.some(note=>note.id==='LIU_MAINTENANCE_TAG'))?'評估劉志遠／ENG-860214':'評估身分待確認的男性');
    }
  }

  setIdentityAssessmentActive(active){
    if(this.identityAssessmentActive===active)return;
    this.identityAssessmentActive=active;
    this.syncStoryState();
  }

  buildArtDetails() {
    const m=this.gf.materials;
    const add=(material,position,size)=>solid(this.art,material,position,size);
    wallTrim(this.zoneGroup,m);
    this.janeDoePatient=new THREE.Group();
    this.janeDoePatient.name='ER_UnknownMale_ObservationPatient';this.janeDoePatient.userData.portrait='monitor';
    this.janeDoePatient.position.set(BEDS[0][2],.83,BEDS[0][3]);
    this.janeDoePatient.visible=false;
    this.zoneGroup.add(this.janeDoePatient);
    const skin=new THREE.MeshStandardMaterial({color:0xc8b7a7,roughness:.94});
    const band=addBedsidePatient(this.janeDoePatient,skin,-1,new THREE.MeshStandardMaterial({color:0xc9a94a,roughness:.82}));
    const tag=new THREE.Mesh(new THREE.BoxGeometry(.086,.018,.040),new THREE.MeshStandardMaterial({color:0xe0cf87,roughness:.9}));
    tag.quaternion.copy(band.quaternion).invert();
    tag.position.set(0,.050,0).applyQuaternion(tag.quaternion);band.add(tag);
    const janeHit=new THREE.Mesh(new THREE.BoxGeometry(.95,.65,1.45),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    janeHit.position.set(0,.08,.03);janeHit.userData={interactable:false,id:'2F_JANE_DOE_ASSESSMENT',type:'p1_action',action:'ER_ASSESS',label:'評估身分不詳男性'};
    this.janeDoePatient.add(janeHit);this.janeDoeHit=janeHit;this.interactables.push(janeHit);
    this.janeDoeWristband={id:'2F_CHARRED_MAINTENANCE_TAG',format:'ENG-860214 / 6F SKILL LAB / B-PANEL'};
    counterFront(this.art,m,3.5,3.135,4.8,1.1);
    add(m.counterTop,[3.5,1.115,3.5],[4.95,.055,.77]);
    add(m.doorWood,[3.5,2.55,3.5],[5.1,.5,.2]);
    [1.05,5.95].forEach(x=>add(m.doorWood,[x,1.58,3.125],[.065,3.16,.12]));
    const triageDeskY=1.1425;
    [1.8,5.2].forEach((x,index)=>{
      const screen=monitor(this.art,m,x,triageDeskY,3.55);
      screen.name=`ER_TriageMonitor_${index+1}`;
    });
    const nurseComputerHit=new THREE.Mesh(new THREE.BoxGeometry(4.5,1.25,.9),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    nurseComputerHit.position.set(3.5,1.48,3.48);
    nurseComputerHit.userData={interactable:true,id:'ER_NURSE_COMPUTERS',type:'er_nurse_computer',label:'查看急診護理站電腦'};
    this.zoneGroup.add(nurseComputerHit);this.interactables.push(nurseComputerHit);
    // A line of its own on the counter, within reach from the public side. The calls that
    // are put through to the triage desk ring here (story/StoryBindings.js).
    const deskPhone=new THREE.Group();deskPhone.name='ER_DeskPhone';
    deskPhone.position.set(2.62,triageDeskY,3.30);deskPhone.rotation.y=Math.PI;this.art.add(deskPhone);
    this.lineLamp=hospitalPhone(deskPhone,'急診').lamp;
    const deskPhoneHit=new THREE.Mesh(new THREE.BoxGeometry(.56,.40,.62),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    deskPhoneHit.position.set(0,.14,.12);deskPhoneHit.name='ER_DeskPhone_Hit';
    deskPhoneHit.userData={interactable:false,id:'ER_DESK_PHONE',type:'identity_guard_phone',label:'檢傷櫃台的電話'};
    deskPhone.add(deskPhoneHit);this.interactables.push(deskPhoneHit);
    asset(this.art,'printer',[4.15,triageDeskY,3.55],[.8,.8,.8]);
    asset(this.art,'plant',[3.15,triageDeskY,3.55],[.25,.25,.25]);
    // Observation sign is held by a ceiling-fastened beam, above the open route.
    add(m.wallBumper,[(8.1+EAST-.2)/2,2.63,3.5],[EAST-8.3,.42,.14]);
    [9.4,12.7,17.6,22.9].forEach(x=>add(m.stainless,[x,2.94,3.5],[.025,.52,.025]));
    // Keep the rail beside the wash bench, clear of the readable poster.
    const treatmentRail=new THREE.Group();
    treatmentRail.name='ER_TreatmentWallRail';
    treatmentRail.position.set(4.79,1.32,-9.974);
    this.art.add(treatmentRail);
    solid(treatmentRail,m.stainless,[0,0,0],[1.4,.16,.06]);
    [-.4,0,.4].forEach(x=>solid(treatmentRail,m.wallDark,[x,0,.039],[.07,.07,.018]));
    // Small wall-mounted charting shelf has support brackets and restrained binders.
    add(m.doorWood,[13,1.45,-9.94],[2.1,.045,.18]);
    [12.25,13.75].forEach(x=>add(m.stainless,[x,1.35,-9.96],[.03,.18,.15]));
    for(let i=0;i<7;i++) {
      const x=12.4+i*.14;
      add(i%2?m.wallBumper:m.bedSheet,[x,1.65,-9.93],[.11,.34,.14]);
      add(m.bedSheet,[x,1.66,-9.851],[.06,.15,.005]);
    }
    // Threshold and floor expansion joint details follow the existing exterior slab.
    add(m.stainless,[EAST,.012,0],[.22,.024,2.32]);
    [-3.65,3.65].forEach(z=>add(m.metal,[EAST+4,.008,z],[7.8,.016,.09]));
    for(let x=EAST+.2;x<EAST+8;x+=.18) {
      [-3.65,3.65].forEach(z=>add(m.wallDark,[x,.018,z],[.008,.006,.07]));
    }
  }

  buildAcuteGate() {
    this.acuteGateDoor=new AccessDoor(this,{id:'ER_MAIN',x:0,z:0,yaw:Math.PI/2,width:1.92,title:'2F 急診',signSide:-1,signDepth:.209});
    this.acuteGateCollider=this.acuteGateDoor.closedBox;
    this.acuteGateReaders=this.acuteGateDoor.readers;
    this.setAcuteGateClosed(true);
  }
  setAcuteGateClosed(closed){this.acuteGateDoor.setClosed(closed);this.acuteGateClosed=closed;}
  toggleAcuteGate(p){const ok=this.acuteGateDoor.toggle(p);this.acuteGateClosed=this.acuteGateDoor.closed;return ok;}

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
