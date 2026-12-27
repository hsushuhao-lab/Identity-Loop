// HandPanels.js - what the hands do at the yellow tags (story/YellowTags.js). Three sheets one works on: 擺, things on top
// and places below; 排, a row or a ring in which only the order matters; 播, a picture, what is said, and two or three
// buttons. Then the tag held up close for the thumb, and a bar at the lower edge for what is held down in the room itself.
//
// Everything is a tap, a click or Tab and Enter; nothing is dragged, nothing is typed. Every press is answered at once, a
// wrong one costs nothing. Each opens over the picture, gives a promise, and takes itself away: true when it is done, false
// when it was put down. Whoever opened it gives the control back (InteractionRouter.js).
import {soundManager} from '../audio/SoundManager.js';
import * as S from '../audio/RoomSounds.js';
import {YELLOW,stopById,fits,nextWire,wireLine,inOrder,turnLine,bowlsRight,stopLine} from '../story/YellowTags.js';
import * as D from '../art/TagPictures.js';

export const HOLD_MS=900;
const el=(tag,props={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props))if(key==='text')node.textContent=value;else if(key==='class')node.className=value;else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);else node.setAttribute(key,value);
  node.append(...children);return node;
};
/** A drawing: w by h points, painted twice as fine, and again whenever something changes. */
const picture=(w,h,draw,cls='')=>{
  const node=el('canvas',{class:'hp-art '+cls,width:String(w*2),height:String(h*2),'aria-hidden':'true'}),c=node.getContext?.('2d');
  node.paint=()=>{if(c)draw(c,w*2,h*2);};node.paint();return node;
};
const calm=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(done=>setTimeout(done,ms));
/** Runs draw(0..1) over ms; at once when things shall keep still. */
function glide(ms,draw,alive=()=>true){
  if(calm()||typeof requestAnimationFrame!=='function'){draw(1);return Promise.resolve();}
  return new Promise(done=>{const from=performance.now(),step=()=>{const t=Math.min(1,(performance.now()-from)/ms);if(alive())draw(t);if(t<1&&alive())requestAnimationFrame(step);else done();};requestAnimationFrame(step);});
}
// What was right stays where it was put until the page is loaded again.
const kept={};
/** How far the hands have come on a sheet, for the things in the room. */
export const panelState=id=>kept[id];
export const forgetPanels=()=>{for(const id of Object.keys(kept))delete kept[id];};

/** The frame of all of them: title, what is written there, what to do, the field, what came of it, and the way out. */
function sheet(id,{title,note='',ask},field,buttons=[]){
  let resolve,value=null;const promise=new Promise(done=>{resolve=done;});
  const status=el('p',{class:'hp-status',role:'status','aria-live':'polite'}),leave=el('button',{type:'button',class:'il-btn hp-leave',text:YELLOW.leave,onclick:()=>close(false)});
  const root=el('div',{class:'modal-overlay active',id:'hand-panel','data-panel':id,role:'dialog','aria-modal':'true','aria-label':title},el('section',{tabindex:'-1'},
    el('h2',{class:'il-title',text:title}),...(note?[el('p',{class:'hp-note',text:note})]:[]),...(ask?[el('p',{class:'hp-ask',text:ask})]:[]),field,el('footer',{},leave,status,...buttons)));
  const down=event=>{
    event.stopPropagation();
    if(event.code==='Escape'){event.preventDefault();close(false);return;}
    if(event.code!=='Tab')return;
    // The round of the keys stays on the sheet.
    const stops=[...root.querySelectorAll('button')].filter(node=>!node.disabled&&!node.hidden),at=stops.indexOf(document.activeElement);
    if(at<0||event.shiftKey?at<=0:at===stops.length-1){event.preventDefault();stops.at(event.shiftKey?-1:0)?.focus();}
  };
  function close(done){if(value!==null)return;value=done;root.remove();document.removeEventListener('keydown',down,true);resolve(done);}
  document.addEventListener('keydown',down,true);document.exitPointerLock?.();document.body.append(root);
  const self={root,status,leave,close,promise,desk:root.firstChild,get open(){return value===null;},say(text,good=false){status.textContent=text;status.dataset.good=String(good);},
    shake(node){node.classList.remove('hp-no');void node.offsetWidth;node.classList.add('hp-no');}};
  return self;
}
const click=()=>S.clickSound(soundManager),knock=()=>S.knockSound(soundManager,null,[0],150),page=()=>S.pagesSound(soundManager,null,1);
const button=(cls,props,...children)=>el('button',{type:'button',class:cls,...props},...children);

// ---- ① 擺 ----------------------------------------------------------------------------------------------------------
/** Films on the lit pane: first one looks, then one puts it into its jacket. */
function films(item){
  const {title,ask,things,places}=item.panel,put=kept['2f']??={};let held=null;
  const see=Object.fromEntries(things),view=picture(300,372,(c,w,h)=>{
    c.fillStyle='#cfe3dc';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,40,w/2,h/2,h*.6);g?.addColorStop?.(0,'#f2fbf5');g?.addColorStop?.(1,'#a9c6bd');c.fillStyle=g||'#dcece4';c.fillRect(0,0,w,h);
    c.fillStyle='#38423f';for(const [x,y,a,b] of [[0,0,w,12],[0,h-12,w,12],[0,0,12,h],[w-12,0,12,h]])c.fillRect(x,y,a,b);
    if(held){c.save();c.translate(w*.085,h*.055);D.drawFilm(c,w*.83,h*.89,held);c.restore();}else{c.strokeStyle='rgba(60,84,78,.35)';c.lineWidth=3;c.setLineDash?.([10,12]);c.strokeRect(w*.12,h*.09,w*.76,h*.82);c.setLineDash?.([]);}
  },'hp-pane'),line=el('p',{class:'hp-see',text:''});
  const tray=el('div',{class:'hp-films'},...things.map(([id,text])=>button('hp-film',{'data-thing':id,'aria-pressed':'false','aria-label':text,onclick:()=>{click();held=held===id?null:id;draw();}},picture(84,104,(c,w,h)=>D.drawFilm(c,w,h,id,{lit:held===id})))));
  const jackets=el('div',{class:'hp-jackets'},...places.map(([id,name])=>button('hp-jacket',{'data-place':id,'aria-label':name,onclick:event=>{
    if(!held){if(!put[id])p.shake(event.currentTarget);p.say(ask);return;}
    if(put[id]||!fits(item,held,id)){knock();p.shake(event.currentTarget);p.say(item.wrong);return;}
    put[id]=held;held=null;page();p.say('');draw();if(Object.keys(put).length===places.length)setTimeout(()=>p.close(true),calm()?200:750);
  }},picture(230,132,(c,w,h)=>{c.clearRect(0,0,w,h);D.drawJacket(c,w,h,name,{full:put[id]||null});}))));
  const p=sheet('2f',{title,ask},el('div',{class:'hp-lightbox'},el('div',{class:'hp-view'},view,line),tray,jackets));
  function draw(){
    for(const node of tray.children){const id=node.dataset.thing,gone=Object.values(put).includes(id);node.disabled=gone;node.setAttribute('aria-pressed',String(held===id));node.firstChild.paint();}
    for(const node of jackets.children){node.dataset.full=String(!!put[node.dataset.place]);node.firstChild.paint();}
    line.textContent=held?see[held]:'';view.paint();
  }
  draw();if(Object.keys(put).length===places.length)p.close(true);else focusOn([...tray.children].find(node=>!node.disabled));return p;
}
/** Tools and their outlines on the board; one place is nobody's but hers. */
function tools(item){
  const {title,ask,things,places,child}=item.panel,hung=kept['5f']??=[];let held=null;
  const names=Object.fromEntries(things),W=640,H=440,board=picture(W,H,(c,w,h)=>D.drawBoard(c,w,h,{hung}),'hp-board-art');
  const spots=places.map(id=>{const [u,v,k]=D.PEGS[id],wide=id==='child'?.17:.17,tall=id==='child'?.34:k*1.04,node=button('hp-spot',{'data-place':id,'aria-label':names[id]||child,onclick:()=>{
    if(id==='child'){click();held=null;draw();p.say(child,true);return;}
    if(hung.includes(id)&&!held)return;
    if(!held){p.say(ask);return;}
    if(!fits(item,held,id)){knock();p.shake(node);p.say(item.wrong);return;}
    hung.push(id);held=null;S.knockSound(soundManager,null,[0],180);p.say('');draw();if(hung.length===things.length)setTimeout(()=>p.close(true),calm()?200:750);
  }});Object.assign(node.style,{left:(u-wide/2)*100+'%',top:(v-tall/2)*100+'%',width:wide*100+'%',height:tall*100+'%'});return node;});
  const bag=el('div',{class:'hp-tools'},...things.map(([id,name])=>button('hp-tool',{'data-thing':id,'aria-pressed':'false',onclick:()=>{click();held=held===id?null:id;p.say('');draw();}},picture(72,72,(c,w,h)=>{c.clearRect(0,0,w,h);D.drawTool(c,id,w/2,h/2,h*.96,.42);}),el('span',{text:name}))));
  const p=sheet('5f',{title,ask},el('div',{class:'hp-bench'},bag,el('div',{class:'hp-board'},board,...spots)));
  function draw(){for(const node of bag.children){const id=node.dataset.thing;node.disabled=hung.includes(id);node.setAttribute('aria-pressed',String(held===id));}for(const node of spots)node.dataset.full=String(hung.includes(node.dataset.place));board.paint();}
  draw();if(hung.length===things.length)p.close(true);else focusOn([...bag.children].find(node=>!node.disabled));return p;
}
/** Four wires. Each goes to the next hole by itself; only which comes first is for the hand. Whoever leaves finds them loose. */
function wires(item){
  const {title,note,ask,things}=item.panel,on=[],ends=Object.fromEntries(things.map(([id],i)=>[id,(i+.5)/things.length]));let spark=-1,power=0;
  const box=picture(560,300,(c,w,h)=>D.drawWires(c,w,h,{on,ends,spark,power}),'hp-box');
  const row=el('div',{class:'hp-wires'},...things.map(([id,name])=>button('hp-wire',{'data-thing':id,onclick:event=>{
    if(on.length===things.length)return;
    if(!nextWire(item,on,id)){
      p.shake(event.currentTarget);p.say(wireLine(item,on));spark=on.length;box.paint();if(on.length)knock();else soundManager.playDoorLockClack?.();
      setTimeout(()=>{spark=-1;if(p.open)box.paint();},calm()?600:170);return;
    }
    on.push(id);click();event.currentTarget.disabled=true;event.currentTarget.dataset.on=String(on.length);p.say('');box.paint();
    if(on.length===things.length)void glide(500,t=>{power=t;box.paint();},()=>p.open).then(()=>wait(calm()?100:350)).then(()=>p.close(true));else focusOn([...row.children].find(node=>!node.disabled));
  }},picture(96,16,(c,w,h)=>{const [tone,light]=D.WIRES[id];c.lineCap='round';for(const [width,color,y] of [[h*.72,'rgba(8,12,10,.6)',h*.56],[h*.60,tone,h*.5],[h*.14,light,h*.38]]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(h*.5,y);c.lineTo(w-h*.5,y);c.stroke();}}),el('span',{text:name}))));
  const p=sheet('1f',{title,note,ask},el('div',{class:'hp-switch'},box,row));focusOn(row.firstChild);return p;
}

// ---- ② 排 -----------------------------------------------------------------------------------------------------------
/** Four sheets, side by side; two taps change them over. */
function sheets(item){
  const {title,ask,start,hintAfter,hint}=item.panel,row=kept['3f']??=[...start],count=kept['3f-n']??={n:0};let held=-1,lamp=0;
  const tiles=start.map((_,i)=>button('hp-sheet',{'data-at':String(i),onclick:()=>{
    if(inOrder(item,row))return;click();
    if(held<0){held=i;draw();return;}if(held===i){held=-1;draw();return;}
    [row[held],row[i]]=[row[i],row[held]];held=-1;count.n++;page();draw();
    if(inOrder(item,row)){p.say('',true);void glide(900,t=>{lamp=t;tiles[3].firstChild.paint();},()=>p.open).then(()=>wait(calm()?200:500)).then(()=>p.close(true));}
    else p.say(count.n>=hintAfter?item.wrong+hint:item.wrong);
  }},picture(190,270,(c,w,h)=>D.drawSheet(c,w,h,row[i],{lamp:row[i]==='D'?lamp:0}))));
  const p=sheet('3f',{title,ask},el('div',{class:'hp-sheets'},...tiles));
  function draw(){tiles.forEach((node,i)=>{node.dataset.sheet=row[i];node.setAttribute('aria-pressed',String(held===i));node.setAttribute('aria-label',SHEET_NAMES[row[i]]);node.firstChild.paint();});}
  const SHEET_NAMES={A:'拿梯子的人',B:'屋頂和貓',C:'橋',D:'拿燈的小孩'};
  draw();if(inOrder(item,row))p.close(true);else focusOn(tiles[0]);return p;
}
/** The plate in the middle of the round table: one seat on, or one seat back. */
function plate(item){
  const {title,ask,buttons,seats,bowls,spoonless}=item.panel,n=seats.length,state=kept['7f']??={turn:item.panel.start};let shown=state.turn,busy=false;
  const table=picture(400,400,(c,w,h)=>D.drawTable(c,w,h,{seats,bowls,spoonless,turn:shown}),'hp-table');
  const turn=by=>()=>{
    if(busy)return;busy=true;const from=state.turn,to=from+by;state.turn=((to%n)+n)%n;S.slideSound(soundManager,null,.6);p.say('');
    void glide(420,t=>{shown=from+(to-from)*(t*t*(3-2*t));table.paint();},()=>p.open).then(()=>{
      if(!p.open)return;shown=state.turn;busy=false;table.paint();table.setAttribute('aria-hidden','true');
      if(state.turn===0){busy=true;p.say('',true);S.bellSound(soundManager,null,1180,1.1);setTimeout(()=>p.close(true),calm()?200:800);}else p.say(turnLine(item,state.turn),bowlsRight(item,state.turn)>0);
    });
  };
  const keys=[button('il-btn hp-turn',{'data-turn':'left',text:'↶　'+buttons[0],onclick:turn(-1)}),button('il-btn hp-turn',{'data-turn':'right',text:buttons[1]+'　↷',onclick:turn(1)})];
  const p=sheet('7f',{title,ask},el('div',{class:'hp-round'},table,el('div',{class:'hp-keys'},...keys)));focusOn(keys[0]);return p;
}

// ---- ③ 播 ---------------------------------------------------------------------------------------------------------------
/** Cards through the reader: right or wrong, and once: say it for him, or wait. */
function cards(item){
  const {title,note,ask,buttons,cards:list,last}=item.panel,state=kept['4f']??={n:0};let card='',at=0,lamps=0,talk=0,busy=true;
  const strip=[YELLOW.printed.machine.split('。')[0]+'。',YELLOW.printed.machine.split('。')[1]+'。'];
  const machine=picture(520,330,(c,w,h)=>D.drawMachine(c,w,h,{card,at,lamps,talk,strip}),'hp-machine'),says=el('p',{class:'hp-says','aria-live':'polite',text:''});
  const [one,two]=[0,1].map(i=>button('il-btn hp-answer',{'data-answer':String(i),onclick:()=>answer(i)})),keys=el('div',{class:'hp-keys'},one,two);
  const p=sheet('4f',{title,note,ask},el('div',{class:'hp-reader'},machine,says,keys));
  // While nothing can be answered the keys rest on the sheet itself, never on the way out.
  const hold=on=>{busy=on;for(const node of [one,two])node.disabled=on;if(on)focusOn(p.desk);};
  const final=()=>state.n>=list.length;
  /** The card goes through the slot from one side to the other, and the loudspeaker says what is on it. */
  async function run(focus=true){
    hold(true);says.textContent='';card=final()?'':list[state.n][0];const [a,b]=final()?last.buttons:buttons;one.textContent=a;two.textContent=b;
    S.staticSound(soundManager,null,final()?3.4:1.5);await glide(final()?1500:900,t=>{at=t*.62;talk=Math.abs(Math.sin(t*14))*.6;machine.paint();},()=>p.open);if(!p.open)return;
    talk=0;machine.paint();says.textContent=final()?last.says:list[state.n][1];hold(false);if(focus)focusOn(one);
  }
  async function answer(i){
    if(busy)return;
    if(!final()){
      if((i===0)!==list[state.n][2]){knock();p.say(item.wrong);await run();return;}
      hold(true);S.clickSound(soundManager);p.say('');state.n++;await glide(420,t=>{at=.62+t*.42;machine.paint();},()=>p.open);at=0;if(p.open)await run();return;
    }
    if(i===0){hold(true);S.clickSound(soundManager);p.say(last.speakFor);await glide(700,t=>{at=.62*(1-t);machine.paint();},()=>p.open);if(p.open)await run();return;}
    // He is given his time: ten lamps, one after the other.
    hold(true);p.say('');says.textContent='……';keys.classList.add('hp-waiting');S.staticSound(soundManager,null,last.wait);
    for(let n=1;n<=last.lamps;n++){await wait(last.wait*1000/last.lamps);if(!p.open)return;lamps=n;machine.paint();S.clickSound(soundManager);}
    says.textContent='';talk=1;machine.paint();S.barsSound(soundManager,null);await wait(calm()?100:500);p.close(true);
  }
  void run();return p;
}
/** The tape of the front hall: back, on, stop. What comes after the right picture stands there until the sticker is off. */
function tapes(item){
  const {title,ask,buttons,frames,start,end,tear}=item.panel,state=kept.s2??={at:frames.findIndex(([time])=>time===start)};let snow=0,torn=false,time=frames[state.at][0],busy=false;
  const screen=picture(440,300,(c,w,h)=>D.drawFrame(c,w,h,time,{snow}),'hp-screen'),tape=picture(200,64,(c,w,h)=>{c.clearRect(0,0,w,h);D.drawCassette(c,w,h,{torn});},'hp-tape'),caption=el('p',{class:'hp-says','aria-live':'polite'}),after=el('div',{class:'hp-after'});
  const wind=by=>async()=>{
    if(busy)return;const next=Math.max(0,Math.min(frames.length-1,state.at+by));if(next===state.at){knock();return;}
    busy=true;click();S.motorSound(soundManager,null,.6);state.at=next;p.say('');await glide(320,t=>{snow=1-t;time=frames[next][0];screen.paint();},()=>p.open);busy=false;if(p.open)draw();
  };
  const stop=async()=>{
    if(busy)return;click();const said=stopLine(item,state.at);if(said){knock();p.say(said);return;}
    busy=true;p.say('');p.root.dataset.end='true';for(const node of keys)node.hidden=true;S.motorSound(soundManager,null,1.4);
    await glide(900,t=>{snow=Math.sin(t*Math.PI);if(t>.5)time=end;screen.paint();},()=>p.open);if(!p.open)return;snow=0;time=end;screen.paint();
    caption.textContent=item.right[0].text;
    for(const {text} of item.right.slice(1,3)){await wait(calm()?300:1700);if(!p.open)return;after.append(el('p',{text}));}
    await wait(calm()?200:1100);if(!p.open)return;
    const off=button('il-btn hp-tear',{text:tear,onclick:()=>{if(torn)return;torn=true;off.disabled=true;S.pagesSound(soundManager,null,1);tape.paint();setTimeout(()=>p.close(true),calm()?200:900);}});keyRow.append(off);focusOn(off);
  };
  const keys=[button('il-btn hp-back',{text:'◀◀　'+buttons[0],onclick:wind(-1)}),button('il-btn hp-on',{text:buttons[1]+'　▶▶',onclick:wind(1)}),button('il-btn hp-stop',{text:'■　'+buttons[2],onclick:stop})],keyRow=el('div',{class:'hp-keys'},...keys);
  const p=sheet('s2',{title,ask},el('div',{class:'hp-video'},screen,el('div',{class:'hp-side'},tape,caption,after,keyRow)));
  function draw(){time=frames[state.at][0];snow=0;screen.paint();caption.textContent=time+'　'+frames[state.at][1];keys[0].disabled=state.at===0;keys[1].disabled=state.at===frames.length-1;}
  draw();focusOn(keys[1]);return p;
}

function focusOn(node){node?.focus?.({preventScroll:true});}
const PANELS={match:films,hang:tools,wire:wires,swap:sheets,turn:plate,listen:cards,wind:tapes};
export const hasPanel=id=>!!PANELS[stopById(id)?.kind];
/** Opens the sheet of a floor. Resolves true once it is solved. */
export function openPanel(id){const item=stopById(id);return PANELS[item.kind](item).promise;}

// ---- held down -------------------------------------------------------------------------------------------------------------
/** A button that has to be kept down. ms: how long until it counts; 0: as long as it is held, down() and up() tell.
    Finger, mouse, E, Space or Enter; a screen reader that can only click has done it with one click. */
function holding(node,{ms=0,down=()=>{},up=()=>{},done=()=>{},progress=()=>{}}){
  let since=0,frame=0,held=false;const opened=performance.now();
  const step=()=>{if(!held)return;const t=(performance.now()-since)/ms;progress(Math.min(1,t));if(t>=1){end();done();}else frame=typeof requestAnimationFrame==='function'?requestAnimationFrame(step):setTimeout(step,30);};
  const begin=()=>{if(held)return;held=true;since=performance.now();node.classList.add('held');down();if(ms)step();};
  const end=()=>{if(!held)return;held=false;if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);node.classList.remove('held');progress(0);up((performance.now()-since)/1000);};
  // The key that opened this may still be on its way up.
  const key=event=>{if(!['KeyE','Space','Enter'].includes(event.code)||event.ctrlKey||event.altKey||event.metaKey)return false;if(event.type==='keydown'&&event.code!=='KeyE'&&document.activeElement?.tagName==='BUTTON'&&document.activeElement!==node)return false;
    event.preventDefault();event.stopImmediatePropagation?.();if(event.type==='keyup')end();else if(!event.repeat&&performance.now()-opened>250)begin();return true;};
  node.addEventListener('pointerdown',event=>{event.preventDefault();node.setPointerCapture?.(event.pointerId);begin();});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,end);
  node.addEventListener('contextmenu',event=>event.preventDefault());
  node.addEventListener('click',event=>{if(event.detail===0&&!held&&performance.now()-since>300){if(ms)done();else{begin();setTimeout(end,350);}}});
  globalThis.addEventListener?.('blur',end);
  return {key,end,off(){end();globalThis.removeEventListener?.('blur',end);}};
}
/** The tag held up close. The thumb goes into the wax and stays: true. */
export function pressTag(id){
  const item=stopById(id),words=D.tagWords(item.tag);let print=0,over=false;
  const tag=picture(190,328,(c,w,h)=>D.drawTag(c,w,h,{words,print}),'hp-tag');
  const press=button('il-btn il-btn-primary hp-thumb',{},el('kbd',{text:'E','aria-hidden':'true'}),el('span',{text:YELLOW.thumb}),el('i',{'aria-hidden':'true'}));
  const p=sheet('thumb',{title:YELLOW.title,ask:''},el('div',{class:'hp-close'},tag),[press]);
  const hold=holding(press,{ms:HOLD_MS,progress:t=>{if(over)return;print=t;tag.paint();press.style.setProperty('--held',t);},done:()=>{
    if(over)return;over=true;print=1;tag.paint();press.disabled=true;S.knockSound(soundManager,null,[0],110);setTimeout(()=>p.close(true),calm()?200:800);}});
  const down=event=>{if(over)return;hold.key(event);};
  globalThis.addEventListener?.('keydown',down,true);globalThis.addEventListener?.('keyup',down,true);focusOn(press);
  return p.promise.finally(()=>{hold.off();globalThis.removeEventListener?.('keydown',down,true);globalThis.removeEventListener?.('keyup',down,true);});
}
/** A bar at the lower edge, for what happens in the room itself while one looks on.
    ms: held that long it is done. Without ms the button goes on and off as long as one likes, and close(value) ends it.
    ms -1: one press. Gives {promise, say, close, open}. */
export function handBar({ask='',label,ms=0,leave=true,down,up}){
  let resolve,value=null;const promise=new Promise(done=>{resolve=done;});
  const line=el('p',{class:'hb-line',role:'status','aria-live':'polite',text:ask}),press=button('hb-hit',{},el('kbd',{text:'E','aria-hidden':'true'}),el('span',{text:label}),el('i',{'aria-hidden':'true'}));
  const box=el('section',{id:'hand-bar',role:'group','aria-label':label},...(ask?[line]:[]),press,...(leave?[button('hb-leave',{onclick:()=>close(false)},el('kbd',{text:'Esc','aria-hidden':'true'}),YELLOW.leave)]:[]));
  const once=ms<0,hold=once?null:holding(press,{ms,down,up,done:()=>close(true),progress:t=>press.style.setProperty('--held',t)});
  const opened=performance.now();if(once)press.addEventListener('click',()=>close(true));
  const key=event=>{
    if(event.code==='Escape'&&leave&&event.type==='keydown'){event.preventDefault();event.stopImmediatePropagation?.();close(false);return;}
    if(hold){hold.key(event);return;}
    if(event.type==='keydown'&&['KeyE','Space','Enter'].includes(event.code)){event.preventDefault();event.stopImmediatePropagation?.();if(!event.repeat&&performance.now()-opened>250)close(true);}
  };
  function close(done){if(value!==null)return;value=done;hold?.off();box.remove();globalThis.removeEventListener?.('keydown',key,true);globalThis.removeEventListener?.('keyup',key,true);resolve(done);}
  globalThis.addEventListener?.('keydown',key,true);globalThis.addEventListener?.('keyup',key,true);document.exitPointerLock?.();document.body.append(box);focusOn(press);
  return {promise,close,say(text){line.textContent=text;},get open(){return value===null;}};
}
