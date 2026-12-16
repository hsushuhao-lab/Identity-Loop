const places={
  west:'白袍的胸袋裡有張洗衣單。翻過來，背面竟是藍色的複寫聯。',
  east:'折好的外套裡藏著一只公文袋。袋口繡著「下次換你保管」。',
  er:'備品箱裡有一本退料簿，每一頁都被撕走了。只有封底還黏著一聯。',
  W1:'夜巡簿的牛皮紙包書套裡，多藏了一張薄紙。',
  W2:'圖冊缺掉的那幾頁被拿來包住一張複寫聯。',
  E1:'黑色相紙袋很厚。袋底有道用指甲挑開的縫。',
  E2:'交班簿背後還有一片夾板。靠牆的那面用膠帶貼著一張紙。'
};
const copies={
  LI:['交換機底單','02:16 的通話沒有掛斷。最底下三個字是「人在聽」。','錄音結束後又過了十七秒，許先生才在電話裡說完自己的名字。','總機把那十七秒接回錄音。我沒有替他回答。'],
  ZHANG:['手環重印聯','兩條不同姓氏的手環，重印時用了同一個流水號。','女兒把兩條手環併在一起。號碼對上了，她沒有再問我爸爸在哪裡。','許先生終於可以用原名出院。來接他的女兒還留著兩張住院證。'],
  ZHOU:['沖印收件聯','沖洗三十六格，只交還三十五格。最後一格的領件人簽了我的筆名。','暗房還留著那一格。相紙上，我正把手伸向鏡頭，像要擋住拍照的人。','照片放回院史館，攝影者那一欄照本人的意思，留白。'],
  CHEN:['094 洗車聯','那晚只洗了車門內側。清潔欄寫著「兩個人的掌印」。','我用指節敲了兩下。錄音裡的兩個人，一前一後答了我。','094 的回程紀錄補上兩個人。這回車門從裡面打開。']
};
export function inspectCopy(item,manager){
  const e=manager.runSave.evidence;
  const [name,clue]=copies[manager.currentIdentity];
  const place=places[item.id.slice(8)];
  if(!e[item.id])manager.recordEvidence({id:item.id,category:'route',milestone:manager.currentRouteStep,visibleText:place});
  if(e['copy:original'])return place+' 鉛筆寫著同一句話：「正本會換名字，背面不會。」';
  manager.recordEvidence({id:'copy:original',category:'route',milestone:manager.currentRouteStep,visibleText:name+'｜'+clue});
  return place+' '+name+'。'+clue+' 這張可以不具名核對。';
}
export function copyReply(role,e){
  if(!e['copy:original'])return null;
  const [name,,reply,epilogue]=copies[role];
  return {name,reply,epilogue};
}
