import * as THREE from 'three';
import {hangPainting} from '../../art/GalleryPainting.js';
import {solid} from '../../art/ArtDetails.js';
import {addModel} from '../../art/NightFurnishings.js';
import {face,printed} from '../../art/LiftLanding.js';

const notes={
  first_campus_1f:['志工的點名簿','今夜最後一個孩子不肯離開。她堅持媽媽還沒叫她。','我替她按過兩次叫號。長音在前，短音在後。她只抬頭看了第二號窗口，說：「你學得很像。」'],
  first_campus_2f:['急診送檢袋','送檢袋裡沒有檢體，只有被孩子捏扁的一截手圈。「0217」的七，最後往回勾。','我也這樣寫七。去檢傷櫃台看紅頭存根，別看印出來的姓名，看改過的那一筆。'],
  first_campus_3f:['備鑰借用簿','我去東廊山景畫旁還鑰匙。警衛翻了半天，說：「你兩分鐘前才還過，怎麼又有一把？」','名冊裡兩行一樣的簽名。只有第一行壓到了下一張紙。第二行是後來描的。'],
  first_campus_4f:['巡房夾頁','護理站叫我拆掉 408C 的呼叫線。我一剪斷，候診椅下面就傳來兩下敲擊。','巡房紀錄旁夾著一封退回的信。「妳兒子沒有自己離開。我在家屬室那張剪報上認得他。」'],
  first_campus_8f:['攝影交接袋','印樣上，一隻手把病人扶下床。是白袍袖口那顆黑扣子讓我認出他。','那格底片被剪走了。借相機的人在背面寫：「問二院五樓的許阿福。他還記得我用哪隻手扶人。」'],
  second_campus_1f:['門房的雨天紀錄','傘架只少一把傘，地上的水印卻分成兩路。一路出了大門，一路上了五樓。','大門外那雙鞋走到屋簷就沒了。五樓來電：「有人把傘放在 504 門口，上面寫著已出院。」'],
  second_campus_2f:['值勤交接磁帶','左聲道有人說「病人已轉出」。右聲道還有病人按鈴的聲音。兩邊的鐘都報同一個整點。','201 值勤照裡的鐘快了七分鐘。去隔壁 202 的席位 01 看即時回放，別用那面螢幕牆對時。'],
  second_campus_5f:['紙船的另一半','撐開來才發現是兩層紙。外層印著「完成」，裡面寫「別讓第二個醫師帶走我」。','504B 留言：「等你問我外面下雨嗎，我才敢回答。把我說的記好，等一下會有別人代我接電話。」'],
  second_campus_4f_story:['借床簽收聯','兩張床卡共用一個床號。交班的人沒去看床，抄完就下樓了。','同一支鉛筆在頁腳寫了兩遍：「我去過。」'],
  second_campus_std:['陪病人留言','志工剪下陪病證的右下角，把它塞進門縫。','「他來過的話，這張紙就會掉下來。」紙還在，角落已經磨透。']
};

// The paintings and their relief fallbacks share an evidence key and a title.
const works={
  first_campus_1f:['等你下班','小禾'],
  first_campus_2f:['腕上的月亮','阿辰'],
  first_campus_3f:['第三把鑰匙','木棉'],
  first_campus_4f:['沒有接上的線','小滿'],
  first_campus_8f:['缺席的那一格','阿青'],
  second_campus_1f:['兩把傘','雨生'],
  second_campus_2f:['左右聲道','子安'],
  second_campus_5f:['送你過河','阿福'],
  second_campus_std:['陪你到天亮','冬青'],
  second_campus_4f_story:['借來的床','白露']
};

function relief(s,id){
  const paper=0xd6c7a5,ink=0x293331,red=0xa14b3c,brass=0xb5955e,teal=0x48716c;
  s.rounded(0,0,-.057,1.05,.553,.154,.02,0x5c4434);
  s.box(0,0,.023,.998,.504,.01,ink);
  for(const x of [-.47,.47])for(const y of [-.224,.224])s.box(x,y,.031,.015,.015,.009,brass);
  if(id==='first_campus_1f'||id==='second_campus_5f'){
    const child=id==='first_campus_1f';
    s.box(0,0,.034,.799,.423,.009,child?paper:teal,-.025);
    if(child){
      for(const [x,h] of [[-.13,.19],[.13,.101]]){
        s.ring(x,h-.07,.044,.042,.006,teal);
        s.cloth([[x,h-.11],[x-.072,-.091],[x+.072,-.091]],.041,x<0?red:teal);
        for(const d of [-1,1])s.box(x+d*.036,-.124,.046,.013,.079,.013,teal,d*.28);
      }
      s.box(0,-.028,.046,.257,.014,.01,red,-.3);
      s.ring(.29,.112,.045,.046,.007,brass);
    }else{
      s.cloth([[-.19,-.042],[0,.168],[.19,-.042]],.04,paper);
      s.cloth([[-.35,.053],[.215,-.135],[-.219,-.135]],.062,0xbfa174);
      s.cloth([[.35,.053],[-.2,-.135],[.219,-.135]],.085,paper);
    }
  }else if(id==='first_campus_3f'||id==='second_campus_1f'){
    const keys=id==='first_campus_3f';
    for(const x of [-.28,0,.28]){
      s.box(x,.157,.042,.115,.052,.029,paper);
      s.box(x,.089,.068,.027,.027,.08,brass);
      if(!x)continue;
      s.ring(x,.057,.081,.043,.009,brass);
      s.box(x,-.085,.081,.019,.21,.018,brass);
      if(keys){
        s.box(x+.023,-.156,.081,.059,.041,.019,brass);
        s.box(x+.019,-.106,.081,.048,.019,.019,brass);
      }else s.cloth([[x-.073,.009],[x,-.194],[x+.073,.009]],.083,x<0?red:teal);
    }
  }else if(id==='first_campus_8f'){
    s.box(0,0,.035,.856,.371,.012,0x937951);
    for(const y of [-.153,.153])for(let n=-7;n<=7;n++)s.box(n*.055,y,.045,.029,.03,.01,ink);
    for(const x of [-.3,-.1,.1,.3]){
      s.box(x,0,.047,.179,.228,.012,x===.1?ink:0xb7b69f);
      if(x===.1)continue;
      s.box(x,-.042,.058,.113,.136,.014,teal);
      s.ring(x,.053,.059,.028,.013,teal);
    }
  }else if(id==='second_campus_2f'){
    s.rounded(0,0,.051,.685,.4,.053,.024,0x776555);
    s.box(0,.028,.08,.581,.211,.014,paper);
    s.box(0,.028,.09,.246,.062,.009,ink);
    for(const x of [-.177,.177]){
      s.ring(x,.028,.097,.056,.018,ink);
      s.ring(x,.028,.099,.032,.007,brass);
    }
    s.box(0,-.136,.088,.397,.054,.024,ink);
  }else{
    // Paired patient cards and the cut lead on the ward call station.
    for(const x of [-.302,-.086]){
      s.box(x,0,.037,.184,.336,.015,paper);
      s.box(x,.106,.047,.185,.062,.01,red);
      for(let i=0;i<4;i++)s.box(x,.025-.038*i,.047,.132,.009,.008,teal);
      s.box(x,.165,.06,.069,.039,.068,brass);
    }
    if(id==='first_campus_2f'){
      for(const x of [.14,.279])s.ring(x,0,.055,.091,.026,paper);
      s.box(.23,.07,.082,.123,.054,.012,red,-.1);
    }else{
      s.rounded(.23,.064,.073,.19,.202,.09,.019,paper);
      s.ring(.23,.064,.122,.047,.019,red);
      s.box(.23,-.078,.071,.015,.089,.016,paper);
      s.box(.23,-.194,.051,.06,.035,.051,brass);
      s.box(.23,-.168,.071,.013,.054,.016,paper);
    }
  }
}

function galleryBench(s){
  for(const x of [-.57,.57]){
    s.box(x,.215,.32,.06,.43,.43,0x293331);
    s.box(x,.03,.32,.12,.06,.5,0x293331);
  }
  for(let i=0;i<5;i++)s.rounded(0,.45,.11+i*.108,1.48,.075,.098,.012,0x916648);
}

export function buildNightNoteBay(zone,id,local){
  const first=id.startsWith('first');
  const bay=new THREE.Group();bay.name='NightNoteBay';
  if(first)bay.position.set(7.78,0,id==='first_campus_2f'?1:0);
  else bay.position.set(-5,0,3.78);
  bay.rotation.y=first?-Math.PI/2:Math.PI;
  local.zoneGroup.add(bay);
  const floor=zone.floor||id.match(/_(\d)f/)?.[1]||5,m=zone.gf.materials;
  const [name,artist]=works[id],medium='油彩與粉蠟筆';
  const bench=addModel(bay,'gallery-bench',galleryBench);
  bench.name='GalleryBench';
  bench.position.x=1.43;
  bay.updateMatrixWorld(true);
  local.colliders.push(new THREE.Box3().setFromObject(bench));

  const art=addModel(bay,'night-relief-'+id,s=>relief(s,id));
  art.name='PatientRelief';
  art.position.set(1.43,1.57,.052);
  art.scale.set(1.65,1.65,1);
  solid(bay,m.wallDark,[.93,2.435,-.05],[2.84,.441,.17]);
  face(bay,printed(896,128,c=>{
    c.fillStyle='#213b3b';c.fillRect(0,0,896,128);c.fillStyle='#d8ad6d';
    c.fillRect(20,16,7,96);
    c.font='bold 54px serif';c.fillText('病友畫廊',58,81);
    c.font='32px sans-serif';c.fillText('青嶺  /  '+floor+'F     NIGHT GALLERY',364,75);
  }),2.8,.4,.93,2.435,.039);
  // Preserve evidence keys across saves. The artwork and its label open the same account.
  const [title,...pages]=notes[id];
  const label=solid(bay,m.doorWood,[0,1.49,-.037],[.72,.81,.154]);
  label.userData={interactable:true,id:'NIGHT_NOTE_'+id,type:'archive_document',label:'讀作品題記《'+name+'》',
    documentTitle:floor+'F 病友畫廊　／　《'+name+'》・'+title,
    pages:[artist+'　・　'+medium+'　／　'+title+'\n\n'+pages[0],pages[1]]};
  label.attach(art);
  hangPainting(label,art,id);
  zone.interactables.push(label);
  face(label,printed(360,406,c=>{
    c.fillStyle='#ebe1c9';c.fillRect(0,0,360,406);c.fillStyle='#864130';
    c.font='bold 25px sans-serif';c.fillText('病友聯展     /     '+floor+'F',24,53);
    c.fillRect(24,76,312,3);c.fillStyle='#213b3b';
    c.font='bold 43px serif';c.fillText(name,24,149,312);
    c.font='28px sans-serif';c.fillText(artist+'  ・  '+medium,24,206,312);
    c.font='24px serif';c.fillText('「'+pages[0].slice(0,10)+'…」',24,275,312);
    c.fillStyle='#864130';c.fillText('閱讀題記   →',24,363);
  }),.69,.78,0,0,.079);
}
