// A small transaction checkpoint, not a snapshot of the hospital or arbitrary dialogue.
export const M1_FLAGS = Object.freeze(['FOUND_316_SPARE_KEY', 'OPENED_316', 'HIS_CREDENTIALS', 'LOCKER_OPENED', 'M1_HANDOFF_CHOICE_RESOLVED']);
export const M1_TASKS = Object.freeze(['DUTY_LOG', 'HIS_CREDENTIALS_FOUND', 'E_HANDOFF', 'LOCKER_OPENED', 'KEY_PICKUP']);

export function validateM1Checkpoint(value, run) {
  if (!value || value.version !== 1 || value.runSeed !== run.runSeed ||
      value.identity !== run.currentIdentity || run.runEnded) return null;
  const flags = Object.fromEntries(M1_FLAGS.filter(key => value.flags?.[key] === true).map(key => [key, true]));
  const tasks = M1_TASKS.filter(key => Array.isArray(value.tasks) && value.tasks.includes(key));
  // Reject inconsistent transactions rather than invent their prerequisites.
  if ((flags.OPENED_316 && !flags.FOUND_316_SPARE_KEY) ||
      (tasks.includes('E_HANDOFF') && !flags.HIS_CREDENTIALS) ||
      (tasks.includes('HIS_CREDENTIALS_FOUND') && !flags.HIS_CREDENTIALS) ||
      (tasks.includes('LOCKER_OPENED') && !flags.LOCKER_OPENED) ||
      (tasks.includes('KEY_PICKUP') && !flags.LOCKER_OPENED)) return null;
  return { version: 1, runSeed: run.runSeed, identity: run.currentIdentity, flags, tasks };
}

export function captureM1Checkpoint(gameState, run) {
  return validateM1Checkpoint({ version: 1, runSeed: run.runSeed, identity: run.currentIdentity,
    flags: Object.fromEntries(M1_FLAGS.map(key => [key, gameState.getFlag(key) === true])),
    tasks: M1_TASKS.filter(key => gameState.isTaskComplete(key)) }, run);
}

export function restoreM1Checkpoint(gameState, checkpoint, run) {
  const saved = validateM1Checkpoint(checkpoint, run);
  if (!saved) return false;
  for (const [key, value] of Object.entries(saved.flags)) gameState.setFlag(key, value);
  for (const task of saved.tasks) if (!gameState.isTaskComplete(task)) gameState.markTaskComplete(task);
  return true;
}

/** Where a reloaded handoff goes on: after the beats this shift has finished, as long
    as what they left behind (keys, card, signature) really is there. A handoff begun
    before the current story starts again from the duty book; nothing it earned is lost. */
export function firstPendingM1Beat(gameState, run, beats) {
  const at = run.story?.at;
  const done = at?.step === 'M1' ? Math.max(0, Math.floor(Number(at.beat) || 0)) : 0;
  for (let index = 0; index < Math.min(done, beats.length); index++) {
    if (!beats[index].tasks.every(task => gameState.isTaskComplete(task))) return index;
  }
  return Math.min(done, beats.length - 1);
}
