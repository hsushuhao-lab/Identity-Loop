// A sighting is a lead. Only the player's response can turn it into evidence.
const memories={
 LI:['拇指上的紅墨水','她的拇指也是紅的。我拿複寫紙壓上去，印出來那一塊，跟我手上的同一個形狀。'],
 ZHANG:['腕帶內側的痕跡','左手中指有一圈白。跟我一樣。那隻手在床欄裡面敲了四下，又敲九下。'],
 ZHOU:['被剪去的底片','我記得快門壞了，要用指甲往上挑。我怎麼會記得拍照的人才知道的事？'],
 CHEN:['複寫紙上的簽名','複寫紙早就用過一次，壓著一行往右上斜的字。我把自己的簽名疊上去，斜的角度一樣。']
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
   if(id==='first_campus_3f')return '值班守則　安妮在'+annieRoom(zone)+'。對準她按 E，別念出自己的名字。';
   if(id==='second_campus_5f'||id==='phantom_6f')return '值班守則　找'+(id==='phantom_6f'?'焦床旁':'儲藏室')+'的安妮，靠近按 E。';
   if(!run.b2Entered)return '值班守則　窗上有血，去找安妮。可順路查一院三樓或二院五樓的儲藏室。';
 }
}
export const bloodRule='玻璃上留著半個掌印，像安妮的左手。千萬別告訴她你的名字。';
export const rulesByMark={
 trail:'鞋印倒著走。背對它，按 E 聽腳步。',
 shadow:'有人在點名。按 F 關掉手電筒，按 E 聽聽看。',
 child:'小影子要找媽媽。關掉手電筒，按 E 聽她說話。'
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
export function annieStory(role,evidence={}){
 const [object,clue]=memories[role];
 const key=evidence['rule:gallery:first_campus_3f'];
 const hook=key?(key.category==='witness'
   ?'「你在空鉤下面寫了『未還』。他們以為你說的是鑰匙。」'
   :'「你的鑰匙明明還掛在畫裡。剛才替你開門的是誰？」')+'\n':'';
 return {
   object,clue,
   body:hook+'她攥著左手。窗上那半截血印，剛好接上她的掌紋。\n她用我的聲音問：「值班的人也要戴手環。你叫什麼？」',
   tell:'我報出姓氏。她把手縮了回去。「對不起，這個人剛才已經辦過出院了。」'
 };
}
export function ruleTestimony(e){
 const memory=e['rule:annie'];
 if(memory?.category==='witness')return '安妮掌心的拓印和底聯相合。'+memory.visibleText;
 if(memory)return '手環上多了一個姓。那是我親口告訴安妮的。';
 return ['trail','shadow','child'].map(k=>e['rule:'+k]).find(Boolean)?.visibleText;
}
// The gallery leaves a carbon in B2. Show the earliest mistake first, even
// when a player has since kept a different floor's rule.
function galleryEntry(e){
 const visits=Object.keys(e).filter(key=>key.startsWith('rule:gallery:'));
 const key=visits.find(k=>e[k].category!=='witness')||visits.at(-1);
 return key&&e[key];
}
export function galleryCarbon(e){
 const entry=galleryEntry(e);
 if(!entry)return '';
 const stamp=entry.category==='witness'
   ?'原件背後有兩個日期。畫被送來參展時，作者已經「離院」三年了。'
   :'我把畫框上的紅手印和代領人的指印疊在一起。連無名指上那道疤都對得上。';
 return '展品送件聯　'+entry.visibleText.split('　')[0]+'　'+stamp;
}
export function ruleEnding(e){
 if(e['rule:annie'])return e['rule:annie'].category==='witness'?'清晨，安妮攤開空空的手。玻璃上的血漬從裡面被擦掉了。':'交班電話響了。安妮用我的姓，替下一個人簽到。';
 if(e['rule:child'])return e['rule:child'].category==='witness'?'天亮時，總機收到一通小女孩打給媽媽的電話。':'離開醫院時，孩子的影子還跟著我。';
 if(e['rule:trail'])return e['rule:trail'].category==='witness'?'門口多了一雙沾水的鞋。這次，鞋尖朝外。':'值班簿裡多了一張證件照。相紙上有鞋底的紋路。';
 if(e['rule:shadow'])return e['rule:shadow'].category==='witness'?'有人又點了一次名。這回，沒有人替我答到。':'走出醫院後，我在斑馬線上等自己的影子。';
 const gallery=galleryEntry(e);
 if(gallery)return gallery.category==='witness'
   ?'天亮後，志工把一疊撤展的作品交還病房。這次，每位作者都親手簽收。'
   :'下班時，志工叫住我。「醫師，你的畫忘了拿。」玻璃裡的我還在值班。';
 return '';
}

// A floor owns its own entry. A reply can colour a later scene but cannot
// complete a route step, operate a door or consume evidence from another floor.
export const galleryRules={
 first_campus_1f:['別替畫裡的小孩點名。','女孩把手伸出畫框，遞來一張號碼牌。背面是我的值班表。','把牌子放回她手中','照著號碼喊她','她鬆手了。「爸爸會用吹的。他知道我不識字。」','整排椅子同時答了「到」。'],
 first_campus_2f:['手環只核對一次。','畫裡的手環轉了一圈。背面印著另一個時間。','抄下第一個時間','翻面再對一次','筆尖停在紙上。印表機吐出一模一樣的七。','檢傷台傳來我的聲音，說我到院前就已經死了。'],
 first_campus_3f:['鑰匙少一把，別拿自己的補。','空鉤上有一道新刮痕，跟我手裡的鑰匙一樣長。','在空鉤下寫「未還」','把自己的鑰匙掛上去','字還沒乾，走廊深處有人鬆了一口氣。','我摸了摸口袋。鑰匙還在，卻是從口袋裡面轉動的。'],
 first_campus_4f:['紅燈亮時，不要報床號。','畫框背面有人吸氣。紅燈透過顏料亮了起來。','摀住收音孔','向它報出空床號碼','一個女人在背後輕聲說：「對，等綠燈。」','牆裡的聲音把我報的數字逐一唸回來，最後加上我的姓。'],
 first_campus_8f:['底片缺格，別把臉湊上去。','底片缺了一格。透過去，能看見有人在另一頭調焦。','用手心遮住缺口','貼近缺口看清楚','掌心留下圓圓一枚快門的壓痕。','閃光燈沒亮。我卻看見自己的背影被掛上展牆。'],
 second_campus_1f:['別替沒有影子的人撐傘。','屋簷下沒有人。有一隻手在雨裡等我。','把傘收好','向雨裡遞傘','雨停了，伸出的手也跟著收了回去。','有個人鑽進我和雨衣之間，摟緊了我的腰。'],
 second_campus_2f:['錄音倒轉時，別跟著念。','磁帶倒轉。我的聲音正從最後一個字開始交班。','按下停止鍵','跟著唸最後一個字','帶子停了，右聲道留下一個床號。','左邊耳機還掛在牆上。右邊那只，已經貼在我耳朵上。'],
 second_campus_5f:['船裡有水，就別拆開。','紙船上有一小灘水。水面映著病床下的臉。','用紗布吸乾','展開船底','水裡的臉閉上眼，像終於睡著了。','船底寫著今晚的轉送單。每一欄都是我。'],
 second_campus_std:['別替陪病的人補票。','畫框下壓著半張陪病證。','留下缺角','補齊缺角','門後的兩雙鞋，終於並在一起。','我低頭，鞋尖朝著我。'],
 second_campus_4f_story:['借床先問名字。','兩張床卡都寫著今天的日期。','先問姓名','照床號抄寫','第二個人隔了好久才回答。','床單裡多了一雙跟我顏色一樣的鞋。']
};
export function galleryReminder(zone,run){
 const rule=galleryRules[zone];
 if(!rule||run.evidence['archive:verdict']||run.runEnded)return '';
 const entry=run.evidence['rule:gallery:'+zone];
 if(entry)return entry.category==='witness'?'已核對　'+rule[0]:'已違反　'+rule[0];
 return rule[0]+'　查看畫框背面的題記';
}
