// The reply travels with the current run. Never infer it from another night's journal.
const cases={
  CHEN_2F_HANDOFF_RECEIPT:{
    body:'護理師把存根推過來。1998-ER-0217，待交接。另一張醫囑卻蓋著「完成」。\n「等一下。你要在這裡問，還是要我打上去？」',
    next:'CHEN_4F_DESTINATION_CHECK',
    paths:[
      {id:'carbon',ask:'先別打。這個簽名是誰的？',
        reply:'「小聲點。那格是空的。你摸摸背面……有人墊著這張紙，簽了好幾遍。去看看 409 的封條。」',
        cue:'paper',speaker:'現場',later:'門封底下露出一角藍色複寫紙。我把存根覆上去。凹痕一筆一筆接起來，寫的是「還在路上」。'},
      {id:'brake',ask:'現在打給四樓，先攔下推床。',
        reply:'「喂？幫我攔一下……什麼叫你已經攔過一次了？」她按住話筒。「上樓先去護理站。她還在線上。」',
        cue:'wheel',speaker:'晚班護理師',later:'「你聽，這是剛才那通電話的錄音。輪子停了以後，還有一台。我只攔到空床。你去看看 409。」'}
    ]
  },
  ZHANG_2F_PRESENCE_CHECK:{
    body:'「上次床邊評估，我跟你都在。可到了 00:33，整排床都是空的。」護理師慢慢摺起查床表。「四樓那位老先生一直問，你還會不會去。」',
    next:'ZHANG_4F_WITNESS_RETURN',
    paths:[
      {id:'listen',ask:'告訴他我會去。先別替他回答。',
        reply:'「好。他有點重聽。你坐他左邊，他才看得見你的嘴。」',
        cue:'knock',speaker:'408C 老先生',later:'「我坐過來一點給你留了位子。你聽，先別說話。它每次都等我閉上嘴，才肯敲。」'},
      {id:'paper',ask:'能請他把聽見的畫下來嗎？',
        reply:'「他不肯拿筆。我拿張軟紙給他，讓他用指甲按。」',
        cue:'paper',speaker:'408C 老先生',later:'「你要的紙。我按了四個洞，又按了九個。你把它翻過來……背面那一排，是誰從另一頭按的？」'}
    ]
  },
  ZHOU_2F_WARNING_READBACK:{
    body:'「409 封閉，不能憑預填單送人。這句我收到兩次。」護理師把聽筒擱在肩上。「另一次，你怎麼一句話都沒說？」',
    next:'ZHOU_2117_RETURN',
    paths:[
      {id:'negative',ask:'把來電時間寫在我照片背面。',
        reply:'「借我支筆。奇怪，背面已經有我的字了。拿去對三樓的查哨板吧。」',
        cue:'shutter',speaker:'現場',later:'快門在背後響了一下。查哨板上多了一張相片，拍的是我低頭看照片背面的樣子。'},
      {id:'hold',ask:'別掛第二通。讓我聽聽背景。',
        reply:'「好，我把分機轉到三樓。你先上去。我會一直拿著，不會掛。」',
        cue:'line',speaker:'三樓廣播',later:'「你到了嗎？」急診護理師的聲音從查哨板上方傳出來。隔了一拍，喇叭裡的我答了「到了」。'}
    ]
  },
  LI_ER_0033:{
    body:'「00:33 跳出掛號，床是空的。分機那邊卻有人說，他等很久了。」護理師拿著那張沒有名字的掛號聯。',
    next:'LI_316_ARCHIVE',
    paths:[
      {id:'extension',ask:'把來電轉給我，回 316 接。',
        reply:'「那你得走快一點。他說他就在你桌子底下。」',
        cue:'knock',speaker:'現場',later:'我接起轉來的分機。桌下有人用指節敲了兩下。聽筒裡也響了兩下，近得像敲在我的牙齒上。'},
      {id:'cut',ask:'請把線拔掉。我不想讓他聽見。',
        reply:'「我拔了。你看，插頭在我手上……你聽得到他在笑嗎？」',
        cue:'line',speaker:'現場',later:'「線拔掉了嗎？」話筒裡是我剛才在急診的聲音。雜訊把最後一個字拖長，另一個分機接了進來。'}
    ]
  }
};

function previousAnswer(item,evidence){
  return item.paths.find(path=>evidence['er:'+path.id]);
}

export function askAtEmergency(step,manager,ui,proceed){
  const item=cases[step];
  if(!item)return false;
  const saved=previousAnswer(item,manager.runSave.evidence);
  if(saved){
    ui.showDialogue([{speaker:'值班醫師',text:saved.ask},{speaker:'急診護理師',text:saved.reply}],proceed);
    return true;
  }
  const choose=path=>{
    manager.recordEvidence({id:'er:'+path.id,category:'route',milestone:step,
      visibleText:'急診問話｜'+path.ask+' '+path.reply});
    ui.showDialogue([{speaker:'急診護理師',text:path.reply}],proceed);
  };
  const [a,b]=item.paths;
  ui.openStoryChoice({title:'急診護理師　／　你怎麼回答？',body:item.body,conversation:true,
    primaryText:a.ask,secondaryText:b.ask,onPrimary:()=>choose(a),onSecondary:()=>choose(b)});
  return true;
}

export function applyEmergencyReply(step,beats,evidence){
  const item=Object.values(cases).find(c=>c.next===step);
  if(!item)return;
  const path=previousAnswer(item,evidence);
  if(!path)return;
  const beat=beats[step==='LI_316_ARCHIVE'?1:0];
  if(path.id==='brake'){
    beat.erTarget={id:'IDENTITY_4F_NURSE_STATION',prompt:'先到四樓護理站，聽攔床的電話錄音'};
    beat.label=beat.review='四樓護理站查接收紀錄';
    beat.lines=[{speaker:'晚班護理師',text:'「沒有接收人。就連車也沒有登記進來。那我當時拉住的是什麼？」'}];
    beats[1].erTarget={id:'BED33_409_SEALED',prompt:'到 409 門外，核對推床能否抵達'};
    beats[1].label=beats[1].review='核對 409 的門封與推床去向';
    beats[1].lines=[{speaker:'現場',text:'兩道輪印停在 409 門口。封條完好，灰塵裡只有來的路。'}];
  }
  beat.erCue=path.cue;
  beat.lines.unshift({speaker:path.speaker,text:path.later});
}
