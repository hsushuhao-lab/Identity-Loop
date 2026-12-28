import {witnessesByName} from '../story/NightInterviews.js';
import {MASKED_SPEAKERS} from '../story/CrewVoices.js';

const base=(import.meta.env?.BASE_URL||'./')+'assets/characters/';
// The anonymous doctor, deliberately the same for all four runs until the player commits a name, and the
// figure in a coat with its back turned: seen against the light, graded a little differently.
export const SELF='self',TURNED='turned';
const shadows=new Set([SELF,TURNED]);
// Whose picture goes with whom. Every person has one face, the one his figure in the building wears;
// scripts/test-portraits.mjs keeps the list. null: heard or read, or nobody has a picture of him.
const speakers=[
  // Whoever is awake on the other floors (art/NightFolk.js).
  [/阿鳳姨/,'witnesses/cook'],[/駱先生/,'witnesses/library'],[/宋以晴/,'witnesses/student'],[/鄭秋霞/,'witnesses/dialysis'],[/邱建成/,'witnesses/theatre'],[/曾先生/,'witnesses/waiting'],
  [/秀蓉/,'witnesses/carer'],[/余爺爺/,'witnesses/grandpa'],[/江奶奶/,'witnesses/grandma'],[/洪伯/,'witnesses/gardener'],[/游伯/,'witnesses/mail'],[/葉佩珊/,'witnesses/lab'],
  // Whoever works at night and has a face (story/CrewVoices.js). The crews under cap and mask have none.
  [/阿珠/,'witnesses/shop'],[/阿滿/,'witnesses/janitor'],[/阿輝/,'witnesses/porter'],[/月霞/,'witnesses/launder'],[/老葛/,'witnesses/tech'],[/高醫師/,'witnesses/sleeper'],[/余靜/,'witnesses/therapist'],
  [new RegExp('^(?:'+MASKED_SPEAKERS.join('|')+')$'),null],[/^名單$/,null],
  // People lying in the open ward: it is dark and they stay under the blanket.
  [/^(留觀|重症) \d\d 床$/,null],
  // Whoever comes after the player with a knife. A coat and a mask are all anybody can describe.
  [/^他$|戴口罩的|^穿白袍的人$/,'masked'],
  // Voices without a body, and people seen from behind only.
  // Behind the glass she is a voice; her face is kept for the one time she comes (art/GlassVisitor.js).
  [/^小滿$/,null],
  [/^聲音$|^門裡$|^坐著的人$|^沙啞男聲$|未知|呼叫盤|^護理站的分機$|^(409|316)(・分機| 電話)$|^電話$/,null],
  // A machine, a card, a screen, and pencil on the front of a sheet: read or heard, nobody's face.
  [/^(說話機|白卡|畫面|正面的鉛筆字)$/,null],
  [/玩家的嗓子$|^下午的聲音$/,SELF],
  [/林佩文|科秘書/,'witnesses/admin'],
  [/志工|楊阿姨/,'witnesses/volunteer'],
  [/李承禮/,'witnesses/office'],
  [/張守恆/,'witnesses/resident'],
  [/陳柏勳/,'witnesses/bridge'],
  [/周啟文/,'witnesses/second'],
  [/推床員|運送組/,'witnesses/rounds'],
  [/陳國安|休班警衛|警衛休息室|二院值勤員/,'witnesses/log'],
  [/二院警衛|第二院區警衛|警衛・對講機/,'witnesses/watch'],
  [/急診.*護理|檢傷|沈宜庭/,'witnesses/triage'],
  [/404.*(病人|床頭分機|A 床)/,'witnesses/bed-404'],
  [/巡夜警衛/,'witnesses/patrol'],
  [/第二院區護理|二院護理|督導|陳淑華/,'witnesses/ward5'],
  [/504B|陳怡君/,'witnesses/bed-504b'],
  [/408/,'witnesses/bed'],
  [/母親|媽媽|婦人|家屬留言/,'witnesses/mother'],
  [/劉志遠/,'witnesses/monitor'],
  [/工務|技師|調度員/,'witnesses/technician'],
  [/內心|值班醫師|夜班人員|交班人|^我$|身分待核/,SELF],
  [/^王世榮/,'security/night-desk'],
  [/安妮/,TURNED],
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
const read=/(紙條|便條|壓痕|手圈|單|值勤簿|交班簿|扉頁|分機表|第十四頁|封套背面|紀錄|終端|監視器|錄音|廣播|話筒|吊牌|告示|白袍)(　.*)?$/;
// A decision is headed by a place or a form. That is the player's own to make, whoever works there.
const place=/^(409 門外|急診護理站|四樓護理站|二院護理站|一樓警衛台|警衛值勤簿|值勤簿)　／/;
export function portraitFor(speaker){
  if(place.test(speaker||''))return undefined;
  if(read.test(speaker||'')&&!speaker.includes('劉志遠'))return null;
  for(const [name,[id]] of witnessesByName)if(speaker?.includes(name))return 'witnesses/'+id;
  return speakers.find(([re])=>re.test(speaker))?.[1];
}
export function setPortrait(img,speaker,fallback){
  if(!img)return;
  const own=portraitFor(speaker),key=own===undefined?fallback:own;
  img.hidden=key==null;
  if(img.hidden)return;
  const url=base+key+'.webp';
  img.classList.toggle('silhouette',shadows.has(key));
  if(img.getAttribute('src')===url)return;
  // Until his own picture is here the frame stays empty: the last one belongs to somebody else.
  const mine=()=>img.getAttribute('src')===url;
  img.classList.add('arriving');
  img.onload=()=>{if(mine())img.classList.remove('arriving');};
  img.onerror=()=>{if(mine())img.hidden=true;};
  img.src=url;
}
