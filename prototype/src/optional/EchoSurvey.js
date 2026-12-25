// Something in the wall of the service corridor. A recorder is lent once, three
// places in the wall are listened to in any order, and the tape is worth something:
// whoever says 409 was empty has to hear it (story/Confrontation.js).
// Data only. The words and sounds are in story/WallRecording.js.
export const ECHO_STATIONS=Object.freeze(['paper','relay','air']);
const unique=list=>ECHO_STATIONS.filter(id=>Array.isArray(list)&&list.includes(id));
export class EchoSurvey{
  constructor({runKey,storage}={}){
    if(!['string','number'].includes(typeof runKey)||!String(runKey).length||(typeof runKey==='number'&&!Number.isFinite(runKey)))throw TypeError('A stable run key is required');
    this.storage=storage;this.runKey=String(runKey);
    this.key='IdentityLoop_Optional_EchoSurvey_v1:'+encodeURIComponent(this.runKey);
    this.state={version:1,runKey:this.runKey,recorder:false,recorded:[]};
    try{
      // An older save of the same shift keeps the recorder and what was taped.
      const saved=JSON.parse(storage?.getItem(this.key)||'null');
      if(saved?.version===1&&saved.runKey===this.runKey&&saved.recorder===true){this.state.recorder=true;this.state.recorded=unique(saved.recorded);}
    }catch{/* unreadable: begin again */}
  }
  save(){try{this.storage?.setItem(this.key,JSON.stringify(this.state));}catch{/* private mode: it lasts for this visit */}}
  snapshot(){return structuredClone(this.state);}
  get done(){return this.state.recorded.length===ECHO_STATIONS.length;}
  getView(){return {recorder:this.state.recorder,recorded:[...this.state.recorded],left:ECHO_STATIONS.length-this.state.recorded.length,done:this.done};}
  borrow(){if(this.state.recorder)return false;this.state.recorder=true;this.save();return true;}
  /** true the first time a place is taped. */
  record(id){
    if(!this.state.recorder||!ECHO_STATIONS.includes(id)||this.state.recorded.includes(id))return false;
    this.state.recorded=unique([...this.state.recorded,id]);this.save();return true;
  }
}
