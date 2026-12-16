import * as THREE from 'three';
import {solid} from '../../art/ArtDetails.js';
import {addModel} from '../../art/NightFurnishings.js';
import {face,printed} from '../../art/LiftLanding.js';

// The landing uses the corner of the existing floor slab. Both the arrival
// marker and the travel control stay on the level, clear of the stair run.
const notes={
  first_campus_1f:['志工的點名簿','今夜最後一個孩子不肯離開。她堅持媽媽還沒叫她。','我替她按過兩次叫號。長音在前，短音在後。她只抬頭看了第二號窗口，說：「你學得很像。」'],
  first_campus_2f:['急診送檢袋','送檢袋裡沒有檢體，只有被孩子捏扁的一截手圈。「0217」的七，最後往回勾。','我也這樣寫七。去檢傷櫃台看紅頭存根，別看印出來的姓名，看改過的那一筆。'],
  first_campus_3f:['備鑰借用簿','我去東廊山景畫旁還鑰匙。警衛翻了半天，說：「你兩分鐘前才還過，怎麼又有一把？」','名冊裡兩行一樣的簽名。只有第一行壓到了下一張紙。第二行是後來描的。'],
  first_campus_4f:['巡房夾頁','護理站叫我拆掉 408C 的呼叫線。我一剪斷，梯間就傳來兩下敲擊。','巡房紀錄旁夾著一封退回的信。「妳兒子沒有自己離開。我在留件處那張剪報上認得他。」'],
  first_campus_8f:['攝影交接袋','印樣上，一隻手把病人扶下床。是白袍袖口那顆黑扣子讓我認出他。','那格底片被剪走了。借相機的人在背面寫：「問二院五樓的許阿福。他還記得我用哪隻手扶人。」'],
  second_campus_1f:['門房的雨天紀錄','傘架只少一把傘，地上的水印卻分成兩路。一路出了大門，一路上了五樓。','大門外那雙鞋走到屋簷就沒了。五樓來電：「有人把傘放在 504 門口，上面寫著已出院。」'],
  second_campus_2f:['值勤交接磁帶','左聲道有人說「病人已轉出」。右聲道還有病人按鈴的聲音。兩邊的鐘都報同一個整點。','201 值勤照裡的鐘快了七分鐘。去隔壁 202 的席位 01 看即時回放，別用那面螢幕牆對時。'],
  second_campus_5f:['紙船的另一半','撐開來才發現是兩層紙。外層印著「完成」，裡面寫「別讓第二個醫師帶走我」。','504B 留言：「等你問我外面下雨嗎，我才敢回答。把我說的記好，等一下會有別人代我接電話。」'],
  second_campus_4f_story:['借床簽收聯','兩張床卡共用一個床號。交班的人沒去看床，抄完就下樓了。','同一支鉛筆在頁腳寫了兩遍：「我去過。」'],
  second_campus_std:['陪病人留言','志工剪下陪病證的右下角，把它塞進門縫。','「他來過的話，這張紙就會掉下來。」紙還在，角落已經磨透。']
};

function stairs(s){
  const steel=0x747b70,brass=0xb79759;
  for(let i=0;i<9;i++){
    const z=.36+i*.267,h=(9-i)*.172;
    s.box(1.54,h/2,z,1.14,h,.267,0x545954);
    s.box(1.54,h,z+.105,1.135,.012,.047,brass);
    if(!(i%2))s.box(.98,h+.413,z,.038,.826,.038,steel);
  }
  s.rounded(.98,1.717,1.428,.06,.065,2.67,.014,brass,.572);
  s.rounded(.98,1.33,1.428,.03,.036,2.58,.009,steel,.572);
  s.box(1.54,.774,.131,1.14,1.548,.19,0x545954);
  s.box(1.54,2.34,.16,1.14,.038,.038,steel);
  for(const x of [.98,1.53,2.1])s.box(x,1.95,.16,.036,.8,.036,steel);
  // Stencilled nosing, emergency lamp and a rescue kit on the wall next to the selector.
  s.box(0,2.54,-.025,.94,.16,.21,steel);
  s.box(0,2.53,.09,.83,.109,.032,0xe7e4c5);
  s.rounded(-.609,1.294,.017,.395,.568,.163,.022,0x7b4137);
  s.box(-.609,1.294,.099,.319,.478,.013,0x9a5347);
  s.box(-.609,1.354,.11,.17,.056,.01,0xdfd3ad);
  s.box(-.609,1.354,.11,.056,.17,.01,0xdfd3ad);
  s.box(-.609,1.145,.113,.094,.041,.026,brass);
}

export function buildStairLanding(zone,id,local,walls){
  const first=id.startsWith('first'),sideEntry=id==='second_campus_2f';
  const [x,z]=first?[7.78,id==='first_campus_2f'?1:0]:[-5,3.78];
  const stair=new THREE.Group();stair.name='OpenStairLanding';
  stair.position.set(x,0,z);stair.rotation.y=first?-Math.PI/2:Math.PI;
  local.zoneGroup.add(stair);
  // The 203 passage has a side opening and its own wall, built by SecondCampus2F.
  if(first){
    walls.line('z',4.44,z-1.65,4);walls.cut('z',4.44,z,1.84);
    walls.line('x',z-1.65,4.44,8);
  }else{
    walls.line('x',.44,-8,sideEntry?-4:-3.45);
    if(!sideEntry){walls.cut('x',.44,-5,1.84);walls.line('z',-3.45,.44,4);}
  }
  const m=zone.gf.materials;
  const entrance=new THREE.Group();
  if(sideEntry){entrance.position.set(-1,0,1.08);entrance.rotation.y=-Math.PI/2;}
  else{entrance.position.z=3.34;solid(entrance,m.wallDark,[0,2.83,0],[1.84,.74,.22]);}
  stair.add(entrance);
  const floor=zone.floor||id.match(/_(\d)f/)?.[1]||5;
  face(entrance,printed(512,120,c=>{
    c.fillStyle='#23463e';c.fillRect(0,0,512,120);c.fillStyle='#ffedbc';
    c.font='bold 56px sans-serif';c.fillText(floor+'F　安全梯',37,78);
    c.font='bold 31px serif';c.fillText('值夜簿',376,73);
  }),1.47,.34,0,2.75,sideEntry?.21:.12);
  addModel(stair,'stair-run',stairs);
  stair.updateMatrix();
  local.colliders.push(new THREE.Box3(new THREE.Vector3(.94,0,.02),new THREE.Vector3(2.14,2.57,2.65)).applyMatrix4(stair.matrix));
  const panel=solid(stair,m.metal,[0,1.33,.025],[.59,.84,.15]);
  panel.name='StairFloorSelector';
  panel.userData={interactable:true,id:id+'_stairs',type:'travel_selector',kind:'stairs',label:'安全梯：選擇樓層'};
  zone.interactables.push(panel);
  face(panel,printed(256,344,c=>{
    c.fillStyle='#143b38';c.fillRect(0,0,256,344);c.fillStyle='#f0e3c0';c.textAlign='center';
    c.font='bold 108px serif';c.fillText(floor+'F',128,114);
    c.font='bold 45px sans-serif';c.fillText('選擇樓層',128,191);
    c.fillStyle='#c89b51';c.fillRect(28,215,200,4);
    c.font='bold 50px sans-serif';c.fillText('▲　▼',128,302);
  }),.53,.762,0,0,.077);
  const [title,...pages]=notes[id];
  const binder=solid(stair,m.doorWood,[.624,1.47,.036],[.47,.639,.154]);
  binder.userData={interactable:true,id:'STAIR_NOTE_'+id,type:'archive_document',label:'翻開'+title,documentTitle:floor+'F 安全梯　／　'+title,pages};
  zone.interactables.push(binder);
  face(binder,printed(256,330,c=>{
    c.fillStyle='#dece9d';c.fillRect(0,0,256,330);c.fillStyle='#773c2b';
    c.fillRect(0,41,256,58);c.font='bold 32px serif';c.textAlign='center';c.fillStyle='#f5e8ba';c.fillText('夜巡留件',128,82);
    c.fillStyle='#392f25';c.fillText(title,128,156,239);
    for(let i=0;i<5;i++)c.fillRect(27,189+i*22,194-i%3*33,3);
  }),.42,.55,0,0,.079);
  solid(binder,m.stainless,[0,.293,.085],[.18,.06,.027]);
  return [x,z];
}
