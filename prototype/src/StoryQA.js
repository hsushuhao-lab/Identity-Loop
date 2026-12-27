import {getAssetReadiness} from './art/AssetRegistry.js';
import * as THREE from 'three';
import {placeStop} from './art/YellowTag.js';
import { gameState } from './core/GameState.js';
import { soundManager } from './audio/SoundManager.js';
import { floorStateManager, GamePhase } from './core/FloorStateManager.js';
import { legendState } from './core/LegendStateManager.js';

export function installStoryQA(runtime) {
  const {
    identityManager, prefetchDestinationAssets, persistentMemory, scene, camera, renderer,
    qualitySettings, controller, cinematicDirector, worldRouter, hospitalSimulation, dutyEvents,
    uiManager, nightEquipment, touchControls, identityLoopPanel, identityRouteDirector, sightings,
    hospitalCasePanel, hospitalExcursion, echoSurvey, wallRecording, stalkerEncounters,
    goldenOpeningShock, nightThreatDirector, nightScareDirector,
    actPresentationDirector, b2FireRecapDirector, loopManager
  } = runtime;

  const findInteractable=({id,type,action}={})=>{
    const list=worldRouter.activeZoneInstance?.interactables||[];
    return list.find(o=>{
      const d=o?.userData||o;
      return (!id||d.id===id)&&(!type||d.type===type)&&(!action||d.action===action);
    });
  };
  window.__storyQA={
    gameState,persistentMemory,legendState,worldRouter,uiManager,loopManager,dutyEvents,GamePhase,floorStateManager,controller,cinematicDirector,actPresentationDirector,soundManager,b2FireRecapDirector,get itemBar(){return runtime.itemBar;},floorShaders:runtime.floorShaders,get stalkerEncounters(){return runtime.stalkerEncounters;},identityManager,identityLoopPanel,identityRouteDirector,hospitalSimulation,touchControls,qualitySettings,
    hospitalCasePanel,hospitalExcursion,nightEquipment,echoSurvey,wallRecording,sightings,nightScareDirector,goldenOpeningShock,nightThreatDirector,
    get nightPhone(){return runtime.nightPhone;},
    get identityGoodEndingDirector(){return runtime.identityGoodEndingDirector;},
    get closingDirector(){return runtime.closingDirector;},
    get patientization(){return uiManager.patientization||null;},
    getAssetReadiness,
    get stalkerEncounters(){return runtime.stalkerEncounters;},
    // Stage the knife stalker on the current floor: stalker('ward_4f'|'er_2f'|'bridge'|'ward_5f'|'first_sight'|'hunt').
    stalker:(scene='ward_4f')=>runtime.stalkerEncounters?.trigger(scene,{force:true,camera})??{ok:false,reason:'not installed'},
    prefetch:prefetchDestinationAssets,
    load:(zone,spawn)=>{worldRouter.loadZone(zone,spawn);worldRouter.activeZoneInstance?.syncStoryState?.();},
    enter:(zone,spawn)=>{
      worldRouter.loadZone(zone,spawn);
      const line=dutyEvents.onZoneEntered(zone);
      worldRouter.activeZoneInstance?.syncStoryState?.();
      if(line)uiManager.showSubtitle(line.speaker,line.text);
      return line;
    },
    setFlag:(k,v=true)=>gameState.setFlag(k,v),
    task:id=>gameState.markTaskComplete(id),
    // 指定一種突發驚嚇，不經排程器；不帶參數時回報可用種類與目前進行中的驚嚇。
    scare:kind=>{
      if(!kind)return {kinds:nightScareDirector.scheduler.catalog.map(entry=>entry.id),active:nightScareDirector.activeScare,phase:nightScareDirector.stagedPhase,suspended:nightScareDirector.suspended};
      nightScareDirector.clearActive();
      return nightScareDirector.playScare(kind,worldRouter.activeZoneInstance,worldRouter.activeZoneId,camera);
    },
    phase:p=>{floorStateManager.setPhase(p);worldRouter.activeZoneInstance?.applyGamePhase?.(p,gameState);},
    captureView:({position,target,anchorName})=>{
      const dx=target[0]-position[0],dy=target[1]-position[1],dz=target[2]-position[2];
      const yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(dy,Math.hypot(dx,dz));
      controller.teleport(position[0],position[1],position[2],yaw);
      controller.pitch=pitch;controller.updateCameraRotation();
      scene.updateMatrixWorld(true);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      const anchor=scene.getObjectByName(anchorName);
      if(!anchor||!anchor.visible)throw new Error('Story QA anchor missing or hidden: '+anchorName);
      const bounds=new THREE.Box3().setFromObject(anchor);
      if(bounds.isEmpty())throw new Error('Story QA anchor has no visible geometry: '+anchorName);
      const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      if(!frustum.intersectsBox(bounds))throw new Error('Story QA anchor is outside the camera frustum: '+anchorName);
      const points=[];
      for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
        points.push(new THREE.Vector3(x,y,z).project(camera));
      }
      const width=renderer.domElement.clientWidth,height=renderer.domElement.clientHeight;
      const minX=Math.min(...points.map(p=>(p.x+1)*.5*width)),maxX=Math.max(...points.map(p=>(p.x+1)*.5*width));
      const minY=Math.min(...points.map(p=>(1-p.y)*.5*height)),maxY=Math.max(...points.map(p=>(1-p.y)*.5*height));
      const rect={left:Math.max(0,minX),top:Math.max(0,minY),width:Math.min(width,maxX)-Math.max(0,minX),height:Math.min(height,maxY)-Math.max(0,minY)};
      if(rect.width<=2||rect.height<=2)throw new Error('Story QA anchor has no visible projected rectangle: '+anchorName);
      return {anchorName,rect,viewport:{width,height}};
    },
    lookAt:(target)=>{
      const dx=target[0]-controller.position.x,dy=target[1]-controller.position.y,dz=target[2]-controller.position.z;
      controller.yaw=Math.atan2(-dx,-dz);controller.pitch=Math.atan2(dy,Math.hypot(dx,dz));controller.updateCameraRotation();
      camera.updateMatrixWorld(true);controller.updateRaycast();
      const hits=controller.raycaster.intersectObjects(controller.interactables.filter(o=>o?.isObject3D),true);
      return {
        current:controller.currentInteractable?.id||null,
        position:controller.position.toArray(),
        hits:hits.slice(0,6).map(hit=>({name:hit.object.name,id:hit.object.userData?.id,distance:hit.distance}))
      };
    },
    interact:(query)=>{
      const obj=findInteractable(query);
      if(!obj)throw new Error('QA interactable missing '+JSON.stringify(query));
      controller.onInteract(obj.userData||obj);
    },
    // Sets one of the yellow tags up on the current floor, to look at a place before it is written down: placeTag('5f',{x,y,z,yaw}).
    placeTag:(id,places={})=>{const zone=worldRouter.activeZoneInstance;placeStop(zone,id,places);zone.yellow.sync(identityManager,true);return [...zone.yellow.objects.keys()];},
    snapshot:()=>({
      zone:worldRouter.activeZoneId,time:gameState.gameTime,
      controllerEnabled:controller.enabled,
      flags:Object.fromEntries(gameState.flags),
      tasks:[...gameState.completedTasks],
      memory:JSON.parse(JSON.stringify(persistentMemory.data)),
      legend:legendState.getState('LEGEND_BED33')
    })
  };
}
