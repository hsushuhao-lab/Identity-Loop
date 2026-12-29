import {familyReceipt} from '../core/HospitalSideCase.js';
import { borrowArchiveKey } from '../core/ArchiveAccessRecovery.js';
import {mountQuestions,speakerRole} from './AskWitness.js';
import {familyScene,familyLead,recordFamily} from '../story/FamilyRound.js';
import {secretaryReply} from '../story/Administration.js';
import {interviewTopic,interviewLead} from '../story/NightInterviews.js';
import {setPortrait} from './DialoguePortrait.js';
import {dialogueStage} from './DialogueStage.js';
import {annieStory,noteRule} from '../story/HospitalRules.js';
import {reviewDossier,fileReview} from '../story/WardTape.js';
import {dutyPaper} from './ShiftSheet.js';
import {conversation,clinicConversation,showBottle} from '../story/WardWitnesses.js';
import {recall} from '../story/TheyRemember.js';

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
 <article hidden><small>值班紀錄</small><h2>夜間值班守則</h2>${dutyPaper(manager.runSave)}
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
   // The shared stage owns typing, the answer cursor (W/S or arrows, then E), R for the rule sheet and L for the log.
   if(dialogueStage.cardKey(event,d,{paper,tab,toggle})){event.stopImmediatePropagation();return;}
   event.stopImmediatePropagation();
   if(event.repeat)return;
   if(event.code==='KeyE'){
     event.preventDefault();
     if(paper.hidden&&nav.children.length===1)nav.firstChild.click();
     else if(!tab.hidden)toggle();
     else if(['secretary','rest'].includes(d.dataset.cut))close('leave');
   }else if(!paper.hidden)return;
   else if(/^[1-9]$/.test(event.key))nav.children[Number(event.key)-1]?.click();
 }
 const result=new Promise(resolve=>d.onclose=()=>{window.removeEventListener('keydown',key,true);d.remove();resolve(d.returnValue);});
 function close(value){d.close(value);}
 function render(kicker,title,body,caption,art,options,pick){
   d.querySelector('header span').textContent=kicker;
   const actor=d.dataset.cut==='annie'?'安妮':undefined;
   setPortrait(d.querySelector('.dialogue-face img'),actor);
   const who=d.dataset.witness||speakerRole(actor);
   mountQuestions(d.querySelector('.ward-inquiry'),manager,who);
   d.querySelector('h2').textContent=title;
   d.querySelector('p').textContent=body;
   d.querySelector('aside span').textContent=caption;
   d.querySelector('.ward-still').innerHTML=art;
   tab.textContent=options.length===1?'醫院守則':'醫院守則　E';
   nav.replaceChildren();
   options.forEach(([label,value],i)=>{
     const b=document.createElement('button');
     const keycap=document.createElement('kbd');keycap.textContent=options.length===1?'E':i+1;
     b.append(keycap,label);b.onclick=()=>pick(value);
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
export function talkToWitness(zone,manager,sound){
 const card=openCard(manager),p=conversation(zone,manager.runSave);
 const topic=interviewTopic(zone,manager.currentIdentity,manager.runSave.evidence);
 const follow=topic?[[topic,'case']]:[];
 // A statement already on file becomes one short direction, not another interview.
 const lead=!topic&&interviewLead(zone,manager.currentIdentity,manager.runSave.evidence);
 const opening=[recall(manager,p.id),lead?'「這一頁我只能認出這麼多。」　'+lead:p.opening].filter(Boolean).join('\n');
 card.d.dataset.witness=p.id;card.tab.hidden=true;
 const draw=(body,state,choices)=>card.render('夜班訪談　／　'+p.job,p.name,body,state,portrait(p.id),choices,pick);
 function pick(v){
   if(v!=='found')return card.close(v);
   playCue(sound,'playPaperSign');
   draw(p.found,'失物核對',[...follow,['結束交談','leave']]);
 }
 draw(opening,p.state,[...follow,...p.options]);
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
   const body=p.opening,choices=p.options;
   card.render('夜間門診　／　'+p.job,p.name,body,manager.runSave.evidence['clinic:'+id]?'已核對　／　017':'候診紀錄　／　017',portrait(id),choices,draw);
 }
 draw();
 return card.result;
}

const annieHand=`<defs>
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
    </g>`;
const filedSheet='<g transform="rotate(-9 150 213)"><rect x="56" y="87" width="192" height="284" fill="#b3ab8f"/><path stroke="#615c4a" stroke-width="3" stroke-dasharray="90 5 37 2 12" d="'+Array.from({length:12},(_,i)=>'M77 '+(161+15*i)+'h146').join('')+'"/><text x="76" y="133" font-family="monospace" font-size="21" fill="#5c3428">1998 名冊</text><circle cx="189" cy="321" r="35" stroke="#873c2b" stroke-width="4" fill="none"/></g>';
const still=art=>`<svg aria-hidden="true" viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice"><defs>
 <radialGradient id="hall"><stop stop-color="#819583"/><stop offset="1" stop-color="#182422"/></radialGradient></defs>
 <path fill="url(#hall)" d="M0 0h300v450H0Z"/><path d="M12 0V450M286 0V450M35 64H264" stroke="#182422" stroke-width="17"/><path d="M86 44H220" stroke="#c8dacf" stroke-width="6"/>${art}</svg>`;
export function askAnnie(manager,sound){
 const card=openCard(manager),memory=annieStory(manager.currentIdentity);
 card.tab.hidden=true;
 let told=false;
 card.d.dataset.cut='annie';
 const image=still(annieHand);
 playCue(sound,'playGlassTaps',0);
 card.render('守則四　／　窗上的血手印','安妮的左手',memory.body,'訓練人偶　／　安妮',image,[
   ['不回答。用複寫紙拓下她的左掌','print'],
   ['握住她的手，輕聲回答自己的姓','tell'],
   ['先鬆手，稍後再來','leave']
 ],answer=>{
   if(answer==='leave'){card.close(answer);return;}
   const keep=answer==='print';
   told=!keep;
   const text=noteRule(manager,'annie',keep?memory.clue:memory.tell,keep);
   playCue(sound,keep?'playPaperSign':'playIntercomBurst');
   card.render('守則四　／　窗上的血手印',keep?memory.object:'兩條一樣的手環',text,keep?'封存層可採用的旁證':'安妮記住了你的姓',image,[['鬆開安妮的手','done']],card.close);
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
     '「20:05 那一位，電腦裡還是『不詳男』。說等等補名字，到現在沒有人補。」'],
   ward5:['第二院區護理師・陳淑華',binding==='SECOND_CHEST_PATIENT'?'「504 在病房區最裡面靠左。進門後，右邊靠窗是 B 床。把交班單帶到床邊，聽病人自己說。」':
     '「單子說病人已經送走的，我都先掀開被子看一眼。今晚有一位還在床上，單子卻走了。」']
 };
 const scene=family?familyScene(manager.runSave,id==='bed-404'):null;
 const sideCase=simulation?.data.sideCase;
 const receipt=id==='mother'&&familyReceipt(sideCase);
 if(receipt){
   // The original scene remains reachable even after the investigation.
   const listen=sideCase.outcome==='verify';
   if(listen)playCue(sound,'playGlassTaps',.1,[[.12,.8],[.5,.8],[.88,2.8]]);
   await Promise.race([card.result,new Promise(resolve=>card.render('四樓病房　／　404 回執',scene.speaker,receipt,'家屬等候區',portrait(id),
     [[listen?'聽她說完，收好紙條':'把原件還給她','continue']],resolve))]);
   if(!card.d.isConnected)return false;
   simulation.deliverReceipt();
 }
 const [speaker,plain]=scene?[scene.speaker,scene.body]:staff[id],body=[recall(manager,id),plain].filter(Boolean).join('\n');
 const title=family?'四樓病房　／　404':'夜班交談';
 const draw=(text,options,pick)=>card.render(title,speaker,text, family?'家屬等候區':'青嶺醫療中心',portrait(id),options,pick);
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

export async function reviewArchive(manager,sound){
 const card=openCard(manager);
 const {body,corroborated}=reviewDossier(manager.runSave);
 card.tab.hidden=true;
 playCue(sound,'playPaperSign');
 card.render('封存層　／　出院原件覆核台','這顆「已離院」是誰蓋的？',body,corroborated?'可申請複查':'卷宗覆核',still(filedSheet),[
   [corroborated?'連同旁證送交家屬，申請重查':'只送交現有單據，院方可能拒絕重查','send'],
   ['封存證人姓名，自己保管原件','keep'],
   ['先找底聯與缺角的印章','leave']
 ],v=>{
   if(v==='leave'){card.close(v);return;}
   const message=fileReview(manager,v==='send');
   card.render('封存層　／　出院原件覆核台','已收件',message+'\n\n卷宗裡沒有一個姓名能替你回答。','覆核聯　／　留底',still(filedSheet),[['收好覆核聯','filed']],card.close);
 });
 return card.result;
}

export function talkToSecretary(manager,state,objective,sound){
 const card=openCard(manager);
 const portraitImage=portrait('admin');
 card.tab.hidden=true;
 card.d.dataset.witness='admin';
 card.d.dataset.cut='secretary';
 const next=objective||'請按 H 查看目前的班表。';
 function menu(){
   const cue=state.getFlag('ADMIN_PRINTER_DOC_CHECKED')?'「這張補登單是你拿來的？我剛才明明把它撕掉了。」':
     '「你來得正好。院方要我把昨晚的值勤表抽掉。你看，日期怎麼跟今天一樣？」';
   card.render('三樓行政辦公室　／　科秘書','林佩文',cue,'夜間交接',portraitImage,[
     ['查班表，我接著去哪裡？','next'],['比對兩張值勤表','compare'],
     [state.getFlag('ARCHIVE_ACCESS_KEY')?'再問一次文史館怎麼走':'借用文史館鑰匙','borrow'],['先去值班','leave']
   ],answer);
 }
 function answer(choice){
   if(choice==='leave'){card.close();return;}
   let reply;
   if(choice==='borrow'){
     const issued=borrowArchiveKey(manager,state);
     if(issued)playCue(sound,'playKeyPickup');
     reply=(issued?'林佩文把一把黃銅鑰匙放進你手裡。\n「借用簿先別簽。你看，今晚這一欄……已經有你的筆跡了。」':'「鑰匙在你身上，別再借第二次了。」')+
       '\n「經過 316 往東走。走到查哨點，夜間聯絡板再過去那扇門就是文史館。」';
   }else if(choice==='next')reply='「我幫你看過班表了。先辦這件事。」\n'+next;
   else reply=secretaryReply(manager,state,next,true);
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
 function menu(){draw(request,[['問監視器的錄影帶','tape'],['問走廊的推床聲','wheels'],['讓他繼續睡','leave']]);}
 function choose(value){
   if(value==='leave')return card.close();
   if(value==='again')return menu();
   playCue(sound,'playClick');
   draw(replies[value],[['再問一件事','again'],['讓他繼續睡','leave']]);
 }
 menu();
 return card.result;
}
