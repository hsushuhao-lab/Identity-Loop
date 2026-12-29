// Whose picture goes with whose words. Every picture here was looked at beside the figure in the
// building and the lines of the script. Whoever speaks and is not in this list fails the test: look
// at the picture first, then add him.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){}};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {portraitFor,setPortrait,SELF,TURNED}=await import('../src/ui/DialoguePortrait.js'),{speakerRole}=await import('../src/ui/AskWitness.js'),{voiceOf}=await import('../src/ui/DialogueStage.js');
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js'),{getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {people}=await import('../src/story/NightInterviews.js'),{clinicStaff}=await import('../src/story/WardWitnesses.js'),{FOLK_VOICES,SALON_VOICES,WARD_VOICES}=await import('../src/story/WardVoices.js'),{CREW_VOICES,MASKED_SPEAKERS}=await import('../src/story/CrewVoices.js');

// ---- people: picture, what is on it, and every name he speaks under -------------------------------
const FACES={
  'witnesses/lin':['young nurse in a cap',['林婉真・電話','林婉真','林婉真・分機','晚班護理師','夜班護理師','護理站','護理師']],
  'witnesses/triage':['nurse in green scrubs, short brown hair',['急診護理師','急診護理師・分機','急診護理師・電話','檢傷護理師','沈宜庭・急診護理師']],
  'witnesses/ward5':['nurse in blue, hair tied back',['二院護理師・分機','二院護理師','二院護理師・電話','二院護理師・對講機','二院護理站','二院護理站・電話','第二院區護理師']],
  'witnesses/monitor':['heavy grey-haired man in a blue work jacket',['劉志遠','劉志遠・01 床','劉志遠・報修單','劉志遠的報修單','劉志遠・分機']],
  'witnesses/technician':['man in a work jacket, soot on his cheek',['夜間技師','工務・阿坤']],
  'witnesses/rounds':['broad man in a teal overall',['夜班推床員','推床員・老蔡']],
  'witnesses/history':['grey-haired woman in a brown jacket',['謝玉琴','謝玉琴・分機']],
  'witnesses/patient':['old man in striped pyjamas',['許阿福','許阿福・分機']],
  'witnesses/bed-504b':['woman in bed 504B',['504B 病人','504B・分機','504B','陳怡君']],
  'witnesses/bed':['man with a moustache in bed 408C',['408C 病人','408C']],
  'witnesses/bed-404':['thin young man in a gown',['404 A 床病人']],
  'witnesses/mother':['older woman in a flowered blouse',['碎花衫的母親']],
  'witnesses/watch':['guard with a cap and a moustache',['趙志成','趙志成・對講機','趙志成・分機']],
  'witnesses/log':['guard, no cap, thin moustache',['休班警衛','陳國安']],
  'witnesses/patrol':['lean guard with close-cropped grey hair',['巡夜警衛']],
  'security/night-desk':['guard at his desk with the book',['王世榮','王世榮・對講機','王世榮・電話','王世榮・分機','警衛']],
  'witnesses/admin':['woman in a wine cardigan among files',['林佩文','科秘書']],
  'witnesses/volunteer':['smiling older woman in an orange vest',['志工・楊阿姨','楊阿姨']],
  'witnesses/pharmacist':['woman in a white coat, brown fringe',['何素芬']],
  'witnesses/outpatient':['balding doctor with glasses, coat and tie',['羅明遠']],
  'witnesses/er':['young doctor with a stethoscope',['徐明哲','徐明哲・分機']],
  'witnesses/cleaner':['woman in a bonnet',['吳月娥','吳月娥・分機']],
  'witnesses/salon':['woman near sixty with a perm, in an apron',['美髮師・寶珠姨']],
  'witnesses/clerk':['woman with curls in a dark red blouse',['方秀蘭','方秀蘭・分機']],
  'witnesses/office':['李承禮: grey hair combed back, white coat',['李承禮','李承禮・分機']],
  'witnesses/resident':['張守恆: young, tie and coat',['張守恆','張守恆・分機']],
  'witnesses/bridge':['陳柏勳: long face, grey scrubs',['陳柏勳','陳柏勳・分機']],
  'witnesses/second':['周啟文: young, stethoscope',['周啟文','周啟文・分機']],
  'witnesses/cook':['tired woman near sixty in a cream shirt, her hair in a cap',['中央廚房・阿鳳姨']],
  'witnesses/library':['grey-haired man in a brown jacket and a pale shirt',['圖書館・駱先生']],
  'witnesses/student':['young woman with a bob, navy scrubs',['醫學生・宋以晴']],
  'witnesses/dialysis':['nurse in plum with a white collar, her hair in a knot',['洗腎室・鄭秋霞']],
  'witnesses/theatre':['young man with wavy hair, green scrubs',['手術室・邱建成']],
  'witnesses/waiting':['broad man with short hair in a brown jacket',['家屬・曾先生']],
  'witnesses/carer':['woman in a green waistcoat with a yellow band',['照服員・秀蓉']],
  'witnesses/grandpa':['very old man in striped pyjamas, white hair',['住民・余爺爺']],
  'witnesses/grandma':['grey-haired woman in a dark flowered blouse',['住民・江奶奶']],
  'witnesses/gardener':['man with a moustache in a khaki shirt',['園藝志工・洪伯']],
  'witnesses/mail':['broad grizzled man in a green working shirt',['收發室・游伯']],
  'witnesses/lab':['young woman with a fringe, white coat',['檢驗科・葉佩珊']],
  'witnesses/shop':['woman with dark curls in a wine red shirt',['福利社・阿珠']],
  'witnesses/janitor':['round woman near seventy in a green waistcoat with a yellow band',['清潔・阿滿']],
  'witnesses/porter':['broad man in a blue shirt, soot on his cheek',['傳送・阿輝']],
  'witnesses/launder':['tired woman near sixty in a blue flowered blouse',['洗衣房・月霞']],
  'witnesses/tech':['man in his thirties, white coat and dark tie',['放射師・小葛']],
  'witnesses/sleeper':['unshaven man with long hair, green scrubs',['外科・高醫師']],
  'witnesses/therapist':['young woman with a bob, green scrubs',['復健師・余靜']],
  masked:['a white coat, a surgical mask, no face to be seen',['他']]
};
const reviewed=new Map();
for(const [key,[,names]] of Object.entries(FACES))for(const name of names){assert(!reviewed.has(name),name);reviewed.set(name,key);}
// The player, and the voice that is his own although he has not opened his mouth.
for(const name of ['內心','值班醫師','聲音・玩家的嗓子','下午的聲音'])reviewed.set(name,SELF);
reviewed.set('安妮',TURNED);
// Heard, read, or seen from behind: a handset, a plain outline or nothing at all.
const FACELESS=new Set(['聲音','門裡','門外','坐著的人','沙啞男聲','409・分機','316 電話','電話','呼叫盤','話筒','對講機','身後','背後','耳後','監控室','學長','調度室・話機',
  '留觀 02 床','留觀 05 床','留觀 08 床','留觀 10 床','留觀 17 床','重症 22 床',
  '紙條','盒底的紙','樂譜背面','便條','便條壓痕','門邊的便條','值班簿扉頁','班表第十四頁','分機表','桌墊底下的分機表','值勤簿','值勤簿 01:30','值勤簿 02:14','急診紀錄','四樓護理紀錄','紙本紀錄','封套背面','二院交班簿',
  '通報單','報修單','借用單','手圈','終端','316','監視器 02:16:54','錄音','封存錄音','清晨的錄音','院內廣播','全院廣播','大廳廣播','門外的廣播','過號廣播','廣播','收音機','值班紀錄','封存終端','316 舊資料終端','316 舊終端',
  '背面的接回單','工務識別吊牌','夜間出入口告示','櫃內的複寫紙','聽診器胸件背面','急診掛號系統','算術作業簿','值班簿裡多出一行字','玻璃背面',
  // Under cap and mask, or in a bed: a post and no name (story/CrewVoices.js); the list on a wall, the monitors of the desk.
  ...MASKED_SPEAKERS,'名單','監視器',
  '小滿','說話機','白卡','畫面','正面的鉛筆字','現場','門禁','讀卡機','門鎖','文史館','316 總醫師辦公室','封存層','電梯樓層顯示器','電梯','東岸病房','觀察','操作','最後交班','載入失敗','現場核對','現場筆記','清晨','HIS','HIS SYSTEM',
  // where a page of the epilogue takes place
  '一樓','三樓','四樓','地下二樓','螢幕右上角']);

// ---- everybody who says anything -------------------------------------------------------------------
const said=new Map(),add=(who,where)=>{const s=String(who||'').trim();if(s&&!/[{}$，]|　／|^[A-Z]$|^\/|^\.\//.test(s)&&!said.has(s))said.set(s,where);};
for(const [role,steps] of Object.entries(IDENTITY_ROUTES))for(const step of steps)for(const round of [1,2,3,4])for(const beat of getIdentityRouteScene(step,role,{round}))for(const line of beat.lines)add(line.speaker,role+' '+step);
const files=dir=>readdirSync(new URL(dir,import.meta.url),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+e.name+'/'):e.name.endsWith('.js')?[dir+e.name]:[]);
for(const file of files('../src/')){
  const text=readFileSync(new URL(file,import.meta.url),'utf8');
  for(const rule of [/["']?who["']?:\s*["']([^"'\n]{1,24})["']/g,/speaker:\s*["']([^"'\n]{1,24})["']/g,/showSubtitle(?:\?\.)?\(\s*["']([^"'\n]{1,24})["']/g])for(const m of text.matchAll(rule))add(m[1],file);
  if(file.endsWith('endings.js'))for(const m of text.matchAll(/["\n]（([^）\n]{1,14})）/g))add(m[1],file);
}
for(const [,name] of Object.values(people)){add(name,'NightInterviews');add(name+'・分機','OpenRounds');}
for(const {name} of Object.values(clinicStaff))add(name,'WardWitnesses');
for(const {speaker} of [...Object.values(WARD_VOICES),...Object.values(SALON_VOICES),...Object.values(CREW_VOICES)])add(speaker,'WardVoices');
for(const {speaker,label} of Object.values(CREW_VOICES))assert(/・/.test(speaker)?reviewed.has(speaker):MASKED_SPEAKERS.includes(speaker)&&portraitFor(speaker)==null,label);
const unknown=[],wrong=[];
for(const [who,where] of said){
  const key=portraitFor(who);
  if(reviewed.has(who)){if(key!==reviewed.get(who))wrong.push(`${who}: ${key}, should be ${reviewed.get(who)}`);}
  else if(FACELESS.has(who)){if(key!=null)wrong.push(`${who} (${where}) shows ${key}`);}
  else unknown.push(`${who} (${where}) → ${key}`);
}
assert.deepEqual(unknown,[],'nobody has looked at the picture of');assert.deepEqual(wrong,[],'the wrong picture');
for(const [who,key] of reviewed)assert.equal(portraitFor(who),key,who);

// ---- one face each ------------------------------------------------------------------------------------
for(const key of Object.keys(FACES))assert(existsSync(new URL('../public/assets/characters/'+key+'.webp',import.meta.url)),key);
const staff=readdirSync(new URL('../public/assets/characters/witnesses/',import.meta.url)).map(f=>'witnesses/'+f.replace('.webp',''));
assert.deepEqual(staff.filter(key=>!FACES[key]&&key!=='witnesses/stalker'),[],'a picture nobody uses');
// The figure that stands in the building wears the same picture as the box: [id of the face, name].
const cast=readFileSync(new URL('../src/art/NightWitnesses.js',import.meta.url),'utf8')+readFileSync(new URL('../src/art/ShiftCast.js',import.meta.url),'utf8')+readFileSync(new URL('../src/art/OpenWard.js',import.meta.url),'utf8');
const figures=[...Object.values(people).map(([id,name])=>[id,name]),...Object.entries(clinicStaff).map(([id,p])=>[id,p.name]),
  ...[...cast.matchAll(/\['([a-z0-9]+)','([^']+)','[^']+',-?[\d.]/g)].map(m=>[m[1],m[2]])];
assert(figures.length>=20,'only '+figures.length+' figures found');
// Open rounds puts 張守恆 on the post of the emergency doctor, with his own face (faceId in addStaff).
assert.match(cast,/const faceId=id==='er'&&!interview\?'resident':id;/);
const name={碎花衫的母親:'碎花衫的母親',阿坤:'工務・阿坤',老蔡:'推床員・老蔡'};
for(const [id,who] of figures){const face=who==='張守恆'?'resident':id;assert.equal(portraitFor(name[who]||who),'witnesses/'+face,`${who} stands there with the face of ${id}`);}
// In bed as well: 408C has a head of his own, and 劉志遠 in bed 01 is the man he is on his feet.
assert.match(readFileSync(new URL('../src/world/zones/FirstCampus2FER.js',import.meta.url),'utf8'),/userData\.portrait='monitor'/);
assert.match(readFileSync(new URL('../src/art/BedsidePatient.js',import.meta.url),'utf8'),/ER_UnknownMale_ObservationPatient:\{is:'monitor'/);
assert.match(readFileSync(new URL('../src/art/LyingPeople.js',import.meta.url),'utf8'),/\n  monitor:\{key:'person-monitor'/);

// ---- titles of decisions ---------------------------------------------------------------------------------
// A place or a form at the head of a decision is not a person: nobody looks out of it.
for(const title of ['409 門外　／　一樓警衛台','急診護理站　／　先查哪一邊','警衛值勤簿　／　01:30　409 門鑰匙','四樓護理紀錄　／　原件','輪椅上的白袍','護理站的分機','天橋中段','三樓走廊　／　點名'])assert(portraitFor(title)==null,title+' shows '+portraitFor(title));
for(const [title,key] of [['夜班推床員　／　交接','witnesses/rounds'],['志工服務台　／　楊阿姨','witnesses/volunteer'],['徐明哲・急診醫師　／　手寫醫囑','witnesses/er'],['408C　／　床頭分機','witnesses/bed']])assert.equal(portraitFor(title),key);
// The one with the knife answers no questions, and a sound is part of the building.
assert.equal(speakerRole('他'),undefined);assert.equal(speakerRole('夜間技師'),'technician');assert.equal(voiceOf('聲音'),'ambient');
const ui=readFileSync(new URL('../src/ui/UIManager.js',import.meta.url),'utf8');
assert.match(ui,/setPortrait\(portrait,photoSpeaker\);/,'an unknown speaker must not borrow the picture of the player');
// ---- one person to a picture, always ----------------------------------------------------------------------
// The sheet with nine people is a source, not a part of the game; nothing in the game cuts a face out of a bigger picture.
assert(!existsSync(new URL('../public/assets/characters/night-shift.webp',import.meta.url)),'the sheet is back in the game');
for(const key of [SELF,TURNED])assert(typeof key==='string'&&existsSync(new URL('../public/assets/characters/'+key+'.webp',import.meta.url)),key);
for(const file of ['ui/DialoguePortrait.js','ui/dialogue-stage.css','../style.css'])assert.doesNotMatch(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),/night-shift\.webp|300%|key%3/,file);
{ // While a picture is on its way the one before it is not to be seen under the new name.
  const classes=new Set(),img={src:'',hidden:true,style:{},classList:{toggle:(c,on)=>on?classes.add(c):classes.delete(c),add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},getAttribute:()=>img.src};
  for(const [who,shadow] of [['內心',true],['林婉真',false],['安妮',true],['王世榮',false],['值班醫師',true]]){
    const before=img.src;setPortrait(img,who);assert.notEqual(img.src,before);assert(!img.hidden);assert(classes.has('arriving'),who+': the last face is still there');assert.equal(classes.has('silhouette'),shadow,who);assert(!img.style.transform,'nothing is cut out');
    const late=img.onload;setPortrait(img,who);assert(classes.has('arriving'));late();assert(!classes.has('arriving'),who+' never shows');
  }
  setPortrait(img,'林婉真');const old=img.onload;setPortrait(img,'王世榮');old();assert(classes.has('arriving'),'a late picture of somebody else');img.onerror();assert(img.hidden,'no picture, no broken frame');
}
assert.match(readFileSync(new URL('../style.css',import.meta.url),'utf8'),/\.dialogue-face img\.arriving \{ visibility:hidden; \}/);
console.log=log;console.log(`PASS ${said.size} speakers: ${reviewed.size} names on ${Object.keys(FACES).length} pictures, ${figures.length} figures with the face of their box`);process.exit(0);
