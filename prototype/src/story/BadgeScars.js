// The scratches on tonight's badge. One count, in runSave.stalker.scratches:
// being caught, a refused sign-out and the price of a choice all add to it.

/** Scratches on the player's badge this shift. */
export function stalkerScratches(runSave){
  return Math.max(0,Math.floor(Number(runSave?.stalker?.scratches)||0));
}

/** Adds one scratch and saves. Returns the new count. reason is kept for the last one only. */
export function addScar(manager,reason=null){
  const run=manager?.runSave;
  if(!run)return 0;
  const record=run.stalker&&typeof run.stalker==='object'?run.stalker:(run.stalker={});
  record.scratches=stalkerScratches(run)+1;
  record.lastScar=reason;
  manager.save?.();
  return record.scratches;
}
