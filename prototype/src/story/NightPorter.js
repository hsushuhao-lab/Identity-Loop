// A single missing transfer pieced together in any order. These are journal
// entries, never permissions, time changes, or prerequisites for story beats.
export const porterStops={
 first_campus_3f:{at:[8,0],name:'多出來的交班單',
   opening:'「行政室印了兩張轉送單。一張跟車，一張墊在枕頭底下。你看，兩張都蓋了明早四點零九分的章。」',
   ask:'另一張呢？',reply:'「上聯寫空床，枕頭底下那張卻有人簽收。墨水還濕呢。你聞聞看。」'},
 first_campus_4f:{at:[0,-12],name:'床底的第三聲',
   opening:'「幫我聽一下。過這道縫，前輪一下，後輪一下。」他把煞車踩死。床底又響了一聲。',
   ask:'問他有沒有看過床底',reply:'「我趴下去看過。床底黏著一個點滴夾，夾著回程聯。每次我念到簽收人的姓，床板就響一下。」'},
 second_campus_2f:{at:[64,-2],name:'電梯裡的空床',
   opening:'「監控只拍到我把空床推出去。看左邊那面鏡子。裡面有人抓著床欄，不肯鬆手。」',
   ask:'問他為什麼沒停下',reply:'「我停了。是電梯自己往上走的。樓層燈過了五，還多亮了一格。」'},
 second_campus_4f_story:{at:[69,6],name:'借床的兩個人',
   opening:'「床卡有兩張。上頭那張填得好整齊，底下那張，是有人拿指甲刻出來的。」',
   ask:'請他念底下那個名字',reply:'「念到第二個字，車底下就答了一聲。後來我都是先問名字，才敢放下煞車。」'},
 second_campus_std:{at:[69,6],name:'一張陪病證',
   opening:'「那人跟著我推了整趟車。到這裡，他說得回去，證上只准一個人過夜。」',
   ask:'問他另一個人呢',reply:'「我以為他說的是床上那個。可下車時，背後的腳步跟我一起停了。」'},
 first_campus_8f:{at:[-4,0],name:'跨院的車轍',
   opening:'「兩道輪痕，去的深，回的淺。交班簿怎麼說兩趟都是空車？」',
   ask:'問推床上有誰',reply:'「我只看見手腕。手環扣反了，名字貼著肉。那人一直用左手摸扣子。」'},
 phantom_6f:{at:[2,-2],name:'示範手環',
   opening:'「我剪下那條示範手環，背面竟有我的指印。可我明明戴著手套。」',
   ask:'問手環送去哪裡',reply:'「我把它塞進推床的輪套。那張床沒進病房，直接送去地下室。」'},
 b1_dispatch_hub:{at:[-3,-4],name:'輪套裡的硬物',
   opening:'「車子一轉彎就喀啦響。那晚我拆下輪套，撿到半張斷掉的手環。」',
   ask:'問他留下了什麼',reply:'「我拓下床號。那個九是反的，你得把紙翻過來。翻過來，上頭也有你的指紋。」'},
 b2_archive:{at:[2.6,-3],name:'回程聯',
   opening:'「櫃子只收紙。可我把推床單遞進去，有人從裡面找了我一枚硬幣。」',
   ask:'看硬幣的背面',reply:'「不是錢。床欄的鉚釘。每一張註銷的單子，他們都拆一顆還給我。」'},
 ward_service_annex:{at:[3,4],name:'停住的風',
   opening:'「他說風口有哭聲。我把紙條貼上去，連紙角都不動。」',
   ask:'問他怎麼聽出來的',reply:'「我把耳朵貼到推床底下。哭聲也停了。有人在等我先說話。」'}
};
// Older shifts recorded the bridge testimony on the span itself.
function heard(e,zone){
 return e['porter:'+zone]||(zone==='first_campus_8f'&&e['porter:skybridge']);
}
function stopsHeard(e){
 return Object.keys(porterStops).filter(zone=>heard(e,zone)).length;
}

const carbon='兩張單據疊在一起，印章的缺口剛好吻合。04:09，上聯把床送走，回程聯把簽收人送回值班室。';
const imprint='我拿名牌去壓空格。大小剛好。回程聯上浮出一排倒字，是員工編號，只看得清最前面三個：MED。';
export function porterAccount(e){
 if(e['porter:imprint'])return imprint;
 return stopsHeard(e)>=2?carbon:'';
}

// Short, contextual lines leave the identity puzzle to the player.
export function patrolLine(e={},zone,visit=0){
 if(e['porter:imprint'])return '「我守了這扇門一整晚。每次你寫『值班醫師』簽退，走廊那頭就又來了一個你。」';
 if(stopsHeard(e)>=2)return '「看你手上那張紙。你每簽收一次，他就得再推一趟。」';
 if(stopsHeard(e))return '「他說推的是空床？那我點名的時候，是誰在枕頭底下答到？」';
 if(e['rule:keepsake:cleaner'])return '「那雙雨鞋我收過。鞋底那張紙，跟你名牌背面的缺口合得上。」';
 if(visit>1)return '「你剛才也問過時間。我才低頭看了一眼錶，你就換了一張臉。」';
 if(zone==='first_campus_4f')return '「聽見第三聲了嗎？推床過門檻只會響兩聲。」';
 if(zone==='first_campus_3f')return '「你上次從那扇門出來的時候，名牌上還有字。」';
 return '「四點零九分，推床過去一趟。奇怪，你怎麼還在這裡？」';
}

export function talkToPorter(zone,manager,ui,next){
 const stop=porterStops[zone],id='porter:'+zone,e=manager.runSave.evidence;
 const close=()=>ui.onTerminalClose();
 const record=(key,text)=>manager.recordEvidence({id:key,category:'route',milestone:manager.currentRouteStep,visibleText:text});
 const compare=()=>ui.openStoryChoice({
   title:'回程聯　／　04:09',paper:true,body:carbon+'\n紙角有個缺口，和我胸前的名牌一樣大。',
   primaryText:'把名牌壓在缺口上',secondaryText:'先把兩張單據收好',
   onPrimary:()=>{
     record('porter:imprint',imprint);
     ui.showDialogue([{speaker:'內心',text:imprint},
       {speaker:'夜班推床員',text:'「所以我才不敢叫你醫師。待會兒簽退，記得寫自己的名字。」'}],close);
   },onSecondary:close
 });
 if(heard(e,zone)){
   if(stopsHeard(e)>=2&&!e['porter:imprint'])return compare();
   close();
   const line=e['porter:imprint']?'「這一趟我不等你簽了。你自己走回去。」':
     '「回程聯你拿著。下回聽見這個輪子響，再把另一張拿出來對。」';
   ui.showSubtitle('夜班推床員',line+(next?'　'+next:''),4800);
   return;
 }
 const count=stopsHeard(e);
 const preface=count===1?'他認出我手裡的紙，伸手把車輪煞住。\n':'';
 ui.openStoryChoice({title:'夜班推床員　／　'+stop.name,conversation:true,
   body:preface+stop.opening,primaryText:stop.ask,secondaryText:'先回去值班',
   onPrimary:()=>{
     record(id,stop.name+'　'+stop.reply);
     const lines=[{speaker:'夜班推床員',text:stop.reply}];
     if(!count)lines.push({speaker:'內心',text:'他撕下半張回程聯塞進我手裡。04:09。316 的待辦清單上，也是這個時間。'});
     ui.showDialogue(lines,count&&!e['porter:imprint']?compare:close);
   },onSecondary:close
 });
}
