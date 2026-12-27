import {clearDoorways} from '../shared/FloorWings.js';
import {furnishAdministration} from '../../art/AdministrativeOffice.js';
import {hospitalKey} from '../../art/HospitalKey.js';
import { isIdentityRouteMode } from '../../story/IdentityPrivacy.js';
import {archiveSlide} from '../../art/NightCabinets.js';
import { buildSharedGalleryTexture } from '../../art/SharedMediaArt.js';
// FirstCampus3F.js - Milestone M0: First Campus 3F Doctor Administrative Area & Room 316
import * as THREE from 'three';
import { worldNarrative } from '../../story/IdentityPrivacy.js';
import { gameState } from '../../core/GameState.js';
import { persistentMemory } from '../../core/PersistentMemory.js';
import { createAnnieArt } from '../../art/AnnieArt.js';
import { preloadAnnieAsset } from '../../art/AnnieAsset.js';
import { Level3FBlockout, OFFICE_316, STORE_3F } from '../Level3FBlockout.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { applyFirstFloorArt } from '../../art/FirstFloorArt.js';
import { installPatrolGallery } from '../../art/PatrolGallery.js';
import { applyAct1CollisionHotfix } from '../CollisionHotfix.js';
import { KeyedKnobDoor } from '../shared/KeyedKnobDoor.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { asset, storageCabinet, solid } from '../../art/ArtDetails.js';
import { getCorePersonnelProfiles } from '../../story/CharacterBible.js';
import { nightRoster } from '../../story/NightRoster.js';
import { buildArchiveGalleryTexture } from '../../art/ArtPass2Assets.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
import { dressOfficeThreshold } from '../../art/OfficeThreshold.js';
import { wearDoor316 } from '../../art/NightWear.js';
import { watchedGlass } from '../../art/Afterimage.js';
import { PlanWalls, glazing } from '../shared/PlanArchitecture.js';

/** Where the archive is entered, and by how much its things are moved: what was drawn at x,z stands at ARCHIVE_AT-x. */
const ARCHIVE_DOOR_X=21.6,ARCHIVE_AT=Object.freeze([39.76,4.29]);

export class FirstCampus3F {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.geometryFactory = geometryFactory;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.wingArt = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'FirstCampus3F_Zone';
    this.levelInstance = null;
  }

  build() {
    this.scene.add(this.zoneGroup);
    // Pass zoneGroup so all meshes, lights, signs are children of zoneGroup, not global scene
    this.levelInstance = new Level3FBlockout(this.zoneGroup);
    applyAct1CollisionHotfix(this.levelInstance);
    applyFirstFloorArt(this.levelInstance);

    this.colliders = this.levelInstance.colliders;
    this.walkables = this.levelInstance.walkables;
    this.interactables = this.levelInstance.interactables;

    // One foyer from the lifts to the library, which takes the whole north-west corner. Beside the foyer, against the
    // outer wall, lies the classroom, of glass where it meets the lift hall. The corridor leaves the foyer on the east
    // side and ends at the guard post; south of it lie 302, 316, the storeroom and the archive, back to the line of the
    // wall with the lifts. North of the corridor nothing of this floor is in use.
    this.planRooms();

    const m=this.gf.materials;
    this.accessDoors={};this.keyedDoors={};
    this.patrolAnnie=createAnnieArt(this.zoneGroup,{materials:m,state:'STORAGE_STATIC',position:[20.05,0,1.02],rotationY:Math.PI});
    this.patrolAnnie.name='Annie_2117_GuardCheckpoint_Seated';

    // 3F office mirrors the 4F duty-room position relative to the shared elevator core.
    // 4F duty room bounds [-14,2,-8,10] relative to core origin [0,6] become
    // 3F office bounds [-22,3.5,-16,11.5] relative to core origin [-8,7.5].
    this.gf.buildFloor(this.zoneGroup,this.walkables,-19,0,7.5,6,8,m.floorWood);
    this.gf.buildCeiling(this.zoneGroup,-19,3.2,7.5,6,8);
    this.gf.buildWall(this.zoneGroup,this.colliders,-22,1.6,7.5,.22,3.2,8);
    this.gf.buildWall(this.zoneGroup,this.colliders,-19,1.6,3.5,6,3.2,.22);
    this.gf.buildWall(this.zoneGroup,this.colliders,-19,1.6,11.5,6,3.2,.22);
    this.gf.buildCeilingLight(this.zoneGroup,-19,3.15,7.5,.72,7);

    const adminDeskSurface=.82;
    this.loanKey=hospitalKey('AdminArchiveLoan','文史',{desk:true});
    this.loanKey.position.set(-18.86,adminDeskSurface+.004,5.49);
    this.loanKey.userData={interactable:true,id:'ADMIN_ARCHIVE_LOAN',type:'secretary',label:'向林佩文借文史館鑰匙'};
    this.zoneGroup.add(this.loanKey);this.interactables.push(this.loanKey);
    const officeDeskTop=solid(this.zoneGroup,m.floorWood,[-19.25,.78,5.35],[2.25,.08,.85]);
    officeDeskTop.name='AdminDesk_Surface';
    solid(this.zoneGroup,m.metal,[-20.10,.37,5.35],[.08,.74,.08]);
    solid(this.zoneGroup,m.metal,[-18.40,.37,5.35],[.08,.74,.08]);
    asset(this.zoneGroup,'officeChair',[-19.25,0,6.35],[1,1,1],Math.PI);
    storageCabinet(this,this.zoneGroup,[-21.35,0,10.55],[.88,.88,.88],Math.PI/2);
    storageCabinet(this,this.zoneGroup,[-20.15,0,10.55],[.88,.88,.88],Math.PI/2);
    asset(this.zoneGroup,'officeChair',[-18.05,0,6.30],[.92,.92,.92],Math.PI);
    asset(this.zoneGroup,'officeChair',[-17.25,0,6.30],[.92,.92,.92],Math.PI);

    // Grounded desk props: every object's physical bottom is snapped to the desk surface.
    const adminPrinter=solid(this.zoneGroup,m.wall,[-20.28,adminDeskSurface+.14,5.30],[.50,.28,.38]);
    adminPrinter.name='AdminDesk_Printer';
    const printerTop=solid(this.zoneGroup,m.wallDark,[-20.28,adminDeskSurface+.295,5.27],[.38,.03,.26]);
    printerTop.name='AdminDesk_PrinterTop';
    const printerPaper=solid(this.zoneGroup,m.lightWarm,[-20.28,adminDeskSurface+.316,5.22],[.28,.012,.20]);
    printerPaper.name='AdminDesk_PrinterPaper';

    const monitorBase=solid(this.zoneGroup,m.metal,[-19.25,adminDeskSurface+.015,5.18],[.34,.03,.22]);
    monitorBase.name='AdminDesk_MonitorBase';
    const monitorStem=solid(this.zoneGroup,m.metal,[-19.25,adminDeskSurface+.18,5.18],[.06,.33,.06]);
    monitorStem.name='AdminDesk_MonitorStem';
    const monitorScreen=solid(this.zoneGroup,m.wallDark,[-19.25,adminDeskSurface+.47,5.18],[.72,.44,.06]);
    monitorScreen.name='AdminDesk_Monitor';
    const adminKeyboard=solid(this.zoneGroup,m.wall,[-19.25,adminDeskSurface+.013,5.55],[.66,.026,.22]);
    adminKeyboard.name='AdminDesk_Keyboard';
    for(const [i,[x,z]] of [[0,[-18.76,5.25]],[1,[-18.52,5.25]],[2,[-18.28,5.25]]]){
      const file=solid(this.zoneGroup,m.lightWarm,[x,adminDeskSurface+.018,z],[.18,.036,.26]);
      file.name=`AdminDesk_File_${i}`;
    }

    // Under-desk pedestal for the secretary memo.
    const adminPedestal=solid(this.zoneGroup,m.wall,[-18.45,.35,5.55],[.52,.70,.58]);
    adminPedestal.name='AdminDesk_Pedestal';
    for(const y of [.20,.38,.56]){
      const front=solid(this.zoneGroup,m.wallDark,[-18.45,y,5.245],[.42,.12,.025]);
      front.name=`AdminDesk_DrawerFront_${y.toFixed(2)}`;
    }

    // Closed but unlocked office door on the shared-core side.
    this.adminOfficeDoor=new KeyedKnobDoor(this,{
      id:'3F_ADMIN_OFFICE_DOOR',x:-16,z:7.5,yaw:Math.PI/2,width:1.35,title:'3F 行政辦公室',openDirection:1
    });
    this.adminOfficeDoor.setClosed(true);
    this.adminOfficeDoor.interactionData.label='3F 行政辦公室｜開門';

    // Administrative-office identity puzzle: three independent records that should agree, but do not.
    const rosterCanvas=document.createElement('canvas');rosterCanvas.width=1200;rosterCanvas.height=620;
    const rctx=rosterCanvas.getContext('2d');
    rctx.fillStyle='#e9ece7';rctx.fillRect(0,0,1200,620);
    rctx.fillStyle='#344d40';rctx.fillRect(0,0,1200,78);
    rctx.fillStyle='#fff';rctx.font='bold 34px sans-serif';rctx.fillText('青嶺醫療中心｜夜間醫師值勤名冊',28,51);
    const staff=[['林醫師','總醫師'],['周醫師','住院醫師'],['陳醫師','住院醫師'],['許醫師','主治醫師'],['江醫師','主治醫師'],['方醫師','值班支援']];
    staff.forEach(([name,role],i)=>{
      const col=i%3,row=Math.floor(i/3),x=38+col*385,y=106+row*180;
      rctx.fillStyle='#c9d1ca';rctx.beginPath();rctx.arc(x+58,y+52,38,0,Math.PI*2);rctx.fill();
      rctx.fillStyle='#6f7c74';rctx.beginPath();rctx.arc(x+58,y+44,15,0,Math.PI*2);rctx.fill();rctx.fillRect(x+37,y+62,42,23);
      rctx.fillStyle='#26372f';rctx.font='bold 25px sans-serif';rctx.fillText(worldNarrative(name),x+112,y+44);
      rctx.font='19px sans-serif';rctx.fillStyle='#657168';rctx.fillText(role,x+112,y+76);
      rctx.strokeStyle='#b7beb8';rctx.strokeRect(x,y,340,126);
    });
    rctx.fillStyle='#f5f3eb';rctx.fillRect(38,470,1120,108);
    rctx.strokeStyle='#9ea79f';rctx.strokeRect(38,470,1120,108);
    rctx.fillStyle='#26372f';rctx.font='bold 26px sans-serif';rctx.fillText('4F 精神科夜間值班',64,510);
    rctx.fillStyle='#8b2f28';rctx.font='bold 30px sans-serif';rctx.fillText('________________________',365,512);
    rctx.font='18px sans-serif';rctx.fillStyle='#69746d';rctx.fillText('系統欄位未填／人工補登待確認',365,548);

    const rosterTex=new THREE.CanvasTexture(rosterCanvas);rosterTex.colorSpace=THREE.SRGBColorSpace;
    const rosterFace=new THREE.Mesh(new THREE.PlaneGeometry(2.65,1.36),new THREE.MeshStandardMaterial({map:rosterTex,roughness:.9}));
    rosterFace.position.set(-19,1.88,11.365);rosterFace.rotation.y=Math.PI;
    rosterFace.name='AdminPuzzle_OfficialRoster';
    rosterFace.userData={
      interactable:true,id:'3F_ADMIN_ROSTER_TASK',type:'admin_roster_3f',label:'核對正式夜間醫師值勤名冊',
      documentTitle:'正式夜間醫師值勤名冊',
      pages:[
        '各科今晚的值勤欄都填好了，只有「四樓精神科」那一格是空的。\n\n不是沒有寫。那一塊紙比旁邊粗，擦過不只一次。',
        '逆著光看，底下有兩個人的字。\n\n一個很小，擠在格子左邊。另一個用紅筆壓在上面，一格寫不下，寫到格子外面去了。\n\n兩個都擦掉了。'
      ]
    };
    this.zoneGroup.add(rosterFace);this.interactables.push(rosterFace);

    // Printer output: a future administrative record, already bearing the player's duty identity.
    printerPaper.userData={
      interactable:true,id:'3F_ADMIN_PRINTER_DOC',type:'admin_printer_doc_3f',label:'抽出印表機卡住的補登單',
      documentTitle:'夜間值勤補登單',
      pages:[
        '夜間值勤補登單\n\n第一線：值班醫師\n補登時間：21:17:42\n事由：三樓查哨，已巡\n\n紙還是熱的。',
        '牆上的鐘沒有走到 21:17。\n\n簽名欄已經簽好了，四個字：值班醫師。最後一筆往下拖，跟我寫的一樣。'
      ]
    };
    this.interactables.push(printerPaper);

    // Secretary memo hidden in the lowest pedestal drawer; it closes the local 302 clue loop.
    const drawerHit=new THREE.Mesh(new THREE.BoxGeometry(.48,.20,.16),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    drawerHit.position.set(-18.45,.20,5.20);
    drawerHit.name='AdminPuzzle_SecretaryMemoDrawer';
    drawerHit.userData={
      interactable:true,id:'3F_ADMIN_DRAWER_MANUAL',type:'admin_drawer_manual_3f',label:'打開最下層抽屜',
      documentTitle:'科秘書備忘錄',
      pages:[
        '夜間行政備援：302 夜間寄物室的電子門禁每週一重設。請依「行政主管代號＋夜間備援代號」輸入四碼。',
        '另註：值勤名冊若有漏登，一律以最後一筆電子交班為準。寫在紙上的不算。\n\n「不算」兩個字，被人用鉛筆畫了一個問號。'
      ]
    };
    this.zoneGroup.add(drawerHit);this.interactables.push(drawerHit);

    this.adminRosterTask={
      id:'3F_ADMIN_IDENTITY_PUZZLE',optional:true,room:'3F_CORE_OFFICE',
      pieces:['3F_ADMIN_ROSTER_TASK','3F_ADMIN_PRINTER_DOC','3F_ADMIN_DRAWER_MANUAL'],
      reward:'ECHO_2117_KNOWN'
    };

    const officeSignCanvas=document.createElement('canvas');officeSignCanvas.width=720;officeSignCanvas.height=200;
    const osctx=officeSignCanvas.getContext('2d');
    osctx.fillStyle='#edf2ee';osctx.fillRect(0,0,720,200);osctx.fillStyle='#24513a';osctx.fillRect(0,0,720,48);
    osctx.fillStyle='#173127';osctx.font='bold 38px sans-serif';osctx.fillText('3F 行政辦公室',34,125);
    
    const officeSignTex=new THREE.CanvasTexture(officeSignCanvas);officeSignTex.colorSpace=THREE.SRGBColorSpace;
    const officeSign=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.43),new THREE.MeshBasicMaterial({map:officeSignTex}));
    officeSign.position.set(-15.885,2.45,6.05);officeSign.rotation.y=Math.PI/2;this.zoneGroup.add(officeSign);
    furnishAdministration(this);
    this.coreOffice3F={
      id:'3F_CORE_OFFICE',label:'3F 行政辦公室',
      bounds:[-22,3.5,-16,11.5],door:[-16,1.7,7.5],doorId:'3F_ADMIN_OFFICE_DOOR',
      taskId:'3F_ADMIN_ROSTER_TASK',relativeTo4FDutyRoom:true,coreOrigin:[-8,7.5]
    };
    // The guard post, and south of it the archive; both end at the outer wall.
    this.gf.buildFloor(this.zoneGroup,this.walkables,19.75,0,0,7.5,3.6,m.floor);
    this.gf.buildCeiling(this.zoneGroup,19.75,3.2,0,7.5,3.6);
    this.gf.buildCeilingLight(this.zoneGroup,20,3.15,0,.7,6);
    this.gf.buildFloor(this.zoneGroup,this.walkables,19.75,.001,6.6,7.5,9.8,m.floor);
    this.gf.buildCeiling(this.zoneGroup,19.75,3.2,6.65,7.5,9.7);
    for(const z of [4.6,9])this.gf.buildCeilingLight(this.zoneGroup,19.75,3.15,z,.7,6);

    this.accessDoors??={};this.keyedDoors??={};
    this.archiveDoor=new KeyedKnobDoor(this,{id:'3F_ARCHIVE_DOOR',x:ARCHIVE_DOOR_X,z:1.8,yaw:Math.PI,width:1.6,title:'文史館',openDirection:1});
    this.archiveDoor.setClosed(true);
    SignAnchor.buildWallPlaque({scene:this.archiveDoor.hinge,x:.8,y:1.65,z:.056,
      width:.94,height:.36,code:'3F',title:'文史館',header:'院史典藏',subtitle:'鑰匙借用・行政辦公室　林佩文'});
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:ARCHIVE_DOOR_X,y:2.81,z:1.63,rotationY:Math.PI,
      width:2.12,height:.61,code:'3F',title:'文史館',header:'院史典藏　｜　檔案閱覽',subtitle:'借鑰匙請洽行政辦公室・林佩文'});
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:-1,y:2.78,z:0,width:2.6,rotationY:-Math.PI/2,
      text:'316・文史館　↑',reverseText:'←　電梯・病友畫廊　　圖書館　→'});
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:11,y:2.78,z:0,rotationY:-Math.PI/2,
      text:'文史館　↑　查哨點旁',reverseText:'↑　316・行政辦公室・電梯'});

    // Night guard patrol checkpoint, on the same wall as the door of the archive. The 316 spare key is hidden here.
    this.setGalleryTime = installPatrolGallery(this.zoneGroup, m);
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:OFFICE_316.door,y:2.77,z:2.28,rotationY:Math.PI,
      width:1.35,height:.43,code:'316',title:'總醫師辦公室',header:'醫療行政區　｜　夜班交接',subtitle:'備鑰請洽東廊盡頭查哨點 ←'});
    const patrolBox=solid(this.zoneGroup,m.metal,[19,1.34,1.69],[.48,.62,.12]);
    patrolBox.name='GuardPatrolCheckpoint_3F';
    const patrolCanvas=document.createElement('canvas');patrolCanvas.width=560;patrolCanvas.height=480;
    const pctx=patrolCanvas.getContext('2d');
    const patrolTex=new THREE.CanvasTexture(patrolCanvas);patrolTex.colorSpace=THREE.SRGBColorSpace;
    this.patrolCanvas=patrolCanvas;this.patrolContext=pctx;this.patrolTexture=patrolTex;
    this.drawPatrolRegister(false);
    const patrolFace=new THREE.Mesh(new THREE.PlaneGeometry(.42,.38),new THREE.MeshBasicMaterial({map:patrolTex}));
    patrolFace.position.set(19,1.38,1.625);patrolFace.rotation.y=Math.PI;this.zoneGroup.add(patrolFace);
    const hiddenKey=hospitalKey('PatrolKey','316');
    hiddenKey.position.set(19,1.116,1.60);
    hiddenKey.rotation.y=Math.PI;
    this.zoneGroup.add(hiddenKey);
    // Interaction slab is physically aligned to the visible patrol board.
    // Keep a forgiving first-person hit area, but center it on the visible plaque so
    // the prompt no longer floats above/below the board.
    const patrolHit=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.30,.18),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    patrolHit.position.set(19,1.38,1.58);
    patrolHit.userData={interactable:true,id:'316_SPARE_KEY',type:'spare_key_316',label:'取下查哨點的 316 備援鑰匙',targetGroup:hiddenKey};
    this.zoneGroup.add(patrolHit);this.interactables.push(patrolHit);this.spareKeyMesh=patrolHit;

    // 21:17 bootstrap is intentionally two-step: first notice the impossible wall record,
    // then sign the actual logbook on the shelf. This prevents the mission from stalling
    // when the player looks at the panel but never hits a tiny overlapping trigger.
    // 21:17 uses the same physical board position as the initial checkpoint.
    // Do not leave a second oversized hotspot floating above/below the plaque.
    const futureSignHit=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.30,.18),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    futureSignHit.position.set(19,1.38,1.58);
    futureSignHit.name='Guard2117_SignSensor';
    futureSignHit.userData={interactable:false,id:'GUARD_SIGN_2117',type:'guard_sign_2117',label:'查看 21:17 查哨紀錄'};
    this.zoneGroup.add(futureSignHit);this.interactables.push(futureSignHit);this.guardSign2117=futureSignHit;

    const logBook=solid(this.zoneGroup,m.floorWood,[18.98,.98,1.48],[.52,.045,.34]);
    logBook.rotation.y=.06;logBook.name='GuardLogBook_2117';logBook.visible=false;
    logBook.userData={interactable:false,id:'GUARD_BOOK_2117_VISUAL',type:'decorative',label:''};

    // Separate generous sensor around the visible logbook: visual size stays realistic,
    // interaction size becomes forgiving and no longer depends on hitting a 4.5 cm slab.
    const logBookHit=new THREE.Mesh(new THREE.BoxGeometry(1.20,.72,.78),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    logBookHit.position.set(18.98,1.10,1.42);
    logBookHit.name='Guard2117_LogBookSensor';
    logBookHit.visible=false;
    logBookHit.userData={interactable:false,id:'GUARD_BOOK_2117',type:'guard_book_2117',label:'翻開三樓夜間巡查簽名簿'};
    this.zoneGroup.add(logBookHit);this.interactables.push(logBookHit);
    this.guardLog2117=logBookHit;this.guardLog2117Visual=logBook;

    this.guardPatrolPoint={id:'3F_GUARD_PATROL_POINT',position:[19,1.38,1.625],beside:'3F_ARCHIVE_DOOR'};

    // The archive is drawn as seen by somebody who comes in from the south, and turned: its photographs hang on the last wall.
    const history=new THREE.Group();history.name='ArchiveRoom';history.position.set(ARCHIVE_AT[0],0,ARCHIVE_AT[1]);history.rotation.y=Math.PI;this.zoneGroup.add(history);
    const shelfMat=this.gf.materials.floorWood,folderMat=this.gf.materials.doorWood;
    const buildShelf=(id,x,z,yaw=0)=>{
      const g=new THREE.Group();g.name=`ArchiveShelf_${id}`;g.position.set(x,0,z);g.rotation.y=yaw;history.add(g);
      solid(g,shelfMat,[-.72,1.12,0],[.10,2.24,.38]);solid(g,shelfMat,[.72,1.12,0],[.10,2.24,.38]);
      solid(g,shelfMat,[0,1.12,-.17],[1.54,2.24,.05]);
      for(const y of [.12,.58,1.04,1.50,1.96])solid(g,shelfMat,[0,y,0],[1.54,.08,.42]);
      for(let row=0;row<4;row++)for(let col=0;col<7;col++){
        const mat=(row+col)%3===0?this.gf.materials.wallBumper:(row+col)%3===1?folderMat:this.gf.materials.wallDark;
        solid(g,mat,[-.55+col*.18,.34+row*.46,.07],[.14,.34,.22]);
      }
      archiveSlide(this,g,id);
      g.updateWorldMatrix(true,true);this.colliders.push(new THREE.Box3().setFromObject(g));return g;
    };
    const shelves=[
      buildShelf('W1',16.78,-3.35,Math.PI/2),
      buildShelf('W2',16.78,-5.55,Math.PI/2),
      buildShelf('E1',23.22,-3.35,-Math.PI/2),
      buildShelf('E2',23.22,-5.55,-Math.PI/2)
    ];

    const personnelPages=isIdentityRouteMode()?nightRoster():getCorePersonnelProfiles().map((profile,index)=>({
      kind:'personnel',
      rosterIndex:index,
      name:profile.name,
      employeeId:profile.employeeId,
      role:profile.role,
      introduction:profile.introduction,
      personality:profile.personality,
      hobby:profile.hobby,
      signatureQuote:profile.signatureQuote,
      relationship:profile.relationship
    }));

    const documents=[
      {
        id:'ARCHIVE_BUILDING_NOTE',shelf:shelves[1],x:-.18,y:1.20,
        title:'缺了七頁的工程圖冊',
        pages:[
          '圖冊原有四十八頁，剩四十一頁。缺的七頁都撕得很整齊。索引上還看得到頁名：\n\n四樓病房。六樓。地下二樓。',
          '四樓那一頁的附註還在：\n\n「409　鐵床一張。不列入床位統計。」'
        ]
      },
      {
        id:'ARCHIVE_UNINDEXED_HANDOFF',shelf:shelves[3],x:-.26,y:1.66,
        title:'沒有日期的交班紀錄',
        pages:[
          '封面沒有日期，也沒有歸檔編號。第一頁只有一行：\n\n「接班的人：這幾樣東西分開放著。湊齊了，才知道那天晚上是誰簽的名。」',
          '封底夾著一張索引，缺了一角：\n\n409　封起來的那一間\n316　簽到，簽退\n1F　警衛台後面的配電盤\n2F　留觀區桌上的手圈盒\n\n第五行整條撕掉了，只剩一個「6」的上半。'
        ]
      },
      {
        id:'ARCHIVE_PERSONNEL_1998',shelf:shelves[3],x:.26,y:1.20,
        title:'1998 夜班核心人員名錄',
        pages:personnelPages
      }
    ];
    for(const d of documents){
      const personnel=d.id==='ARCHIVE_PERSONNEL_1998';
      const folder=solid(d.shelf,personnel?new THREE.MeshStandardMaterial({color:0x8f2f20,emissive:0x3b1009,emissiveIntensity:.38,roughness:.62}):this.gf.materials.lightWarm,[d.x,d.y,.25],personnel?[.40,.42,.07]:[.28,.36,.05]);
      folder.name=d.id;folder.userData={interactable:true,id:d.id,type:'archive_document',label:`翻閱：${d.title}`,documentTitle:d.title,pages:d.pages};
      if(personnel){
        const labelCanvas=document.createElement('canvas');labelCanvas.width=520;labelCanvas.height=150;const lctx=labelCanvas.getContext('2d');
        const paper=lctx.createLinearGradient(0,0,520,150);paper.addColorStop(0,'#e2d2ad');paper.addColorStop(1,'#bca57b');lctx.fillStyle=paper;lctx.fillRect(0,0,520,150);
        lctx.strokeStyle='#6c4b32';lctx.lineWidth=9;lctx.strokeRect(8,8,504,134);
        lctx.fillStyle='#3b2d22';lctx.font='bold 33px sans-serif';lctx.fillText('1998 夜班核心人員名錄',28,63);
        lctx.fillStyle='#76513a';lctx.font='21px ui-monospace,monospace';lctx.fillText('青嶺醫療中心　共七頁',29,108);
        const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
        const label=new THREE.Mesh(new THREE.PlaneGeometry(.36,.105),new THREE.MeshStandardMaterial({map:labelTexture,roughness:.86,side:THREE.DoubleSide}));
        label.position.set(0,0,.041);label.name='Archive_PersonnelFolder_Label';folder.add(label);
        const glow=new THREE.PointLight(0xffc77f,.24,1.6,2);glow.position.set(0,.28,.38);folder.add(glow);
      }
      this.interactables.push(folder);
    }

    // Art Pass 2: replace the flat archive index board with a curated historical
    // photo wall. The generated source image is used only for photographic crops;
    // all facility names and labels are redrawn from current game canon.
    const galleryRoot=new THREE.Group();galleryRoot.name='Archive_RefinedPhotoWall';galleryRoot.position.set(20,1.66,-7.06);history.add(galleryRoot);
    SignAnchor.buildWallPlaque({scene:galleryRoot,x:0,y:1.22,z:-.018,width:1.88,height:.39,
      code:'3F',title:'文史館・封存資料室',header:'病歷管理室　｜　限授權調閱',subtitle:'八樓院史展原件　／　夜班名錄見右側書架'});
    solid(galleryRoot,m.floorWood,[0,0,-.035],[4.05,1.92,.10]);
    const galleryMaterial=new THREE.MeshStandardMaterial({color:0x3d3126,roughness:.74,metalness:0,emissive:0x100b07,emissiveIntensity:.18});
    const galleryFace=new THREE.Mesh(new THREE.PlaneGeometry(3.85,1.74),galleryMaterial);
    galleryFace.position.z=.0155;
    galleryFace.name='Archive_HistoryPhotoWall_Face';
    galleryFace.userData={
      interactable:true,
      id:'ARCHIVE_HISTORY_PHOTO_WALL',
      type:'archive_document',
      label:'翻閱：文史館院史影像牆',
      documentTitle:'文史館｜院史影像牆',
      pages:[
        '整面牆都是一九九八年。兩棟樓，一座天橋，六樓的教室，一樓的警衛台。照日期排，排到十月就停了。',
        '好幾張照片的角落都站著同一群人。其中一張印的時間，是火災之後。',
        '最後一格是空的。說明牌還在：「夜班合照，全員到齊。」'
      ]
    };
    galleryRoot.add(galleryFace);
    this.interactables.push(galleryFace);
    this.whenNearArt(ARCHIVE_AT[0]-galleryRoot.position.x,()=>{
      void (isIdentityRouteMode()?buildSharedGalleryTexture():buildArchiveGalleryTexture()).then(texture=>{
        if(!galleryFace.parent||!this.zoneGroup.parent){texture.dispose();return;}
        galleryMaterial.map=texture;galleryMaterial.color.setHex(0xffffff);galleryMaterial.needsUpdate=true;
      }).catch(error=>console.warn('[artpass2] archive photo wall failed',error));
    });
    for(const x of [-1.45,1.45]){
      const lamp=new THREE.PointLight(0xffd99a,.32,3.8,2);lamp.position.set(x,.93,.58);galleryRoot.add(lamp);
      const shade=solid(galleryRoot,new THREE.MeshStandardMaterial({color:0x392b20,roughness:.7}),[x,.91,.05],[.48,.08,.12]);
      shade.rotation.z=x<0?.035:-.035;
    }

    this.secretArchive={id:'3F_ARCHIVE',label:'文史館・封存資料室',doorId:'3F_ARCHIVE_DOOR',requires:'ARCHIVE_ACCESS_KEY',bookshelfCount:4,documentIds:documents.map(d=>d.id),lore:['night_anomaly_records','missing_floorplans','unlabelled_photos','unindexed_handoff']};


    // References for gameplay state
    this.keyMesh = this.levelInstance.keyMesh;
    this.workstationMesh = this.levelInstance.workstationMesh;
    this.dutyLogMesh = this.levelInstance.dutyLogMesh;
    this.elevatorLight = this.levelInstance.elevatorLight;
    this.explorationArea = this.levelInstance.explorationArea;
    this.keyMesh.visible = false;
    this.keyMesh.userData.targetGroup.visible = false;
    this.keyMesh.userData.interactable = false;
    this.lockerMesh = this.levelInstance.lockerMesh;
    if(gameState.getFlag('FOUND_316_SPARE_KEY')){
      this.spareKeyMesh.userData.interactable=false;
      if(this.spareKeyMesh.userData.targetGroup)this.spareKeyMesh.userData.targetGroup.visible=false;
    }
    if(gameState.getFlag('OPENED_316'))this.levelInstance.open316Door();
    if(gameState.getFlag('LOCKER_OPENED'))this.levelInstance.markLockerOpen(!gameState.isTaskComplete('KEY_PICKUP'));
    if(gameState.getFlag('OFFICE_302_UNLOCKED'))this.levelInstance.unlock302();
    const storageVisits=Number(gameState.getFlag('STORAGE_ANNE_VISIT_COUNT')||0);
    if(storageVisits>0)this.levelInstance.setAnneStage(Math.min(storageVisits-1,2));
    if(gameState.getFlag('GUARD_FUTURE_ENTRY'))this.setPatrolFutureEntry();
    this.updateElevatorLight(gameState.areRequiredTasksComplete());
    this.syncStoryState();

    // Phase-driven environmental layers are authored once and toggled by applyGamePhase().
    this.phaseRedLight=new THREE.PointLight(0x7a1616,0,14,2);
    this.phaseRedLight.position.set(6,2.55,0);this.zoneGroup.add(this.phaseRedLight);
    this.phaseWetMarks=new THREE.Group();this.phaseWetMarks.name='Phase3_2117_WetFootprints';this.phaseWetMarks.visible=false;this.zoneGroup.add(this.phaseWetMarks);
    const wetMat=new THREE.MeshStandardMaterial({color:0x272b2a,transparent:true,opacity:.28,roughness:.25});
    [[18.6,1.2],[17.8,.8],[17.0,.45],[16.2,.10]].forEach(([x,z],i)=>{
      for(const dz of [-.10,.10]){
        const mark=new THREE.Mesh(new THREE.PlaneGeometry(.16,.32),wetMat);
        mark.rotation.x=-Math.PI/2;mark.rotation.z=(i%2?.14:-.12);mark.position.set(x,.012,z+dz);this.phaseWetMarks.add(mark);
      }
    });
    this.applyGamePhase(gameState.getGamePhase?.()||'Phase0_1700_FirstArrival');
    void attachRemaster(this.zoneGroup,'room316',root=>{clearDoorways(this,root);return this.install316Details(root);});

    return this;
  }

  /** Every wall of the floor but those of the corridor (Level3FBlockout.js) and of the lift hall. */
  planRooms() {
    const {gf,zoneGroup:root}=this,walls=new PlanWalls(this),tile=gf.materials.floorTile;
    for(const [x1,z1,x2,z2] of [[-10.6,-9.1,-1,3.5],[-1,-2.5,0,3.5]]){
      gf.buildFloor(root,this.walkables,(x1+x2)/2,0,(z1+z2)/2,x2-x1,z2-z1,tile);gf.buildCeiling(root,(x1+x2)/2,3.2,(z1+z2)/2,x2-x1,z2-z1);
    }
    // Library, classroom, foyer. The administrative office brings its own walls.
    walls.rect(-22,-20.5,-1,-9.1);walls.line('z',-1,-9.1,-2.44);walls.line('z',-22,-9.1,3.5);
    walls.line('z',-10.6,-9.1,-.6);walls.line('z',-10.6,3.39,3.61);
    walls.line('z',0,2.3,3.5);
    // South of the corridor, and round the guard post.
    walls.line('x',11.5,0,23.61);for(const x of [3.6,11.5,16])walls.line('z',x,2.6,11.5);walls.line('z',23.5,-1.91,11.5);
    walls.line('x',-1.8,16,23.5);walls.line('x',1.8,16,23.5);walls.cut('x',1.8,ARCHIVE_DOOR_X,1.6);
    walls.build();
    const glazed=glazing(this);glazed('x',3.5,-15.89,-10.71);glazed('z',-10.6,-.6,3.39);
    gf.buildWall(root,this.colliders,-13.3,3.05,3.5,5.18,.3,.22);gf.buildWall(root,this.colliders,-10.6,3.05,1.395,.22,.3,3.99);
    for(const [x,z] of [[-5.8,-6.4],[-5.8,-1.6],[-8,2.5]])gf.buildCeilingLight(root,x,3.15,z,.7,8);
  }

  install316Details(root) {
    const level=this.levelInstance, leaf=level.officeDoorLeaf;
    // The GLB was authored with the door closed. It may already be open on
    // restore or by the time the download completes. Keep the original hitbox.
    leaf.material=new THREE.MeshBasicMaterial({visible:false});
    for(const part of leaf.children)part.visible=false;
    const panel=root.getObjectByName('Door316');
    panel.position.set(0,0,0);
    leaf.add(panel);
    this.wiredPane=panel.getObjectByName('WiredPane316');
    wearDoor316(panel);
    this.threshold=dressOfficeThreshold(panel);
    this.officeGlass=watchedGlass(panel,new THREE.Vector3(OFFICE_316.door,1.63,2.46),Math.PI,'office');
    this.update316Glass();
    root.getObjectByName('Frame316').position.x=OFFICE_316.door;
    for(const part of [...level.doorFrame,...level.deskDetails])part.visible=false;
    // Keep the shared receiver and its current line state when the detailed desk arrives.
    root.getObjectByName('Phone316').visible=false;
    root.updateWorldMatrix(true,true);
    level.dutyLogMesh.attach(root.getObjectByName('Register316'));
    this.zoneGroup.updateMatrixWorld(true);
  }

  update316Glass() {
    if(!this.wiredPane)return;
    const late=gameState.gameTime>='21:17'||gameState.gameTime<'12:00';
    this.wiredPane.material.emissiveIntensity=late ? .16 : 1;
  }

  applyGamePhase(phase,state=gameState) {
    this.currentGamePhase=phase;
    if(this.phaseRedLight)this.phaseRedLight.intensity=0;
    if(this.phaseWetMarks)this.phaseWetMarks.visible=false;
    if(this.phaseWetMarks&&state.getFlag('LI_2117_ENV_DRIFT')===true)this.phaseWetMarks.visible=true;

    if(phase==='Phase0_1700_FirstArrival'){
      return;
    }

    if(phase==='Phase1_1715_AfterArchive'){
      if(Number(state.getFlag('ANNE_STAGE')||0)<2)state.setFlag('ANNE_STAGE',2);
      return;
    }

    if(phase==='Phase2_2040_ElevatorGlitch'){
      this.phaseRedLight.intensity=2.6;
      state.setFlag('ANNE_STAGE',3);
      return;
    }

    if(phase==='Phase3_2117_NightPatrol'){
      this.phaseRedLight.intensity=.55;
      if(this.phaseWetMarks)this.phaseWetMarks.visible=true;
      this.setPatrolFutureEntry();
      if(this.guardSign2117)this.guardSign2117.userData.interactable=true;
      if(this.guardLog2117Visual)this.guardLog2117Visual.visible=true;
      if(this.guardLog2117){
        this.guardLog2117.visible=true;
        this.guardLog2117.userData.interactable=state.getFlag('GUARD_SIGN_EXAMINED')===true;
      }
    }
  }

  setIdentityDutyItemsVisible(visible){
    if(!this.keyMesh)return;
    const show=!!visible&&gameState.getFlag('LOCKER_OPENED')&&!gameState.isTaskComplete('KEY_PICKUP');
    this.keyMesh.visible=show;
    this.keyMesh.userData.interactable=show;
    if(this.keyMesh.userData.targetGroup)this.keyMesh.userData.targetGroup.visible=show;
  }

  open316Door() {
    return this.levelInstance?.open316Door?.() || false;
  }

  markLockerOpen() {
    this.levelInstance?.markLockerOpen?.();
  }

  unlock302() {
    return this.levelInstance?.unlock302?.() || false;
  }

  async refineStorageTrainers() {
    const level=this.levelInstance;
    if(!level?.anneGroup.userData.characterResources)return;
    try {await preloadAnnieAsset();}
    catch(error){console.warn('[art] keeping the 3F training mannequins',error);return;}
    if(this.levelInstance!==level||!level.anneGroup.userData.characterResources)return;
    // Use the live pose: the cart may have moved, or the patrol scene begun, during download.
    const replace=(previous,posture)=>{
      const next=createAnnieArt(previous.parent,{state:'STORAGE_STATIC',posture,contactShadow:posture!=='standing'});
      next.position.copy(previous.position);next.rotation.copy(previous.rotation);
      next.scale.copy(previous.scale);next.visible=previous.visible;
      previous.userData.disposeArt();previous.removeFromParent();
      return next;
    };
    level.anneGroup=replace(level.anneGroup,'standing');
    level.anneHead=level.anneGroup.getObjectByName('Annie_Head');
    level.anneStool=level.anneGroup.getObjectByName('Annie_Stool');
    const patrol=this.patrolAnnie;
    this.patrolAnnie=replace(patrol,'seated');
    this.patrolAnnie.name=patrol.name;
    this.patrolAnnie.userData.storyLocation=patrol.userData.storyLocation;
    this.zoneGroup.updateMatrixWorld(true);
  }

  syncStoryState() {
    this.setGalleryTime?.(gameState.gameTime);
    this.update316Glass();
    const liPatrol=gameState.getFlag('LI_2117_PATROL_ACTIVE')===true;
    const moved=liPatrol||gameState.getFlag('NIGHT_PATROL_RETURN_3F')||gameState.getFlag('B2_EXITED_PERMANENTLY');
    const finalOffice=gameState.getFlag('B2_EXITED_PERMANENTLY')&&(gameState.getFlag('M7_B2_RESOLVED')||gameState.getFlag('HISTORY_PERSONNEL_PROFILES_REVIEWED'));
    const insideHistory=gameState.getFlag('B2_HISTORY_FALLBACK_ACTIVE')&&!finalOffice;
    if(this.levelInstance?.anneGroup)this.levelInstance.anneGroup.visible=!moved;
    if(this.levelInstance?.anneHit){
      this.levelInstance.anneHit.visible=!moved;
      this.levelInstance.anneHit.userData.interactable=!moved;
    }
    if(this.patrolAnnie){
      this.patrolAnnie.visible=!!moved;
      const position=liPatrol?[20.05,0,1.02]:finalOffice?[5.6,0,8.9]:insideHistory?[19.2,0,9.9]:[20.1,0,1.02];
      this.patrolAnnie.position.set(...position);
      this.patrolAnnie.rotation.y=Math.PI;
      this.patrolAnnie.userData.storyLocation=liPatrol?'PATROL_CHECKPOINT_SEATED':finalOffice?'316':insideHistory?'HISTORY_INSIDE':'HISTORY_ENTRANCE';
    }
  }

  setPatrolFutureEntry() {
    if(this.patrolContext && !this.patrolFutureStamped)this.drawPatrolRegister(true);
  }

  drawPatrolRegister(stamped) {
    const ctx=this.patrolContext;
    ctx.fillStyle='#ece2cb';ctx.fillRect(0,0,560,480);
    ctx.fillStyle='#1e4546';ctx.fillRect(0,0,560,106);
    ctx.fillStyle='#fbf1d8';ctx.font='bold 44px sans-serif';ctx.fillText('夜間警衛查哨點',27,68);
    ctx.fillStyle='#6d6d59';ctx.font='23px sans-serif';ctx.fillText('東廊　／　備援鑰匙借用',28,153);
    ctx.fillStyle='#a69c80';
    for(let y=182;y<=405;y+=74)ctx.fillRect(26,y,508,2);
    ctx.fillRect(155,182,2,222);
    ctx.fillStyle='#2c504d';ctx.font='bold 30px monospace';ctx.fillText('17:00',34,232);
    ctx.font='30px sans-serif';ctx.fillText('三樓交接巡查',175,232);
    if(stamped){
      ctx.strokeStyle='#954c40';ctx.lineWidth=3;ctx.strokeRect(31,267,466,52);
      ctx.fillStyle='#934b40';ctx.font='bold 30px sans-serif';ctx.fillText('21:17　 三樓巡查完成',44,303);
    }
    ctx.fillStyle='#746e5b';ctx.font='22px sans-serif';ctx.fillText('總務室留存聯　・　歸還請掛回原鉤',28,449);
    this.patrolFutureStamped=stamped;
    this.patrolTexture.needsUpdate=true;
  }

  syncHorrorState() {
    if(gameState.getFlag('GUARD_FUTURE_ENTRY'))this.setPatrolFutureEntry();
  }

  isAnneObject(obj) {
    const anne=this.levelInstance?.anneGroup;
    for(let p=obj;p;p=p.parent)if(p===anne)return true;
    return false;
  }

  isAnneVisibleToPlayer(camera) {
    const anne=this.levelInstance?.anneGroup;
    if(!anne)return false;
    camera.updateMatrixWorld(true);
    anne.updateWorldMatrix(true,true);

    const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const frustum=new THREE.Frustum().setFromProjectionMatrix(vp);
    const bounds=new THREE.Box3().setFromObject(anne);
    if(!frustum.intersectsBox(bounds))return false;

    const cameraPos=new THREE.Vector3();camera.getWorldPosition(cameraPos);
    const targets=[bounds.getCenter(new THREE.Vector3())];
    if(this.levelInstance.anneHead){
      const headPos=new THREE.Vector3();this.levelInstance.anneHead.getWorldPosition(headPos);targets.push(headPos);
    }

    this._anneRaycaster??=new THREE.Raycaster();
    for(const target of targets){
      const delta=target.clone().sub(cameraPos),distance=delta.length();
      if(distance<.001)continue;
      this._anneRaycaster.set(cameraPos,delta.normalize());
      this._anneRaycaster.far=distance-.04;
      const hits=this._anneRaycaster.intersectObjects(this.scene.children,true);
      const blocker=hits.find(hit=>{
        if(this.isAnneObject(hit.object))return false;
        const mat=hit.object?.material;
        if(mat?.transparent&&Number(mat.opacity)<=.08)return false;
        if(hit.object?.visible===false)return false;
        return true;
      });
      if(!blocker)return true;
    }
    return false;
  }

  whenNearArt(x,load){this.wingArt.push({x,load});}

  update(camera,delta=0) {
    if(!camera)return;
    // Prepare each print as the player enters its wing, before it is legible.
    for(let i=this.wingArt.length-1;i>=0;i--){
      if(Math.abs(camera.position.x-this.wingArt[i].x)<12)this.wingArt.splice(i,1)[0].load();
    }
    if(!this.levelInstance?.anneGroup)return;
    this.threshold?.(camera,delta,this.levelInstance.officeDoorOpen);
    const p=camera.position;
    const [x1,z1,x2,z2]=STORE_3F,insideStorage=p.x>x1&&p.x<x2&&p.z>z1&&p.z<z2;
    if(insideStorage&&!this.insideStorage){
      const visits=Math.min(3,Number(gameState.getFlag('STORAGE_ANNE_VISIT_COUNT')||0)+1);
      gameState.setFlag('STORAGE_ANNE_VISIT_COUNT',visits);
      this.levelInstance.setAnneStage(Math.min(visits-1,2));
    }
    this.insideStorage=insideStorage;
    this.syncStoryState();
  }

  updateElevatorLight(isReady) {
    if (this.levelInstance) {
      this.levelInstance.updateElevatorLight(isReady);
    }
  }

  cleanup() {
    if (this.zoneGroup) {
      this.scene.remove(this.zoneGroup);
      disposeZoneArt(this.zoneGroup);
    }
    this.levelInstance = null;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
  }
}
