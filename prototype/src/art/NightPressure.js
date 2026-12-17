// Advance only the interval between incidents. Reaction windows stay intact.
const dusk={pace:.78,light:1,pulse:0};
const middle={pace:1,light:.975,pulse:.013};
const final={pace:1.26,light:.925,pulse:.031};
export function nightPressure(time){
  if(time>='02:00'&&time<='04:09')return final;
  if(time>='22:00'||time<'02:00')return middle;
  return dusk;
}
