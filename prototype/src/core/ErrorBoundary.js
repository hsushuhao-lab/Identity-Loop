// Last line of defence for errors nobody caught. While the game is starting an
// uncaught error means the opening screen would wait forever, so the player is
// told and offered a reload. Once the shift is running, the error is logged,
// the player is told once, and input that an aborted handler left locked is
// given back when nothing on screen still owns it.

// Browsers reject these for ordinary reasons (pointer lock refused, playback
// blocked, a request cancelled). They are not faults in the game.
const ROUTINE=new Set(['AbortError','NotAllowedError','SecurityError','WrongDocumentError','InvalidStateError','NotSupportedError']);

export function describeFailure(reason){
  if(reason instanceof Error||(reason&&typeof reason==='object'&&'message' in reason)){
    return {name:reason.name||'Error',message:String(reason.message||''),routine:ROUTINE.has(reason.name)};
  }
  return {name:'',message:reason==null?'':String(reason),routine:reason==null};
}

export function createErrorBoundary({target,onBootFailure=()=>{},onRuntimeFailure=()=>{},recoverInput=()=>false,now=()=>Date.now(),schedule=(fn,ms)=>setTimeout(fn,ms),quietMs=30000,log=console}={}){
  const state={phase:'boot',failures:0,told:0,lastToldAt:-Infinity,last:null};
  function handle(kind,reason){
    const failure=describeFailure(reason);
    state.failures+=1;
    state.last={kind,...failure};
    if(failure.routine)return 'ignored';
    if(state.phase==='boot'){
      // Only a thrown error ends module start-up. A stray rejection may belong
      // to optional loading that the game already tolerates.
      if(kind!=='error')return 'logged';
      onBootFailure(failure);
      return 'boot-failure';
    }
    schedule(()=>{try{recoverInput(failure);}catch(error){log.warn?.('[boundary] input recovery failed',error);}},1500);
    if(now()-state.lastToldAt<quietMs)return 'logged';
    state.lastToldAt=now();
    state.told+=1;
    onRuntimeFailure(failure);
    return 'told';
  }
  const onError=event=>{
    // Resource load errors have no error object and are handled by their loaders.
    if(!event?.error&&!event?.message)return;
    if(!event.error&&/^Script error\.?$|ResizeObserver/.test(event.message))return;
    handle('error',event.error||new Error(event.message));
  };
  const onRejection=event=>handle('rejection',event?.reason);
  target?.addEventListener?.('error',onError);
  target?.addEventListener?.('unhandledrejection',onRejection);
  return {
    state,handle,
    started(){state.phase='running';},
    // A frame step that throws every frame would otherwise report 60 times a second.
    frameFailed(error){
      const message=String(error?.message||error);
      if(state.frameMessage===message){state.frameRepeats+=1;return 'repeat';}
      state.frameMessage=message;state.frameRepeats=1;
      log.error?.('[frame] step failed; the rest of this frame was skipped',error);
      return handle('frame',error);
    },
    dispose(){
      target?.removeEventListener?.('error',onError);
      target?.removeEventListener?.('unhandledrejection',onRejection);
    }
  };
}
