// SecondCampus1F.js - ground floor of the second campus: lift hall and one wide entrance hall with the guard's desk; in its
// north wall the doors of the court and of the landing on the hillside. The rooms round them are in art/ (WingRooms, Salon, ActivityRooms, SecondRooms).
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
import {HALL} from '../../art/SecondRooms.js';

/** The slope before the way out was drawn with its path to the west. It is turned over, so that the path leads away from
    the house. */
const OUT=HALL.out,SLOPE=72+OUT;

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
    // 1. ENTRANCE HALL, from the shuttle room to the laundry
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, 77.25, 0, -3, 22.5, 10, this.gf.materials.floorTile);
    this.gf.buildCeiling(this.zoneGroup, 77.25, 3.2, -2.95, 22.5, 9.9);

    // Interior walls
    for(const [x,w] of [[68.2,4.4],[81,14.8]])this.gf.buildWall(this.zoneGroup,this.colliders,x,1.6,2,w,3.2,.4); // towards the lifts and the salon
    this.gf.buildWall(this.zoneGroup, this.colliders, 66.0, 1.6, -3.0, 0.4, 3.2, 10.0); // West wall

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: 72.0,
      y: 2.65,
      z: -2.0,
      ceilingY: 3.2,
      rotationY: 0,
      text: '↑　運動場　　警衛台・洗衣房　→', reverseText: '↑　電梯・理髮部'
    });
    // Across the way to the laundry, for whoever comes from the desk and for whoever goes back.
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:80.6,y:2.65,z:-3.2,ceilingY:3.2,rotationY:-Math.PI/2,text:'←　山側平台　　↑　洗衣房',reverseText:'←　電梯・理髮部　　↑　候車室'});

    // Towards the court and the laundry a thin wall: those rooms bring their own and are not always drawn. The same goes for
    // the side of the court that is seen from the landing. Their doors are cut when they are built.
    this.gf.buildWall(this.zoneGroup,this.colliders,72.11,1.6,HALL.z1-.055,12.22,3.2,.11);
    this.gf.buildWall(this.zoneGroup,this.colliders,HALL.x2+.055,1.6,-2.91,.11,3.2,10.22);
    this.gf.buildWall(this.zoneGroup,null,78.275,2.5,-15.1,.11,5,14.1);
    // The way out, a door of glass in the north wall: one looks over the landing to the hills.
    {
      const {x2,z1,out}=HALL,m=this.gf.materials,wide=1.8,z=z1-.11,side=wide/2+.1;
      for(const [a,b] of [[78.22,out-side],[out+side,x2+.33]])this.gf.buildWall(this.zoneGroup,this.colliders,(a+b)/2,1.6,z,b-a,3.2,.22);
      const door=new AccessDoor(this,{id:'SECOND_1F_HILLSIDE',x:out,z,width:wide,title:'山側平台',material:m.glass,readers:true,readerSide:1,readerInset:.02,signSide:1});
      for(const leaf of door.leaves){
        for(const e of [-1,1])solid(leaf,m.metal,[e*(wide/4-.04),0,0],[.08,2.35,.104]);
        for(const [y,h] of [[1.135,.08],[-.18,.06],[-1.065,.22]])solid(leaf,m.metal,[0,y,0],[wide/2-.10,h,.102]);
      }
    }

    // ==========================================
    // 2. COVERED OUTDOOR CONCRETE LANDING, between the court and the corner of the house
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, OUT, 0, -11.1, 10.2, 6.2, this.gf.materials.pathGravel);
    this.gf.buildCeiling(this.zoneGroup, OUT, 3.2, -11.1, 10.2, 6.2, this.gf.materials.wallDark);
    for(const x of [-4.4,4.6])this.gf.buildWall(this.zoneGroup,this.colliders,OUT+x,1.6,-13.8,.5,3.2,.5,this.gf.materials.metal);
    this.gf.buildWall(this.zoneGroup,this.colliders,OUT+5,.5,-11.1,.2,1,6.2,this.gf.materials.metal);
    // Steps down to the hillside path
    for(let s=0;s<3;s++)this.gf.buildFloor(this.zoneGroup,this.walkables,OUT,-s*.15,-14.7-s*.9,8,1,this.gf.materials.pathGravel);

    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: 85.4,
      y: 2.2,
      z: HALL.z1+.02,
      rotationY: 0,
      code: 'EXIT',
      title: '山側環山步道出口',
      subtitle: '夜間上鎖',
      header: '青嶺醫療中心 ｜ 第二院區'
    });

    for(const [x,z] of [[72,-4],[77.6,-4.6],[83.3,-4.6],[77.6,-.4],[84.6,-.4]])this.gf.buildCeilingLight(this.zoneGroup,x,3.15,z);

    const art=artRoot(this.zoneGroup,'SecondCampus1F');
    // Nothing of the slope may lie where the court stands, x 60 to 78, and nothing behind the hall.
    const slope=new THREE.Group();slope.name='SecondCampus1F_Slope';buildHillsidePreview(slope,{clear:[SLOPE-80,-28,SLOPE-54,-9]});slope.scale.x=-1;slope.position.x=SLOPE;art.add(slope);
    buildFarShore(this.zoneGroup,'second_campus_1f',{bare:true});
    solid(art, this.gf.materials.doorWood, [74, .55, -4.5], [2.6, 1.1, .8]);
    solid(art, this.gf.materials.floorWood, [74, 1.14, -4.5], [2.7, .08, .9]);
    dressHillsideGuard(this,art);
    // Security CCTV multi-view monitor facing inward
    monitor(art, this.gf.materials, 74, 1.18, -4.5, Math.PI).name='Second1F_DeskCCTV';
    buildDeskCluster(art,this.gf.materials,{x:74,z:-5.2,yaw:Math.PI,chairs:1,name:'Second1F_GuardWorkstation'});
    buildSupplyCabinet(art,this,{x:75.75,z:-7.54,name:'Second1F_GuardStorage'});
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

    // Along the west wall, clear of the shuttle room's door.
    asset(art,'bench',[66.52,0,-.35],[1,1,1],Math.PI/2);
    asset(art,'plant',[67.3,0,1]);
    // A grating to wipe one's feet on, and the lamp over the door outside.
    solid(art,this.gf.materials.metal,[OUT,.02,-7.25],[1.5,.04,.7]);
    solid(art,this.gf.materials.metal,[OUT,2.72,-8.10],[.42,.18,.12]);
    solid(art,this.gf.materials.lightWarm,[OUT,2.70,-8.18],[.34,.11,.045]);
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
