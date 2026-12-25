import {addModel} from './NightFurnishings.js';

// The inventory tag is public. The slip tucked behind it is read on inspection.
export const lostProperty={
  first_campus_1f:['幼童保溫瓶','掛號大廳 ｜ 02 號窗口','蓋子內側刻著 017。瓶子裡的水還是溫的，底下壓著一張領回單。','領回單背面有孩子的字：「爸爸在修東西，修好就來接我。他會吹口哨，一聲長，一聲短。」\n\n簽收欄寫著「值班醫師」，沒有名字。'],
  b1_dispatch_hub:['車次聯','救護車調度室','092、093、094，三張車次聯。每一張都清點過器材，沒有一張寫人數。','094 那一張的背面：「去程，車上一人。回程那一格不用填。車沒有開回來。」']
};

export function mountLostProperty(zone,root,id,printed,face){
  if(!lostProperty[id])return;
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
  if(id==='b1_dispatch_hub'){box.position.set(2.19,1.54,.055);box.rotation.y=Math.PI;}
  else box.position.set(-3.25,1.62,-3.79);
  face(box,printed(512,96,c=>{
    c.fillStyle='#e3d7ae';c.fillRect(0,0,512,96);
    c.fillStyle='#7a3528';c.font='bold 38px serif';c.fillText('失物暫存',18,62);
    c.fillStyle='#263c39';c.font='bold 44px serif';c.fillText(item,213,64,286);
  }),.96,.18,0,.218,.098);
  box.userData={interactable:true,id:'FOUND_ITEM_'+id,type:'archive_document',label:'看看失物匣裡的'+item,documentTitle:item+'　／　'+place,pages};
  zone.interactables.push(box);
}
