// A single missing transfer pieced together in any order. These are journal
// entries, never permissions, time changes, or prerequisites for story beats.
export const porterStops={
 first_campus_3f:{at:[8,0],name:'多出來的交班單',
   opening:'「行政室印了兩張一樣的單子，叫我把一張塞進枕頭底下。」',
   ask:'另一張呢？',reply:'「另一張要病人簽收。你看，枕頭底下那張已經簽好了。」'},
 first_campus_4f:{at:[0,-12],name:'床底的第三聲',
   opening:'「幫我聽一下。過這道縫，前輪一下，後輪一下。」他把煞車踩死。床底又響了一聲。',
   ask:'問他有沒有看過床底',reply:'「看過一次。那人跟我穿一樣的制服。連胸牌上掉的那角都一樣。」'},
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
   opening:'「人偶沒脈搏。替它剪手環的時候，我的兩根手指卻跟著跳。」',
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
export function porterAccount(e){
 const count=Object.keys(porterStops).filter(zone=>heard(e,zone)).length;
 return count>=2?'推床員的口供有一個共同點。每次有人把床寫成空的，總有一樣東西跟著他回來。':'';
}
export function talkToPorter(zone,manager,ui,next){
 const stop=porterStops[zone],id='porter:'+zone,e=manager.runSave.evidence;
 if(heard(e,zone)&&next){
   ui.onTerminalClose();
   ui.showSubtitle('夜班推床員','「這趟我自己推，你去忙。」　'+next,4800);
   return;
 }
 ui.openStoryChoice({title:'夜班推床員　／　'+stop.name,conversation:true,
   body:stop.opening,primaryText:heard(e,zone)?'再聽一遍證詞':stop.ask,secondaryText:'先回去值班',
   onPrimary:()=>{
     if(!heard(e,zone))manager.recordEvidence({id,category:'route',milestone:manager.currentRouteStep,visibleText:stop.name+'　'+stop.reply});
     const lines=[{speaker:'夜班推床員',text:stop.reply}];
     if(porterAccount(e))lines.push({speaker:'內心',text:porterAccount(e)});
     ui.showDialogue(lines,()=>ui.onTerminalClose());
   },
   onSecondary:()=>ui.onTerminalClose()
 });
}
