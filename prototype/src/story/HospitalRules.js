// A sighting is a lead. Only the player's response can turn it into evidence.
const memories={
 LI:['領章時留下的指紋','那枚反著蓋的離院章，原來是我用左手壓的。'],
 ZHANG:['腕帶內側的痕跡','左手中指有一圈白。跟我一樣。那隻手在床欄裡面敲了四下，又敲九下。'],
 ZHOU:['被剪去的底片','我記得快門壞了，要用指甲往上挑。我怎麼會記得拍照的人才知道的事？'],
 CHEN:['救護車的複寫聯','手印一層疊一層，最底下一層是我按在車次 094「空車」旁邊的。']
};
const annieRooms={PATROL_CHECKPOINT_SEATED:'東廊查哨箱旁',HISTORY_INSIDE:'文史館裡',HISTORY_ENTRANCE:'文史館門口','316':'316 辦公室裡'};
export function annieRoom(zone){
 const doll=zone?.patrolAnnie;
 return doll?.visible?annieRooms[doll.userData.storyLocation]:'儲藏室裡';
}
export function legendLead(run,id,zone){
 const e=run.evidence;
 if(e['archive:verdict'])return;
 if(e['rule:glass']&&!e['rule:annie']){
   if(id==='first_campus_3f')return '怪談　安妮在'+annieRoom(zone)+'。對準她按 R，別念出自己的名字。';
   if(id==='second_campus_5f'||id==='phantom_6f')return '怪談　找'+(id==='phantom_6f'?'焦床旁':'儲藏室')+'的安妮，靠近按 R。';
   if(!run.b2Entered)return '怪談　窗上有血，去找安妮。可順路查一院三樓或二院五樓的儲藏室。';
 }
}
export const bloodRule='窗上若有血，去找安妮。碰她的左手，別讓她知道你叫什麼。';
export const rulesByMark={
 trail:'鞋印是倒著走的。背對它按 R 聽腳步，別讓它看見你的臉。',
 shadow:'影子借光點名。按 F 關燈後，再按 R 聽它叫誰。',
 child:'小影子要找媽媽。關掉手電筒，按 R 聽她說話。'
};
export function noteRule(manager,id,text,success=false){
 if(manager.runSave.evidence['rule:'+id]||manager.runSave.evidence['archive:verdict'])return;
 manager.recordEvidence({id:'rule:'+id,category:success?'witness':'route',milestone:manager.currentRouteStep,visibleText:text});
 return text;
}
export function resolveMark(manager,kind,turned,lit){
 const good=kind==='trail'?turned:!lit;
 const answer=kind==='trail'?(good?'腳步停在我背後。有人穿著我的鞋，替我往回走了一遍。':'最後一枚鞋印裡，慢慢印出我的臉。'):
   kind==='child'?(good?'「你替我跟媽媽說，我沒有走。那張出院單是他們自己寫的。」':'牆上只剩我一個人。身高卻只到開關。'):
   (good?'它照著離院名冊念。輪到我，牆後有人搶先答了「到」。':'光圈縮回我的腳邊。從那刻起，我的影子就慢了半拍。');
 return noteRule(manager,kind,answer,good);
}
export function annieStory(role){
 const [object,clue]=memories[role];
 return {
   object,clue,
   body:'安妮的左手緊緊握著。窗上的血痕，正好是她缺了半截的掌紋。\n她用我的聲音問：「值班的人也要戴手環。你叫什麼？」',
   tell:'我報出姓氏。她把手縮了回去。「對不起，這個人剛才已經辦過出院了。」'
 };
}
export function ruleTestimony(e){
 const memory=e['rule:annie'];
 if(memory?.category==='witness')return '安妮掌心的拓印和底聯相合。'+memory.visibleText;
 if(memory)return '手環上多了一個姓。那是我親口告訴安妮的。';
 return ['trail','shadow','child'].map(k=>e['rule:'+k]).find(Boolean)?.visibleText;
}
export function ruleEnding(e){
 if(e['rule:annie'])return e['rule:annie'].category==='witness'?'清晨，安妮攤開空空的手。玻璃上的血漬從裡面被擦掉了。':'交班電話響了。安妮用我的姓，替下一個人簽到。';
 if(e['rule:child'])return e['rule:child'].category==='witness'?'天亮時，總機收到一通小女孩打給媽媽的電話。':'離開醫院時，孩子的影子還跟著我。';
 if(e['rule:trail'])return e['rule:trail'].category==='witness'?'門口多了一雙沾水的鞋。這次，鞋尖朝外。':'值班簿裡多了一張證件照。相紙上有鞋底的紋路。';
 if(e['rule:shadow'])return e['rule:shadow'].category==='witness'?'有人又點了一次名。這回，沒有人替我答到。':'走出醫院後，我在斑馬線上等自己的影子。';
 return '';
}
