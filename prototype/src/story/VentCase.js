import {caseLead,caseTarget,caseReaction,KNOCKS} from '../core/HospitalSideCase.js';
import {soundManager} from '../audio/SoundManager.js';

// The fan in the service corridor. Everything is done with the hands, on the things
// themselves: a lever, a handle, knuckles on the wall. The state lives in HospitalSimulation,
// the room (WardServiceAnnex) shows it, and this file is what happens when E is pressed.

const HOLD=.36; // seconds from which a knock counts as a long one
const LONG='━',SHORT='•';
const say=(speaker,text)=>({speaker,text});
const wait=seconds=>new Promise(done=>setTimeout(done,seconds*1000));

export class VentCase{
  constructor({simulation,controller,context,worldRouter,uiManager,sound=soundManager,doc=globalThis.document,pause=wait}){
    Object.assign(this,{simulation,controller,context,worldRouter,uiManager,sound,doc,pause});
    this.active=false;this.wrong=0;
  }
  get data(){return this.simulation.data.sideCase;}
  get zone(){const zone=this.worldRouter.activeZoneInstance;return zone?.isServiceAnnex?zone:null;}
  get running(){return this.data.power&&this.data.damper;}
  has(clue){return this.data.clues.includes(clue);}

  refreshTasks(){this.zone?.syncStoryState?.();this.onTasks?.(caseLead(this.data),caseTarget(this.data));}
  think(text,ms=5200){this.uiManager.showSubtitle('內心',text,ms);}
  talk(lines){return new Promise(done=>this.uiManager.showDialogue(lines,done));}

  open(id){
    if(this.active)return;
    if(id==='CASE_POWER')this.pullPower();
    else if(id==='CASE_DAMPER')this.turnDamper();
    else if(id==='CASE_FLOW')void this.atTheFan();
    else if(id==='CASE_REPORT')void this.atTheForm();
    else if(id==='CASE_PAPER')this.readPaper();
    else if(id==='CASE_RELAY'){
      this.simulation.inspectCase('relay');
      this.think('接點燻黑了，銅線只接到綠燈。燈會亮，不代表風扇有轉。當年蓋章的人沒走到風口。',6400);
    }
    this.refreshTasks();
  }
  close(){this.stopKnocking?.();}

  pullPower(){
    if(this.data.power){this.think(this.has('carbon404')?'開著就好。':this.data.damper?'風扇在轉。先別關。':'電已經通了。葉片還是不動，擋板在風扇右邊。');return;}
    this.simulation.inspectCase('relay');
    this.simulation.toggleCasePower();
    this.sound.playDoorLockClack?.();this.sound.playTerminalFanHold?.(2.2);
    if(this.running)this.spin();
    else this.think('燈亮了。馬達在牆裡悶響，葉片抖了一下，又停住。有東西擋著風。');
  }
  turnDamper(){
    if(this.data.damper){this.think(this.data.power?'擋板已經打開。':'擋板打開了。現在缺的是電，開關在右邊那張桌上。');return;}
    this.simulation.toggleCaseDamper();
    this.sound.playDoorLockClack?.();this.sound.playVentilationCollapse?.();
    if(this.running)this.spin();
    else this.think('把手轉到底，一股冷風灌出來。風道通了，葉片在等電。');
  }
  spin(){
    this.simulation.observeCaseAir();
    this.sound.playTerminalFanHold?.(4);
    this.think('風扇轉起來了。夾在風口的紙條整張翻過來，背面有字。牆裡有人在敲。',6200);
  }

  readPaper(){
    this.simulation.inspectCase('paper');
    this.uiManager.openArchiveDocument({title:'1998 年　風道驗收單',pages:[
      '指示燈亮起。\n紙條沒有動。\n\n完成章照樣蓋了。右下角缺了一塊，是整齊剪掉的。',
      '（背面，藍筆，上一班護理師的字）\n「他敲兩短一長，我才替他開門。\n有時候會有第四聲。那一聲不是他，別應。」'
    ]});
  }

  async atTheFan(){
    if(!this.running){
      this.think(this.data.power?'紙條夾在風口，背面有字，看不到。風扇不轉，它翻不過來。擋板在右手邊。':'紙條夾在風口，背面有字，看不到。得先讓風扇轉起來。');
      return;
    }
    if(this.has('carbon404')){this.think('牆裡安靜了。紙條上寫著 404 A。');return;}
    this.simulation.observeCaseAir();
    this.active=true;this.controller.resetInput?.();
    try{
      if(!this.met){
        this.met=true;
        await this.talk([say('內心','紙條背面是藍色的複寫字：404　A。右邊缺一截，像是從別張單子上剪下來的。'),
          say('內心','聲音就在扇葉後面。他敲完，會等我一下。')]);
      }
      if(await this.knock())await this.fourth();
    }finally{this.active=false;this.refreshTasks();}
  }

  /** He knocks; the lamp by the fan beats with it. */
  async demonstrate(){
    for(const [i,kind] of KNOCKS.entries()){
      this.zone?.beat?.(kind==='long'?.7:.22);
      this.sound.playGlassTaps?.(.08,[[0,kind==='long'?2.8:.9]]);
      await this.pause(kind==='long'?.95:.5);
      if(!this.active)return;
      void i;
    }
  }

  /** The player answers: a tap is short, a held key is long. Resolves true once the wall is satisfied. */
  knock(){
    const doc=this.doc,c=this.controller;
    const box=doc.createElement('section');box.id='vent-knock';box.setAttribute('role','group');box.setAttribute('aria-label','敲回去');
    box.innerHTML='<p class="vent-line" role="status"></p><div class="vent-marks" aria-hidden="true"></div>'+
      '<button type="button" class="vent-hit"><kbd>E</kbd><span>敲　短按／長按</span></button><button type="button" class="vent-again"><kbd>R</kbd>再聽一次</button><button type="button" class="vent-leave"><kbd>Esc</kbd>離開</button>';
    const line=box.querySelector('.vent-line'),marks=box.querySelector('.vent-marks'),hit=box.querySelector('.vent-hit');
    doc.body.append(box);
    const enabled=c.enabled;c.enabled=false;doc.exitPointerLock?.();
    let given=[],down=0,busy=true;
    const draw=()=>{marks.textContent=KNOCKS.map((_,i)=>given[i]?(given[i]==='long'?LONG:SHORT):'　').join('｜');};
    const listen=async()=>{
      busy=true;given=[];draw();hit.classList.remove('held');
      line.textContent='他在敲。';
      await this.demonstrate();
      if(!box.isConnected)return;
      line.textContent=this.wrong>1?'兩短，一長。照樣敲回去。':'換我。照樣敲回去。';
      busy=false;
    };
    return new Promise(resolve=>{
      // The moment of the key itself: on a slow frame the handler may run long after it.
      const now=event=>(event?.timeStamp>0?event.timeStamp:globalThis.performance?.now?.()||Date.now())/1000;
      const finish=ok=>{
        this.stopKnocking=null;box.remove();
        globalThis.removeEventListener?.('keydown',onDown,true);globalThis.removeEventListener?.('keyup',onUp,true);
        c.resetInput?.();c.enabled=enabled;if(enabled)c.requestPointerLock?.();
        resolve(ok);
      };
      this.stopKnocking=()=>finish(false);
      const press=event=>{if(busy||down)return;down=now(event);hit.classList.add('held');};
      const release=async event=>{
        if(!down)return;
        const kind=now(event)-down>=HOLD?'long':'short';down=0;hit.classList.remove('held');
        given.push(kind);draw();
        this.sound.playGlassTaps?.(0,[[0,kind==='long'?2.6:.8]]);
        if(given.length<KNOCKS.length)return;
        busy=true;
        if(given.every((value,i)=>value===KNOCKS[i])){line.textContent='他停了。';await this.pause(.9);finish(true);return;}
        this.wrong++;
        line.textContent='不對。他從頭敲了一次。';
        await this.pause(1.1);if(box.isConnected)await listen();
      };
      const swallow=event=>{event.preventDefault?.();event.stopImmediatePropagation?.();};
      const onDown=event=>{
        if(event.code==='KeyE'||event.code==='Space'){swallow(event);if(!event.repeat)press(event);}
        else if(event.code==='KeyR'){swallow(event);if(!busy&&!down)void listen();}
        else if(event.code==='Escape'){swallow(event);finish(false);}
      };
      const onUp=event=>{if(event.code==='KeyE'||event.code==='Space'){swallow(event);void release(event);}};
      globalThis.addEventListener?.('keydown',onDown,true);globalThis.addEventListener?.('keyup',onUp,true);
      hit.addEventListener('pointerdown',event=>{event.preventDefault?.();press(event);});
      for(const type of ['pointerup','pointercancel','pointerleave'])hit.addEventListener(type,event=>void release(event));
      box.querySelector('.vent-again').addEventListener('click',()=>{if(!busy)void listen();});
      box.querySelector('.vent-leave').addEventListener('click',()=>finish(false));
      void listen();
    });
  }

  /** The fourth one comes from behind, and it is not a knock. */
  async fourth(){
    this.simulation.listenAtVent();
    await this.pause(1.1);
    this.zone?.blackout?.(2.4);
    this.sound.playDoorLockClack?.();this.sound.playPaperSign?.();
    await this.pause(1.5);
    this.sound.playBehindFootstepHalt?.();
    await this.pause(1.2);
    this.zone?.syncStoryState?.();
    await this.talk([say('內心','第四聲在我背後。不是敲，是蓋章。'),say('內心','右邊牆上那張出院單，剛才沒有這塊紅的。')]);
  }

  async atTheForm(){
    const filed=this.data.outcome!=='pending';
    if(filed){this.think(this.has('family404')?'木板上只剩下圖釘的洞。':'單子在我口袋裡。家屬等候區的母親還在等。');return;}
    if(!this.has('carbon404')){this.think('404 A 床的出院單。右下角缺了一塊，家屬簽名欄是空的。缺的那一角不在這裡。');return;}
    this.active=true;
    const method=await new Promise(done=>this.uiManager.openStoryChoice({title:'404 A　出院單',paper:true,required:true,
      body:'家屬簽名欄多了一枚紅章，印泥還是濕的。風口那張紙條，剛好是缺掉的一角。',
      primaryText:'補上紙角，把章劃掉',secondaryText:'整張收走，不讓他再蓋',onPrimary:()=>done('verify'),onSecondary:()=>done('archive')}));
    this.active=false;
    const result=this.simulation.resolveCase(method);
    this.sound.playPaperSign?.();
    this.refreshTasks();
    if(!result.ok){this.think(result.text);return;}
    await this.talk([say('內心',method==='verify'?'兩道剪口對得上。背面拼出一行字：「等媽媽來接。」我把紅章劃掉。':'我把整張單子拆下來摺好。牆上空了，他就沒有地方蓋。'),
      say('值班醫師',caseReaction(this.context().identity,method))]);
  }
}
