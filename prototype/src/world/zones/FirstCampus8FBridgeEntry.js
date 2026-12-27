import {clearDoorways} from '../shared/FloorWings.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import {updateArchivePrint} from '../../art/ArtPass2Assets.js';
// FirstCampus8FBridgeEntry.js - Milestone M6: First Campus 8F Skybridge Transition Vestibule
import * as THREE from 'three';
import { worldNarrative } from '../../story/IdentityPrivacy.js';
import { artRoot, solid, asset, wallTrim } from '../../art/ArtDetails.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { Doorway } from '../shared/Doorway.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { FLOOR_CORNERS, SKELETON, corridorPlan, glassBox } from '../shared/FloorSkeleton.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
import { gameState } from '../../core/GameState.js';

/** The group photograph: the end wall of the long gallery, seen down its whole length. */
export const PHOTO_AT=Object.freeze([-18.86,1.62,-8.8]);

export class FirstCampus8FBridgeEntry {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'FirstCampus8F_Zone';
  }

  build() {
    this.scene.add(this.zoneGroup);

    // ==========================================
    // 1. THE PLAN OF EVERY FLOOR (FloorSkeleton.js): cross corridor, corridor round the glass exhibition room.
    //    The bridge leaves on the east side; the long gallery is the north side, the photograph at its end.
    // ==========================================
    const at=FLOOR_CORNERS.first_campus_8f,[ox,oz]=at;
    const walls=corridorPlan(this,{at,hollow:true,lobby:[-8,8],west:[-16.11,2]});walls.line('z',ox+8,oz-.11,oz+2);
    walls.cut('z',ox+7,0,3.6);
    // Behind the exhibition room stands a wall, so that pictures can hang on both its sides.
    walls.line('x',oz+SKELETON.box[1],ox+SKELETON.box[0]-.08,ox+SKELETON.box[2]+.08);
    walls.build();
    glassBox(this,{at,gaps:{south:[-1.2,1.2]},solid:['north']});
    this.planOrigin=ox;this.vestibulePoint=[ox,1.7,oz+1];
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:ox+5.8,y:2.72,z:oz-.9,ceilingY:3.2,width:2.0,height:.44,rotationY:0,text:'跨院天橋　｜　院史長廊',reverseText:'電梯　｜　空中花園'});
    for(const [x,z] of [[0,1],[0,-12.3],[-6.3,-4],[5.8,-4]])this.gf.buildCeilingLight(this.zoneGroup,ox+x,3.15,oz+z,.7,8);

    // ==========================================
    // 2. ENCLOSED BRIDGE VESTIBULE (x: -4 to 0, z: -2.0 to 2.0)
    // ==========================================
    this.gf.buildFloor(this.zoneGroup, this.walkables, -2, 0, 0, 4, 4, this.gf.materials.floor);
    this.gf.buildCeiling(this.zoneGroup, -2, 3.2, 0, 4, 4);

    // North and south side walls
    this.gf.buildWall(this.zoneGroup, this.colliders, -2, 1.6, 2.0, 4, 3.2, 0.4);
    this.gf.buildWall(this.zoneGroup, this.colliders, -2, 1.6, -2.0, 4, 3.2, 0.4);

    // Handrails
    this.gf.buildHandrail(this.zoneGroup, null, -2, 1.05, 1.78, 4.0);
    this.gf.buildHandrail(this.zoneGroup, null, -2, 1.05, -1.78, 4.0);

    // ==========================================
    // 3. FIRE DOOR SEPARATION & BRIDGE THRESHOLD (x = 0)
    // ==========================================
    // Partition wall returns
    this.gf.buildWall(this.zoneGroup, this.colliders, 0, 1.6, 1.6, 0.4, 3.2, 0.8);
    this.gf.buildWall(this.zoneGroup, this.colliders, 0, 1.6, -1.6, 0.4, 3.2, 0.8);

    // Fire door opening (width 2.4m, magnetic open plates)
    Doorway.build({
      scene: this.zoneGroup,
      colliders: this.colliders,
      x: 0,
      y: 0,
      z: 0,
      width: 2.4,
      height: 2.4,
      wallHeight: 3.2,
      wallThickness: 0.4,
      isAlongX: false,
      isOpen: true,
      frameMaterial: this.gf.materials.metal
    });

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: -1.0,
      y: 2.931,
      height: .355,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2,
      text: '跨院天橋・第二院區 ▶'
    });

    // Gallery introductory exhibition plaque
    SignAnchor.buildWallPlaque({
      scene: this.zoneGroup,
      x: -3.5,
      y: 1.8,
      z: 1.78,
      rotationY: Math.PI,
      width: 1.1,
      height: 0.55,
      code: '8F',
      title: '跨院天橋',
      subtitle: '過橋請登記姓名',
      header: '青嶺醫療中心 ｜ 往第二院區'
    });

    // Archival vintage B&W portraits on vestibule walls
    let portraitIndex=0;
    const buildPortrait = (x, y, z, rotY, title, role, period) => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 320;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#181714'; ctx.fillRect(0, 0, 256, 320);
      const rad = ctx.createRadialGradient(128, 120, 30, 128, 120, 110);
      rad.addColorStop(0, '#5a574f'); rad.addColorStop(0.7, '#383630'); rad.addColorStop(1, '#151412');
      ctx.fillStyle = rad; ctx.fillRect(16, 16, 224, 210);
      ctx.fillStyle = '#1c1b18'; ctx.beginPath(); ctx.arc(128, 95, 34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(128, 185, 65, 48, 0, 0, Math.PI, true); ctx.fill();
      ctx.strokeStyle = '#827f72'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(114, 130); ctx.lineTo(128, 158); ctx.lineTo(142, 130); ctx.stroke();
      ctx.fillStyle = '#0f0e0c'; ctx.fillRect(16, 236, 224, 68);
      ctx.strokeStyle = '#7c6d48'; ctx.lineWidth = 1.8; ctx.strokeRect(18, 238, 220, 64);
      ctx.fillStyle = '#cfc29f'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(worldNarrative(title), 128, 260);
      ctx.font = '12px sans-serif'; ctx.fillStyle = '#99917d';
      ctx.fillText(role, 128, 277); ctx.fillText(period, 128, 292);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      updateArchivePrint(tex,[0,1,6,8][portraitIndex++],this.zoneGroup);
      const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.92, 0.04), new THREE.MeshStandardMaterial({ color: 0x2b1c11, roughness: 0.7 }));
      frame.position.z = -0.026; grp.add(frame);
      const print=new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), new THREE.MeshBasicMaterial({ map: tex }));
      print.name='VestibulePortrait_'+portraitIndex;
      grp.add(print);
      this.zoneGroup.add(grp);
    };

    // Four faces from that night's shift, their names scraped off like the plates next door
    for(const [x,z,turn] of [[-2,1.78,Math.PI],[-.8,1.78,Math.PI],[-2,-1.78,0],[-.8,-1.78,0]])
      buildPortrait(x, 1.75, z, turn, '夜班人員', '姓名已刮去', '1998.10');

    // Heritage vitrine display case with historical records
    const vitrineBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.45), this.gf.materials.wallDark);
    vitrineBase.position.set(-2.0, 0.4, 1.55);
    this.zoneGroup.add(vitrineBase);
    const vitrineGlass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.5, 0.42), this.gf.materials.glass);
    vitrineGlass.position.set(-2.0, 1.05, 1.55);
    vitrineGlass.userData={interactable:true,id:'HERITAGE_CAMERA_8F',type:'archive_document',
      label:'閱讀院史攝影器材借用卡',documentTitle:'院史攝影室・器材借用卡',
      pages:['三十五毫米相機一部，底片兩卷。用途寫著「夜班合照」。借用人那一格，紙面被橡皮擦磨得起了毛。',
        '背面有一行鉛筆字。\n\n「最後一格留給拍照的人。」\n\n旁邊那條試印紙排著四格。前三格拍的都是同一群人。第四格，只有黑。']};
    this.zoneGroup.add(vitrineGlass);
    this.interactables.push(vitrineGlass);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(-2.51,0,1.325),new THREE.Vector3(-1.49,1.3,1.775)));

    this.gf.buildCeilingLight(this.zoneGroup, -2, 3.15, 0);

    const art=artRoot(this.zoneGroup,'BridgeEntry');
    buildCampusBackdrop(art);
    solid(art,this.gf.materials.floorTile,[10,-.08,0],[20,.16,4]);
    solid(art,this.gf.materials.ceiling,[10,3.2,0],[20,.16,4]);
    for(const z of [-2,2]) {
      solid(art,this.gf.materials.wall,[10,.45,z],[20,.9,.35]).userData.wallpaper=true;
      solid(art,this.gf.materials.wall,[10,2.95,z],[20,.5,.35]).userData.wallpaper=true;
      solid(art,this.gf.materials.glass,[10,1.8,z],[20,1.8,.025]);
      for(let x=0;x<=20;x+=5)solid(art,this.gf.materials.metal,[x,1.8,z],[.2,1.8,.35]);
    }
    solid(art,this.gf.materials.wall,[20,1.6,0],[.3,3.2,4]).userData.wallpaper=true;
    for(const x of [5,12,18])solid(art,this.gf.materials.lightWarm,[x,3.10,0],[1.2,.04,.35]);
    // Keep the 8F transfer lobby and bridge approach clear of loose seating/furniture.
    asset(art,'plant',[-4.55,0,-11.95]);

    // Identy Loop: Zhou's opening clue is a real wall-mounted archival group photo
    // at the far end of the long gallery. The photographer remains outside the frame.
    const canLoadIdentityImage=typeof document!=='undefined'&&typeof document.createElementNS==='function';
    const historyTexture=canLoadIdentityImage
      ? new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL || './'}assets/identity-v03/history-group.webp`)
      : null;
    if(historyTexture)historyTexture.colorSpace=THREE.SRGBColorSpace;
    const historyFrame=new THREE.Group();
    historyFrame.name='IdentityHistoryGroupPhoto_Frame';
    historyFrame.position.set(...PHOTO_AT);
    historyFrame.rotation.y=Math.PI/2;
    const historyBacking=new THREE.Mesh(
      new THREE.BoxGeometry(2.62,1.82,.055),
      new THREE.MeshStandardMaterial({color:0x2a2118,roughness:.78})
    );
    historyFrame.add(historyBacking);
    const historyPhoto=new THREE.Mesh(
      new THREE.PlaneGeometry(2.48,1.65),
      historyTexture
        ? new THREE.MeshBasicMaterial({map:historyTexture,toneMapped:false})
        : new THREE.MeshBasicMaterial({color:0x5e594e})
    );
    historyPhoto.position.z=.031;
    historyPhoto.name='IdentityHistoryGroupPhoto';
    historyPhoto.userData={
      interactable:true,
      id:'IDENTITY_HISTORY_GROUP_PHOTO',
      type:'identity_photo',
      label:'查看院史長廊大型合照'
    };
    historyFrame.add(historyPhoto);
    this.zoneGroup.add(historyFrame);
    this.interactables.push(historyPhoto);
    const oldBridgeDoor=this.zoneGroup.getObjectByName('Doorway_0_0');
    for(const leaf of oldBridgeDoor.children)if(leaf.geometry?.parameters.height===2.35||leaf.geometry?.parameters.height===2.45)leaf.visible=false;
    const gate=new AccessDoor(this,{id:'BRIDGE_ACCESS',x:0,z:0,yaw:Math.PI/2,width:2.4,title:'天橋感應門',portal:'bridge_from_first',portalFace:-1,signDepth:.209,signY:2.55});
    wallTrim(this.zoneGroup,this.gf.materials);
    void attachRemaster(this.zoneGroup,'gallery8',root=>{
      // The gate can open before the transfer ends. Mount each leaf locally.
      for(const [i,name] of ['GateLeft8','GateRight8'].entries()){
        const panel=root.getObjectByName(name);
        panel.position.set(0,0,0);panel.rotation.y=Math.PI;
        gate.leaves[i].add(panel);
      }
      // The frame, its lamps and its plate were made for the place the photograph had before.
      root.getObjectByName('Heritage8').position.add(new THREE.Vector3(PHOTO_AT[0]+11.77,0,PHOTO_AT[2]));
      vitrineBase.visible=false;
      gate.root.getObjectByName('Plaque__天橋感應門').visible=false;
      vitrineGlass.material=new THREE.MeshBasicMaterial({visible:false});
      root.updateWorldMatrix(true,true);
      // One of the two side panels hung where the exhibition room's door is now.
      clearDoorways(this,root);
      this.lens=root.getObjectByName('Lens8');
      vitrineGlass.attach(root.getObjectByName('Vitrine8'));
      this.update();
      this.zoneGroup.updateMatrixWorld(true);
    });
    return this;
  }

  update(){
    if(!this.lens||this.lensTime===gameState.gameTime)return;
    this.lensTime=gameState.gameTime;
    const afterHours=this.lensTime>='21:17'||this.lensTime<'12:00';
    this.lens.material.emissive.setHex(afterHours?0xff2112:0x77998c);
    this.lens.material.emissiveIntensity=afterHours?2.5:1;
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
