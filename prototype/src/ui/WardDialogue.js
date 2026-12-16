import {rules,tapeScene,startTape} from '../story/WardTape.js';
import {conversation,settleWitness} from '../story/WardWitnesses.js';

function openCard(){
 document.exitPointerLock?.();
 const d=document.createElement('dialog');
 d.className='ward-card';d.setAttribute('aria-labelledby','ward-title');
 d.innerHTML=`<aside><div class="ward-still"></div><span></span></aside><section>
 <header><span></span><button type="button">值班守則　R</button></header>
 <h2 id="ward-title"></h2><p aria-live="polite"></p><nav></nav></section>
 <article hidden><small>舊大樓　／　夾在護貝裡的影印紙</small><h2>4B 病房大夜班值班守則</h2><ol>${rules.map(r=>'<li>'+r+'</li>').join('')}</ol>
 <button type="button">收起守則　R</button></article>`;
 document.body.append(d);
 const paper=d.querySelector('article'),tab=d.querySelector('header button'),nav=d.querySelector('nav');
 const toggle=()=>{
   paper.hidden=!paper.hidden;
   for(const el of d.querySelectorAll('aside,section'))el.hidden=!paper.hidden;
   d.scrollTop=0;
 };
 tab.onclick=toggle;paper.querySelector('button').onclick=toggle;
 d.oncancel=event=>{event.preventDefault();if(!paper.hidden)toggle();else if(tab.hidden)close('leave');else toggle();};
 function key(event){
   if(event.ctrlKey||event.altKey||event.metaKey)return;
   event.stopImmediatePropagation();
   if(event.repeat)return;
   if(event.code==='KeyR'&&!tab.hidden)toggle();
   else if(!paper.hidden){if(event.code==='KeyE')toggle();}
   else if(event.code==='KeyE'&&nav.children.length===1)nav.firstChild.click();
   else if(/^[1-4]$/.test(event.key))nav.children[Number(event.key)-1]?.click();
 }
 const result=new Promise(resolve=>d.onclose=()=>{window.removeEventListener('keydown',key,true);d.remove();resolve(d.returnValue);});
 function close(value){d.close(value);}
 function render(kicker,title,body,caption,art,options,pick){
   d.querySelector('header span').textContent=kicker;
   d.querySelector('h2').textContent=title;
   d.querySelector('p').textContent=body;
   d.querySelector('aside span').textContent=caption;
   d.querySelector('.ward-still').innerHTML=art;
   nav.replaceChildren();
   options.forEach(([label,value],i)=>{
     const b=document.createElement('button');
     const keycap=document.createElement('kbd');keycap.textContent=options.length===1?'E':i+1;
     b.append(keycap,label);b.onclick=()=>pick(value);
     nav.append(b);
   });
   d.scrollTop=0;
 }
 window.addEventListener('keydown',key,true);
 d.showModal();
 return {d,render,toggle,close,result,tab};
}
const portrait=id=>'<img alt="" src="'+(import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/'+id+'.webp">';
export function talkToWitness(zone,manager,sound){
 const card=openCard(),p=conversation(zone,manager.runSave);
 card.d.dataset.witness=p.id;card.tab.hidden=true;
 const draw=(body,state,choices)=>card.render('夜班訪談　／　'+p.job,p.name,body,state,portrait(p.id),choices,pick);
 function pick(v){
   if(v==='ask'){
     draw(p.detail,'舊病房　／　404',[
       ['請'+p.name+'一起作證，留下聯絡方式','ally'],
       ['答應保密，不把名字寫進舊案','silence'],
       ['先談名冊，晚點再決定','case']
     ]);
   }else if(v==='call'){
     manager.runSave.wardTape.partner=p.id;
     manager.recordEvidence({id:'4b:partner',category:'route',milestone:manager.currentRouteStep,visibleText:p.call[0]});
     draw('「好。你到地下室的時候，別急著掛斷對講機。等我先開口。」','B2 接應人',[
       ['繼續談今晚的名冊','case'],['結束交談','leave']
     ]);
   }else if(v==='ally'||v==='silence'){
     sound.playPaperSign();
     const answer=settleWitness(p,v,manager);
     draw(answer,v==='ally'?'同意作證　／　新線索':'保密　／　可攜原件再訪',[
       ...(v==='ally'&&p.canCall?[p.call]:[]),
       ['繼續談今晚的名冊','case'],['結束交談','leave']
     ]);
   }else card.close(v);
 }
 draw(p.opening,p.state,p.options);
 return card.result;
}

// Backlit cut-paper reconstructions, always labelled as a replay of the borrowed voice.
function still(t){
 const time=t.stage;
 if(time==='memo')return portrait('lin');
 const figure=(fill,flower=false)=>`<g class="ward-figure">
  <path d="M68 452L73 266Q75 231 119 218L143 195L171 212Q220 221 228 259L248 452" fill="${fill}"/>
  <path d="M123 192L119 219L155 248L174 213L161 183" fill="#2b2420"/>
  <path d="M100 142Q101 106 139 106Q178 102 185 154L173 193L150 214L125 203L109 182Z" fill="#342c24"/>
  <path d="M105 180Q77 142 102 101Q132 71 164 97Q196 117 185 170L167 134Q137 159 105 152Z" fill="#111816"/>
  <path d="M118 165l15 4M155 166l14 -4" stroke="#0b110e" stroke-width="4"/>
  <path d="M115 222L153 263L178 216M153 263V451" fill="none" stroke="#b5a788" opacity=".48" stroke-width="2"/>
  ${flower?'<path d="M126 321Q68 295 98 350L125 351" fill="none" stroke="#d1c6a8" stroke-width="8"/><path d="M112 315H187L183 370H119Z" fill="#cec4aa"/><path d="M112 315H187" stroke="#612721" stroke-width="6"/>':''}</g>`;
 const art={
   mother:figure('url(#flowers)',true),order:figure('#b3b3a3'),
   lift:figure(t.blue?'#225c91':'#37735a'),dark:figure(t.blue?'#225c91':'#37735a'),
   under:'<path d="M0 0H300V307H0Z M0 393H300V460H0Z" fill="#080c0b"/><path class="ward-figure" d="M124 307V351L83 368V383H155V307M181 307V375H247L241 359L210 349V307" fill="#151914"/>',
   board:'<g transform="rotate(-5 150 225)"><path d="M25 107H275V370H25Z" fill="#a5a792" stroke="#313932" stroke-width="9"/><path d="M35 172H266M35 220H266M35 268H266M35 316H266M86 172V362" stroke="#73796b"/><text x="60" y="154" fill="#31372e" font-size="23">住 院 病 人</text><text x="108" y="349" fill="#8e1c12" font-family="serif" font-size="29">葉 小 滿</text></g>',
   ring:'<rect x="42" y="167" width="216" height="110" rx="5" fill="#15211f" stroke="#7a7864" stroke-width="5"/><text x="68" y="252" font-family="monospace" fill="#ec6548" font-size="91">404</text>'
 };
 const bottles='<rect x="43" y="76" width="214" height="340" fill="#1f302f" stroke="#789186" stroke-width="9"/>'+[70,129,188].map(x=>'<path d="M'+x+' 157h43v99l-17 7v22h-10v-22l-16 -7Z" fill="#9eb7a9" stroke="#b7bfa7" opacity=".73"/>').join('');
 const paper='<g transform="rotate(-9 150 213)"><rect x="56" y="87" width="192" height="284" fill="#b3ab8f"/><path stroke="#615c4a" stroke-width="3" stroke-dasharray="90 5 37 2 12" d="'+Array.from({length:12},(_,i)=>'M77 '+(161+15*i)+'h146').join('')+'"/><text x="76" y="133" font-family="monospace" font-size="21" fill="#5c3428">4B / '+(time==='file'?'2018':'04–04')+'</text><circle cx="189" cy="321" r="35" stroke="#873c2b" stroke-width="4" fill="none"/></g>';
 return `<svg aria-hidden="true" viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice"><defs>
 <pattern id="flowers" width="31" height="42" patternUnits="userSpaceOnUse"><rect width="31" height="42" fill="#562e2a"/><path d="M2 10q9 -11 11 2q12 -7 6 5q4 9 -7 3q-10 5 -6 -4Z" fill="#aa876c"/><path d="M4 24q7 13 16 5" stroke="#7e8765" fill="none"/></pattern>
 <radialGradient id="hall"><stop stop-color="#819583"/><stop offset="1" stop-color="#182422"/></radialGradient></defs>
 <path fill="url(#hall)" d="M0 0h300v450H0Z"/><path d="M12 0V450M286 0V450M35 64H264" stroke="#182422" stroke-width="17"/><path d="M86 44H220" stroke="#c8dacf" stroke-width="6"/>${art[time]||(['cold','tray'].includes(time)?bottles:paper)}</svg>`;
}
export async function playWardTape(manager,sound){
 const run=manager.runSave;
 run.wardTape??=startTape(run);
 const t=run.wardTape;
 if(t.stage==='done')return;
 manager.save();
 const card=openCard();
 function draw(){
   const beat=tapeScene(t,manager.currentIdentity,run.evidence);
   card.d.dataset.cut=t.stage;
   if(beat.sound)sound[beat.sound](.22);
   card.render('交班錄音　／　舊四樓 4B',beat.title,beat.body,'回放　'+beat.time,still(t),
     beat.choices.map(c=>[c.label,c]),choice=>{
       const first=t.stage==='handoff';
       Object.assign(t,choice.change,{stage:choice.next});
       if(t.stage==='done'){
         manager.recordEvidence({id:'4b:tape',category:'route',milestone:'M2',visibleText:'小滿的交班錄音　'+(t.send?'轉交家屬':'封存在 409-A')+'。'+(t.audio?'留有原音。':'')+(t.erased?'紅字已消失。':'紅字留在住院欄。')});
         card.close('done');return;
       }
       manager.save();draw();
       if(first)card.toggle();
     });
 }
 draw();
 await card.result;
}
