// A page that stops answering would leave a browser check waiting for as long as the machine allows and
// say nothing about why. This asks it every fifteen seconds whether it is still there. When it is not,
// the line it is busy with is read through the debugger, and the check ends as failed.
// The debugger is only used for that last look: a page that is stopped for a moment while a key is on its
// way loses the key, and on a slow machine a first look at a floor is enough to be asked about it.
const ASK=15000,ANSWER=14000,GIVE_UP=4;
export function watchPage(page,{limit=600000,doing=()=>'',exit=code=>process.exit(code)}={}){
  let silent=0,cdp=null,busy=false,step='';const began=Date.now(),stacks=[];
  page.on('crash',()=>console.error('PAGE CRASHED'));
  page.context().newCDPSession(page).then(async session=>{
    session.on('Debugger.paused',event=>{stacks.push(event.callFrames.slice(0,14).map(f=>`${f.functionName||'(anonymous)'} ${f.url.split('/').pop()}:${f.location.lineNumber+1}:${f.location.columnNumber+1}`));session.send('Debugger.resume').catch(()=>{});});
    await session.send('Debugger.enable');cdp=session;
  }).catch(()=>{});
  const timer=setInterval(async()=>{
    if(busy||page.isClosed())return;busy=true;
    const state=page.evaluate(()=>{const q=window.__storyQA;return {floor:q?.worldRouter?.activeZoneId,scare:q?.nightScareDirector?.activeScare||null,talking:!!q?.uiManager?.dialogueSequence,loadFailed:!!document.getElementById('zone-load-recovery')};}).catch(()=>({closed:true}));
    const answer=await Promise.race([state,new Promise(done=>setTimeout(done,ANSWER,null))]);
    const late=Date.now()-began>limit;
    // A check that has gone on to its next step had an answer from the page in between: slow, not frozen.
    if(doing()!==step){step=doing();silent=0;}
    if(!answer){
      silent++;
      if(silent>=GIVE_UP){
        await cdp?.send('Debugger.pause').catch(()=>{});
        // The last look takes a while. If the page answers after all, or the check has gone on meanwhile, it was only slow.
        const after=await Promise.race([state,new Promise(done=>setTimeout(done,ANSWER,null))]);
        if(after||doing()!==step){console.error('PAGE SLOW',step,JSON.stringify(stacks.splice(0)));step=doing();silent=0;busy=false;return;}
      }
      console.error('PAGE SILENT',silent,doing(),JSON.stringify(stacks.splice(0)));
    }else silent=0;
    if(silent>=GIVE_UP||late&&!answer?.closed){console.error(silent?'PAGE FROZEN':'CHECK STUCK, the page answers: '+JSON.stringify(answer)+' '+doing());stop();exit(1);}
    busy=false;
  },ASK);
  const stop=()=>clearInterval(timer);page.on('close',stop);return stop;
}
