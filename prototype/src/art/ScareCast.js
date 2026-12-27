import {Frustum,Group,Matrix4,Mesh,MeshBasicMaterial,Scene,Vector3,WebGLRenderTarget} from 'three';
import {makePatrolGuard,buildTapHand} from './NightWitnesses.js';
import {buildPorter} from './NightTransfer.js';
import {porterStops} from '../story/NightPorter.js';
import {HallSchedule} from './HallEncounter.js';
import {prepareHall} from './HallClearance.js';
import {buildScareKit} from './ScareStagings.js';
import {prepareHead,takeHead} from './ShadowHead.js';
import {prepareChild,takeChild} from './ChildFigure.js';

// At most one patrol apparition can occupy the hall. Keep its fitted face,
// the porter and the tapping hand across incidents and floors.
export class ScareCast {
  constructor({renderer,camera,scene,composer,enabled,opening,audio}){
    this.schedule=new HallSchedule();
    Object.assign(this,{renderer,camera,scene,composer,enabled,opening,audio});
    this.resident=new WeakSet();
    renderer?.domElement?.addEventListener('webglcontextrestored',()=>{
      this.resident=new WeakSet();
      this.warm();
    });
  }

  // A loaded portrait uses a different shader from its masked stand-in.
  prepareFace=face=>this.idle(()=>this.prepare(face));
  get guard(){return this.patrol??=makePatrolGuard(0,0,0,this.prepareFace);}
  get porter(){return this.transfer??=buildPorter(this.prepareFace);}
  get hand(){return this.glove??=buildTapHand();}
  // Never shown. It keeps the staged scares' shader programs resident.
  get kit(){return this.scareKit??=buildScareKit();}

  // compile() prepares shader programs but leaves vertex and index buffers
  // for the first visible draw. Stage small batches on a private 1px target.
  // Proxies share geometry only. No actor, light, or collider is added to play.
  stageGeometry(batch){
    const {renderer,camera}=this;
    if(renderer.getContext().isContextLost())return;
    const stage=this.stage??=new Scene();
    const material=this.stageMaterial??=new MeshBasicMaterial({colorWrite:false,depthWrite:false});
    const target=this.stageTarget??=new WebGLRenderTarget(1,1,{depthBuffer:false});
    const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap;
    const {autoUpdate,needsUpdate}=shadow;
    try{
      for(const geometry of batch){
        const proxy=new Mesh(geometry,material);
        proxy.frustumCulled=false;
        stage.add(proxy);
      }
      shadow.autoUpdate=shadow.needsUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(stage,camera);
      for(const geometry of batch)this.resident.add(geometry);
    }finally{
      stage.clear();
      renderer.setRenderTarget(previous);
      shadow.autoUpdate=autoUpdate;shadow.needsUpdate=needsUpdate;
    }
  }

  // The face of the running shadow is fetched after everything else, once, and stands ready before it is wanted.
  fetchHead(){
    void prepareHead().then(()=>this.idle(()=>{
      const head=this.shadowHead??=takeHead();if(!head)return;
      head.show(1);const jobs=[];this.prepareActor(head.root,jobs);
      const step=()=>{jobs.shift()?.();if(jobs.length)this.idle(step);else this.fetchChild();};step();
    }));
  }
  // And after it the rest of her, for the frights in which she stands there herself.
  fetchChild(){
    void prepareChild().then(()=>this.idle(()=>{
      const child=this.child??=takeChild();if(!child)return;
      const jobs=[];this.prepareActor(child.root,jobs);
      const step=()=>{jobs.shift()?.();if(jobs.length)this.idle(step);};step();
    }));
  }

  prepareActor(root,jobs){
    const pending=new Set();
    root.traverse(node=>{
      if(node.isMesh&&!this.resident.has(node.geometry))pending.add(node.geometry);
    });
    const geometries=[...pending];
    for(let i=0;i<geometries.length;i+=12){
      const batch=geometries.slice(i,i+12);
      jobs.unshift(()=>this.stageGeometry(batch));
    }
    this.prepare(root);
  }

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
    const current=()=>zone===this.zone&&revision===this.revision;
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
    if(!this.zone||!this.renderer)return;
    // Stagger work after the first presented frame. Nothing here is awaited
    // by opening, input, an encounter or a floor transition.
    this.revision=(this.revision??0)+1;
    // A player can cross floors with an expired countdown. Never build a rig
    // in that first encounter frame. The porter also visits silent shifts.
    this.preparing=true;
    const jobs=[],hall=this.id!=='skybridge',scares=this.enabled();
    if(scares)jobs.push(()=>this.prepare(this.opening.prepareBadge(this.id)));
    if(hall){
      jobs.push(()=>prepareHall(this.zone));
      if(scares)jobs.push(()=>this.prepareActor(this.guard.root,jobs));
      if(porterStops[this.id])jobs.push(()=>this.prepareActor(this.porter.pose.root,jobs));
      if(scares){
        jobs.push(()=>this.prepareBehind(),()=>this.prepareActor(this.hand,jobs));
        jobs.push(()=>this.prepareActor(this.kit,jobs));
        jobs.push(()=>this.fetchHead());
        for(const kind of ['step','wheel','knock'])jobs.push(()=>this.audio.prepareSpatialCue(kind));
      }
    }
    if(scares)jobs.push(()=>this.audio.prepareScareSounds());
    jobs.push(()=>{this.preparing=false;});
    const step=()=>{
      // A failed optional texture upload should not suppress the rest of the shift.
      try{jobs.shift()();}catch(error){console.warn('[art] hallway preparation',error);}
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
    this.glove?.removeFromParent();
    if(this.zone)this.zone.scareCast=null;
    this.zone=null;
  }
}
