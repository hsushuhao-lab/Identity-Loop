import {clearDoorways} from '../shared/FloorWings.js';
import {brokenWindow} from '../../art/WindowLight.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import { PASSAGE } from '../shared/GalleryPlan.js';
import { installNightStation } from '../../art/NightShiftStations.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
// Skybridge.js - Milestone M7: Enclosed Long Structural Connector Bridge
import * as THREE from 'three';
import { worldNarrative } from '../../story/IdentityPrivacy.js';
import { artRoot, solid, solidGeometry, wallTrim } from '../../art/ArtDetails.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { SITE } from '../../art/SiteView.js';
import {updateArchivePrint} from '../../art/ArtPass2Assets.js';
import { disposeZoneArt } from '../../art/ArtResources.js';
import { CollisionFactory } from '../shared/CollisionFactory.js';
import { SignAnchor } from '../shared/SignAnchor.js';
import { gameState } from '../../core/GameState.js';
import {createAnnieArt,updateAnnieArt} from '../../art/AnnieArt.js';
import { soundManager } from '../../audio/SoundManager.js';

export class Skybridge {
  constructor(scene, geometryFactory) {
    this.scene = scene;
    this.gf = geometryFactory;
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
    this.zoneGroup = new THREE.Group();
    this.zoneGroup.name = 'Skybridge_Zone';
    this.returnBridgeActive=false;
    this.lookbackArmed=true;
    this.lookbackTimer=0;
    this.lookbackCount=0;
    this.bridgeFixtures=[];
    this.horrorClock=0;
    this.visualStage=-1;
  }

  // Art captures may explicitly request this legacy pose. The crossing
  // itself creates no character, even when the player violates the rule.
  get bridgeDoppelganger(){
    if(!this.exhibit){
      this.exhibit=createAnnieArt(this.zoneGroup,{materials:this.gf.materials,state:'BRIDGE_MANIFEST',position:[46,0,0],rotationY:-Math.PI/2});
      this.exhibit.visible=false;
    }
    return this.exhibit;
  }

  build() {
    this.scene.add(this.zoneGroup);

    const bridgeLength = 60.0; // Span from x = 0 to x = 60
    const bridgeWidth = 4.0;   // z from -2.0 to 2.0
    const bridgeHeight = 3.2;

    // ==========================================
    // 1. CONTINUOUS STRUCTURAL FLOOR & CEILING
    // ==========================================
    this.gf.buildFloor(
      this.zoneGroup,
      this.walkables,
      bridgeLength / 2,
      0,
      0,
      bridgeLength,
      bridgeWidth,
      this.gf.materials.floorTile
    );

    this.gf.buildCeiling(
      this.zoneGroup,
      bridgeLength / 2,
      bridgeHeight,
      0,
      bridgeLength,
      bridgeWidth
    );

    // ==========================================
    // 2. DOUBLE-SIDED ENCLOSED WINDOW WALLS & MULLIONS
    // ==========================================
    // North wall (z = 2.0) and South wall (z = -2.0)
    [-bridgeWidth / 2, bridgeWidth / 2].forEach((wallZ) => {
      // Lower sill wall (y: 0 to 0.9m)
      this.gf.buildWall(
        this.zoneGroup,
        this.colliders,
        bridgeLength / 2,
        0.45,
        wallZ,
        bridgeLength,
        0.9,
        0.35,
        this.gf.materials.wall
      );

      // Upper lintel (y: 2.7 to 3.2m)
      this.gf.buildWall(
        this.zoneGroup,
        this.colliders,
        bridgeLength / 2,
        2.95,
        wallZ,
        bridgeLength,
        0.5,
        0.35,
        this.gf.materials.wall
      );

      // Glass window panes (y: 0.9 to 2.7m)
      const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(bridgeLength, 1.8),
        this.gf.materials.glass
      );
      glassPane.position.set(bridgeLength / 2, 1.8, wallZ + (wallZ < 0 ? 0.05 : -0.05));
      if (wallZ > 0) glassPane.rotation.y = Math.PI;
      if(wallZ<0)brokenWindow(glassPane,16.18-bridgeLength/2,.18,817);
      this.zoneGroup.add(glassPane);

      // Vertical structural mullions every 5 meters
      for (let x = 5; x < bridgeLength; x += 5) {
        this.gf.buildWall(
          this.zoneGroup,
          this.colliders,
          x,
          1.8,
          wallZ,
          0.3,
          1.8,
          0.35,
          this.gf.materials.metal
        );
      }

      // Continuous safety handrails along both sides
      const railZ = wallZ + (wallZ < 0 ? 0.22 : -0.22);
      this.gf.buildHandrail(this.zoneGroup, null, bridgeLength / 2, 1.05, railZ, bridgeLength);
    });

    // Solid collision barriers ensuring player cannot breach windows under any condition
    CollisionFactory.addBox(this.colliders, bridgeLength / 2, 1.6, -bridgeWidth / 2 - 0.2, bridgeLength, 3.2, 0.4);
    CollisionFactory.addBox(this.colliders, bridgeLength / 2, 1.6, bridgeWidth / 2 + 0.2, bridgeLength, 3.2, 0.4);

    // ==========================================
    // 3. FIRST CAMPUS VESTIBULE CAP (x = 0)
    // ==========================================
    this.gf.buildWall(this.zoneGroup, this.colliders, -0.2, 1.6, -1.6, 0.4, 3.2, 0.8);
    this.gf.buildWall(this.zoneGroup, this.colliders, -0.2, 1.6, 1.6, 0.4, 3.2, 0.8);

    // ==========================================
    // 4. SECOND CAMPUS VESTIBULE CAP (x = 60)
    // ==========================================
    this.gf.buildWall(this.zoneGroup, this.colliders, bridgeLength + 0.2, 1.6, -1.6, 0.4, 3.2, 0.8);
    this.gf.buildWall(this.zoneGroup, this.colliders, bridgeLength + 0.2, 1.6, 1.6, 0.4, 3.2, 0.8);

    // End-wall threshold overhead signs
    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: 3.0,
      y: 2.65,
      z: 0,
      ceilingY: 3.2,
      rotationY: -Math.PI / 2, // Facing returning players
      text: '◀ 第一院區 8F 行政大樓 ｜ 青嶺院史長廊'
    });

    // Central heritage gallery overhead banner
    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: bridgeLength / 2,
      y: 2.7,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2,
      text: '跨院天橋 ｜ 過橋請在第二院區 2F 登記'
    });

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: bridgeLength - 3.0,
      y: 2.65,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2, // Facing advancing players
      text: '▶ 第二院區 2F'
    });

    // Archival vintage B&W portraits and historical exhibition along bridge columns
    const buildBridgePortrait = (x, y, z, rotY, tile, title, role, period) => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 320;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#171614'; ctx.fillRect(0, 0, 256, 320);
      const rad = ctx.createRadialGradient(128, 120, 30, 128, 120, 110);
      rad.addColorStop(0, '#535047'); rad.addColorStop(0.7, '#34322c'); rad.addColorStop(1, '#141311');
      ctx.fillStyle = rad; ctx.fillRect(16, 16, 224, 210);
      ctx.fillStyle = '#1a1916'; ctx.beginPath(); ctx.arc(128, 95, 34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(128, 185, 65, 48, 0, 0, Math.PI, true); ctx.fill();
      ctx.strokeStyle = '#7c796d'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(114, 130); ctx.lineTo(128, 158); ctx.lineTo(142, 130); ctx.stroke();
      ctx.fillStyle = '#0e0d0b'; ctx.fillRect(16, 236, 224, 68);
      ctx.strokeStyle = '#736543'; ctx.lineWidth = 1.8; ctx.strokeRect(18, 238, 220, 64);
      ctx.fillStyle = '#cfc29f'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(worldNarrative(title), 128, 260);
      ctx.font = '12px sans-serif'; ctx.fillStyle = '#968e7b';
      ctx.fillText(role, 128, 277); ctx.fillText(period, 128, 292);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      updateArchivePrint(tex,tile,this.zoneGroup);
      const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.90, 0.04), new THREE.MeshStandardMaterial({ color: 0x2b1c11, roughness: 0.7 }));
      frame.position.z = -0.026; grp.add(frame);
      grp.add(new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.84), new THREE.MeshBasicMaterial({ map: tex })));
      this.zoneGroup.add(grp);
    };

    // North wall exhibition sequence (z = 1.78, facing South)
    buildBridgePortrait(25, 1.75, 1.78, Math.PI, 7, '天橋落成', '兩院區從此相通', '9 月 26 日');
    buildBridgePortrait(45, 1.75, 1.78, Math.PI, 5, '夜班合照', '職員七名　另一名身分不明', '1998.10');

    // ==========================================
    // 5. CEILING LIGHT FIXTURES (Alternating / realistic spacing)
    // ==========================================
    const lightPositions = [5, 12, 18, 25, 33, 40, 48, 55];
    lightPositions.forEach((x, index) => {
      // Intentionally subtle alternating lateral offset & mixed orientation
      const offsetZ = index % 2 === 0 ? -0.25 : 0.25;
      const isTransverse = index % 3 === 0;
      const tubeColor = (index === 2 || index === 5) ? 0xffe4c0 : 0xfff6ea; // Aged warm tube
      const light=this.gf.buildCeilingLight(
        this.zoneGroup,
        x,
        bridgeHeight - 0.05,
        offsetZ,
        0.75,
        8.0,
        tubeColor,
        isTransverse
      );
      this.bridgeFixtures.push(light);
    });

    const art=artRoot(this.zoneGroup,'Bridge');
    const backdrop=buildCampusBackdrop(art,'skybridge');
    this.eastBank=backdrop.getObjectByName('Reservoir beyond the windows');
    // What lies behind either door remains visible until the existing portal changes zones: the hall of the second
    // campus, and on this side the glazed passage of the eighth floor, down to the wall of its gallery.
    {
      const x=64,end=68;
      solid(art,this.gf.materials.floorTile,[x,-.08,0],[8,.16,4]);
      solid(art,this.gf.materials.ceiling,[x,3.2,0],[8,.15,4]);
      for(const z of [-2,2])solid(art,this.gf.materials.wall,[x,1.6,z],[8,3.2,.3]).userData.wallpaper=true;
      solid(art,this.gf.materials.wall,[end,1.6,0],[.3,3.2,4]).userData.wallpaper=true;
      solid(art,this.gf.materials.stainless,[end-.17,1.25,0],[.04,2.5,2]);
      solid(art,this.gf.materials.metal,[end-.2,1.25,0],[.04,2.5,.025]);
      solid(art,this.gf.materials.lightWarm,[x,3.09,0],[1.2,.04,.35]);
    }
    this.passageBeyond(art);
    const railSides=[-1.8,1.8];
    for (const z of railSides) {
      solid(art,this.gf.materials.metal,[30,.94,z],[60,.055,.12]);
      solid(art,this.gf.materials.metal,[30,2.7,z],[60,.04,.09]);
    }
    const railMetal=this.gf.materials.metal, placement=new THREE.Matrix4();
    for(const [name,size,y,spacing,count] of [
      ['BridgeWindowMullions',[.055,1.8,.08],1.8,5,12],
      ['BridgeHandrailBrackets',[.03,.12,.13],1.02,2,30]
    ]){
      const batch=new THREE.InstancedMesh(solidGeometry(railMetal,size),railMetal,railSides.length*count);
      batch.name=name;batch.castShadow=batch.receiveShadow=true;
      let index=0;
      for(const z of railSides) for(let i=0;i<count;i++){
        batch.setMatrixAt(index++,placement.makeTranslation((i+.5)*spacing,y,z));
      }
      art.add(batch);
    }
    for(let x=10;x<60;x+=10) solid(art,this.gf.materials.wallDark,[x,.004,0],[.025,.008,3.98]);
    wallTrim(this.zoneGroup,this.gf.materials);

    installNightStation(this,'bridge',[22.5,1.54,1.74],Math.PI);
    // The old survey sight rests on the east handrail. The cut between its
    // two uprights frames the same ward on both crossings.
    const sight=new THREE.Group();sight.name='East bank ward sight';
    sight.position.set(53.6,1.10,-1.78);sight.rotation.y=-.087;art.add(sight);
    solid(sight,this.gf.materials.stainless,[0,0,0],[.32,.05,.14]);
    for(const side of [-1,1])solid(sight,this.gf.materials.metal,[side*.045,.075,0],[.034,.12,.035]);
    sight.userData={interactable:true,id:'EAST_BANK_SIGHT',type:'east_bank_sight',label:'沿準星看東岸病房與水面'};
    this.interactables.push(sight);
    void attachRemaster(art,'bridgeWatch',root=>{
      clearDoorways(this,root);
      const device=root.getObjectByName('Sight1992');
      for(const part of sight.children)part.visible=false;
      device.position.set(0,0,0);
      device.rotation.set(0,0,0);
      sight.add(device);
      this.glassTrace=root.getObjectByName('GlassTrace');
      this.glassTrace.visible=false;
      this.glassTrace.raycast=()=>{};
      this.glassTrace.material.depthWrite=false;
      this.glassTrace.renderOrder=2;
    });
    // The lit window of the ward, the place under the water where it is mirrored, and half way between the two.
    const [wx,wy,wz]=SITE.ward;this.bankPoints={ward:new THREE.Vector3(wx,wy,wz),water:new THREE.Vector3(wx,2*SITE.water-wy,wz)};
    this.bankViewPoint=new THREE.Vector3(wx,SITE.water,wz);
    const bridgeEvent=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.5,3.2),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    bridgeEvent.position.set(31,1.2,0);
    bridgeEvent.userData={interactable:gameState.getFlag('M4_CHEST_RESOLVED'),id:'BRIDGE_LOOP_EVENT',type:'bridge_loop_event',label:'停下來聽橋上的輪聲'};
    this.zoneGroup.add(bridgeEvent);this.interactables.push(bridgeEvent);
    this.bridgeAnomalyLight=new THREE.PointLight(0x6da28e,0,8,2);this.bridgeAnomalyLight.position.set(30,2.1,0);this.bridgeAnomalyLight.name='Bridge_LocalizedEmergencySpill';this.zoneGroup.add(this.bridgeAnomalyLight);

    const first=new AccessDoor(this,{id:'BRIDGE_FIRST',x:0,z:0,yaw:Math.PI/2,width:2.4,title:'第一院區感應門',portal:'first_bridge_return',portalFace:1});
    // One and the same door as seen from the passage of the eighth floor: its two leaves of wood, from their other side.
    void attachRemaster(this.zoneGroup,'gallery8',root=>{
      root.removeFromParent();
      for(const [i,name] of ['GateRight8','GateLeft8'].entries()){const panel=root.getObjectByName(name);panel.position.set(0,0,0);panel.rotation.set(0,0,0);first.leaves[i].add(panel);}
      first.root.updateWorldMatrix(true,true);
    });
    new AccessDoor(this,{id:'BRIDGE_SECOND',x:60,z:0,yaw:Math.PI/2,width:2.4,title:'第二院區感應門',portal:'second_bridge_return',portalFace:-1});
    return this;
  }

  /** The passage of the eighth floor as one sees it through the open door (art/BridgePassage.js has the real one). */
  passageBeyond(art){
    const m=this.gf.materials,x0=PASSAGE.rect[0]-PASSAGE.door,rib=k=>PASSAGE.rib(k)-PASSAGE.door,far=x0-2.5,long=-far,mid=far/2;
    solid(art,m.floorTile,[mid,-.08,0],[long,.16,4.4]);solid(art,m.ceiling,[mid,3.2,0],[long,.15,4.4]);
    for(const z of [-2.2,2.2]){
      const wall=(a,b,low,high)=>{solid(art,m.wall,[(a+b)/2,(low+high)/2,z],[b-a,high-low,.22]).userData.wallpaper=true;};
      wall(far,-.12,0,.9);wall(far,-.12,2.7,3.2);wall(far,rib(1)+.22,.9,2.7);const shut=z<0?4:3;wall(rib(shut)-.22,rib(shut+1)+.22,.9,2.7);
      for(const k of [2,3,4,5])if(k!==shut&&k!==shut+1)wall(rib(k)-.22,rib(k)+.22,.9,2.7);
      solid(art,m.glass,[mid,1.8,z],[long-.3,1.8,.025]);
    }
    for(const k of [1,2,3,4,5]){solid(art,m.metal,[rib(k),3.05,0],[.14,.14,4.2]);for(const z of [-2.04,2.04])solid(art,m.metal,[rib(k),1.55,z],[.14,3.1,.09]);}
    // The opening into the gallery, and one of its glass cases on the wall behind.
    for(const z of [-1.86,1.86])solid(art,m.wall,[x0-.11,1.6,z],[.22,3.2,.72]).userData.wallpaper=true;solid(art,m.wall,[x0-.11,2.95,0],[.22,.5,3]).userData.wallpaper=true;
    solid(art,m.wall,[far,1.6,0],[.2,3.2,4.4]).userData.wallpaper=true;solid(art,m.wallDark,[far+.12,1.5,-.25],[.05,1.32,1.84]);solid(art,m.glass,[far+.15,1.5,-.25],[.02,1.2,1.7]);solid(art,m.lightWarm,[far+.17,2.06,-.25],[.03,.03,1.4]);
    for(const k of [.5,2.5,5.5])solid(art,m.lightWarm,[rib(k),3.10,0],[1.2,.04,.35]);
  }

  setReturningBank(returning){
    this.nightStation.returningBank=returning;
    this.traceAt=null;
    if(this.glassTrace)this.glassTrace.visible=false;
    if(this.eastBank)this.eastBank.material.uniforms.returnPass.value=returning?1:0;
  }

  inspectEastGlass(camera){
    if(!this.nightStation.returningBank || this.traceAt!=null)return;
    this.traceAt=this.horrorClock+.36;
    const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
    const toGlass=new THREE.Vector3(53.78,1.81,-1.937).sub(camera.position).normalize();
    soundManager.playGlassTaps(right.dot(toGlass));
  }

  update(camera,delta=0){
    this.horrorClock+=delta;
    if(this.glassTrace && this.traceAt!=null && this.horrorClock>=this.traceAt){
      this.glassTrace.visible=true;
      this.glassTrace.material.opacity=THREE.MathUtils.smoothstep(this.horrorClock-this.traceAt,0,1.16);
    }
    if(camera.position.x>=55&&gameState.getFlag('M4_CHEST_RESOLVED'))this.returnBridgeActive=true;
    const returnMode=this.returnBridgeActive||gameState.getFlag('M5_BRIDGE_COMMITTED')||gameState.getFlag('M5_BRIDGE_RESOLVED');
    const stage=returnMode?Math.min(3,1+this.lookbackCount):0;
    const tilts=[0,.13,-.19,.08,-.22,.16,-.11,.20];
    this.bridgeFixtures.forEach(({fixture,emitter},index)=>{
      const damaged=stage>0&&[1,3,5,6].includes(index);
      fixture.rotation.z=damaged?tilts[index]*Math.min(1,stage*.55):0;
      emitter.rotation.z=fixture.rotation.z;
      fixture.rotation.y=damaged?tilts[index]*.3:0;
      emitter.rotation.y=fixture.rotation.y;
      const pulse=damaged&&this.horrorClock%((index+3)*1.7)<(stage===3?.95:.28);
      emitter.material.color.setHex(stage>0?0xc9d9d2:emitter.userData.baseColor);
      if(stage>0)emitter.material.color.multiplyScalar(pulse?.08:damaged?.68:1);
    });
    if(stage!==this.visualStage){
      this.scene.fog=stage>0?new THREE.FogExp2(0x0b1516,stage===1?.008:stage===2?.010:.013):null;
      const lighting=this.scene.getObjectByName('WorldRouter_BaselineLighting');
      const fill=lighting?.children.find(light=>light.isHemisphereLight);
      if(fill){fill.userData.bridgeBaseIntensity??=fill.intensity;fill.intensity=fill.userData.bridgeBaseIntensity*(stage===0?1:stage===1?.75:stage===2?.55:.35);}
      const lights=lighting?.children.filter(light=>light.isRectAreaLight)||[];
      lights.forEach((light,index)=>{
        light.userData.bridgeBaseIntensity??=light.intensity;
        light.intensity=light.userData.bridgeBaseIntensity*(stage===0?1:[1,3,4,6].includes(index)?stage===1?.55:stage===2?.3:.08:stage===3?.45:.7);
      });
      this.visualStage=stage;
    }
    if(this.exhibit?.visible)updateAnnieArt(this.exhibit,delta);
    if(!gameState.getFlag('M4_CHEST_RESOLVED'))return;
    if(!this.returnBridgeActive)return;
    if(
      camera.position.x<=34 &&
      !gameState.getFlag('M5_BRIDGE_RESOLVED') &&
      !gameState.getFlag('BRIDGE_REFLECTION_NOTICE_SEEN') &&
      !gameState.getFlag('BRIDGE_REFLECTION_NOTICE_PENDING')
    ){
      gameState.setFlag('BRIDGE_REFLECTION_NOTICE_PENDING',true);
      return;
    }
    if(gameState.getFlag('BRIDGE_REFLECTION_NOTICE_PENDING'))return;
    if(camera.position.x<=30)gameState.setFlag('M5_BRIDGE_COMMITTED',true);

    const deviation=Math.abs(Math.atan2(Math.sin(camera.rotation.y-Math.PI/2),Math.cos(camera.rotation.y-Math.PI/2)));
    if(!this.lookbackArmed){
      if(deviation<45*Math.PI/180){this.lookbackArmed=true;this.lookbackTimer=0;}
      return;
    }
    this.lookbackTimer=deviation>95*Math.PI/180?this.lookbackTimer+delta:0;
    if(this.lookbackTimer<.40)return;

    this.lookbackTimer=0;this.lookbackArmed=false;this.lookbackCount++;
    soundManager.playDoorLockClack();
    this.bridgeAnomalyLight.intensity=Math.min(.35*this.lookbackCount,1.05);

    // Choosing "忍住，不要回頭" only survives the scripted reflection moment.
    // The player must still physically keep facing forward until leaving the bridge.
    // A deliberate sustained manual lookback after the safe choice is an immediate
    // violation of the legend and triggers 409 Patientization on the first turn.
    const manualRuleActive=
      gameState.getFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE') &&
      gameState.getFlag('M5_BRIDGE_RESOLVED');
    if(manualRuleActive){
      gameState.setFlag('BRIDGE_MANUAL_LOOKBACK_AFTER_SAFE_CHOICE',true);
      gameState.setFlag('BRIDGE_OVERRIDE_PENDING',true);
      return;
    }

    if(this.lookbackCount>=3)gameState.setFlag('BRIDGE_OVERRIDE_PENDING',true);
  }

  armManualNoLookbackRule(){
    this.lookbackArmed=true;
    this.lookbackTimer=0;
  }

  cleanup() {
    gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',false);
    if (this.zoneGroup) {
      this.scene.remove(this.zoneGroup);
      this.scene.fog=null;
      disposeZoneArt(this.zoneGroup);
    }
    this.colliders = [];
    this.walkables = [];
    this.interactables = [];
  }
}
