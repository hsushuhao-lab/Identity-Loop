import {Frustum,Group,Matrix4,Vector3} from 'three';
import {makePatrolGuard,buildTapHand} from './NightWitnesses.js';
import {buildPorter} from './NightTransfer.js';
import {porterStops} from '../story/NightPorter.js';
import {createAnnieCharacter} from './AnnieCharacter.js';

// At most one patrol apparition can occupy the hall. Keep its fitted face,
// the standing trainer and the tapping hand across incidents and floors.
export class ScareCast {
  constructor({renderer,camera,scene,composer,enabled,opening,audio}){
    Object.assign(this,{renderer,camera,scene,composer,enabled,opening,audio});
  }

  // A loaded portrait uses a different shader from its masked stand-in.
  prepareFace=face=>this.idle(()=>this.prepare(face));
  get guard(){return this.patrol??=makePatrolGuard(0,0,0,this.prepareFace);}
  get porter(){return this.transfer??=buildPorter(this.prepareFace);}
  get annie(){
    return this.trainer??=createAnnieCharacter(null,{posture:'standing',contactShadow:false});
  }
  get hand(){return this.glove??=buildTapHand();}

  prepare(model,upload=true){
    const {renderer,camera,scene,composer}=this;
    if(!model||renderer.getContext().isContextLost())return;
    // RenderPass draws into the composer. Compiling for the canvas here
    // would prepare the wrong color space and tone mapping variants.
    const target=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(composer.readBuffer);
      renderer.compile(model,camera,scene);
      if(!upload)return;
      const maps=new Set();
      model.traverse(node=>{
        const mat=node.material;
        if(mat?.map)maps.add(mat.map);
        if(mat?.bumpMap)maps.add(mat.bumpMap);
      });
      for(const map of maps)if(map.image)renderer.initTexture(map);
    }finally{renderer.setRenderTarget(target);}
  }

  // A sudden 180° turn also exposes materials outside the first view.
  // Submit only nearby, unseen variants when the driver supports parallel
  // compilation. Do not draw the reverse view or upload the room's maps.
  prepareBehind(){
    const {renderer,camera,zone}=this;
    if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
    const reverse=new Matrix4().makeRotationY(Math.PI).multiply(camera.matrixWorldInverse);
    const view=new Frustum().setFromProjectionMatrix(reverse.premultiply(camera.projectionMatrix));
    const point=new Vector3(),materials=new Set(),batch=new Group();
    zone.zoneGroup.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.material?.visible||materials.has(mesh.material)||
        renderer.properties.has(mesh.material)||mesh.children.length)return;
      if(point.setFromMatrixPosition(mesh.matrixWorld).distanceToSquared(camera.position)>100||
         !view.intersectsObject(mesh))return;
      materials.add(mesh.material);
      // A compile list references the originals without changing scene parenting.
      batch.children.push(mesh);
    });
    if(batch.children.length)this.prepare(batch,false);
  }

  idle(job){
    const zone=this.zone,revision=this.revision;
    if(!zone)return;
    const current=()=>zone===this.zone&&revision===this.revision&&this.enabled();
    const next=()=>{
      if(!current())return;
      // Hidden tabs suspend animation frames. Resume the queue on return.
      if(document.hidden){requestAnimationFrame(next);return;}
      job();
    };
    requestAnimationFrame(()=>{
      if(!current())return;
      if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:900});
      else setTimeout(next,64);
    });
  }

  enter(zone,id){
    this.zone=zone;
    zone.scareCast=this;
    this.id=id;
    this.warm();
  }

  warm(){
    if(!this.zone||!this.enabled())return;
    // Stagger work after the first presented frame. Nothing here is awaited
    // by opening, input, an encounter or a floor transition.
    this.revision=(this.revision??0)+1;
    const jobs=[()=>this.prepare(this.opening.prepareBadge(this.id))];
    if(this.id!=='skybridge'){
      jobs.push(()=>this.prepare(this.guard.root));
      if(porterStops[this.id])jobs.push(()=>this.prepare(this.porter.pose.root));
      jobs.push(()=>this.prepareBehind());
    }
    jobs.push(()=>this.audio.prepareScareSounds());
    if(this.id!=='skybridge'){
      jobs.push(()=>this.prepare(this.hand),()=>this.prepare(this.annie));
    }
    const step=()=>{
      jobs.shift()();
      if(jobs.length)this.idle(step);
    };
    this.idle(step);
  }

  leave(){
    // A rule apparition can still be watching the player on a floor change.
    // Detach before the floor's resource disposal traverses its children.
    this.opening.discardBadge();
    this.patrol?.root.removeFromParent();
    this.transfer?.pose.root.removeFromParent();
    this.trainer?.removeFromParent();
    this.glove?.removeFromParent();
    if(this.zone)this.zone.scareCast=null;
    this.zone=null;
  }
}
