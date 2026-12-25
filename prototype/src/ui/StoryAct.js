// The few things a route script asks the player's hands to do: one press, a knock
// of four and nine, and the three levers and the purple key of the B-Panel.
// Every one of them answers a promise. No story text lives here.
const CSS=`
#story-act{position:fixed;inset:0;z-index:8600;display:grid;place-items:end center;padding:0 16px max(12vh,96px);pointer-events:none}
#story-act>div{pointer-events:auto;display:grid;justify-items:center;gap:10px;padding:14px 20px;background:rgba(12,16,14,.86);border:1px solid rgba(214,206,178,.34);color:#e8e2cf;max-width:min(560px,92vw);text-align:center}
#story-act button{min-width:64px;min-height:48px;padding:10px 22px;font:600 17px/1.4 inherit;font-family:inherit;color:#f3edda;background:#26322c;border:1px solid #8f9b84;cursor:pointer}
#story-act button:focus-visible{outline:3px solid #e8d38a;outline-offset:2px}
#story-act kbd{margin-right:8px;padding:1px 7px;border:1px solid #8f9b84;font:600 13px/1.5 monospace}
#story-act button.act-holding{background:linear-gradient(90deg,#6d6436 0 100%) no-repeat #26322c;background-size:0 100%;animation:act-hold .9s linear forwards}
@keyframes act-hold{to{background-size:100% 100%}}
#story-act button{touch-action:none;user-select:none;-webkit-user-select:none}
#story-act .act-count{display:flex;gap:6px;min-height:12px}
#story-act .act-count i{width:9px;height:9px;border:1px solid #8f9b84}
#story-act .act-count i.on{background:#e8d38a;border-color:#e8d38a}
#story-act .act-count i.gap{border-color:transparent}
#story-act.b-panel{background:rgba(4,8,7,.72);place-items:center;padding:16px}
#story-act.b-panel>div{gap:18px;padding:22px 26px;background:#3a403c;border:3px solid #191d1a;box-shadow:inset 0 0 0 2px #596058}
#story-act.b-panel .act-row{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}
#story-act.b-panel .act-lever{width:78px;height:128px;padding:8px;display:grid;grid-template-rows:auto 1fr;background:#222723;border-color:#0e110f}
#story-act.b-panel .act-lever span{width:18px;height:46px;justify-self:center;align-self:start;background:#a33b2c;border:1px solid #1a0805}
#story-act.b-panel .act-lever[aria-pressed=true] span{align-self:end;background:#5d2219}
#story-act.b-panel .act-key{background:#4b2d63;border-color:#b795d6}
@media (prefers-reduced-motion:no-preference){#story-act.b-panel .act-lever span{transition:transform .12s}}
`;
function mount(doc,cls=''){
  if(!doc.getElementById('story-act-style')){
    const style=doc.createElement('style');style.id='story-act-style';style.textContent=CSS;doc.head.append(style);
  }
  doc.getElementById('story-act')?.remove();
  const root=doc.createElement('div');root.id='story-act';root.className=cls;
  const box=doc.createElement('div');root.append(box);doc.body.append(root);
  return {root,box};
}
const HOLD_MS=900;

/** act: 'press', 'hold' (kept down until the bar is full) or 'knock'. idle: seconds without a press before a knock finishes itself. */
export function storyAct({act='press',label,idle=0,onPress=()=>{}},doc=document){
  const {root,box}=mount(doc),win=doc.defaultView;
  return new Promise(done=>{
    const pattern=act==='knock'?[4,9]:[1],total=pattern.reduce((a,b)=>a+b,0);
    let count=0,timer=null;
    const button=doc.createElement('button');button.type='button';button.dataset.storyAct=act;
    const key=doc.createElement('kbd');key.textContent='E';button.append(key,label);
    const dots=doc.createElement('div');dots.className='act-count';dots.setAttribute('aria-hidden','true');
    if(total>1)pattern.forEach((n,at)=>{
      if(at){const gap=doc.createElement('i');gap.className='gap';dots.append(gap);}
      for(let i=0;i<n;i++)dots.append(doc.createElement('i'));
    });
    const lamps=[...dots.querySelectorAll('i:not(.gap)')];
    box.append(button,...(total>1?[dots]:[]));
    const finish=()=>{clearTimeout(timer);win.removeEventListener('keydown',onKey,true);win.removeEventListener('keyup',onUp,true);win.removeEventListener('blur',onUp);root.remove();done();};
    const press=()=>{
      count++;lamps[count-1]?.classList.add('on');onPress(count);
      if(count>=total)return finish();
      arm();
    };
    const arm=()=>{
      clearTimeout(timer);
      if(idle)timer=setTimeout(function rest(){press();if(count<total){clearTimeout(timer);timer=setTimeout(rest,count===pattern[0]?620:300);}},idle*1000);
    };
    // The key that closed the last line may still be on its way up or repeating.
    const opened=win.performance.now(),early=()=>win.performance.now()-opened<250;
    let holding=null;
    const down=()=>{if(holding)return;button.classList.add('act-holding');onPress(0);holding=setTimeout(()=>{holding=null;press();},HOLD_MS);};
    const onUp=event=>{if(event.type==='keyup'&&!['KeyE','Enter','Space'].includes(event.code))return;clearTimeout(holding);holding=null;button.classList.remove('act-holding');};
    const onKey=event=>{
      if(!['KeyE','Enter','Space'].includes(event.code)||event.ctrlKey||event.altKey||event.metaKey)return;
      event.preventDefault();event.stopImmediatePropagation();
      if(event.repeat||early())return;
      if(act==='hold')down();else press();
    };
    win.addEventListener('keydown',onKey,true);
    if(act==='hold'){
      win.addEventListener('keyup',onUp,true);win.addEventListener('blur',onUp);
      button.addEventListener('pointerdown',event=>{event.preventDefault();down();});
      for(const type of ['pointerup','pointerleave','pointercancel'])button.addEventListener(type,onUp);
      button.addEventListener('contextmenu',event=>event.preventDefault());
      // Screen readers and switch devices only send a click.
      button.addEventListener('click',event=>{if(event.detail===0&&!holding)press();});
    }else button.addEventListener('click',press);
    arm();button.focus({preventScroll:true});
  });
}

/** Three levers and a keyhole. Resolves 'wrong' once all three are down, 'right' for the key. */
export function openBPanel({right,wrong,onLever=()=>{}},doc=document){
  const {root,box}=mount(doc,'b-panel'),win=doc.defaultView;
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','B-Panel');
  return new Promise(done=>{
    const row=doc.createElement('div');row.className='act-row';
    const down=new Set();
    const finish=answer=>{win.removeEventListener('keydown',onKey,true);root.remove();done(answer);};
    const levers=['1','3','4'].map(n=>{
      const lever=doc.createElement('button');lever.type='button';lever.className='act-lever';lever.dataset.lever=n;
      lever.setAttribute('aria-pressed','false');lever.setAttribute('aria-label',wrong.replace(/1→3→4/,n));
      const text=doc.createElement('b');text.textContent=n;lever.append(text,doc.createElement('span'));
      lever.addEventListener('click',()=>{
        if(down.has(n))return;
        down.add(n);lever.setAttribute('aria-pressed','true');onLever(n);
        if(down.size===3)setTimeout(()=>finish('wrong'),260);
      });
      return lever;
    });
    const key=doc.createElement('button');key.type='button';key.className='act-key';key.dataset.lever='key';key.textContent=right;
    key.addEventListener('click',()=>{if(down.size<3)finish('right');});
    row.append(...levers);box.append(row,key);
    const buttons=[...levers,key];
    const onKey=event=>{
      const at=buttons.indexOf(doc.activeElement);
      if(/^Digit[134]$/.test(event.code)){levers[['Digit1','Digit3','Digit4'].indexOf(event.code)].click();}
      else if(['ArrowRight','ArrowDown'].includes(event.code))buttons[(at+1)%buttons.length].focus();
      else if(['ArrowLeft','ArrowUp'].includes(event.code))buttons[(at+buttons.length-1)%buttons.length].focus();
      else if(event.code==='KeyE'&&!event.repeat&&at>=0)buttons[at].click();
      else if(event.code!=='Escape')return;
      event.preventDefault();event.stopImmediatePropagation();
    };
    win.addEventListener('keydown',onKey,true);
    // Nothing is chosen for the player: the hand rests on the first lever, as the script says.
    levers[0].focus({preventScroll:true});
  });
}
