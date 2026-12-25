// The game never says who the player is before the sign-out. Everyone else has a
// name: only the doctor of this shift is masked, by full name, given name and
// complete employee number. The scripts already avoid it; this catches the rest.
import { IDENTITY_PROFILES } from '../core/IdentityManager.js';

export function isIdentityRouteMode(){
  return typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('mode')!=='linear';
}

let own=()=>null;
/** Tells the mask whose shift it is. main.js passes the current identity. */
export function maskIdentity(source){own=typeof source==='function'?source:()=>source;}

const spaced=name=>[...name].join('\\s*');
const DOCTOR='(?=(?:住院|主治|總)?醫師)';
const patterns=Object.fromEntries(Object.entries(IDENTITY_PROFILES).map(([identity,{name,employeeId}])=>[identity,{
  name:new RegExp(spaced(name)+'|'+spaced(name.slice(1))+'|'+name[0]+DOCTOR,'g'),
  id:new RegExp(employeeId,'g')
}]));
const anyone=new RegExp(Object.values(IDENTITY_PROFILES).flatMap(({name})=>[spaced(name),spaced(name.slice(1))+'(?=\\s*醫師)',name[0]+DOCTOR]).join('|'),'g');

// A line that also names another of the four (the extension list, the drafts) is
// left alone: one blank among four names would point at the player.
const names=Object.entries(IDENTITY_PROFILES).map(([identity,{name}])=>[identity,new RegExp(spaced(name))]);
export function anonymousNarrative(text){
  const me=own(),mask=patterns[me];
  if(mask&&names.some(([identity,name])=>identity!==me&&name.test(String(text))))return String(text);
  return mask?String(text).replace(mask.name,'＿＿＿').replace(mask.id,'MED-••••••'):String(text);
}

// Painted once on a wall, a list of the four doctors with one name missing would
// name the player. There all four are left blank; witnesses keep their names.
export function worldNarrative(text){
  return isIdentityRouteMode()&&patterns[own()]?String(text).replace(anyone,'＿＿＿').replace(/MED-\d{6}/g,'MED-••••••'):text;
}
