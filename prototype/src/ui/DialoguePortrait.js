import {witnessesByName} from '../story/NightInterviews.js';

const base=(import.meta.env?.BASE_URL||'./')+'assets/characters/';
// The contact sheet is arranged in three rows. The anonymous doctor is
// deliberately the same for all four runs until the player commits a name.
const speakers=[
  // People lying in the open ward: it is dark and they stay under the blanket.
  [/^(留觀|重症) \d\d 床$/,null],
  [/林佩文|科秘書/,'witnesses/admin'],
  [/志工|楊阿姨/,'witnesses/volunteer'],
  [/李承禮/,'witnesses/office'],
  [/張守恆/,'witnesses/resident'],
  [/陳柏勳/,'witnesses/bridge'],
  [/周啟文/,'witnesses/second'],
  [/推床員|運送組/,'witnesses/rounds'],
  [/陳國安|休班警衛|警衛休息室|二院值勤員/,'witnesses/log'],
  [/二院警衛|第二院區警衛|警衛・對講機/,'witnesses/watch'],
  [/急診.*護理|檢傷/,'witnesses/triage'],
  [/404.*(病人|床頭分機|A 床)/,'witnesses/bed-404'],
  [/巡夜警衛/,'witnesses/patrol'],
  [/第二院區護理|二院護理|督導/,'witnesses/ward5'],
  [/504B/,'witnesses/bed-504b'],
  [/408|床頭分機/,'witnesses/bed'],
  [/母親|媽媽|婦人|家屬留言/,'witnesses/mother'],
  [/劉志遠/,'witnesses/monitor'],
  [/工務|技師|調度員/,5],
  [/內心|值班醫師|夜班人員|交班人|^我$|身分待核/,7],
  [/^王世榮/,'security/night-desk'],
  [/白袍|未知|聲音|電話|分機|呼叫盤|安妮|過號廣播/,8],
  [/警衛|王世榮/,'security/night-desk'],
  [/晚班護理|護理站|護理師/,'witnesses/lin'],
  [/藥師|何素芬/,'witnesses/pharmacist'],
  [/羅明遠|門診醫師/,'witnesses/outpatient'],
  [/急診醫師/,'witnesses/er'],
  [/清潔員/,'witnesses/cleaner'],
  [/批價員/,'witnesses/clerk'],
  [/寶珠姨|美髮師/,'witnesses/salon']
];
// Slips, books, tapes and screens are read, not met: nobody's face goes with them.
// The repair slips are 劉志遠 talking, on paper: he keeps his.
const read=/(紙條|便條|壓痕|手圈|單|值勤簿|交班簿|扉頁|分機表|第十四頁|封套背面|紀錄|終端|監視器|錄音|廣播|話筒)(　.*)?$/;
export function portraitFor(speaker){
  if(read.test(speaker||'')&&!speaker.includes('劉志遠'))return null;
  for(const [name,[id]] of witnessesByName)if(speaker?.includes(name))return 'witnesses/'+id;
  return speakers.find(([re])=>re.test(speaker))?.[1];
}
export function setPortrait(img,speaker,fallback){
  if(!img)return;
  const own=portraitFor(speaker),key=own===undefined?fallback:own;
  img.hidden=key==null;
  if(img.hidden)return;
  const tile=typeof key==='number';
  const url=base+(tile?'night-shift':key)+'.webp';
  if(img.getAttribute('src')!==url)img.src=url;
  img.classList.toggle('sheet',tile);
  img.style.transform=tile?'translate('+(-(key%3)*100/3)+'%,'+(-Math.floor(key/3)*100/3)+'%)':'';
}
