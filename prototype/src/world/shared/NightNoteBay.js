import * as THREE from 'three';
import {solid} from '../../art/ArtDetails.js';
import {addModel} from '../../art/NightFurnishings.js';
import {face,printed} from '../../art/LiftLanding.js';

const notes={
  first_campus_1f:['志工的點名簿','今夜最後一個孩子不肯離開。她堅持媽媽還沒叫她。','我替她按過兩次叫號。長音在前，短音在後。她只抬頭看了第二號窗口，說：「你學得很像。」'],
  first_campus_2f:['急診送檢袋','送檢袋裡沒有檢體，只有被孩子捏扁的一截手圈。「0217」的七，最後往回勾。','我也這樣寫七。去檢傷櫃台看紅頭存根，別看印出來的姓名，看改過的那一筆。'],
  first_campus_3f:['備鑰借用簿','我去東廊山景畫旁還鑰匙。警衛翻了半天，說：「你兩分鐘前才還過，怎麼又有一把？」','名冊裡兩行一樣的簽名。只有第一行壓到了下一張紙。第二行是後來描的。'],
  first_campus_4f:['巡房夾頁','護理站叫我拆掉 408C 的呼叫線。我一剪斷，候診椅下面就傳來兩下敲擊。','巡房紀錄旁夾著一封退回的信。「妳兒子沒有自己離開。我在留件處那張剪報上認得他。」'],
  first_campus_8f:['攝影交接袋','印樣上，一隻手把病人扶下床。是白袍袖口那顆黑扣子讓我認出他。','那格底片被剪走了。借相機的人在背面寫：「問二院五樓的許阿福。他還記得我用哪隻手扶人。」'],
  second_campus_1f:['門房的雨天紀錄','傘架只少一把傘，地上的水印卻分成兩路。一路出了大門，一路上了五樓。','大門外那雙鞋走到屋簷就沒了。五樓來電：「有人把傘放在 504 門口，上面寫著已出院。」'],
  second_campus_2f:['值勤交接磁帶','左聲道有人說「病人已轉出」。右聲道還有病人按鈴的聲音。兩邊的鐘都報同一個整點。','201 值勤照裡的鐘快了七分鐘。去隔壁 202 的席位 01 看即時回放，別用那面螢幕牆對時。'],
  second_campus_5f:['紙船的另一半','撐開來才發現是兩層紙。外層印著「完成」，裡面寫「別讓第二個醫師帶走我」。','504B 留言：「等你問我外面下雨嗎，我才敢回答。把我說的記好，等一下會有別人代我接電話。」'],
  second_campus_4f_story:['借床簽收聯','兩張床卡共用一個床號。交班的人沒去看床，抄完就下樓了。','同一支鉛筆在頁腳寫了兩遍：「我去過。」'],
  second_campus_std:['陪病人留言','志工剪下陪病證的右下角，把它塞進門縫。','「他來過的話，這張紙就會掉下來。」紙還在，角落已經磨透。']
};

const areas={
  first_campus_1f:'兒童等候',first_campus_2f:'急診分流',first_campus_3f:'病歷歸檔',
  first_campus_4f:'陪病等候',first_campus_8f:'底片沖印',second_campus_1f:'雨具寄存',
  second_campus_2f:'值勤器材',second_campus_5f:'家屬休息',second_campus_std:'陪病等候',second_campus_4f_story:'借床登記'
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

function furniture(s,id){
  const ink=0x2b3938,oak=0x76523b,brass=0xb5955e,linen=0xccc7ae,steel=0x767f78;
  const child=id==='first_campus_1f',ward=['first_campus_4f','second_campus_5f','second_campus_std'].includes(id);
  if(child||ward){
    const height=child?.33:.46;
    const fabric=child?0xb08b4d:id==='second_campus_5f'?0x6c4742:0x406663;
    for(const x of [-.64,.64])for(const z of [.095,.555])s.box(x,height/2,z,.059,height,.059,oak);
    s.box(0,height-.05,.325,1.45,.098,.58,oak);
    for(const x of [-.36,.36]){
      s.rounded(x,height+.059,.325,.713,.118,.575,.041,fabric);
      s.rounded(x,height+.32,.08,.712,.51,.133,.04,fabric,-.09);
      for(const u of [-.186,.186])s.box(x+u,height+.35,.148,.024,.024,.014,brass);
    }
    if(child){
      for(const [x,h,c] of [[-.42,.18,0x98433b],[-.28,.13,linen],[-.14,.18,0x47716b]])
        s.box(x,height+.118+h/2,.34,.13,h,.13,c);
      s.box(-.28,height+.343,.34,.414,.09,.126,0x446166);
    }else{
      for(let i=0;i<3;i++)s.rounded(.35,height+.157+i*.078,.37,.43,.078,.32,.027,i===1?0x8c9f92:linen);
      s.box(.35,height+.235,.533,.115,.044,.009,0x455c58);
    }
  }else if(id==='second_campus_1f'){
    for(const x of [-.59,.59])for(const z of [.08,.5])s.box(x,.362,z,.045,.724,.045,brass);
    s.box(0,.055,.29,1.27,.074,.49,ink);
    for(const z of [.08,.5])s.box(0,.699,z,1.27,.055,.048,steel);
    for(const x of [-.46,-.23,.23,.46]){
      s.cylinder(x,.429,.29,.087,.018,.674,x<0?0x493b42:0x455e59);
      s.cylinder(x,.832,.29,.012,.012,.132,brass);
      s.ring(x+.058,.896,.29,.058,.012,oak);
    }
  }else{
    const er=id==='first_campus_2f',film=id==='first_campus_8f',audio=id==='second_campus_2f';
    s.box(0,.44,.31,1.448,.88,.612,er?steel:oak);
    s.rounded(0,.906,.31,1.51,.052,.616,.012,ink);
    for(const x of [-.352,.352])for(const y of [.249,.65]){
      s.box(x,y,.628,.68,.373,.027,er?0x96a29c:0x604432);
      s.box(x,y+.06,.661,.221,.031,.05,brass);
    }
    if(film){
      for(const x of [-.36,.36]){
        s.box(x,.946,.32,.57,.028,.382,0x4a2827);
        s.box(x,.963,.32,.345,.006,.247,linen,.0,x*.42);
        for(const side of [-1,1]){
          s.box(x+side*.286,.977,.32,.017,.061,.411,0x8c3b34);
          s.box(x,.977,.32+side*.197,.56,.061,.017,0x8c3b34);
        }
      }
      s.box(0,1.957,.018,.74,.13,.29,ink);
      s.box(0,1.955,.163,.658,.068,.02,0xcd5438);
    }else if(audio){
      s.rounded(0,1.113,.27,1.15,.362,.432,.024,steel);
      for(const x of [-.33,.33]){
        s.box(x,1.124,.493,.414,.165,.028,ink);
        for(const u of [-.112,.112])s.ring(x+u,1.124,.517,.055,.011,linen);
      }
      for(let i=0;i<7;i++)s.box(-.33+i*.11,1.001,.527,.094,.041,.095,i?ink:0x8c3b34);
    }else if(er){
      for(const [x,c] of [[-.446,0x8c3b34],[0,0xaf9450],[.446,0x436554]]){
        s.rounded(x,1.018,.24,.405,.172,.337,.013,c);
        s.box(x,1.025,.412,.192,.064,.012,linen);
        for(let i=0;i<4;i++)s.box(x,1.123+i*.043,.228,.345,.043,.22,i%2?linen:0xb9ab8d);
      }
    }else{
      for(let i=0;i<7;i++){
        const x=-.569+i*.109;
        s.box(x,1.129,.26,.104,.394,.359,[ink,0x42635b,0x7d443a][i%3]);
        s.box(x,1.166,.441,.069,.169,.006,linen);
        s.ring(x,1.008,.444,.017,.004,brass);
      }
      for(let i=0;i<5;i++)s.box(.425,.953+i*.042,.305,.368,.042,.249,i%2?linen:0x998163,0,i*.033);
    }
  }
}

export function buildNightNoteBay(zone,id,local){
  const first=id.startsWith('first');
  const bay=new THREE.Group();bay.name='NightNoteBay';
  if(first)bay.position.set(7.78,0,id==='first_campus_2f'?1:0);
  else bay.position.set(-5,0,3.78);
  bay.rotation.y=first?-Math.PI/2:Math.PI;
  local.zoneGroup.add(bay);
  const floor=zone.floor||id.match(/_(\d)f/)?.[1]||5,m=zone.gf.materials;
  const furnitureMesh=addModel(bay,'bay-'+id,s=>furniture(s,id));
  furnitureMesh.name=areas[id];
  furnitureMesh.position.x=1.43;
  bay.updateMatrixWorld(true);
  local.colliders.push(new THREE.Box3().setFromObject(furnitureMesh));
  const art=addModel(bay,'night-relief-'+id,s=>relief(s,id));
  art.position.set(1.43,id==='first_campus_8f'?1.593:1.697,0);
  solid(bay,m.wallDark,[.839,2.435,-.05],[2.71,.441,.17]);
  face(bay,printed(768,120,c=>{
    c.fillStyle='#24483f';c.fillRect(0,0,768,120);c.fillStyle='#f5d6a9';
    c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(floor+'F　留件區　／　'+areas[id],384,80);
  }),2.631,.411,.839,2.435,.039);
  const [title,...pages]=notes[id];
  const binder=solid(bay,m.doorWood,[0,1.47,-.037],[.47,.639,.154]);
  binder.userData={interactable:true,id:'NIGHT_NOTE_'+id,type:'archive_document',label:'翻開'+title,documentTitle:floor+'F 留件區　／　'+title,pages};
  zone.interactables.push(binder);
  face(binder,printed(256,330,c=>{
    c.fillStyle='#dece9d';c.fillRect(0,0,256,330);c.fillStyle='#773c2b';
    c.fillRect(0,41,256,58);c.font='bold 32px serif';c.textAlign='center';c.fillStyle='#f5e8ba';c.fillText('夜巡留件',128,82);
    c.fillStyle='#392f25';c.fillText(title,128,156,239);
    for(let i=0;i<5;i++)c.fillRect(27,189+i*22,194-i%3*33,3);
  }),.42,.55,0,0,.079);
  solid(binder,m.stainless,[0,.293,.085],[.18,.06,.027]);
}
