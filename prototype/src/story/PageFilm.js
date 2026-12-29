import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {disposeZoneArt} from '../art/ArtResources.js';
import {paintNight} from '../art/PaintedNight.js';
import {StoryAudio} from '../audio/StoryAudio.js';
import {Typewriter,TEXT_SPEEDS,dialogueStage,loadPrefs,nameParts,voiceOf} from '../ui/DialogueStage.js';
import {portraitFor,setPortrait} from '../ui/DialoguePortrait.js';
import './PageFilm.css';

// One full-screen film played page by page: a set with camera positions behind,
// the dialogue box in front, and now and then something the player does with
// their own hands. Nothing turns by itself except a black pause and the clock.
//
// The set is {scene, shots:{name:{from,to,look,lookTo,secs,light,still}}, update(dt),
// mark(name), act(id,progress,act), marks(id)}. Pages are described in EndingScript.js.

const ease=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
const FOV=52;
/** What the player chose for the game's own picture (art/QualitySettings.js) holds for the films too. */
const chosen=(key,usual)=>{try{const value=globalThis.localStorage?.getItem(key);return value==null||value===''||!Number.isFinite(+value)?usual:+value;}catch{return usual;}};
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
const isConfirm=event=>['KeyE','Space','Enter','NumpadEnter'].includes(event.code);
const held=event=>['KeyW','KeyA','KeyS','KeyD','KeyF','KeyJ','KeyL','KeyQ','KeyR','KeyM','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'].includes(event.code);

export class PageFilm{
  constructor({soundManager=null,label='結局',id='page-film',kind='',skipText='略過'}={}){
    this.sound=soundManager;this.audio=new StoryAudio(soundManager);
    this.label=label;this.id=id;this.kind=kind;this.skipText=skipText;
    this.status='idle';this.index=-1;this.frameCount=0;
  }

  reducedMotion(){return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
  prefs(){return dialogueStage.prefs||loadPrefs(globalThis.localStorage,{automation:!!navigator.webdriver,forceReal:/[?&]dlg=real(?:&|$)/.test(location.search)});}

  mount(){
    const root=this.root=el('section','page-film'+(this.kind?' '+this.kind:''));
    root.id=this.id;root.tabIndex=-1;root.dataset.state='loading';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',this.label);
    root.innerHTML=`<div class="pf-stage"></div><div class="pf-still" hidden></div><div class="pf-shade"></div><div class="pf-black"></div>
      <div class="pf-corner" hidden><small>下一筆</small><b></b></div>
      <button type="button" class="pf-skip" data-film-skip></button>
      <div class="pf-marks"></div>
      <div class="ds-box pf-box" role="group" aria-label="對話" hidden>
        <div class="ds-bust" aria-hidden="true"><img alt="" hidden></div>
        <div class="ds-name"></div><div class="ds-text" aria-hidden="true"></div>
        <div class="ds-live il-sr" aria-live="polite" aria-atomic="true"></div>
        <div class="ds-actions"><button type="button" class="pf-next" data-film-next><kbd>E</kbd>繼續</button></div>
      </div>
      <div class="pf-act" hidden><p></p><button type="button" data-film-act><i></i><kbd>E</kbd><span></span></button></div>`;
    const find=name=>root.querySelector(name);
    this.ui={stage:find('.pf-stage'),still:find('.pf-still'),black:find('.pf-black'),corner:find('.pf-corner'),box:find('.pf-box'),name:find('.ds-name'),
      text:find('.ds-text'),live:find('.ds-live'),bust:find('.ds-bust'),img:find('.ds-bust img'),next:find('.pf-next'),skip:find('.pf-skip'),
      act:find('.pf-act'),hint:find('.pf-act p'),hold:find('.pf-act button'),marks:find('.pf-marks')};
    this.ui.skip.textContent=this.skipText;this.ui.skip.hidden=!this.skipText;
    document.body.append(root);
    document.body.classList.add('identity-ending-playing');
    document.exitPointerLock?.();
    this.listeners=new AbortController();
    const on={signal:this.listeners.signal};
    window.addEventListener('keydown',event=>this.key(event,true),{...on,capture:true});
    window.addEventListener('keyup',event=>this.key(event,false),{...on,capture:true});
    window.addEventListener('blur',()=>{this.holding=this.pressed=false;},on);
    window.addEventListener('resize',()=>this.resize(),on);
    root.addEventListener('contextmenu',event=>event.preventDefault(),on);
    this.ui.skip.addEventListener('click',()=>this.finish('skipped'),on);
    // A press anywhere turns the page; while there is something to do, a press anywhere does it.
    root.addEventListener('pointerdown',event=>{
      if(event.button>0||event.target.closest('.pf-skip,.pf-mark'))return;
      this.pressed=true;
      // Letting go after the last stroke belongs to the stroke. It does not turn the page behind it.
      this.stroke=this.doing?.act.kind==='hold';
      if(this.stroke){this.holding=true;event.preventDefault();}
    },on);
    for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{this.holding=this.pressed=false;},on);
    root.addEventListener('click',event=>{
      if(event.target.closest('.pf-skip,.pf-mark'))return;
      if(this.stroke){this.stroke=false;return;}
      if(this.doing){if(this.doing.act.kind==='tap')this.tap();return;}
      this.advance();
    },on);
    root.focus({preventScroll:true});
  }

  key(event,down){
    if(this.status==='done'||!this.root||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.code==='Tab'&&down){
      const stops=[...this.root.querySelectorAll('button')].filter(node=>node.offsetParent!==null||node.getClientRects().length);
      if(stops.length){
        const at=stops.indexOf(document.activeElement);
        stops[(at+(event.shiftKey?-1:1)+stops.length)%stops.length].focus();
      }
      event.preventDefault();event.stopImmediatePropagation();return;
    }
    if(isConfirm(event)){
      // Enter and Space still belong to the skip button when it has the keyboard.
      if(event.code!=='KeyE'&&document.activeElement===this.ui.skip)return;
      event.preventDefault();event.stopImmediatePropagation();
      if(!down){this.holding=false;return;}
      if(this.doing?.act.kind==='hold'){this.holding=true;return;}
      if(event.repeat)return;
      if(this.doing)this.tap();else this.advance();
      return;
    }
    if(held(event)){event.preventDefault();event.stopImmediatePropagation();}
  }

  /** build() returns the set. The pages play without a picture when it cannot be built. */
  async open(build){
    this.mount();this.status='loading';
    try{
      const set=await build();
      if(this.status!=='loading'){if(set)disposeZoneArt(set.scene);return false;}
      this.set=set;
      this.renderer=new THREE.WebGLRenderer({antialias:true});
      this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
      this.renderer.outputColorSpace=THREE.SRGBColorSpace;
      this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=(set.exposure||1)*chosen('rounds-exposure',1.4)/1.4;
      this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      this.camera=new THREE.PerspectiveCamera(FOV,innerWidth/innerHeight,.02,40);
      this.finishPicture();
      this.ui.stage.append(this.renderer.domElement);
      this.resize();
    }catch(error){
      console.warn('[film] picture unavailable; the pages play without it',error);
      this.set=null;this.renderer?.dispose();this.renderer=null;this.root.dataset.picture='none';
    }
    this.last=performance.now();
    const tick=now=>{
      if(!this.root)return;
      const dt=Math.min(.1,Math.max(0,(now-this.last)/1000));this.last=now;
      if(!document.hidden)this.tick(dt);
      this.frame=requestAnimationFrame(tick);
    };
    this.frame=requestAnimationFrame(tick);
    return true;
  }

  /** The same painted night as the game: pigment, dark outlines, malachite shadows. Without it a film looks like another game. */
  finishPicture(){
    const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:globalThis.matchMedia?.('(pointer: coarse)').matches?2:4});
    this.composer=new EffectComposer(this.renderer,target);
    this.composer.addPass(new RenderPass(this.set.scene,this.camera));
    const output=new OutputPass();paintNight(output).value=chosen('paint-strength',1);
    this.finishing=output;this.composer.addPass(output);
  }

  resize(){
    if(!this.renderer)return;
    const aspect=innerWidth/innerHeight;
    this.renderer.setSize(innerWidth,innerHeight);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());this.composer?.setSize(innerWidth,innerHeight);
    this.camera.aspect=aspect;
    // Upright phones keep the width of the picture; the subject sits above the dialogue box.
    this.camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV/2))*Math.max(1,1.05/aspect)));
    this.camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(aspect<1?.13:.1),innerWidth,innerHeight);
    this.camera.updateProjectionMatrix();
  }

  tick(dt){
    const shot=this.set?.shots[this.shot];
    this.shotTime=(this.shotTime||0)+dt;
    if(this.typer&&!this.typer.done){this.typer.advance(dt*1000);this.paint();}
    if(this.timer>0&&(this.timer-=dt)<=0){this.timer=0;this.turn();}
    if(this.doing?.act.kind==='hold'){
      const doing=this.doing;
      if(this.holding){
        doing.progress=Math.min(1,doing.progress+dt*1000/doing.act.ms);
        this.audio.stroke(dt,/scrape|strike/.test(doing.act.id)?'scrape':'write');
        this.actProgress();
        if(doing.progress>=1)this.actDone();
      }
    }
    if(!this.set)return;
    this.set.update?.(dt,{shot:this.shot,time:this.shotTime,still:this.reducedMotion()});
    if(shot&&this.renderer){
      const p=this.reducedMotion()?1:ease(this.shotTime/(shot.secs||9));
      const from=shot.from,to=shot.to||shot.from,look=shot.look,lookTo=shot.lookTo||look;
      this.camera.position.set(...from.map((v,i)=>v+(to[i]-v)*p));
      this.camera.up.set(...(shot.up||[0,1,0]));
      this.camera.lookAt(...look.map((v,i)=>v+(lookTo[i]-v)*p));
      this.set.camera?.(this.camera,this.shotTime);
      if(this.doing?.act.kind==='tap')this.placeMarks();
      if(this.ui.still.hidden){if(!this.reducedMotion())this.finishing.uniforms.uTime.value=this.shotTime;this.composer.render();this.frameCount++;}
    }
  }

  // -------------------------------------------------------------------------
  // Pages

  /** Resolves with 'complete' or 'skipped'. */
  play(pages){
    // Skipped while the picture was still being built.
    if(this.status==='done')return Promise.resolve('skipped');
    this.pages=pages;this.index=-1;
    this.status='playing';this.root.dataset.state='playing';
    return new Promise(resolve=>{this.resolve=resolve;this.turn();});
  }

  setShot(name){
    const shot=this.set?.shots[name];
    if(!shot||name===this.shot)return;
    this.shot=name;this.shotTime=0;this.root.dataset.shot=name;
    this.set.enter?.(name);
    this.ui.still.hidden=!shot.still;
    if(shot.still)this.ui.still.replaceChildren(shot.still());
    if(!this.reducedMotion()){this.ui.black.classList.remove('pf-dip');void this.ui.black.offsetWidth;this.ui.black.classList.add('pf-dip');}
  }

  turn(){
    if(this.status!=='playing')return;
    const page=this.pages[++this.index];
    if(!page){this.finish('complete');return;}
    this.root.dataset.page=String(this.index);this.onPage?.(this.index,page);
    this.acted=false;
    if(page.black){
      this.hideText();this.ui.black.classList.add('pf-on');this.audio.hush();
      this.timer=(page.hold||2000)/1000;return;
    }
    this.ui.black.classList.remove('pf-on');
    if(page.shot)this.setShot(page.shot);
    if(page.act){this.begin(page.act,page);return;}
    this.show(page);
  }

  show(page){
    if(page.mark)this.set?.mark?.(page.mark);
    if(page.sound)this.audio.play(page.sound);
    if(page.knock)this.audio.knock(page.knock);
    if(page.corner!==undefined)this.corner(page.corner);
    this.set?.page?.(page);
    if(!page.text){this.hideText();this.timer=(page.hold||1800)/1000;return;}
    const {box,name,text,live,img,bust}=this.ui;
    const voice=page.place?'ambient':voiceOf(page.who,{photo:!page.faceless&&portraitFor(page.who)!=null&&!/分機|錄音/.test(page.who)});
    box.hidden=false;box.dataset.voice=voice;box.classList.remove('ds-ready');
    name.replaceChildren(...nameParts(page.who).map(part=>el('span','ds-'+part.kind,part.text)));
    setPortrait(img,!page.faceless&&voice==='npc'?page.who:null);
    bust.dataset.bust=voice==='phone'?'phone':!img.hidden&&!img.classList.contains('silhouette')?'photo':'none';
    bust.hidden=voice==='inner'||voice==='self'||voice==='ambient'||page.who==='他'||(voice==='npc'&&bust.dataset.bust==='none');
    live.textContent=(voice==='inner'?'':page.who+'：')+page.text;
    text.replaceChildren(el('span','ds-shown'),el('span','ds-rest',page.text));
    const prefs=this.prefs(),speed=prefs.compat||this.reducedMotion()?Infinity:TEXT_SPEEDS[prefs.speed]||TEXT_SPEEDS.normal;
    this.typer=new Typewriter(page.text,{cps:speed});
    this.paint();
  }
  paint(){
    const {text,box}=this.ui;
    if(!text.firstChild)return;
    text.firstChild.textContent=this.typer.shown;text.lastChild.textContent=this.typer.rest;
    box.classList.toggle('ds-ready',this.typer.done);
  }
  hideText(){this.ui.box.hidden=true;this.typer=null;}
  corner(value){
    const {corner}=this.ui;
    corner.hidden=value==null;
    corner.lastElementChild.textContent=value||'';
    corner.classList.toggle('pf-empty',value==='');
  }

  advance(){
    if(this.status!=='playing'||this.doing||this.timer>0||!this.typer)return;
    if(!this.typer.done){this.typer.complete();this.paint();return;}
    this.turn();
  }

  // -------------------------------------------------------------------------
  // The player's hands

  begin(act,page){
    this.hideText();
    // One stroke after the other: a finger that never let go goes on, as a held key does.
    this.doing={act,page,progress:0,count:0};this.holding=act.kind==='hold'&&!!this.pressed;
    const {hold,hint}=this.ui;
    this.ui.act.hidden=false;this.ui.act.dataset.kind=act.kind;
    hint.textContent=act.kind==='hold'?'按住':'點開每一個扣環，或連按 E';
    hold.setAttribute('aria-label',(act.kind==='hold'?'按住：':'')+act.label);
    this.set?.act?.(act.id,0,act);
    this.actProgress();
    if(act.kind==='tap'){
      this.ui.marks.replaceChildren(...Array.from({length:act.count},(_,i)=>{
        const mark=el('button','pf-mark');mark.type='button';mark.setAttribute('aria-label','扣環 '+(i+1));
        mark.addEventListener('click',event=>{event.stopPropagation();this.tap(i);});
        return mark;
      }));
      this.doing.open=new Set();
    }
    this.root.dataset.act=act.id;
  }
  actProgress(){
    const {act,progress,count}=this.doing;
    const {hold}=this.ui;
    hold.querySelector('i').style.transform=`scaleX(${act.kind==='hold'?progress:count/act.count})`;
    hold.querySelector('span').textContent=act.kind==='tap'?act.label+'　'+count+'／'+act.count:act.label.replace(/^按住，/,'');
    if(act.kind==='hold')this.set?.act?.(act.id,progress,act);
  }
  tap(which=null){
    const doing=this.doing;if(!doing||doing.act.kind!=='tap')return;
    const at=which??Array.from({length:doing.act.count},(_,i)=>i).find(i=>!doing.open.has(i));
    if(at==null||doing.open.has(at))return;
    doing.open.add(at);doing.count++;
    this.audio.play('buckle');
    this.set?.act?.(doing.act.id,at,doing.act);
    this.ui.marks.children[at]?.classList.add('pf-open');
    this.actProgress();
    if(doing.count>=doing.act.count)setTimeout(()=>{if(this.doing===doing)this.actDone();},this.prefs().compat?0:650);
  }
  placeMarks(){
    const points=this.set.marks?.(this.doing.act.id)||[];
    this.camera.updateMatrixWorld();
    points.forEach((point,i)=>{
      const mark=this.ui.marks.children[i];if(!mark)return;
      const p=point.clone().project(this.camera);
      mark.style.left=(p.x+1)/2*innerWidth+'px';mark.style.top=(1-p.y)/2*innerHeight+'px';
    });
  }
  actDone(){
    const {page}=this.doing;
    this.doing=null;this.holding=false;
    this.ui.act.hidden=true;this.ui.marks.replaceChildren();delete this.root.dataset.act;
    if(page.text)this.show(page);else this.turn();
  }

  // -------------------------------------------------------------------------

  finish(reason){
    if(this.status!=='playing'&&this.status!=='loading')return;
    this.status='done';this.root.dataset.state=reason;
    const resolve=this.resolve;this.resolve=null;resolve?.(reason);
  }
  /** Nothing but black, while the game behind makes ready. close() takes it away. */
  blackout(){
    this.stop();
    if(this.root){this.root.className='page-film pf-held';this.root.replaceChildren();}
  }
  stop(){
    cancelAnimationFrame(this.frame);this.listeners?.abort();this.audio.hush();
    if(this.set){disposeZoneArt(this.set.scene);this.set=null;}
    if(this.composer){for(const pass of this.composer.passes)pass.dispose?.();this.finishing.uniforms.pigment.value.dispose();this.composer.dispose();this.composer=null;}
    this.renderer?.dispose();this.renderer?.forceContextLoss?.();this.renderer=null;
    this.typer=null;this.doing=null;this.status='done';
  }
  close(){
    this.stop();
    document.body.classList.remove('identity-ending-playing');
    this.root?.remove();this.root=null;
  }
}
