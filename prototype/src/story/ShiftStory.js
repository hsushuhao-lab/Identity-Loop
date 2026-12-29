import {DUTY} from './DutyRules.js';
// What a doctor on this shift is told: the five of DutyRules.js.
export const induction=DUTY.map(({title,text})=>[title,text]);

// The header calls this an ordinary shift until the door in 409 has answered.
// Derived from the existing checkpoint, never a separate quest state.
export function shiftChapter(run,step){
  return {revealed:['M6','M7','B2','M9'].includes(step)||(run.completedStoryModules||[]).includes('M2')};
}
