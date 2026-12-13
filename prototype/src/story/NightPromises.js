// Each answer is an ordinary piece of run evidence, never a cross-run unlock.
const child={
  title:'上樓前　／　一樓候車椅',
  body:'小滿把書包挪到膝上，遞給我一張票。「幫我拿給媽媽好嗎？她坐車會暈，要坐靠窗的。」她指著玻璃門。「她可以回家的時候，你要怎麼偷偷告訴我？」',
  choices:[
    ['ears','「妳看玻璃，我會比兔耳朵。」','小滿','她對著玻璃豎起兩根手指，把一根彎了下來。「這樣才像我畫的。你試試看。」我跟著做，她笑到書包都掉了。'],
    ['taps','「我在玻璃上輕輕敲兩下。」','小滿','她閉著眼睛，等我敲完第二下才笑。「有聽到。再試一次，這次我真的要睡了。」']
  ]
};
const ward={
  title:'408C　／　留一盞燈',
  body:'床牌上的通話燈亮了。老人壓低聲音。「上回我說隔壁有人，他們把我的床推到走廊。今晚你走了，誰肯替我聽？」',
  choices:[
    ['watch','我請晚班護理師留下。以後用分機聯絡。','晚班護理師','「我把椅子搬過來。你不用每一層都跑，我有消息就轉給你。看見門縫的燈暗下來，就知道我也聽到了。」'],
    ['secret','我替你保密。敲兩下，我就知道是你。','408C 老先生','「那我只敲兩下。你記好，要是多了一下，千萬別應。別把這件事寫到床頭去。」']
  ]
};
const patient={
  title:'504B　／　小滿的車票',
  body:'「小滿在大廳等我。她每次都搶著上車，說要替我佔位子。」她笑著把票塞進我手裡。「別讓她上來看見空床。她會以為我又丟下她了。」',
  choices:[
    ['voice','借妳我的院內分機。妳親口留句話給她。','504B 病人','「小滿，末班車先走，媽明早回去。」她沒放下話筒。「剛才那一句，怎麼有人跟我一起講？」'],
    ['ticket','把票交給警衛，請他陪小滿等。','504B 病人','「她畫的兔子總有一邊耳朵短一截。她說這樣，媽媽才認得出來。」']
  ]
};
const relay={
  title:'警衛台　／　最後一格電',
  body:'鑰匙下壓著一支對講機。警衛壓低聲音。「停電了。我守在樓梯口，只剩一格電。只能接一邊，你要我先找誰？」',
  choices:[
    ['upstairs','找四樓。別讓老先生一個人等。','警衛的聲音','「我往上走。聽見敲門先別開，我會報床號。」鞋底摩擦樓梯的聲音，一層一層遠去。'],
    ['lobby','留在大廳。替 504B 找到她女兒。','警衛的聲音','「看到了，售票機旁邊那個。等等……她怎麼穿著跟媽媽一樣的病人服？」']
  ]
};

const answer=(item,evidence)=>item.choices.find(([key])=>evidence['promise:'+key])?.[0];

// What the guard heard on the emergency line is different on every route.
const messages={
  carbon:'警衛把收件聯壓在鑰匙底下。「你摸到的那幾道凹痕，我用鉛筆拓出來了。最後一筆還在加深。」',
  brake:'「你叫四樓攔下的那張空床，剛剛自己下了電梯。」對講機裡有一邊輪子刮著地面。',
  listen:'「408C 說你肯坐下來聽。他要我也坐一會。」對講機裡傳來椅腳拖動的聲音。',
  paper:'「你要老人家按的那張紙，我拿去對過鎖孔了。十三個洞，全透得進光。」',
  negative:'「照片背面的時間我查了。你來電的時候，我還沒拍下它。」',
  hold:'「那條沒掛斷的線，現在轉到我這裡了。你還有一句話沒說完。」',
  extension:'「316 那支分機又打來了。桌子底下那個人，說他要換個地方等。」',
  cut:'「剛才急診拔掉那條線，我沿著它找。另一端在你站的櫃台底下。」'
};

export function offerPromise(beat,manager,ui,done){
  const item=beat.waitingChild?child:beat.label==='408C 確認'?ward:beat.label==='504B 胸痛評估'?patient:beat.flag==='B_PANEL_KEY'?relay:null;
  if(!item||answer(item,manager.runSave.evidence))return false;
  const [a,b]=item.choices;
  const choose=([key,ask,speaker,text])=>{
    if(answer(item,manager.runSave.evidence))return;
    manager.recordEvidence({id:'promise:'+key,category:'route',milestone:manager.currentRouteStep,
      visibleText:item.title+'｜'+ask+' '+text});
    ui.showDialogue([{speaker,text}],done);
  };
  const body=item===relay&&!answer(patient,manager.runSave.evidence)
    ? '「四樓有人敲牆。樓下有個女孩，說她媽媽在 504B。」警衛喘著氣。「我這邊只剩一格電。先去找誰？」'
    : item.body;
  const sign=answer(child,manager.runSave.evidence);
  const greeting=item===patient&&sign?(sign==='ears'?'我彎起一根手指。她笑了。「兔子的耳朵。你見過我女兒了。」':'我在床欄敲兩下。「跟小滿約好的？」她笑了。')+'我把票交給她。她摸了摸兔子的耳朵，又把票塞回我手裡。「替我跟她說一聲，別讓她以為我又丟下她了。」':body;
  ui.openStoryChoice({title:item.title,body:greeting,conversation:true,ticket:item===child?'child':item===patient?'first':null,primaryText:a[1],secondaryText:b[1],
    onPrimary:()=>choose(a),onSecondary:()=>choose(b)});
  return true;
}

export function offerReturnTicket(beat,manager,ui,done){
  const e=manager.runSave.evidence;
  if(beat.label!=='監視器室回放'||!answer(patient,e)||e['seat:keep']||e['seat:leave'])return false;
  const sent=!!e['promise:ticket'];
  const decide=keep=>{
    if(e['seat:keep']||e['seat:leave'])return;
    const text=keep?'我把票折好，收進胸前口袋。':'我把票夾回螢幕邊，兔子朝外。';
    manager.recordEvidence({id:keep?'seat:keep':'seat:leave',category:'route',milestone:manager.currentRouteStep,visibleText:'監控室｜'+text});
    done();
  };
  const sign=answer(child,e);
  const echo=sign==='ears'?'玻璃裡的我比了兔耳朵，彎下一根手指。我的手還在口袋裡。':sign==='taps'?'玻璃響了兩下。小滿醒了，對著我身後笑。':'';
  ui.openStoryChoice({title:'席位 01　／　大廳回放',conversation:true,ticket:sent?'returned':'recording',sign,
    body:(sent?'我交給警衛的票夾在螢幕上，連右下角的摺痕都一樣。':'沒有收音的監視器傳來她的留言。「小滿，末班車先走……」另一個聲音比她早了一拍。')+echo,
    primaryText:'把票收好，親手交給小滿。',secondaryText:'留在螢幕上，請警衛來認。',onPrimary:()=>decide(true),onSecondary:()=>decide(false)});
  return true;
}

// The assisted route still requires the same evidence and decisions. Only their
// source changes. The entry zone is also used before loading a saved game.
const relays={
  LI_RETURN_DUTY_0033:[
    ['DUTY_LOG','留在三樓，翻開 316 值班簿的轉接留言','晚班護理師留字','「你去查哨後，我一直坐在他旁邊。急診那條線我替你轉到這裡。別跑回四樓了。」'],
    ['316_PHONE','接聽轉到 316 的急診來電']
  ],

};

export function relayZone(step,evidence){
  if(!relays[step]||!evidence?.['promise:watch'])return;
  return 'first_campus_3f';
}

export function preparePromises(step,beats,evidence){
  const zoneId=relayZone(step,evidence);
  if(zoneId){
    relays[step].forEach(([id,prompt,speaker,text],i)=>{
      const beat=beats[i];
      beat.zoneId=zoneId;
      beat.spawn=zoneId==='first_campus_4f'?'m2_4f_duty_room':'m0_316_office';
      beat.promiseTarget=id==='room'?{dutyRoomEntry:true,prompt}:{id,prompt};
      beat.label=beat.review=prompt;
      if(text)beat.lines=[{speaker,text}];
    });
  }
  const bedside=answer(ward,evidence),keepsake=answer(patient,evidence),rescue=answer(relay,evidence);
  const before=(beat,speaker,text)=>beat.lines.unshift({speaker,text});
  if(step==='M6'&&bedside){
    before(beats[0],'電梯內',evidence['signal:409']
      ?'門縫下亮起一道細光，跟我照過 409 的角度一模一樣。光從我的腳下越過去，停在空無一人的角落。'
      :bedside==='watch'?'對講機裡是護理師的聲音。「我一直牽著他的手。你那邊要是聽見敲聲，別當成他。」':'電梯裡傳來約好的兩下。老先生明明還在四樓。門要開時，第三下從我腳底響起。');
  }
  if(step==='M7'&&keepsake){
    const key=beats.find(b=>b.flag==='B_PANEL_KEY');
    if(evidence['seat:keep'])before(key,'警衛','「你摸摸胸前口袋。小滿說，你拿的那張是她明天才要畫的。」');
    else if(evidence['seat:leave'])before(key,'警衛','「我拿下螢幕上那張票了。醫師，底下還有一張。你留了幾張？」');
    else before(key,'對講機',keepsake==='voice'?'「你替她錄的留言，每一台都在播。只有一台還能講話。」':'「小女孩把票還給我了。她說今晚畫的兔子，兩隻耳朵明明一樣長。」');
  }
  if(step==='M7'){
    const call=evidence['ward:desk'];
    if(call||evidence['ward:bed']){
      const bed=evidence['ward:bed']?.label||'408C';
      before(beats[0],'警衛',call?.label==='留線'
        ?'「你留著的那條線還接著。剛才 '+bed+' 那位先生，跟我一起聽到你走進大廳。」'
        :'「'+bed+' 請我轉告你，他聽到腳步聲了。可你一走，409 那頭還有一雙鞋在走。」');
    }
    const source=Object.keys(messages).find(key=>evidence['er:'+key]);
    if(source)before(beats[0],'警衛的聲音',messages[source]);
  }
  if(step==='B2'&&rescue)before(beats[0],'對講機',rescue==='upstairs'
    ?'「四樓到了。床邊有兩把椅子，床是空的。」電池指示燈熄了。桌上那支拔掉線的電話接著響了。'
    :'「我把外套披在小女孩身上了。你那邊要是看到有人穿我的制服……」通話斷了。玻璃上倒映出一截衣袖。');
  if(step==='M9'&&rescue)before(beats[0],'316 留言',rescue==='upstairs'
    ?'「我把他帶出來了。你的椅子還在門口。」電話那頭，老人輕輕敲了兩下。'
    :'「母女倆見到了。她說有張車票也要給你。」話筒裡傳來車門闔上的聲音。');
}

export function nightLetter(evidence){
  const rescue=answer(relay,evidence);
  if(!rescue)return '';
  if(rescue==='upstairs'&&!answer(ward,evidence))return '「老先生跟我下樓了。他叮嚀我，明天一定要讓你知道，今晚總算有第二個人聽見。」';
  if(rescue==='lobby'&&!answer(patient,evidence))return '「那孩子在大廳等了整晚。天亮以後，她終於聽見媽媽叫她的小名了。」';
  if(rescue==='upstairs'&&evidence['signal:409'])return '「你用燈照門的時候，他看見了。」警衛把一支小手電筒放到桌上。「停電以後他也這麼照。我跟著門縫底下那點光，才找到他。」';
  if(rescue==='upstairs')return answer(ward,evidence)==='watch'
    ?'「是我，晚班的。警衛沿著電話線找到我們了。老先生躲在床底下，手裡一直抓著我的袖口。天亮了，他說那把椅子還要留給你。」'
    :'「我是警衛。他只肯敲兩下，誰叫都不肯出來。我照著敲了兩下，他才伸出手。你們的暗號，今晚救了一個人。」';
  if(evidence['seat:keep'])return '「媽媽跟我搭上第一班車了。謝謝你把票送來。」我摸了摸口袋。那張短耳兔的票還在，靠窗的座位多了一個人。';
  if(evidence['seat:leave'])return '「警衛叔叔陪我等到媽媽了。」監控室的螢幕上貼著兩張短耳兔車票。兩張都打了孔，只有一張有下車的章。';
  return answer(patient,evidence)==='voice'
    ?'「媽媽說末班車先走，我沒走。警衛叔叔帶我去找她。她說明早一起搭第一班。」錄音末尾，是兩個人靠在一起的呼吸聲。'
    :'「謝謝你把票送回來。警衛叔叔帶我找到媽媽了。」留言簿裡夾著兩張票，一張畫著短耳兔，一張的日期是明天。';
}
