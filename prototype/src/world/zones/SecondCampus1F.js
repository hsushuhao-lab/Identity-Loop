// SecondCampus1F.js - ground floor of the second campus: lift hall and guard's hall, a corridor behind it with the way out
// to the hillside at its east end. The rooms round them are in art/ (WingRooms, Salon, ActivityRooms, SecondRooms).
import * as THREE from 'three';
import { applyAlbumCover } from '../../art/SharedMediaArt.js';
import { buildHillsidePreview } from '../../art/LandscapeArt.js';
import { buildFarShore } from '../../art/CampusBackdrop.js';
import { artRoot, solid, asset, monitor, wallTrim } from '../../art/ArtDetails.js';
import { dressHillsideGuard } from '../../art/ReceptionEmergencyDecor.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import {buildDeskCluster,buildSupplyCabinet} from '../../art/ClinicalDressing.js';
import {PASSAGE} from '../../art/SecondRooms.js';

/** The way out lies behind the laundry: the slope before it was drawn in front of the hall, with its path to the west. It
    is turned over, so that the path leads away from the house. */
const OUT=82.2,SLOPE=72+OUT;

export class SecondCampus1F {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'SecondCampus1F_Zone';
  }

  build() {
    this.scene.add(this.zoneGroup);

    // ==========================================
    // 1. 1F INTERIOR LOBBY / STAIRWELL VESTIBULE (x: 66 to 78, z: -8 to 2)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, 72, 0, -3, 12, 10, this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup, 72, 3.2, -3, 12, 10);

    // Interior walls
    for(const x of [68.2,75.8])this.gf.buildWall(this.zoneGroup,this.colliders,x,1.6,2,4.4,3.2,.4);  // North wall
    this.gf.buildWall(this.zoneGroup, this.colliders, 66.0, 1.6, -3.0, 0.4, 3.2, 10.0); // West wall
    this.gf.buildWall(this.zoneGroup, this.colliders, 78.0, 1.6, -3.0, 0.4, 3.2, 10.0); // East wall

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: 72.0,
      y: 2.65,
      z: -2.0,
      ceilingY: 3.2,
      rotationY: 0,
      text: '↑　運動場・山側出口　　警衛台　→', reverseText: '↑　電梯・理髮部'
    });

    // Behind the hall a corridor runs along the court (SecondRooms.js opens the wall between them). At its east end is
    // the way out, at its west end a door for the plant.
    {
      const {x1,x2,z1,z2}=PASSAGE,m=this.gf.materials,cx=(x1+x2)/2,cz=(z1+z2)/2,mid=(z1+z2-.2)/2;
      this.gf.buildWall(this.zoneGroup,this.colliders,cx,1.6,z2,x2-x1+.4,3.2,.4);
      this.gf.buildFloor(this.zoneGroup,this.walkables,cx+.1,0,cz,x2-x1+.2,z2-z1,m.floorTile);this.gf.buildCeiling(this.zoneGroup,cx,3.2,cz,x2-x1,z2-z1);
      this.gf.buildWall(this.zoneGroup,this.colliders,x1,1.6,cz,.4,3.2,z2-z1);
      const wide=1.5,side=(z2-.2-z1-wide-.2)/2;for(const e of [-1,1])this.gf.buildWall(this.zoneGroup,this.colliders,x2,1.6,mid+e*(wide/2+.1+side/2),.4,3.2,side);
      new AccessDoor(this,{id:'SECOND_1F_HILLSIDE',x:x2,z:mid,yaw:Math.PI/2,width:wide,title:'山側封閉門',material:m.metal,readers:true,readerSide:-1,readerInset:.10,signSide:-1});
      for(const x of [69,75])this.gf.buildCeilingLight(this.zoneGroup,x,3.15,cz,.7,6);
    }

    // ==========================================
    // 2. COVERED OUTDOOR CONCRETE LANDING, north of the laundry
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, OUT, 0, -11.2, 8, 6, this.gf.materials.pathGravel);
    this.gf.buildCeiling(this.zoneGroup, OUT, 3.2, -11.2, 8, 6, this.gf.materials.wallDark);
    for(const x of [-3.3,3.5])this.gf.buildWall(this.zoneGroup,this.colliders,OUT+x,1.6,-13.8,.5,3.2,.5,this.gf.materials.metal);
    this.gf.buildWall(this.zoneGroup,this.colliders,OUT+4.2,.5,-11.2,.2,1,6,this.gf.materials.metal);
    // Steps down to the hillside path
    for(let s=0;s<3;s++)this.gf.buildFloor(this.zoneGroup,this.walkables,OUT,-s*.15,-14.7-s*.9,6,1,this.gf.materials.pathGravel);

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 76.6,
      y: 2.35,
      z: PASSAGE.z1+.03,
      rotationY: 0,
      code: 'EXIT',
      title: '山側環山步道出口',
      subtitle: '夜間上鎖',
      header: '青嶺醫療中心 ｜ 第二院區'
    });

    this.gf.buildCeilingLight(this.zoneGroup, 72, 3.15, -4.0);

    const art=artRoot(this.zoneGroup,'SecondCampus1F');
    // Nothing of the slope may lie where the court stands, x 60 to 78.
    const slope=new THREE.Group();slope.name='SecondCampus1F_Slope';buildHillsidePreview(slope,{clear:[SLOPE-78.8,-24,SLOPE-59,-9]});slope.scale.x=-1;slope.position.x=SLOPE;art.add(slope);
    buildFarShore(this.zoneGroup,[OUT,4,-11],-.9);
    solid(art, this.gf.materials.doorWood, [74, .55, -4.5], [2.6, 1.1, .8]);
    solid(art, this.gf.materials.floorWood, [74, 1.14, -4.5], [2.7, .08, .9]);
    dressHillsideGuard(this,art);
    // Security CCTV multi-view monitor facing inward
    monitor(art, this.gf.materials, 74, 1.18, -4.5, Math.PI).name='Second1F_DeskCCTV';
    buildDeskCluster(art,this.gf.materials,{x:74,z:-5.2,yaw:Math.PI,chairs:1,name:'Second1F_GuardWorkstation'});
    buildSupplyCabinet(art,this,{x:76.6,z:-6.6,yaw:-Math.PI/2,name:'Second1F_GuardStorage'});
    // Guard logbook and security transceiver.
    // These are real Identy Loop scene props so Zhang's clue is found by looking
    // at the guard desk, not by interacting with a floating route marker.
    const guardLogbook=solid(art, this.gf.materials.doorWood, [75, 1.20, -4.5], [0.35, 0.04, 0.28]);
    guardLogbook.name='Second1F_IdentityGuardLogbook';
    guardLogbook.userData={
      interactable:true,
      id:'IDENTITY_SECOND_GUARD_LOGBOOK',
      type:'archive_document',
      label:'翻閱警衛訪客簿',
      documentTitle:'第二院區 1F｜訪客簿',
      pages:[
        '訪客登記。日期那一欄磨掉了。\n\n15:10　器材保養，兩位。借識別牌兩張。\n15:45　離開。識別牌收回兩張。\n16:05　探病，一位。病房的人下來帶。\n\n姓名欄整排貼了遮條。字從紙背浮出來，是反的，一個也讀不出來。',
        '背面是警衛自己寫的規矩。\n\n「識別牌借出去寫一次，收回來再寫一次。不要一起寫。」\n「從大廳走過去的人，不一定有走到病房。」\n「監視器上看不清楚的，不要替他填名字。」\n\n最後一條底下畫了兩道線，第二道把紙劃破了。',
        '最後一頁只有一行：\n\n「01:15　兩個人從二樓過橋，往一院。這本是一樓的，寫在二樓那一本。」\n\n底下補了一句：「二樓那本，姓名也是空的。」'
      ]
    };
    const coverCanvas=document.createElement('canvas');coverCanvas.width=512;coverCanvas.height=384;
    const coverContext=coverCanvas.getContext('2d');coverContext.fillStyle='#e5dfc9';coverContext.fillRect(0,0,512,384);
    coverContext.strokeStyle='#435b4f';coverContext.lineWidth=8;coverContext.strokeRect(16,16,480,352);
    coverContext.fillStyle='#33483c';coverContext.font='bold 72px sans-serif';coverContext.fillText('訪客簿',132,175);
    coverContext.font='30px sans-serif';coverContext.fillText('第二院區｜登記・離院',91,255);
    const coverMap=new THREE.CanvasTexture(coverCanvas);coverMap.colorSpace=THREE.SRGBColorSpace;
    const cover=new THREE.Mesh(new THREE.PlaneGeometry(.32,.25),new THREE.MeshStandardMaterial({map:coverMap,roughness:.94}));
    cover.name='VisitorLogbook_Cover';cover.rotation.x=-Math.PI/2;cover.position.y=.021;guardLogbook.add(cover);
    this.interactables.push(guardLogbook);

    // Zhang route: an old photo album must be inspected before the coffee/CCTV clue.
    // It is a real desk prop and opens through the archive-document UI.
    const photoAlbum=solid(art,this.gf.materials.doorWood,[73.45,1.2025,-4.48],[.46,.045,.34]);
    photoAlbum.name='Second1F_GuardPhotoAlbum';
    photoAlbum.userData={
      interactable:true,
      id:'SECOND_GUARD_PHOTO_ALBUM',
      type:'archive_document',
      label:'翻閱：警衛台舊相簿',
      documentTitle:'第二院區 1F｜警衛台舊相簿',
      pages:[
        '夜班隨手拍的。警衛桌、天橋的門、電話、保溫壺。大部分沒有寫日期。',
        '有幾張一直拍到同一個穿白袍的人，袖子捲著，手裡一杯黑咖啡。臉每次都剛好被擋住。玻璃、門框、相紙的邊。',
        '最後一頁夾著便條：「監視器上又多一個人的話，先去二樓看桌上那台。牆上的不要信。」'
      ]
    };
    this.interactables.push(photoAlbum);
    if(typeof document!=='undefined')applyAlbumCover(photoAlbum);

    const coffee=new THREE.Group();
    coffee.name='Second1F_IdentityBlackCoffee';
    coffee.position.set(74.45,1.18,-4.42);
    const cup=new THREE.Mesh(
      new THREE.CylinderGeometry(.075,.065,.15,20),
      new THREE.MeshStandardMaterial({color:0xeee8dc,roughness:.72})
    );
    cup.position.y=.075;
    coffee.add(cup);
    const coffeeSurface=new THREE.Mesh(
      new THREE.CircleGeometry(.058,20),
      new THREE.MeshStandardMaterial({color:0x21120b,roughness:.5})
    );
    coffeeSurface.rotation.x=-Math.PI/2;
    coffeeSurface.position.y=.153;
    coffee.add(coffeeSurface);
    const handle=new THREE.Mesh(
      new THREE.TorusGeometry(.047,.012,8,18,Math.PI*1.45),
      new THREE.MeshStandardMaterial({color:0xeee8dc,roughness:.72})
    );
    handle.rotation.x=Math.PI/2;
    handle.rotation.z=-.35;
    handle.position.set(.075,.085,0);
    coffee.add(handle);
    coffee.userData={
      interactable:true,
      id:'IDENTITY_SECOND_GUARD_COFFEE',
      type:'identity_guard_coffee',
      label:'查看警衛桌上的黑咖啡'
    };
    art.add(coffee);
    this.interactables.push(coffee);

    solid(art, this.gf.materials.metal, [73.2, 1.25, -4.5], [0.08, 0.22, 0.08]);
    CollisionFactory.addBox(this.colliders, 74, .6, -4.5, 2.7, 1.2, .9);
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:74,y:.73,z:-4.02,rotationY:0,code:'SEC-1',title:'1F 警衛駐守台',subtitle:'過橋、進出都要登記',header:'青嶺醫療中心 ｜ 第二院區'});

    // Along the west wall, clear of the shuttle room's door. (It used to stand before the laundry.)
    asset(art,'bench',[66.52,0,-.35],[1,1,1],Math.PI/2);
    asset(art,'plant',[67.3,0,1]);
    // A grating to wipe one's feet on, and the lamp over the door outside.
    solid(art,this.gf.materials.metal,[77.35,.02,-9.15],[.6,.04,1.3]);
    solid(art,this.gf.materials.metal,[78.26,2.7,-9.15],[.12,.18,.42]);
    solid(art,this.gf.materials.lightWarm,[78.34,2.68,-9.15],[.045,.11,.34]);
    wallTrim(this.zoneGroup,this.gf.materials);
    return this;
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
