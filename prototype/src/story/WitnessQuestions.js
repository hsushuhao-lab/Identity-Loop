import {keepsakes,clueKey,memoryKey} from './XiaomanKeepsakes.js';

// A second question has a different answer even if the player leaves the
// conversation, changes floors or reloads the shift between the two.
const names={
  lin:'林婉真',triage:'沈宜庭',ward5:'陳淑華',bed:'408 C 床','bed-404':'404 A 床','bed-504b':'504 B 床',
  mother:'404 的母親',director:'林主任',volunteer:'楊阿姨',pharmacist:'何素芬',outpatient:'羅明遠',
  security:'警衛室',monitor:'劉志遠',rounds:'運送組',technician:'工務組',staff:'巡查員',caller:'分機那頭',
  annie:'安妮',office:'總醫師',resident:'住院醫師',bridge:'支援醫師',second:'第二線醫師'
};
const interviews={
 annie:['攤開自己的左手','她沒有說話。窗上的五根手指一根一根張開，拇指的位置反了。','悄悄收起拇指','窗上的手晚了一拍。它在等我先做。'],
 office:['怎麼認出誰值過這班？','先看複寫紙。字可以照抄，筆尖戳破的地方抄不來。','紙背有什麼？','一行沒上墨的字。寫字的人把下一班的紙墊在下面了。'],
 resident:['今晚誰先來巡房？','我來的時候，咖啡已經涼了。缺口旁邊多印了一排牙印。','你把杯子給過誰？','沒借過人。那隻杯子每次送洗，隔天都會回到四樓。'],
 bridge:['移交時要對什麼？','看腕帶，問本人。推車單上有個人，只跟了我們半程。','他在哪裡下車？','我們沒停過。就是在天橋上突然輕了。'],
 second:['你還留著那張照片？','我只留底片。相紙靠得太近，總會多印上一個人。','拍照的人在哪裡？','看玻璃裡的手錶。那一秒他還沒按下去。'],
 lin:['誰替我簽了班？','拿筆的人手上有床號。我只看清一個「四」。','床號在手上哪裡？','腕帶內側。你替人戴的時候，會把字朝外還是朝裡？'],
 triage:['是誰送他來的？','推車的人沒報姓名，只說他還欠一趟回程。','回程去哪裡？','交接單上寫著四樓。接收人的那一格，卻是他自己填的。'],
 ward5:['你怎麼認出我的？','刷卡聲我聽過兩次。前面那個人直奔空床，你先看了病人。','那張卡還在嗎？','門口有讀卡時間，沒有照片。兩次通過的人不一定是一個。'],
 bed:['剛剛誰進來過？','你啊。只是先前那個你，端杯子的手一點都不抖。','我怎麼讓你認出我？','跟我約一件只有我倆知道的事。牆會學聲音，學不會約定。'],
 'bed-404':['你認得我的聲音嗎？','電話裡也有一個你。你一說話，他就學會了。','那你怎麼認媽媽？','她總把杯把轉到我左手邊。連我睡著的時候也是。'],
 'bed-504b':['誰替你填了轉床單？','那個穿白袍的人。他只問我床號，沒問我叫什麼。','怎麼知道電話裡是你？','問我一件紙上沒寫的事。譬如，我習慣怎麼跟女兒打招呼。'],
 mother:['您怎麼知道他還在？','出院單上那個勾是右手畫的。我兒子拿筆一向用左手。','能借我看那一筆嗎？','你看，筆尖在紙上停了兩次。像有人在描下面那一張。'],
 director:['這是誰的簽名？','你看得出哪一聯是第一筆嗎？底下的人，永遠比上面的人早下班。','為什麼把姓名空著？','總得留一個位子，給晚上還沒走的人。'],
 admin:['名牌能補發嗎？','今天已經補發過一次。你上次只填職稱，打卡機又把你排進今晚。','我可以查哪一份原件？','三樓文史館有當年的名錄。把你第一站看過的東西記下來，跟名錄比。'],
 cleaner:['昨晚誰走過這裡？','我拖乾淨地板，門裡卻多了一串腳印。鞋底缺了同一角。','腳印往哪邊走？','朝值班室。你看看鞋跟，有人的鞋印是倒著走回來的。'],
 history:['合照少了誰？','我數過掛衣鉤。比照片上的人多一件白袍。','照片是誰拍的？','去看底片邊緣，有隻手正要收回來。名字能剪掉，習慣還在。'],
 clerk:['收據上的名字可信嗎？','掛號可以代辦。領人的時候，我要聽孩子自己叫一聲。','十七號也在等媽媽嗎？','十七號等爸爸。等媽媽的是旁邊教她跳房子的小滿。兩人常換著吹同一段口哨。'],
 volunteer:['那兩個孩子認識嗎？','紅書包的女孩等爸爸。小滿等媽媽下班，常陪她一起數燈。','她們怎麼認人？','口哨一樣。玩具電話上藏著小滿的答案，書包裡是另一個孩子的。'],
 er:['你記得我的哪件事？','你先摸口袋找筆，卻把筆握在手裡。跟那晚一樣。','那晚寫了什麼？','我只拿到複寫聯。收件時間比送出的時間還早。'],
 pharmacist:['藥袋上有我的名字嗎？','只剩下章印。一張倒著，一張正著。','能看出先後嗎？','先蓋的那個，印泥透到了袋裡。另一個是照著描的。'],
 outpatient:['病歷裡的我來過嗎？','來過。你說自己是值班醫師，坐的卻是病人的椅子。','那張病歷在哪？','我沒交出去。病歷夾只剩一張壓出字痕的白紙。'],
 watch:['門禁認人還是認卡？','只認卡。有一次我看著卡過了門，人還站在我旁邊。','怎麼查到本人？','比對休息室的照片和監控室的時間。別急著信簽名。'],
 log:['你看見誰拿了我的卡？','我只看見灰色的滾邊。照片裡那個人把證件反過來戴。','照片可信嗎？','去隔壁把影帶倒回他轉身那一秒。看手，別只看臉。'],
 security:['我有簽退過嗎？','每次你寫值班醫師，出口那盞燈就暗下去。','誰看過我的真名？','先記住你今晚從哪裡來。那張名錄上有四個人，只有一個走過你的路。'],
 patient:['為什麼有兩條腕帶？','第一條是我的。第二條是有人替我答到以後才出現的。','字跡一樣嗎？','墨還沒乾，摸到裡面才知道有兩個姓。'],
 monitor:['你想告訴我什麼？','我還沒走。他們在紙上替我走了。','誰能證明？','去看接我的人簽了幾次。'],
 rounds:['這張床要送去哪裡？','我只認輪子。推得動的那一輛，單子上老寫著空車。','怎麼認出是同一輛？','過縫時聽第一聲。壞輪子有自己的節拍。'],
 technician:['這段錄音能認出我嗎？','能分辨回聲，認不出人。你可以比較兩次呼吸中間的空白。','為什麼留一段空白？','讓下一班有機會聽見現場。收音機停了還有聲音，才值得另外記。'],
 staff:['誰跟你一起巡過房？','有個人每次都先看床，再看號碼。那時他也戴著空名牌。','怎麼知道他來過？','輪子上有潮氣。巡查表可以預填，輪印卻是剛留下的。'],
 caller:['你怎麼知道是我？','你還沒報名字就先叫我等一下。上次也一樣。','你等了多久？','從你第一次說交班，到你又回來的時候。']
};
export const questionRoles=Object.keys(interviews);
export function questionsFor(run,actor){
 const script=interviews[actor];
 if(!script||!run||run.runEnded)return [];
 const e=run.evidence;
 const [first,reply,next,detail]=script;
 const key='asked:'+actor+':';
 const q=(id,label,text)=>({id:key+id,label,reply:actor==='annie'?text:
   (actor==='bed-404'?'他用指尖在我手心寫下':'')+'「'+text+'」'});
 const list=[e[key+'first']?q('follow',next,detail):q('first',first,reply)];
 const k=keepsakes[actor];
 if(e['silence:'+actor]&&!e['ally:'+actor])list.push(q('sealed','還要保密嗎？','你答應過我。可以帶走副本，請把我的名字留在這裡。'));
 else if(e['ally:'+actor])list.push(q('ally','還願意作證嗎？','願意。上次我答應你的，要是有人改了我的話，就拿出那份紀錄。'));
 else if(actor==='mother'&&e['4b:home404'])list.push(q('receipt','那張出院單呢？',e['4b:home404'].category==='witness'?
   '我折起來墊在杯子底下了。今晚，我親眼看見他拿起杯子。':'聽筒裡只剩下我自己的聲音。每次都在念你剛簽的那個字。'));
 else if(actor==='mother'&&e['4b:bed404'])list.push(q('cup','讓她看藍杯','缺口還在。他把它交給你，表示他認出你了。'));
 else if(actor==='bed-404'&&e['4b:news'])list.push(q('news','給他看撤下的剪報','「能自己出院」那一行是假的。那天我動得了的，只有左手。'));
 else if(actor==='bed'&&e['promise:secret'])list.push(q('secret','輕敲兩下','我知道是你。剛才門外那個人，總是多敲一下。'));
 else if(actor==='bed'&&e['promise:watch'])list.push(q('watch','門縫還亮著嗎？','護理師答應陪我。她的鞋影一直在，這次我沒有怕。'));
 else if(actor==='bed-504b'&&e['promise:boat'])list.push(q('boat','外面下雨嗎？','來接我的船到了。紙船還在床邊，你記得。'));
 else if(actor==='bed-504b'&&e['promise:sun'])list.push(q('sun','外面下雨嗎？','把被子拿出去曬。你還記得我們的暗號。'));
 else if(k&&e[memoryKey(actor)])list.push(q('voice','再比對一次'+k.item,'那天我親眼看見了。'+k.memory.slice(1,-1)+' 你記得的手勢，跟紙上那個人一樣嗎？'));
 else if(k&&e[clueKey(actor)])list.push(q('object','出示'+k.item,'紅線還在。'+k.clue+' 你問我小滿那件事時，記得這個細節。'));
 else if(e['4b:home404']&&['ward5','lin','triage','director'].includes(actor))
   list.push(q('404','核對 404 的出院單',actor==='director'?'拿到單子就代表人走了。你怎麼還在問？':'等一下。病人還在敲杯子，誰先蓋的出院章？'));
 else if(e['rule:chalk:office']&&actor==='admin')list.push(q('sheet','給她看那格班表',e['rule:chalk:office'].category==='witness'?'你讓它空著了。把紙斜過去，能看見前一班留下的壓痕。':'是你替她簽了？那個格子會一直抄你的筆跡。'));
 return list;
}

export function askWitness(manager,actor,question){
 const current=questionsFor(manager.runSave,actor).find(q=>q.id===question.id);
 if(!current)return;
 if(!manager.runSave.evidence[current.id])manager.recordEvidence({id:current.id,category:'witness',milestone:manager.currentRouteStep,
   visibleText:(keepsakes[actor]?.person||names[actor])+'｜'+current.label+'　'+current.reply});
 return current.reply;
}
