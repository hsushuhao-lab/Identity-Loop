// A deadline measured in time the player could actually act. Conversations,
// open panels, a hidden tab and a stalled frame do not spend it, and the time
// already used survives a reload through `elapsed`.
const LONGEST_FRAME_MS=250;

export class PlayCountdown{
  constructor(limitMs,elapsedMs=0){
    this.limit=limitMs;
    this.elapsed=Math.max(0,Math.min(limitMs,Number(elapsedMs)||0));
    this.last=null;
  }
  tick(now,playing){
    const step=this.last===null?0:Math.max(0,Math.min(LONGEST_FRAME_MS,now-this.last));
    this.last=now;
    if(playing)this.elapsed=Math.min(this.limit,this.elapsed+step);
    return this.remaining;
  }
  get remaining(){return Math.max(0,this.limit-this.elapsed);}
  get expired(){return this.elapsed>=this.limit;}
}
