// What the doctor is carrying tonight: keys, papers, photographs, a badge.
//
// Data only. Nothing here is saved: whether something is in the pocket is read from
// what the shift already keeps (finished beats, story flags, borrowed keys, finds),
// so an old save shows what it already holds. ui/ItemBar.js draws it.
//
// To add one from anywhere:
//   registerItem({
//     id:'ANNEX_KEY',                      // unique
//     name:'被服間鑰匙',                    // on the bar, in the prompt and on the page
//     icon:'key',                          // key | card | badge | paper | slip | photo | camera | pen | coat | tape
//     from:'三樓護理長桌上',                 // one line: where it came from
//     text:'標籤：被服間。',                 // what is written on it. Text, pages, or (manager,game)=>either
//     has:(manager,game)=>!!game.getFlag('ANNEX_KEY'),   // true while it is carried; false again once it is used up
//     usableAt:['ANNEX_DOOR'],             // ids or doorIds of what it opens, or thing=>boolean
//     nights:['M4','M5'],                  // chapters whose question it belongs to (marked on the bar)
//     optional:true                        // a find: kept behind 「其他」
//   });
import {journalFinds} from './ExplorationFinds.js';
import {nightOf} from './NightQuestions.js';
import {BAND,bandText} from './BedOrders.js';
import {stalkerScratches} from './CaseNotes.js';
import {TAG_TYPE,YELLOW,pocketText,tagState} from './YellowTags.js';
import {HOUSE,rollPages} from './AwakeHouse.js';

const items=new Map();
export const ICONS=Object.freeze(['key','card','badge','paper','slip','photo','camera','pen','coat','tape','gauze','tray','milk']);

export function registerItem(item){
  if(!item?.id||!item.name||!item.from||typeof item.has!=='function')throw new Error('registerItem needs id, name, from and has(): '+item?.id);
  if(!ICONS.includes(item.icon))throw new Error(item.id+' has no picture called '+item.icon);
  items.set(item.id,Object.freeze({text:'',usableAt:null,nights:[],optional:false,...item}));
  return ()=>items.delete(item.id);
}
export const allItems=()=>[...items.values()];

const beat=(run,step,index)=>!!run.evidence?.[`route:${step}:${index}`];
const done=(run,step)=>!!run.completedStoryModules?.includes(step);
const on=identity=>manager=>manager.currentIdentity===identity;
const flagOf=(manager,id)=>manager.runSave.story?.flags?.[id];

/** Everything carried now, most useful first. now marks what tonight's question is about. */
export function carriedItems(manager,game){
  const run=manager?.runSave;
  if(!run||!manager.currentIdentity)return [];
  const night=nightOf(manager.currentIdentity,manager.currentRouteStep);
  const held=allItems().filter(item=>{try{return item.has(manager,game);}catch{return false;}})
    .map(item=>({...item,now:!!night&&item.nights.some(step=>night.steps.includes(step))}));
  // Looking never opens a drawer of its own in the save.
  const finds=!run.exploration?[]:journalFinds(manager).groups.flatMap(group=>group.items).map(({id,title,place,pages})=>(
    {id:'find:'+id,name:title,icon:/照|相片|合照/.test(title)?'photo':'paper',from:'撿到的地方：'+place,text:pages,optional:true,now:false}));
  return [...held.filter(i=>!i.optional).sort((a,b)=>b.now-a.now),...held.filter(i=>i.optional),...finds];
}
/** The pages of an item. */
export function itemPages(item,manager,game){
  const text=typeof item.text==='function'?item.text(manager,game):item.text;
  return (Array.isArray(text)?text:[text]).filter(Boolean);
}
/** What in the pocket works on the thing in front of the player, or null. */
export function itemFor(thing,manager,game){
  const data=thing?.userData||thing,run=manager?.runSave;
  if(!data||!run)return null;
  return allItems().find(item=>{
    if(!item.usableAt)return false;
    const fits=typeof item.usableAt==='function'?item.usableAt(data):item.usableAt.some(id=>id===data.id||id===data.doorId);
    try{return !!fits&&item.has(manager,game);}catch{return false;}
  })||null;
}

/** What the prompt says when something in the pocket works here: 用十字鑰匙. */
export function useHint(thing,manager,game){
  const item=itemFor(thing,manager,game);
  return item?'用'+item.name:'';
}

// ---------------------------------------------------------------------------
// Everybody

registerItem({id:'badge',name:'空名牌',icon:'badge',from:'別在胸前。上班的時候就在了。',
  text:manager=>{
    const n=stalkerScratches(manager.runSave);
    return '塑膠套刮花了，裡面的名字一筆都讀不出來。'+(n?`\n上面有${['','一','兩','三','四','五','六','七','八','九'][Math.min(9,n)]}道新的刮痕，都朝同一個方向。`:'');
  },
  has:manager=>!manager.runSave.runEnded,nights:['M9','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK']});
registerItem({id:'band',name:BAND.name,icon:'slip',from:BAND.from,
  text:manager=>bandText(manager.runSave),has:manager=>!!bandText(manager.runSave)});
registerItem({...YELLOW.item,optional:true,has:manager=>tagState(manager).pocket.length>0,text:manager=>pocketText(manager),
  usableAt:data=>data.type===TAG_TYPE&&data.id==='PLAY_PICTURE'});
registerItem({id:'ward-key',name:'病房備用鑰匙',icon:'key',from:'林婉真借我的，四樓護理站。',
  text:'只開四樓的病房。領到自己的鑰匙就要還。',
  has:(m,game)=>!!game?.getFlag('ZHANG_4F_SPARE_KEY_BORROWED'),usableAt:data=>/^room_40[1-8]$/.test(data.doorId||''),nights:['M2']});
registerItem({id:'consult-key',name:'會診鑰匙',icon:'key',from:'二院五樓護理站借的。',
  text:'開 504 病房。看完就放回護理站。',
  has:(m,game)=>!!game?.getFlag('SECOND_5F_CONSULT_KEY_BORROWED'),usableAt:['room_504'],nights:['M4']});
registerItem({id:'duty-keys',name:'值班鑰匙',icon:'key',from:'316 的電子櫃。',
  text:'一整串。膠牌上寫著「值班醫師」，沒有寫是哪一線。',
  has:(m,game)=>!!game?.isTaskComplete?.('KEY_PICKUP')||done(m.runSave,'M1'),
  usableAt:data=>data.type==='duty_door'&&data.doorId!=='second_duty_room'||/^room_40[1-8]$/.test(data.doorId||'')});
registerItem({id:'access-card',name:'感應卡',icon:'card',from:'316 的電子櫃，跟鑰匙放在一起。',
  text:'開兩院病房區的感應門。卡面沒有名字。',
  has:(m,game)=>!!game?.isTaskComplete?.('KEY_PICKUP')||done(m.runSave,'M1'),
  usableAt:data=>data.type==='access_door'&&!/^(3F_|BRIDGE)/.test(data.doorId||'')});
registerItem({id:'archive-key',name:'文史館鑰匙',icon:'key',from:'向科秘書林佩文借的，三樓行政辦公室。',
  text:'文史館在三樓東廊盡頭，查哨點那面牆的最後一扇門。',
  has:manager=>!!manager.runSave.evidence?.['office:archive-key'],usableAt:['3F_ARCHIVE_DOOR'],nights:['ZHANG_3F_ARCHIVE','LI_3F_EVIDENCE'],optional:true});
registerItem({id:'panel-key',name:'十字鑰匙',icon:'key',from:'一樓警衛台，王世榮給的。這把不用書面。',
  text:'工務寄放的，開配電盤。',
  has:(m,game)=>!!game?.getFlag('B_PANEL_KEY')&&!done(m.runSave,'M7'),usableAt:['1F_HIDDEN_SERVICE_DOOR'],nights:['M7']});

// ZHANG and LI keep the card they logged in with.
registerItem({id:'login-card',name:'登入卡',icon:'card',from:'316 書桌的抽屜。',
  text:'標籤是手寫的：「今晚第一線用」。卡面沒有編號，開不了門。',
  has:m=>['ZHANG','LI'].includes(m.currentIdentity)&&(beat(m.runSave,'M1',1)||done(m.runSave,'M1')),
  usableAt:['workstation'],nights:['M1','ZHANG_2F_PRESENCE_CHECK','LI_ER_0033']});

// LI
registerItem({id:'order-slip',name:'沒簽名的批示',icon:'slip',from:'急診檢傷櫃台，我自己寫的。',
  text:'開啟 409，鑰匙交四樓護理站。\n批示人：＿＿＿\n（格子裡只有一個藍點）',
  has:m=>on('LI')(m)&&done(m.runSave,'LI_RETURN_DUTY_2117'),nights:['LI_RETURN_DUTY_2117','LI_2117_PATROL','M7']});
registerItem({id:'chest-pen',name:'胸前的筆',icon:'pen',from:'別名牌的時候，在胸前口袋裡碰到的。',
  text:m=>done(m.runSave,'LI_3F_EVIDENCE')?'沒有蓋子，筆尖是紅的。':'沒有蓋子。我不記得是什麼時候放進去的。',
  has:m=>on('LI')(m)&&(beat(m.runSave,'M1',2)||done(m.runSave,'M1')),nights:['LI_3F_EVIDENCE']});

// ZHOU
registerItem({id:'camera',name:'相機',icon:'camera',from:'掛在我胸前。',
  text:m=>[undefined,'NONE'].includes(flagOf(m,'ZHOU_LAST_FRAME'))?'計數器停在 35。這一卷只剩一格。':'計數器 36。這一卷拍完了，還沒洗。',
  has:on('ZHOU'),nights:['ZHOU_OPEN_8F','M8']});
registerItem({id:'memo',name:'黃色便條',icon:'slip',from:'二院五樓值班室門口的地上。',
  text:m=>['……等一下。那張單子不要簽，也不要替誰去。你今晚不在名冊上。\n（上面一個鞋印。稱呼那一格被泥黏住了）',
    ...(beat(m.runSave,'B2',1)||done(m.runSave,'B2')?['泥掉了以後：「守恆，等一下。」']:[])],
  has:m=>on('ZHOU')(m)&&done(m.runSave,'M4'),nights:['M4','M5','ZHOU_1F_WARNING_CALL','M8']});
registerItem({id:'panel-photo',name:'配電盤的照片',icon:'photo',from:'一直在我口袋裡，邊角被體溫捂軟了。',
  text:'配電盤、攤開的手冊，還有紫色那一顆。劉志遠問過我：「拿給誰看了？」',
  has:m=>on('ZHOU')(m)&&(beat(m.runSave,'M3',0)||done(m.runSave,'M3')),nights:['M3','M7']});

// CHEN
registerItem({id:'strap-key',name:'小銅鑰匙',icon:'key',from:'二院五樓值班室，桌下的保險箱 5042。',
  text:'掛牌：409-A 約束帶。比門的鎖孔小一圈，開的不是門。',
  has:m=>on('CHEN')(m)&&(beat(m.runSave,'M4',2)||done(m.runSave,'M4')),nights:['M1','M2','CHEN_4F_DESTINATION_CHECK','B2']});
registerItem({id:'grey-pass',name:'灰邊通行證',icon:'card',from:'二院五樓值班室，桌下的保險箱 5042。',
  text:'姓名和編號兩格蓋滿出入戳，一顆疊一顆，都是「通過」。',
  has:m=>on('CHEN')(m)&&(beat(m.runSave,'M4',2)||done(m.runSave,'M4')),usableAt:['CHEN_DISPATCH_LOCKER_READER'],nights:['CHEN_M8_DISPATCH']});
registerItem({id:'coat',name:'別人的白袍',icon:'coat',from:'二院五樓，值班室外的輪椅上。',
  text:'穿在我身上，袖子長了一截。口袋裡有一張硬的卡，走到哪裡讀卡機都嗶一聲。',
  has:m=>on('CHEN')(m)&&flagOf(m,'CHEN_M4_COAT')==='WORN',nights:['M7']});
registerItem({id:'chair-slip',name:'輪椅借用單',icon:'slip',from:'地下一樓調度室的鎖櫃。',
  text:'0217，借出 01:02，歸還欄是空的。\n乘坐者自述：「我自己上去的，跟他沒有關係。」',
  has:m=>on('CHEN')(m)&&done(m.runSave,'CHEN_M8_DISPATCH'),nights:['M9']});

// For somebody else (story/AwakeHouse.js).
const awake=(from,to)=>manager=>!!manager.runSave.evidence?.['awake:'+from]&&!manager.runSave.evidence?.['awake:'+to];
registerItem({id:'awake-gauze',name:'踩扁的紗布',icon:'gauze',from:'一院五樓潔淨走道的地上。',text:'邊上縫著一條藍線。第二手術室少一塊。',has:awake('gauze-found','gauze-done'),optional:true});
registerItem({id:'awake-strip',name:'半張名條',icon:'slip',from:'二院一樓洗衣房，月霞從床單裡撿出來的。',text:'上面寫著「阿福」。剪口很直，是用剪刀剪的。',has:awake('strip-asked','strip-done'),usableAt:['AWAKE_TAG504'],optional:true});
registerItem({id:'awake-tray',name:'第三十三份飯',icon:'tray',from:'一院一樓中央廚房，阿鳳姨托我帶的。',text:'蓋子還是燙的。餐卡上沒有床號。',has:awake('tray-asked','tray-done'),optional:true});
registerItem({id:'awake-milk',name:'草莓牛奶',icon:'milk',from:'一院一樓福利社，阿珠托我帶的。',text:'瓶身貼著一張紙：「差兩塊，不用還。」',has:awake('milk-asked','milk-done'),usableAt:['AWAKE_MILK'],optional:true});
registerItem({id:'awake-roll',name:HOUSE.roll.name,icon:'paper',from:HOUSE.roll.from,text:manager=>rollPages(manager.runSave),has:manager=>!!manager.runSave.awakeMet?.length,optional:true});

// From the wall of the service corridor (story/WallRecording.js).
registerItem({id:'wall-tape',name:'牆裡的錄音',icon:'tape',from:'四樓檢修廊，貼著牆錄的。',
  text:'四下，停，九下。三個地方錄到的都一樣。\n技師說，管線不會數數。',
  has:manager=>!!manager.runSave.evidence?.['paper:wall-tape']});
