import {brokenWindow} from '../../art/WindowLight.js';
import { AccessDoor } from '../shared/AccessDoor.js';
import { installNightStation } from '../../art/NightShiftStations.js';
import { attachRemaster } from '../../art/RemasterAsset.js';
// Skybridge.js - Milestone M7: Enclosed Long Structural Connector Bridge
import * as THREE from 'three';
import { worldNarrative, isIdentityRouteMode } from '../../story/IdentityPrivacy.js';
import { artRoot, solid, solidGeometry, wallTrim } from '../../art/ArtDetails.js';
import { buildCampusBackdrop } from '../../art/CampusBackdrop.js';
import { buildDistantNightLandscape } from '../../art/LandscapeArt.js';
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
      text: '青嶺院史長廊 ｜ 歷任院長與重大貢獻者紀念展 (1979 - 2026)'
    });

    SignAnchor.buildHangingSign({
      scene: this.zoneGroup,
      x: bridgeLength - 3.0,
      y: 2.65,
      z: 0,
      ceilingY: 3.2,
      rotationY: Math.PI / 2, // Facing advancing players
      text: '▶ 第二院區 2F 醫療大樓 (Campus 2)'
    });

    // Archival vintage B&W portraits and historical exhibition along bridge columns
    let archiveTile=0;
    const buildBridgePortrait = (x, y, z, rotY, title, role, period) => {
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
      updateArchivePrint(tex,archiveTile++,this.zoneGroup);
      const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.90, 0.04), new THREE.MeshStandardMaterial({ color: 0x2b1c11, roughness: 0.7 }));
      frame.position.z = -0.026; grp.add(frame);
      grp.add(new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.84), new THREE.MeshBasicMaterial({ map: tex })));
      this.zoneGroup.add(grp);
    };

    // North wall exhibition sequence (z = 1.78, facing South)
    buildBridgePortrait(10, 1.75, 1.78, Math.PI, '首任院長 陳○○ 醫師', '建院院長・精神醫療奠基', '1979 - 1986');
    buildBridgePortrait(20, 1.75, 1.78, Math.PI, '第二任院長 林○○ 醫師', '住院與社區復健整合推手', '1986 - 1994');
    buildBridgePortrait(30, 1.75, 1.78, Math.PI, '第三任院長 許○○ 醫師', '精神重症與ECT治療先驅', '1994 - 2002');
    buildBridgePortrait(40, 1.75, 1.78, Math.PI, '第四任院長 郭○○ 醫師', '兩院區空中天橋開通主事', '2002 - 2011');
    buildBridgePortrait(50, 1.75, 1.78, Math.PI, '第五任院長 鄭○○ 醫師', '現代精神醫療體系革新', '2011 - 2019');

    buildBridgePortrait(5, 1.75, 1.78, Math.PI, '1981 首屆精神醫學年會', '創院初期醫療團隊全體留影', '1981.10');
    buildBridgePortrait(15, 1.75, 1.78, Math.PI, '首任精神部主任 葉○○', '急診重症專科奠基者', '1979 - 1990');
    buildBridgePortrait(25, 1.75, 1.78, Math.PI, '1992 天橋貫通落成紀錄', '兩院區高空結構合攏竣工', '1992.05');
    buildBridgePortrait(35, 1.75, 1.78, Math.PI, '首任總護理長 許○○', '推動全台首創開放式日間護理', '1980 - 1996');
    buildBridgePortrait(45, 1.75, 1.78, Math.PI, '終身奉獻獎 蔡護理督導', '長期深耕慢性病房照護體系', '1982 - 2015');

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
    const backdrop=buildCampusBackdrop(art, { landscapeView: true });
    this.eastBank=backdrop.getObjectByName('Reservoir beyond the windows');
    this.distantLandscapes = [
      buildDistantNightLandscape(art, { position: [30, -10, -38] }),
      buildDistantNightLandscape(art, { position: [30, -10, 38], rotationY: Math.PI })
    ];
    // Adjacent vestibules remain visible until the existing portal changes zones.
    for (const [x, end] of [[-4,-8],[64,68]]) {
      solid(art,this.gf.materials.floorTile,[x,-.08,0],[8,.16,4]);
      solid(art,this.gf.materials.ceiling,[x,3.2,0],[8,.15,4]);
      for(const z of [-2,2])solid(art,this.gf.materials.wall,[x,1.6,z],[8,3.2,.3]).userData.wallpaper=true;
      solid(art,this.gf.materials.wall,[end,1.6,0],[.3,3.2,4]).userData.wallpaper=true;
      solid(art,this.gf.materials.stainless,[end+(end<0?.17:-.17),1.25,0],[.04,2.5,2]);
      solid(art,this.gf.materials.metal,[end+(end<0?.2:-.2),1.25,0],[.04,2.5,.025]);
      solid(art,this.gf.materials.lightWarm,[x,3.09,0],[1.2,.04,.35]);
    }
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
    sight.position.set(53.6,1.10,-1.78);sight.rotation.y=-.86;art.add(sight);
    solid(sight,this.gf.materials.stainless,[0,0,0],[.32,.05,.14]);
    for(const side of [-1,1])solid(sight,this.gf.materials.metal,[side*.045,.075,0],[.034,.12,.035]);
    sight.userData={interactable:true,id:'EAST_BANK_SIGHT',type:'east_bank_sight',label:'沿準星看東岸病房與水面'};
    this.interactables.push(sight);
    void attachRemaster(art,'bridgeWatch',root=>{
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
    // Midpoint between the ward and its reflection on the panorama cylinder.
    const eastAngle=(464/1920-.5)*Math.PI;
    this.bankViewPoint=new THREE.Vector3(30-64.5*Math.sin(eastAngle),3,-30*Math.cos(eastAngle));
    // Doppelgänger appears only after the second-campus chest-pain discrepancy is resolved.
    const doubleGroup=createAnnieArt(this.zoneGroup,{materials:this.gf.materials,state:'BRIDGE_MANIFEST',position:[46,0,0],rotationY:-Math.PI/2});
    doubleGroup.visible=isIdentityRouteMode()?false:gameState.getFlag('M4_CHEST_RESOLVED');
    const bridgeEvent=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.5,3.2),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    bridgeEvent.position.set(31,1.2,0);
    bridgeEvent.userData={interactable:gameState.getFlag('M4_CHEST_RESOLVED'),id:'BRIDGE_LOOP_EVENT',type:'bridge_loop_event',label:'停下來確認遠處白袍'};
    this.zoneGroup.add(bridgeEvent);this.interactables.push(bridgeEvent);this.bridgeDoppelganger=doubleGroup;this.annie=doubleGroup;
    this.bridgeAnomalyLight=new THREE.PointLight(0x6da28e,0,8,2);this.bridgeAnomalyLight.position.set(30,2.1,0);this.bridgeAnomalyLight.name='Bridge_LocalizedEmergencySpill';this.zoneGroup.add(this.bridgeAnomalyLight);

    new AccessDoor(this,{id:'BRIDGE_FIRST',x:0,z:0,yaw:Math.PI/2,width:2.4,title:'第一院區感應門',portal:'first_bridge_return',portalFace:1});
    new AccessDoor(this,{id:'BRIDGE_SECOND',x:60,z:0,yaw:Math.PI/2,width:2.4,title:'第二院區感應門',portal:'second_bridge_return',portalFace:-1});
    return this;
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
    const phase = gameState.gameTime >= '03:30' && gameState.gameTime < '17:00' ? 'DAWN' : (gameState.gameTime >= '21:17' || gameState.gameTime < '03:30') ? 'DEEP_NIGHT' : 'DUSK';
    for (const landscape of this.distantLandscapes || []) landscape.userData.setExteriorPhase?.(phase);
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
    if(this.bridgeDoppelganger?.visible)updateAnnieArt(this.bridgeDoppelganger,delta);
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
    this.bridgeDoppelganger.position.x=Math.max(31,46-5*this.lookbackCount);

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
