// Each answer is an ordinary piece of run evidence, never a cross-run unlock.
const ward={
  title:'408C　／　留一盞燈',
  body:'老先生伸手攥住我的衣角。「上回我說隔壁有人，他們把我的床推到走廊。今晚你走了，誰肯替我聽？」',
  choices:[
    ['watch','我請晚班護理師留下。以後用分機聯絡。','晚班護理師','「我把椅子搬過來。你不用每一層都跑，我有消息就轉給你。看見門縫的燈暗下來，就知道我也聽到了。」'],
    ['secret','我替你保密。敲兩下，我就知道是你。','408C 老先生','「那我只敲兩下。你記好，要是多了一下，千萬別應。別把這件事寫到床頭去。」']
  ]
};
const patient={
  title:'504B　／　家屬聯絡欄',
  body:'她把一張捏得發軟的車票塞給我。「我女兒在樓下。要是她看見空床，又要以為我丟下她了。」',
  choices:[
    ['voice','借用床頭分機。妳親口留句話給她。','504B 病人','「小滿，末班車先走，媽明早回去。」她沒放下話筒。「剛才那一句，怎麼有人跟我一起講？」'],
    ['ticket','我把車票交給警衛，請她在樓下等。','504B 病人','「票背面有個小兔子。她畫的，一邊耳朵短一截。」她鬆了手，掌心還留著兩個黑色的圓點。']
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
  const item=beat.label==='408C 確認'?ward:beat.label==='504B 胸痛評估'?patient:beat.flag==='B_PANEL_KEY'?relay:null;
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
  ui.openStoryChoice({title:item.title,body,conversation:true,primaryText:a[1],secondaryText:b[1],
    onPrimary:()=>choose(a),onSecondary:()=>choose(b)});
  return true;
}

// The assisted route still requires the same evidence and decisions. Only their
// source changes. The entry zone is also used before loading a saved game.
const relays={
  ZHANG_2F_PRESENCE_CHECK:[
    ['316_PHONE','用 316 分機接通急診，核對兩次查床','晚班護理師','「我還坐在他床邊。你聽，急診已經接進來了。」'],
    ['316_LEGACY_TERMINAL','在 316 舊終端分列兩次現場紀錄','內心','桌邊送來的查床傳真只有一頁。紙薄得能透出我的手指。兩次查床，只有一次看見了人。']
  ],
  LI_RETURN_DUTY_0033:[
    ['DUTY_LOG','留在三樓，翻開 316 值班簿的轉接留言','晚班護理師留字','「你去查哨後，我一直坐在他旁邊。急診那條線我替你轉到這裡。別跑回四樓了。」'],
    ['316_PHONE','接聽轉到 316 的急診來電']
  ],
  ZHOU_1F_WARNING_CALL:[
    ['DUTY_LOG','在 316 值班簿旁攤開黃色便條','警衛的留言','「護理師叫我把照片傳給你。收到就從那裡打去急診，別再跑下來。照片裡的人一直往電梯走。」'],
    ['316_PHONE','用 316 分機把警告直接送到急診']
  ],
  CHEN_3F_ROUTE_RECONCILE:[
    ['room','留在四樓，進值班室取三樓傳來的收件聯','晚班護理師','「查哨板的收件聯傳過來了。你看清楚，簽收章的時間比送出還早。那時推床根本沒離開急診。」'],
    ['4F_DUTY_PHONE','接通值班室電話，向 316 回報轉送次序','值班醫師','「我把一樓出入簿、急診存根、四樓門封跟收件聯逐一念給你。先別掛，你再把收件時間讀一次。」']
  ]
};

export function relayZone(step,evidence){
  if(!relays[step]||!evidence?.['promise:watch'])return;
  return step==='CHEN_3F_ROUTE_RECONCILE'?'first_campus_4f':'first_campus_3f';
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
      else if(step==='ZHOU_1F_WARNING_CALL')beat.lines[0]={speaker:'現場',text:'我按下 316 分機上的轉接鍵。樓下警衛的呼吸聲退到線路另一頭。'};
    });
  }
  const bedside=answer(ward,evidence),keepsake=answer(patient,evidence),rescue=answer(relay,evidence);
  const before=(beat,speaker,text)=>beat.lines.unshift({speaker,text});
  if(step==='M5'&&keepsake){
    const cctv=beats.find(b=>b.label==='監視器室回放');
    before(cctv,'監控室',keepsake==='voice'
      ?'監控沒有收音孔。喇叭卻傳來那句「末班車先走」。畫面裡，整排候車的人同時抬頭。'
      :'我託人送下樓的車票，正夾在監視器邊框。短耳朵的兔子轉了個身，兩隻眼睛朝著我。');
  }
  if(step==='M6'&&bedside){
    before(beats[0],'電梯內',evidence['signal:409']
      ?'門縫下亮起一道細光，跟我照過 409 的角度一模一樣。光從我的腳下越過去，停在空無一人的角落。'
      :bedside==='watch'?'對講機裡是護理師的聲音。「我一直牽著他的手。你那邊要是聽見敲聲，別當成他。」':'電梯裡傳來約好的兩下。老先生明明還在四樓。門要開時，第三下從我腳底響起。');
  }
  if(step==='M7'&&keepsake){
    const key=beats.find(b=>b.flag==='B_PANEL_KEY');
    before(key,'對講機',keepsake==='voice'?'「你替她錄的留言，每一台都在播。只有一台還能講話。」':'「小女孩把票還給我了。她說今晚畫的兔子，兩隻耳朵明明一樣長。」');
  }
  if(step==='M7'){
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
  return answer(patient,evidence)==='voice'
    ?'「媽媽說末班車先走，我沒走。警衛叔叔帶我去找她。她說明早一起搭第一班。」錄音末尾，是兩個人靠在一起的呼吸聲。'
    :'「謝謝你把票送回來。警衛叔叔帶我找到媽媽了。」留言簿裡夾著兩張票，一張畫著短耳兔，一張的日期是明天。';
}
