// The first page of the notebook: what was asked tonight, what was found out, and
// what is still open, in the order it happened. The rows come from
// story/NightQuestions.js; nothing is counted and nothing missing is listed.
/** What 04:09 will ask for, above the questions: name, notes, and what does not add up. */
export function renderCaseStatus(container,status,title,mask=text=>text,{ask='',tally=''}={}){
  if(!status)return;
  const box=document.createElement('section'),head=document.createElement('h3'),list=document.createElement('dl');
  box.className='case-status';head.textContent=title;
  if(ask){
    const why=document.createElement('p');why.className='shift-question';why.textContent=ask;
    if(tally){const count=document.createElement('small');count.textContent='今晚到現在：'+tally;why.append(count);}
    box.append(why);
  }
  for(const {label,lines,done} of status.rows){
    const name=document.createElement('dt'),text=document.createElement('dd');
    name.textContent=label;name.className=text.className=done?'answered':'open';
    for(const line of lines){const row=document.createElement('span');row.textContent=mask(line);text.append(row);}
    list.append(name,text);
  }
  box.append(head,list);container.append(box);
}
export function renderQuestionLog(container,rows,mask=text=>text){
  if(!rows.length)return;
  const box=document.createElement('section');
  box.className='question-log';
  const head=document.createElement('h3');
  head.textContent='409-A 裡有人。04:09 以前，要有人具名把他簽出來。';
  const list=document.createElement('ol');
  for(const {ask,found,said=[]} of rows){
    const row=document.createElement('li'),question=document.createElement('b'),answer=document.createElement('span');
    row.className=found?'answered':'open';
    question.textContent=mask(ask);
    answer.textContent=found?'查到了：'+mask(found):'還在查。';
    row.append(question,answer);
    for(const text of said){const more=document.createElement('em');more.textContent=mask(text);row.append(more);}
    list.append(row);
  }
  box.append(head,list);
  container.append(box);
}
