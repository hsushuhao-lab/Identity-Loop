const has=(memory,id)=>memory.data.journalNotes.some(note=>note.id===id);
export const flaskEnding=memory=>has(memory,'FLASK_CALL_TEA')?'tea':has(memory,'FLASK_CALL_MESSAGE')?'message':null;

export function flaskProgress(memory){
  const seen=id=>has(memory,id);
  if(!seen('FLASK_316'))return null;
  const ending=flaskEnding(memory);
  if(ending)return {ending,pending:false};
  const family=seen('FLASK_401')&&seen('FLASK_DUTY'),matched=seen('FLASK_PAIR_MATCH');
  const stage=family&&matched?'FINAL':family?'FAMILY':matched?'PAPER':seen('FLASK_401')?'CARD':seen('FLASK_DUTY')?'BOTTLE':seen('FLASK_STATION')?'WARD':seen('FLASK_302')?'STAMP':'WIRE';
  return {stage,pending:!seen('FLASK_CALL_'+stage)};
}
