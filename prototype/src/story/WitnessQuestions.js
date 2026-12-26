// A second question has a different answer even if the player leaves the
// conversation, changes floors or reloads the shift between the two.
import {whoseHands} from './Xiaoman.js';

const names={
  lin:'林婉真',clerk:'方秀蘭',er:'徐明哲',cleaner:'吳月娥',admin:'林佩文',history:'謝玉琴',watch:'趙志成',log:'陳國安',patient:'許阿福',triage:'沈宜庭',ward5:'陳淑華',bed:'408 C 床','bed-404':'404 A 床','bed-504b':'504 B 床',
  mother:'404 的母親',volunteer:'楊阿姨',pharmacist:'何素芬',outpatient:'羅明遠',
  security:'警衛室',monitor:'劉志遠',rounds:'運送組',technician:'工務組',staff:'巡查員',caller:'分機那頭',
  annie:'安妮',office:'總醫師',resident:'住院醫師',bridge:'支援醫師',second:'第二線醫師'
};
const interviews={
 annie:['攤開自己的左手','她沒有說話。窗上的五根手指一根一根張開，拇指的位置反了。','悄悄收起拇指','窗上的手晚了一拍。它在等我先做。'],
 office:['怎麼認出誰值過這班？','先看複寫紙。字可以照抄，筆尖戳破的地方抄不來。','紙背有什麼？','一行沒上墨的字。寫字的人把下一班的紙墊在下面了。'],
 resident:['今晚誰先來巡房？','我來的時候，咖啡已經涼了。缺口旁邊多印了一排牙印。','你把杯子給過誰？','沒借過人。那隻杯子每次送洗，隔天都會回到四樓。'],
 bridge:['移交時要對什麼？','看腕帶，問本人。推車單上有個人，只跟了我們半程。','他在哪裡下車？','我們沒停過。就是在天橋上突然輕了。'],
 second:['你還留著那張照片？','我只留底片。相紙靠得太近，總會多印上一個人。','拍照的人在哪裡？','看玻璃裡的手錶。那一秒他還沒按下去。'],
 lin:['誰替我簽了班？','簽的是『值班醫師』。他站在你現在這個位置，沒有抬頭看我。','他說了什麼？','什麼也沒說。簽完把筆還給我。那枝筆是冰的。'],
 triage:['是誰送他來的？','他自己走進來的。滿身煙灰，嗓子啞了，講不出名字。','後來有人補上名字嗎？','電腦裡沒有。說等等補，後來就沒有人補了。'],
 ward5:['你怎麼認出我的？','刷卡聲我聽過兩次。前面那個人直奔空床，你先看了病人。','那張卡還在嗎？','門口有讀卡時間，沒有照片。兩次通過的人不一定是一個。'],
 bed:['剛剛誰進來過？','你啊。只是先前那個你，端杯子的手一點都不抖。','我怎麼讓你認出我？','敲一下床欄，停久一點。牆會學聲音，學不會等人。'],
 'bed-404':['有人來問過你的名字嗎？','沒有。他們在門口看一眼單子，就走了。','你怎麼讓人知道你在？','敲杯子。有人聽見了，才會進來看。'],
 'bed-504b':['誰替你填了轉床單？','那個穿白袍的人。他只問我床號，沒問我叫什麼。','怎麼知道電話裡是你？','問我一件紙上沒寫的事。譬如，我媽都怎麼問我回來了沒有。'],
 mother:['您怎麼知道他還在？','我每晚都來。單子寫他走了，可是他的鞋還在床底下。','有人進去看過嗎？','他們說不用看，單子是齊的。'],
 admin:['名牌能補發嗎？','要本人來領，簽全名。職稱不算。','今晚的班表是誰改的？','正本上看不出來。底聯還留著，要看的話去文史館。'],
 cleaner:['今晚誰走過這裡？','下午有個醫師在行政室，班表攤在桌上，墨水還沒乾。','你看到他寫什麼？','我不看人家的字。我只看到他拇指是紅的。'],
 history:['合照少了誰？','牌子上七個名字，照片裡八個人。你自己數。','第八個是誰？','名冊說那晚他沒有排班。我手上那張底聯不是這樣寫的。'],
 clerk:['領回單上的名字可信嗎？','上面寫的是「值班醫師」。那是職稱，不是名字。','十七號在等誰？','等她爸爸，工務組的。小滿以前住過院，最愛跟值班醫師玩猜名字。'],
 volunteer:['那個孩子在等誰？','等爸爸。她說爸爸在院裡修東西。','廣播沒有叫她嗎？','廣播只叫『不詳男』的家屬。小滿不知道那是在叫她爸爸。'],
 er:['那晚你收了誰？','一個滿身煙灰的人。吊牌燒掉一半，他自己拔了氧氣又走了。','他叫什麼？','紙本上有人寫了。電腦裡到現在還是「不詳男」。'],
 pharmacist:['手寫處方是誰開的？','字很小，擠在格子左邊。電腦說沒有這個人值班。','你還是給藥了？','護理師在等，病人也在等。電腦又不會來領藥。'],
 outpatient:['你見過今晚的值班醫師嗎？','下午見過。端著黑咖啡，往四樓去了。','可是班表上沒有他？','班表我也看到了。我以為是印錯。'],
 watch:['門禁認人還是認卡？','只認卡。有一次我看著卡過了門，人還站在我旁邊。','怎麼查到本人？','比對休息室的照片和監控室的時間。別急著信簽名。'],
 log:['你睡著的時候，誰進來過？','有人來借錄影帶。借走一卷，沒有寫名字。','哪一卷？','天橋，凌晨一點十五分。你去隔壁看，桌上那一台。'],
 security:['我有簽退過嗎？','每次你寫值班醫師，出口那盞燈就暗下去。','誰看過我的真名？','先看你的手記得什麼。那張名錄上有四個人，只有一個對得上。'],
 patient:['你的手圈呢？','早上還在。有人來抽血，嫌它礙事，剪掉了。說等一下補。','那他們怎麼認你？','拿單子來認啊。單子寫不詳男，我坐在這裡，就是我了。'],
 monitor:['你想告訴我什麼？','排煙的馬達還是燙的。我撲熄過一次。印出來的那本手冊，你先不要照做。','誰能證明？','報修單我寫了四次。工務組翻得到。'],
 rounds:['這張床要送去哪裡？','單子寫四樓 409。那一間不列床位，我也沒推過別人去。','床上是誰？','單子寫不詳男。他有講話，我沒有停下來聽。'],
 technician:['排煙面板報修過嗎？','四次。每一次都蓋「已閱」，沒有人來看。','單子上寫什麼？','寫了哪一步要先做。手冊印的是舊的順序。'],
 staff:['誰跟你一起巡過房？','有個醫師每次都先看床上的人，再看床號。','今晚呢？','今晚大家都先看單子。'],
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
 if(e['silence:'+actor]&&!e['ally:'+actor])list.push(q('sealed','還要保密嗎？','你答應過我。可以帶走副本，請把我的名字留在這裡。'));
 else if(e['ally:'+actor])list.push(q('ally','還願意作證嗎？','願意。上次我答應你的，要是有人改了我的話，就拿出那份紀錄。'));
 else if(actor==='mother'&&e['4b:home404'])list.push(q('receipt','那張單子呢？',e['4b:home404'].category==='witness'?'我摺起來墊在杯子底下。沒有簽。':'我簽了。你叫我簽的。'));
 else if(actor==='mother'&&e['4b:bed404'])list.push(q('cup','讓她看藍杯','缺口在這裡。是他的，沒有錯。'));
 else if(actor==='bed-504b'&&e['promise:boat'])list.push(q('boat','外面下雨嗎？','來接我的船到了。紙船還在床邊，你記得。'));
 else if(actor==='bed-504b'&&e['promise:sun'])list.push(q('sun','外面下雨嗎？','把被子拿出去曬。你還記得我們的暗號。'));
 const hands=whoseHands(run,actor);if(hands)list.push(q('hands','玻璃上的小手印是誰的？',hands));
 return list;
}

export function askWitness(manager,actor,question){
 const current=questionsFor(manager.runSave,actor).find(q=>q.id===question.id);
 if(!current)return;
 if(!manager.runSave.evidence[current.id])manager.recordEvidence({id:current.id,category:'witness',milestone:manager.currentRouteStep,
   visibleText:names[actor]+'｜'+current.label+'　'+current.reply});
 return current.reply;
}
