// One chapter as the director plays it: the generated script beats (script/*.js)
// with the floor, the spot to resume at and what each beat leaves behind.
import { ROUTE_STEPS } from './IdentityRoutes.js';
import { signOut } from './script/shared.js';
import { bindOf, plainContext, readBeat, skipped, storyStep } from './StoryScript.js';
import { BRIDGE, PLACES, THROUGH_EXIT, WALK_TO, beatLeaves } from './StoryBindings.js';

function placeOf(bind,before,step){
  if(bind.bridge)return BRIDGE;
  const place=PLACES[bind.ids?.[0]];
  if(place)return place;
  if(bind.dutyRoom)return PLACES['4F_DUTY_PHONE'];
  // Whatever follows on by itself happens where the last thing happened.
  return before||{zoneId:ROUTE_STEPS[step].zoneId,spawn:ROUTE_STEPS[step].spawn};
}

/** The beats of a chapter for this doctor in this round. lines is the beat as it
    reads with nothing chosen yet; the director plays `play` instead. */
export function getIdentityRouteScene(step,identity,{round=1,context=null}={}){
  if(step==='M9'){
    return [{key:'M9:1',id:'1',step,goal:signOut.goal,label:signOut.goal,play:signOut.play,bind:{ids:['legacy_terminal_316']},
      zoneId:ROUTE_STEPS.M9.zoneId,spawn:ROUTE_STEPS.M9.spawn,set:[],clear:[],tasks:[],
      lines:readBeat({play:signOut.play,bind:{}},context||plainContext(identity,{round}))}];
  }
  const script=storyStep(identity,step);
  if(!script)throw new Error(`Unknown route scene: ${step}`);
  let before=null;
  return script.beats.map(beat=>{
    const key=`${step}:${beat.id}`,bind=skipped(beat,round)?{auto:true}:bindOf(beat,round);
    const place=placeOf(beat.bind,before,step),leaves=beatLeaves(identity,step,beat.id);
    before=place;
    return {
      key,id:beat.id,step,goal:beat.goal,label:beat.goal,play:skipped(beat,round)?[]:beat.play,
      bind:{...bind,...(WALK_TO[`${identity}/${key}`]?{walk:WALK_TO[`${identity}/${key}`]}:{}),...(THROUGH_EXIT.includes(`${identity}/${key}`)?{exit:true}:{})},
      zoneId:place.zoneId,spawn:place.spawn,...(place.room?{room:place.room}:{}),...(place.bed?{bed:place.bed}:{}),
      set:leaves.set||[],clear:leaves.clear||[],tasks:leaves.tasks||[],
      lines:readBeat(beat,context||plainContext(identity,{round}))
    };
  });
}
