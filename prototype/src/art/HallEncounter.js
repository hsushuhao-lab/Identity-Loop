// One clock per shift. A visit to another floor or finishing a conversation
// must never cash in an overdue scare while the player is reading.
export class HallSchedule {
  constructor(random=Math.random){
    this.random=random;
    this.remaining=32+random()*22;
  }
  tick(seconds,zone){
    if(hallOccupied(zone))return;
    this.remaining=Math.max(0,this.remaining-seconds);
  }
  rest(){
    this.remaining=95+this.random()*60;
  }
}

const occupants=new WeakMap();
export function hallOccupied(zone){
  const actor=occupants.get(zone);
  return !!(actor?.parent===zone?.zoneGroup&&actor?.visible);
}
export function hallReady(zone){
  const cast=zone?.scareCast;
  return !cast?.preparing&&cast?.id!=='skybridge'&&!hallOccupied(zone)&&!(cast?.schedule?.remaining>0);
}
export function occupyHall(zone,actor,reserve=true){
  occupants.set(zone,actor);
  if(reserve)zone.scareCast?.schedule?.rest();
}
