export function borrowArchiveKey(manager, state) {
  if (state.getFlag('ARCHIVE_ACCESS_KEY')) return false;
  if (manager.currentIdentity) manager.recordEvidence({
    id:'office:archive-key', category:'witness', milestone:manager.currentRouteStep,
    visibleText:'科秘書林佩文交給我文史館鑰匙。經過 316，查哨點那面牆的最後一扇門。'
  });
  state.setFlag('ARCHIVE_ACCESS_KEY',true);
  state.markTaskComplete('ARCHIVE_KEY_FOUND');
  return true;
}

// Preserve keys already issued under the pre-loan B2 rules.
export function restoreEarnedArchiveAccess(gameState, run) {
  if (!run || run.runEnded) return false;
  const legacyAward = !run.archiveLoanRequired && ['LI','ZHANG'].includes(run.currentIdentity)
    && run.completedStoryModules?.includes('B2') && run.evidence?.['route:B2:1']?.milestone==='B2';
  if (!legacyAward && !run.evidence?.['office:archive-key']) return false;
  gameState.setFlag('ARCHIVE_ACCESS_KEY', true);
  return true;
}
