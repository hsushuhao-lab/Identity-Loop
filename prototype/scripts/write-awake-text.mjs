// write-awake-text.mjs - docs/narrative-v3/shared.md 6.15 from the modules that speak it: story/CrewVoices.js, story/AwakeHouse.js and
// story/OneTooMany.js.   node scripts/write-awake-text.mjs [--check]     (--check: fails when the section is not what they say)
import {readFileSync,writeFileSync} from 'node:fs';
const {CREW_VOICES}=await import('../src/story/CrewVoices.js'),A=await import('../src/story/AwakeHouse.js'),O=await import('../src/story/OneTooMany.js'),{CREW}=await import('../src/art/HospitalCrew.js'),{SIDE_TIES}=await import('../src/story/NightQuestions.js');
const file=new URL('../../docs/narrative-v3/shared.md',import.meta.url),doc=readFileSync(file,'utf8');
const FLOORS={first_campus_1f:'一院一樓',first_campus_2f:'一院二樓',first_campus_3f:'一院三樓',first_campus_4f:'一院四樓',first_campus_5f:'一院五樓',first_campus_7f:'一院七樓',first_campus_8f:'一院八樓',skybridge:'天橋',second_campus_1f:'二院一樓',second_campus_2f:'二院二樓',second_campus_5f:'二院五樓'};
const NAMES={gauze:'數紗布',wake:'叫醒高醫師',strip:'半張名條',tray:'第三十三份飯',milk:'草莓牛奶'};
const who=voice=>CREW_VOICES[voice]?.speaker||{waiting:'家屬・曾先生',cook:'中央廚房・阿鳳姨'}[voice];
const out=['### 6.15 整間醫院都醒著（V3.8）','',
  '那一晚，三個人知道門後面是誰，沒有一個人來。今晚每個房間都有人，每個人手上都有一件紙上不肯承認的事。都不是必要的，不影響交班；幫過的人，02:17 會替玩家擋住一扇防火門，天亮時會站在走廊上。','',
  '**每個人平常說的話**（`src/story/CrewVoices.js`；戴帽子口罩的只有職稱，沒有照片）',''];
for(const [zone,plan] of Object.entries(CREW)){
  const ids=[...(plan.folk||[]).map(one=>one.voice),...Object.values(plan.beds||{}).flat().map(one=>one.voice)].filter(Boolean);if(!ids.length)continue;
  out.push(`- ${FLOORS[zone]}`);for(const id of ids){const v=CREW_VOICES[id];out.push(`  - 〔${v.label}〕${v.speaker}：${v.lines.join('　／　')}`);}
}
out.push('','**五件順手的事**（`src/story/AwakeHouse.js`；先做後做都可以，每件兩三步）','');
for(const key of Object.keys(NAMES)){
  out.push(`- ${NAMES[key]}`);
  for(const [voice,states] of Object.entries(A.TALK))for(const s of states)if((s.then||s.when[0]||'').startsWith(key)||!s.when.length&&s.then?.startsWith(key))out.push(`  - ${who(voice)}${s.when.length?`（${s.when.join('、')} 之後）`:''}：${s.lines.join('　／　')}`);
  for(const t of Object.values(A.THINGS))if(t.then.startsWith(key))out.push(`  - 〔${[t.label,t.with].filter(Boolean).join('／')}〕${[...(t.lines||[]),...(t.gives||[])].join('　／　')}`);
  for(const [id,text] of Object.entries(A.LEARNED))if(id.startsWith(key))out.push(`  - 筆記 ${id}：${text}`);
  for(const [from,,text] of A.OPEN)if(from.startsWith(key))out.push(`  - 提示：${text}`);
}
out.push('','**02:17，拉下配電盤之前**（有幫過人才出現）','',...A.HOUSE.doors.map(t=>'- （內心）'+t),...A.ALLIES.map(a=>`- 監視器（${a.name}）：${a.door}`),'','**好結局的最後**','',...A.HOUSE.arrive.map(t=>'- （內心）'+t),'',
  '**想一次**','','- 問過第一個人之後：'+A.HOUSE.first,'- 幫完第一個人之後：'+A.HOUSE.ally,'','**夜班筆記裡，它跟 409 的關係**','','- '+SIDE_TIES['awake-house'],'','**口袋裡的名單**','',...Object.values(A.HOUSE.roll).map(t=>'- '+t),'','**多一個人**（`src/story/OneTooMany.js`）','',
  '每一輪、這條路線本來就會經過的一層樓，有一個房間比牆上的名單多一個人。說出來，他就露出他上一次在 316 寫的地點；那個答案在簽退時先劃掉。不說也不會少什麼。','',
  '| 路線 | 房間 | 名單 | 劃掉的答案 |','| --- | --- | --- | --- |',...Object.entries(O.EXTRA).map(([id,e])=>`| ${id} | ${FLOORS[e.zone]} | ${O.boardLines(id).join('；')} | ${O.extraPages(id)[2].text.match(/「(.+?)」/)[1]} |`),'',...Object.values(O.EXTRA_TEXT).map(t=>'- '+t),'','');
const text=out.join('\n'),from=doc.search(/^### 6\.15 /m),to=doc.indexOf('\n## 還醒著的人')+1;
const next=from<0?doc.slice(0,to)+text+doc.slice(to):doc.slice(0,from)+text+doc.slice(to);
if(process.argv[2]==='--check'){if(next!==doc){console.error('shared.md 6.15 is not what the game says: node scripts/write-awake-text.mjs');process.exit(1);}console.log('PASS shared.md 6.15 is what the game says');}
else writeFileSync(file,next);
process.exit(0);
