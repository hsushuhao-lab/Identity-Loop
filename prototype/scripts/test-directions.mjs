// Every "to your left", "to your right" and "ahead of you" the game says is measured against the floors as they are built:
// where one comes from, which way one faces there, and what one is told to find.
// Headless. node scripts/test-directions.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
// Every canvas remembers what was written on it, so that the signs can be read where they hang.
const canvas=()=>{const paper={width:300,height:150,style:{},words:[]},own={},context=new Proxy(own,{get:(o,k)=>k==='measureText'?t=>({width:String(t).length*20}):k==='fillText'?t=>{paper.words.push(String(t));}:k==='canvas'?paper:o[k]??(()=>({addColorStop(){}}))});paper.getContext=()=>context;return paper;};
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:canvas};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{DIRECTIONS,wayTo}=await import('../src/story/Directions.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);
const {PLACES}=await import('../src/art/LobbyHall.js'),{arrowTo}=await import('../src/art/Arrows.js');
const [N,E,S,W]=[[0,-1],[1,0],[0,1],[-1,0]];let zone,id,told=0;
const floor=name=>{id=name;zone=router.loadZone(name);zone.zoneGroup.updateMatrixWorld(true);};
/** A thing by its id, or a named piece of the building. */
const at=key=>{if(Array.isArray(key))return key;const o=zone.interactables.find(o=>o.userData?.id===key)||zone.zoneGroup.getObjectByName(key);assert(o,`${id}: no ${key}`);const v=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());return [v.x,v.z];};
const lift=()=>{const [x,z]=CORE_ORIGINS[id];return [x,z+3.6];};
/** On which side of somebody at `from` who faces `heading` it lies: metres to the right, metres ahead. */
const seen=(from,heading,key)=>{const [a,b]=at(from),[x,z]=at(key),dx=x-a,dz=z-b;return {right:-dx*heading[1]+dz*heading[0],ahead:dx*heading[0]+dz*heading[1]};};
const right=(text,words,from,heading,key)=>{assert(text.includes(words),`${id}: the sentence no longer says 「${words}」: ${text}`);const s=seen(from,heading,key);assert(s.right>.6,`${id}: 「${words}」 but ${key} lies ${(-s.right).toFixed(1)} m to the left`);told++;return s;};
const left=(text,words,from,heading,key)=>{assert(text.includes(words),`${id}: the sentence no longer says 「${words}」: ${text}`);const s=seen(from,heading,key);assert(s.right<-.6,`${id}: 「${words}」 but ${key} lies ${s.right.toFixed(1)} m to the right`);told++;return s;};

/** Where a room is entered. */
const door=(name,n=0)=>{const o=zone.wings.find(w=>w.name===name).openings[n];return o.axis==='x'?[o.center,o.at]:[o.at,o.center];};
floor('first_campus_3f');{
  const t=DIRECTIONS.GUARD_SIGN_2117,office=at('DUTY_LOG'),sign=at('GUARD_SIGN_2117');
  assert(right(t,'出電梯廳沿長廊往右走',lift(),N,'GUARD_SIGN_2117').ahead>5);
  assert(t.includes('經過 316')&&office[0]>lift()[0]&&office[0]<sign[0],'316 is on the way to the guard post');
  right(t,'右邊牆上',[sign[0]-3,-.6],E,'GUARD_SIGN_2117');
  {const words=DIRECTIONS.ARCHIVE_HISTORY_PHOTO_WALL,box=zone.keyedDoors['3F_ARCHIVE_DOOR'].closedBox,door=[(box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2],s=right(words,'右邊牆上',[sign[0]-3,-.6],E,door);
    assert(words.startsWith('經過 316')&&words.includes('夜間聯絡板再過去那扇門')&&s.ahead>seen([sign[0]-3,-.6],E,sign).ahead+1.5&&Math.abs(door[1]-sign[1])<.6,'the archive is the next door on the wall of the board');}
  const back=wayTo(id,'first_campus_4f','LI');left(back,'左手邊就是電梯廳',[lift()[0]+8.4,-.6],W,lift());
}
floor('first_campus_2f');{
  const t=DIRECTIONS['2F_JANE_DOE_ASSESSMENT'],[lx]=lift(),beds=zone.openWard?.beds;
  assert(t.startsWith('出電梯直走到等候區'));right(t,'右手邊的感應門就是急診',[lx,0],N,'ER_MAIN_front');
  right(t,'右手邊靠牆那一排',[8.6,0],E,'2F_JANE_DOE_ASSESSMENT');
  assert(!beds||Math.min(...beds.map(b=>b.x??99))>=at('2F_JANE_DOE_ASSESSMENT')[0]-.7,'01 is the first bed of its row');
  left(DIRECTIONS.ER_DOCTOR_CHARTING,'左手邊就是 208',[8.6,0],E,'ER_DOCTOR_CHARTING');
  const phone=seen([3.5,1.6],S,'ER_DESK_PHONE').right,near=['ER_TriageMonitor_1','ER_TriageMonitor_2'].map(n=>seen([3.5,1.6],S,n).right);
  assert(DIRECTIONS.ER_DESK_PHONE.includes('在右邊螢幕旁')&&Math.abs(phone-Math.max(...near))<Math.abs(phone-Math.min(...near)),'the telephone stands beside the other screen');told++;
  left(wayTo(id,'first_campus_3f','LI'),'電梯廳在左手邊',[-1.4,0],W,lift());
}
floor('first_campus_4f');{
  const s=right(wayTo(id,'first_campus_2f','LI'),'電梯就在右前方',[-7.6,6],E,lift());assert(s.ahead>4);
}
floor('first_campus_8f');{
  const t=wayTo(id,'second_campus_5f','CHEN'),photo=at('IDENTITY_HISTORY_GROUP_PHOTO'),bridge=[...Object.values(zone.accessDoors||{})].map(d=>d.closedBox).filter(b=>b&&b.min.x>-3.9&&b.max.z<-5).map(b=>[(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2])[0];
  assert(bridge,'the door to the bridge');assert(right(t,'往右前方走進院史長廊',lift(),N,photo).ahead>8);const passage=zone.wings.find(w=>w.name==='天橋走道'),mouth=door('天橋走道');right(t,'天橋走道在右手邊',[photo[0],2.5],N,mouth);
  assert(t.includes('走到底就是天橋門')&&Math.abs(bridge[1]-mouth[1])<.3&&Math.abs(bridge[0]-passage.rect[2])<.4,'straight on to its end stands the door');told++;
  const home=wayTo('skybridge','first_campus_3f','CHEN');assert(home.includes('出天橋門直走到底'));left(home,'左轉沿院史長廊',[photo[0],mouth[1]],W,lift());assert(right(home,'電梯在右前方',[photo[0],3.6],S,lift()).ahead>4);
  assert.doesNotMatch(wayTo(id,'first_campus_3f','ZHOU'),/左|右/,'from the photograph and from the bridge one comes the other way round');told++;
}
floor('second_campus_2f');for(const from of ['second_campus_2f','skybridge','first_campus_8f'])right(wayTo(from,'second_campus_5f','CHEN'),'電梯廳在右手邊',[62,0],E,lift());
floor('second_campus_2f');assert(at('LI_GUARD_LOUNGE_CCTV_CLUE')[0]<at('SECOND_2F_CCTV_DESK')[0],'201 is the first door from the bridge');told++;
floor('first_campus_1f');{
  // The volunteer: "towards the tree, and behind it are the lifts".
  const words=readFileSync(new URL('../src/InteractionRouter.js',import.meta.url),'utf8');assert(words.includes('去病房就往大樹走，樹後面是電梯廳')&&words.includes('電梯廳在大樹後面'));
  const tree=at('LobbyTree'),[lx,lz]=lift(),guide=zone.interactables.find(o=>o.userData.id==='1F_INFO_MAP').userData.pages.join('');
  assert(guide.includes('電梯廳在大樹後面')&&Math.abs(tree[0]-lx)<2.5&&tree[1]<lz-6,'the lifts lie behind the tree');told+=3;
  const bag=at('call:bag');assert(guide.includes('沿候診椅兩旁走到底，綠色招牌是藥局')&&at('NightPharmacy')[0]>bag[0]+8,'the pharmacy is at the end of the rows');told++;
  assert(guide.includes('往正門反方向走，靠牆是掛號櫃檯')&&at('call:desk')[1]>4&&at('1F_MAIN_DOOR')[1]<-6);told++;
  const play=zone.wings.find(w=>w.id==='1f_play').openings[0],post=at('OLD_GUARD_POST');assert(guide.includes('兒童遊戲室也在那面牆上，警衛台旁邊那扇門')&&play.axis==='x'&&Math.abs(play.at-at('1F_MAIN_DOOR')[1])<1.6&&Math.abs(play.center-post[0])<4,'the play room is beside the guard');told++;
  const clinics=zone.wings.find(w=>/門診/.test(w.name)),door=clinics.openings[0];
  assert(guide.includes('從靠正門那面牆的門進去')&&door.axis==='x'&&Math.abs(door.at-at('1F_MAIN_DOOR')[1])<1.6&&door.center>4,'the consulting rooms are entered beside the main door');told++;
}

// The signs. A reader looks against the face of a sign; its arrow may be off by no more than one point of eight.
let arrows=0;
const signs=()=>{const all=[];zone.zoneGroup.traverse(o=>{for(const m of [].concat(o.material||[])){const words=m?.map?.image?.words;if(!words?.some(w=>/[←→↑↓↗↖↘↙]/.test(w)))continue;
  const p=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()),n=new THREE.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));all.push({text:words.join(' '),from:[p.x,p.z],heading:[Math.round(-n.x),Math.round(-n.z)]});}});return all;};
const RING='↑↗→↘↓↙←↖',apart=(a,b)=>{const d=Math.abs(RING.indexOf(a)-RING.indexOf(b));return Math.min(d,8-d);};
const points=(words,arrow,to)=>{const found=signs().filter(s=>s.text.includes(words));assert(found.length,`${id}: no sign says 「${words}」`);
  for(const s of found){const real=arrowTo(s.from,s.heading,at(to));assert(apart(arrow,real)<=1,`${id}: the sign 「${words}」 at ${s.from.map(v=>v.toFixed(1))} points ${arrow}, but it lies ${real}`);arrows++;}};
floor('first_campus_1f');{
  const [lx]=lift(),clinics=zone.wings.find(w=>/門診/.test(w.name)).name,near=(name,to,d=2.2)=>assert(Math.hypot(PLACES[name][0]-to[0],PLACES[name][1]-to[1])<d,`${name} is entered at ${to.map(v=>v.toFixed(1))}`);
  near('電　梯',[lx,7.8]);near('掛號批價',at('call:desk'));near('藥　局',[15.5,-4]);near('正　門',at('1F_MAIN_DOOR'));near('候診區',at('call:bag'),2.4);near('診　間',door(clinics));near('服務台',at('1F_INFO_MAP'));
  // Twelve lines on four columns, each face with arrows of its own.
  let faces=0;for(const s of signs()){const lines=s.text.split(' ').filter(Boolean);for(let i=0;i+1<lines.length;i++)if(PLACES[lines[i+1]]&&lines[i].length===1){assert.equal(lines[i],arrowTo(s.from,s.heading,PLACES[lines[i+1]]),`${lines[i+1]} on the column at ${s.from.map(v=>v.toFixed(1))}`);faces++;}}
  assert.equal(faces,48);arrows+=faces;
  points('↑ 電梯 ｜','↑',[lx,7.8]);points('↑　掛號批價','↑','call:desk');points('←　候 診 區','←','call:bag');points('↖　批 價','↖','call:desk');points('正 門 出 口','→','1F_MAIN_DOOR');points('領 藥 窗 口','→','NightPharmacy');points('←　藥局、健檢請沿候診區兩側直行','←','NightPharmacy');points('失 物 招 領　→','→','FOUND_ITEM_first_campus_1f');
}
floor('first_campus_2f');points('←　放射科','←',door('放射科'));points('急診檢傷　↑','↑','ER_MAIN_front');points('↑　門診','↑',door('門診 201–203'));points('取票後請至檢傷窗口　→','→','ER_MAIN_front');
floor('first_campus_3f');points('316・文史館　↑','↑','ARCHIVE_HISTORY_PHOTO_WALL');points('圖書館　→','→',door('圖書館'));points('←　電梯・病友畫廊','←',lift());points('↑　316・行政辦公室','↑','3F_ADMIN_ROSTER_TASK');points('↑　圖書館・會議室','↑',door('圖書館'));points('↑　圖書館・會議室','↑',door('會議室一'));points('↑　圖書館・會議室','↑',door('會議室二'));points('文史館　↑','↑','ARCHIVE_HISTORY_PHOTO_WALL');points('警衛查哨點','←','GUARD_SIGN_2117');points('備鑰請洽東廊盡頭查哨點 ←','←','GUARD_SIGN_2117');points('316・文史館　→','→','DUTY_LOG');
floor('first_campus_5f');points('←　洗腎','←',door('洗腎報到處'));points('手術　→','→',door('手術報到區'));points('加護病房　　手術','↑',door('加護病房'));
floor('first_campus_7f');points('←　配膳室','←',door('配膳室'));points('住房　→','→',door('東側走廊'));points('交誼廳','↑',door('交誼廳'));points('洗衣間・佛堂　↑','↑',door('佛堂'));points('洗衣間・佛堂　↑','↑',door('洗衣間',1));
floor('first_campus_8f');points('←　院史館','←',door('院史館'));points('空中花園　→','→',door('空中花園'));points('↑　舊禮堂','↑',door('舊禮堂'));
{const mouth=door('天橋走道');points('跨院天橋　→','→','BRIDGE_ACCESS_leaf_1');points('←　跨院天橋','←','BRIDGE_ACCESS_leaf_1');points('↑　跨院天橋','↑','BRIDGE_ACCESS_leaf_1');points('↑　院史長廊・電梯','↑',mouth);}
floor('second_campus_1f');points('警衛台・洗衣房　→','→','IDENTITY_SECOND_GUARD_LOGBOOK');points('警衛台・洗衣房　→','→',door('洗衣房'));points('↑　運動場','↑',door('運動場'));points('↑　電梯','↑',lift());points('↑　洗衣房','↑',door('洗衣房'));points('←　山側平台','←','SECOND_1F_HILLSIDE_leaf_1');points('←　電梯・理髮部','←',lift());points('↑　收發室','↑',door('收發室'));points('←　收發室','←',door('收發室'));
for(const name of Object.keys(CORE_ORIGINS).filter(n=>/campus/.test(n))){floor(name);points('電 梯　↑','↑',lift());}
say(`PASS ${told} directions and ${arrows} arrows agree with the floors`);process.exit(0);
