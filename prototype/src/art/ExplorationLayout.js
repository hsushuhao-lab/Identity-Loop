// ExplorationLayout.js - where the optional exploration props stand.
// Pure data (no three.js): art/ExplorationProps.js builds from it, and the Node
// tests check every entry against the real floors.
//
// A floor prop ("F") stands with its back against a wall: x/z is the centre of a
// footprint at most 1.0 m wide and 0.5 m deep, and yaw turns its front (+Z)
// into the room. A wall prop ("W") is a thin panel hung on the wall face.
// Each entry carries at most one of: find (a collectible in story/
// ExplorationFinds.js), puzzle (a lock), toggle (lamp or radio) or text (a line
// the doctor thinks). Entries with none of these are set dressing only.

const H=Math.PI/2,P=Math.PI;
const p=(id,model,x,z,yaw,extra={})=>Object.freeze({id,model,x,z,yaw,...extra});

export const EXPLORE_TYPE='explore_prop';

// Footprints used for collision and by the placement tests (width, depth, height).
export const MODEL_SIZE=Object.freeze({
  drawers:[.8,.46,.92],locker:[.92,.46,1.8],desk:[1,.5,.76],vending:[.9,.5,1.86],cart:[.8,.46,.95],
  boxes:[.9,.46,.98],bench:[1,.46,.82],shelf:[.9,.42,1.8],payphone:[.5,.36,1.55],workbench:[1,.5,.86],
  bedside:[.5,.42,.7],tankcart:[.7,.46,1.35],torso:[.9,.48,.98],safe:[.52,.42,1.12],flatfile:[.9,.48,1.05],
  plaque:[.6,.3,1.12],planter:[1,.36,.5],wetsign:[.7,.4,.62],cooler:[.42,.4,1.12],linen:[.66,.46,.9],ivstand:[.44,.44,1.78],
  // wall-hung: width, depth, height of the panel itself
  board:[1.1,.06,.8],frame:[.62,.05,.48],whiteboard:[1.1,.05,.76],notice:[.62,.03,.66],wallbox:[.42,.14,.52],
  hooks:[.9,.1,.5],shelfwall:[.8,.2,.34]
});
export const WALL_MODELS=Object.freeze(['board','frame','whiteboard','notice','wallbox','hooks','shelfwall']);

export const EXPLORE_LAYOUT=Object.freeze({
  first_campus_3f:[
    p('X3_TAPE','desk',-.38,4.75,-H,{top:'recorder',find:'tape_3f_meeting',label:'按下桌上錄音機的播放鍵'}),
    p('X3_MEMO','drawers',-20.75,3.88,0,{top:'papers',find:'work_3f_memo',label:'翻看抽屜櫃上的公文影本'}),
    p('X3_ROSTER','whiteboard',-12,11.32,P,{find:'log_3f_roster',label:'查看釘在白板上的半張班表'}),
    p('X3_GO','drawers',-15.62,4.5,H),
    p('X3_LAMP','drawers',-9.95,-8.62,0,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X3_BENCH','bench',-3.5,11.12,P),
    p('X3_COOLER','cooler',-11.05,-4.4,-H),
    p('X3_BOXES','boxes',22.25,-1.43,0),
    p('X3_LOCKER','locker',-15.62,10,H)
  ],
  first_campus_4f:[
    p('X4_LOCKER17','locker',-4,9.62,P,{puzzle:'locker17',mark:'17',label:'十七號置物櫃'}),
    p('X4_SWEATER','bench',6.25,9.62,P,{top:'sweater',find:'log_4f_sweater',label:'看看長椅上的毛衣和便條'}),
    p('X4_IV','ivstand',-7.42,2.48,0),
    p('X4_NOTICE','notice',-7.82,4.25,H,{find:'work_4f_notice',label:'翻看 409 施工告示的背面'}),
    p('X4_PLATE','cart',4.95,-1.75,H,{top:'folder',find:'log_4f_plate',label:'翻看病歷車上的交班紙'}),
    p('X4_CHART','desk',-13.62,6,H,{top:'recorder',find:'tape_4f_chart',label:'按下值班室錄音機的播放鍵'}),
    p('X4_BOAT','bedside',-2.62,-19,H),
    p('X4_STORE','shelf',-11.5,.33,0),
    p('X4_CRAYON','bedside',-13.62,-13,H),
    p('X4_RADIO','drawers',11.62,-21.25,-H),
    p('X4_LINEN','linen',-11.0,-12.36,P)
  ],
  first_campus_2f:[
    p('X2_SEAT','bench',-15.62,9.55,H),
    p('X2_TANK','tankcart',-.47,-1.72,-H),
    p('X2_KEYS','drawers',11,-3.97,P,{top:'keys',find:'note_2f_keys',label:'拉開抽屜，拿起那串鑰匙'}),
    p('X2_NAMELESS','notice',.27,-7.75,H,{find:'log_2f_nameless',label:'看牆上的檢傷便條'}),
    p('X2_LAMP','desk',-19.15,4.02,0,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X2_VENDING','vending',-.47,-9.3,-H),
    p('X2_MAGS','shelf',-17.1,11.17,P),
    p('X2_LINEN','linen',22.95,-2.35,-H),
    p('X2_PLANTER','planter',-3.5,11.12,P)
  ],
  first_campus_1f:[
    p('X1_COIN','payphone',-3.5,-7.53,0),
    p('X1_LOST','desk',-2.9,7.53,P,{top:'book',find:'note_1f_lost',label:'翻開失物招領登記簿'}),
    p('X1_OPERATOR','desk',-15.53,3.1,H,{top:'recorder',find:'tape_1f_operator',label:'播放總機留言帶'}),
    p('X1_REPLY','wallbox',-15,8.18,0,{find:'work_1f_reply',label:'抽出信箱裡的報修回條'}),
    p('X1_RADIO','drawers',16.5,7.51,P,{top:'radio',toggle:'radio',label:'櫃上的收音機',
      lines:'收到的是院內廣播。「二樓急診有一位不詳男，沒有家屬。認得他的人，請到檢傷櫃台。」沒有報名字，只報了號碼：0217。'}),
    p('X1_VENDING','vending',10.5,7.53,P),
    p('X1_RAINCOAT','bench',13.05,-7.53,0),
    p('X1_COOLER','cooler',-2.25,15.62,P),
    p('X1_PLANTER','planter',-12.25,15.62,P),
    p('X1_WET','wetsign',20.75,.4,0)
  ],
  first_campus_8f:[
    p('X8_FILM','flatfile',-18,13.12,P,{puzzle:'filmcase',label:'攝影社底片櫃'}),
    p('X8_GUEST','desk',-18.05,3.92,0),
    p('X8_CLUB','plaque',-4.46,2.86,-H,{top:'photo',find:'photo_8f_club',label:'看攝影展的說明卡'}),
    p('X8_ORAL','desk',-3.38,12.75,-H,{top:'recorder',find:'tape_8f_oral',label:'播放院史口述訪談'}),
    p('X8_LAMP','drawers',-3.38,6.95,-H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X8_BENCH','bench',-6.5,13.12,P)
  ],
  skybridge:[
    p('XB_OPEN','plaque',42.5,-1.47,0,{top:'photo',find:'photo_bridge_open',label:'查看天橋落成紀念照'}),
    p('XB_UMBRELLA','bench',17.5,1.47,P),
    p('XB_RADIO','bench',47.5,1.47,P,{top:'radio',toggle:'radio',label:'長椅上的收音機',
      lines:'院內廣播：「凌晨四點零九分以前，請各科交齊核銷單。身分不詳的病人，請先補上姓名。」'}),
    p('XB_PLANTER','planter',27.5,1.47,P),
    p('XB_WET','wetsign',37.5,1.47,P),
    p('XB_PLANTER2','planter',12.5,-1.47,0)
  ],
  second_campus_2f:[
    p('XS2_VENDING','vending',79.53,5.85,-H),
    p('XS2_LOOP','bench',61,4.03,P),
    p('XS2_CCTV','desk',69.53,-8.25,-H,{top:'recorder',find:'tape_s2_cctv',label:'播放警衛留下的錄音'}),
    p('XS2_LAMP','drawers',79.53,1.75,-H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XS2_COOLER','cooler',77.53,-7.75,-H),
    p('XS2_COAT','hooks',62.27,-8.75,H),
    p('XS2_PLANTER','planter',61,-4.03,0),
    p('XS2_WET','wetsign',74.4,4.03,P)
  ],
  second_campus_5f:[
    p('XS5_DRAWER','drawers',67.05,-7.25,-H,{puzzle:'nursedrawer',mark:'lock',label:'護理站上鎖的小抽屜'}),
    p('XS5_PUDDING','shelf',64.4,4.3,H),
    p('XS5_BED','cart',79.25,2.38,0),
    p('XS5_BELL','drawers',66.25,-.38,P),
    p('XS5_DIARY','bedside',79.38,-17.25,H),
    p('XS5_CUP','bedside',63.62,-17.25,-H),
    p('XS5_RADIO','drawers',83.62,-12.75,-H,{top:'radio',toggle:'radio',label:'床邊收音機',
      lines:'院內廣播：「往一院的接駁車已經停駛。夜間轉送請走二樓連通道，過橋要登記。」'}),
    p('XS5_BENCH','bench',85.62,4.75,-H)
  ],
  second_campus_1f:[
    p('XS1_PATROL','desk',74.2,-7.53,0),
    p('XS1_POLAROID','drawers',66.47,-5.25,H),
    p('XS1_LAMP','drawers',74.5,1.53,P,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XS1_VENDING','vending',79.62,7.85,-H),
    p('XS1_SHOES','bench',65,2.38,0),
    p('XS1_LOCKER','locker',77.2,-7.55,0)
  ],
  phantom_6f:[
    p('X6_DUMMY','torso',3.58,-13,-H,{find:'scrawl_6f_dummy',label:'查看訓練假人胸口的字'}),
    p('X6_OPENING','frame',-.1,-13.78,0,{find:'photo_6f_opening',label:'查看技能中心開幕照'}),
    p('X6_CHECKLIST','desk',2.35,-13.56,0,{top:'papers',find:'note_6f_checklist',label:'翻看急救演練評分表'}),
    p('X6_LAMP','drawers',-3.58,0,H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X6_CRASH','cart',-3.58,-9,H),
    p('X6_HEADS','shelf',2.75,1.58,P),
    p('X6_TANK','tankcart',3.58,-9.25,-H)
  ],
  b2_archive:[
    p('XB2_SAFE','safe',4.58,-15,-H,{puzzle:'archivebox',label:'封存層保險盒'}),
    p('XB2_TAG','boxes',-4.58,-3.75,H),
    p('XB2_LAMP','desk',2.75,1.58,P,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XB2_SHELF','shelf',-4.58,-12.07,H),
    p('XB2_INDEX','drawers',4.58,-4.6,-H),
    p('XB2_EXT','wallbox',-4.78,-.25,H)
  ],
  b1_dispatch_hub:[
    p('XB1_TOOLBOX','workbench',5.75,2.58,P,{top:'toolbox',puzzle:'toolbox',label:'工務鐵盒'}),
    p('XB1_DISPATCH','desk',-4.25,2.58,P,{top:'recorder',find:'tape_b1_dispatch',label:'播放調度無線電錄音'}),
    p('XB1_THERMOS','bench',1,2.58,P),
    p('XB1_RADIO','drawers',-4.2,-16.58,0,{top:'radio',toggle:'radio',label:'櫃上的無線電',
      lines:'「調度室呼叫 094。車還在庫房，鑰匙沒有還。開車的人呢？」沒有人回答。'}),
    p('XB1_TANK','tankcart',4.5,-9.02,0),
    p('XB1_BLANKET','shelf',5.5,-12.58,P),
    p('XB1_LOCKER','locker',-6.25,-16.58,0),
    p('XB1_INTERCOM','wallbox',8.78,-2,-H),
    p('XB1_BOXES','boxes',7.75,-16.58,0)
  ],
  ward_service_annex:[
    p('XA_LUNCH','workbench',5.62,4.5,-H),
    p('XA_ROUND','board',-5.82,-6.75,H,{find:'work_annex_round',label:'翻看夾在板上的巡檢單'}),
    p('XA_TRIP','notice',2.5,1.82,P,{find:'work_annex_trip',label:'查看手寫的面板跳脫紀錄'}),
    p('XA_LAMP','drawers',5.62,-5.5,-H,{top:'lamp',toggle:'lamp',label:'工作燈'}),
    p('XA_LOCKER','locker',-3,7.62,P),
    p('XA_VANES','shelf',-2.25,2.38,0),
    p('XA_FUSES','boxes',-5.62,-2.25,H),
    p('XA_BUCKET','wetsign',1.62,-2.5,-H)
  ]
});

export const layoutFor=zoneId=>EXPLORE_LAYOUT[zoneId]||[];
export const isInteractive=entry=>Boolean(entry.find||entry.puzzle||entry.toggle||entry.text);

// Furniture the base floors draw without a collision box. The art stays where it
// is; these name the objects whose footprint should stop the player.
export const SOLID_FURNITURE=Object.freeze({
  b2_archive:[{name:/^B2_ArchiveDesk$/,pad:.02},{name:/^B2_ArchiveDesk_[AB]$/,pad:.04,min:[1.3,.62]}],
  first_campus_3f:[{name:/^AdminDesk/,skip:/Monitor|Terminal/,pad:.02,merge:true}],
  // Inset to the mattress: the night porter still needs a lane past this bed.
  phantom_6f:[{name:/^Annie_CPR_BurntBed$/,pad:-.12,top:.62}],
  first_campus_2f:[{name:/^ER_NurseDesk_[AB]$/,pad:.04,min:[1.3,.62]}]
});
