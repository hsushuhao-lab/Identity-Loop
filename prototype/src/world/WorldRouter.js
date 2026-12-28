import {groupContactShadows} from '../art/ShadowBudget.js';
import {installGardens} from '../art/HospitalGardens.js';
import {installExplorationProps} from '../art/ExplorationProps.js';
import {hangTraces} from '../art/SeventeenWalls.js';
import {installPianos} from '../art/Pianos.js';
// WorldRouter.js - Milestone M13: Central Scene/Zone Router, Traversal Verification & Debug Spawns
import * as THREE from 'three';
import { applyZoneLighting } from '../art/VisualProfile.js';
import { passingShade } from '../art/NightDepth.js';
import { watchedGlass, bridgeTraces } from '../art/Afterimage.js';
import { soundManager } from '../audio/SoundManager.js';
import { applyExteriorTime } from '../art/CampusBackdrop.js';
import { installEraPosters } from '../art/PosterFactory.js';
import { installMemoryEvidence } from '../story/MemoryInstallations.js';
import { installIdentityFloorPhoto } from '../art/IdentityFloorPhotos.js';
import { GeometryFactory } from './shared/GeometryFactory.js';
import { WORLD_SPAWNS as DEBUG_SPAWN_POINTS, ROUTE_PORTALS, FIRST_FLOORS, SECOND_FLOORS } from './shared/WorldRoutes.js';
import { addTravelFixtures } from './shared/TravelFixtures.js';
import { CollisionFactory } from './shared/CollisionFactory.js';
import { floorStateManager } from '../core/FloorStateManager.js';
import { gameState } from '../core/GameState.js';
import { installHospitalSystems } from './shared/HospitalSystems.js';
import {furnishNightRooms} from '../art/NightFurnishings.js';
import {furnishWards} from '../art/WardComfort.js';
import {furnishSparePlaces} from '../art/SparePlaces.js';
import {embodyFurniture} from '../art/FurnitureBodies.js';
import { batchStaticWardBeds } from '../art/StaticWardBeds.js';
import {installHospitalSurfaceKit,finishHospitalLighting} from '../art/HospitalSurfaceKit.js';
import {isMaterialSurfaceReady} from '../art/MaterialRegistry.js';
import {installEchoSurveyProps} from '../art/EchoSurveyProps.js';
import {installNightInteriors} from '../art/NightInteriors.js';
import {dressHospitalWalls} from '../art/HospitalWallpaper.js';
import {installNightWear} from '../art/NightWear.js';
import {installNightLitter} from '../art/NightLitter.js';
import {installRuins} from '../art/Ruins.js';
import {installBedsideCabinets} from '../art/BedsideCabinets.js';

import {annexDoor} from './shared/AnnexDoor.js';
import {zoneFactories,prepareAllFloors,installFloorWings} from './ZoneModules.js';
import {showWings} from './shared/FloorWings.js';
import {hangLockedDoors,hangRoomDoors,showRoomDoors} from './shared/RoomDoor.js';
import {settlePanes} from '../art/SiteView.js';

// Geometry tests build scenes synchronously outside Vite. Browser QA opts in from main.
if(import.meta.env?.MODE===undefined)await prepareAllFloors();

export class WorldRouter {
  constructor(scene, camera, controller) {
    this.scene = scene;
    this.camera = camera;
    this.controller = controller;
    this.gf = new GeometryFactory();

    this.activeZoneId = null;
    this.activeZoneInstance = null;
    this.lightingZoneId=null;
    this.roomLamps=[];
    this.identityAlarmLight=new THREE.AmbientLight(0x9b1d1d,0);
    this.identityAlarmLight.name='M8_CodeBlack_Ambient';
    gameState.addListener((event,data)=>{
      const identityAlarmChanged=event==='flag_changed'&&['M8_IDENTITY_BATTLE_ACTIVE','GAME_COMPLETE'].includes(data?.flag);
      if(((event==='phase_changed'||event==='time_changed')||identityAlarmChanged)&&this.lightingZoneId){
        this.refreshLighting();
        applyExteriorTime(this.activeZoneInstance?.zoneGroup,gameState.gameTime);
      }
    });

    this.zones = zoneFactories;

    this.zoneLabels = {
      'first_campus_3f': '第一院區 3F 行政辦公室與文史館',
      'first_campus_4f': '第一院區 4F 病房',
      'first_campus_5f': '第一院區 5F 手術室、加護病房與洗腎室',
      'first_campus_7f': '第一院區 7F 老人安養中心',
      'first_campus_2f': '第一院區 2F 急診與門診',
      'first_campus_1f': '第一院區 1F 公共服務大廳',
      'first_campus_8f': '第一院區 8F 禮堂、院史館與天橋走道',
      'skybridge': '跨院區封閉連通道',
      'second_campus_2f': '第二院區 2F 連通道管制台',
      'second_campus_4f_story': '第二院區 4F 劇情專用場景（一般電梯不顯示）',
      'second_campus_5f': '第二院區 5F 病房護理站',
      'second_campus_std': '第二院區 5F 病房護理站',
      'second_campus_1f': '第二院區 1F 警衛台',
      'phantom_6f': '6F 臨床技能中心',
      'b2_archive': 'B2 封存隔離層',
      'b1_dispatch_hub': 'B1 地下救護車接駁調度室'
      ,'ward_service_annex':'第一院區 4F 封存檢修廊'
    };

    this.lightingGroup = new THREE.Group();
    this.lightingGroup.name = 'WorldRouter_BaselineLighting';
    this.scene.add(this.lightingGroup);
    this.lightingGroup.add(this.identityAlarmLight);
  }

  resetTransientState(){
    this.closeZoneDoors(this.activeZoneInstance);
  }

  closeZoneDoors(zone){
    if(!zone)return;
    for(const door of Object.values(zone.accessDoors||{}))door.setClosed?.(!door.standsOpen);
    for(const door of Object.values(zone.keyedDoors||{}))if(!door.keepOpen)door.setClosed?.(true);
    for(const door of Object.values(zone.roomDoors||{}))if(door.closed===door.standsOpen)door.setClosed(!door.standsOpen);
    zone.setDutyDoorClosed?.(true);
    zone.setWardGateClosed?.(true);
    zone.setInnerWardGateClosed?.(true);
    zone.setAcuteGateClosed?.(true);
  }

  refreshLighting(){
    const passingLight=applyZoneLighting({
      group:this.lightingGroup,
      scene:this.scene,
      zoneGroup:this.activeZoneInstance?.zoneGroup,
      zoneId:this.lightingZoneId,
      storyTime:gameState.gameTime,
      roomLamps:this.roomLamps
    });
    const codeBlack=gameState.getFlag('M8_IDENTITY_BATTLE_ACTIVE')&&!gameState.getFlag('GAME_COMPLETE');
    if(this.lightingZoneId==='first_campus_4f')finishHospitalLighting(this.lightingGroup);
    this.updateShade=passingLight && !codeBlack ? passingShade(passingLight,this.activeZoneInstance,()=>{
      if(this.lightingZoneId==='first_campus_4f'||this.lightingZoneId==='first_campus_2f'){
        const wheel=passingLight.position.clone();
        wheel.y=.17;
        soundManager.playSpatialCue('wheel',wheel);
      }
    }) : undefined;
    if(this.identityAlarmLight){
      this.identityAlarmLight.intensity=codeBlack?.48:0;
      if(codeBlack&&!this.identityAlarmLight.parent)this.lightingGroup.add(this.identityAlarmLight);
    }
  }

  /**
   * Loads a specific zone by ID and teleports player to a designated spawn point.
   */
  loadZone(zoneId, spawnId = null) {
    // A failed import must never tear down the current room.
    if(!this.zones[zoneId])throw new Error('Floor is not prepared: '+zoneId);
    // Building a floor tears the current one down first. Run it guarded so a
    // failure puts the previous floor back instead of leaving half a building.
    if(!this.zoneLoadGuarded)return this.loadZoneWithRollback(zoneId,spawnId);
    soundManager.stopSpatialCue();
    this.controller?.highlightSurface?.(null);
    this.beforeZoneChange?.();
    this.scareCast?.leave();

    this.hospitalSimulation?.save();
    // Clean up current zone
    if (this.activeZoneInstance && typeof this.activeZoneInstance.cleanup === 'function') {
      this.activeZoneInstance.hospitalSurfaceKit?.dispose();
      this.closeZoneDoors(this.activeZoneInstance);
      this.activeZoneInstance.cleanup();
      this.activeZoneInstance = null;
    }

    console.info(`[WorldRouter] Loading Zone: ${zoneId}`);
    const lightingZone = (zoneId === 'second_campus_4f_story' || zoneId === 'second_campus_5f') ? 'second_campus_std' : zoneId;
    this.lightingZoneId=lightingZone;
    const ZoneClass = this.zones[zoneId];
    const floorMatch = zoneId.match(/_([0-9])f(?:_|$)/);
    this.activeZoneInstance = new ZoneClass(this.scene, this.gf, { floor: Number(floorMatch?.[1] || 5),hospitalSimulation:this.hospitalSimulation });
    this.activeZoneInstance.build();
    const root=this.activeZoneInstance.zoneGroup;
    this.afterimage=null;
    this.windowTrace=null;
    if(zoneId==='first_campus_3f')this.windowTrace=watchedGlass(root,new THREE.Vector3(7.06,1.978,-2.214),0,'window');
    if(zoneId==='skybridge')this.windowTrace=watchedGlass(root,new THREE.Vector3(12.32,1.86,1.946),Math.PI,'window');
    if(zoneId==='first_campus_4f')this.afterimage=watchedGlass(root,new THREE.Vector3(4.568,1.93,-3.63),-Math.PI/2,'station');
    if(zoneId==='first_campus_8f')this.afterimage=watchedGlass(root,new THREE.Vector3(-5.2,1.62,-18.325),0,'gallery');
    if(zoneId==='skybridge')this.afterimage=bridgeTraces(this.activeZoneInstance);
    if (this.hospitalSimulation) installHospitalSystems(this.activeZoneInstance, zoneId, this.hospitalSimulation);
    if(zoneId==='first_campus_4f')annexDoor(this.activeZoneInstance,[-13.82,0,1],Math.PI/2,'HOSPITAL_ANNEX_ENTRY','enter');
    if (zoneId === 'first_campus_4f') batchStaticWardBeds(this.activeZoneInstance);
    installEchoSurveyProps(this.activeZoneInstance,this.echoSurvey,zoneId,this.camera);
    applyExteriorTime(this.activeZoneInstance.zoneGroup,gameState.gameTime);
    installEraPosters(this.activeZoneInstance, zoneId);
    installNightInteriors(this.activeZoneInstance,zoneId);
    furnishNightRooms(this.activeZoneInstance,zoneId);
    installBedsideCabinets(this.activeZoneInstance,zoneId);
    installMemoryEvidence(this.activeZoneInstance, zoneId);
    installIdentityFloorPhoto(this.activeZoneInstance, zoneId);
    addTravelFixtures(this.activeZoneInstance, zoneId);
    installFloorWings(this.activeZoneInstance,zoneId);
    dressHospitalWalls(this.activeZoneInstance.zoneGroup,zoneId);
    installNightWear(this.activeZoneInstance,zoneId);
    installRuins(this.activeZoneInstance,zoneId);
    installNightLitter(this.activeZoneInstance,zoneId);
    installGardens(this.activeZoneInstance,zoneId);
    this.installReadySurfaceKit(zoneId,this.activeZoneInstance);
    floorStateManager.apply(zoneId,this.activeZoneInstance);
    installExplorationProps(this.activeZoneInstance,zoneId);
    furnishWards(this.activeZoneInstance);
    furnishSparePlaces(this.activeZoneInstance,zoneId);
    hangTraces(this.activeZoneInstance,zoneId);
    installPianos(this.activeZoneInstance,zoneId);
    embodyFurniture(this.activeZoneInstance);
    hangRoomDoors(this.activeZoneInstance);hangLockedDoors(this.activeZoneInstance,zoneId);
    settlePanes(this.activeZoneInstance,zoneId);
    this.activeZoneInstance.zoneGroup.updateMatrixWorld(true);

    // The new wards have an authored light plan. Do not multiply shader lights
    // by both room and corridor count when expanding from four to nine rooms.
    const authoredWard = ['first_campus_4f','second_campus_5f','second_campus_4f_story','second_campus_std'].includes(zoneId);
    const corridorLights = new Set();
    this.roomLamps=[];
    for (const room of (authoredWard ? [] : this.activeZoneInstance.roomAreas || [])) {
      if(room.wing)continue; // added rooms bring their own lamp
      for (const point of [room.point, room.corridor].filter(Boolean)) {
        const key = point[0] + ':' + point[2];
        if (corridorLights.has(key)) continue;
        corridorLights.add(key);
        this.roomLamps.push([point[0],point[2]]);
      }
    }
    this.refreshLighting();

    this.closeZoneDoors(this.activeZoneInstance);
    if (zoneId === 'first_campus_1f') {
      this.activeZoneInstance.setEntranceClosed(true);
    }
    groupContactShadows(root);
    this.activeZoneId = zoneId;

    // Connect zone colliders, walkables, and interactables to the controller
    if (this.controller) {
      this.controller.colliders = this.activeZoneInstance.colliders || [];
      this.controller.walkables = this.activeZoneInstance.walkables || [];
      this.controller.interactables = this.activeZoneInstance.interactables || [];
      this.controller.navigationRoot=this.activeZoneInstance.zoneGroup;
      this.controller.tapTravelBoundaries=ROUTE_PORTALS.filter(p=>p.from===zoneId).map(p=>p.bounds);
    }

    // Handle spawn point
    if (spawnId && DEBUG_SPAWN_POINTS[spawnId]) {
      this.teleportToSpawn(spawnId);
    } else {
      // Find first default spawn point for this zone
      const defaultSpawn = Object.keys(DEBUG_SPAWN_POINTS).find(
        (key) => DEBUG_SPAWN_POINTS[key].zoneId === zoneId
      );
      if (defaultSpawn) {
        this.teleportToSpawn(defaultSpawn);
      }
    }

    this.updateHUDLocation();
    this.scareCast?.enter(this.activeZoneInstance,zoneId);
    return this.activeZoneInstance;
  }

  loadZoneWithRollback(zoneId, spawnId = null) {
    const previousZoneId=this.activeZoneId;
    const stand=this.controller?.position?.clone?.();
    const yaw=this.controller?.yaw,pitch=this.controller?.pitch;
    this.zoneLoadGuarded=true;
    try{
      return this.loadZone(zoneId,spawnId);
    }catch(error){
      console.error('[WorldRouter] Floor failed to build: '+zoneId,error);
      // Drop whatever part of the new floor reached the scene.
      try{
        this.activeZoneInstance?.hospitalSurfaceKit?.dispose?.();
        this.activeZoneInstance?.cleanup?.();
      }catch(cleanupError){console.warn('[WorldRouter] partial floor cleanup failed',cleanupError);}
      this.activeZoneInstance=null;
      this.afterimage=null;
      this.windowTrace=null;
      let restored=false;
      if(previousZoneId&&previousZoneId!==zoneId&&this.zones[previousZoneId]){
        try{
          this.loadZone(previousZoneId,null);
          if(stand&&this.controller?.teleport)this.controller.teleport(stand.x,stand.y,stand.z,yaw);
          if(this.controller&&Number.isFinite(pitch)){this.controller.pitch=pitch;this.controller.updateCameraRotation?.();}
          restored=true;
        }catch(restoreError){console.error('[WorldRouter] previous floor could not be restored',restoreError);}
      }
      if(!restored&&this.controller){
        // Nothing to stand on must not also mean invisible walls from a floor that is gone.
        this.controller.colliders=[];this.controller.walkables=[];this.controller.interactables=[];
        this.activeZoneId=null;
      }
      error.zoneId=zoneId;
      error.zoneRolledBack=restored;
      try{this.onZoneLoadFailed?.(error,{zoneId,previousZoneId,restored});}
      catch(hookError){console.warn('[WorldRouter] failure notice failed',hookError);}
      throw error;
    }finally{
      this.zoneLoadGuarded=false;
    }
  }

  /**
   * Teleports player to named spawn point.
   */
  teleportToSpawn(spawnKey) {
    const sp = DEBUG_SPAWN_POINTS[spawnKey];
    if (!sp) {
      console.warn(`[WorldRouter] Spawn point not found: ${spawnKey}`);
      return;
    }

    // Ensure zone is active
    if (this.activeZoneId !== sp.zoneId) {
      this.loadZone(sp.zoneId, spawnKey);
      return;
    }

    if (this.controller) {
      if(sp.zoneId==='skybridge')this.activeZoneInstance.setReturningBank(spawnKey==='bridge_from_second');
      this.controller.teleport(sp.pos[0], sp.pos[1], sp.pos[2], sp.yaw);
      this.controller.pitch = sp.pitch || 0;
      this.controller.updateCameraRotation();
      console.info(`[WorldRouter] Teleported to ${spawnKey} (${sp.name}):`, sp.pos);
    }
  }

  updateHUDLocation() {
    const locTag = document.querySelector('.hud-location');
    if (locTag && this.zoneLabels[this.activeZoneId]) {
      locTag.textContent = this.zoneLabels[this.activeZoneId].replace(/^[0-9]+[.] /, '').split(' (M')[0];
    }
  }

  installReadySurfaceKit(zoneId,zone){
    if(zoneId!=='first_campus_4f'||!zone?.staticBedBatchComplete||zone.hospitalSurfaceKit)return;
    if(!['plaster','vinyl','terrazzo','wood'].every(isMaterialSurfaceReady))return;
    zone.hospitalSurfaceKit=installHospitalSurfaceKit(zone,{equipment:false});
  }

  update(delta) {
    soundManager.updateSpatialListener(this.camera);
    this.activeZoneInstance?.update?.(this.camera,delta);
    const zone=this.activeZoneInstance;
    if(zone?.wings)showWings(zone,this.camera.position);
    if(zone?.roomDoors)showRoomDoors(zone,this.camera.position);
    zone?.swim?.(delta);
    zone?.echoSurveyVisual?.update(delta,this.camera);
    if(this.activeZoneId==='first_campus_4f' && !zone.staticBedBatchComplete){
      zone.bedBatchWait=(zone.bedBatchWait||0)+delta;
      if(zone.bedBatchWait>=1){zone.bedBatchWait=0;batchStaticWardBeds(zone);}
    }
    this.installReadySurfaceKit(this.activeZoneId,zone);
    if (!this.controller?.enabled) return;
    if(!document.hidden && !this.controller.tapNavigationBlocked?.()){
      this.updateShade?.(this.controller.position,delta);
      if(!gameState.getFlag('M8_IDENTITY_BATTLE_ACTIVE')){
        this.afterimage?.(this.camera,delta);
        if(!zone.returnBridgeActive&&!zone.nightStation?.returningBank)this.windowTrace?.(this.camera,delta);
        zone.updateLanding?.(this.camera,delta);
        if(!zone.returnBridgeActive&&!zone.nightStation?.returningBank)this.hauntings?.(zone,this.activeZoneId,this.camera,delta,gameState.gameTime);
        if(zone.officeGlass && !zone.levelInstance.officeDoorOpen)zone.officeGlass(this.camera,delta);
      }
    }
    if (!document.hidden && this.hospitalSimulation) {
      this.hospitalSimulation.advance(delta,{time:gameState.gameTime});
    }
    const portal = ROUTE_PORTALS.find(p => {
      const allowed=!p.gated||(p.requiresFlag&&gameState.getFlag(p.requiresFlag));
      return allowed&&p.from===this.activeZoneId&&new THREE.Box3(new THREE.Vector3(...p.bounds[0]),new THREE.Vector3(...p.bounds[1])).containsPoint(this.controller.position);
    });
    if (portal) this.teleportToSpawn(portal.spawn);
  }

  floorDestinations() {
    const campus = this.activeZoneId.startsWith('second') ? 'second' : 'first';
    const floors = campus === 'first' ? [...FIRST_FLOORS] : [...SECOND_FLOORS];
    const mapped=floors.map(f => {
      let zoneId = `${campus}_campus_${f}f`;
      if (campus === 'second' && f === 5) zoneId = 'second_campus_5f';
      const spawn = `${campus}_${f}f_lift`;
      let label = `${f}F`;
      if (campus === 'first') {
        if (f === 1) label = '1F 公共服務大廳';
        else if (f === 2) label = '2F 急診';
        else if (f === 3) label = '3F 醫師行政區';
        else if (f === 4) label = '4F 病房';
        else if (f === 5) label = '5F 手術・加護・洗腎';
        else if (f === 7) label = '7F 老人安養中心';
        else if (f === 8) label = '8F 院史展天橋';
      } else {
        if (f === 1) label = '1F 警衛台出入口';
        else if (f === 2) label = '2F 連通道管制台';
        else if (f === 5) label = '5F 病房護理站';
      }
      return { floorNum: f, zoneId, spawn, label };
    });
    return mapped;
  }

  /**
   * Builds developer location debug selector on the screen.
   */
  createDebugUI() {
    const existing = document.getElementById('debug-zone-selector');
    if (existing) existing.remove();

    const panel = document.createElement('div');
    panel.id = 'debug-zone-selector';
    panel.style.position = 'fixed';
    panel.style.bottom = '16px';
    panel.style.left = '16px';
    panel.style.zIndex = '999999';
    panel.style.backgroundColor = 'rgba(20, 32, 26, 0.92)';
    panel.style.border = '1px solid #4d7a64';
    panel.style.borderRadius = '6px';
    panel.style.padding = '8px 12px';
    panel.style.fontFamily = 'monospace';
    panel.style.fontSize = '12px';
    panel.style.color = '#e2ede7';
    panel.style.boxShadow = '0 4px 14px rgba(0,0,0,0.5)';

    const label = document.createElement('div');
    label.style.fontWeight = 'bold';
    label.style.marginBottom = '6px';
    label.style.color = '#79d2a6';
    label.textContent = '🛠️ MODELING QA — 空間導覽切換 (M0~M13)';
    panel.appendChild(label);

    const select = document.createElement('select');
    select.style.backgroundColor = '#11221a';
    select.style.color = '#ffffff';
    select.style.border = '1px solid #3d6050';
    select.style.borderRadius = '4px';
    select.style.padding = '4px 8px';
    select.style.outline = 'none';

    Object.keys(DEBUG_SPAWN_POINTS).forEach((key) => {
      const sp = DEBUG_SPAWN_POINTS[key];
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = `[${sp.milestone}] ${sp.name}`;
      select.appendChild(opt);
    });

    select.addEventListener('change', (e) => {
      this.teleportToSpawn(e.target.value);
    });

    panel.appendChild(select);
    document.body.appendChild(panel);
  }
}
