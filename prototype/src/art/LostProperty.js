import {addModel} from './NightFurnishings.js';

// The inventory tag is public. The slip tucked behind it is read on inspection.
export const lostProperty={
  first_campus_1f:['幼童保溫瓶','掛號大廳 ｜ 02 號窗口','杯蓋內側刻了 017。瓶子裡的水還燙，底下壓著一張已經褪色的領回單。','小朋友口述：「媽媽下班會來接我。她叫我的時候，一聲長，一聲短。不是那個聲音，我不能跟他走。」'],
  first_campus_2f:['手圈底紙','急診檢傷台','撕掉手圈後，底紙還留著針式印表機的壓痕。舉到燈下，能看見 0217。','「紅頭存根留在檢傷櫃台印表機前，轉送聯跟床走。」有人把「床」改成「人」，筆尖刺穿了紙。'],
  first_campus_3f:['磨損名牌','316 總醫師辦公室','姓名被反覆刮過。背面刻著「夜班備鑰」，穿繩的地方卡著一小片綠色琺瑯。','歸還處：走過 316，沿窗走到東廊盡頭。山景畫旁的查哨箱掛鑰匙，對面無門牌房間才是文史館封存室。公開展覽請上八樓。'],
  first_campus_4f:['呼叫線','408C 床頭','斷線處用白膠布纏了三圈。護士的測試紀錄寫著「拔掉之後，走廊燈仍然亮」。','聽見敲擊先看看床上的人。別只顧著按掉護理站的燈。上一次，我們替空床回了話。'],
  first_campus_8f:['剪口底片','院史展 ｜ 團隊合照','底片套標了三十六格，裡面卻只有三十五格。斷口筆直，剪刀在最後一毫米停了一下。','送洗單上有人問：「如果醫師也在照片裡，按快門的是誰？」背面留著文史管理員值班的時間。'],
  second_campus_1f:['雨傘名條','夜間警衛台','雨傘已領回，只有拆下來的名條還在。領物人把「504B」寫在姓名欄。','警衛附記：「我問她外面下雨嗎。她笑了，說這句話只有她女兒會問。」'],
  second_campus_2f:['錄影帶','202 監控室','標籤上寫「即時」，塑膠殼內的帶子早就捲斷了。','交班註記：「牆上六格都是昨天。要看病人現在怎樣，去桌上的席位 01。兩條分機一起亮，記得先問暗號。」'],
  second_campus_5f:['紙船','504 病房外活動區','船底摺著一截轉送聯。紙面壓著兩枚完成章，紅印只差了半個指甲。','「我還躺在 B 床，他們卻說我已經到了。請你先問我一句話。只有我答得出來。」'],
  second_campus_4f_story:['空白床卡','四樓病房','卡面覆蓋過兩次。舊的床號透了出來，尾碼是 C。','夜班備忘：「覆寫床號不會讓病人換床。去床邊核對。」'],
  second_campus_std:['陪病證','病房護理站','刮開「已離院」的貼紙，下面寫著「仍在等候」。','背面有小孩的字：「請再叫一次號碼。」'],
  phantom_6f:['示範手環','臨床技能中心','示範用手環不應該有名字。這一條卻刻著「安妮」，扣環裡還夾著一根頭髮。','器材清冊：「歸還時，請照原來的姿勢放回。」原來的姿勢那一欄畫了一把空椅子。'],
  b1_dispatch_hub:['車次聯','救護車調度室','092、093、094。每次收車都清點過器材，偏偏沒有人數。','「回程有沒有載人？」司機的回答蓋在複寫紙下方：「你要我照白板填，還是照後照鏡裡看到的填？」'],
  b2_archive:['領回存根','封存層入口','所有失物都已領回。代領人那一欄，每一行的筆跡都和我一樣。','最後一格還空著。欄名不是物品名稱，是「本人姓名」。']
};

export function mountLostProperty(zone,root,id,printed,face){
  const [item,place,...pages]=lostProperty[id];
  const box=addModel(root,'lost-property-lockbox',s=>{
    s.rounded(0,0,0,1.12,.79,.16,.025,0x34524d);
    s.box(0,0,.084,1.04,.714,.024,0x1e302e);
    for(const x of [-.46,.46])for(const y of [-.307,.307])s.ring(x,y,.099,.013,.005,0xb49054);
    for(const x of [-.34,0,.34]){
      s.box(x,-.208,.15,.31,.162,.12,0x786045);
      s.box(x,-.131,.15,.32,.014,.132,0xb39467);
      s.box(x,-.008,.121,.263,.24,.033,x===0?0xdfca95:0xb0a78b);
      for(let n=0;n<3;n++)s.box(x,.06-n*.039,.14,.19-n*.024,.009,.005,0x6b614d);
      s.box(x,-.211,.215,.104,.018,.025,0xcca663);
    }
    s.box(0,-.034,.15,.071,.2,.015,0x9b3522);
  });
  box.name='LostProperty';
  if(id==='b2_archive'){box.position.set(4.76,1.54,.7);box.rotation.y=-Math.PI/2;}
  else if(id==='b1_dispatch_hub'){box.position.set(2.19,1.54,.055);box.rotation.y=Math.PI;}
  else if(id==='phantom_6f'){box.position.set(-2.68,1.54,1.76);box.rotation.y=Math.PI;}
  else box.position.set(id==='second_campus_2f'?3.06:-3.25,1.62,-3.79);
  face(box,printed(512,96,c=>{
    c.fillStyle='#e3d7ae';c.fillRect(0,0,512,96);
    c.fillStyle='#7a3528';c.font='bold 38px serif';c.fillText('失物暫存',18,62);
    c.fillStyle='#263c39';c.font='bold 44px serif';c.fillText(item,213,64,286);
  }),.96,.18,0,.218,.098);
  box.userData={interactable:true,id:'FOUND_ITEM_'+id,type:'archive_document',label:'檢查失物匣裡的'+item,documentTitle:item+'　／　'+place,pages};
  zone.interactables.push(box);
}
