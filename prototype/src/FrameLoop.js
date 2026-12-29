import { nightPressure } from './art/NightPressure.js';
import * as THREE from 'three';
import { animateCabinets } from './art/NightCabinets.js';
import { moveDoors } from './art/DoorTravel.js';
import {addShiftCast} from './art/ShiftCast.js';
import { arrivalMode } from './story/WardWitnesses.js';
import { people, protectedWitness } from './story/NightInterviews.js';
import {nightTransfer} from './art/NightTransfer.js';
import { porterStops } from './story/NightPorter.js';
import {addRestingGuard,postWitness,witnessInView,installWitnesses,addClinicStaff,addStaff} from './art/NightWitnesses.js';
import {clinicStaff} from './story/WardWitnesses.js';
import {tendRooms} from './world/ZoneModules.js';
import { gameState } from './core/GameState.js';
import { soundManager } from './audio/SoundManager.js';
import { comfort } from './player/ComfortSettings.js';

export function createFrameLoop(runtime,helpers,linear) {
  const {
    identityLoopMode, exploring, identityManager, loadingMask, camera, output, qualitySettings,
    torchSwitch, torch, updateAir, torchSpill, controller, cinematicDirector, worldRouter,
    uiManager, identityRouteDirector, warningLamp, sightings, dutyWatch, hospitalExcursion,
    isBaseScareBlocked, goldenOpeningShock, nightThreatDirector,
    nightScareDirector
  } = runtime;
  const {
    canInspect, noticeNightStation
  } = helpers;

  // Animation Loop
  const clock = new THREE.Clock();
  const reducedMotionQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let shiftLight=1;
  const workPlace=new THREE.Vector3();
  function syncOutputGrading(now) {
    output.uniforms.uTime.value = comfort.get('staticPaint') ? 0 : (now * 0.001) % 1000;
    output.uniforms.uShock.value = nightScareDirector.shockLevel;
    output.uniforms.lampLevel.value = Math.min(warningLamp.value, goldenOpeningShock.lampLevel, nightThreatDirector.lampLevel, nightScareDirector.lampLevel ?? 1)*shiftLight;
    const baseFov = controller.baseFov || 72;
    output.uniforms.uZoom.value = Math.max(0, Math.min(1, (baseFov - camera.fov) / 26));
  }
  function animate() {
    requestAnimationFrame(animate);
    if(runtime.gpuLost||document.hidden||document.getElementById('shift-sheet')?.open)return;
    // The floor's programs are still being built: nothing moves until it can be seen.
    if(runtime.floorShaders?.hold())return;
    // One failing step must not freeze the picture: report it and still draw.
    try{frame();}
    catch(error){
      runtime.errorBoundary?.frameFailed(error)??console.error('[frame] step failed',error);
      try{if(!document.body.classList.contains('identity-ending-playing')){syncOutputGrading(performance.now());qualitySettings.render(performance.now());}}catch{}
    }
  }
  function frame() {
    const rounds=runtime.rounds;
    const delta = Math.min(clock.getDelta(), 0.1);

    controller.update(delta);
    if (torchSwitch.checked) {
      if (controller.reduceHeadBob) {
        torch.position.x = 0.16;
        torch.position.y = -0.17;
      } else {
        torch.position.x = 0.16 + Math.sin(controller.bobTimer * 0.5) * 0.009;
        torch.position.y = -0.17 + controller.bobOffset * 0.65;
      }
      torchSpill.position.copy(torch.position);
      const shockFlicker = nightScareDirector.shockLevel > 0.05
        ? 1 - nightScareDirector.shockLevel * (0.28 + 0.16 * Math.sin(performance.now() * 0.012))
        : 1;
      const overload = nightThreatDirector.torchOverload;
      const overloadFlicker = overload > 0
        ? (reducedMotionQuery?.matches ? 0.12 : (Math.sin(performance.now() * 0.015) > 0.72 ? 0.28 : 0.05))
        : 1;
      torch.intensity = 8.2 * shockFlicker * overloadFlicker;
      torchSpill.intensity = 2.4 * shockFlicker * overloadFlicker;
    }
    updateAir(torch,torchSwitch.checked?torch.intensity/8.2:0,delta,reducedMotionQuery?.matches,qualitySettings.mode==='performance');
    animateCabinets(worldRouter.activeZoneInstance,delta);
    moveDoors(worldRouter.activeZoneInstance,delta,reducedMotionQuery?.matches,performance.now(),controller.position);
    runtime.ownHands?.update(delta,!!runtime.stalkerEncounters?.busy);
    if(identityLoopMode&&!exploring){
      const zone=worldRouter.activeZoneInstance;
      if(zone.shiftCast===undefined)zone.shiftCast=addShiftCast(zone,worldRouter.activeZoneId)||null;
      if(zone.shiftCast){
        const card=document.querySelector('.ward-card[open]');
        const voice=uiManager.subtitleEl.classList.contains('visible')&&uiManager.subtitleSpeakerEl.textContent;
        const actor=card?.dataset.witness||(voice&&/急診/.test(voice)?'triage':voice&&/第二院區/.test(voice)?'ward5':'');
        zone.shiftCast(delta,controller.position,actor,identityManager.runSave);
      }
    }
    if(worldRouter.activeZoneId==='first_campus_3f'){
      const office=worldRouter.activeZoneInstance;
      office.loanKey.visible=office.loanKey.userData.interactable=!gameState.getFlag('ARCHIVE_ACCESS_KEY');
      if(!office.secretary&&!office.adminOfficeDoor.closed){
        office.secretary=addStaff(office,['admin','林佩文','科秘書',-20.55,7.58,-Math.PI/2,0xead9bc]);

      }
      office.secretary?.(delta,controller.position,!controller.enabled,false);
    }
    if(!identityLoopMode&&worldRouter.activeZoneId==='second_campus_1f'){
      const zone=worldRouter.activeZoneInstance;
      zone.watch??=postWitness(zone,worldRouter.activeZoneId,0);
      zone.watch.tick(delta,controller.position,!controller.enabled,false);
    }
    (worldRouter.activeZoneInstance?.openWard||worldRouter.activeZoneInstance?.salon)?.tick(delta,controller.position,uiManager.dialogueSequence?.lines[0]?.speaker);
    if(worldRouter.activeZoneId==='second_campus_2f'){
      const zone=worldRouter.activeZoneInstance;
      zone.restGuard??=addRestingGuard(zone);
      const awake=!!document.querySelector('.ward-card[data-cut="rest"][open]')||
        (uiManager.subtitleEl.classList.contains('visible')&&uiManager.subtitleSpeakerEl.textContent.includes('陳國安'));
      zone.restGuard(delta,controller.position,awake);
    }
    if(identityLoopMode&&!exploring&&people[worldRouter.activeZoneId]){
      const zone=worldRouter.activeZoneInstance;
      const key=worldRouter.activeZoneId,[id,name]=people[key];
      const run=identityManager.runSave,evidence=run.evidence;
      if(key==='first_campus_1f'){
        zone.clinicActors??=addClinicStaff(zone,clinicStaff);
        const speaker=document.querySelector('.ward-card[data-witness]')?.dataset.witness;
        for(const actor of zone.clinicActors)actor.tick(delta,controller.position,speaker===actor.clinicId,false);
      }
      // Staff are present from entry. Only their reaction waits for a clear sight line.
      zone.interviewActor??=postWitness(zone,key,run.runSeed);
      const scares=document.getElementById('rounds-scares')?.checked;
      if(scares&&!run.encounters?.includes(id)&&!(zone.lookDelay>0)){
        zone.lookDelay=.22;
        const mode=arrivalMode(run.runSeed,Object.keys(people).indexOf(key),scares);
        const quiet=controller.enabled&&!uiManager.dialogueSequence&&!identityRouteDirector.busy&&!cinematicDirector.activeId;
        if(mode!=='fixed'&&quiet&&witnessInView(zone,zone.interviewActor.actor,camera)){
          (run.encounters??=[]).push(id);
          identityManager.save();
          soundManager.playFootstep();
        }
      }
      if(zone.lookDelay>0)zone.lookDelay-=delta;
      const speaking=document.querySelector('.ward-card[data-witness]')?.dataset.witness===id||
        (uiManager.subtitleEl.classList.contains('visible')&&uiManager.subtitleSpeakerEl.textContent.endsWith('・'+name));
      zone.interviewActor.tick(delta,controller.position,speaking,!!evidence['silence:'+id]&&!evidence['ally:'+id]||protectedWitness(key,identityManager.currentIdentity,evidence));
    }
    if(identityLoopMode&&!exploring&&worldRouter.activeZoneId==='first_campus_4f'){
      const zone=worldRouter.activeZoneInstance;
      zone.animateBedside??=installWitnesses(zone,'14',true);
      zone.animateBedside(delta,controller.position,uiManager.dialogueSequence&&identityRouteDirector.bindingFor().id==='408C_BED_PLAQUE'?'bed':null);
    }
    // A single countdown advances in playable time, never during a conversation.
    if(controller.enabled&&!uiManager.dialogueSequence&&!cinematicDirector.activeId&&
       !controller.mouseLookBlocked()&&!gameState.getFlag('PHONE_RING_ACTIVE')){
      worldRouter.scareCast?.schedule.tick(delta,worldRouter.activeZoneInstance);
    }
    worldRouter.update(delta);
    if(worldRouter.activeZoneInstance?.zoneGroup){
      const work=identityRouteDirector?.boundTarget?.object,place=work?.getWorldPosition?.(workPlace)||null;
      tendRooms(worldRouter.activeZoneInstance,worldRouter.activeZoneId,delta,{
        seed:identityManager?.runSave?.runSeed||0,manager:identityLoopMode&&!exploring?identityManager:null,controller,sound:soundManager,ui:uiManager,torch:torchSwitch.checked&&torch.intensity>1,avoid:place,
        scares:document.getElementById('rounds-scares')?.checked!==false,calm:!!reducedMotionQuery?.matches,
        quiet:controller.enabled&&!uiManager.dialogueSequence&&!cinematicDirector.activeId&&!controller.mouseLookBlocked()&&!identityRouteDirector?.busy&&
          !gameState.getFlag('PHONE_RING_ACTIVE')&&!runtime.stalkerEncounters?.busy&&!nightThreatDirector?.active&&!nightScareDirector?.stalker?.active
      });
    }
    // The yellow tags of the floor: what swings, whistles, runs on a rail or comes on (art/YellowTag.js).
    worldRouter.activeZoneInstance?.yellow?.update(delta,{manager:identityLoopMode&&!exploring?identityManager:null,eye:controller.position,sound:soundManager,ui:uiManager,
      calm:!!reducedMotionQuery?.matches,torch:torchSwitch.checked,hunted:!!identityRouteDirector?.hunting||!!runtime.stalkerEncounters?.busy,quiet:controller.enabled&&!uiManager.dialogueSequence&&!cinematicDirector.activeId&&!identityRouteDirector?.busy});
    const stop=porterStops[worldRouter.activeZoneId];
    // What a rule on the sheet of 316 has come to (story/DutyRules.js): said when nobody is speaking and nobody is after him.
    dutyWatch?.(delta,canInspect()&&!controller.mouseLookBlocked()&&!gameState.getFlag('PHONE_RING_ACTIVE')&&!identityRouteDirector?.busy&&!identityRouteDirector?.hunting&&!runtime.stalkerEncounters?.busy);
    if(sightings||stop){
      const quiet=(exploring?rounds.canAct():canInspect())&&!controller.mouseLookBlocked()&&!gameState.getFlag('PHONE_RING_ACTIVE');
      sightings?.tick(delta,quiet);
      if(stop){
        const zone=worldRouter.activeZoneInstance;
        zone.porter??=nightTransfer(zone,stop,controller,soundManager);
        zone.porter(delta,quiet,document.getElementById('rounds-scares')?.checked);
      }
    }
    const floor=worldRouter.activeZoneInstance;
    const line=floor?.lineLamp;
    // A detour can leave a different floor's call pending. Drive only the local handset.
    const ringing=gameState.getFlag('PHONE_RING_ACTIVE')&&soundManager.phoneRingActive;
    const pulse=2.1+1.2*Math.sin(performance.now()*.008);
    // Someone is waiting on a line that does not ring (story/SideReplies.js).
    if(line)line.material.emissiveIntensity=ringing?pulse:floor.lineWaiting?1.5+Math.sin(performance.now()*.003):0;
    // The amber lamp on the 316 desk phone belongs to the story's own call.
    const deskLamp=floor?.levelInstance?.deskLineLamp;
    if(deskLamp)deskLamp.material.emissiveIntensity=ringing&&identityRouteDirector?.bindingFor()?.id==='316_PHONE'?pulse:0;
    const station=worldRouter.activeZoneInstance?.nightStation;
    if(station && !station.printRequested && !loadingMask.isConnected) void station.loadPrint().catch(error=>console.warn('[art] night enamel unavailable',error));
    if(rounds){
      if(rounds.canAct())nightScareDirector.updateStalkerOnly(delta,worldRouter.activeZoneInstance,camera);
      else if(nightScareDirector.stalker.active)nightScareDirector.clearActive();
      rounds.update(delta);syncOutputGrading(performance.now());qualitySettings.render(performance.now());return;
    }
    if(identityLoopMode && station && !station.seen && controller.enabled && !identityRouteDirector.busy && !uiManager.dialogueSequence){
      const p=controller.position, s=station.root.position;
      const front=(p.x-s.x)*station.frontX+(p.z-s.z)*station.frontZ;
      if(front>=0 && p.distanceToSquared(s)<14.44) noticeNightStation(station);
    }
    if(identityLoopMode){
      if(!hospitalExcursion.active&&!hospitalExcursion.transitioning&&!document.querySelector('dialog.ward-card[open]')){identityRouteDirector.update();runtime.nightPhone?.update(delta);worldRouter.activeZoneInstance?.pianoNight?.(delta,{position:controller.position,quiet:!!runtime.nightPhone?.undisturbed,sound:soundManager});}
      goldenOpeningShock.update(delta,worldRouter.activeZoneInstance,worldRouter.activeZoneId,camera);
      const pressure=nightPressure(gameState.gameTime);
      shiftLight=THREE.MathUtils.damp(shiftLight,pressure.light,1.2,delta);
      if(controller.enabled&&nightThreatDirector.isEnabled()&&!isBaseScareBlocked())soundManager.nightPulse(pressure.pulse);
      runtime.stalkerEncounters?.update(delta,worldRouter.activeZoneInstance,worldRouter.activeZoneId,camera);
      nightThreatDirector.update(delta,worldRouter.activeZoneInstance,worldRouter.activeZoneId,camera,pressure.pace);
      nightScareDirector.update(delta,worldRouter.activeZoneInstance,worldRouter.activeZoneId,camera,gameState.gameTime);
      if(!document.body.classList.contains('identity-ending-playing')){syncOutputGrading(performance.now());qualitySettings.render(performance.now());}
      return;
    }
    linear.update();
    syncOutputGrading(performance.now());
    qualitySettings.render(performance.now());
  }

  return animate;
}
