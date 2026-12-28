import {Box3,Vector3,Ray,Raycaster} from 'three';

// Navigation for the knife stalker. It reads the same collider boxes and
// walkable meshes as the player, so a closed door stops him exactly where it
// stops the player. Cells are resolved on demand and forgotten whenever a
// collider appears, disappears or moves (doors, carts).

const DOWN=new Vector3(0,-1,0);

/** Ground probe over the zone's walkable meshes. Returns the floor height or null. */
/** How much higher than the floor one stands there: on a stage. Its box carries raised; he climbs it anywhere. */
export function liftAt(colliders,x,z){
  let lift=0;for(const box of colliders||[])if(box?.raised&&x>box.min.x-.1&&x<box.max.x+.1&&z>box.min.z-.1&&z<box.max.z+.1)lift=Math.max(lift,box.raised);
  return lift;
}
export function makeGroundProbe(walkables=[],{stepLimit=.35}={}){
  const caster=new Raycaster(),origin=new Vector3(),bounds=[];
  for(const mesh of walkables){
    mesh.updateWorldMatrix?.(true,false);
    bounds.push({mesh,box:new Box3().setFromObject(mesh)});
  }
  return (x,z,nearY=0)=>{
    origin.set(x,nearY+stepLimit+.02,z);
    caster.set(origin,DOWN);
    caster.far=stepLimit*2+.04;
    let best=null;
    for(const {mesh,box} of bounds){
      if(x<box.min.x-.01||x>box.max.x+.01||z<box.min.z-.01||z>box.max.z+.01)continue;
      const hit=caster.intersectObject(mesh,false)[0];
      if(hit&&(best===null||hit.point.y>best))best=hit.point.y;
    }
    return best;
  };
}

const signature=b=>b.min.x+','+b.min.y+','+b.min.z+','+b.max.x+','+b.max.y+','+b.max.z;

class MinHeap{
  constructor(){this.items=[];}
  get size(){return this.items.length;}
  push(node){
    const a=this.items;a.push(node);
    let i=a.length-1;
    while(i>0){const p=(i-1)>>1;if(a[p].f<=a[i].f)break;[a[p],a[i]]=[a[i],a[p]];i=p;}
  }
  pop(){
    const a=this.items,top=a[0],last=a.pop();
    if(a.length){
      a[0]=last;let i=0;
      for(;;){
        const l=i*2+1,r=l+1;let m=i;
        if(l<a.length&&a[l].f<a[m].f)m=l;
        if(r<a.length&&a[r].f<a[m].f)m=r;
        if(m===i)break;
        [a[m],a[i]]=[a[i],a[m]];i=m;
      }
    }
    return top;
  }
}

export class StalkerNav{
  /** berth: distances to keep from things where there is room to, as [[metres, how much longer a way may be for it]]. */
  constructor({colliders=[],groundAt=()=>0,cell=.25,radius=.28,floorY=0,bodyMin=.15,bodyMax=1.8,berth=null,opens=false,climbs=true}={}){
    // opens: a shut door that yields (RoomDoor.js) is on the way, not in the way.
    this.opens=opens;
    // He goes over the edge of a stage; the player takes the steps, and so do the arrows.
    this.climbs=climbs;
    this.berth=berth?.length?[...berth].sort((a,b)=>a[0]-b[0]):null;this.tightness=new Map();
    this.colliders=colliders;
    this.groundAt=groundAt;
    this.cell=cell;
    this.radius=radius;
    this.floorY=floorY;
    this.bodyMin=bodyMin;
    this.bodyMax=bodyMax;
    this.cache=new Map();
    this.known=new Map();
    this.revision=0;
    this._body=new Box3();
    this._ray=new Ray();
    this._hit=new Vector3();
    this.refresh();
  }

  index(v){return Math.round(v/this.cell);}
  key(ix,iz){return ix+':'+iz;}

  /** Notice doors that opened or closed since the last look. Returns true when the map changed. */
  refresh(){
    let changed=false;
    const seen=new Set();
    for(const box of this.colliders){
      if(!box?.isBox3)continue;
      seen.add(box);
      const now=box.isEmpty()?'empty':signature(box),before=this.known.get(box);
      if(before===now)continue;
      if(before!==undefined)this.forget(before);
      this.forget(now);
      this.known.set(box,now);
      changed=true;
    }
    for(const [box,before] of this.known){
      if(seen.has(box))continue;
      this.forget(before);
      this.known.delete(box);
      changed=true;
    }
    if(changed)this.revision++;
    return changed;
  }

  forget(sig){
    if(this.berth)this.tightness.clear();
    if(sig==='empty'||!this.cache.size)return;
    const [x0,,z0,x1,,z1]=sig.split(',').map(Number);
    const pad=this.radius+this.cell;
    const a=this.index(x0-pad),b=this.index(x1+pad),c=this.index(z0-pad),d=this.index(z1+pad);
    if((b-a+1)*(d-c+1)>this.cache.size*2){
      for(const key of this.cache.keys()){
        const [ix,iz]=key.split(':').map(Number);
        if(ix>=a&&ix<=b&&iz>=c&&iz<=d)this.cache.delete(key);
      }
      return;
    }
    for(let ix=a;ix<=b;ix++)for(let iz=c;iz<=d;iz++)this.cache.delete(this.key(ix,iz));
  }

  /** Exact body test at any point, used for every step the stalker takes. */
  blockedAt(x,z,radius=this.radius){
    const y=this.floorY;
    this._body.min.set(x-radius,y+this.bodyMin,z-radius);
    this._body.max.set(x+radius,y+this.bodyMax,z+radius);
    for(const box of this.colliders)if(box?.isBox3&&!box.isEmpty()&&!(this.climbs&&box.raised)&&!(this.opens&&box.yields)&&box.intersectsBox(this._body))return true;
    return false;
  }

  /** The shut door between two points a step apart, which has to be opened first. */
  doorBetween(a,b){
    if(!this.opens)return null;
    const y=this.floorY+1,r=.12;
    for(const box of this.colliders){
      if(!box?.yields||box.isEmpty()||y>box.max.y)continue;
      const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1));
      for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(x>box.min.x-r&&x<box.max.x+r&&z>box.min.z-r&&z<box.max.z+r)return box;}
    }
    return null;
  }

  canStand(x,z){
    if(this.blockedAt(x,z))return false;
    const ground=this.groundAt(x,z,this.floorY);
    return ground!==null&&ground!==undefined&&Math.abs(ground-this.floorY)<.2;
  }

  walkable(ix,iz){
    const key=this.key(ix,iz);
    let value=this.cache.get(key);
    if(value===undefined){
      value=this.canStand(ix*this.cell,iz*this.cell);
      this.cache.set(key,value);
    }
    return value;
  }

  /** What it costs to pass here on top of the distance: 0 in the open. */
  tight(ix,iz){
    if(!this.berth)return 0;
    const key=this.key(ix,iz);let value=this.tightness.get(key);
    if(value===undefined){
      value=0;for(const [metres,cost] of this.berth)if(this.blockedAt(ix*this.cell,iz*this.cell,metres)){value=cost;break;}
      this.tightness.set(key,value);
    }
    return value;
  }

  /** True when a straight walk between two points stays on free floor. */
  segmentClear(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    const steps=Math.max(1,Math.ceil(length/(this.cell*.5)));
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      if(!this.walkable(this.index(a.x+dx*t),this.index(a.z+dz*t)))return false;
      if(this.blockedAt(a.x+dx*t,a.z+dz*t))return false;
    }
    return true;
  }

  /** Sight between two heads. Low furniture does not hide a standing person. */
  lineOfSight(a,b,{eyeA=1.55,eyeB=1.55}={}){
    const y0=this.floorY+eyeA,y1=this.floorY+eyeB;
    this._ray.origin.set(a.x,y0,a.z);
    this._ray.direction.set(b.x-a.x,y1-y0,b.z-a.z);
    const length=this._ray.direction.length();
    if(length<1e-4)return true;
    this._ray.direction.multiplyScalar(1/length);
    for(const box of this.colliders){
      if(!box?.isBox3||box.isEmpty())continue;
      if(box.containsPoint(this._ray.origin))continue;
      if(this._ray.intersectBox(box,this._hit)&&this._hit.distanceTo(this._ray.origin)<length-.05)return false;
    }
    return true;
  }

  nearestWalkable(point,maxRadius=2.5){
    const cx=this.index(point.x),cz=this.index(point.z);
    if(this.walkable(cx,cz))return {x:cx*this.cell,z:cz*this.cell};
    const rings=Math.ceil(maxRadius/this.cell);
    for(let r=1;r<=rings;r++){
      let best=null,bestD=Infinity;
      for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
        if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
        if(!this.walkable(cx+dx,cz+dz))continue;
        const d=Math.hypot((cx+dx)*this.cell-point.x,(cz+dz)*this.cell-point.z);
        if(d<bestD){bestD=d;best={x:(cx+dx)*this.cell,z:(cz+dz)*this.cell};}
      }
      if(best)return best;
    }
    return null;
  }

  neighbours(ix,iz,out){
    out.length=0;
    const n=this.walkable(ix,iz-1),s=this.walkable(ix,iz+1),w=this.walkable(ix-1,iz),e=this.walkable(ix+1,iz);
    if(n)out.push(ix,iz-1,1);
    if(s)out.push(ix,iz+1,1);
    if(w)out.push(ix-1,iz,1);
    if(e)out.push(ix+1,iz,1);
    // A diagonal may not clip the corner of a wall.
    if(n&&w&&this.walkable(ix-1,iz-1))out.push(ix-1,iz-1,1.4142);
    if(n&&e&&this.walkable(ix+1,iz-1))out.push(ix+1,iz-1,1.4142);
    if(s&&w&&this.walkable(ix-1,iz+1))out.push(ix-1,iz+1,1.4142);
    if(s&&e&&this.walkable(ix+1,iz+1))out.push(ix+1,iz+1,1.4142);
    return out;
  }

  /**
   * A* over the lazy grid. When the goal cannot be reached (a closed door),
   * the path ends at the reachable point closest to it and `complete` is false.
   */
  findPath(from,to,{maxNodes=5000}={}){
    const start=this.nearestWalkable(from,1.2);
    if(!start)return null;
    const goal=this.nearestWalkable(to,1.2)||{x:to.x,z:to.z};
    const sx=this.index(start.x),sz=this.index(start.z),gx=this.index(goal.x),gz=this.index(goal.z);
    const h=(ix,iz)=>{const dx=Math.abs(ix-gx),dz=Math.abs(iz-gz);return Math.max(dx,dz)+.4142*Math.min(dx,dz);};
    const open=new MinHeap(),nodes=new Map(),buffer=[];
    const first={ix:sx,iz:sz,g:0,f:h(sx,sz),parent:null,closed:false};
    nodes.set(this.key(sx,sz),first);open.push(first);
    let best=first,bestH=h(sx,sz),expanded=0,reached=null;
    while(open.size&&expanded<maxNodes){
      const node=open.pop();
      if(node.closed)continue;
      node.closed=true;expanded++;
      const hn=h(node.ix,node.iz);
      if(hn<bestH){bestH=hn;best=node;}
      if(node.ix===gx&&node.iz===gz){reached=node;break;}
      this.neighbours(node.ix,node.iz,buffer);
      for(let i=0;i<buffer.length;i+=3){
        const ix=buffer[i],iz=buffer[i+1],g=node.g+buffer[i+2]*(1+this.tight(ix,iz)),key=this.key(ix,iz);
        const known=nodes.get(key);
        if(known){
          if(known.closed||known.g<=g)continue;
          // Push a fresh entry and let the stale one be skipped.
          known.closed=true;
        }
        const next={ix,iz,g,f:g+h(ix,iz),parent:node,closed:false};
        nodes.set(key,next);open.push(next);
      }
    }
    const end=reached||best;
    const cells=[];
    for(let n=end;n;n=n.parent)cells.push({x:n.ix*this.cell,z:n.iz*this.cell});
    cells.reverse();
    const points=this.smooth(cells);
    if(reached&&this.segmentClear(points[points.length-1],to))points.push({x:to.x,z:to.z});
    return {points,complete:!!reached,length:end.g*this.cell,gap:bestH*this.cell};
  }

  smooth(cells){
    if(cells.length<3)return cells.slice();
    const out=[cells[0]];
    let anchor=0;
    while(anchor<cells.length-1){
      let next=anchor+1;
      for(let probe=Math.min(cells.length-1,anchor+24);probe>anchor+1;probe--){
        if(this.segmentClear(cells[anchor],cells[probe])&&this.asRoomy(cells,anchor,probe)){next=probe;break;}
      }
      out.push(cells[next]);
      anchor=next;
    }
    return out;
  }

  /** A short cut may not lead nearer to things than the way it cuts off. */
  asRoomy(cells,from,to){
    if(!this.berth)return true;
    let worst=0;for(let i=from;i<=to;i++)worst=Math.max(worst,this.tight(this.index(cells[i].x),this.index(cells[i].z)));
    const a=cells[from],b=cells[to],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/(this.cell*.5)));
    for(let i=0;i<=n;i++)if(this.tight(this.index(a.x+(b.x-a.x)*i/n),this.index(a.z+(b.z-a.z)*i/n))>worst)return false;
    return true;
  }

  /** Walking distances from a point, out to maxDistance metres. */
  flood(from,maxDistance=22,maxCells=9000){
    const start=this.nearestWalkable(from,1.2);
    const result=[];
    if(!start)return result;
    const open=new MinHeap(),seen=new Map(),buffer=[];
    const sx=this.index(start.x),sz=this.index(start.z);
    open.push({ix:sx,iz:sz,f:0});seen.set(this.key(sx,sz),0);
    const limit=maxDistance/this.cell;
    while(open.size&&result.length<maxCells){
      const node=open.pop();
      if(node.f>seen.get(this.key(node.ix,node.iz)))continue;
      result.push({x:node.ix*this.cell,z:node.iz*this.cell,distance:node.f*this.cell});
      this.neighbours(node.ix,node.iz,buffer);
      for(let i=0;i<buffer.length;i+=3){
        const g=node.f+buffer[i+2];
        if(g>limit)continue;
        const key=this.key(buffer[i],buffer[i+1]);
        if(seen.has(key)&&seen.get(key)<=g)continue;
        seen.set(key,g);open.push({ix:buffer[i],iz:buffer[i+1],f:g});
      }
    }
    return result;
  }

  /** Free floor around a point: the smallest distance to a blocked cell, capped. */
  clearance(point,cap=1.5){
    const steps=Math.ceil(cap/this.cell),cx=this.index(point.x),cz=this.index(point.z);
    for(let r=1;r<=steps;r++){
      for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
        if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
        if(!this.walkable(cx+dx,cz+dz))return (r-1)*this.cell;
      }
    }
    return cap;
  }
}
