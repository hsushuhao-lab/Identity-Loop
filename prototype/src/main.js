import {chooseShift} from './ui/ShiftMenu.js';
import {showShiftSheet} from './ui/ShiftSheet.js';
import {ruleWatch} from './ui/RuleSlip.js';
import {enableQuestionKeys} from './ui/AskWitness.js';
import {enableConfrontationKey} from './ui/ConfrontationPanel.js';
import './ui/confrontation.css';
import {truthsByNight} from './story/Confrontation.js';
import {shiftChapter} from './story/ShiftStory.js';
import {makeShiftWarning} from './art/ShiftWarning.js';
import {ruleSightings} from './art/RuleSightings.js';
import {shiftHauntings} from './art/ShiftHauntings.js';
import {patrolLine} from './story/NightPorter.js';
import { ScareCast } from './art/ScareCast.js';
import { NightScareDirector } from './art/NightScareDirector.js';
import { GoldenOpeningShock } from './art/GoldenOpeningShock.js';
import { torchAir } from './art/TorchAir.js';
import { NightThreatDirector } from './art/NightThreatDirector.js';
import { installStalkerEncounters } from './story/StalkerEncounters.js';
import { waysOut } from './art/NavGuide.js';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { paintNight } from './art/PaintedNight.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { readRoomReflection } from './art/OpeningArtPack.js';
import { auditSceneMaterials } from './art/MaterialRegistry.js';
import { prepareZoneWithRetry } from './art/ZoneReadiness.js';
import { zoneAssetManifest, preloadZoneEssential, preloadZoneOptional } from './art/ZoneAssetManifest.js';
import { refineIndoorSurfaces } from './art/MaterialRegistry.js';
import { preloadArtPass2 } from './art/ArtPass2Assets.js';
import { IdentityRouteDirector } from './story/IdentityRouteDirector.js';
import { ROUTE_STEPS } from './story/IdentityRoutes.js';
import { anonymousNarrative, maskIdentity } from './story/IdentityPrivacy.js';
import { HospitalSimulation } from './core/HospitalSimulation.js';
import { LightSlots, shareLightLoops } from './art/LightSlots.js';
import { FloorShaders } from './art/FloorShaders.js';
import { OwnHands } from './art/OwnHands.js';
import { NightEquipment } from './story/NightEquipment.js';
import {VentCase} from './story/VentCase.js';
import {HospitalExcursion} from './story/HospitalExcursion.js';
import {EchoSurvey} from './optional/EchoSurvey.js';
import {WallRecording} from './story/WallRecording.js';
import { TouchControls, installEvidenceZoom } from './player/TouchControls.js';
import { QualitySettings } from './art/QualitySettings.js';
import {zones as roundsZones,serviceFloors} from './story/OpenCase.js';
import './ui/rounds.css';
import {withLoadDeadline} from './art/LoadDeadline.js';
import {CATEGORIES,SIGN_OUT_TEXT,notesFor,scratchedText,shiftRound} from './story/CaseNotes.js';
import {nightEntries} from './story/NightPromises.js';
import {XIAOMAN,handSeen,handsOnGlass,sheCame,whatIsKnown} from './story/Xiaoman.js';
import './ui/ward-dialogue.css';
import './ui/night-dialogue.css';
import './ui/theme.css';
import './ui/dialogue-stage.css';
import './ui/sign-out.css';
import {installDialogueStage} from './ui/DialogueStage.js';
import { gameState } from './core/GameState.js';
import { DutyEventManager } from './core/DutyEventManager.js';
import { prepareAllFloors,anticipateFloor } from './world/ZoneModules.js';
import { FPSController } from './player/FPSController.js';
import { UIManager } from './ui/UIManager.js';
import { soundManager } from './audio/SoundManager.js';
import { persistentMemory as classicMemory, PersistentMemory } from './core/PersistentMemory.js';
import { LoopManager } from './core/LoopManager.js';
import { CinematicDirector } from './story/CinematicDirector.js';
import { ActPresentationDirector } from './story/ActPresentationDirector.js';
import { nightOf, questionLog } from './story/NightQuestions.js';
import { renderCaseStatus, renderQuestionLog } from './ui/QuestionLog.js';
import { STATUS_TEXT, caseStatus, lackingLine } from './story/CaseStatus.js';
import { headerText } from './story/BedOrders.js';
import { askOf, tallyLine } from './story/CoreDilemma.js';
import { NightPhone } from './ui/NightPhone.js';
import { speakerRole } from './ui/AskWitness.js';
import { ItemBar } from './ui/ItemBar.js';
import { closingDue } from './story/IdentityLoopEndings.js';
import { endingContext, openingCard } from './story/EndingScript.js';
import { FinalSuccessDirector } from './story/FinalSuccessDirector.js';
import { B2FireRecapDirector } from './story/B2FireRecapDirector.js';
import { IdentityManager, IDENTITY_STORAGE_KEY, QA_STORAGE_PREFIX } from './core/IdentityManager.js';
import { IdentityLoopPanel } from './ui/IdentityLoopPanel.js';
import { WorldRouter } from './world/WorldRouter.js';

import { bindPlayerSettings } from './PlayerSettings.js';
import { createShiftEvents } from './ShiftEvents.js';
import { installInteractions } from './InteractionRouter.js';
import { createFrameLoop } from './FrameLoop.js';
import { namespacedStorage } from './core/SafeStorage.js';
import { createErrorBoundary } from './core/ErrorBoundary.js';
import { installSaveNotice, showSystemNotice } from './ui/SystemNotice.js';
// main.js - Night Corridor Act 1

// Errors nobody caught: offer a reload while starting, tell the player once and
// hand back stranded input while the shift is running.
let recoverStrandedInput=()=>false;
const errorBoundary=createErrorBoundary({
  target:window,
  onBootFailure:()=>window.openingScreen.failed('啟動時出了狀況，請重新載入。'),
  onRuntimeFailure:()=>showSystemNotice('fault','剛才有個環節出了錯，已經略過。畫面若停住請重新載入，這一班會從這一章接回去。',
    {tone:'warn',duration:12000,action:{label:'重新載入',run:()=>location.reload()}}),
  recoverInput:()=>recoverStrandedInput()
});
window.openingScreen.moduleReady();
const identityLoopMode=new URLSearchParams(location.search).get('mode')!=='linear';
const query=new URLSearchParams(location.search);
const exploring=query.get('mode')==='explore';
document.body.classList.toggle('open-rounds',exploring);
const roundsStorage={
  getItem(key){try{return localStorage.getItem('Explore_'+key)}catch{return null}},
  removeItem(key){try{localStorage.removeItem('Explore_'+key)}catch{}},
  setItem(key,value){try{localStorage.setItem('Explore_'+key,value)}catch{document.body.classList.add('no-rounds-save')}}
};
// Decide before loading a chapter, drawing an identity or starting the world clock.
soundManager.installUnlockHandlers();
const home=identityLoopMode&&!exploring&&query.get('qa')!=='story';
const selection=home?await chooseShift():null;
// ?qa=story fixtures play in their own save slot. A shared QA link, with or
// without identity=, can never replace the shift a player has in progress.
const qaStorage=query.get('qa')==='story'?namespacedStorage(QA_STORAGE_PREFIX):undefined;
const identityManager=new IdentityManager(exploring?roundsStorage:qaStorage);
installSaveNotice(identityManager);
if(selection==='restart'){
  identityManager.startNewRun({restart:true});
  clearShiftMemory(classicMemory);
}
const forcedIdentity=new URLSearchParams(location.search).get('identity');
// Only a QA fixture may name its doctor, and it does so in the QA slot. A
// mistyped identity= is ignored instead of stopping the page from starting.
if(identityLoopMode&&forcedIdentity&&new URLSearchParams(location.search).get('qa')==='story'){
  try{identityManager.startNewRun({forceIdentity:forcedIdentity,restart:true});}
  catch(error){console.warn('[qa] identity= ignored',error);}
}
if(identityLoopMode)identityManager.restoreOrStartRun();
// Chapter fixtures normally begin with the player already on duty.
const fixture=query.get('qa')==='story'&&query.get('briefing')!=='1';
let briefing=identityLoopMode&&!exploring&&!fixture&&!identityManager.runSave.inducted&&
  !!identityManager.currentRouteStep&&!identityManager.runSave.runEnded&&identityManager.runSave.currentRouteStep===0&&
  !identityManager.runSave.m1HandoffCheckpoint&&!identityManager.runSave.completedStoryModules.length;
// Until the sign-out nothing on screen says whose shift this is.
maskIdentity(()=>identityLoopMode?identityManager.currentIdentity:null);
const chapter=()=>shiftChapter(identityManager.runSave,identityManager.currentRouteStep);
document.body.classList.toggle('identity-route-mode',identityLoopMode);

// Read the first sheet while the scene loads. Both must finish before gameplay.
const introduction=briefing?new Promise(resolve=>showShiftSheet(true,resolve)):null;
gameState.addListener((event,data)=>{
  if(event==='flag_changed'&&data.flag==='PHONE_RING_ACTIVE'){
    if(data.val)soundManager.startPhoneRing();else soundManager.stopPhoneRing();
  }
  if(event==='loop_reset')soundManager.stopPhoneRing();
});
const requestedOpeningZone = new URLSearchParams(location.search).get('zone');
const savedFloor=exploring&&identityManager.runSave.rounds?.floor;
const openingZoneId = roundsZones[savedFloor] || (identityLoopMode ? (ROUTE_STEPS[identityManager.currentRouteStep]?.zoneId||'first_campus_3f') : (zoneAssetManifest[requestedOpeningZone] ? requestedOpeningZone : 'first_campus_3f'));
const loadingMask=document.getElementById('asset-loading-mask');
const loadingMessage=document.getElementById('asset-loading-message');
const loadingRetry=document.getElementById('asset-loading-retry');
async function prepareOpeningAssets(){
  performance.mark('opening:assets-start');
  loadingMessage.textContent='正在載入場景…';
  window.openingScreen.watch('場景資料仍在下載，完成後會自動進入。');
  try{
    await withLoadDeadline(async()=>{
      await preloadZoneEssential(openingZoneId,{routeStep:identityLoopMode?identityManager.currentRouteStep:null});
    });
  }catch(error){
    window.openingScreen.failed('場景資料下載失敗，請重新載入。');
    throw error;
  }
  loadingMessage.textContent='正在建立場景與光照…';
  window.openingScreen.watch(loadingMessage.textContent);
  performance.mark('opening:assets-ready');
}
const prefetchDestinationAssets = async destination => {
  const zoneId=destination?.zoneId;
  if (destination.allowCancel) await prepareZoneWithRetry(zoneId, {allowCancel:true});
  else await prepareZoneWithRetry(zoneId);
  void preloadZoneOptional(zoneId).catch(error => console.warn('[art] optional zone asset preload failed', error));
};
const persistentMemory=exploring?new PersistentMemory(roundsStorage):classicMemory;

// Setup Three.js Scene & Renderer
performance.mark('opening:renderer-start');
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x201c19);
scene.fog = new THREE.FogExp2(0x2a2522, 0.018);

const camera = new THREE.PerspectiveCamera(
  68,
  window.innerWidth / window.innerHeight,
  0.1,
  420 // the far shore of the lake (art/SiteView.js), from the farthest corner of either house
);

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: false }); }
catch {
  window.openingScreen.done();
  loadingMessage.textContent='此瀏覽器目前無法啟動 3D 畫面。請啟用硬體加速，或改用支援 WebGL2 的瀏覽器。';
  loadingRetry.hidden=false; loadingRetry.onclick=()=>location.reload();
  await new Promise(()=>{});
}
// Start reading the packed lighting data before model decoding takes the main thread.
const openingReflection=readRoomReflection();
const openingAssetsReady=prepareOpeningAssets();
// Debug fixtures can teleport synchronously. Normal travel always prepares
// the destination through the same readiness and retry path as its artwork.
const debugFloors=(query.get('qa')==='story'&&!query.has('entryOnly'))||query.has('debug')||query.has('spawn')
  ? prepareAllFloors() : null;
// Dispatch the asset queue's microtasks before lighting and reflections take the main thread.
await new Promise(resolve=>setTimeout(resolve,0));
RectAreaLightUniformsLib.init();
// Keep one WebGL2 loop over the lamps and light panels. Unrolling duplicates the full
// light sums for every lamp in every shader (art/LightSlots.js).
THREE.ShaderChunk.lights_fragment_begin=shareLightLoops(THREE.ShaderChunk.lights_fragment_begin);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
container.appendChild(renderer.domElement);
const reflection=await openingReflection;
if(reflection){
  scene.environment=new THREE.DataTexture(reflection,384,512,THREE.RGBAFormat,THREE.HalfFloatType,
    THREE.CubeUVReflectionMapping,THREE.ClampToEdgeWrapping,THREE.ClampToEdgeWrapping,THREE.LinearFilter,THREE.LinearFilter);
  scene.environment.needsUpdate=true;
  performance.mark('opening:reflection-ready');
}else{
  const reflectionRoom = new RoomEnvironment();
  const reflectionGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = reflectionGenerator.fromScene(reflectionRoom, .04).texture;
  reflectionRoom.dispose();
  reflectionGenerator.dispose();
}
scene.environmentIntensity = .25;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const output = new OutputPass();
const paintStrength=paintNight(output);
composer.addPass(output);
const qualitySettings = new QualitySettings(renderer, composer, paintStrength);
// Reading a program's log waits for it; only a developer wants the log.
renderer.debug.checkShaderErrors=!!import.meta.env.DEV||query.get('debug')==='1';
const settingsRoot=document.getElementById('quality-settings');
if(exploring||!identityLoopMode){
  const home=document.createElement('a');
  home.href='?mode=classic';
  home.textContent='回到夜班';
  settingsRoot.append(home);
}
let gpuLost=false;
renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  gpuLost=true;
  document.exitPointerLock?.();
  const recovery=document.createElement('div');recovery.id='context-recovery';
  recovery.innerHTML='<p>3D 畫面中斷，遊戲已暫停。可從上次紀錄以流暢模式重開。</p><button>以流暢模式重開</button>';
  recovery.querySelector('button').onclick=()=>{
    try{localStorage.setItem('IdentityLoop_Quality_v1','performance')}catch{}
    location.reload();
  };
  document.body.append(recovery);
});
renderer.domElement.addEventListener('webglcontextrestored',()=>{
  qualitySettings.apply('performance');
  document.getElementById('context-recovery')?.remove();
  gpuLost=false;
});
const torchSwitch=document.querySelector('#rounds-light');
const torch=new THREE.SpotLight(0xffe3b8,8.2,11,.42,.82,1.45);
torch.name='RoundsTorch';
const updateAir=torchAir(camera);
torch.position.set(.16,-.17,-.05);
torch.target.position.set(.02,-.12,-3);
torch.castShadow=true;
torch.shadow.mapSize.set(512,512);
torch.shadow.normalBias=.014;
torch.shadow.camera.near=.16;
torch.shadow.camera.far=torch.distance;
const torchSpill=new THREE.SpotLight(0x98bcae,2.4,15.5,.86,.92,1.3);
torchSpill.name='RoundsTorchSpill';
torchSpill.position.copy(torch.position);
torchSpill.target.position.copy(torch.target.position);
torchSpill.castShadow=false;
// Keep the shader light and shadow counts stable during a patrol blackout.
camera.add(torch,torch.target,torchSpill,torchSpill.target);
scene.add(camera);
let torchReady=false;
torchSwitch.onchange=()=>{
  torch.intensity= torchSwitch.checked ? 8.2 : 0;
  torchSpill.intensity= torchSwitch.checked ? 2.4 : 0;
  torch.shadow.autoUpdate=torchSwitch.checked;
  torch.shadow.needsUpdate=torchSwitch.checked;
  if(torchReady)soundManager.playTorchToggle(torchSwitch.checked);
};
document.addEventListener('keydown',event=>{
  if(event.code!=='KeyF'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
  if(event.target.matches?.('input,select,textarea,[contenteditable]')||
      document.querySelector('.modal-overlay.active,.cutscene-overlay.active,#asset-loading-mask,#identity-loop-panel.visible,#quality-settings[open],dialog.ward-card[open]'))return;
  torchSwitch.click();
});
performance.mark('opening:renderer-ready');
// GPU setup and network requests are independent. World factories below
// still receive their complete models, materials and reflection environment.
await openingAssetsReady;
if(debugFloors)await debugFloors;

// Instantiate FPS Controller
const controller = new FPSController(
  camera,
  renderer.domElement,
  [],
  [],
  []
);
const cinematicDirector = new CinematicDirector({ camera, controller, gameState });

// Instantiate World Router
const worldRouter = new WorldRouter(scene, camera, controller);
controller.getZoneId = () => worldRouter.activeZoneId;
bindPlayerSettings(controller);
let hospitalStorage; try { hospitalStorage = exploring?roundsStorage:(qaStorage||localStorage); } catch {}
const hospitalSimulation = new HospitalSimulation({ storage: hospitalStorage, runKey: identityLoopMode ? identityManager.runSave.runSeed : 'linear-session' });
window.addEventListener('pagehide',()=>hospitalSimulation.save());
document.addEventListener('visibilitychange',()=>{if(document.hidden)hospitalSimulation.save();});
worldRouter.hospitalSimulation = hospitalSimulation;
window.worldRouter = worldRouter;
window.__materialAudit = () => ({
  zoneId: worldRouter.activeZoneId,
  ...auditSceneMaterials(worldRouter.activeZoneInstance?.zoneGroup)
});
const dutyEvents = new DutyEventManager(gameState);
persistentMemory.applyToGameState(gameState);
gameState.setFlag('FAST_PATH_3F',persistentMemory.data.loopCount>=1);

// Instantiate UI Manager
let uiManager;
uiManager = new UIManager(
  gameState,
  () => {
    controller.enabled = true;
    // A keyboard-only archive visit can also be the first mouse activation.
    queueMicrotask(()=>controller.requestPointerLock());
  },
  () => {
    controller.enabled = true;
    controller.resumeLook();
  }
);

controller.dialogueOpen=()=>Boolean(uiManager.dialogueSequence);
controller.mouseLookBlocked=()=>document.hidden||settingsRoot.open||Boolean(document.querySelector(
  '.modal-overlay.active,.cutscene-overlay.active,#identity-loop-panel.visible,#asset-loading-mask,.identity-ending-playing,dialog[open]'
));
uiManager.onDialogueChange=active=>{
  if(active)controller.pauseLook();else controller.resumeLook();
  controller.onInputState?.();
};
installDialogueStage({ui:uiManager,controller});

if (identityLoopMode && !exploring) {
  const baseRecordEvidence = identityManager.recordEvidence.bind(identityManager);
  identityManager.recordEvidence = evidence => {
    const alreadyKnown = Boolean(evidence?.id && identityManager.runSave?.evidence?.[evidence.id]);
    const recorded = baseRecordEvidence(evidence);
    if (recorded && !alreadyKnown && !loadingMask?.isConnected && !/^(asked:|rule:|4b:|route:)/.test(evidence.id)&&!identityRouteDirector.busy) {
      const label = evidence?.label || evidence?.summary || String(evidence?.visibleText || '').split('｜')[0] || '';
      uiManager.showEvidenceToast?.(label);
    }
    return recorded;
  };
}

if(identityLoopMode&&!exploring){
  const sheetButton=document.getElementById('journal-sheet');
  sheetButton.hidden=false;
  sheetButton.onclick=()=>showShiftSheet(false,()=>sheetButton.focus(),undefined,identityManager.runSave);
  uiManager.currentShift=chapter;
  uiManager.shiftManager=identityManager;
  enableConfrontationKey();
  enableQuestionKeys();
  uiManager.updateTime();
  // Tonight's question stays on the panel; the notebook opens on all of them, in order.
  uiManager.nightQuestion=()=>nightOf(identityManager.currentIdentity,identityRouteDirector.step)?.ask||'';
  uiManager.standing=()=>headerText(identityManager.runSave);
  uiManager.nightLacking=()=>{const line=lackingLine(identityManager);return line&&{head:STATUS_TEXT.lacking,line,ready:line===STATUS_TEXT.ready};};
  uiManager.renderQuestionLog=container=>{
    renderCaseStatus(container,caseStatus(identityManager),STATUS_TEXT.title,anonymousNarrative,{ask:askOf(identityManager),tally:tallyLine(identityManager)});
    const told=truthsByNight(identityManager);
    return renderQuestionLog(container,questionLog(identityManager).map((row,i)=>({...row,said:told[i]})),anonymousNarrative);
  };
}
uiManager.identityMediaContext=()=>identityLoopMode?{identity:identityManager.currentIdentity,step:identityManager.currentRouteStep,zoneId:worldRouter.activeZoneId}:null;
uiManager.openFieldNotes = () => {
  if(rounds){rounds.map.open();return true;}
  if (!controller.enabled || uiManager.dialogueSequence || identityManager.runSave.runEnded ||
      document.querySelector('.modal-overlay.active, .cutscene-overlay.active, #identity-loop-panel.visible, #asset-loading-mask, #quality-settings[open]')) return false;
  controller.resetInput();
  controller.enabled = false;
  const rawEntries = nightEntries(identityManager.runSave.evidence).filter(item=>!String(item?.id||'').startsWith('x17:'));
  const structuredEntries = rawEntries.map(item => {
    const id = String(item?.id || '');
    const text = anonymousNarrative(item.visibleText || item.summary || item.label || '舊版筆記字跡不清');
    let group = 'field';
    let groupLabel = '現場搜證';
    if (/^(rule:|4b:)/.test(id)) {
      group = 'rumor';
      groupLabel = '值班守則';
    } else if (/^(truth:|paper:|porter:|promise:|line:|ally:|ward:|er:|clinic:|CLINIC_|linked:|silence:)/i.test(id) || item?.category === 'witness') {
      group = 'witness';
      groupLabel = '證人與約定';
    } else if (/^(stairs:|found:|night-station:|cabinet:|call:)/.test(id)) {
      group = 'field';
    } else if (item?.category === 'route' || /^(archive:|office:|patrol:|m[0-9]|main|memory)/i.test(id)) {
      group = 'main';
      groupLabel = '值班記事';
    }
    return { text, group, groupLabel };
  });
  // Tonight's own notes come first: they are what the sign-out will ask for.
  const tab=Object.fromEntries(CATEGORIES.map(({id,label})=>[id,label]));
  structuredEntries.unshift(...notesFor(identityManager).reverse().map(note=>({
    text:note.source+'　'+(note.scratched?scratchedText(note.text)+SIGN_OUT_TEXT.scratched:note.text),
    group:'note-'+note.cat,groupLabel:'今晚我記下的・'+tab[note.cat]
  })));
  structuredEntries.unshift(...whatIsKnown(identityManager.runSave).reverse().map(text=>({text,group:'note-person',groupLabel:'今晚我記下的・'+XIAOMAN.name})));
  structuredEntries.unshift(...(uiManager.fieldLeads||[]).map(item=>({
    text:item.main?item.text:[item.text,item.tie,item.way].filter(Boolean).join('　'),
    group:item.main?'main':'todo',groupLabel:item.main?'下一站':'順路可以看看'
  })));
  const entries = structuredEntries.map(item => item.text);
  uiManager.openJournal(entries, {
    metaText:'',
    structuredEntries
  });
  return true;
};
const nightEquipment = new NightEquipment({ ui:uiManager, manager:uiManager.shiftManager, controller, worldRouter,
  simulation: hospitalSimulation, stalker: () => runtime.stalkerEncounters || null, sound: soundManager });
const touchControls = new TouchControls(controller, {
  blocked: () => Boolean(document.querySelector('.modal-overlay.active, .cutscene-overlay.active, #asset-loading-mask, .identity-ending-playing, details#quality-settings[open], #identity-loop-panel.visible, dialog.ward-card[open]')),
  inspect: item => { if (item) uiManager.showSubtitle('觀察', identityLoopMode ? anonymousNarrative(item.label) : item.label, 3000); },
  journal: () => identityLoopMode ? uiManager.openFieldNotes() : document.body.classList.toggle('touch-objective-open'),
  hasDialogue: () => Boolean(uiManager.dialogueSequence),
  notify:text=>uiManager.showSubtitle('操作',text,2600),
  continueDialogue: () => { if (uiManager.dialogueSequence) document.dispatchEvent(new KeyboardEvent('keydown', { code:'KeyE', key:'e', bubbles:true })); }
});
const touchTorch=document.getElementById('touch-torch');
touchTorch.onclick=()=>torchSwitch.click();
torchSwitch.checked=true;
torchSwitch.onchange();
torchReady=true;
touchTorch.setAttribute('aria-pressed','true');
torchSwitch.addEventListener('change',()=>touchTorch.setAttribute('aria-pressed',String(torchSwitch.checked)));
document.getElementById('touch-objective').addEventListener('click',()=>{
  if(!document.body.classList.contains('touch-objective-open'))uiManager.closeTaskGuide?.();
});
document.addEventListener('keydown',event=>{
  if(!['KeyH','KeyJ'].includes(event.code)||event.repeat||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
  if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||document.hidden||identityManager.runSave.runEnded||
     event.target.isContentEditable||event.target.matches?.('input,select,textarea')||
     document.querySelector('.modal-overlay.active,.cutscene-overlay.active,#asset-loading-mask,#identity-loop-panel.visible,#quality-settings[open],.identity-ending-playing'))return;
  if(event.code==='KeyH'&&document.getElementById('task-panel')?.classList.contains('folded'))document.getElementById('task-fold')?.click();
  const button=document.getElementById(event.code==='KeyJ'?'task-fold':'task-guide');
  if(button?.getClientRects().length)button.click();
});
installEvidenceZoom();

const identityLoopPanel=new IdentityLoopPanel(identityManager,{debug:new URLSearchParams(location.search).get('qa')==='story'||new URLSearchParams(location.search).get('debug')==='1',onNewRun:restartFreshExperience});
let identityGoodEndingDirector=null;
let endingModulePromise=null;
async function playIdentityGoodEnding(result,{replay=false}={}){
  if(result.type!=='GOOD_END'||identityManager.committedM9Result?.type!=='GOOD_END')return;
  // The fourth ending goes straight on into the last night. Nothing is shown in between.
  const closing=!replay&&closingDue(identityManager);
  try{
    endingModulePromise??=import('./story/IdentityGoodEndingDirector.js');
    const {IdentityGoodEndingDirector}=await endingModulePromise;
    identityGoodEndingDirector??=new IdentityGoodEndingDirector({soundManager});
    await identityGoodEndingDirector.play(result,{context:endingContext(identityManager,result.identity),hold:closing});
  }catch(error){
    endingModulePromise=null;
    console.warn('[ending-cg] module unavailable; committed result preserved',error);
    uiManager.showSubtitle('最後交班','交班結果已保存。結局動畫暫時無法載入，可從結局面板重新播放。',5000);
  }
  if(closing)await playClosing();
}
let closingDirector=null;
async function playClosing(){
  try{
    const {ClosingDirector}=await import('./story/ClosingDirector.js');
    closingDirector??=new ClosingDirector({soundManager});
    controller.enabled=false;
    // Back to the title, where the roster is empty now.
    await closingDirector.play({manager:identityManager,onComplete:()=>{location.reload();return new Promise(()=>{});}});
  }catch(error){
    console.warn('[ending-cg] closing unavailable; it plays from the title next time',error);
    identityGoodEndingDirector?.release();
  }
}
identityLoopPanel.onReplayEnding=result=>playIdentityGoodEnding(result,{replay:true});
if(identityLoopMode&&!exploring)identityLoopPanel.start();
let rounds;
// The opening has already completed its model, PBR and mannequin readiness pass.
// Reuse it while the prologue is placing the player, including on a restored save.
const prepareIdentityZone=zoneId=>loadingMask.isConnected&&zoneId===openingZoneId?openingAssetsReady:prepareZoneWithRetry(zoneId);
const identityRouteDirector=new IdentityRouteDirector({manager:identityManager,panel:identityLoopPanel,worldRouter,controller,gameState,uiManager,prepareZone:prepareIdentityZone,onEnding:result=>{
  if(result.type==='GOOD_END'){
    gameState.setFlag('GAME_COMPLETE',true);
    gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',false);
    persistentMemory.completePerfectEnding();
    controller.enabled=false;
    soundManager.setRouteTheme(null,'ENDING');
    void playIdentityGoodEnding(result);
    return;
  }
  if(result.type==='WRONG_MEMORY_BAD_END'){
    // What a wrong name does is seen to the end. Then the paper lies there again: the night is not lost.
    triggerFinalPatientizationFailure(()=>{if(!identityLoopPanel.signAgain())identityLoopPanel.newRun();return new Promise(()=>{});},result.selectedIdentity);
    return;
  }
  const identity=identityManager.currentIdentity;
  persistentMemory.recordOverride(result.reason||'IDENTITY_ROUTE');
  // Three ways a shift ends in the middle: a patient who does not exist, 1, 3, 4 at the panel, or standing in his way.
  void uiManager.playLegendOverride({kind:({M7_HISTORICAL_PROCEDURE_PATIENTIZATION:'panel',STALKER_FRENZY:'badge'})[result.reason]||'record'},()=>{
    // Back to the start of the chapter that failed. Finished chapters and evidence stay.
    if(!identityManager.retryCurrentStep(result.reason))identityManager.startNewRun({forceIdentity:identity,restart:true});
    location.reload();
    return new Promise(()=>{});
  });
},onRouteStep:step=>soundManager.setRouteTheme(identityManager.currentIdentity,step),onBeatCompleted:()=>nightScareDirector?.armAfterBeat()});
const warningLamp = { value: 1 };
const sightings=identityLoopMode&&!exploring?ruleSightings(identityManager,worldRouter,camera,controller,uiManager,()=>identityRouteDirector.renderObjective(),
  item=>identityRouteDirector.matchesBinding(item),makeShiftWarning(warningLamp,soundManager)):null;
const dutyWatch=identityLoopMode&&!exploring?ruleWatch(identityManager,{sound:soundManager}):null;
if (identityLoopMode && !exploring) {
  uiManager.travelObjectiveResolver = (currentZone, destinations) => {
    if (identityManager.runSave.runEnded) return null;
    let targetZoneId = identityRouteDirector.awaitingZone
      || identityRouteDirector.beats?.[identityRouteDirector.beatIndex]?.zoneId
      || ROUTE_STEPS[identityRouteDirector.step || identityManager.currentRouteStep]?.zoneId
      || null;
    if (targetZoneId === 'phantom_6f') {
      targetZoneId = identityManager.currentIdentity === 'ZHOU' ? 'first_campus_4f' : 'first_campus_1f';
    }
    if (!targetZoneId || targetZoneId === currentZone) return null;
    if (destinations.some(dest => dest.zoneId === targetZoneId)) {
      return { zoneId: targetZoneId, badge: '待辦任務' };
    }
    if ((targetZoneId.startsWith('second_campus_') || targetZoneId === 'skybridge' || targetZoneId === 'b1_dispatch_hub') &&
        destinations.some(dest => dest.zoneId === 'first_campus_8f')) {
      return { zoneId: 'first_campus_8f', badge: '往跨院天橋' };
    }
    if ((targetZoneId.startsWith('first_campus_') || targetZoneId === 'skybridge' || targetZoneId === 'b2_archive') &&
        destinations.some(dest => dest.zoneId === 'second_campus_2f')) {
      return { zoneId: 'second_campus_2f', badge: '往跨院天橋' };
    }
    return null;
  };
}
if(identityLoopMode)worldRouter.hauntings=shiftHauntings(identityManager,controller,()=>
  identityRouteDirector.busy||uiManager.dialogueSequence||cinematicDirector.activeId||identityManager.runSave.runEnded||
  controller.mouseLookBlocked()||gameState.getFlag('PHONE_RING_ACTIVE')||!!identityRouteDirector.bindingFor()?.auto,sightings?.observe);
const hospitalCasePanel=new VentCase({simulation:hospitalSimulation,controller,worldRouter,uiManager,
  context:()=>({identity:identityManager.currentIdentity})});
hospitalCasePanel.onTasks=text=>uiManager.renderTaskBoard('待辦任務',[{id:'service-check',state:'active',text,guide:()=>text}]);
const hospitalExcursion=new HospitalExcursion({simulation:hospitalSimulation,worldRouter,controller,
  director:identityLoopMode?identityRouteDirector:null,gameState,uiManager,casePanel:hospitalCasePanel});
const echoSurvey=new EchoSurvey({storage:hospitalStorage,runKey:identityLoopMode?identityManager.runSave.runSeed:'linear-session'});
worldRouter.echoSurvey=echoSurvey;
const wallRecording=new WallRecording({quest:echoSurvey,ui:uiManager,sound:soundManager,onTape:()=>{
  if(!identityLoopMode)return;
  identityManager.recordEvidence({id:'paper:wall-tape',category:'paper',milestone:identityManager.currentRouteStep,visibleText:'四樓檢修廊　牆裡的錄音：四下，停，九下。'});
  identityRouteDirector.renderObjective();
}});
const isBaseScareBlocked = () =>
  !controller.enabled ||
  !!uiManager.dialogueSequence ||
  !!cinematicDirector.activeId ||
  !!identityRouteDirector.busy ||
  !!hospitalExcursion.active ||
  !!hospitalExcursion.transitioning ||
  !!document.querySelector('.modal-overlay.active,.cutscene-overlay.active,dialog.ward-card[open],#shift-sheet[open],#shift-menu:not([hidden]),#identity-loop-panel.visible,#quality-settings[open]') ||
  !!gameState.getFlag('M8_IDENTITY_BATTLE_ACTIVE') ||
  ['B2', 'M8', 'M9'].includes(identityRouteDirector.step);
let goldenOpeningShock = null;
let nightThreatDirector = null;
let stalkerEncounters = null;
const nightScareDirector = new NightScareDirector({
  soundManager,
  controller,
  uiManager,
  isEnabled: () => !!document.getElementById('rounds-scares')?.checked && !identityManager.runSave.runEnded,
  guardLine:()=>patrolLine(identityManager.runSave.evidence,worldRouter.activeZoneId,nightScareDirector.scareCount),
  state:()=>({torch:!!torchSwitch?.checked,evidence:Object.keys(identityManager.runSave.evidence||{}).length}),
  xiaoman:{hands:()=>handsOnGlass(identityManager.runSave),came:()=>{sheCame(identityManager);setTimeout(()=>uiManager.showSubtitle('內心',XIAOMAN.after,6200),4200);},
    seen:hands=>{handSeen(identityManager);uiManager.showSubtitle('內心',XIAOMAN.hands[hands-1],4200);}},
  blocked: () => isBaseScareBlocked() || !!goldenOpeningShock?.active || !!nightThreatDirector?.active
});
goldenOpeningShock = new GoldenOpeningShock({
  identityManager,
  soundManager,
  controller,
  uiManager,
  persistentMemory,
  isEnabled: () => !!document.getElementById('rounds-scares')?.checked && !identityManager.runSave.runEnded,
  isBlocked: () => isBaseScareBlocked() || !!stalkerEncounters?.busy,
  isFixture: () => fixture && query.get('openingShock') !== '1'
});
nightThreatDirector = new NightThreatDirector({
  soundManager,
  controller,
  uiManager,
  nightScareDirector,
  isEnabled: () => !!document.getElementById('rounds-scares')?.checked && !identityManager.runSave.runEnded,
  isBlocked: () => isBaseScareBlocked() || !!goldenOpeningShock?.active || !!stalkerEncounters?.busy,
  isTorchOn: () => !!torchSwitch.checked && nightThreatDirector.torchOverload <= 0,
  isTouchMode: () => document.body.classList.contains('touch-mode')
});
// Part of every floor's first compile, so the first door does not wait for a program.
const ownHands=new OwnHands({camera,controller,still:()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches});
const lightSlots=new LightSlots(scene);
const floorShaders=new FloorShaders({renderer,scene,lights:lightSlots,camera,composer,zone:()=>worldRouter.activeZoneInstance,veil:document.getElementById('floor-veil')});
qualitySettings.floorReady=()=>floorShaders.ready();
worldRouter.scareCast=new ScareCast({renderer,camera,scene,composer,
  opening:goldenOpeningShock,audio:soundManager,enabled:nightScareDirector.isEnabled});
document.getElementById('rounds-scares')?.addEventListener('change', event => {
  if(event.target?.checked)worldRouter.scareCast.warm();
  if (!event.target?.checked) {
    goldenOpeningShock.clearActive();
    nightThreatDirector.clearActive();
    nightScareDirector.clearActive();
  }
});
hospitalExcursion.beforeTravel=()=>{goldenOpeningShock.clearActive();nightThreatDirector.clearActive();nightScareDirector.clearActive();};
worldRouter.beforeZoneChange=()=>{goldenOpeningShock.clearActive();nightThreatDirector.clearActive();nightScareDirector.clearActive();};
// The other duty doctor. He shares the hall with no other scare, and never starts over a conversation, a page or a call.
stalkerEncounters = installStalkerEncounters({
  controller, soundManager, uiManager, identityManager, nightScareDirector,
  isEnabled: () => identityLoopMode && !exploring && !!document.getElementById('rounds-scares')?.checked && !identityManager.runSave.runEnded,
  isBlocked: () => isBaseScareBlocked() || !!goldenOpeningShock?.active || !!nightThreatDirector?.active || !!nightScareDirector.busy ||
    !!gameState.getFlag('PHONE_RING_ACTIVE') || !!identityRouteDirector.bindingFor?.()?.auto,
  isPaused: isBaseScareBlocked,
  isTorchOn: () => !!torchSwitch.checked,
  setTorch: on => { if (torchSwitch.checked !== on) torchSwitch.click(); },
  exits: () => waysOut({ director: identityRouteDirector, worldRouter, controller }),
  isTouchMode: () => document.body.classList.contains('touch-mode'),
  routeProgress: () => ({ index: Number(identityManager.runSave.currentRouteStep) || 0, length: identityManager.route?.length || 16 }),
  journal: (id, text) => persistentMemory.addJournalNote(id, text),
  // Whoever bars his way does not get off with a scratch.
  onFrenzy: () => identityRouteDirector.triggerPatientization('STALKER_FRENZY')
}, { worldRouter, hospitalExcursion, scaresSwitch: document.getElementById('rounds-scares') });

if(identityRouteDirector)identityRouteDirector.roleOf=speakerRole;
const nightPhone=identityLoopMode&&!exploring&&identityRouteDirector?new NightPhone({manager:identityManager,director:identityRouteDirector,ui:uiManager,controller,sound:soundManager,worldRouter,
  stalker:()=>stalkerEncounters,scares:()=>nightScareDirector}):null;
const actPresentationDirector=new ActPresentationDirector({
  gameState,
  persistentMemory,
  controller,
  pointerElement:renderer.domElement,
  getZoneId:()=>worldRouter.activeZoneId
});
const itemBar=identityLoopMode&&!exploring?new ItemBar({manager:identityManager,game:gameState,controller,ui:uiManager,mask:anonymousNarrative,
  canOpen:()=>!uiManager.dialogueSequence&&!cinematicDirector.activeId&&!identityRouteDirector.busy&&!stalkerEncounters?.busy&&!controller.mouseLookBlocked()&&!identityManager.runSave.runEnded,
  away:()=>!!stalkerEncounters?.busy}):null;
if(identityRouteDirector)identityRouteDirector.onNight=turn=>{
  const card=actPresentationDirector.playNight({...turn,lacking:[STATUS_TEXT.lacking+'：'+lackingLine(identityManager),tallyLine(identityManager)].filter(Boolean).join('\n')});
  // The card is up at once and nothing is seen behind it: he goes there, and not in front of anybody.
  if(actPresentationDirector.active)stalkerEncounters?.curtain();
  return card;
};

const finalSuccessDirector=new FinalSuccessDirector({
  soundManager
});

const b2FireRecapDirector=new B2FireRecapDirector({
  soundManager
});

const loopManager=new LoopManager({
  gameState,worldRouter,controller,uiManager,
  prepareLoopReset:()=>prepareZoneWithRetry('first_campus_3f')
});
uiManager.setHandoffDecisionHandler(choice=>{
  if(choice==='default'){
    loopManager.triggerLegendOverride('HANDOFF_DEFAULT',{legend:'M1 — 預設值班模板覆寫',reason:'你接受了沒有姓名來源的預設身分。'});
    return;
  }
  persistentMemory.addJournalNote('M1_MANUAL_IDENTITY','17:00：拒絕院內預設值班模板，保留「值班醫師／姓名待核」狀態，直到找到原始紀錄。');
});

function clearShiftMemory(memory){
  memory.reset();
  try{
    for(const key of [
      'IdentyLoop_OpeningPresentationSeen',
      'IdentyLoop_Act2CardSeen',
      'IdentyLoop_Act3CardSeen',
      'IdentyLoop_SuccessOutroSeen'
    ])sessionStorage.removeItem(key);
  }catch{}
}

function restartFreshExperience(){
  clearShiftMemory(persistentMemory);
  location.reload();
}

const runtime = {
  floorShaders, ownHands,
  identityLoopMode, exploring, identityManager, loadingMask, prefetchDestinationAssets,
  persistentMemory, scene, camera, renderer, output, qualitySettings, torchSwitch, torch, updateAir,
  torchSpill, controller, cinematicDirector, worldRouter, hospitalSimulation, dutyEvents, uiManager,
  nightEquipment, touchControls, identityLoopPanel, identityRouteDirector, warningLamp, sightings, dutyWatch,
  hospitalCasePanel, hospitalExcursion, echoSurvey,
  wallRecording, isBaseScareBlocked, goldenOpeningShock, nightThreatDirector, nightScareDirector,
  stalkerEncounters, nightPhone,
  actPresentationDirector, finalSuccessDirector, b2FireRecapDirector, itemBar,
  loopManager, restartFreshExperience,
  get rounds(){return rounds;},
  get identityGoodEndingDirector(){return identityGoodEndingDirector;},
  get closingDirector(){return closingDirector;},
  get gpuLost(){return gpuLost;},
};
const events=createShiftEvents(runtime);
const {triggerFinalPatientizationFailure}=events;
const interactions=installInteractions(runtime,events);
const linear=identityLoopMode?null:await interactions.legacy();
runtime.errorBoundary=errorBoundary;
const animate=createFrameLoop(runtime,interactions,linear);
// A handler that threw may have left movement locked with nothing on screen owning it.
recoverStrandedInput=()=>{
  if(controller.enabled||loadingMask.isConnected||identityManager.runSave.runEnded||gameState.getFlag('GAME_COMPLETE'))return false;
  if(uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy)return false;
  if(hospitalExcursion.active||hospitalExcursion.transitioning)return false;
  if(document.querySelector('dialog[open],.modal-overlay.active,#identity-loop-panel.m9-open,#identity-loop-panel.ending-open'))return false;
  controller.resetInput?.();
  controller.enabled=true;
  return true;
};
worldRouter.onZoneLoadFailed=(error,{restored})=>{
  showSystemNotice('floor',restored?'那一層暫時進不去，你還在原來的樓層。再試一次，或換一條路。':'這一層沒能載入。請重新載入，這一班會從這一章接回去。',
    {tone:'warn',duration:restored?9000:0,action:restored?null:{label:'重新載入',run:()=>location.reload()}});
  // The floor that was put back starts from its defaults. Give it the story's
  // doors and the current chapter's target again, once the router has settled.
  if(restored)setTimeout(()=>{
    try{worldRouter.activeZoneInstance?.syncStoryState?.();}catch(syncError){console.warn('[floor] story state not re-applied',syncError);}
    if(identityLoopMode&&identityRouteDirector.step&&!identityRouteDirector.busy&&!identityManager.runSave.runEnded){
      void identityRouteDirector.placeBeat({forceLoad:false}).catch(placeError=>console.warn('[floor] chapter target not re-placed',placeError));
    }
  },0);
  setTimeout(recoverStrandedInput,1500);
};
// Another tab wrote the shift, or an earlier write failed and can be retried.
window.addEventListener('storage',event=>{
  if(event.key===null||event.key.endsWith(IDENTITY_STORAGE_KEY))identityManager.noticeExternalChange();
});
document.addEventListener('visibilitychange',()=>identityManager.flush());
window.addEventListener('pagehide',()=>identityManager.flush());
setInterval(()=>identityManager.flush(),20000);
if(query.get('qa')==='story'){
  const {installStoryQA}=await import('./StoryQA.js');
  installStoryQA(runtime);
}

// Window resize
window.addEventListener('resize', () => {
  const {clientWidth:width,clientHeight:height}=document.getElementById('canvas-container');
  if(!width||!height)return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  qualitySettings.fit(width,height);
  renderer.setSize(width,height);
  composer.setSize(width,height);
});

// URL parameters for QA and visual capture
const urlParams = new URLSearchParams(window.location.search);
const zoneParam = urlParams.get('zone');
const spawnParam = urlParams.get('spawn');
const camPreset = urlParams.get('cam');

performance.mark('opening:world-start');
if(exploring){
  const {OpenRounds}=await import('./story/OpenRounds.js');
  rounds=new OpenRounds({manager:identityManager,world:worldRouter,controller,ui:uiManager,audio:soundManager,state:gameState,onGuardScare:()=>nightScareDirector.triggerBehindGuard(worldRouter.activeZoneInstance,camera,controller,{withTap:true})});
  const entrance=serviceFloors.find(f=>f.key===savedFloor)?.spawn||(savedFloor==='B'?'m7_skybridge_mid':savedFloor?(openingZoneId.startsWith('first')?'first_':'second_')+savedFloor[1]+'f_lift':ROUTE_STEPS[identityManager.currentRouteStep].spawn);
  rounds.start(openingZoneId,entrance);
}else if(identityLoopMode){
  identityRouteDirector.waitingForBriefing=briefing;
  await identityRouteDirector.start();
  // A shift that ended with the fourth name before the last night had been read to its end.
  if(!exploring&&closingDue(identityManager)&&(identityManager.runSave.runEnded||!identityManager.currentIdentity))void playClosing();
} else if (zoneParam || spawnParam) {
  worldRouter.loadZone(zoneParam || 'first_campus_3f', spawnParam);
  if (urlParams.has('x') && urlParams.has('z')) {
    controller.teleport(
      parseFloat(urlParams.get('x')),
      parseFloat(urlParams.get('y') || controller.eyeHeight),
      parseFloat(urlParams.get('z')),
      parseFloat(urlParams.get('yaw') || 0)
    );
    if (urlParams.has('pitch')) {
      controller.pitch = parseFloat(urlParams.get('pitch'));
      controller.updateCameraRotation();
    }
  }
} else if (camPreset === '316_entrance') {
  worldRouter.loadZone('first_campus_3f');
  controller.teleport(2.1, controller.eyeHeight, 0.4, Math.PI);
  controller.pitch = 0.0;
  controller.updateCameraRotation();
} else if (camPreset === '3f_corridor' || camPreset === 'corridor') {
  worldRouter.loadZone('first_campus_3f');
  controller.teleport(-2.5, controller.eyeHeight, 0.0, -Math.PI / 2);
  controller.pitch = 0.0;
  controller.updateCameraRotation();
} else if (camPreset === 'his_workstation' || camPreset === 'workstation') {
  worldRouter.loadZone('first_campus_3f');
  controller.teleport(9.0, controller.eyeHeight, 5.5, -Math.PI / 2);
  setTimeout(() => { uiManager.openWorkstation(); }, 300);
} else if (camPreset === '4f_arrival_signage' || camPreset === 'elevator') {
  worldRouter.loadZone('first_campus_3f');
  controller.teleport(-4.2, controller.eyeHeight, 0.0, Math.PI / 2);
  controller.pitch = 0.05;
  controller.updateCameraRotation();
} else if (camPreset === 'duty_room_sign') {
  worldRouter.loadZone('first_campus_3f');
  controller.teleport(1.25, 1.82, 1.05, Math.PI);
  controller.pitch = 0.0;
  controller.updateCameraRotation();
} else {
  worldRouter.loadZone('first_campus_3f', 'm0_316_entrance');
}

if (import.meta.env.DEV || urlParams.get('debug') === '1') {
  worldRouter.createDebugUI();
  window.renderResourceStats = () => ({ ...renderer.info.memory });
}

performance.mark('opening:world-ready');
errorBoundary.started();
animate();
await floorShaders.settled();
performance.mark('opening:render-submitted');
window.openingScreen.done();
loadingMask.remove();
// A failed choice sent the doctor back to the start of this chapter. Say once that nothing was lost.
if(identityManager.takeSetback())showSystemNotice('setback','筆記還在口袋裡，前面查到的一頁都沒少。這一段從頭再走一次。',{duration:10000});
// One card at the start of a shift: what is different this time (shared.md 7.1).
const showOpeningCard=()=>{
  if(!identityLoopMode||exploring||identityManager.runSave.runEnded||identityManager.runSave.currentRouteStep!==0||identityManager.runSave.completedStoryModules.length)return;
  const {title,body}=openingCard(shiftRound(identityManager));
  setTimeout(()=>uiManager.showMainlinePulse(title,body,8000),600);
};
if(!introduction)showOpeningCard();
if(introduction){
  controller.enabled=false;
  introduction.then(()=>{
    briefing=false;
    identityManager.runSave.inducted=true;
    identityManager.save();
    controller.enabled=true;
    identityRouteDirector.waitingForBriefing=false;
    showOpeningCard();
    if(identityRouteDirector.bindingFor()?.auto)identityRouteDirector.inspect();
    else {
      soundManager.playPaperSign();
      uiManager.showSubtitle('晚班護理師','「守則收好。簽退得用真名，別忘了。今晚第一站，'+identityRouteDirector.currentObjective+'。」',5000);
    }
  });
}
requestAnimationFrame(() => setTimeout(() => {
  // The player can turn around as soon as the first footsteps sound.
  if(identityLoopMode&&!exploring){
    const next=identityManager.route[identityManager.runSave.currentRouteStep+1];
    const target=identityRouteDirector.awaitingZone||ROUTE_STEPS[next]?.zoneId;
    anticipateFloor(target);
  }
  const refineOpening=()=>{
    void worldRouter.activeZoneInstance?.refineStorageTrainers?.();
    if(qualitySettings.mode!=='performance')void refineIndoorSurfaces().catch(error => console.warn('[art] full-resolution surfaces unavailable', error));
    if(!exploring)void preloadArtPass2().catch(error=>console.warn('[artpass2] background preload failed',error));
    void preloadZoneOptional(worldRouter.activeZoneId).catch(error => console.warn('[art] optional opening zone assets failed', error));
  };
  // Leave the first turns and footsteps free on a busy phone. Safari may lack requestIdleCallback.
  if(qualitySettings.coarse && window.requestIdleCallback)window.requestIdleCallback(refineOpening,{timeout:2000});
  else refineOpening();
}, 1000));
console.log('Night Corridor - Full World Modeling System Initialized.');
