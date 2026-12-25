// A new floor asks for thirty or more shader programs. Asked for one at a time while the
// first picture is being drawn, they hold the whole page still. Here they are all asked
// for at once, the driver builds them side by side, and the picture waits behind a short
// fade instead of a frozen frame. Programs stay: a floor seen before is there at once.
import {Frustum,Matrix4,Vector3} from 'three';

export const SHADER_WAIT=Object.freeze({limit:6000,veilAfter:90,poll:16,kept:420});
export class FloorShaders{
  constructor({renderer,scene,camera,composer,zone,lights=null,veil=null,now=()=>performance.now()}){
    Object.assign(this,{renderer,scene,camera,composer,zone,lights,veil,now});
    this.done=null;this.waiting=null;this.kept=new Set();
  }
  get busy(){return !!this.waiting;}
  /** Called in place of drawing. True once this floor may be drawn. */
  ready(){
    const zone=this.zone();
    this.lights?.fill();
    if(!zone||zone===this.done)return true;
    if(this.renderer.getContext().isContextLost()){this.done=zone;return true;}
    if(this.waiting?.zone!==zone)this.begin(zone);
    return this.check();
  }
  /** For the time between two frames: is the floor still being got ready? */
  hold(){return this.busy&&this.waiting.zone===this.zone()&&!this.check();}
  begin(zone){
    const {renderer,scene,camera,composer}=this,target=renderer.getRenderTarget();
    let asked=new Set();
    try{
      camera.updateMatrixWorld();scene.updateMatrixWorld();
      // The picture is drawn into the composer; compiled for the canvas they would be other programs.
      renderer.setRenderTarget(composer.readBuffer);
      asked=renderer.compile(scene,camera)||asked;
    }catch(error){console.warn('[art] programs are built while drawing',error);}
    finally{renderer.setRenderTarget(target);}
    const parallel=renderer.extensions.has('KHR_parallel_shader_compile');
    this.waiting={zone,since:this.now(),need:parallel?this.inView(asked):new Set()};
  }
  /** Only what the first picture shows is waited for; the rest is finished meanwhile. */
  inView(asked){
    const {camera,scene}=this,need=new Set(),at=new Vector3();
    const view=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    scene.traverseVisible(o=>{
      if(!o.material||!(o.isMesh||o.isLine||o.isPoints||o.isSprite))return;
      const list=[].concat(o.material).filter(m=>asked.has(m));
      if(!list.length)return;
      const near=at.setFromMatrixPosition(o.matrixWorld).distanceToSquared(camera.position)<16;
      if(near||!o.frustumCulled||!o.geometry||view.intersectsObject(o))for(const m of list)need.add(m);
    });
    return need;
  }
  check(){
    const w=this.waiting;if(!w)return true;
    for(const m of w.need){const p=this.renderer.properties.get(m).currentProgram;if(!p||p.isReady())w.need.delete(m);}
    const waited=this.now()-w.since;
    if(w.need.size&&waited<SHADER_WAIT.limit){
      if(waited>SHADER_WAIT.veilAfter)this.veil?.classList.add('on');
      return false;
    }
    this.last={waited:Math.round(waited),left:w.need.size};
    this.done=w.zone;this.waiting=null;this.keep();
    // One picture first, then the fade.
    if(this.veil)requestAnimationFrame(()=>requestAnimationFrame(()=>this.veil.classList.remove('on')));
    this.settle?.();this.settle=null;
    return true;
  }
  /** Going back to a floor must not build everything again: three.js lets programs go with the last material. */
  keep(){
    for(const p of this.renderer.info.programs||[]){
      if(this.kept.size>=SHADER_WAIT.kept)return;
      if(!this.kept.has(p)){this.kept.add(p);p.usedTimes++;}
    }
  }
  settled(){
    if(!this.busy)return Promise.resolve();
    return new Promise(resolve=>{this.settle=resolve;const t=setInterval(()=>{if(!this.busy||this.check()){clearInterval(t);resolve();}},SHADER_WAIT.poll);});
  }
}
