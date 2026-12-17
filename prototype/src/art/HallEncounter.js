// The porter, both patrol apparitions and the patrol sweep have separate clocks.
// The scene node is their shared lease. Hiding or detaching it releases the hall.
const occupants=new WeakMap();
export function hallOccupied(zone){
  const actor=occupants.get(zone);
  return !!(actor?.parent&&actor.visible);
}
export function occupyHall(zone,actor){
  occupants.set(zone,actor);
}
