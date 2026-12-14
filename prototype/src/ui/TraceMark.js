// The same defect appears first on the personal item and later on the roster.
const marks={
 LI:'<path d="M14 4H64V42H56V54H14Z" stroke-width="3"/><text x="21" y="42" font-size="34" font-family="serif" fill="currentColor" stroke="none">禮</text><path d="M19 9H59V15M19 47V12"/>',
 ZHANG:Array.from({length:10},(_,i)=>'<ellipse cx="40" cy="29" rx="'+(2+i*2)+'" ry="'+(4+i*2.5)+'" stroke-dasharray="3 3 84 4 80"/>').join('')+'<path d="M19 39L61 17" stroke="#e2d4b5" stroke-width="4"/>',
 ZHOU:'<rect x="18" y="7" width="44" height="44" rx="13"/><circle cx="40" cy="29" r="18"/><path d="M40 16V29L29 34M59 40L50 34L51 30L46 27M51 34L47 38M28 7V0M52 7V0M28 51V58M52 51V58"/>',
 CHEN:'<path stroke-width="2" d="M1 29H9L11 15L13 43L15 29H27L29 15L31 43L33 29H45L47 9L49 48L51 12L53 45L55 14L57 41L59 16L61 39L63 29H79"/>'
};
export function showTraceMark(role,compare){
 const mark=document.createElement('span');
 mark.className='trace-print';
 mark.setAttribute('aria-hidden','true');
 mark.innerHTML='<svg viewBox="0 0 80 58" fill="none" stroke="currentColor"><g id="ink-source">'+marks[role]+'</g>'+(compare?'<use href="#ink-source" class="ink-copy"/>':'')+'</svg>';
 mark.style.color=role==='LI'?'#9a3329':'#284564';
 document.getElementById('story-choice-body').prepend(mark);
}
