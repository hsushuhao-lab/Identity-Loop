const places={
  west:'白袍的胸袋裡有張洗衣單。翻過來，背面竟是藍色的複寫聯。',
  east:'折好的外套裡藏著一只公文袋。袋口繡著「下次換你保管」。',
  er:'備品箱裡有一本退料簿，每一頁都被撕走了。只有封底還黏著一聯。',
  W1:'夜巡簿的牛皮紙包書套裡，多藏了一張薄紙。',
  W2:'圖冊缺掉的那幾頁被拿來包住一張複寫聯。',
  E1:'黑色相紙袋很厚。袋底有道用指甲挑開的縫。',
  E2:'交班簿背後還有一片夾板。靠牆的那面用膠帶貼著一張紙。'
};
const marginalia={
  west:'洗衣單上有兩只袖口的尺寸，一大一小。「小的那件別洗，她說要留著媽媽的味道。」',
  east:'外套裡有一排鬆掉的線頭。有人拆走了名字，把繡線一針一針縫進了口袋裡。',
  er:'退料原因只有五個字。「人還在用。」下面被劃掉的物品，是一條手環。',
  W1:'封面寫著「夜巡兩人」。兩個簽名的最後一筆連在一起，中間沒有抬過筆。',
  W2:'有人在圖冊上畫了回家的路。線從一樓大門出去，折回了病房裡。',
  E1:'相紙袋裡還有一小截底片。舉到光下，拍照的人用手遮住了自己的臉。',
  E2:'夾板後面有三行不同的字，都是同一句話。「我來交班，讓他先走。」'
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
  const id=item.id.slice('cabinet:'.length);
  const place=places[id];
  if(e[item.id])return e[item.id].visibleText;
  const note=e['copy:original']?marginalia[id]:place+' '+name+'。'+clue+' 這張可以不具名核對。';
  manager.recordEvidence({id:item.id,category:'route',milestone:manager.currentRouteStep,visibleText:note});
  if(e['copy:original'])return note;
  manager.recordEvidence({id:'copy:original',category:'route',milestone:manager.currentRouteStep,visibleText:name+'｜'+clue});
  return note;
}
export function copyReply(role,e){
  if(!e['copy:original'])return null;
  const [name,,reply,epilogue]=copies[role];
  return {name,reply,epilogue};
}
