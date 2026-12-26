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
    LI:['「章蓋了，風扇沒轉過。先看現場，再看單子。」','「單子我收走。空著的那一格，誰都不准替她填。」','「缺的那一角補上了。那個章不算數。」'],
    ZHANG:['「那年大家都說修好了，風口一直沒有聲音。」','「收好。這張不能再有人碰。」','「他敲，我聽見了。這次有人聽見了。」'],
    ZHOU:['「章比風早到一步。誰急著蓋的？」','「先停在這裡。沒看清楚以前，不蓋。」','「剪口對得上。這一張我看過實物，不是看影本。」'],
    CHEN:['「先看手邊的東西，再看紙上怎麼寫。」','「東西先帶走。放在牆上，遲早又被人收掉。」','「手記得怎麼敲。敲對了，他就不敲了。」']
  };
  return (voices[identity]||voices.LI)[outcome==='verify'?2:outcome==='archive'?1:0];
}

/** What the wall knocks, and what it wants to hear back. */
export const KNOCKS=Object.freeze(['short','short','long']);

/** The one thing to do next in the service corridor. */
export function caseLead(data){
  const has=id=>data.clues.includes(id);
  if(data.outcome!=='pending')return has('family404')?'這裡沒有事了，從入口回四樓':'回四樓家屬等候區，把出院單交給母親';
  if(has('carbon404'))return '看右邊牆上那張 404 出院單';
  if(!data.power&&!data.damper)return '讓牆上的風扇轉起來：先拉右邊桌上的電源';
  if(!data.power)return '擋板開了，去拉右邊桌上的電源';
  if(!data.damper)return '電通了，去轉風扇右邊的擋板';
  return '貼近風扇，聽牆裡的人敲什麼';
}
/** The thing that line is about; the floor arrows lead to it. */
export function caseTarget(data){
  if(data.outcome!=='pending')return 'CASE_EXIT';
  if(data.clues.includes('carbon404'))return 'CASE_REPORT';
  return !data.power?'CASE_POWER':!data.damper?'CASE_DAMPER':'CASE_FLOW';
}

export function familyReceipt(sideCase){
  if(sideCase?.clues?.includes('family404'))return '';
  if(sideCase?.outcome==='verify')return '我把風口紙條貼上她的出院單，兩個破洞合成一個「四」。她用指節敲了兩短一長。「他小時候忘了帶鑰匙，就這樣叫我開門。第四聲不是他。謝謝你，沒替他簽。」';
  if(sideCase?.outcome==='archive')return '她把封存的底聯壓在掌心。「還好你把空格留著。上回有人替我簽，隔天他們連我那張陪病證都收走了。」';
  return '';
}
