import {leads,kinds,register,chapter,zones,signals,serviceFloors} from './OpenCase.js';
import {CaseMap} from '../ui/CaseMap.js';
import {showTraceMark} from '../ui/TraceMark.js';
import {accounts,nextTrace,outcome,endings} from './CarbonCopy.js';
import {installWitnesses,revealAnnie,shoulderTap} from '../art/NightWitnesses.js';
import {IDENTITY_PROFILES} from '../core/IdentityManager.js';

const physical=new Set(['bathroom_door','access_door','elevator','travel_selector','era_poster','archive_document','identity_floor_photo','identity_photo','memory_evidence','closed_door','exit_door','acute_gate','ward_gate']);
const intros={
 ZHANG:'我數了兩次，只有三十二床。林婉真為什麼把最後一張單子藏起來？',
 LI:'我的簽名被印在病人那一欄。先看看 316 裡的原件。',
 ZHOU:'相片裡的八個人全是同事，背面卻寫著「收治」。',
 CHEN:'我守著這條橋，沒有推床經過。對岸怎麼會有一張簽收單？'
};
export class OpenRounds{
 constructor({manager,world,controller,ui,audio,state}){
   Object.assign(this,{manager,world,controller,ui,audio,state});
   this.data=manager.runSave.rounds??={log:{},scares:[]};
   this.account=accounts[manager.currentIdentity];
   this.data.traces??=[];
   this.map=new CaseMap(this);
   this.profile=IDENTITY_PROFILES[manager.currentIdentity];
   this.last=0;
   const settings=document.querySelector('#quality-settings');
   settings.querySelector('#save-checkpoint-note').textContent='M 查看主線與支線。可先調查其他樓層，線索自動保留。地下層和六樓按 R 呼叫電梯。';
   document.addEventListener('keydown',e=>{
     if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&this.lift&&this.canAct())this.controller.onInteract(this.lift);
   });
   const retry=document.createElement('button');retry.textContent='重新調查・換班';
   retry.onclick=()=>{
     settings.open=false;controller.enabled=false;
     ui.openStoryChoice({title:'重新調查',body:'要結束本次探索並換一位值班人員嗎？只會重設自由探索的紀錄。',primaryText:'換班',secondaryText:'留在這一班',onSecondary:()=>ui.onTerminalClose(),onPrimary:()=>{
       manager.startNewRun({restart:true});location.href=location.pathname+'?mode=explore';
     }});
   };
   settings.append(retry);
 }
 get target(){
   const {log,target}=this.data;
   return leads.find(l=>l.id===target)||this.suggest();
 }
 get chapter(){return this.data.ending?{title:'已交班'}:chapter(this.data.log,this.manager.currentIdentity)}
 suggest(){return leads.find(l=>l.id===this.chapter.id)||leads[0]}
 canAct(){
   return this.controller.enabled&&!this.ui.dialogueSequence&&!document.hidden&&!document.querySelector('.modal-overlay.active,.cutscene-overlay.active,#quality-settings[open],#asset-loading-mask');
 }
 save(){this.manager.save()}
 enter(){
   this.zone=this.world.activeZoneInstance;
   this.floor=Object.keys(zones).find(f=>zones[f]===this.world.activeZoneId);
   this.data.floor=this.floor;
   this.scare=null;
   this.animate=installWitnesses(this.zone,this.floor);
   const service=serviceFloors.find(f=>f.key===this.floor);
   this.lift=null;
   if(service){
     const d=this.zone.interactables.find(o=>o.userData?.id===service.exit).userData;
     Object.assign(d,{interactable:true,kind:'elevator',type:'elevator',label:'離開此層・選擇樓層'});
     this.lift=d;
   }
   this.zone.zoneGroup.updateMatrixWorld(true);
   for(const o of this.zone.interactables){
     const d=o.userData||o,l=this.lookup(d);
     if(l&&d.interactable!==false&&d.type!=='witness')d.label=l.label;
     if(d.type==='office_316_door')d.label='開啟 316 辦公室';
     if(d.id==='302_CODE_BOARD')d.label='讀行政室公告';
   }
   this.save();
   this.map.update();
   document.querySelector('.hud-time').textContent='1998.10.12　夜班　／　'+this.profile.name;
 }
 start(openingZone,spawn){
   this.state.setFlag('STAFF_ACCESS_CARD',true);
   this.state.setFlag('STAIR_SHORTCUT_3F_4F',true);
   this.state.setFlag('ARCHIVE_ACCESS_KEY',true);
   this.state.setFlag('CHEN_DISPATCH_LOG_VERIFIED',true);
   this.world.loadZone(zones[this.data.floor]||openingZone,spawn);
   this.enter();this.controller.enabled=true;
   this.ui.showSubtitle(this.profile.name,this.lift?'按 R 呼叫電梯，選擇回程樓層。':Object.keys(this.data.log).length?'記下的線索還在。按 M 查看主線與筆記。':intros[this.manager.currentIdentity]+'　按 M 查看主線與支線。',8200);
 }
 lookup(d){
   const ids=[d.id,d.doorId];
   return leads.find(l=>l.floor===this.floor&&signals[l.id].some(id=>ids.includes(id)));
 }
 interact(d){
   const {zone,controller,ui,audio}=this;
   if(d.type==='archive_call'){
     audio.playIntercomBurst();ui.showSubtitle('王世榮','「我在樓上替你留了電梯。按 R 選樓層。還有，別回答那卷錄音裡的點名。」',6000);return true;
   }
   const l=this.lookup(d);
   if(d.type==='witness'&&['office','bridge'].includes(l?.id)){
     ui.showSubtitle(d.label,l.id==='office'?'「交班簿還在 316 裡。把兩聯疊起來，看看誰簽了兩次。」':'「玻璃裡有推床。去窗邊蹲下看看，地上有沒有輪印？」',4800);
     return true;
   }
   const detail={
     '302_CODE_BOARD':'公告下方貼了一張便條。「火警後的名冊更正，請用複寫紙。正本交 316，底聯送 B2。」',
     BED33_BOARD:'登記板只排到 408。第 33 格背面，一條舊電線接到值班廣播。',
     SIGNAL_LEDGER_FOLDER:'把複寫底板斜過來，讀出一行壓痕。「留守人員改列轉院，不列失蹤。」',
     HOSPITAL_TERMINAL:'最後一筆列印工作來自 B2。檔名是「留守名冊」，紙匣卻裝著轉院單。',
     IDENTITY_GUARD_REFLECTION_PHOTO:'王世榮坐在桌前。玻璃裡的他卻推著一張床，胸牌寫著 033。'
   }[d.id];
   if(detail){
     controller.enabled=false;
     ui.showDialogue([{speaker:'現場核對',text:detail}],()=>ui.onTerminalClose());return true;
   }
   if(l){this.inspect(l,d);return true}
   if(d.id==='CHEN_DISPATCH_LOCKER_READER'){
     this.state.setFlag('CHEN_DISPATCH_LOCKER_OPENED',true);zone.syncStoryState();audio.playDoorLockClack();return true;
   }
   if(d.type==='duty_door'){
     const door=zone.keyedDoors?.[d.doorId]||zone.dutyDoor;
     if(door?.toggle(controller.position))audio.playDoorLockClack();
     else ui.showSubtitle('門鎖','退開半步，讓門扇有空間轉動。',2200);
     controller.currentInteractable=null;return true;
   }
   if(d.type==='office_316_door'){
     zone.open316Door();audio.playDoorLockClack();return true;
   }
   if(d.type==='ward_call'){
     zone.nightStation.readCall('409',d.bed);audio.playGlassTaps(.15);
     ui.showSubtitle(d.bed+' 分機','同一段點名聲從空線傳來。408C 的病人朝你招了招手。',3800);return true;
   }
   if(physical.has(d.type))return false;
   const local={13:'office',14:'order',12:'er',22:'monitor',25:'second',11:'guard',21:'log'};
   if(['workstation','legacy_terminal_316','office_phone_316','p1_action','er_nurse_computer','identity_guard_phone','bed33_his_status','second_chest_patient','second_chest_transfer','duty_log','story_phone','er_ghost_registration'].includes(d.type)&&local[this.floor]){
     this.inspect(leads.find(l=>l.id===local[this.floor]),d);return true;
   }
   const note=d.documentTitle||d.label||'值班物件';
   const extra={locker_316:'櫃裡只有四個空掛鉤。今晚的鑰匙都已發給當班的人。',credential_drawer_316:'登入卡背面寫著「不要覆蓋原件」。',cpr_anne:'訓練人偶的胸牌上，印著急診 033。',hospital_annex:'檢修廊已封閉。門後只剩廣播線的雜音。',flask_record:'杯蓋內側刻著 409。杯子裡的茶還是熱的。'};
   ui.showSubtitle('現場筆記',extra[d.type]||note+'。標籤上蓋著「留存」，翻不到當晚的簽收紀錄。',3100);
   return true;
 }
 inspect(l,d){
   const {ui,audio,controller,data}=this;
   if(l.id==='lin'&&d.type!=='witness'){this.zone.nightStation.readCall('409','408C');audio.playIntercomBurst()}
   if(l.id==='seal')audio.playBed33KnockPattern(.12);
   if(l.kind===1)audio.playPaperSign();
   controller.enabled=false;
   this.speaker=l.id;
   const close=()=>{this.speaker=null;ui.onTerminalClose()};
   const known=l.id in data.log;
   if(known&&data.traces.length>=2&&l.id===(this.account.witness==='林婉真'?'lin':'bed')){
     const [shared,recorded,owned]=data.traces;
     if(recorded)audio.playIntercomBurst();
     ui.showDialogue([{speaker:this.account.witness,text:recorded?
       (owned===false?'「你剛才推給上一班了。我已經把錄音交給王世榮。」':shared?'「錄音我收著。只要你肯署名，我陪你一起去。」':'「我把帶子鎖起來了。你不能再剪一次。」'):
       '「那晚的話，我不再說第二次。你得自己決定要不要寫上名字。」'}],close);
     return true;
   }
   const conclude=index=>{
     register(data.log,l.id,index);
     const ready=!this.chapter.id;
     data.target=ready?null:this.suggest().id;
     this.save();
     const answer=l.answers[index][1];
     const source=l.id==='lin'&&data.log.bed!==undefined?'「他說的沒錯，點的全是我們的名字。」':'';
     const next={bed:'去 408C 問問那晚醒著的人。',order:'對一下護理站的床位分配聯。',seal:'如果真的轉進 409，門口的封條應該拆過。'}[this.chapter.id];
     ui.showDialogue([{speaker:l.speaker,text:source+answer},{speaker:'筆記　／　'+kinds[l.kind],text:l.proof+(ready?(data.traces.length<3?'　先核對更正人，再按 M 交班。':'　按 M 查看交班紀錄。'):next||'')}],()=>{
       this.review(()=>{close();this.arm(l.id)});
     });
   };
   const speaker=d.type==='witness'?d.label:l.speaker;
   const testimony={
     office:'「我是最後一個蓋章的人。你看，這一聯還黏在簿子裡。」',
     er:'「那晚是我帶的急救課。別看電腦，檢傷台下還有我的底聯。」',
     bridge:'「我在這裡等了整晚。你別看窗外，看看窗戶裡映著什麼。」',
     monitor:'「我換了三台機器。每一台都跳過同一分鐘。你自己看。」',
     second:'「我親自去數過床。你也問問他，轉院那晚他在哪裡。」'
   };
   const echo=speaker.includes(this.profile.name)?'他轉向我。胸牌上是我的名字，連照片也是我。\n':
     d.type==='witness'&&testimony[l.id]?testimony[l.id]+'\n':'';
   ui.openStoryChoice({title:speaker,body:known?l.proof+'\n'+l.answers[data.log[l.id]][1]:echo+l.body,
     conversation:l.kind!==1,paper:l.kind===1,primaryText:known?'再問另一種說法':l.answers[0][0],secondaryText:known?'收起筆記':l.answers[1][0],
     onPrimary:known?()=>ui.showDialogue([{speaker:l.speaker,text:l.answers[1-data.log[l.id]][1]}],close):()=>conclude(0),
     onSecondary:known?close:()=>conclude(1)});
 }
 arm(id){
   if(this.data.scares.includes(id)||!['guard','seal','monitor','history','er','training','archive','bridge'].includes(id))return;
   this.pending={id,zone:this.zone,yaw:this.controller.yaw,at:performance.now()};
 }
 update(dt){
   const {world,controller}=this;
   if(this.zone!==world.activeZoneInstance)this.enter();
   if(!this.zone||document.hidden)return;
   const [shared,,owned]=this.data.traces;
   const avoids=(shared===false||owned===false)&&(this.account.witness==='林婉真'?'lin':'bed');
   this.animate(dt,controller.position,this.speaker,avoids);
   const now=performance.now();
   if(this.scare){this.scare((now-this.since)/1000);if(now-this.since>800)this.scare=null;}
   if(now-this.last<110)return;
   this.last=now;
   if(!this.canAct())return;
   if(!this.data.ending&&nextTrace(this.account,this.data)!==null){
     this.review(()=>this.ui.onTerminalClose());
     return;
   }
   this.map.update();
   const p=this.pending;
   if(!p||p.zone!==this.zone||now-p.at<720||Math.cos(controller.yaw-p.yaw)>.42)return;
   this.pending=null;
   if(!document.getElementById('rounds-scares').checked||now-(this.lastScare||-60000)<38000)return;
   this.lastScare=now;this.data.scares.push(p.id);this.save();
   if(p.id==='guard'){
     this.audio.playGlassTaps(-.32);
     this.ui.showSubtitle('王世榮','有人從背後拍了你兩下。「別回頭。幫我看看，椅子上還有誰？」',4200);
     this.since=now;this.scare=shoulderTap(this.zone,world.camera);
   }else if(p.id==='history'||p.id==='bridge'){
     this.audio.playIntercomBurst();
     this.ui.showSubtitle('夜班點名','廣播喊了「'+this.profile.name+'」。身後那個聲音，搶先替你答了「到」。',4600);
   }else{
     this.since=now;this.scare=revealAnnie(this.zone,world.camera);
     this.audio.playFuriousWallKnockPattern(.10);
   }
 }
 review(done){
   const {data,account:a,ui,audio}=this,i=nextTrace(a,data);
   if(i===null||data.ending){done();return}
   this.controller.enabled=false;
   const [shared,recorded]=data.traces;
   const titles=[a.token,a.witness+'　／　辨認','第三十三筆更正'];
   const body=[a.find,shared?a.tell:a.hide,a.last+'\n'+a.mark+'　　留守 → 轉院'][i];
   const [yes,no]=[a.choices,['開啟錄音，保留證詞','關掉錄音，不留證詞'],['在更正欄留下我的名字','把更正推給上一班']][i];
   const choose=value=>{
     data.traces.push(value);this.save();
     const response=[
       value?'「我收到了。先別把原件交給院方。」':'「你不肯給我看。那我只信自己記得的事。」',
       value?(shared?'「好，從頭錄。我會陪你去作證。」':'「可以錄。但我要自己留一份，免得又少了半截。」'):'「好。等他們來問，你得自己說。」',
       value?(recorded?'「我聽見你報名字了。錄音還在，別再改了。」':'「你願意署名就好。這次只剩你能證明了。」'):(recorded?'「你說是上一班？我會把錄音送出去。」':'「你又把那一格留白了。」')
     ][i];
     this.speaker=a.witness==='林婉真'?'lin':'bed';
     if(i===1&&value)audio.playIntercomBurst();else audio.playPaperSign();
     ui.showDialogue([{speaker:a.witness+(i!==1?'・分機':''),text:response}],()=>this.review(done));
   };
   ui.openStoryChoice({title:titles[i],body,paper:i!==1,conversation:i===1,primaryText:yes,secondaryText:no,onPrimary:()=>choose(true),onSecondary:()=>choose(false)});
   if(i!==1){
     showTraceMark(this.manager.currentIdentity,i===2);
     if(this.manager.currentIdentity==='CHEN')audio.playRelayCode();
   }
 }
 finish(){
   const {data,ui}=this;
   if(this.chapter.id)return;
   const show=()=>{
     const result=endings[data.ending];
     if(result){
       ui.showDialogue([{speaker:'交班　／　'+result[0],text:result[1]},{speaker:'清晨',text:result[2]}],()=>ui.onTerminalClose());
       return;
     }
     const who=data.log.lin===0?'林婉真張開手，剪斷的那截銅線已經不見了。':data.log.guard===0?'王世榮守了一整夜。這次他答「到」的時候，椅子上只有一個人。':data.log.bed!==undefined?'408C 的收音機靜了下來。這次，牆的另一邊沒有再敲。':'走廊另一頭，有人終於叫對了你的名字。';
     ui.showDialogue(data.ending==='staff'?
       [{speaker:'交班　／　留名',text:'你劃掉「病人」，把名字寫回夜班人員欄。第三十三格呼叫燈熄了。'+who},{speaker:'清晨的錄音',text:'門口有人問：「這次，家屬能來領人了嗎？」王世榮把名冊攤開，從你的名字開始念。'}]:
       [{speaker:'交班　／　空床',text:'你在接收欄簽了名。印表機沒有停。新印出的腕帶上寫著「409-A　'+this.profile.name+'」。'},{speaker:'廣播',text:'「請下一班同仁重新點名。」名冊上少了一個人。'}],()=>ui.onTerminalClose());
   };
   if(data.ending){show();return}
   if(nextTrace(this.account,data)!==null){this.review(()=>this.finish());return}
   const trace=this.account.token+'　／　'+(data.traces[1]?'證人持有錄音':'沒有錄音')+'　／　'+(data.traces[2]?'本人署名':'上一班經手');
   const commit=ending=>{data.ending=outcome(data.traces,ending==='staff');this.save();show()};
   ui.openStoryChoice({title:'夜班通訊　／　最後一欄',paper:true,body:trace+'\n收治人數　32　　　轉入　0\n第 33 行　'+this.profile.name+'　　　床號　409-A\n分機傳來你自己的聲音。「這一次，你要把我寫在哪裡？」',primaryText:'改回值班名冊，留存原件',secondaryText:'在 409-A 接收欄簽名',onPrimary:()=>commit('staff'),onSecondary:()=>commit('bed')});
 }
}
