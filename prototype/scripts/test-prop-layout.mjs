// Where things stand on the real floors: no placed prop passes through
// another, none stands pressed against the front of another, no notice hangs
// behind something, and lifts, doors and corridor mouths stay clear.
// Headless: the floors are built without a renderer. Run with:
//   node scripts/test-prop-layout.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';

// Canvases remember their words, so a notice can be told from a plain texture.
const canvas=()=>{
  const words=[],store={},context=new Proxy(store,{get:(o,k)=>k==='fillText'?t=>{words.push(String(t));}:k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
  return {words,getContext:()=>context,style:{}};
};
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:canvas};
const quiet=console.log,complain=console.error;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {EXPLORE_LAYOUT,WALL_MODELS}=await import('../src/art/ExplorationLayout.js');
const {propBox}=await import('../src/art/ExplorationProps.js');
const {HIDE_KINDS,installHidingSpots}=await import('../src/art/HidingSpots.js');

const ZONES=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','skybridge',
  'second_campus_1f','second_campus_2f','second_campus_5f','phantom_6f','b1_dispatch_hub','b2_archive','ward_service_annex'];
// Streamed furniture has no mesh here, so its measured size stands in for it.
const {FURNITURE}=await import('../src/art/FurnitureBodies.js'),STREAMED={plant:[-.29,0,-.226,.29,1.3,.191],...FURNITURE};
const V=THREE.Vector3,B=THREE.Box3;

let passed=0,failed=0;
function check(name,fn){
  try{fn();passed++;quiet('PASS',name);}
  catch(error){failed++;complain('FAIL',name,'\n   ',error.message);}
}
const none=(list,what)=>assert.equal(list.length,0,`${list.length} ${what}:\n      ${list.slice(0,12).join('\n      ')}\n`);
const flat=v=>`${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;

function namesOf(object,top){
  const names=[];
  for(let node=object;node&&node!==top;node=node.parent)if(node.name)names.push(node.name);
  return names.join('<');
}
const shown=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const solidMaterial=object=>[object.material].flat().some(m=>m&&m.visible!==false&&!(m.opacity<.3)&&m.blending!==THREE.AdditiveBlending);

// Every solid piece on the floor, one entry per mesh or instance.
function pieces(root){
  const list=[],matrix=new THREE.Matrix4();
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?.position||!shown(object)||!solidMaterial(object))return;
    if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();
    const bounds=object.geometry.boundingBox;
    if(!Number.isFinite(bounds.min.y+bounds.max.y+bounds.min.x+bounds.max.x))return;
    const names=namesOf(object,root);
    for(let i=0;i<(object.isInstancedMesh?object.count:1);i++){
      const world=object.isInstancedMesh?(object.getMatrixAt(i,matrix),matrix.clone().premultiply(object.matrixWorld)):object.matrixWorld;
      const box=bounds.clone().applyMatrix4(world),size=box.getSize(new V());
      list.push({object,world,box,size,names});
    }
  });
  return list;
}

// True when the surface of a piece, not just its bounds, runs through the box.
const triangle=new THREE.Triangle();
function cuts(piece,box){
  if(!piece.box.intersectsBox(box))return false;
  const position=piece.object.geometry.attributes.position,index=piece.object.geometry.index,count=index?index.count:position.count;
  for(let i=0;i+2<count;i+=3){
    ['a','b','c'].forEach((corner,k)=>triangle[corner].fromBufferAttribute(position,index?index.getX(i+k):i+k).applyMatrix4(piece.world));
    if(box.intersectsTriangle(triangle))return true;
  }
  return false;
}

const ROOM=/skirting|wainscot|floor|ceiling|wall(?!et)|stain|grime|wear|patina|shadow|dust|litter|light|glow|air|exterior|hillside|backdrop|landscape|window|pane|witness|attendant|trim|contacts?|inlay/i;
const DOOR=/AccessDoor|KeyedKnobDoor|Doorway|DoorInteraction|FireDoor|ReaderJamb/;
function roomPart(piece){
  const {size,box,names}=piece;
  return !names&&(size.y>2.2||size.x>3.3||size.z>3.3)||size.y<.05&&box.min.y<.08||box.min.y>2.95||
    /^VerticalCore_|^$/.test(names)&&(size.y<.2||size.y>2.2)||ROOM.test(names)&&!/Garden_|HidingSpot/.test(names);
}

const lines=new Map(Object.entries(EXPLORE_LAYOUT));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(scene,camera,controller);

for(const zoneId of ZONES){
  const zone=router.loadZone(zoneId),root=zone.zoneGroup;
  controller.position.y=1.7;
  installHidingSpots(zone,zoneId,{groundAt:(x,z)=>controller.supportedHeight(x,z),
    canStand:(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null});
  root.updateMatrixWorld(true);
  const all=pieces(root);
  // Groups that only collect things: their children are separate objects.
  const loose=new Set([root]);root.traverse(node=>{if(/^ArtRoot|^VerticalCore|_Zone$/.test(node.name)||node.parent===root&&node.children.length>25)loose.add(node);});

  // The props whose positions are written down by hand. front points to the side people use.
  const placed=[];
  for(const entry of lines.get(zoneId)||[])placed.push({id:entry.id,box:propBox(entry),hung:WALL_MODELS.includes(entry.model),own:/Explor/,
    front:new V(Math.sin(entry.yaw),0,Math.cos(entry.yaw)),faced:/^(vending|locker|desk|drawers|shelf|cart|workbench|bench)$/.test(entry.model)});
  for(const group of root.children.filter(child=>child.name.startsWith('Garden_')))placed.push({id:group.name+' '+flat(group.position),
    box:group.userData.footprint.clone(),own:group,front:new V(0,0,1).applyQuaternion(group.quaternion),faced:/drinks|tank/.test(group.name)});
  for(const spot of zone.hidingSpots||[]){
    const box=spot.collider.clone();box.max.y=HIDE_KINDS[spot.kind].height;
    placed.push({id:spot.id,box,own:spot.group,front:new V(Math.sin(spot.yaw),0,Math.cos(spot.yaw)),faced:true});
  }
  for(const name of ['VotiveTable','B2_ArchiveShelf_A']){
    const group=root.getObjectByName(name);
    if(group)placed.push({id:name,box:new B().setFromObject(group),own:group,front:new V(0,0,1).applyQuaternion(group.getWorldQuaternion(new THREE.Quaternion())),faced:true});
  }
  root.traverse(object=>{
    const size=STREAMED[object.name.replace(/^ArtAsset\//,'')];
    if(!size||!object.name.startsWith('ArtAsset/')||!shown(object))return;
    placed.push({id:object.name,streamed:true,own:object,box:new B(new V(...size.slice(0,3)),new V(...size.slice(3))).applyMatrix4(object.matrixWorld)});
  });
  const belongs=(piece,prop)=>{
    if(prop.own instanceof RegExp)return prop.own.test(piece.names);
    for(let node=piece.object;node;node=node.parent)if(node===prop.own)return true;
    return false;
  };
  const furniture=all.filter(piece=>!roomPart(piece));

  check(`${zoneId}: no placed prop passes through another thing`,()=>{
    const bad=[];
    for(let i=0;i<placed.length;i++){
      const prop=placed[i],inner=prop.box.clone().expandByVector(new V(-.04,-.03,-.04));
      if(prop.hung)inner.copy(prop.box);
      for(const other of placed.slice(i+1)){
        if(prop.streamed&&other.streamed)continue;
        if(inner.intersectsBox(other.box.clone().expandByScalar(-.02)))bad.push(`${prop.id} and ${other.id} at ${flat(prop.box.getCenter(new V()))}`);
      }
      if(prop.streamed)continue;
      const hit=furniture.find(piece=>!belongs(piece,prop)&&!/Garden_|HidingSpot|Explor|ArtAsset/.test(piece.names)&&cuts(piece,inner));
      if(hit)bad.push(`${prop.id} and ${hit.names||hit.object.geometry.type} at ${flat(hit.box.getCenter(new V()))}`);
    }
    none(bad,'overlaps');
  });

  check(`${zoneId}: nothing is pushed against the front of a cabinet, tank or machine`,()=>{
    const bad=[];
    for(const prop of placed.filter(item=>item.faced)){
      const {front,box}=prop,side=new V(Math.abs(front.z),0,Math.abs(front.x)),size=box.getSize(new V()),centre=box.getCenter(new V());
      const depth=Math.abs(front.x)*size.x+Math.abs(front.z)*size.z,width=side.dot(size);
      const reach=new B();
      for(const u of [-.3,.3])for(const d of [.04,.6])reach.expandByPoint(centre.clone().addScaledVector(front,depth/2+d).addScaledVector(side,width*u));
      reach.min.y=.15;reach.max.y=Math.min(1.6,box.max.y-.05);
      const near=placed.find(other=>other!==prop&&!/Chair/.test(other.id)&&other.box.intersectsBox(reach));
      const piece=near?null:furniture.find(item=>!belongs(item,prop)&&!DOOR.test(item.names)&&!/Garden_|HidingSpot|Explor|ArtAsset/.test(item.names)&&item.box.min.y<.9&&cuts(item,reach));
      if(near||piece)bad.push(`${prop.id} is blocked by ${near?.id||piece.names||piece.object.geometry.type} at ${flat((near||piece).box.getCenter(new V()))}`);
    }
    none(bad,'blocked fronts');
  });

  check(`${zoneId}: every notice can be read from somewhere in front of it`,()=>{
    const bad=[],ray=new THREE.Raycaster(),looked=new Set();
    for(const piece of all){
      const {object}=piece,map=[object.material].flat().find(m=>m?.map?.image?.words?.some(word=>word.trim()));
      const poster=/EraPosterFace|IdentityGuardReflectionPhoto$/.test(object.name);
      if(!map&&!poster||object.isInstancedMesh||object.geometry.type!=='PlaneGeometry'||looked.has(object))continue;
      looked.add(object);
      const bounds=object.geometry.boundingBox,size=bounds.getSize(new V()),middle=bounds.getCenter(new V());
      if(size.x<.2||size.y<.14)continue;
      const normal=new V(0,0,1).applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
      if(Math.abs(normal.y)>.5)continue;
      const at=object.localToWorld(middle.clone());
      let best=null,by='';
      for(const distance of [1,1.5,2,2.8,3.6]){
        const eye=at.clone().addScaledVector(normal,distance).setY(1.65);
        if(controller.supportedHeight(eye.x,eye.z)===null)continue;
        const lane=new B().setFromPoints([eye]).union(piece.box);
        const inWay=all.filter(other=>other.object!==object&&!DOOR.test(other.names)&&(other.object.parent!==object.parent||loose.has(object.parent))&&other.box.intersectsBox(lane));
        let hidden=0;
        for(let i=0;i<5;i++)for(let j=0;j<3;j++){
          const to=object.localToWorld(new V(middle.x+size.x*(i/4-.5)*.88,middle.y+size.y*(j/2-.5)*.84,middle.z)),way=to.sub(eye),far=way.length();
          ray.set(eye,way.normalize());ray.near=.05;ray.far=far-.03;
          const line=new B();
          const hit=inWay.find(other=>ray.ray.intersectBox(other.box,line.min)&&ray.intersectObject(other.object,false).length);
          if(hit){hidden++;by=hit.names||hit.object.geometry.type;}
        }
        if(best===null||hidden<best)best=hidden;
      }
      // The tarpaulin over the 1998 ambulance is meant to hide its number.
      if(/DrapedCover/.test(by))continue;
      if(best!==null&&best/15>.3)bad.push(`${map?map.map.image.words.slice(0,2).join(' '):object.name} at ${flat(at)} is ${Math.round(best/.15)}% behind ${by}`);
    }
    none(bad,'hidden notices');
  });

  check(`${zoneId}: signs do not cross or cover each other`,()=>{
    const signs=all.filter(piece=>piece.object.geometry.type==='PlaneGeometry'&&!piece.object.isInstancedMesh&&piece.size.y>.14&&Math.max(piece.size.x,piece.size.z)>.5&&
      [piece.object.material].flat().some(m=>m?.map?.image?.words?.some(word=>word.trim())));
    const bad=[];
    for(let i=0;i<signs.length;i++)for(const other of signs.slice(i+1)){
      const sign=signs[i];
      if(sign.object.parent===other.object.parent&&!loose.has(sign.object.parent))continue;
      const shared=sign.box.clone().expandByVector(new V(-.02,-.02,-.02).max(new V(...sign.size.toArray().map(v=>v<.06?.02:-.02)))).intersect(other.box);
      if(!shared.isEmpty()&&!DOOR.test(sign.names+other.names))bad.push(`${sign.object.material.map.image.words[0]} and ${other.object.material.map.image.words[0]} at ${flat(sign.box.getCenter(new V()))}`);
    }
    none(bad,'crossed signs');
  });

  check(`${zoneId}: tall props do not stand up into the notice above them`,()=>{
    const bad=[];
    const notices=all.filter(piece=>piece.object.geometry.type==='PlaneGeometry'&&[piece.object.material].flat().some(m=>m?.map?.image?.words?.some(word=>word.trim()))&&
      piece.size.y>.14&&Math.max(piece.size.x,piece.size.z)>.4&&!/Garden_|Explor|HidingSpot/.test(piece.names));
    for(const prop of placed.filter(item=>!item.hung&&!item.streamed))for(const notice of notices){
      const box=prop.box.clone().expandByVector(new V(notice.size.x<notice.size.z?.6:-.1,0,notice.size.z<notice.size.x?.6:-.1));
      const normal=new V(0,0,1).applyQuaternion(notice.object.getWorldQuaternion(new THREE.Quaternion()));
      const away=prop.box.getCenter(new V()).sub(notice.box.getCenter(new V())).dot(normal);
      if(Math.abs(normal.y)<.5&&away>0&&box.max.y>notice.box.min.y-.2&&box.intersectsBox(notice.box.clone().expandByVector(new V(0,.2,0))))
        bad.push(`${prop.id} under ${notice.object.material.map.image.words[0]} at ${flat(notice.box.getCenter(new V()))}`);
    }
    none(bad,'crowded notices');
  });

  check(`${zoneId}: the index of the floors hangs over no picture, notice or button`,()=>{
    const bad=[],boards=all.filter(piece=>/LandingDirectory/.test(piece.names)),hung=all.filter(piece=>!/LandingDirectory/.test(piece.names)&&!roomPart(piece)&&piece.box.min.y>.6&&piece.box.max.y<2.7&&Math.min(piece.size.x,piece.size.z)<.3);
    for(const board of boards){const front=board.box.clone().expandByVector(new V(board.size.x<board.size.z?.12:.04,.03,board.size.x<board.size.z?.04:.12));for(const piece of hung)if(cuts(piece,front))bad.push(`${piece.names||piece.object.geometry.type} at ${flat(piece.box.getCenter(new V()))}`);}
    none([...new Set(bad)],'things behind or on the index');
  });
  check(`${zoneId}: lifts, doors and corridor mouths have 1.4 m clear`,()=>{
    const openings=[],core=CORE_ORIGINS[zoneId];
    if(core){
      const half=zone.wardDoor?1.2:1.6;
      openings.push(['the lift',new B(new V(core[0]-1.1,.1,core[1]+2.3),new V(core[0]+1.1,2.1,core[1]+3.6))]);
      openings.push(['the lift hall mouth',new B(new V(core[0]-half+.05,.1,core[1]-5.4),new V(core[0]+half-.05,2.1,core[1]-2.6))]);
    }
    for(const [id,door] of [...Object.entries(zone.accessDoors||{}),...Object.entries(zone.keyedDoors||{})]){
      if(!door.closedBox)continue;
      const box=door.closedBox.clone(),size=box.getSize(new V()),alongX=size.x>size.z;
      box.expandByVector(alongX?new V(-.08,0,1.4):new V(1.4,0,-.08));box.min.y+=.1;box.max.y=Math.min(box.max.y-.1,box.min.y+2);
      openings.push(['door '+id,box]);
    }
    const bad=[],hung=all.filter(piece=>/IdentityGuardReflectionPhoto|EraPoster|IdentityFloorPhoto/.test(piece.names));
    for(const [id,box] of openings){
      for(const prop of placed)if(!prop.streamed&&prop.box.intersectsBox(box))bad.push(`${prop.id} in front of ${id}`);
      for(const piece of hung)if(piece.box.intersectsBox(box))bad.push(`${piece.names} hangs in front of ${id}`);
    }
    none([...new Set(bad)],'things in the way');
  });
}

quiet(`\n${passed} passed, ${failed} failed`);
process.exit(failed?1:0);
