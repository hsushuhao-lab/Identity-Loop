export const CASE_CLUES = Object.freeze(['paper','relay','no_air','air_flow','carbon404','family404']);
export function freshSideCase() { return { visits:0, clues:[], power:false, damper:false, outcome:'pending', revisions:0 }; }
export function restoreSideCase(saved) {
  const data=freshSideCase();if(!saved)return data;
  data.visits=Number.isFinite(saved.visits)?Math.max(0,Math.floor(saved.visits)):0;
  data.clues=Array.isArray(saved.clues)?[...new Set(saved.clues.filter(c=>CASE_CLUES.includes(c)))]:[];
  data.power=saved.power===true;data.damper=saved.damper===true;
  data.outcome=['archive','verify'].includes(saved.outcome)?saved.outcome:'pending';
  data.revisions=Number.isFinite(saved.revisions)?Math.max(0,Math.floor(saved.revisions)):0;
  return data;
}
export function hasCaseEvidence(data) { return data.clues.includes('paper') || (data.clues.includes('relay') && data.clues.some(c=>['no_air','air_flow'].includes(c))); }
export function caseReaction(identity,outcome) {
  const voices={
    LI:['「驗收單不等於現場通過。先把兩件事分開。」','「原件留下了。未確認的部分也要寫清楚。」','「現在有氣流；這只能證明這段測試回路。」'],
    ZHANG:['「那年所有人都說完成了，風口卻一直很安靜。」','「你留下了那張單，至少這次沒有把空白塗掉。」','「紙條動了。這次我可以說，我看到了。」'],
    ZHOU:['「完成章比風聲早了一步。時間不能代替結果。」','「這份紀錄先停在這裡，不急著填上答案。」','「同一個風口，這次的結果不同。把前後都留著。」'],
    CHEN:['「先看接點，再看風口。手熟悉不代表紀錄正確。」','「回路關好了，原件還在。不要替它補上名字。」','「手記得怎麼做，紙條才告訴我們有沒有做到。」']
  };
  return (voices[identity]||voices.LI)[outcome==='verify'?2:outcome==='archive'?1:0];
}

export function caseLead(data){
  const has=id=>data.clues.includes(id);
  if(data.outcome!=='pending'&&has('family404')&&(data.outcome==='verify'||!data.power&&!data.damper))return '回執已存・母親已收下，從入口回四樓';
  if(data.outcome==='verify')return '回執已存・回四樓家屬室，讓母親聽那三聲';
  if(data.outcome==='archive'&&!data.power&&!data.damper)return '回執已存・回家屬室找母親，或重新供電複驗';
  if(!has('paper')&&!has('relay'))return '西室・核對驗收底聯，或從東室接點開始';
  if(!has('relay'))return '東室測試台・查看燻黑接點';
  if(!data.power)return '接點右側・開啟低壓測試電源';
  if(!data.damper)return '北端風扇右側・開啟擋板讓紙條翻面';
  if(!has('air_flow'))return '北端・檢查轉動的風扇，讀紙條背面';
  return '朝出口走・到東牆木板核對 404 回執';
}

export function familyReceipt(sideCase){
  if(sideCase?.clues?.includes('family404'))return '';
  if(sideCase?.outcome==='verify')return '我把風口紙條貼上她的出院單，兩個破洞合成一個「四」。她用指節敲了兩短一長。「他小時候忘了帶鑰匙，就這樣叫我開門。第四聲不是他。謝謝你，沒替他簽。」';
  if(sideCase?.outcome==='archive')return '她把封存的底聯壓在掌心。「還好你把空格留著。上回有人替我簽，隔天他們連我那張陪病證都收走了。」';
  return '';
}
