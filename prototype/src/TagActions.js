// TagActions.js - what happens when something of the yellow tags is pressed: one road for all ten floors, called by
// InteractionRouter.js. story/YellowTags.js says which step it is, ui/HandPanels.js asks for the hands, art/YellowTag.js
// changes the room. The player is held only while something is open, and every way out gives the control back.
import {soundManager} from './audio/SoundManager.js';
import * as S from './audio/RoomSounds.js';
import {HOLD_MS,handBar,openPanel,panelState,pressTag} from './ui/HandPanels.js';
import {PHONE} from './ui/NightPhone.js';
import {ME,STOPS,YELLOW,bookPages,connectWires,garmentLine,halfDone,hangTags,lightRoom,looseWindow,nineDue,pressThumb,readTag,rightLines,sayNine,seeBook,seePicture,
  solveTag,stepOf,stopById,tagPages,tagState,windowOf,windowPages,windowsLine} from './story/YellowTags.js';

const pause=ms=>new Promise(done=>setTimeout(done,ms));
export function tagActions(runtime){
  const {identityLoopMode,exploring,identityManager,controller,uiManager,cinematicDirector,worldRouter,identityRouteDirector}=runtime;
  const presses={};let open=false;
  // The free walk can do everything and keeps nothing.
  const keeper=()=>identityLoopMode&&!exploring?identityManager:null;
  const room=()=>worldRouter.activeZoneInstance?.yellow||null;
  const think=text=>{if(text)uiManager.showSubtitle(ME,text,Math.max(3600,1400+text.length*110));};
  const say=pages=>pages.length?new Promise(done=>uiManager.showDialogue(pages,done)):Promise.resolve();
  const read=(title,pages)=>{soundManager.playPaperSign?.();return new Promise(done=>uiManager.openArchiveDocument({title,pages:[...pages],onClose:done}));};
  const lines=list=>list.map(({who,text})=>({speaker:who,text}));
  const next=(id,list)=>list[(presses[id]=(presses[id]??-1)+1)%list.length];
  const refresh=()=>{room()?.sync(keeper());identityRouteDirector?.renderObjective?.();if(controller.currentInteractable)controller.onHoverChange?.(controller.currentInteractable);};
  const calm=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /** Runs what is asked of the room and waits for it, though never for ever; where nothing stands there is nothing to wait for. */
  const happens=(what,...rest)=>room()?.acts?.[what]?Promise.race([new Promise(done=>room().play(what,...rest,done)),pause(12000)]):Promise.resolve();

  /** The thumb goes into the wax, the tag into the pocket. Returns what one thinks about it. */
  async function thumb(id){if(!await pressTag(id))return '';const thought=pressThumb(keeper(),id);soundManager.playKeyPickup?.();return thought||'';}
  async function solved(id,pages){solveTag(keeper(),id);refresh();await say(pages);return thumb(id);}

  async function rail(item,manager){
    const run=room()?.acts?.rail;let done=!run,resting=true;
    if(run){
      const bar=handBar({ask:item.panel.ask,label:item.panel.button,down:()=>{resting=false;run.down(soundManager);},up:seconds=>run.up(seconds)});
      const look=setInterval(()=>{
        if(!bar.open||resting||!run.still())return;resting=true;const at=run.under(),line=garmentLine(item,at);
        if(at>=0&&!line){done=true;bar.close(true);}else bar.say(line);
      },90);
      await bar.promise;clearInterval(look);run.up(1);
    }
    if(!done)return '';
    S.bellSound(soundManager,null,1320,.9);halfDone(manager,'s1');refresh();await say(lines([item.found]));return '';
  }
  async function latch(item,manager){
    if(!await handBar({label:item.latch,ms:HOLD_MS}).promise)return '';
    S.clickSound(soundManager);solveTag(manager,'8f');refresh();think(item.right[0].text);await happens('latch');
    await say(lines([item.right[1]]));return thumb('8f');
  }
  /** Half a step back; the rest she does herself. */
  async function ending(manager){
    await handBar({label:YELLOW.back1,ms:-1,leave:false}).promise;
    const yaw=controller.yaw||0,step=.5/14;void (async()=>{for(let i=0;i<14&&controller.moveWithCollision;i++){controller.moveWithCollision(Math.sin(yaw)*step,Math.cos(yaw)*step);await pause(26);}})();
    const shown=room()?.acts?.ending;if(shown)room().play('ending',{});
    lightRoom(manager);for(const one of [runtime.stalkerEncounters,runtime.nightScareDirector])if(one)one.cooldown=Math.max(Number(one.cooldown)||0,PHONE.quiet);
    if(!shown){await say(lines(YELLOW.ending));if(sayNine(manager))await say(lines(YELLOW.nine));}return '';
  }
  async function hang(manager){
    const first=!tagState(manager).hung.length,list=hangTags(manager);await happens('hang',list,{sound:soundManager});think(windowsLine(manager));
    // What it is good for is said once, and stands on the last page of the lit windows.
    if(first){await pause(3800);think(YELLOW.picture.safe);}
    // Where the lamps of the room are not told of it, the two last lines come at once.
    if(nineDue(manager)&&!room()?.acts?.ending){await pause(1600);sayNine(manager);await say(lines(YELLOW.nine));}
  }

  const HELD={
    async read(item,manager){const first=!tagState(manager).read.some(id=>id!=='picture');await read(YELLOW.title,tagPages(item,first));readTag(manager,item.id);return first?YELLOW.first:'';},
    async panel(item,manager){
      const done=await openPanel(item.id);if(item.id==='7f')room()?.play('turned',panelState('7f')?.turn??item.panel.start);if(!done)return '';
      return solved(item.id,item.id==='s2'?lines(item.right.slice(3)):rightLines(item,manager?.runSave));
    },
    thumb:item=>thumb(item.id),
    rail,
    async pocket(item){await read(item.form.title,[item.form.page]);return solved('s1',rightLines(item));},
    window:latch,
    async bell(item,manager){await happens('flash');return solved('s5',rightLines(item,manager?.runSave));},
    async wires(item,manager){if(!await openPanel('1f'))return '';connectWires(manager);refresh();await say(rightLines(item));return ending(manager);},
    back:(item,manager)=>ending(manager),
    async picture(item,manager){await read(YELLOW.printed.picture,YELLOW.picture.pages);seePicture(manager);return '';},
    async windows(item,manager){await read(YELLOW.picture.title,windowPages(manager));return '';},
    async book(item,manager){await read(YELLOW.book.title,bookPages(manager));seeBook(manager);return '';},
    async red(){await read(YELLOW.red.title,YELLOW.red.pages);return '';}
  };
  /** Pressing data, one of the things of type yellow_tag. */
  return async function use(data){
    const manager=keeper(),pane=windowOf(data.id),item=pane?stopById('8f'):STOPS.find(other=>other.object===data.id)||null;
    if(open||!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector?.busy||identityRouteDirector?.hunting||runtime.stalkerEncounters?.busy||manager?.runSave?.runEnded)return;
    const step=stepOf(manager,data.id);if(!step)return;
    controller.cancelAutoMove?.();
    // One line and one walks on.
    if(step==='high'){S.clickSound(soundManager);think(next('high',YELLOW.high.say));return;}
    if(step==='wrapped'){soundManager.playPaperSign?.();think(item.wrapped);return;}
    if(step==='hang'){void hang(manager);refresh();return;}
    if(step==='plug'){S.clickSound(soundManager);halfDone(manager,'s5');refresh();think(item.plugged);return;}
    if(step==='window'&&pane!==looseWindow(manager?.runSave?.runSeed)){S.flutter(soundManager,null);think(item.wrong);return;}
    if(step==='after'){if(room()?.acts?.after)room().play('after',{sound:soundManager,calm:calm()});else if(item.id==='s5')room()?.play('flash');S.clickSound(soundManager);think(next(item.id,item.say));return;}
    open=true;controller.enabled=false;controller.resetInput?.();let thought='';
    try{thought=await HELD[step](item,manager);}
    catch(error){console.warn('[tags]',error);}
    finally{open=false;if(!manager?.runSave?.runEnded)uiManager.onTerminalClose();refresh();}
    think(thought);
  };
}
