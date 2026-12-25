import { CHARACTER_PROFILES as P } from './CharacterBible.js';

// The 1998 night roster as the archive still holds it. Three pages are whole. On the
// four doctors' pages everything but the name and the number has been scraped away:
// which of them held which post is the question the night ends on, so nothing here
// may set one of the four apart. The remarks belong to the order the pages are
// turned in, never to a person. A field without a value is a scraped one.
const HEAD='夜間點名，報員編末四碼。門裡敲完，門外照樣敲回去，裡面才知道有人聽到。';
const LABELS=['職稱','單位','到職','考評'];
const REMARKS=[
  '照片撕掉了。四個黑色的相角還黏在紙上。',
  '這一頁也是。一格一格刮的，沒有刮破紙。',
  '刮的人很有耐心。只留下姓名和員編。',
  '四頁都一樣。今晚要填的，就是刮掉的這一格。'
];

const staff=[
  {of:P.LIN_WANZHEN,fields:[
    ['到職','一九九〇年。四樓夜班滿八年。'],
    ['考評','交班清楚，床號從不出錯。對醫師講話太直，已口頭提醒三次。'],
    ['獎懲','嘉獎一次。夜間發現兩床手圈對調，當場換回。'],
    ['附註','每天早二十分鐘到。先把每一床走一遍，再簽到。']
  ],remark:'「床號不會走動。人會。」'},
  {of:P.WANG_SHIRONG,fields:[
    ['到職','一九七六年。第一院區一樓警衛台。'],
    ['考評','守規定。借鑰匙一律要看條子，沒有例外。'],
    ['獎懲','記過一次，一九九五年。沒有書面批示，憑口頭借出鑰匙。'],
    ['附註','警衛台那台收音機是報廢品，他自己修好的。']
  ],remark:'「沒有書面批示，我不能交鑰匙。」'},
  {of:P.XIE_YUQIN,fields:[
    ['到職','一九八五年。三樓行政，兼管文史館。'],
    ['考評','細心。紙拿到手上，就說得出是哪一批印的。'],
    ['獎懲','無。'],
    ['附註','每一份重印過的表，她都另外留底。沒有人交代她留。']
  ],remark:'「紙比人記得久。」'}
];

export function nightRoster(){
  const doctors=[P.LI_CHENGLI,P.ZHANG_SHOUHENG,P.ZHOU_QIWEN,P.CHEN_BOXUN];
  return [
    ...staff.map(({of,fields,remark})=>({kind:'personnel',name:of.name,employeeId:of.employeeId,role:of.role,fields,remark})),
    ...doctors.map((of,i)=>({kind:'personnel',name:of.name,employeeId:of.employeeId,scraped:true,
      fields:LABELS.map(label=>[label]),remark:REMARKS[i]}))
  ].map((page,i)=>({...page,rosterIndex:i,head:HEAD}));
}
