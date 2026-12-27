// Arrows.js - which arrow belongs on a sign: from where it hangs and the way one walks who reads it, to the place it names.
const POINTS='↑↗→↘↓↙←↖';
/** All [x,z]; heading is the way the reader looks, against the face of the sign. */
export function arrowTo([x,z],[hx,hz],[tx,tz]){
  const dx=tx-x,dz=tz-z,turn=Math.round(Math.atan2(dz*hx-dx*hz,dx*hx+dz*hz)*4/Math.PI);
  return POINTS[(turn%8+8)%8];
}
