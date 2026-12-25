// What a doctor on this shift is told, in the order it went wrong for 0217.
export const induction=[
  ['先問名字','單子寫「不詳」的，去床邊問本人。問到了，寫在單子上。'],
  ['本人簽名','簽全名，不簽職稱。別人先替你簽好的，不要跟著簽。'],
  ['鑰匙','借鑰匙要有書面。拿走的人、還回來的時間，都要寫。'],
  ['敲牆聲','聽見有人敲，先去看床上的人。記下敲了幾下。'],
  ['走廊點名','聽見有人點名，關掉手電筒，聽完再走。別替任何人答到。']
];

// The header calls this an ordinary shift until the door in 409 has answered.
// Derived from the existing checkpoint, never a separate quest state.
export function shiftChapter(run,step){
  return {revealed:['M6','M7','B2','M9'].includes(step)||(run.completedStoryModules||[]).includes('M2')};
}
