import {buildWardArchive} from '../../art/WardArchive.js';
import {wardrobe} from '../../art/NightCabinets.js';
import { buildFirstDutyBathroom } from './FirstDutyBathroom.js';
import { installNightStation } from '../../art/NightShiftStations.js';
import { buildSecondDutyBathroom } from './SecondDutyBathroom.js';
import { isIdentityRouteMode } from '../../story/IdentityPrivacy.js';
import { SHARED_PHOTOS } from '../../story/SharedMedia.js';
import { drawSharedPhoto, preloadSharedPhoto, MEDIA_FRAME_COLOR } from '../../art/SharedMediaArt.js';
import * as THREE from 'three';
import { worldNarrative } from '../../story/IdentityPrivacy.js';
import { solid, asset } from '../../art/ArtDetails.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import {addBedsidePatient} from '../../art/BedsidePatient.js';
import {buildHospitalWheelchair} from '../../art/HospitalWheelchair.js';
import {furnishWardNight} from '../../art/WardNightDecor.js';
import {dressWardRooms} from '../../art/WardRooms.js';
import { PlanWalls, ordinaryRoom, nursingStationV5, workstation } from './PlanArchitecture.js';
import { AccessDoor } from './AccessDoor.js';
import { KeyedKnobDoor } from './KeyedKnobDoor.js';
import { CollisionFactory } from './CollisionFactory.js';
import { SignAnchor } from './SignAnchor.js';
import {createAnnieMannequin,ANNIE_STATES} from './AnnieMannequin.js';
import { persistentMemory } from '../../core/PersistentMemory.js';
import { gameState } from '../../core/GameState.js';
import {drawMemoryFragment,preloadArtPass2Image} from '../../art/ArtPass2Assets.js';

/** September 22 V5 user floorplan. Units are gameplay metres, not a real hospital survey. */
export class WardFloorplan {
  constructor(scene,gf,{campus='first',floor=4}={}){
    Object.assign(this,{scene,gf,campus,floor});this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.bedAreas=[];this.workstations=[];this.clinicalProps=[];this.accessDoors={};this.keyedDoors={};
    this.layoutVersion='USER_PLAN_20260923_IMAGE_V5_2';this.activityHall=null;this.layoutPlan=null;
    this.zoneGroup=new THREE.Group();this.zoneGroup.name=`${campus}_${floor}F_PLAN_V5_2`;
  }
  mountCartDetails(root){
    for(const [name,id] of [['MedicineCart','medication'],['TreatmentCart','treatment']]){
      const cart=this.zoneGroup.getObjectByName(`ClinicalProp_${this.campus}_station_${id}_cart`);
      const detail=root.getObjectByName(name);
      detail.position.set(0,0,0);detail.rotation.set(0,0,0);cart.add(detail);
      if(id==='medication')for(const part of cart.children){
        if(part.geometry?.type==='CylinderGeometry'&&part.geometry.parameters.height===.12)part.visible=false;
      }
    }
  }

  build(){this.scene.add(this.zoneGroup);const second=this.campus==='second',o=second?72:0,walls=new PlanWalls(this);this.planOrigin=o;
    this.gf.buildFloor(this.zoneGroup,this.walkables,o,0,-10,24,24,this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup,o,3.2,-10,24,24);

    // V5.1: outer gate -> vestibule. Straight through the inner gate enters the nursing station.
    // From the vestibule, move right then turn left/north through the glass bypass into the ward.
    walls.rect(o-12,-22,o+12,2);walls.cut('x',2,o,2.4);
    // Room/storage walls already cover x<=-7 and x>=7 at z=0.
    // Only bridge the gaps to the glass-box station; keep the station's south face glazed.
    walls.line('x',0,o-7,o-4.6);
    walls.line('x',0,o+4.6,o+7);walls.cut('x',0,o+6.0,1.4);

    const room=(n,r,side,d,kind='ward',label)=>ordinaryRoom(this,walls,{id:String(this.floor*100+n),label:label||`${this.floor*100+n} 病房`,rect:[r[0]+o,r[1],r[2]+o,r[3]],side,door:d+(side==='north'||side==='south'?o:0),kind,bedLimit:!second&&this.floor===4?32:Infinity});
    const roomIds=Array.from({length:9},(_,i)=>String(this.floor*100+i+1));

    // V5 perimeter geometry: 401/501 bottom-left -> 403/503 upper-left,
    // 404/504–406/506 across the top, 407/507 upper-right -> 409/509 bottom-right.
    room(1,[-12,-6,-8,0],'east',-3);
    room(2,[-12,-12,-8,-6],'east',-9);
    room(3,[-12,-22,-8,-12],'east',-13);
    room(4,[-8,-22,-3,-16],'south',-5.5);
    room(5,[-3,-22,2,-16],'south',-.5);
    room(6,[2,-22,7,-16],'south',4.5);
    room(7,[7,-22,12,-12],'west',-13);
    room(8,[7,-12,12,-6],'west',-9);
    room(9,[7,-6,12,0],'west',-3,'ward',second?undefined:'409 整修封閉');

    // Entrance vestibule storage room on the left, plant bay on the right.
    ordinaryRoom(this,walls,{id:'STORE_ENTRY',label:'儲藏室',rect:[o-12,0,o-7,2],side:'east',door:1,kind:'storage',protectedArea:false,storageLock:'knob'});

    if(second&&this.floor===5){
      const annie=createAnnieMannequin(this.zoneGroup,{materials:this.gf.materials,state:ANNIE_STATES.STORAGE_STATIC,position:[o-11,0,1],rotationY:Math.PI/2});
      annie.name='Second5F_StorageAnnie';
      for(const side of [-1,1]){
        const cuff=annie.getObjectByName(`Annie_Cuff_${side}`);
        cuff.material=cuff.material.clone();cuff.material.color.set(0x4c6880);
      }
      annie.userData={...annie.userData,interactable:true,id:'SECOND_5F_STORAGE_ANNIE',type:'archive_document',label:'查看儲藏室裡的訓練人偶',
        documentTitle:'儲藏室裡的訓練人偶',pages:['一具教學人偶坐在固定椅凳上。白袍的兩側袖口是褪色的藍布，沒有可辨認的人名或識別證。\n\n塑膠關節留著反覆練習的磨痕。它安靜地面向門口，身旁留著收放器材的通道。']};
      this.interactables.push(annie);
      CollisionFactory.addBox(this.colliders,o-11,.8,1,.78,1.6,.82);
    }

    // Central glass nursing station. Keep the station architecture/workstations,
    // but Identy Loop uses the workstation screen as the dialogue anchor.
    nursingStationV5(this,{x:o,z:-4.3,id:second?'second_station':'first_station'});
    // Face the glass station from the solid pier between 408 and 409. Staff
    // and approaching players both see the enamel, and both doorways stay clear.
    if(!second && this.floor===4) installNightStation(this,'ward',[6.78,1.67,-6],-Math.PI/2);

    if(second&&this.floor===5){
      const stationComputer=this.workstations.find(item=>item.id==='second_station_A')?.screen;
      if(stationComputer){
        stationComputer.name='IdentitySecond5F_NurseStationComputer';
        stationComputer.userData={
          ...stationComputer.userData,
          interactable:true,
          id:'IDENTITY_SECOND_5F_NURSE_STATION',
          type:'identity_second_5f_nurse_station',
          label:'使用 5F 護理站電腦'
        };
        this.interactables.push(stationComputer);
        this.identitySecond5FNurseComputer=stationComputer;
      }

      const keyDesk=this.workstations.find(item=>item.id==='second_station_A')?.desk;
      const keyTop=keyDesk?new THREE.Box3().setFromObject(keyDesk).max.y:NaN;
      const keySurfaceY=Number.isFinite(keyTop)?keyTop:.76;
      const consultKey=new THREE.Group();
      consultKey.name='IdentitySecond5F_ConsultSpareKey';
      consultKey.position.set(o-2.72,keySurfaceY+.008,-2.33);
      const consultRing=new THREE.Mesh(new THREE.TorusGeometry(.052,.008,8,22),this.gf.materials.stainless);
      consultRing.rotation.x=Math.PI/2;consultKey.add(consultRing);
      const consultBlade=new THREE.Mesh(new THREE.BoxGeometry(.028,.012,.16),this.gf.materials.stainless);
      consultBlade.position.set(0,-.002,-.09);consultKey.add(consultBlade);
      const consultTag=solid(consultKey,this.gf.materials.wallBumper,[.075,.003,.018],[.15,.022,.085]);
      consultTag.name='IdentitySecond5F_ConsultSpareKey_Tag';
      this.zoneGroup.add(consultKey);
      this.identitySecondConsultKey=consultKey;
    }

    if(!second&&this.floor===4){
      const cart=this.zoneGroup.getObjectByName('ClinicalProp_first_station_medication_cart');
      const hit=new THREE.Mesh(new THREE.BoxGeometry(.82,.25,.60),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      hit.name='First4F_ClinicalCartInteraction';hit.position.set(0,1.12,0);
      hit.userData={interactable:false,id:'IDENTITY_4F_CLINICAL_CART',type:'identity_clinical_cart',label:'協助確認工作車上的藥品與器材'};
      cart.add(hit);this.interactables.push(hit);
      // Identity Loop uses a real nursing-station workstation as the conversation anchor.
      // Do not create a floating intercom prop beside the station glass.
      const stationComputer=this.workstations.find(item=>item.id==='first_station_A')?.screen;
      if(stationComputer){
        stationComputer.name='Identity4F_NurseStationComputer';
        stationComputer.userData={
          ...stationComputer.userData,
          interactable:true,
          id:'IDENTITY_4F_NURSE_STATION',
          type:'identity_nurse_station_4f',
          label:'使用護理站電腦聯絡晚班護理師'
        };
        this.interactables.push(stationComputer);
        this.identity4FNurseComputer=stationComputer;
      }

      // 4F temporary access set: traditional room key + temporary ward access card.
      // This is intentionally separate from the formal 316 duty credentials.
      const keyDesk=this.workstations.find(item=>item.id==='first_station_A')?.desk;
      const keyTop=keyDesk?new THREE.Box3().setFromObject(keyDesk).max.y:NaN;
      const keySurfaceY=Number.isFinite(keyTop)?keyTop:.76;
      const spareKey=new THREE.Group();
      spareKey.name='Identity4F_WardSpareKey';
      spareKey.position.set(-2.72,keySurfaceY+.008,-2.33);
      const keyRing=new THREE.Mesh(new THREE.TorusGeometry(.052,.008,8,22),this.gf.materials.stainless);
      keyRing.rotation.x=Math.PI/2;spareKey.add(keyRing);
      for(let i=0;i<2;i++){
        const key=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,.14),this.gf.materials.stainless);
        key.position.set(-.025+i*.055,-.002,-.085-i*.015);
        key.rotation.y=(-.18+i*.32);
        spareKey.add(key);
      }
      const tag=solid(spareKey,this.gf.materials.wallBumper,[.08,.003,.015],[.12,.022,.075]);
      tag.name='Identity4F_WardSpareKey_Tag';
      const tempCard=new THREE.Mesh(
        new THREE.BoxGeometry(.14,.012,.09),
        new THREE.MeshStandardMaterial({color:0x3e765f,roughness:.5})
      );
      tempCard.position.set(.099,-.002,.122);
      tempCard.rotation.y=-.18;
      tempCard.name='Identity4F_TemporaryAccessCard';
      spareKey.add(tempCard);
      this.zoneGroup.add(spareKey);
      this.identityWardSpareKey=spareKey;
    }

    // Entrance plant bay beside the ward vestibule (restored after station refactor).
    const archive=!second&&this.floor===4;
    if(archive)buildWardArchive(this,walls);
    const plantX=o+(archive?11.32:9.4);
    asset(this.zoneGroup,'plant',[plantX,0,1],[.72,.72,.72]);
    CollisionFactory.addBox(this.colliders,plantX,.45,1,.9,.9,.9);
    this.entrancePlant=[plantX,0,1];

    this.wardDoor=new AccessDoor(this,{id:second?'second_ward':'first_ward',x:o,z:2,width:2.4,title:'感應式鐵門'});
    this.innerWardDoor=new AccessDoor(this,{id:second?'second_ward_inner':'first_ward_inner',x:o,z:0,width:2.4,title:'感應式鐵門2'});
    this.glassBypassDoor=new AccessDoor(this,{id:second?'second_ward_glass':'first_ward_glass',x:o+6.0,z:0,width:1.4,title:'感應玻璃門',material:this.gf.materials.glass,readerSide:1});
    this.wardGateCollider=this.wardDoor.closedBox;this.wardGateClosed=true;this.innerWardGateClosed=true;this.glassBypassClosed=true;

    this.activityHall={id:'ACTIVITY_HALL',label:'病房公共區',bounds:[o-7,-16,o+7,0],center:[o,1.7,-13]};
    this.layoutVersion='USER_PLAN_20260923_IMAGE_V5_2';
    this.layoutPlan={
      rooms:roomIds,
      storage:['STORE_ENTRY'],
      centralStation:true,
      nursingStationFourSideGlass:true,
      nursingStationLowerWallUpperGlass:true,
      patientRoomDoorType:'traditional_knob',
      bedPlaquesWallMounted:true,
      dualGate:true,
      glassBypassDoor:true,
      stationWardDoor:true,
      stationWardDoorFaces:roomIds[5],
      stationWardDoorReaderSide:-1,
      stationWorkstationCount:4,
      stationClinicalProps:true,
      entrancePlant:true,
      bedCapacity:!second&&this.floor===4?32:36,
      bedLabels:['A','B','C','D'],
      bed33Id:roomIds[8]+'A',
      allControlledDoorsDefaultClosed:true,
      dutyRoomOutsideWard:true,
      narrowStationStrip:false
    };

    if(!second){
      this.buildDutyRoom();
      if(this.floor===4)this.buildBed33Legend();
    }else{
      this.buildSecondDutyRoom(o);
      if(this.floor===5)this.buildSecondCampusChestLegend(o);
    }

    this.entryPoint=[o,1.7,3.2];this.vestibulePoint=[o,1.7,1];this.hallPoint=[o,1.7,-1.2];

    walls.build();
    // Solid sill spans the outer ward/core seam; no sub-pixel support crack at z=2.
    this.gf.buildFloor(this.zoneGroup,this.walkables,o,.002,2,2.4,.36,this.gf.materials.stainless);
    for(const [x,z] of [[o,1],[o,-12],[o-6,-4],[o+6,-4],[o,-18]]) this.gf.buildCeilingLight(this.zoneGroup,x,3.15,z,.7,8);
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:o,y:2.7,z:1.6,ceilingY:3.2,rotationY:0,text:second?`${this.floor}F 病房`:'4F 病房'});
    furnishWardNight(this);
    this.zoneGroup.updateWorldMatrix(true,true);return this;
  }
  update(camera){
    if(this.roomDetailRequested || this.floor!==(this.campus==='first'?4:5))return;
    // Leave the central station's opening transfer alone. Approach a side
    // corridor or north exit before requesting details behind bedroom doors.
    const {x,z}=camera.position;
    if(Math.abs(x-this.planOrigin)<4.5 && z>-7)return;
    this.roomDetailRequested=true;
    dressWardRooms(this);
  }
  buildDutyRoom(){
    const w=new PlanWalls(this);w.rect(-14,2,-8,10);w.cut('z',-8,6,1.4);
    this.gf.buildFloor(this.zoneGroup,this.walkables,-11,0,6,6,8,this.gf.materials.floorWood);
    this.gf.buildCeiling(this.zoneGroup,-11,3.2,6,6,8);
    this.dutyDoor=new KeyedKnobDoor(this,{id:'duty_room',x:-8,z:6,yaw:Math.PI/2,width:1.4,title:'醫師值班室',openDirection:1});
    this.dutyDoor.setClosed(true);this.dutyDoorClosed=true;
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:-7.885,y:2.62,z:6,rotationY:Math.PI/2,width:1.18,height:.34,code:'4F',title:'醫師值班室',subtitle:'ON-CALL ROOM',header:''});
    asset(this.zoneGroup,'hospitalBed',[-12.5,0,7.8],[1.2,.95,.97]);CollisionFactory.addBox(this.colliders,-12.5,.45,7.8,1.4,.9,2.2);
    solid(this.zoneGroup,this.gf.materials.doorWood,[-11.25,.28,8.1],[.5,.56,.5]);
    solid(this.zoneGroup,this.gf.materials.metal,[-11.25,.60,8.1],[.07,.08,.07]).name='DutyBedsideLampStem';
    this.dutyLampShade=solid(this.zoneGroup,this.gf.materials.lightWarm,[-11.25,.76,8.1],[.19,.24,.19]);
    workstation(this,{x:-10.0,z:3.1,id:'duty_desk'});
    const dutyDesk=this.workstations.find(w=>w.id==='duty_desk');
      const deskTop=dutyDesk?.desk?new THREE.Box3().setFromObject(dutyDesk.desk).max.y:NaN;
      const deskSurfaceY=Number.isFinite(deskTop)?deskTop:.76;
    if(dutyDesk?.screen){
      dutyDesk.screen.userData={interactable:true,id:'4F_DUTY_COMPUTER',type:'p1_action',action:'END_SHIFT',label:'使用值班室電腦稍作休息'};
      this.interactables.push(dutyDesk.screen);
      dutyDesk.screen.getObjectByName('WorkstationCoffeeSurface').material=new THREE.MeshBasicMaterial({color:0x3b2417,side:THREE.DoubleSide});
      const steam=new THREE.Group();steam.name='DutyRoom_HotCoffeeSteam';steam.position.set(-.34,.13,.14);dutyDesk.screen.add(steam);this.dutyCoffeeSteam=steam;
      const steamMaterial=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,depthWrite:false});
      for(const [x,y] of [[-.018,0],[.016,.06]]){const wisp=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),steamMaterial);wisp.scale.set(.65,1.8,.65);wisp.position.set(x,y,0);steam.add(wisp);}
    }
    const phone=new THREE.Group();phone.name='DutyRoom_ExtensionPhone';phone.position.set(-9.45,0,3.34);phone.userData={fixture:'EXTENSION_PHONE',extension:'316',interactable:false,id:'4F_DUTY_PHONE',type:'story_phone',label:'接聽值班電話'};this.zoneGroup.add(phone);this.dutyPhone=phone;this.interactables.push(phone);
    solid(phone,this.gf.materials.wallDark,[0,.84,0],[.28,.07,.20]);
    solid(phone,this.gf.materials.metal,[0,.89,-.01],[.19,.018,.09]);
    solid(phone,this.gf.materials.bedSheet,[0,.92,-.055],[.25,.035,.055]);
    for(let row=0;row<3;row++)for(let col=0;col<3;col++)solid(phone,this.gf.materials.stainless,[-.065+col*.065,.885,.025+row*.035],[.025,.008,.016]);
    const handset=new THREE.Mesh(new THREE.CapsuleGeometry(.025,.19,4,10),this.gf.materials.wallDark);handset.name='DutyPhoneHandset';handset.rotation.z=Math.PI/2;handset.position.set(0,.98,-.055);phone.add(handset);this.dutyPhoneHandset=handset;
    phone.updateWorldMatrix(true,true);
    phone.position.y+=deskSurfaceY-new THREE.Box3().setFromObject(phone).min.y;
    const receiverHit=new THREE.Mesh(new THREE.BoxGeometry(.44,.28,.33),
      new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    receiverHit.position.set(0,.95,0);
    phone.add(receiverHit);
    this.dutyCabinetAnchor=[-8.8,0,9.3];this.dutyCabinetYaw=Math.PI;
    wardrobe(this,this.zoneGroup,'west','四樓值班衣櫃',this.dutyCabinetAnchor,[1,1,1],this.dutyCabinetYaw);
    CollisionFactory.addBox(this.colliders,-8.8,.91,9.3,.9,1.82,.55);

    // Enclosed duty-room bathroom with a real knob door, toilet, sink, mirror and dedicated light.
    w.rect(-14,2,-11.5,5.2);w.cut('z',-11.5,4.0,1.1);
    this.gf.buildFloor(this.zoneGroup,this.walkables,-12.75,.006,3.6,2.5,3.2,this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup,-12.75,3.2,3.6,2.5,3.2);
    this.dutyBathroomDoor=new KeyedKnobDoor(this,{id:'duty_bathroom',x:-11.5,z:4.0,yaw:Math.PI/2,width:1.1,title:'值班室洗手間',openDirection:1});
    this.dutyBathroomDoor.setClosed(true);
    buildFirstDutyBathroom(this);
    w.build();this.gf.buildCeilingLight(this.zoneGroup,-11,3.15,6,.7,7,0xffebce);
    this.dutyRoom={door:[-8,1.7,6],inside:[-9.5,1.7,6],outside:[-6.5,1.7,6],bounds:[-14,2,-8,10]};
    const reportBoard=this.zoneGroup.getObjectByName('FourF_NursingHandoverBoard');
    if(reportBoard){
      // Reporting is now implicit when the physician opens the ward access door.
      // Keep the board readable as scenery; do not require a second hidden/board interaction.
      reportBoard.userData={...reportBoard.userData,interactable:false,id:'4F_NURSING_REPORT_BOARD',type:'decorative',label:''};
      this.fourFNursingReportBoard=reportBoard;
    }

  }
  buildBed33Legend(){
    const m=this.gf.materials;

    // Legend 01 clue board: a single old slot claims bed 33 = 409A.
    const boardCanvas=document.createElement('canvas');boardCanvas.width=760;boardCanvas.height=520;
    const ctx=boardCanvas.getContext('2d');
    ctx.fillStyle='#e9ece7';ctx.fillRect(0,0,760,520);ctx.fillStyle='#435b4f';ctx.fillRect(0,0,760,62);
    ctx.fillStyle='#fff';ctx.font='bold 28px sans-serif';ctx.fillText('4F 晚間床位板',24,42);
    ctx.fillStyle='#34443b';ctx.font='22px monospace';
    ['29  408A','30  408B','31  408C','32  408D'].forEach((t,i)=>ctx.fillText(t,52,122+i*62));
    ctx.fillStyle='#8a332b';ctx.font='bold 25px monospace';ctx.fillText('33  409-A',420,308);
    ctx.font='16px sans-serif';ctx.fillStyle='#777';ctx.fillText('舊卡片／未列入現行床位統計',420,344);
    const boardTex=new THREE.CanvasTexture(boardCanvas);boardTex.colorSpace=THREE.SRGBColorSpace;
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.05),new THREE.MeshStandardMaterial({map:boardTex,roughness:.92}));
    board.position.set(-4.47,1.62,-4.4);board.rotation.y=Math.PI/2;
    board.name='Bed33_WardBoard';
    board.userData={
      interactable:true,id:'BED33_BOARD',type:'bed33_board',label:'查看 4F 晚間床位板',
      documentTitle:'4F 晚間床位板',
      pages:['現行床位表列至 32 床後，右側卻夾著一張褪色舊卡：\n\n33　409A\n\n旁註：「未列入現行床位統計」。']
    };
    this.zoneGroup.add(board);this.interactables.push(board);

    // Ground both papers against the actual GLB work-desk surfaces, not a guessed Y.
    const stationA=this.workstations.find(w=>w.id==='first_station_A');
    const stationB=this.workstations.find(w=>w.id==='first_station_B');
    const deskSurfaceY=(station)=>{
      station?.desk?.updateWorldMatrix?.(true,true);
      const top=station?.desk?new THREE.Box3().setFromObject(station.desk).max.y:NaN;
      return Number.isFinite(top)?top:.76;
    };
    const aY=deskSurfaceY(stationA),bY=deskSurfaceY(stationB);
    const aPos=stationA?.desk?.position||new THREE.Vector3(-3.35,0,-2.35);
    const bPos=stationB?.desk?.position||new THREE.Vector3(-1.35,0,-2.35);

    const hisSheet=solid(this.zoneGroup,m.lightWarm,[bPos.x+.63,bY+.009,bPos.z+.20],[.38,.018,.28]);
    hisSheet.name='Bed33_HIS409Sheet';
    hisSheet.userData={
      interactable:true,id:'BED33_HIS_409',type:'bed33_his_status',label:'查看 409 系統狀態列印',
      documentTitle:'HIS 房室狀態查詢',
      pages:['房號：409\n狀態：整修封閉\n可用床數：0\n現行住院床統計：不計入\n\n然而護理站舊卡卻仍列著「33／409A」。']
    };
    this.interactables.push(hisSheet);

    // Temporary assignment form is physically seated on workstation A.
    const assignment=solid(this.zoneGroup,m.lightWarm,[aPos.x-.65,aY+.009,aPos.z+.16],[.40,.018,.30]);
    assignment.rotation.y=.08;assignment.name='Bed33_AssignmentForm';
    assignment.userData={interactable:true,id:'BED33_ASSIGNMENT',type:'bed33_assignment',label:'核對醫囑單｜床位分配聯'};
    this.interactables.push(assignment);

    // 409 sealed-room presentation. The existing knob door remains physically closed;
    // warning tape is render-only and the interaction is intercepted by main.js.
    for(const y of [.92,1.24,1.56]){
      const tape=solid(this.zoneGroup,m.wallBumper,[6.88,y,-3.0],[.025,.09,1.45]);
      tape.rotation.x=(y>1.2?.16:-.13);tape.name='Bed33_409_WarningTape';
    }
    const closureNotice=SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:6.948,y:2.22,z:-3.0,rotationY:-Math.PI/2,width:1.38,height:.38,code:'',title:'環境消毒與管線重置',subtitle:'暫停使用',header:''});
    this.keyedDoors.room_409.leaf.attach(closureNotice);
    const coldLight=new THREE.PointLight(0x9ac9c4,.32,2.2,2);coldLight.position.set(6.22,1.95,-3.0);coldLight.name='Bed33_409_ColdPeepholeLight';this.zoneGroup.add(coldLight);
    const sealedHit=new THREE.Mesh(new THREE.BoxGeometry(.55,2.1,1.75),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    sealedHit.position.set(6.72,1.18,-3.0);
    sealedHit.userData={
      interactable:true,id:'BED33_409_SEALED',type:'bed33_409_sealed',label:'查看 409 整修封條',
      documentTitle:'409 病房',
      pages:['門把纏著黃色封條：「院區整修，暫停使用」。\n\n透過門上視窗只能看見一張鋪得過分平整的空病床。']
    };
    this.zoneGroup.add(sealedHit);this.interactables.push(sealedHit);

    this.bed33Legend={
      id:'LEGEND_BED33',
      bedId:'409A',
      wardBedNumber:33,
      boardId:'BED33_BOARD',
      hisStatusId:'BED33_HIS_409',
      sealedDoorId:'BED33_409_SEALED',
      assignmentId:'BED33_ASSIGNMENT',
      checkpoint:'CP_408C_KNOCK'
    };
  }

  buildSecondDutyRoom(o){
    const w=new PlanWalls(this);w.rect(o+8,2,o+14,10);w.cut('z',o+8,6,1.4);
    this.gf.buildFloor(this.zoneGroup,this.walkables,o+11,0,6,6,8,this.gf.materials.floorWood);
    this.gf.buildCeiling(this.zoneGroup,o+11,3.2,6,6,8);
    workstation(this,{x:o+12,z:3.1,id:'second_duty_desk'});
    const door=new KeyedKnobDoor(this,{id:'second_duty_room',x:o+8,z:6,yaw:Math.PI/2,width:1.4,title:'值班室',openDirection:1});
    door.keepOpen=true;door.setClosed(false);
    door.root.traverse(object=>{if(object.userData?.doorId==='second_duty_room')object.userData.interactable=false;});
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:o+7.885,y:2.62,z:6,rotationY:-Math.PI/2,width:1.18,height:.34,code:'5F',title:'醫師值班室',subtitle:"DOCTORS' DUTY ROOM",header:''});
    const decor=new THREE.Group();decor.name='Second5F_DutyRoomDecor';this.zoneGroup.add(decor);
    if(this.floor!==5)asset(decor,'bench',[o+10,0,9.25],[.62,.62,.62],Math.PI);
    asset(decor,'plant',[o+13.15,0,9.1],[.55,.55,.55]);

    buildSecondDutyBathroom(this,o);

    const dutyPhoto=(x,y,z,title,subtitle,people=4,artIndex=0)=>{
      const photographic=isIdentityRouteMode(),key=artIndex===0?'group':'skills';
      const canvas=document.createElement('canvas');canvas.width=960;canvas.height=620;
      const render=()=>{
        const ctx=canvas.getContext('2d');
        if(photographic){
          ctx.fillStyle='#151b18';ctx.fillRect(0,0,960,620);
          const loaded=drawSharedPhoto(ctx,key,22,22,916,506);
          ctx.fillStyle='#d3cebc';ctx.font='30px sans-serif';ctx.fillText(SHARED_PHOTOS[key].title,30,570);
          ctx.font='18px sans-serif';ctx.fillText('院內留影／人物與日期未核',30,601);
          canvas.dataset.mediaStyle='photographic';canvas.dataset.mediaPhoto=key;canvas.dataset.mediaLoaded=String(loaded);
          tex.needsUpdate=true;return;
        }
        ctx.fillStyle='#bca988';ctx.fillRect(0,0,960,620);
        const paper=ctx.createLinearGradient(0,0,960,620);paper.addColorStop(0,'#dfd0ae');paper.addColorStop(1,'#75634d');ctx.fillStyle=paper;ctx.fillRect(24,24,912,572);

        ctx.fillStyle='#30281f';ctx.font='bold 36px sans-serif';ctx.fillText(title,52,72);
        ctx.fillStyle='#60513f';ctx.font='21px sans-serif';ctx.fillText(subtitle,52,108);

        const hasArt=drawMemoryFragment(ctx,artIndex,62,136,836,340);
        if(!hasArt){
          const photoBg=ctx.createLinearGradient(62,136,898,476);photoBg.addColorStop(0,'#5f625b');photoBg.addColorStop(1,'#252a27');
          ctx.fillStyle=photoBg;ctx.fillRect(62,136,836,340);
          for(let i=0;i<people;i++){
            const px=170+i*(620/Math.max(1,people-1));
            ctx.fillStyle=i%2?'#66716a':'#505953';
            ctx.beginPath();ctx.arc(px,250,42,0,Math.PI*2);ctx.fill();
            ctx.fillRect(px-50,292,100,145);
          }
        }else{
          const wash=ctx.createLinearGradient(0,136,0,476);
          wash.addColorStop(0,'rgba(55,43,29,.12)');wash.addColorStop(1,'rgba(30,23,17,.36)');
          ctx.fillStyle=wash;ctx.fillRect(62,136,836,340);
        }

        ctx.strokeStyle='#4f3d2c';ctx.lineWidth=9;ctx.strokeRect(57,131,846,350);
        ctx.fillStyle='rgba(235,222,190,.94)';ctx.fillRect(62,487,836,72);
        ctx.fillStyle='#3e352b';ctx.font='20px sans-serif';ctx.fillText('青嶺醫療中心｜第二院區留影',88,525);
        ctx.fillStyle='#76624a';ctx.font='15px ui-monospace,monospace';ctx.fillText('ARCHIVE PRINT / SOURCE VERIFIED',88,550);
        tex.needsUpdate=true;
      };

      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
      render();
      const frame=solid(decor,photographic?new THREE.MeshStandardMaterial({color:MEDIA_FRAME_COLOR,roughness:.9}):this.gf.materials.doorWood,[x,y,z],[1.52,1.02,.07]);
      frame.name='Second5F_DutyPhoto_Frame_'+title;
      const photo=new THREE.Mesh(new THREE.PlaneGeometry(1.38,photographic?1.38*620/960:.88),new THREE.MeshStandardMaterial({map:tex,roughness:.88,metalness:0}));
      photo.position.set(x,y,z-.041);photo.name='Second5F_DutyPhoto_'+title;decor.add(photo);
      if(photographic){
        photo.rotation.y=Math.PI;
        photo.userData={interactable:true,id:`SECOND_DUTY_PHOTO_${this.floor}_${key}`,type:'identity_photo',photoKey:key,label:'查看牆上的院內留影'};
        this.interactables.push(photo);
      }
      void (photographic?preloadSharedPhoto(key):preloadArtPass2Image('memoryFragments')).then(()=>{if(photo.parent)render();}).catch(error=>console.warn('[shared-media] duty photo unavailable',error));
    };
    dutyPhoto(o+10.25,1.72,9.78,'1998 夜班合照','第二院區 5F 值班室',4,0);
    dutyPhoto(o+12.15,1.72,9.78,'臨床教學留影','病房急救演練',3,4);
    asset(this.zoneGroup,'hospitalBed',[o+12.3,0,7.15],[.9,.85,.85]);CollisionFactory.addBox(this.colliders,o+12.3,.4,7.15,1.15,.8,1.8);
    const dutyCabinet=wardrobe(this,this.zoneGroup,'east','五樓值班衣櫃',[o+8.8,0,8.6],[.8,.82,.8],Math.PI/2);
    dutyCabinet.name='SecondDutyRoom_Storage';
    CollisionFactory.addBox(this.colliders,o+8.8,.7,8.6,.68,1.4,1.12);
    const dutyDesk=this.workstations.find(item=>item.id==='second_duty_desk').desk;
    const dutyDeskTop=new THREE.Box3().setFromObject(dutyDesk).max.y;
    const phone=new THREE.Group();phone.name='SecondDutyRoom_ExtensionPhone';phone.position.set(o+12.55,dutyDeskTop+.035,3.34);this.zoneGroup.add(phone);
    solid(phone,this.gf.materials.wallDark,[0,0,0],[.28,.07,.20]);
    solid(phone,this.gf.materials.bedSheet,[0,.08,-.055],[.25,.035,.055]);
    const handset=new THREE.Mesh(new THREE.CapsuleGeometry(.025,.19,4,10),this.gf.materials.wallDark);
    handset.rotation.z=Math.PI/2;handset.position.set(0,.16,-.055);phone.add(handset);
    const phoneHit=new THREE.Mesh(new THREE.BoxGeometry(.58,.42,.48),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    phoneHit.position.set(0,.11,0);
    phoneHit.userData={interactable:false,id:'CHEN_5F_DUTY_PHONE',type:'chen_duty_phone',label:'接聽 5F 值班室電話'};
    phone.add(phoneHit);this.interactables.push(phoneHit);this.chenDutyPhone=phoneHit;

    // Chen procedural-memory lockbox under the second-campus duty desk.
    const lockbox=new THREE.Group();lockbox.name='Chen_5042_Lockbox';lockbox.position.set(o+11.35,.32,3.72);
    const boxMaterial=new THREE.MeshStandardMaterial({color:0x59635e,roughness:.68,metalness:.22});
    // Five-sided shell; a solid BoxGeometry hides the badge even with the lid open.
    for(const [pos,size] of [
      [[0,-.175,0],[.66,.03,.42]],[[0,0,-.1975],[.66,.38,.025]],
      [[0,0,.1975],[.66,.38,.025]],[[-.3175,0,0],[.025,.38,.42]],[[.3175,0,0],[.025,.38,.42]]
    ])solid(lockbox,boxMaterial,pos,size);
    solid(lockbox,this.gf.materials.wallDark,[0,.145,0],[.60,.015,.36]);
    const lidHinge=new THREE.Group();lidHinge.position.set(0,.19,-.21);lockbox.add(lidHinge);
    const boxLid=solid(lidHinge,boxMaterial,[0,.025,.21],[.66,.05,.42]);boxLid.name='ChenLockboxLid';
    this.chenLockboxLid=lidHinge;
    CollisionFactory.addBox(this.colliders,o+11.35,.32,3.72,.66,.38,.42);
    for(let i=0;i<4;i++){
      const dial=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.035,16),this.gf.materials.wallDark);
      dial.rotation.x=Math.PI/2;dial.position.set(-.18+i*.12,.03,.225);lockbox.add(dial);
    }
    const lockHit=new THREE.Mesh(new THREE.BoxGeometry(.9,.72,.72),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    lockHit.position.y=.08;lockHit.userData={interactable:true,id:'CHEN_5042_LOCKBOX',type:'chen_5042_lockbox',label:'查看桌下私人金屬保險箱'};
    lockbox.add(lockHit);this.zoneGroup.add(lockbox);this.interactables.push(lockHit);this.chenLockbox=lockbox;this.chenLockboxHit=lockHit;

    // Physical gray-trim support badge starts hidden inside the lockbox.
    const badge=new THREE.Group();badge.name='Chen_GrayTrim_Badge';badge.position.set(o+11.35,.482,3.72);badge.visible=false;
    const badgeCard=new THREE.Mesh(new THREE.BoxGeometry(.28,.018,.18),new THREE.MeshStandardMaterial({color:0xe7e5da,roughness:.56}));
    badgeCard.rotation.y=.12;badge.add(badgeCard);
    const badgeTrim=new THREE.Mesh(new THREE.BoxGeometry(.31,.014,.21),new THREE.MeshStandardMaterial({color:0x555b59,roughness:.74}));
    badgeTrim.position.y=-.012;badgeTrim.rotation.y=.12;badge.add(badgeTrim);
    const badgeHit=new THREE.Mesh(new THREE.BoxGeometry(.34,.08,.24),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    badgeHit.userData={interactable:false,id:'CHEN_GREY_BADGE',type:'chen_grey_badge',label:'拿取識別證'};
    badge.add(badgeHit);this.zoneGroup.add(badge);this.interactables.push(badgeHit);this.chenGreyBadge=badge;this.chenGreyBadgeHit=badgeHit;

    // Old wheelchair blocks the duty-room-to-elevator path until Chen pushes it.
    const wheelchair=new THREE.Group();wheelchair.name='Chen_Wheelchair';wheelchair.position.set(o+7.1,0,5.65);
    wheelchair.rotation.y=Math.PI/2;
    const wheelHit=new THREE.Group();
    wheelHit.position.set(0,.65,.20);wheelHit.userData={interactable:false,id:'CHEN_WHEELCHAIR',type:'chen_wheelchair',label:'推開擋住通道的舊輪椅'};
    const chairArt=new THREE.Group();chairArt.position.copy(wheelHit.position).negate();wheelHit.add(chairArt);
    this.chenWheels=buildHospitalWheelchair(chairArt,{old:true});
    wheelchair.add(wheelHit);this.zoneGroup.add(wheelchair);this.interactables.push(wheelHit);this.chenWheelchair=wheelchair;this.chenWheelchairHit=wheelHit;
    this.chenWheelchairCollider=null;

    w.build();this.gf.buildCeilingLight(this.zoneGroup,o+11,3.15,6,.75,7);
    this.roomAreas.push({id:'SECOND_DUTY',label:'值班室',point:[o+9.5,1.7,6],door:[o+8,1.7,6],corridor:[o+6.5,1.7,6],protectedArea:false,kind:'duty_room',accessDoorId:'second_duty_room'});
  }
  buildSecondCampusChestLegend(o){
    const m=this.gf.materials;
    const chestBed=this.bedAreas.find(item=>item.id==='504B');
    const [bx,,bz]=chestBed.position;
    // No separate nursing-station report hotspot: opening the 5F ward access
    // door is the report action. Keep metadata only for diagnostics/QA.
    this.secondCampusNursingReport={
      position:new THREE.Vector3(o-2.35,0,-2.35),radius:4.8,
      interactable:false,id:'SECOND_5F_NURSING_REPORT',type:'decorative',label:''
    };
    const patient=new THREE.Group();patient.name='SecondCampus_ChestPainPatient';patient.position.set(bx,.83,bz);patient.rotation.y=Math.PI;this.zoneGroup.add(patient);
    const skin=new THREE.MeshStandardMaterial({color:0xc7b5a4,roughness:.94});
    addBedsidePatient(patient,skin,1,this.gf.materials.lightWarm);

    const cardCanvas=document.createElement('canvas');cardCanvas.width=620;cardCanvas.height=360;
    const ctx=cardCanvas.getContext('2d');ctx.fillStyle='#f2eee3';ctx.fillRect(0,0,620,360);
    ctx.fillStyle='#40584c';ctx.fillRect(0,0,620,60);ctx.fillStyle='#fff';ctx.font='bold 28px sans-serif';ctx.fillText('第二院區｜臨時留置床',24,40);
    ctx.fillStyle='#2f3934';ctx.font='24px sans-serif';ctx.fillText('主訴：胸悶、心悸',34,118);ctx.fillText(worldNarrative('姓名：陳怡君'),34,170);
    ctx.font='20px sans-serif';ctx.fillText('評估：焦慮伴隨換氣過度',34,230);
    ctx.font='18px sans-serif';ctx.fillStyle='#6b6e69';ctx.fillText('生命徵象穩定，心電圖無急性變化',34,286);
    const tex=new THREE.CanvasTexture(cardCanvas);tex.colorSpace=THREE.SRGBColorSpace;
    const card=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.62),new THREE.MeshBasicMaterial({map:tex}));
    card.position.set(bx+1.25,1.45,bz+.35);card.rotation.y=-Math.PI/2;this.zoneGroup.add(card);
    solid(this.zoneGroup,m.metal,[bx+1.28,.726,bz+.35],[.055,1.452,.055]);
    solid(this.zoneGroup,m.metal,[bx+1.28,.022,bz+.35],[.28,.044,.35]);

    const patientHit=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.6,2.2),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    patientHit.position.set(bx,1.0,bz);
    patientHit.userData={interactable:true,id:'SECOND_CHEST_PATIENT',type:'second_chest_patient',label:'評估胸痛病人'};
    this.zoneGroup.add(patientHit);this.interactables.push(patientHit);

    // The treatment order sits on the second-campus nursing-station workstation, not in mid-air.
    const orderDesk=this.workstations.find(item=>item.id==='second_station_B').desk;
    const orderTop=new THREE.Box3().setFromObject(orderDesk).max.y;
    const form=solid(this.zoneGroup,m.lightWarm,[orderDesk.position.x-.65,(Number.isFinite(orderTop)?orderTop:.76)+.009,orderDesk.position.z+.16],[.38,.018,.28]);
    form.name='SecondCampus_ChestTreatmentOrder';
    const orderPage=document.createElement('canvas');
    orderPage.width=512;orderPage.height=384;
    const paper=orderPage.getContext('2d');
    paper.fillStyle='#efe2c1';paper.fillRect(0,0,512,384);
    paper.fillStyle='#273f3e';paper.font='bold 34px serif';
    paper.fillText('醫囑單　／　轉出聯',29,65);
    paper.font='24px serif';
    ['聯號　QL-0409-33','轉出　504B','預填　409-A ／ 33','簽收　__________'].forEach((row,i)=>{
      paper.fillRect(27,88+i*60,454,1);paper.fillText(row,35,129+i*60);
    });
    paper.translate(393,220);paper.rotate(-.13);
    paper.fillStyle=paper.strokeStyle='#963934';paper.lineWidth=4;
    paper.strokeRect(-64,-27,128,54);paper.font='bold 32px serif';paper.fillText('完　成',-47,12);
    const map=new THREE.CanvasTexture(orderPage);map.colorSpace=THREE.SRGBColorSpace;
    const top=new THREE.Mesh(new THREE.PlaneGeometry(.374,.274),new THREE.MeshStandardMaterial({map,roughness:.92}));
    top.position.y=.0093;top.rotation.x=-Math.PI/2;form.add(top);
    form.userData={interactable:true,id:'SECOND_CHEST_TRANSFER',type:'second_chest_transfer',label:'查看醫囑單'};
    this.secondCampusTreatmentOrder=form;
    this.interactables.push(form);

    // Keep the loose sheet on the footboard clipboard outside the patient's assessment volume.
    const board=solid(this.zoneGroup,m.doorWood,[bx,.70,bz+1.14],[.42,.31,.035]);
    solid(this.zoneGroup,m.stainless,[bx,.82,bz+1.055],[.09,.04,.18]);
    const roster=solid(this.zoneGroup,m.lightWarm,[board.position.x,.70,board.position.z+.021],[.29,.19,.008]);
    roster.name='SecondCampus_TrueNameRosterFragment';
    roster.userData={interactable:true,id:'SECOND_CHEST_NAME_CLUE',type:'second_chest_roster_clue',label:'檢查病床旁的舊名冊殘頁',documentTitle:'第一院區舊名冊殘頁',pages:['第一線：張 守 [墨漬]\\n\\n背面以鉛筆寫著：「守住 409 的門。」']};
    this.interactables.push(roster);

    this.secondCampusLegend={id:'LEGEND_CHEST_PAIN',patient:'SECOND_CHEST_PATIENT',form:'SECOND_CHEST_TRANSFER'};
  }

  applyGamePhase(){this.syncStoryState();}

  syncStoryState(){
    const li2117Drift=this.campus==='first'&&this.floor===4&&gameState.getFlag('LI_2117_ENV_DRIFT')===true;
    if(this.dutyCoffeeSteam)this.dutyCoffeeSteam.visible=!li2117Drift;
    if(this.dutyPhoneHandset){
      this.dutyPhoneHandset.rotation.z=Math.PI/2+(li2117Drift ? .16 : 0);
      this.dutyPhoneHandset.position.x=li2117Drift ? .035 : 0;
      this.dutyPhoneHandset.position.z=li2117Drift?-.035:-.055;
    }
    if(this.dutyPhone){
      const ringing=gameState.getFlag('PHONE_RING_ACTIVE')===true &&
        ['LI_DUTY_CALL_2000','ER_JANE_2005','NIGHT_PATROL_2115','ER_GHOST_0033'].includes(gameState.getFlag('PHONE_CALL_KIND'));
      this.dutyPhone.userData.interactable=ringing;
      this.dutyPhone.userData.label=ringing?'接聽值班電話':'查看值班電話';
    }
    if(this.secondCampusNursingReport){
      this.secondCampusNursingReport.interactable=false;
    }
    if(this.secondCampusTreatmentOrder){
      const seen=gameState.getFlag('SECOND_CHEST_PATIENT_SEEN')===true;
      this.secondCampusTreatmentOrder.userData.label=seen?'重新查看醫囑單':'查看醫囑單';
    }
    if(this.chenLockbox){
      const opened=gameState.getFlag('CHEN_5042_LOCKBOX_OPENED')===true;
      if(this.chenLockboxLid)this.chenLockboxLid.rotation.x=opened?-1.65:0;
      // Retire the enclosing lock sensor before the separate badge becomes targetable.
      if(this.chenLockboxHit){this.chenLockboxHit.userData.interactable=!opened;this.chenLockboxHit.visible=!opened;}
      this.chenLockbox.traverse(o=>{if(o.userData?.id==='CHEN_5042_LOCKBOX')o.userData.label=opened?'5042 保險箱｜已解鎖':'查看桌下私人金屬保險箱';});
    }
    if(this.chenGreyBadge){
      const opened=gameState.getFlag('CHEN_5042_LOCKBOX_OPENED')===true;
      this.chenGreyBadge.visible=opened&&!gameState.getFlag('CHEN_GREY_BADGE_COLLECTED');
      if(this.chenGreyBadgeHit)this.chenGreyBadgeHit.userData.interactable=opened&&!gameState.getFlag('CHEN_GREY_BADGE_COLLECTED');
    }
    if(this.chenDutyPhone){
      const ringing=gameState.getFlag('PHONE_RING_ACTIVE')===true&&gameState.getFlag('PHONE_CALL_KIND')==='CHEN_5F_GUARD_ANOMALY';
      this.chenDutyPhone.userData.interactable=ringing;
      this.chenDutyPhone.userData.label=ringing?'接聽正在響的 5F 值班室電話':'查看 5F 值班室電話';
    }
    if(this.chenWheelchairHit){
      const pushed=gameState.getFlag('CHEN_WHEELCHAIR_PUSHED')===true;
      const active=gameState.getFlag('CHEN_WHEELCHAIR_BLOCKING')===true&&!pushed&&!this.chenChairMoving;
      this.chenWheelchair.visible=!!(active||pushed||this.chenChairMoving);
      if(!this.chenChairMoving)this.placeChenWheelchair(pushed?-2:0);
      this.chenWheelchairHit.userData.interactable=active;
      this.setChenWheelchairBlocking(this.chenWheelchair.visible);
    }
  }

  placeChenWheelchair(offset){
    const x=this.planOrigin+7.1+offset;
    this.chenWheelchair.position.x=x;
    this.chenWheels.roll(offset);
    if(this.chenWheelchairCollider){
      this.chenWheelchairCollider.min.x=x-.59;
      this.chenWheelchairCollider.max.x=x+.43;
    }
  }

  chenWheelchairPathOccupied(position,radius){
    const box=this.chenWheelchairCollider;
    return box && position.x+radius>=box.min.x-2 && position.x-radius<=box.max.x &&
      position.z+radius>=box.min.z && position.z-radius<=box.max.z;
  }

  setChenWheelchairBlocking(active){
    if(active&&!this.chenWheelchairCollider){
      this.chenWheelchairCollider=CollisionFactory.addBox(this.colliders,this.chenWheelchair.position.x-.08,.475,5.65,1.02,.95,.68);
    }else if(!active&&this.chenWheelchairCollider){
      const idx=this.colliders.indexOf(this.chenWheelchairCollider);
      if(idx>=0)this.colliders.splice(idx,1);
      this.chenWheelchairCollider=null;
    }
  }

  pushChenWheelchair(onComplete){
    if(!this.chenWheelchair||gameState.getFlag('CHEN_WHEELCHAIR_PUSHED')){onComplete?.();return;}
    if(this.chenChairMoving)return;
    this.chenChairMoving=true;
    this.chenWheelchairHit.userData.interactable=false;
    const start=performance.now(),duration=1750;
    const tick=now=>{
      const t=Math.min(1,(now-start)/duration);
      const ease=1-Math.pow(1-t,3);
      this.placeChenWheelchair(-2*ease);
      if(t<1)requestAnimationFrame(tick);
      else{
        this.chenChairMoving=false;
        gameState.setFlag('CHEN_WHEELCHAIR_PUSHED',true);
        gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',false);
        onComplete?.();
      }
    };
    requestAnimationFrame(tick);
  }

  setIdentitySecondConsultKeyBorrowed(borrowed){
    if(this.identitySecondConsultKey)this.identitySecondConsultKey.visible=!borrowed;
  }
  setIdentityWardSpareKeyBorrowed(borrowed){
    if(this.identityWardSpareKey)this.identityWardSpareKey.visible=!borrowed;
  }
  setWardGateClosed(closed){this.wardDoor.setClosed(closed);this.wardGateClosed=closed;}
  setInnerWardGateClosed(closed){if(this.innerWardDoor)this.innerWardDoor.setClosed(closed);this.innerWardGateClosed=closed;}
  setGlassBypassClosed(closed){if(this.glassBypassDoor)this.glassBypassDoor.setClosed(closed);this.glassBypassClosed=closed;}
  toggleWardGate(p){const ok=this.wardDoor.toggle(p);this.wardGateClosed=this.wardDoor.closed;return ok;}
  setDutyDoorClosed(closed){if(this.dutyDoor)this.dutyDoor.setClosed(closed);this.dutyDoorClosed=closed;}
  toggleDutyDoor(p){if(!this.dutyDoor)return false;const ok=this.dutyDoor.toggle(p);this.dutyDoorClosed=this.dutyDoor.closed;return ok;}
  cleanup(){this.scene.remove(this.zoneGroup);disposeZoneArt(this.zoneGroup);this.colliders=[];this.walkables=[];this.interactables=[];this.roomAreas=[];this.bedAreas=[];this.workstations=[];this.accessDoors={};this.keyedDoors={};}
}
