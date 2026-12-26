// 小滿, number seventeen. She lay on the fourth floor once and played at guessing names with whoever was
// on duty. The night of the fire she waited in the hall for her father, and he was called out as
// 不詳男, so she did not know it was him. She is the only one here who still asks anybody's name.
// Every time the player gets it wrong tonight she lays one more hand on the glass. At the third she is
// there, asks, and leaves a piece of the player's true name behind; then she counts from the start.
// Kept in runSave.xiaoman: {wrong, told, visits}. art/GlassInvitation.js shows the hands.
export const HANDS=3;
/** Pieces of the true name, plain enough for a child to write: one of the given name, then one of the
    surname. None of them is in anybody else's name, nor on the badge of the man with the knife. */
export const PIECES=Object.freeze({ZHANG:['寸','長'],LI:['豆','子'],ZHOU:['戶','文'],CHEN:['力','東']});
export const XIAOMAN=Object.freeze({
  name:'小滿',ask:['「大哥哥，陪我玩嗎？','這次換你猜，你叫什麼名字。」'],piece:'「你名字裡有這個。」',
  hands:['那樣不對。玻璃上多了一個手印，小孩的。','又錯了。玻璃上兩隻手都按上來了。'],
  glass:'小滿寫在玻璃上的',
  whose:Object.freeze({
    lin:'小滿。以前住四樓，晚上不睡，等值班醫師來玩猜名字。整間醫院，只剩她還會問人家叫什麼。',
    cleaner:'十七號那個孩子。我擦掉一個，她又按一個。你好好選，她就不按了。'})
});
const count=value=>Math.max(0,Math.floor(Number(value)||0));
const read=run=>({wrong:count(run?.xiaoman?.wrong),told:count(run?.xiaoman?.told),visits:count(run?.xiaoman?.visits)});
function write(manager,change){
  const run=manager?.runSave;if(!run||run.runEnded)return;
  run.xiaoman={...read(run),...change};manager.save?.();
}
/** The player chose what scratches the badge, showed the wrong thing, or was refused at the sign-out.
    Being caught, or a scratch the story hands out by itself, is nobody's choice and does not count. */
export function wrongAnswer(manager){write(manager,{wrong:Math.min(HANDS,read(manager?.runSave).wrong+1)});}
/** What stands on the glass: hands (0 to 2), fresh when the last one has not been seen yet, due when
    she is coming, gentle once she has been fetched from the hall (LastCall.js). */
export function handsOnGlass(run){
  const {wrong,told}=read(run);
  return {hands:Math.min(HANDS-1,wrong),fresh:wrong>told,due:wrong>=HANDS,gentle:!!run?.evidence?.['call:answer']};
}
export const handSeen=manager=>write(manager,{told:read(manager?.runSave).wrong});
/** The piece she will write next. The third time there is nothing new and she writes the last one again. */
export function nextPiece(manager){
  const list=PIECES[manager?.currentIdentity]||[];
  return list[Math.min(list.length-1,read(manager?.runSave).visits)]||'';
}
/** She has been. Returns the piece she left. */
export function sheCame(manager){
  const piece=nextPiece(manager);write(manager,{wrong:0,told:0,visits:read(manager?.runSave).visits+1});return piece;
}
/** Everything she has written tonight, for the notebook and the sign-out. */
export const writtenPieces=manager=>(PIECES[manager?.currentIdentity]||[]).slice(0,read(manager?.runSave).visits);
/** The nurse and the cleaner know whose hands they are, once there have been any. */
export function whoseHands(run,actor){const {wrong,visits}=read(run);return wrong||visits?XIAOMAN.whose[actor]||null:null;}
