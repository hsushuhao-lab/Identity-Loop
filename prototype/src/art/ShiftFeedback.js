// A short cue for a warning, a double beat for a shock and a longer
// interruption for an overloaded torch. Never replace a stronger cue.
const patterns={warning:18,shock:[25,40,70],overload:[50,35,100]};
const priority={warning:1,shock:2,overload:3};
let until=0,last=0;
export function vibrateShift(kind){
  const doc=globalThis.document,nav=globalThis.navigator;
  if(!patterns[kind]||doc?.hidden||!doc?.querySelector?.('#haptic-enabled')?.checked||!nav?.vibrate)return;
  const now=performance.now();
  if(now<until&&last>=priority[kind])return;
  try{nav.vibrate(patterns[kind]);until=now+240;last=priority[kind];}catch{/* unsupported or blocked by browser */}
}
