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
  LI:['文具領用聯','16:36 借出紅筆一支，16:42 歸還。備註欄寫著，筆蓋未還。','紅筆只借出去六分鐘，還回來少一個筆蓋。六分鐘可以寫很多字。','文具室到現在還缺一個紅色的筆蓋。領用聯上那六分鐘，調查員用鉛筆框了起來。'],
  ZHANG:['藥局回傳聯','藥都領走了。開立人那一欄蓋著章，查無此人。','上面的字很小，他們拿放大鏡看了很久。','藥局翻出那一晚的領藥單。每一筆都有人來領，沒有一筆是系統開的。'],
  ZHOU:['暗房收件聯','底片一捲，三十六張。備註欄寫著，下班來拿。','袋子上寫著下班來拿。到現在還沒有人去拿。','暗房把那捲底片交給院史館。取件人那一欄，第一次有人照著上面的字去查。'],
  CHEN:['調度室留存聯','23:55 到院。車鑰匙應於十分鐘內歸還。旁邊有人打了勾，又劃掉。','車鑰匙說十分鐘就還。後來還鑰匙的，是別人。','094 的鑰匙換了一塊新吊牌。歸還時間那一格，調度室照實寫，天亮。']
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
