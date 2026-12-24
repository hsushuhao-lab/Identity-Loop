import {familyReceipt} from '../core/HospitalSideCase.js';
import { borrowArchiveKey } from '../core/ArchiveAccessRecovery.js';
import {mountQuestions,speakerRole} from './AskWitness.js';
import {familyScene,familyLead,recordFamily} from '../story/FamilyRound.js';
import {redThread} from '../story/NameTrail.js';
import {invitation,keepsakes,clueKey,memoryKey,answerKeepsake} from '../story/XiaomanKeepsakes.js';
import {secretaryReply} from '../story/Administration.js';
import {fileChalk,chalkScenes,chalkEnding} from '../story/ShiftStory.js';
import {interviewTopic,interviewLead} from '../story/NightInterviews.js';
import {setPortrait} from './DialoguePortrait.js';
import {dialogueStage} from './DialogueStage.js';
import {annieStory,noteRule,galleryRules} from '../story/HospitalRules.js';
import {settleCase} from '../story/NightFinds.js';
import {rules,wardLead,wardScene,answerCup,breaksWardRule,recordStop,reviewDossier,fileReview} from '../story/WardTape.js';
import {conversation,settleWitness,clinicConversation,showBottle} from '../story/WardWitnesses.js';

// A suspended audio device must never interrupt a choice or leave an empty dialog.
function playCue(sound,method,...args){
 try{sound[method](...args);}
 catch(error){console.warn('[WardDialogue] sound unavailable',method,error);}
}

function openCard(manager){
 document.exitPointerLock?.();
 const d=document.createElement('dialog');
 d.className='ward-card';d.setAttribute('aria-labelledby','ward-title');
 d.innerHTML=`<aside><div class="ward-still"></div><span></span></aside><section>
 <header><span></span><button type="button">醫院守則　E</button></header>
 <div class="dialogue-face"><img alt="" hidden></div><h2 id="ward-title"></h2><p aria-live="polite"></p><div class="ward-inquiry"></div><nav></nav>
 </section>
 <article hidden><small>值班紀錄　／　林婉真保管　／　葉小滿手寫</small><h2>四樓病房夜班守則</h2><ol>${rules.map(r=>'<li>'+r+'</li>').join('')}</ol>
 <button type="button">收起守則　E</button></article>`;
 const paper=d.querySelector('article'),tab=d.querySelector('header button'),nav=d.querySelector('nav');
 const toggle=()=>{
   paper.hidden=!paper.hidden;
   for(const el of d.querySelectorAll('aside,section'))el.hidden=!paper.hidden;
   d.scrollTop=0;
 };
 tab.onclick=toggle;paper.querySelector('button').onclick=toggle;
 d.oncancel=event=>{event.preventDefault();if(!paper.hidden)toggle();else close('leave');};
 function key(event){
   if(event.ctrlKey||event.altKey||event.metaKey)return;
   // The shared stage owns typing, the answer cursor (W/S, arrows, E), R for the rule sheet and L for the log.
   if(dialogueStage.cardKey(event,d,{paper,tab,toggle})){event.stopImmediatePropagation();return;}
   event.stopImmediatePropagation();
   if(event.repeat)return;
   if(event.code==='KeyE'){
     event.preventDefault();
     if(paper.hidden&&nav.children.length===1)nav.firstChild.click();
     else if(!tab.hidden)toggle();
     else if(['secretary','chalk','rest'].includes(d.dataset.cut))close('leave');
   }else if(!paper.hidden)return;
   else if(event.code==='Backspace'&&d.dataset.keypad)nav.children[2]?.click();
   else if(/^[1-9]$/.test(event.key))nav.children[Number(event.key)-1]?.click();
 }
 const result=new Promise(resolve=>d.onclose=()=>{window.removeEventListener('keydown',key,true);d.remove();resolve(d.returnValue);});
 function close(value){d.close(value);}
 function render(kicker,title,body,caption,art,options,pick){
   d.querySelector('header span').textContent=kicker;
   const actor={ring:'護理站',mother:d.dataset.keypad?'408C':'母親',order:'林主任',board:'護理師',lift:'白袍',gallery:'聲音',annie:'安妮'};
   setPortrait(d.querySelector('.dialogue-face img'),actor[d.dataset.cut]);
   const who=d.dataset.witness||speakerRole(actor[d.dataset.cut]);
   mountQuestions(d.querySelector('.ward-inquiry'),manager,who);
   d.querySelector('h2').textContent=title;
   d.querySelector('p').textContent=body;
   d.querySelector('aside span').textContent=caption;
   d.querySelector('.ward-still').innerHTML=art;
   tab.textContent=dialogueStage.installed?'醫院守則　R':options.length===1?'醫院守則':'醫院守則　E';
   nav.replaceChildren();
   options.forEach(([label,value],i)=>{
     const b=document.createElement('button');
     const keycap=document.createElement('kbd');keycap.textContent=options.length===1?'E':i+1;
     b.append(keycap,label);b.onclick=()=>pick(value);
     if(value==='keepsake')b.className='thread-question';
     nav.append(b);
   });
   d.scrollTop=0;
   if(!d.open){
     document.body.append(d);
     d.showModal();
     window.addEventListener('keydown',key,true);
   }
   nav.firstElementChild?.focus({preventScroll:true});
   dialogueStage.card(d,{kicker,title,body,caption,options});
 }
 return {d,render,toggle,close,result,tab};
}
const portrait=id=>'<img alt="" src="'+(import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/'+id+'.webp">';
function threadTopic(manager,id){
 if(!manager||!keepsakes[id]||manager.runSave.runEnded)return [];
 const k=keepsakes[id],e=manager.runSave.evidence;
 return [[e[memoryKey(id)]?'重聽「'+k.item+'」的往事':e[clueKey(id)]?'拿出'+k.item+'，問起小滿':k.topic,'keepsake']];
}

function askAboutChild(card,manager,id,sound){
 const k=keepsakes[id],e=manager.runSave.evidence;
 const draw=(body,options,choose)=>card.render('小滿的紅線　／　'+k.item,k.person,body,'夜班訪談',portrait(id),options,choose);
 const leave=['先去值班','leave'];
 function done(text){draw(text,[['回去值班','leave']],()=>card.close('leave'));}
 if(e[memoryKey(id)])return done(k.memory+'\n'+redThread(manager.runSave));
 const found=e[clueKey(id)];
 const hint=found?'我想起了'+k.item+'。'+k.clue:'「去看看'+k.place+'的'+k.item+'。她把答案留在那裡。」';
 function ask(){
   draw(invitation+'\n'+k.question+'\n'+hint,[...k.answers.map((text,i)=>[text,i]),leave],answer);
 }
 function answer(value){
   if(value==='leave')return card.close('leave');
   const result=answerKeepsake(manager,id,value);
   if(!result)return card.close('leave');
   if(result.correct){
     playCue(sound,'playPaperSign');
     return done(result.reply);
   }
   if(result.visit&&document.getElementById('rounds-scares')?.checked)return card.close('xiaoman');
   playCue(sound,'playClick');
   draw(result.reply+'\n'+hint,[['再想一想','retry'],leave],
     choice=>choice==='retry'?ask():card.close('leave'));
 }
 ask();
}

export function talkToWitness(zone,manager,sound){
 const card=openCard(manager),p=conversation(zone,manager.runSave);
 const e=manager.runSave.evidence;
 const topic=interviewTopic(zone,manager.currentIdentity,e);
 const follow=topic?[[topic,'case']]:[];
 const choices=p.options.filter(([,v])=>v!=='case');
 const stop=p.id==='lin'&&wardLead(manager.runSave)?.stop;
 if(stop==='ring'||stop==='board')choices.splice(-1,0,[stop==='ring'?'聽聽紅燈下的呼吸聲':'請她一起看床位板','round:'+stop]);
 choices.splice(-1,0,...threadTopic(manager,p.id));
 // A statement already on file becomes one short direction, not another interview.
 const lead=!topic&&interviewLead(zone,manager.currentIdentity,e);
 const opening=lead?'「這一頁我只能認出這麼多。」　'+lead:p.opening;
 card.d.dataset.witness=p.id;card.tab.hidden=true;
 const draw=(body,state,choices)=>card.render('夜班訪談　／　'+p.job,p.name,body,state,portrait(p.id),choices,pick);
 function pick(v){
   if(v==='keepsake')return askAboutChild(card,manager,p.id,sound);
   if(v==='found'){
     playCue(sound,'playPaperSign');
     draw(p.found,'失物核對',[
       ...(p.canVouch?[['請'+p.name+'一起作證，留下聯絡方式','ally']]:[]),
       ...follow,['結束交談','leave']
     ]);
   }else if(v==='ask'){
     draw(p.detail,'舊病房　／　404',[
       ['請'+p.name+'一起作證，留下聯絡方式','ally'],
       ['答應保密，不把名字寫進舊案','silence'],
       ...follow,['先回去值班','leave']
     ]);
   }else if(v==='call'){
     manager.runSave.wardTape.partner=p.id;
     manager.recordEvidence({id:'4b:partner',category:'route',milestone:manager.currentRouteStep,visibleText:p.call[0]});
     draw('「好。你到地下室的時候，別急著掛斷對講機。等我先開口。」','B2 接應人',[
       ...follow,['結束交談','leave']
     ]);
   }else if(v==='ally'||v==='silence'){
     playCue(sound,'playPaperSign');
     const answer=settleWitness(p,v,manager);
     draw(answer,v==='ally'?'同意作證　／　新線索':'保密　／　可攜原件再訪',[
       ...(v==='ally'&&p.canCall?[p.call]:[]),
       ...follow,['結束交談','leave']
     ]);
   }else card.close(v);
 }
 draw(opening,p.state,[...follow,...choices]);
 return card.result;
}

export function talkToClinic(id,manager,sound){
 const card=openCard(manager);
 card.d.dataset.witness=id;
 card.tab.hidden=true;
 function draw(choice){
   if(choice==='leave'){card.close(choice);return;}
   if(choice==='found'){playCue(sound,'playPaperSign');showBottle(id,manager);}
   const p=clinicConversation(id,manager.runSave.evidence);
   const body=choice==='ask'?p.ask:p.opening;
   const choices=p.options.filter(([,value])=>choice!==value);
   card.render('夜間門診　／　'+p.job,p.name,body,manager.runSave.evidence['clinic:'+id]?'已核對　／　017':'候診紀錄　／　017',portrait(id),choices,draw);
 }
 draw();
 return card.result;
}

export function compareFinds(manager,pair,doc,sound,canListen=false){
 const card=openCard(manager);
 card.tab.hidden=true;
 playCue(sound,'playPaperSign');
 const art=still({stage:pair.key==='clinic'?'mother':'evidence'});
 card.render('夜巡拾遺　／　找到可以比對的原件',doc.documentTitle,doc.pages.join('\n'),'值班簿　／　兩份紀錄',art,[
   ['把兩份紀錄放在一起','compare'],['晚點再比對','leave'],
   ...(canListen?[['聽畫框背後的敲擊聲','listen']]:[])
 ],action=>{
   if(action!=='compare'){card.close(action);return;}
   playCue(sound,'playPaperSign');
   card.render('現場核對　／　這份證據要交出去嗎？',pair.title,pair.body,'可供封存層覆核',art,[
     [pair.action,'share'],['保護知情人，把原件封在自己的值班簿裡','keep']
   ],v=>{
     const share=v==='share',text=settleCase(manager,pair,share);
     card.render('夜巡拾遺　／　'+(share?'副本已送往封存層':'原件不公開'),pair.title,text,'已記入值班簿',art,[['收好文件','done']],card.close);
   });
 });
 return card.result;
}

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
   annie:`<defs>
    <linearGradient id="vinyl" x2=".93" y2=".28"><stop stop-color="#544237"/><stop offset=".41" stop-color="#cdac8b"/><stop offset=".78" stop-color="#a48468"/><stop offset="1" stop-color="#574338"/></linearGradient>
    <pattern id="tiles" width="74" height="61" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="72" height="59" rx="2" fill="#2e514c"/></pattern>
    </defs><path fill="url(#tiles)" opacity=".51" d="M0 0H300V450H0Z"/>
    <g transform="rotate(-13 150 270)">
      <path d="M88 456L103 301Q105 278 77 235L38 166Q27 143 41 139Q56 133 69 155L94 191L79 90Q76 70 92 69Q106 67 109 87L123 164L123 52Q123 30 141 32Q155 33 154 53L154 161L167 68Q171 51 184 55Q197 59 195 77L183 175L207 112Q213 98 225 104Q236 110 230 129L211 211Q204 258 181 294L177 451Z" fill="url(#vinyl)" stroke="#3e382b" stroke-width="2"/>
      <path d="M89 193Q136 179 153 246M116 248Q171 245 201 210M106 277Q154 286 184 270M87 121L110 117M124 95H152M162 116L187 119M200 149L221 157" stroke="#543e2e" fill="none" opacity=".63" stroke-width="2"/>
      <g fill="#82180f" opacity=".76">
        <ellipse cx="136" cy="65" rx="10" ry="23"/><ellipse cx="178" cy="92" rx="10" ry="22"/><ellipse cx="96" cy="94" rx="10" ry="17"/>
        <path d="M126 182Q151 165 194 192L185 230L176 218L165 247L162 217L144 238L135 209L118 201Z M135 58l4 98 3-95 M163 208l6 75 1-87"/>
      </g>
      <path d="M79 462L93 338L191 329L200 454" fill="#244254"/>
      <g transform="rotate(-6 142 310)"><rect x="87" y="290" width="107" height="43" rx="4" fill="#decfac" stroke="#857865"/>
      <text x="106" y="306" font-size="10" fill="#414135" font-family="monospace">CPR・教學用</text>
      <path d="M105 324H176" stroke="#81332a"/><circle cx="95" cy="310" r="4" fill="#605643"/></g>
    </g>`,
   gallery:`<g transform="rotate(-6 150 215)">
     <rect x="26" y="85" width="248" height="286" fill="#785235" stroke="#b89963" stroke-width="4"/>
     <rect x="39" y="98" width="222" height="260" fill="#b7a283"/>
     <path d="M40 106H260M40 352H260M45 105V349M253 105V349" stroke="#4b382b" stroke-width="5"/>
     <path d="M45 182L150 126L253 182" fill="none" stroke="#303b37" stroke-width="3"/>
     <rect x="62" y="197" width="176" height="114" fill="#e9d8ac"/>
     <text x="78" y="223" fill="#4b4030" font-size="18">病友作品送件聯</text>
     <path d="M76 233H224M76 252H224M76 271H224M76 290H224" stroke="#887356"/>
     <g fill="#8b2c26" transform="rotate(13 194 275)"><rect x="168" y="254" width="52" height="41" fill="none" stroke="#8b2c26" stroke-width="3"/>
     <text x="174" y="281" font-size="20">代領</text></g></g>`,
   evidence:'<g transform="rotate(9 150 230)"><rect x="33" y="74" width="218" height="296" rx="4" fill="#5e4832"/><rect x="47" y="87" width="195" height="272" fill="#d6c7a2"/><path d="M64 140H224M64 178H224M64 216H224M64 254H224M64 292H224M64 330H224M100 140V330M180 140V330" stroke="#766f58"/><text x="61" y="123" font-size="20" fill="#293c36">物 品 交 接 簿</text><path d="M145 70v52a7 7 0 0 1-14 0V66a11 11 0 0 1 22 0v42" stroke="#888" fill="none" stroke-width="4"/></g><g transform="rotate(-16 120 324)"><path d="M38 261h203v121H38Z" fill="#c1b698"/><text x="55" y="294" font-size="18" fill="#374a40">夜間領回聯</text><path d="M54 307H225 M54 332H225 M54 359H225" stroke="#675940"/><circle cx="190" cy="336" r="31" stroke="#893322" stroke-width="3" fill="none"/><text x="168" y="342" font-size="19" fill="#892c1a">代領</text></g>',
   mother:figure('url(#flowers)',true),order:figure('#b3b3a3'),
   lift:figure(t.blue?'#225c91':'#37735a'),dark:figure(t.blue?'#225c91':'#37735a'),
   under:'<path d="M0 0H300V307H0Z M0 393H300V460H0Z" fill="#080c0b"/><path class="ward-figure" d="M124 307V351L83 368V383H155V307M181 307V375H247L241 359L210 349V307" fill="#151914"/>',
   board:'<g transform="rotate(-5 150 225)"><path d="M25 107H275V370H25Z" fill="#a5a792" stroke="#313932" stroke-width="9"/><path d="M35 172H266M35 220H266M35 268H266M35 316H266M86 172V362" stroke="#73796b"/><text x="60" y="154" fill="#31372e" font-size="23">住 院 病 人</text><text x="108" y="349" fill="#8e1c12" font-family="serif" font-size="29">葉 小 滿</text></g>',
   ring:'<rect x="42" y="167" width="216" height="110" rx="5" fill="#15211f" stroke="#7a7864" stroke-width="5"/><text x="68" y="252" font-family="monospace" fill="#ec6548" font-size="91">404</text>'
 };
 const bottles='<rect x="43" y="76" width="214" height="340" fill="#1f302f" stroke="#789186" stroke-width="9"/>'+[70,129,188].map(x=>'<path d="M'+x+' 157h43v99l-17 7v22h-10v-22l-16 -7Z" fill="#9eb7a9" stroke="#b7bfa7" opacity=".73"/>').join('');
 const paper='<g transform="rotate(-9 150 213)"><rect x="56" y="87" width="192" height="284" fill="#b3ab8f"/><path stroke="#615c4a" stroke-width="3" stroke-dasharray="90 5 37 2 12" d="'+Array.from({length:12},(_,i)=>'M77 '+(161+15*i)+'h146').join('')+'"/><text x="76" y="133" font-family="monospace" font-size="21" fill="#5c3428">四樓病房 '+(time==='file'?'2018':'404')+'</text><circle cx="189" cy="321" r="35" stroke="#873c2b" stroke-width="4" fill="none"/></g>';
 return `<svg aria-hidden="true" viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice"><defs>
 <pattern id="flowers" width="31" height="42" patternUnits="userSpaceOnUse"><rect width="31" height="42" fill="#562e2a"/><path d="M2 10q9 -11 11 2q12 -7 6 5q4 9 -7 3q-10 5 -6 -4Z" fill="#aa876c"/><path d="M4 24q7 13 16 5" stroke="#7e8765" fill="none"/></pattern>
 <radialGradient id="hall"><stop stop-color="#819583"/><stop offset="1" stop-color="#182422"/></radialGradient></defs>
 <path fill="url(#hall)" d="M0 0h300v450H0Z"/><path d="M12 0V450M286 0V450M35 64H264" stroke="#182422" stroke-width="17"/><path d="M86 44H220" stroke="#c8dacf" stroke-width="6"/>${art[time]||(['cold','tray','cooler'].includes(time)?bottles:paper)}</svg>`;
}
export function askAnnie(manager,sound){
 const card=openCard(manager),memory=annieStory(manager.currentIdentity,manager.runSave.evidence);
 card.tab.hidden=true;
 let told=false;
 card.d.dataset.cut='annie';
 const image=still({stage:'annie'});
 playCue(sound,'playGlassTaps',0);
 card.render('值班守則　／　窗上的血手印','安妮的左手',memory.body,'訓練人偶　／　安妮',image,[
   ['不回答。用複寫紙拓下她的左掌','print'],
   ['握住她的手，輕聲回答自己的姓','tell'],
   ['先鬆手，稍後再來','leave']
 ],answer=>{
   if(answer==='leave'){card.close(answer);return;}
   const keep=answer==='print';
   told=!keep;
   const text=noteRule(manager,'annie',keep?memory.clue:memory.tell,keep);
   playCue(sound,keep?'playPaperSign':'playIntercomBurst');
   card.render('值班守則　／　窗上的血手印',keep?memory.object:'兩條一樣的手環',text,keep?'封存層可採用的旁證':'安妮記住了你的姓',image,[['鬆開安妮的手','done']],card.close);
 });
 return card.result.then(()=>told);
}

export async function talkToRoundStaff(id,manager,sound,binding,simulation){
 const card=openCard(manager);
 card.d.dataset.witness=id;
 const e=manager.runSave.evidence;
 const family=id==='mother'||id==='bed-404';
 const staff={
   triage:['急診護理師・沈宜庭',binding==='2F_JANE_DOE_ASSESSMENT'?'「往右邊留觀區走。01 床醒了，一直在找工務組的吊牌。」':
     '「有人拿 404 的退藥單來急診，日期比離院晚了一天。四樓的家屬還守在電話旁，等他親口說一句想回家。」'],
   ward5:['第二院區護理師・陳淑華',binding==='SECOND_CHEST_PATIENT'?'「504 在病房區最裡面靠左。進門後，右邊靠窗是 B 床。把交班單帶到床邊，聽病人自己說。」':
     '「假如一張單上說病人已經送走，記得掀開被子看一眼。昨天我收走枕頭，枕頭底下還躺著一隻手。」'],
   director:['林主任','「複寫紙有幾層，就能讓一個人出院幾次。醫師，你拿走的是第幾層？」']
 };
 const scene=family?familyScene(manager.runSave,id==='bed-404'):null;
 const sideCase=simulation?.data.sideCase;
 const receipt=id==='mother'&&familyReceipt(sideCase);
 if(receipt){
   // The original scene remains reachable even after the investigation.
   const listen=sideCase.outcome==='verify';
   if(listen)playCue(sound,'playGlassTaps',.1,[[.12,.8],[.5,.8],[.88,2.8]]);
   await Promise.race([card.result,new Promise(resolve=>card.render('四樓病房　／　404 回執',scene.speaker,receipt,'家屬室',portrait(id),
     [[listen?'聽她說完，收好紙條':'把原件還給她','continue']],resolve))]);
   if(!card.d.isConnected)return false;
   simulation.deliverReceipt();
 }
 const [speaker,body]=scene?[scene.speaker,scene.body]:staff[id];
 const title=family?'四樓病房　／　舊線 404':'夜班交談';
 const draw=(text,options,pick)=>card.render(title,speaker,text, family?'2018・10・13':'青嶺醫療中心',portrait(id),options,pick);
 const next=()=>family&&familyLead(manager.runSave)?'\n\n待辦任務　'+familyLead(manager.runSave):'';
 const done=text=>draw(text+next(),[['回到現場','leave']],card.close);
 let violation=false;
 if(!family)card.tab.hidden=true;
 if(!scene?.choices.length)done(body);
 else{
   if(id==='mother')playCue(sound,'playPaperSign');
   else playCue(sound,'playGlassTaps',.1,[[.12,.8],[.50,.8],[.88,2.8],[2.05,1.1]]);
   draw(body,[...scene.choices.map(c=>[c[0],c]),['先離開','leave']],choice=>{
     if(choice==='leave')return card.close(choice);
     violation=recordFamily(manager,scene,choice);
     playCue(sound,violation?'playDoorLockClack':'playGlassTaps',.18);
     done(e['4b:'+scene.id].visibleText);
   });
 }
 await card.result;
 return violation;
}

export async function onWardFloor(manager,stop,sound){
 const run=manager.runSave;
 if(run.evidence['4b:'+stop]||run.evidence['4b:tape']&&!['cooler','lift','news'].includes(stop))return;
 let violation=false;
 const beat=wardScene(stop,run);
 const card=openCard(manager);
 const art=still({stage:stop,blue:!!(run.runSeed&128)});
 card.d.dataset.cut=stop;
 playCue(sound,beat.sound,.22);
 const showChoices=()=>card.render('四樓病房　／　'+beat.place,beat.title,
   (stop==='mother'&&run.evidence['4b:cup']?'我把杯子倒扣。杯底刻著「404」。婦人用兩手摀住了嘴。\n':'')+beat.body,'現場　／　'+beat.place,art,[...beat.options.map(c=>[c[0],c]),['先回去值班','leave']],choice=>{
   if(choice==='leave'){card.close(choice);return;}
   violation=breaksWardRule(choice[1]);
   const result=recordStop(manager,stop,choice);
   const next=['news','cooler','lift'].includes(stop)?familyLead(run):wardLead(run)?.text;
   const text=next?result+'\n\n待辦任務　'+next:result;
   card.render('四樓病房　／　'+beat.place,choice[0],text,'已記入值班簿',art,[['繼續查房','done']],card.close);
 });
 if(stop==='mother'&&!run.evidence['4b:cup']){
   const tones=[];
   card.d.dataset.keypad='cup';
   function draw(feedback){
     const slots=[0,1,2].map(i=>tones[i]==='short'?'●':tones[i]==='long'?'━━':'＿').join('　');
     card.render('408C　／　杯沿的暗號','二短一長',feedback+'\n\n'+slots,
       '短、短、長　／　聽到第四聲就倒扣杯子',art,
       [['短音　●','short'],['長音　━━','long'],['退一格','undo'],['直接聽家屬說話','skip'],['先回去值班','leave']],value=>{
         if(value==='leave'){card.close(value);return;}
         if(value==='skip'){delete card.d.dataset.keypad;showChoices();return;}
         if(value==='undo'){tones.pop();draw('還有時間。重新聽清楚。');return;}
         playCue(sound,'playCallSignal',value);
         tones.push(value);
         if(tones.length<3){draw('第三聲要拖長。別跟著牆裡的聲音敲。');return;}
         if(answerCup(manager,tones)){
           playCue(sound,'playGlassTaps',.18);
           delete card.d.dataset.keypad;
           showChoices();
         }else{
           tones.length=0;
           draw('多了一個人的回音。再試一次，先按兩次短音，再按一次長音。');
         }
       });
   }
   draw('林婉真把搪瓷杯推過來。「這是他要水的暗號。敲給他聽，他才知道今晚有人值班。」');
 }else showChoices();
 await card.result;
 return violation;
}
export async function reviewArchive(manager,sound){
 const card=openCard(manager),run=manager.runSave;
 const {body,corroborated}=reviewDossier(run);
 card.tab.hidden=true;
 playCue(sound,'playPaperSign');
 card.render('封存層　／　出院原件覆核台',run.wardTape?.stage==='done'?'誰把他送出了醫院？':'我的筆跡怎麼會在離院名冊上？',
   '送交或保管原件，都可以回 316 交班。旁證只影響複查結果。\n\n'+body,corroborated?'可申請複查':'卷宗覆核',still({stage:'file'}),[
   [corroborated?'連同旁證送交家屬，申請重查':'只送交現有單據，院方可能拒絕重查','send'],
   [run.wardTape?.stage==='done'?'遮住小滿的名字，自己保管原件':'封存證人姓名，自己保管原件','keep'],
   ['先找底聯與缺角的印章','leave']
 ],v=>{
   if(v==='leave'){card.close(v);return;}
   const message=fileReview(manager,v==='send');
   card.render('封存層　／　調查完成','還差最後一個名字',message+'\n\n卷宗裡沒有一個姓名能替你回答。沿黃線回主廳，從入口旁的 EXIT 逃生門回三樓。走進 316，找右側黑底綠字的舊終端。','最後交班　／　316',still({stage:'file'}),[['收好覆核聯','filed']],card.close);
 });
 return card.result;
}

export async function galleryEncounter(zone,manager,sound){
 const [rule,body,keep,breakIt,safe,unsafe]=galleryRules[zone];
 const card=openCard(manager);
 card.tab.hidden=true;
 card.d.dataset.cut='gallery';
 const art=still({stage:'gallery'});
 let violation=false;
 card.render('值班守則　／　病友畫廊',rule,body,'展框背面　／　當班者親閱',art,
   [[keep,'keep'],[breakIt,'break'],['先去值班','leave']],choice=>{
     if(choice==='leave'){card.close(choice);return;}
     violation=choice==='break';
     const text=violation?unsafe:safe;
     noteRule(manager,'gallery:'+zone,rule+'　'+text,!violation);
     playCue(sound,'playPaperSign');
     card.render('病友畫廊　／　夜班紀錄',violation?'紙背滲出一行紅字':'紙上多了一枚交班章',
       text,'已記入值班簿',art,[['繼續值班','done']],card.close);
   });
 await card.result;
 return violation;
}

export function talkToSecretary(manager,state,objective,sound){
 const card=openCard(manager),run=manager.runSave,e=run.evidence;
 const portraitImage=portrait('admin');
 card.tab.hidden=true;
 card.d.dataset.witness='admin';
 card.d.dataset.cut='secretary';
 const next=objective||'請按 H 查看目前的班表。';
 function menu(){
   const cue=e['rule:secretary']?'「看過那三張畫了嗎？我還留著原件。」':
     state.getFlag('ADMIN_PRINTER_DOC_CHECKED')?'「這張補登單是你拿來的？我剛才明明把它撕掉了。」':
     '「你來得正好。院方要我把昨晚的值勤表抽掉。你看，日期怎麼跟今天一樣？」';
   card.render('三樓行政辦公室　／　科秘書','林佩文',cue,'夜間交接',portraitImage,[
     ['查班表，我接著去哪裡？','next'],['比對兩張值勤表','compare'],
     ['布告欄上那張畫是誰的？','child'],...threadTopic(manager,'admin'),
     [state.getFlag('ARCHIVE_ACCESS_KEY')?'再問一次文史館怎麼走':'借用文史館鑰匙','borrow'],['先去值班','leave']
   ],answer);
 }
 function answer(choice){
   if(choice==='keepsake')return askAboutChild(card,manager,'admin',sound);
   if(choice==='leave'){card.close();return;}
   let reply;
   if(choice==='borrow'){
     const issued=borrowArchiveKey(manager,state);
     if(issued)playCue(sound,'playKeyPickup');
     reply=(issued?'林佩文把一把黃銅鑰匙放進你手裡。\n「借用簿先別簽。你看，今晚這一欄……已經有你的筆跡了。」':'「鑰匙在你身上，別再借第二次了。」')+
       '\n「經過 316 往東走。走廊盡頭，查哨點正對面那扇門就是文史館。」';
   }else if(choice==='next')reply='「我幫你看過班表了。先辦這件事。」\n'+next;
   else if(choice==='child'){
     const seen=e['rule:chalk:office'];
     reply=seen?'「那是小滿小時候的字。她長大後回來值夜班，還在守則上畫了同樣的格子。」\n她翻過畫紙，背面寫著：「媽媽，今天換我接妳。」':
       '「小滿小時候把跳房子畫成班表，長大值夜班，才發現有人照著格子替人簽退。她故意空一格，讓你看下面的筆跡。」\n「我把一張釘在印表機上方。一樓大廳的告示架、四樓護理站呼叫盤下，也各有一張。別填最後那格。」';
     if(!e['rule:secretary'])manager.recordEvidence({id:'rule:secretary',category:'route',milestone:manager.currentRouteStep,visibleText:'科秘書・林佩文　'+reply});
   }else reply=secretaryReply(manager,state,next,true);
   playCue(sound,'playPaperSign');
   card.render('三樓行政辦公室　／　科秘書','林佩文',reply,'夜間交接',portraitImage,
     [['再問一件事','back'],['回到值班','leave']],v=>v==='back'?menu():card.close());
 }
 menu();
 return card.result;
}

export function talkToRestingGuard(step,identity,sound,manager){
 const card=openCard(manager);
 card.tab.hidden=true;
 card.d.dataset.witness='log';
 card.d.dataset.cut='rest';
 const request=step==='M5'&&identity==='ZHOU'?'「來找照片的？就在我身後。看玻璃，別看鏡頭。」':
   step==='M5'&&identity==='LI'?'「找我修監視器？先拿茶几上的錄影帶。記得看右下角的時間。」':
   '他閉著眼，手指在膝上敲了兩下。\n「門輕一點。樓下老趙才剛叫我睡，怎麼又換班了？」';
 const replies={
   tape:'「茶几上那卷，拿去隔壁 202 看。走廊一閃，時間就少一分鐘。那一分鐘裡，我聽見自己走進這個房間。」',
   wheels:'「你有沒有聽見輪子聲？空床過接縫，只會響兩下。」\n他睜開眼睛。「第三下，是有人在床底下敲。」'
 };
 const draw=(line,choices)=>card.render('第二院區 2F　／　警衛休息室','陳國安',line,'休班警衛',portrait('log'),choices,choose);
 function menu(){draw(request,[['問監視器的錄影帶','tape'],['問走廊的推床聲','wheels'],...threadTopic(manager,'log'),['讓他繼續睡','leave']]);}
 function choose(value){
   if(value==='keepsake')return askAboutChild(card,manager,'log',sound);
   if(value==='leave')return card.close();
   if(value==='again')return menu();
   playCue(sound,'playClick');
   draw(replies[value],[['再問一件事','again'],['讓他繼續睡','leave']]);
 }
 menu();
 return card.result;
}

export async function readChalk(manager,key,sound,page){
 const card=openCard(manager),e=manager.runSave.evidence,scene=chalkScenes[key];
 card.tab.hidden=true;
 card.d.dataset.cut='chalk';
 const render=(title,body,options,choose)=>{
   card.render('值班守則　／　小滿的畫',title,body,scene.place,'<canvas width="540" height="360"></canvas>',options,choose);
   card.d.querySelector('canvas').getContext('2d').drawImage(page.material.map.image,0,0);
 };
 const saved=e['rule:chalk:'+key];
 const finish=text=>render(scene.title,text+(redThread(manager.runSave)?'\n\n'+redThread(manager.runSave):'')+(chalkEnding(e)?'\n\n三張背面拼成一句話：「媽媽，這次換我等妳下班。」':''),[['把畫放回原處','done']],card.close);
 let violation=false;
 if(saved)finish(saved.visibleText.replace(scene.title+'　',''));
 else if(e['archive:verdict'])finish('鉛筆印褪了，紙上只剩一扇開著的門。');
 else render(scene.title,'「蓋住名字，你還認得自己嗎？」小滿把複寫紙墊進畫裡。\n'+scene.story,[[scene.safe,'kept'],[scene.risk,'broken'],['先去值班','leave']],choice=>{
   if(choice==='leave'){card.close();return;}
   violation=fileChalk(manager,key,choice)&&choice==='broken';
   playCue(sound,violation?'playIntercomBurst':'playPaperSign');
   finish(scene[choice]);
 });
 await card.result;
 return violation;
}
