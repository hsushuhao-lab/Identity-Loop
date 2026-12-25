// GameState is rebuilt empty on every page load. A shift played across several
// sittings must still find the doors, keys and marks that earlier chapters left.
//
// Two layers, in order:
//  1. replayCompletedSteps: derive what finished chapters are known to leave
//     behind. Works for saves written before step states existed.
//  2. restoreStepState: the exact flags and tasks held when the chapter in
//     progress began, captured by captureStepState in an unbroken sitting.

// Live moments, timers and endings. They are re-created by the scene that owns
// them and must never be carried across a reload.
const TRANSIENT_FLAGS=new Set([
  'ACT1_STARTED','CURRENT_FLOOR','SANDBOX_MODE','LOOP_COUNT',
  'PHONE_RING_ACTIVE','PHONE_ANSWERED','PHONE_CALL_KIND',
  // Left in saves by the first release's countdown; nothing reads them any more.
  'ZHANG_ARCHIVE_PRESSURE_ACTIVE','ZHANG_ARCHIVE_PRESSURE_STARTED_AT','ZHANG_ARCHIVE_PRESSURE_ANNOUNCED','ZHANG_ARCHIVE_PURGE_TRIGGERED',
  'CG_ELEVATOR_6F_PREVIEW_ACTIVE','FINAL_PATIENTIZATION_ACTIVE','FINAL_SUCCESS_RECAP_MANAGED','FINAL_ESCAPE_RETRY',
  'FINAL_HOSPITALIZED_END','FINAL_PERFECT_END','GAME_COMPLETE',
  'BRIDGE_OVERRIDE_PENDING','BRIDGE_LOOKBACK_FAILURE','RECORD_OVERWRITE_COMPLETE'
]);
const COUNTERS=['duty','evidence','identity','fatigue'];
const storable=value=>value===null||typeof value==='boolean'||typeof value==='string'||(typeof value==='number'&&Number.isFinite(value));

// What a finished chapter leaves in the building, beyond what its own beats name
// (story/StoryBindings.js). Set when the chapter ends and again when an older save
// is rebuilt, so both ways in find the same building.
export const STEP_LEGACY=Object.freeze({
  M2:{flags:['FOURF_409_SEAL_CHECKED_AFTER_408C'],tasks:['P1_4F_REPORT','P1_NORMAL_EVENT_DONE']},
  M3:{flags:['ER0033_SLIP_COLLECTED']},
  LI_ER_0033:{flags:['ER0033_SLIP_COLLECTED']},
  LI_316_ARCHIVE:{flags:['SECOND_CAMPUS_ACCESS','BRIDGE_ACCESS','SECOND_CAMPUS_OBJECTIVE_ACTIVE']},
  LI_2117_PATROL:{flags:['LI_2117_ENV_DRIFT']},
  M4:{flags:['M4_CHEST_RESOLVED']},
  M5:{flags:['M5_CCTV_RESOLVED','M5_BRIDGE_RESOLVED']},
  M6:{flags:['FLOOR6_AVAILABLE','FLOOR6_STETHOSCOPE_FOUND','FLOOR6_STETHOSCOPE_INSPECTED','M6_FLOOR6_RESOLVED','SIX_FLOOR_HISTORY_CONFIRMED']},
  M7:{flags:['B_PANEL_KEY','FIRST_FLOOR_GUARD_KEY','HIDDEN_SERVICE_DOOR_DISCOVERED','M7_B2_OPEN']},
  B2:{flags:['B2_TERMINAL_CONTACTED','B2_FIRE_RECAP_SEEN','B2_REVIEW_FILED'],CHEN:['CHEN_B1_DISPATCH_ACCESS']}
});
const legacyFlags=(step,identity)=>[...(STEP_LEGACY[step]?.flags||[]),...(STEP_LEGACY[step]?.[identity]||[])];
/** The same, for a chapter that ends while it is being played. */
export function finishStep(gameState,identity,step){
  for(const flag of legacyFlags(step,identity))if(!gameState.getFlag(flag))gameState.setFlag(flag,true);
  for(const task of STEP_LEGACY[step]?.tasks||[])if(!gameState.isTaskComplete(task))gameState.markTaskComplete(task);
}

// Restoring writes straight into the flag map: nothing on screen should react
// as if the player had just earned these. A state object that only offers
// setFlag (older harnesses, a future store) is written through that instead.
const flagMap=gameState=>gameState?.flags instanceof Map?gameState.flags:null;
function putFlag(gameState,flag,value){
  const flags=flagMap(gameState);
  if(flags)flags.set(flag,value);
  else gameState?.setFlag?.(flag,value);
}

function completeTask(gameState,task){
  const tasks=gameState?.completedTasks instanceof Set?gameState.completedTasks:null;
  if(!tasks){
    if(!gameState?.isTaskComplete?.(task))gameState?.markTaskComplete?.(task);
    return;
  }
  if(tasks.has(task))return;
  tasks.add(task);
  putFlag(gameState,task,true);
}

// beatsFor(step) returns that chapter's beats for this doctor and seed.
export function replayCompletedSteps(gameState,runSave,route=[],beatsFor=()=>[]){
  route=route||[];
  const done=new Set(runSave?.completedStoryModules||[]);
  const upTo=Math.max(0,Math.min(route.length,Number(runSave?.currentRouteStep)||0));
  let replayed=0;
  for(const step of route.slice(0,upTo)){
    if(!done.has(step))continue;
    replayed+=1;
    let beats=[];
    try{beats=beatsFor(step)||[];}catch{beats=[];}
    for(const beat of beats){
      for(const flag of beat.set||[])putFlag(gameState,flag,true);
      for(const flag of beat.clear||[])putFlag(gameState,flag,false);
      for(const task of beat.tasks||[])completeTask(gameState,task);
    }
    for(const flag of legacyFlags(step,runSave.currentIdentity))putFlag(gameState,flag,true);
    for(const task of STEP_LEGACY[step]?.tasks||[])completeTask(gameState,task);
  }
  return replayed;
}

export function captureStepState(gameState){
  const held=flagMap(gameState);
  // Nothing to read from: store no chapter state rather than an empty one that
  // would later be restored in place of the replay.
  if(!held)return null;
  const flags={};
  for(const [flag,value] of held){
    if(TRANSIENT_FLAGS.has(flag)||!storable(value)||value===false||value===null)continue;
    flags[flag]=value;
  }
  const state={flags,tasks:[...(gameState.completedTasks||[])]};
  for(const counter of COUNTERS)if(Number.isFinite(gameState[counter]))state[counter]=gameState[counter];
  return state;
}

export function restoreStepState(gameState,state){
  if(!state||typeof state!=='object'||!state.flags||typeof state.flags!=='object')return false;
  for(const [flag,value] of Object.entries(state.flags)){
    if(TRANSIENT_FLAGS.has(flag)||!storable(value))continue;
    putFlag(gameState,flag,value);
  }
  const tasks=(Array.isArray(state.tasks)?state.tasks:[]).filter(task=>typeof task==='string');
  for(const task of tasks)completeTask(gameState,task);
  if(tasks.includes('KEY_PICKUP'))putFlag(gameState,'STAFF_ACCESS_CARD',true);
  for(const counter of COUNTERS)if(Number.isFinite(state[counter]))gameState[counter]=state[counter];
  return true;
}
