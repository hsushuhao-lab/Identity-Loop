// StoryState.js - one place for what the player has chosen this shift.
// Every story module reads and writes choices here; nothing else keeps a copy.
// Kept in runSave, so a choice follows the shift through a reload and ends with it.
import { stalkerScratches } from './BadgeScars.js';
import { shiftRound } from './CaseNotes.js';

const flags=manager=>((manager.runSave.story??={}).flags??={});

/** Choice made this shift, e.g. storyFlag(m,'ZHANG_M4_ORDER') -> 'A' | undefined */
export const storyFlag=(manager,id)=>manager?.runSave?.story?.flags?.[id];

export function setStoryFlag(manager,id,value){
  const store=flags(manager);
  if(store[id]===value)return false;
  store[id]=value;
  manager.save?.();
  return true;
}

/** What a scripted condition may ask about, resolved once per beat. */
export const storyContext=manager=>({
  identity:manager.currentIdentity,
  round:shiftRound(manager),
  scars:stalkerScratches(manager.runSave),
  flag:id=>storyFlag(manager,id)
});
