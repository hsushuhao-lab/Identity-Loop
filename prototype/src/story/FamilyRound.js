// Each discovery stands on its own. Older saves can have any subset of the
// three files, even a completed ward tape, before visiting the family.
const trail=[
 ['news','家屬室・翻看電話下的剪報'],
 ['cooler','配藥室・查看退藥盤'],
 ['lift','走廊盡頭・看停用貨梯的倒影'],
 ['bed404','404 A 床・聽病人敲杯'],
 ['home404','家屬室・把杯子帶給母親']
];
function nextStop(run){
 const e=run.evidence;
 if(run.runEnded||run.b2Entered||e['archive:verdict']||e['4b:home404'])return;
 const started=e['4b:family']||trail.some(([id])=>e['4b:'+id]);
 return started?trail.find(([id])=>!e['4b:'+id]):['family','家屬區・問問等候的母親'];
}
export function familyLead(run){
 return nextStop(run)?.[1];
}
export function familyDirection(run){
 const id=nextStop(run)?.[0];
 return {
   family:'從病房入口的第一道門進去，右轉直走到底，轉進家屬區，第一間是家屬室。',
   news:'家屬室最裡面有一臺電話，旁邊釘著撤稿剪報。',
   cooler:'沿著魚缸旁的走廊往停用貨梯走，第二間是配藥室。退藥盤在冰箱下方。',
   lift:'從配藥室出門左轉，沿綠線走到盡頭，找有封條的貨梯。',
   bed404:'從家屬區回護理站，經藥車旁玻璃門進病房區。走到最北排，左邊是 404，進門左前方是 A 床。',
   home404:'從護理站往電梯走。在兩道門之間左轉走到底，進入家屬區，找長椅旁的母親。'
 }[id];
}

export function familyScene(run,bed){
 const e=run.evidence,t=run.wardTape||{};
 const result=e[bed?'4b:bed404':'4b:home404'];
 const next=nextStop(run);
 const speaker=bed?'404 A 床病人':'碎花衫的母親';
 const replay=body=>({speaker,body,choices:[]});
 if(result)return replay(result.visibleText);
 if(!next)return replay('房裡很安靜。窗玻璃上，兩個人的手印還疊在一起。');
 if(bed)return {speaker,id:'bed404',
   body:(t.audio?'聽筒裡錄到的呼吸聲，跟他胸口起伏的節奏一樣。':'床頭卡寫著「已離院」。被子底下卻有呼吸。')+
     '\n青年睜開眼睛，左手在藍杯上敲了兩短一長。牆裡又回了一下。他盯著我身後，嘴唇無聲地動著。「媽，別接。」',
   choices:[
     ['把杯子倒扣，等他鬆手','404 A 床。杯底壓著一張小滿的便條。「第四聲是有人學他。別讓媽媽跟著走。」他用左手把杯子推給了我。'],
     ['朝牆裡回敲第四下','404 A 床。牆裡有人用我的聲音說「辦好了」。青年把杯子塞進我手裡，牆上卻留下了他整個人的影子。',true]
   ]};
 if(next[0]==='home404')return {speaker,id:'home404',
   body:(t.bag?'退藥袋裡那隻手的水印，到現在還留在杯口。':t.wrong?'貨梯裡的腳步一路跟到了家屬室。':'杯口碰到她的戒指，清脆地響了一聲。')+
     '\n「他還會用左手敲嗎？」她問。紅燈亮了，聽筒那頭說：「家屬簽個名就能接他走。」\n她翻到最後一頁。出院單底下，除了小滿的指印，什麼都沒有。',
   choices:[
     ['把杯把轉向左邊，讓她聽完，不代簽','她把手伸到杯把裡。兩短一長。這次沒有第四聲。「每晚都有人叫我來領一張紙。今天，總算有人讓我陪他坐一會兒。」小滿在守則末行畫了一張陪病椅。'],
     ['替她在空白處簽收','玻璃倒影裡，母親的椅子空了。複寫紙背面滲出我的字跡。「家屬一名，已隨病人離院。」玻璃裡，她還在拍門。',true]
   ]};
 if(e['4b:family'])return replay('「小滿說，綠衣放溫水，藍衣就扣閂、熄屏、低頭。她怕我認錯人，才把這些寫給下一班。」');
 return {speaker,id:'family',
   body:'「醫師，你也聽見了嗎？他們說我兒子昨天就出院了。可剛才，404 的紅燈又亮了。」\n她從碎花衫口袋裡拿出小滿的守則。「紅燈只錄音，不能回答。這條是寫給我看的。上次我應了一聲，貨梯就把一張空床送上來了。」',
   choices:[['聽她說完，接過小滿的便條','「電話底下有剪報。配藥室只拉外面的退藥盤。再去看貨梯的倒影，綠衣放溫水，藍衣就扣閂、熄屏、低頭。請替我看看，404 A 床還有人嗎？」']]};
}

export function recordFamily(manager,scene,choice){
 const e=manager.runSave.evidence;
 if(!choice||!scene.id||e['4b:'+scene.id])return false;
 const [,visibleText,broken]=choice;
 manager.recordEvidence({id:'4b:'+scene.id,category:broken?'route':'witness',milestone:manager.currentRouteStep,visibleText});
 return !!broken;
}
