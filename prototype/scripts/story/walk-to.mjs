// Goes somewhere on foot, for browser tests: the feet are the real W key, the collisions are the
// game's own, and only the head is turned from the page, where a player would use the mouse.

/** Walks to an object of this floor and looks at it. Gives back the name under the crosshair. */
export async function walkTo(page,id){
  const from=await page.evaluate(()=>window.__storyQA.controller.position.toArray());
  const tried=[];
  for(let attempt=0;attempt<8;attempt++){
    const path=await page.evaluate(({id,attempt})=>{
      const q=window.__storyQA,c=q.controller,zone=q.worldRouter.activeZoneInstance;
      const item=zone.interactables.find(o=>(o?.userData||o)?.id===id);
      if(!item)throw Error('not on this floor: '+id);
      if((item.userData||item).interactable===false)throw Error('nothing to press yet: '+id);
      zone.zoneGroup.updateMatrixWorld(true);
      const at=item.getWorldPosition?item.getWorldPosition(c.position.clone()):item.position;
      // Every spot the player can stand on, found from where they are now.
      const size=.2,free=(x,z)=>c.supportedHeight(x,z)!==null&&!c.checkCollision(x,z);
      const start=[0,0],seen=new Map([['0,0',null]]),next=[start],spots=[];
      const point=([i,j])=>[c.position.x+i*size,c.position.z+j*size];
      for(let n=0;n<next.length&&n<60000;n++){
        const here=next[n],[x,z]=point(here),far=Math.hypot(x-at.x,z-at.z);
        if(far>.75&&far<2.6)spots.push({here,far});
        for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const there=[here[0]+di,here[1]+dj],key=there.join();
          if(seen.has(key))continue;
          const [tx,tz]=point(there);
          if(!free(tx,tz)||!free((x+tx)/2,(z+tz)/2)){seen.set(key,undefined);continue;}
          seen.set(key,here);next.push(there);
        }
      }
      if(!spots.length)return {error:'no way on foot to '+id+' at '+[at.x,at.z].map(v=>v.toFixed(1))+', '+next.length+' spots seen'};
      // An arm's length away is best; when it cannot be seen from there, somewhere else.
      spots.sort((a,b)=>Math.abs(a.far-1.3)-Math.abs(b.far-1.3));
      const goal=spots[Math.min(spots.length-1,Math.floor(attempt*spots.length/8))].here;
      const cells=[];for(let cell=goal;cell;cell=seen.get(cell.join()))cells.unshift(point(cell));
      // Straight on wherever nothing is in between.
      const clear=([ax,az],[bx,bz])=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.1);for(let k=1;k<=n;k++)if(!free(ax+(bx-ax)*k/n,az+(bz-az)*k/n))return false;return true;};
      const path=[cells[0]];
      for(let k=0;k<cells.length-1;){let far=cells.length-1;while(far>k+1&&!clear(cells[k],cells[far]))far--;path.push(cells[far]);k=far;}
      // The head turns with every frame; the feet are the test's.
      const steer=window.__steer={path,at:1,done:path.length<2};
      const turn=()=>{
        if(steer!==window.__steer||steer.done)return;
        const [x,z]=path[steer.at],dx=x-c.position.x,dz=z-c.position.z;
        if(Math.hypot(dx,dz)<.16){if(++steer.at>=path.length){steer.done=true;return;}}
        else{c.yaw=Math.atan2(-dx,-dz);c.pitch=0;c.updateCameraRotation();}
        requestAnimationFrame(turn);
      };
      turn();
      return {path};
    },{id,attempt});
    if(path.error)throw Error(path.error);
    await page.keyboard.down('KeyW');
    const arrived=await page.waitForFunction(()=>window.__steer.done,null,{timeout:30000}).then(()=>true,()=>false);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(350);
    const seen=await page.evaluate(id=>{
      const q=window.__storyQA,c=q.controller,zone=q.worldRouter.activeZoneInstance;
      window.__steer=null;
      const item=zone.interactables.find(o=>(o?.userData||o)?.id===id);
      const at=item.getWorldPosition?item.getWorldPosition(c.position.clone()):c.position.clone().set(item.position.x,item.position.y??1.2,item.position.z);
      let current=null;
      for(const up of [0,.3,-.3,.6,-.6]){current=q.lookAt([at.x,at.y+up,at.z]).current;if(current===id)break;}
      return {current,at:c.position.toArray()};
    },id);
    tried.push({...seen,arrived});
    if(seen.current===id){
      const [x,,z]=seen.at;
      return {id,metres:Math.hypot(x-from[0],z-from[2]),from,to:seen.at};
    }
  }
  throw Error('walked there but cannot reach it: '+id+' '+JSON.stringify(tried));
}

/** Stands the player somewhere near what the story waits for, with nothing in between, and looks at
    it. Gives back its name, null when no object is waited for. Fails when nobody could press it. */
export function standBefore(page){
  return page.evaluate(()=>{
    const q=window.__storyQA,c=q.controller,zone=q.worldRouter.activeZoneInstance,o=q.identityRouteDirector.boundTarget?.object;
    if(!o?.isObject3D)return null;
    const id=o.userData.id,state={id,interactable:o.userData.interactable,layers:o.layers.mask,hidden:[]};
    for(let part=o;part;part=part.parent)if(!part.visible)state.hidden.push(part.name||part.type);
    if(state.interactable===false||!state.layers||state.hidden.length)throw Error('the story waits for something nobody can press: '+JSON.stringify(state));
    zone.zoneGroup.updateMatrixWorld(true);
    const at=o.getWorldPosition(c.position.clone());
    // Everywhere the player can get to on foot from where they are: nobody is put into a corner that has no way in.
    const size=.2,key=(x,z)=>Math.round(x/size)+','+Math.round(z/size),free=(x,z)=>c.supportedHeight(x,z)!==null&&!c.checkCollision(x,z),reached=new Set(),next=[[c.position.x,c.position.z]];reached.add(key(...next[0]));
    for(let n=0;n<next.length&&n<60000;n++){const [x,z]=next[n];for(const [dx,dz] of [[size,0],[-size,0],[0,size],[0,-size]]){const X=x+dx,Z=z+dz,k=key(X,Z);if(!reached.has(k)&&free(X,Z)&&free(x+dx/2,z+dz/2)){reached.add(k);next.push([X,Z]);}}}
    const onFoot=(x,z)=>[-1,0,1].some(i=>[-1,0,1].some(j=>reached.has(key(x+i*size,z+j*size))));
    // A door the story keeps shut may lie in between; then any place in front of the thing has to do.
    for(const walked of [true,false])for(const up of [0,.3,-.3,.6])for(const far of [1.2,1.6,.8,2.1,2.8,3.5])for(let turn=0;turn<24;turn++){
      const x=at.x+far*Math.cos(turn*Math.PI/12),z=at.z+far*Math.sin(turn*Math.PI/12);
      if(walked&&!onFoot(x,z))continue;
      c.teleport(x,1.7,z);
      if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
      if(q.lookAt([at.x,at.y+up,at.z]).current===id){if(!walked)(window.__notOnFoot??=[]).push(q.worldRouter.activeZoneId+' '+id);return id;}
    }
    throw Error('nowhere to stand and press '+id+' at '+at.toArray().map(v=>v.toFixed(2)));
  });
}
