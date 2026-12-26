// The mother in the waiting area beside the ward gate and her son in 404. His paper says he left; he is
// still in the bed. Two people to talk to and nothing to collect. A save can hold any
// of the visits, in any order.
const trail=[
 ['bed404','404 A 床・看看她兒子還在不在'],
 ['home404','家屬等候區・回去告訴等候的母親']
];
function nextStop(run){
 const e=run.evidence;
 if(run.runEnded||run.b2Entered||e['archive:verdict']||e['4b:home404'])return;
 const started=e['4b:family']||trail.some(([id])=>e['4b:'+id]);
 return started?trail.find(([id])=>!e['4b:'+id]):['family','家屬等候區・問問等候的母親'];
}
export function familyLead(run){
 return nextStop(run)?.[1];
}
export function familyDirection(run){
 const id=nextStop(run)?.[0];
 return {
   family:'不用進病房。出電梯往病房大門走，大門右手邊那排椅子就是家屬等候區。',
   bed404:'進病房大門，經護理站旁的玻璃門進病房區。走到最北排，左邊是 404，進門左前方是 A 床。',
   home404:'走出病房大門，左手邊就是家屬等候區，找長椅旁的母親。'
 }[id];
}

export function familyScene(run,bed){
 const e=run.evidence;
 const result=e[bed?'4b:bed404':'4b:home404'];
 const next=nextStop(run);
 const speaker=bed?'404 A 床病人':'碎花衫的母親';
 const replay=body=>({speaker,body,choices:[]});
 if(result)return replay(result.visibleText);
 if(!next)return replay('「謝謝你去看過他。」');
 if(bed)return {speaker,id:'bed404',
   body:'床頭卡寫著「已離院」。被子底下的人睜開眼睛，左手在藍杯上敲了兩短一長。\n「我沒有走。沒有人來問過我。」',
   choices:[
     ['在床頭卡上寫：人在床上，本人答話','404 A 床。人在床上，本人答話。他把藍杯推給我，要我拿去給他媽媽看。'],
     ['照單子寫：已離院','404 A 床。我照單子寫了「已離院」。他看著我寫完，把杯子塞進我手裡。',true]
   ]};
 if(next[0]==='home404')return {speaker,id:'home404',
   body:'她看見藍杯，先看杯口的缺角。「是他的。他還在，對不對？」\n桌上那張單子就差家屬簽名。',
   choices:[
     ['說他還在床上，單子不要簽','「紙上寫走了，人還在床上。」她把單子推回來。「那 409 呢？剛才我也聽見那裡有人。他們跟我說，沒有病人。」'],
     ['請她先簽，明天再改','她簽了。字寫得很慢。「你們也是這樣跟 409 說的嗎？先簽，明天再改。」',true]
   ]};
 if(e['4b:family'])return replay('「我就在這裡等。你看過他，再來跟我說。」');
 return {speaker,id:'family',
   body:'「醫師，單子說我兒子昨天就出院了。可是剛才，404 的燈又亮了。」\n她把單子摺起來。「沒有人進去問過他。他們只看單子。」',
   choices:[['答應她去 404 看一眼','「404 在病房區最裡面。你看看 A 床還有沒有人，問問他叫什麼。」']]};
}

export function recordFamily(manager,scene,choice){
 const e=manager.runSave.evidence;
 if(!choice||!scene.id||e['4b:'+scene.id])return false;
 const [,visibleText,broken]=choice;
 manager.recordEvidence({id:'4b:'+scene.id,category:broken?'route':'witness',milestone:manager.currentRouteStep,visibleText});
 return !!broken;
}
