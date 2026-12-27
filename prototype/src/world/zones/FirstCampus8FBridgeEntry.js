import {clearDoorways} from '../shared/FloorWings.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import {updateArchivePrint} from '../../art/ArtPass2Assets.js';
// FirstCampus8FBridgeEntry.js - Milestone M6: First campus, eighth floor: lift hall, gallery, the way to the sky bridge
import * as THREE from 'three';
import { worldNarrative } from '../../story/IdentityPrivacy.js';
import { artRoot, solid, asset, wallTrim } from '../../art/ArtDetails.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { FLOOR_CORNERS, OUTLINE, SKELETON, corridorPlan } from '../shared/FloorSkeleton.js';
import { GALLERY, PASSAGE, PHOTO_AT } from '../shared/GalleryPlan.js';
import { foldNotes } from '../../art/GalleryHall.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
import { gameState } from '../../core/GameState.js';

export { PHOTO_AT };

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
    // 1. THE PLAN OF EVERY FLOOR (FloorSkeleton.js). The old hall takes the west side, from the lifts to the last wall;
    //    its door is opposite the lifts. Beside it, where the corridor of the ward runs, the gallery leads to the
    //    photograph on its end wall; half way the passage to the bridge goes off to the east. Museum and garden lie left and right of the lift hall.
    // ==========================================
    const at=FLOOR_CORNERS.first_campus_8f,[ox,oz]=at,{west,east,niche,end,out,cases,wide,sill,head}=GALLERY,middle=(west+east)/2;
    const walls=corridorPlan(this,{at,hollow:[OUTLINE[0],OUTLINE[1],SKELETON.box[2]],lobby:[-8,8],west:null,north:null,east:[niche-oz,.11]});
    // The front of the hall, up to the gallery, which is open in its whole width.
    walls.line('x',oz,ox-8.11,west+.11);walls.cut('x',oz,middle,east-west-.22);
    // West wall of the gallery, with openings for the glass cases; at the end it steps back on both sides.
    walls.line('z',west,niche,oz+.11);for(const z of cases)walls.cut('z',west,z,wide);
    walls.line('x',niche,out[0]+.05,west+.11);walls.line('x',niche,east-.11,out[1]+.11);walls.line('z',out[1],end-.11,niche+.11);walls.line('x',end,out[0]+.05,out[1]+.11);
    walls.build();
    const m=this.gf.materials,slab=(x1,z1,x2,z2)=>{this.gf.buildFloor(this.zoneGroup,this.walkables,(x1+x2)/2,0,(z1+z2)/2,x2-x1,z2-z1,m.floorTile);this.gf.buildCeiling(this.zoneGroup,(x1+x2)/2,3.2,(z1+z2)/2,x2-x1,z2-z1);};
    slab(west-.08,niche,east,oz-16);slab(out[0]+.05,end,out[1],niche);
    for(const z of cases){
      this.gf.buildWall(this.zoneGroup,this.colliders,west,sill/2,z,.22,sill,wide);this.gf.buildWall(this.zoneGroup,this.colliders,west,(head+3.2)/2,z,.22,3.2-head,wide);
      solid(this.zoneGroup,m.wallDark,[west,.07,z],[.245,.14,wide]);this.colliders.push(new THREE.Box3(new THREE.Vector3(west-.11,sill,z-wide/2),new THREE.Vector3(west+.11,head,z+wide/2)));
    }
    this.planOrigin=ox;this.vestibulePoint=[ox,1.7,oz+1];
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:middle,y:2.72,z:oz-.9,ceilingY:3.2,width:2.0,height:.44,rotationY:0,text:'院史長廊　｜　跨院天橋',reverseText:'電梯　｜　空中花園'});
    this.gf.buildCeilingLight(this.zoneGroup,ox,3.15,oz+1,.7,8);for(const z of [-3.2,-8.8,-14.4])this.gf.buildCeilingLight(this.zoneGroup,middle,3.15,z,.7,8);

    // ==========================================
    // 2. THE WAY TO THE BRIDGE. The passage itself is a room of its own (art/BridgePassage.js); here stands what the
    //    story needs in it: the door to the bridge, the portraits, the camera, the signs.
    // ==========================================
    const {mid,door,mouth}=PASSAGE,[px1,pz1,,pz2]=PASSAGE.rect;
    // Before the opening in the gallery, seen from either end of it; and inside, down the passage.
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:east-.64,y:2.92,z:mid+mouth/2+.75,ceilingY:3.2,width:1.02,height:.27,rotationY:0,text:'跨院天橋　→',reverseText:'←　跨院天橋'});
    SignAnchor.buildHangingSign({scene:this.zoneGroup,x:px1+4.05,y:2.90,z:mid,ceilingY:3.2,width:2.4,height:.40,rotationY:-Math.PI/2,text:'↑　跨院天橋・第二院區',reverseText:'↑　院史長廊・電梯'});
    // Where whoever crosses writes himself down.
    SignAnchor.buildWallPlaque({scene:this.zoneGroup,x:15.55,y:1.86,z:pz1+.02,rotationY:0,width:1.1,height:.55,code:'8F',title:'跨院天橋',subtitle:'過橋請登記姓名',header:'青嶺醫療中心 ｜ 往第二院區'});

    // Archival vintage B&W portraits, two on either side of whoever comes in from the gallery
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
    const faces=PASSAGE.rib(.5);
    for(const [x,z,turn] of [[-.6,pz2-.02,Math.PI],[.6,pz2-.02,Math.PI],[-.6,pz1+.02,0],[.6,pz1+.02,0]])
      buildPortrait(faces+x, 1.75, z, turn, '夜班人員', '姓名已刮去', '1998.10');

    // The camera of the night shift in its glass case, under the drawing of the bridge
    const [cx,cz]=[10.35,pz2-.25];
    const vitrineBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.45), this.gf.materials.wallDark);
    vitrineBase.position.set(cx, 0.4, cz);
    this.zoneGroup.add(vitrineBase);
    const vitrineGlass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.5, 0.42), this.gf.materials.glass);
    vitrineGlass.position.set(cx, 1.05, cz);
    vitrineGlass.userData={interactable:true,id:'HERITAGE_CAMERA_8F',type:'archive_document',
      label:'閱讀院史攝影器材借用卡',documentTitle:'院史攝影室・器材借用卡',
      pages:['三十五毫米相機一部，底片兩卷。用途寫著「夜班合照」。借用人那一格，紙面被橡皮擦磨得起了毛。',
        '背面有一行鉛筆字。\n\n「最後一格留給拍照的人。」\n\n旁邊那條試印紙排著四格。前三格拍的都是同一群人。第四格，只有黑。']};
    this.zoneGroup.add(vitrineGlass);
    this.interactables.push(vitrineGlass);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(cx-.51,0,cz-.225),new THREE.Vector3(cx+.51,1.3,cz+.225)));

    // The first twenty metres of the bridge, seen through its open door and from the garden.
    const art=artRoot(this.zoneGroup,'BridgeEntry');
    buildCampusBackdrop(art);
    const span=new THREE.Group();span.name='BridgeSpan';span.position.set(door,0,mid);art.add(span);
    solid(span,this.gf.materials.floorTile,[10,-.08,0],[20,.16,4]);
    solid(span,this.gf.materials.ceiling,[10,3.2,0],[20,.16,4]);
    for(const z of [-2,2]) {
      solid(span,this.gf.materials.wall,[10,.45,z],[20,.9,.35]).userData.wallpaper=true;
      solid(span,this.gf.materials.wall,[10,2.95,z],[20,.5,.35]).userData.wallpaper=true;
      solid(span,this.gf.materials.glass,[10,1.8,z],[20,1.8,.025]);
      for(let x=5;x<=20;x+=5)solid(span,this.gf.materials.metal,[x,1.8,z],[.2,1.8,.35]);
    }
    solid(span,this.gf.materials.wall,[20,1.6,0],[.3,3.2,4]).userData.wallpaper=true;
    for(const x of [5,12,18])solid(span,this.gf.materials.lightWarm,[x,3.10,0],[1.2,.04,.35]);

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
    const gate=new AccessDoor(this,{id:'BRIDGE_ACCESS',x:door,z:mid,yaw:Math.PI/2,width:2.4,title:'天橋感應門',portal:'bridge_from_first',portalFace:-1,signDepth:.209,signY:2.55});
    wallTrim(this.zoneGroup,this.gf.materials);
    // Portraits, camera and lintel were made for a narrower room at the corner of the floor.
    const places=[['PortraitEast8',faces,1.75,pz2-.02],['PortraitWest8',faces,1.75,pz1+.02],['Vitrine8',cx,0,cz],['Header8',door-.112,2.55,mid]];
    void attachRemaster(this.zoneGroup,'gallery8',root=>{
      // The gate can open before the transfer ends. Mount each leaf locally.
      for(const [i,name] of ['GateLeft8','GateRight8'].entries()){
        const panel=root.getObjectByName(name);
        panel.position.set(0,0,0);panel.rotation.y=Math.PI;
        gate.leaves[i].add(panel);
      }
      // The frame, its lamps and its plate were made for a place where the photograph looked east; now it looks south.
      const heritage=root.getObjectByName('Heritage8'),up=new THREE.Vector3(0,1,0);
      heritage.position.sub(new THREE.Vector3(-11.77,0,0)).applyAxisAngle(up,-Math.PI/2).add(new THREE.Vector3(PHOTO_AT[0],0,PHOTO_AT[2]));heritage.rotateOnWorldAxis(up,-Math.PI/2);foldNotes(heritage);
      vitrineBase.visible=false;
      for(const [name,...at] of places)root.getObjectByName(name).position.set(...at);
      gate.root.getObjectByName('Plaque__天橋感應門').visible=false;
      vitrineGlass.material=new THREE.MeshBasicMaterial({visible:false});
      root.updateWorldMatrix(true,true);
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
