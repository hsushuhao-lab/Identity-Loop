// Plays a shift with the optional 504B thread in the test's own hands.
import {sit,play} from './play.mjs';

const settle=async()=>{for(let i=0;i<12;i++)await new Promise(done=>setImmediate(done));};
const place=(id,type,label)=>({userData:{interactable:true,id,type,label}});

// The two answers that end a shift on the spot. mine(card) → 0, 1 or undefined.
const FATAL=/先建「不詳男」，讓他|按建檔/;
export const careful=mine=>card=>mine?.(card)??Number(FATAL.test(card.options[0]));

/** A shift whose floors hold the four things that can be used again. */
export function sideShift(role,{pick,...options}={}){
  const things=[
    place('SECOND_CHEST_PATIENT','second_chest_patient','評估胸痛病人'),
    place('IDENTITY_SECOND_2F_CCTV_PHONE','identity_cctv_phone','接聽監控室電話'),
    place('OLD_GUARD_POST','guard_post_inspection','檢查警衛台'),
    place('B2_FINAL_TERMINAL','archive_document','查閱出院原件覆核台')
  ];
  const run=sit({identity:role,...options,pick:careful(pick)});
  run.router.activeZoneInstance.interactables=things;
  run.subtitles=[];run.tasks=[];
  run.ui.showSubtitle=(speaker,text)=>{run.subtitles.push({speaker,text});};
  run.ui.renderTaskBoard=(title,items)=>{run.tasks=items;};
  run.thing=id=>things.find(item=>item.userData.id===id).userData;
  run.offer=kind=>run.director.side.offers().find(item=>item.kind===kind);
  run.press=async id=>{const mine=run.director.handleInteract(run.thing(id));await settle();return mine;};
  return run;
}
/** Goes on with the route until a side thread is open. False when it never was. */
export async function until(run,kind){
  await play(run,()=>!!run.offer(kind));
  return run.offer(kind)||false;
}
export {play,settle};
