// The verdict written into the shift is the record of the B2 review. The card
// that confirms it has one button, but Esc closes it too and reports 'leave'.
// Whoever asks "was the review filed?" must ask the record, not the card.
/** B2 is behind the player: finished under the current story, or by the card of the first release. */
export const archiveClosed=run=>!!run?.evidence?.['archive:verdict']||!!run?.completedStoryModules?.includes('B2');
export function archiveReviewFiled(runSave,cardResult=null){
  return cardResult==='filed'||!!runSave?.evidence?.['archive:verdict'];
}
