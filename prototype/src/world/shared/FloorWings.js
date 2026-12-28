// FloorWings.js - rooms added to a finished floor.
//
//   const wing=addWing(zone,{
//     id:'2f_radiology', name:'放射科',            // roomAreas id is the name, or code where the room has a number: code:'203'
//     rect:[x1,z1,x2,z2],                         // clear inside area, wall face to wall face
//     height:3.2,
//     openings:[{axis:'x',at:-3.5,center:-5.5,width:1.6}],
//         // axis 'x': the existing wall runs along x at z=at; 'z': along z at x=at
//     shared:['south'],                           // sides that already have a wall
//     free:['east'],                              // sides where the floor simply goes on; an opening there is the whole side
//     glazed:['east'],                            // sides with a window band instead of masonry
//     sign:{title:'放射科',code:'',subtitle:''},   // plaque over the first opening, corridor side
//     parapet:['south',['north',3,9]], sky:map,   // open air: a wall to lean on, the whole side or from there to there,
//                                                 // and a printed night all round
//     horizon:[x1,z1,x2,z2],                      // how far that night has to reach, if other open places lie under it:
//     under:'8f_garden',                          // no ceiling, and the night belongs to that room
//     mass:[[x1,z1,x2,z2],...],                   // what of the building stands beyond a parapet: no night in front of it
//     beside:[['z',at,from,to],...],              // outer faces of the rooms next to an open place, which are not drawn from
//                                                 // there themselves; axis as for openings
//     floor:'floorTile', dado:0x4f6b60,           // painted lower wall, null for none
//     lamps:[{x,z,color,power,reach}],            // real lights (few!); tubes are drawn for tubes:[[x,z,turned]]
//     blind:{east:[z,...],south:[x,...]},          // doors that never open, painted on: no skirting across them
//     borrow:['1f_records',...],                  // instead of new lights: take these rooms' lamps, one for
//                                                 // each of lamps, while the player is nearer to this room
//     cells:[[x1,z1,x2,z2],...],                  // furniture is drawn together, one mesh for each part of the room
//     turn:2, shift:[dx,dz],                      // the whole room, drawn above where it was planned, is turned by that many
//                                                 // quarter turns about its own middle and then moved; through is given as it stands
//     mirror:true,                                // left and right change places first; what is written in it stays readable
//     through:[x1,z1,x2,z2],                      // walls of glass: drawn from anywhere in this part of the floor;
//                                                 // or a list of such parts
//     furnish(wing){ wing.put(...); wing.paper(...); wing.wall(...); }
//   Every opening, and every gap in a wall of its own, gets a door (RoomDoor.js): kind:'wood'|'iron'|'glass', leaf:'slide',
//   hinge:-1|1 (at which jamb, when there is room at both), shut:true (nobody left it open), bare:true (no door at all: the stage, a curtain).
//   });
//
// The opening is cut out of whatever stands on that wall line: masonry,
// skirting, panelling, paper and collision. Furniture is never cut; anything
// else found in the way is listed in zone.wingConflicts, which must stay empty.
import * as THREE from 'three';
import {addModel} from '../../art/NightFurnishings.js';
import {asset} from '../../art/ArtDetails.js';
import {face as stick,printed} from '../../art/LiftLanding.js';
import {finishMaterial} from '../../art/FinishSurface.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=THREE.Vector3,B=THREE.Box3;
const LOW=.06;
const structure=/WingLining|Skirting|NightWardJoinery|VerticalCore|MODELING_3F|BridgeHandrail|BridgeWindow|HospitalLocalizedWear|ArtRoot_Bridge$/;

function chain(object,root){
  const names=[];
  for(let node=object;node&&node!==root;node=node.parent)if(node.name)names.push(node.name);
  return names.join('<');
}

function volumeOf({axis,at,center,width,height=2.4,reach=.34}){
  const a=center-width/2,b=center+width/2;
  return axis==='x'
    ?new B(new V(a,0,at-reach),new V(b,height,at+reach))
    :new B(new V(at-reach,0,a),new V(at+reach,height,b));
}

// Everything of a triangle outside the opening is kept, exactly on the cut line.
function clipOutside(points,u,a,b,top){
  const kept=[];
  const split=(polygon,value,limit)=>{
    const inside=[],outside=[];
    for(let i=0;i<polygon.length;i++){
      const p=polygon[i],q=polygon[(i+1)%polygon.length],dp=value(p)-limit,dq=value(q)-limit;
      (dp<=0?outside:inside).push(p);
      if(dp<0&&dq>0||dp>0&&dq<0){
        const t=dp/(dp-dq),mid=p.map((v,k)=>v+(q[k]-v)*t);
        inside.push(mid);outside.push(mid);
      }
    }
    return [outside,inside];
  };
  let rest=points;
  for(const [value,limit] of [[p=>p[u],a],[p=>-p[u],-b],[p=>-p[1],-top]]){
    const [outside,inside]=split(rest,value,limit);
    if(outside.length>2)kept.push(outside);
    if(inside.length<3)return kept;
    rest=inside;
  }
  return kept;
}

/** Whether any triangle of the mesh stands in the opening. Most do not, and are left as they are. */
function touches(mesh,box,axis){
  const {index,attributes:{position}}=mesh.geometry,e=mesh.matrixWorld.elements,along=axis==='x'?0:2,across=axis==='x'?2:0;
  const key=['x','y','z'],a=box.min[key[along]],b=box.max[key[along]],near=box.min[key[across]],far=box.max[key[across]],top=box.max.y;
  const at=(axis,i)=>e[axis]*position.getX(i)+e[axis+4]*position.getY(i)+e[axis+8]*position.getZ(i)+e[axis+12];
  for(let i=0,n=index?index.count:position.count;i+2<n;i+=3){
    const p=index?index.getX(i):i,q=index?index.getX(i+1):i+1,r=index?index.getX(i+2):i+2;
    const w=(at(across,p)+at(across,q)+at(across,r))/3;if(w<near||w>far)continue;
    const up=at(along,p),uq=at(along,q),ur=at(along,r);if(Math.max(up,uq,ur)<=a||Math.min(up,uq,ur)>=b)continue;
    if(Math.min(at(1,p),at(1,q),at(1,r))<top)return true;
  }
  return false;
}
function cutSurface(mesh,box,axis){
  if(!touches(mesh,box,axis))return false;
  const source=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
  const names=Object.keys(source.attributes).filter(name=>name!=='position');
  const sizes=names.map(name=>source.attributes[name].itemSize);
  const u=axis==='x'?0:2,w=axis==='x'?2:0,key=['x','y','z'];
  const a=box.min[key[u]],b=box.max[key[u]],near=box.min[key[w]],far=box.max[key[w]];
  const position=source.attributes.position,world=mesh.matrixWorld,back=world.clone().invert();
  const out=[],p=new V();
  let removed=0;
  const vertex=i=>{
    p.fromBufferAttribute(position,i).applyMatrix4(world);
    const v=[p.x,p.y,p.z];
    names.forEach((name,k)=>{for(let c=0;c<sizes[k];c++)v.push(source.attributes[name].getComponent(i,c));});
    return v;
  };
  for(let i=0;i+2<position.count;i+=3){
    const triangle=[vertex(i),vertex(i+1),vertex(i+2)];
    const us=triangle.map(v=>v[u]),ws=triangle.map(v=>v[w]),mid=(ws[0]+ws[1]+ws[2])/3;
    if(Math.max(...us)<=a||Math.min(...us)>=b||Math.min(...triangle.map(v=>v[1]))>=box.max.y||mid<near||mid>far){out.push(...triangle);continue;}
    removed++;
    for(const polygon of clipOutside(triangle,u,a,b,box.max.y))for(let k=1;k<polygon.length-1;k++)out.push(polygon[0],polygon[k],polygon[k+1]);
  }
  if(!removed)return false;
  const geometry=new THREE.BufferGeometry(),points=new Float32Array(out.length*3);
  out.forEach((v,i)=>{p.set(v[0],v[1],v[2]).applyMatrix4(back);p.toArray(points,i*3);});
  geometry.setAttribute('position',new THREE.BufferAttribute(points,3));
  let offset=3;
  names.forEach((name,k)=>{
    const data=new Float32Array(out.length*sizes[k]);
    out.forEach((v,i)=>{for(let c=0;c<sizes[k];c++)data[i*sizes[k]+c]=v[offset+c];});
    geometry.setAttribute(name,new THREE.BufferAttribute(data,sizes[k]));offset+=sizes[k];
  });
  if(!mesh.geometry.userData?.sharedAsset)mesh.geometry.dispose();
  mesh.geometry=geometry;
  if(Array.isArray(mesh.material))mesh.material=mesh.material[0];
  return true;
}

const EDGE=.004;
/** Turned about the upright by whole quarters only: 1 along the axes as it was, 2 crosswise, 0 not at all square. */
const square=q=>{const w=Math.abs(q.w),y=Math.abs(q.y);if(Math.abs(q.x)>1e-3||Math.abs(q.z)>1e-3)return 0;return w>.9999||y>.9999?1:Math.abs(w-y)<1e-3?2:0;};
function pieces(box,cut,u){
  // left of the opening, right of it, and the masonry over the door
  const list=[],left=box.clone(),right=box.clone(),over=box.clone();
  left.max[u]=cut.min[u];right.min[u]=cut.max[u];
  over.min[u]=Math.max(box.min[u],cut.min[u]);over.max[u]=Math.min(box.max[u],cut.max[u]);over.min.y=cut.max.y;
  for(const part of [left,right,over])if(part.max[u]-part.min[u]>EDGE&&part.max.y-part.min.y>EDGE)list.push(part);
  return list;
}

/** Cuts one doorway out of the finished wall. Returns how deep the wall is there. */
export function cutOpening(zone,opening){
  const root=zone.zoneGroup,cut=volumeOf(opening),u=opening.axis==='x'?'x':'z',w=u==='x'?'z':'x';
  root.updateMatrixWorld(true);
  const found=[],bounds=new B(),scale=new V(),turn=new THREE.Quaternion(),spot=new V();
  let near=Infinity,far=-Infinity;
  root.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes?.position)return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    if(mesh.isInstancedMesh){if(!mesh.boundingBox)mesh.computeBoundingBox();bounds.copy(mesh.boundingBox);}
    else bounds.copy(mesh.geometry.boundingBox);
    bounds.applyMatrix4(mesh.matrixWorld);
    if(!bounds.intersectsBox(cut)||bounds.max.y<=LOW||bounds.min.y>=cut.max.y-EDGE)return;
    if(bounds.max[u]<=cut.min[u]+EDGE||bounds.min[u]>=cut.max[u]-EDGE)return;
    found.push({mesh,bounds:bounds.clone(),names:chain(mesh,root)});
  });
  for(const {mesh,bounds:box,names} of found){
    if(/ExteriorCampus|Hillside|ArtRoot_Exterior|SmallPropContacts/.test(names))continue;
    if(mesh.isInstancedMesh){
      const matrix=new THREE.Matrix4(),zero=new THREE.Matrix4().makeScale(0,0,0);
      let hidden=0;
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld);
        const part=mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
        if(part.intersectsBox(cut)){mesh.setMatrixAt(i,zero);hidden++;}
      }
      if(hidden){
        mesh.instanceMatrix.needsUpdate=true;
        if(!structure.test(names))(zone.wingConflicts??=[]).push(names||'instances');
      }
      continue;
    }
    mesh.matrixWorld.decompose(spot,turn,scale);
    const wall=mesh.userData.wallpaper===true,size=mesh.geometry.parameters;
    const plain=mesh.geometry.type==='BoxGeometry'&&size&&square(turn)&&!Array.isArray(mesh.material);
    const longWall=box.max[u]-box.min[u]>cut.max[u]-cut.min[u]&&!/^Wing_/.test(names);
    if(!(wall||structure.test(names)||longWall&&!mesh.userData.interactable)){
      (zone.wingConflicts??=[]).push(names||mesh.geometry.type+' '+box.min.toArray().map(v=>v.toFixed(2)));
      continue;
    }
    // A wall that only ends here, a corner, must not lose its end: move the opening.
    if(box.max[w]-box.min[w]>.9&&box.max[u]-box.min[u]<.5){(zone.wingConflicts??=[]).push('corner '+box.min.toArray().map(v=>v.toFixed(2)));continue;}
    if(wall){near=Math.min(near,box.min[w]);far=Math.max(far,box.max[w]);}
    if(!plain){cutSurface(mesh,cut,opening.axis);continue;}
    const inverse=mesh.parent.matrixWorld.clone().invert(),crosswise=square(mesh.parent.getWorldQuaternion(turn))===2;
    for(const part of pieces(box,cut,u)){
      const extent=part.getSize(new V()),piece=new THREE.Mesh(crosswise?new THREE.BoxGeometry(extent.z,extent.y,extent.x):new THREE.BoxGeometry(extent.x,extent.y,extent.z),mesh.material);
      part.getCenter(piece.position).applyMatrix4(inverse);
      piece.name=mesh.name;piece.userData={...mesh.userData};
      piece.castShadow=mesh.castShadow;piece.receiveShadow=mesh.receiveShadow;
      mesh.parent.add(piece);
    }
    mesh.removeFromParent();mesh.geometry.dispose();
  }
  for(let i=zone.colliders.length-1;i>=0;i--){
    const box=zone.colliders[i];
    if(!box?.isBox3||!box.intersectsBox(cut)||box.max[u]<=cut.min[u]+EDGE||box.min[u]>=cut.max[u]-EDGE||box.min.y>=cut.max.y-EDGE)continue;
    if(box.max[w]-box.min[w]>.9&&box.max[u]-box.min[u]<.5)continue;
    // Only what runs along the wall is masonry; a cupboard in the way stays, and is reported.
    if(box.max.y<1.2&&box.max[w]-box.min[w]>.3&&box.max[u]-box.min[u]<3){(zone.wingConflicts??=[]).push('collider '+box.min.toArray().map(v=>v.toFixed(2)));continue;}
    near=Math.min(near,box.min[w]);far=Math.max(far,box.max[w]);
    zone.colliders.splice(i,1,...pieces(box,cut,u));
  }
  return {near:Number.isFinite(near)?near:opening.at-.11,far:Number.isFinite(far)?far:opening.at+.11};
}

/** Where two rooms share a wall and a doorway, one of them is built first: the skirting of the other was laid across it. */
export function trimLinings(zone){
  const linings=[],box=new B();zone.zoneGroup.updateMatrixWorld(true);zone.zoneGroup.traverse(o=>{if(o.isMesh&&o.name==='WingLining'&&!o.isInstancedMesh)linings.push([o,new B().setFromObject(o)]);});
  for(const wing of zone.wings||[])for(const o of wing.openings){if(o.free)continue;const cut=volumeOf({...o,height:2.4});for(const [mesh,around] of linings)if(box.copy(around).intersectsBox(cut)&&mesh.parent!==wing.group)cutSurface(mesh,cut,o.axis);}
}

const steel=0x7f8a85,iron=0x2c3532;
function casing(group,opening,depth,paint){
  const {axis,center,width,height=2.4}=opening,mid=(depth.near+depth.far)/2,d=depth.far-depth.near+.07;
  const frame=addModel(group,`wing-casing-${width}-${height}-${d.toFixed(3)}-${paint}`,s=>{
    for(const side of [-1,1]){
      s.box(side*(width/2+.022),height/2,0,.085,height,d,paint);
      s.box(side*(width/2-.024),.17,0,.008,.34,d+.004,steel);
      s.box(side*(width/2+.03),1.02,d/2,.05,.12,.012,steel);
    }
    s.box(0,height+.03,0,width+.13,.085,d,paint);
    s.box(0,.004,0,width,.012,d-.02,steel);
    for(const z of [-d/2+.02,d/2-.02])s.box(0,.011,z,width,.006,.018,iron);
  });
  frame.name='WingCasing';
  if(axis==='x')frame.position.set(center,0,mid);
  else{frame.position.set(mid,0,center);frame.rotation.y=Math.PI/2;}
  return frame;
}

/** A doorway between two parts of the floor that stand already. */
export function openPassage(zone,opening,paint=0x55483a){
  const {axis,center,width}=opening,m=zone.gf.materials,depth=cutOpening(zone,opening),mid=(depth.near+depth.far)/2,deep=depth.far-depth.near+.02;
  const group=new THREE.Group();group.name='FloorPassage';zone.zoneGroup.add(group);
  if(axis==='x')zone.gf.buildFloor(group,zone.walkables,center,.001,mid,width,deep,m.floorTile);
  else zone.gf.buildFloor(group,zone.walkables,mid,.001,center,deep,width,m.floorTile);
  casing(group,opening,depth,paint);(zone.passages??=[]).push({...opening,near:depth.near,far:depth.far});
  // Through it the rooms on both sides are seen from one another.
  for(const wing of zone.wings||[]){
    const [x1,z1,x2,z2]=wing.rect,along=axis==='x',[a,b,c,d]=along?[z1,z2,x1,x2]:[x1,x2,z1,z2];if(center<c||center>d)continue;
    const inside=Math.abs(a-depth.far)<.35?1:Math.abs(b-depth.near)<.35?-1:0;if(inside)(wing.views??=[]).push({...opening,inside,outer:inside>0?depth.near:depth.far});
  }
}

const SIDES={north:['x',1,0,2],south:['x',3,0,2],west:['z',0,1,3],east:['z',2,1,3]};
const gaps=(a,b,holes)=>holes.reduce((runs,[l,r])=>runs.flatMap(([p,q])=>r<=p||l>=q?[[p,q]]:[[p,Math.max(p,l)],[Math.min(q,r),q]].filter(([m,n])=>n-m>.02)),[[a,b]]);

/** Where a room stands that was drawn somewhere else: turned about its own middle, then moved. at(x,z) of what was drawn. */
export function standing({rect:[x1,z1,x2,z2],turn=0,mirror=false,shift:[sx,sz]=[0,0]}){
  const n=((turn%4)+4)%4,side=mirror?-1:1,cx=(x1+x2)/2,cz=(z1+z2)/2,spin=(x,z)=>n===1?[z,-x]:n===2?[-x,-z]:n===3?[-z,x]:[x,z];
  const at=(x,z)=>{const [a,b]=spin((x-cx)*side,z-cz);return [a+cx+sx,b+cz+sz];};
  return {
    n,side,at,still:!n&&!mirror&&!sx&&!sz,
    point:p=>{const [x,z]=at(p[0],p[2]);return [x,p[1],z];},
    rect:([a,b,c,d])=>{const [p,q]=at(a,b),[r,t]=at(c,d);return [Math.min(p,r),Math.min(q,t),Math.max(p,r),Math.max(q,t)];},
    opening(o){const along=o.axis==='x',[x,z]=at(along?o.center:o.at,along?o.at:o.center),now=n%2?!along:along;return {...o,axis:now?'x':'z',at:now?z:x,center:now?x:z};},
    // Whether across a wall that runs along this axis one still counts the same way.
    across:axis=>{const [a,b]=axis==='x'?spin(0,1):spin(side,0);return a+b;}
  };
}

export function addWing(zone,spec){
  const {id,name=id,rect,height=3.2,openings=[],shared=[],glazed=[],parapet=[],sky=null,sign,floor='floorTile',ceiling='ceiling',dado=0x506a5f,casing:paint=0x55483a,lamps=[],tubes=[],furnish}=spec;
  const [x1,z1,x2,z2]=rect,gf=zone.gf,m=gf.materials,cx=(x1+x2)/2,cz=(z1+z2)/2,place=standing(spec);
  // The doorways are cut where the room will stand; the room itself is built where it was drawn and moved at the end.
  const free=new Set(spec.free||[]),sideOf=o=>o.axis==='x'?(cz>o.at?'north':'south'):cx>o.at?'west':'east';
  const depths=openings.map(o=>{if(free.has(sideOf(o)))return {near:o.at,far:o.at};const real=place.opening(o),d=cutOpening(zone,real),sign=place.across(o.axis),back=v=>o.at+sign*(v-real.at);return {near:Math.min(back(d.near),back(d.far)),far:Math.max(back(d.near),back(d.far))};});
  const firstBox=zone.colliders.length;
  const group=new THREE.Group();group.name='FloorWing_'+id;zone.zoneGroup.add(group);
  const wing={id,name,rect,height,open:!!sky||!!spec.under,group,zone,materials:m,openings:[],inner:[],door:null,point:spec.point||[cx,1.7,cz],lights:[],beside:spec.beside||[],under:spec.under||null};
  const paneGlass=Object.assign(m.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.2,depthWrite:false});
  gf.buildFloor(group,zone.walkables,cx,0,cz,x2-x1,z2-z1,m[floor]||m.floorTile);
  for(const [axis,at,a,b] of spec.beside||[]){const mid=(a+b)/2,long=b-a;gf.buildWall(group,[],axis==='x'?mid:at,height/2,axis==='x'?at:mid,axis==='x'?long:.03,height,axis==='x'?.03:long);}
  if(sky)nightSky(group,sky,rect,[...parapet,...free],spec.mass||[],spec.horizon||rect,place);else if(!spec.under)gf.buildCeiling(group,cx,height,cz,x2-x1,z2-z1,m[ceiling]);

  const holes={north:[],south:[],west:[],east:[]},cuts={north:[],south:[],west:[],east:[]};
  for(const [nth,opening] of openings.entries()){
    const depth=depths[nth],along=opening.axis==='x';
    const inside=along?cz>opening.at?1:-1:cx>opening.at?1:-1;
    const topped=opening.height??2.4,side=along?(inside>0?'north':'south'):inside>0?'west':'east';
    cuts[side].push([opening.center-opening.width/2,opening.center+opening.width/2,topped]);
    holes[side].push([opening.center-opening.width/2-.065,opening.center+opening.width/2+.065]);
    // The floor continues through the thickness of the wall, up to this room.
    const face=along?(inside>0?z1:z2):inside>0?x1:x2;
    const outer=inside>0?depth.near:depth.far,from=Math.min(outer,face),to=Math.max(outer,face);
    if(free.has(side)){
      const at=u=>along?[opening.center,1.7,u]:[u,1.7,opening.center];
      wing.openings.push({...opening,side,inside,outer,free:true,corridor:at(outer-inside*.95),door:at(outer)});continue;
    }
    if(along)gf.buildFloor(group,zone.walkables,opening.center,.001,(from+to)/2,opening.width,to-from+.02,m[floor]||m.floorTile);
    else gf.buildFloor(group,zone.walkables,(from+to)/2,.001,opening.center,to-from+.02,opening.width,m[floor]||m.floorTile);
    const lined={near:Math.min(depth.near,face),far:Math.max(depth.far,face)};
    casing(group,opening,lined,opening.paint??paint);
    // A gap between the old wall and this room would show the outside.
    if(shared.includes(side))for(const [low,high] of [[depth.far,lined.far],[lined.near,depth.near]])if(high-low>.02){
      const place=(u,y,length,tall)=>along
        ?gf.buildWall(group,zone.colliders,u,y,(low+high)/2,length,tall,high-low)
        :gf.buildWall(group,zone.colliders,(low+high)/2,y,u,high-low,tall,length);
      for(const s of [-1,1])place(opening.center+s*(opening.width/2+.11),height/2,.22,height);
      place(opening.center,(topped+height)/2,opening.width,height-topped);
    }
    const corridor=along?[opening.center,1.7,outer-inside*.95]:[outer-inside*.95,1.7,opening.center];
    const door=along?[opening.center,1.7,(from+to)/2]:[(from+to)/2,1.7,opening.center];
    wing.openings.push({...opening,side,inside,outer,corridor,door});
    if(sign&&wing.openings.length===1||opening.sign){
      const words=opening.sign||sign,wide=words.width||Math.min(2.1,Math.max(1.35,opening.width+.1)),tall=.38,y=Math.min(height-.22,topped+.31);
      const yaw=along?(inside>0?Math.PI:0):inside>0?-Math.PI/2:Math.PI/2,d=.03*-inside,at=along?[opening.center,y,outer+d]:[outer+d,y,opening.center];
      const plate=addModel(group,`wing-sign-${wide}`,s=>{s.box(0,0,0,wide,tall,.05,0x2c3532);s.box(0,-tall/2+.012,.008,wide,.02,.055,0xa18452);});
      plate.position.set(...at);plate.rotation.y=yaw;plate.scale.x=place.side;plate.name='WingSign';
      stick(plate,printed(512,Math.round(512*(tall-.06)/(wide-.05)),c=>{
        const h=Math.round(512*(tall-.06)/(wide-.05)),sub=words.subtitle;
        c.fillStyle='#17403b';c.fillRect(0,0,512,h);c.fillStyle='#ede4c6';c.textAlign='center';c.textBaseline='middle';
        c.font=`bold ${sub?44:58}px sans-serif`;c.fillText(words.title||name,256,sub?h*.36:h*.53,480);
        if(sub){c.fillStyle='#d8c48f';c.font='26px sans-serif';c.fillText(sub,256,h*.78,480);}
      }),wide-.05,tall-.06,0,.006,.027);
    }
  }
  const T=.22;
  for(const [side,[axis,at,a,b]] of Object.entries(SIDES)){
    if(free.has(side))continue;
    const face=rect[at],outward=side==='north'||side==='west'?-1:1,from=rect[a],to=rect[b];
    if(glazed.includes(side)){
      // Parapet, one long pane and a header, with posts every 1.6 m.
      const centre=face+outward*T/2,span=[from-(axis==='x'?T:0),to+(axis==='x'?T:0)],mid=(span[0]+span[1])/2,long=span[1]-span[0];
      const slab=(y,h)=>axis==='x'?gf.buildWall(group,zone.colliders,mid,y,centre,long,h,T):gf.buildWall(group,zone.colliders,centre,y,mid,T,h,long);
      slab(.45,.9);slab((2.7+height)/2,height-2.7);
      zone.colliders.push(axis==='x'?new B(new V(span[0],.9,centre-T/2),new V(span[1],2.7,centre+T/2)):new B(new V(centre-T/2,.9,span[0]),new V(centre+T/2,2.7,span[1])));
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(long,1.8),paneGlass);
      pane.position.set(axis==='x'?mid:centre,1.8,axis==='x'?centre:mid);if(axis!=='x')pane.rotation.y=Math.PI/2;pane.name='WingPane';group.add(pane);
      const posts=addModel(group,`wing-posts-${id}-${side}`,s=>{
        const n=Math.max(1,Math.round(long/1.6));
        for(let i=0;i<=n;i++){const p=span[0]+.04+i*(long-.08)/n;axis==='x'?s.box(p,1.8,centre,.07,1.8,.12,0x59655f):s.box(centre,1.8,p,.12,1.8,.07,0x59655f);}
        for(const y of [.92,2.68])axis==='x'?s.box(mid,y,centre-outward*.03,long,.05,.2,0x6d6148):s.box(centre-outward*.03,y,mid,.2,.05,long,0x6d6148);
      });
      posts.name='WingLining';
    }else if(parapet.some(p=>p===side||p[0]===side)){
      // Chest high, with a rail; the air above it stops everybody all the same.
      const part=parapet.find(p=>p[0]===side),centre=face+outward*T/2,a=part?part[1]:from-(axis==='x'?T:0),b=part?part[2]:to+(axis==='x'?T:0),mid=(a+b)/2,long=b-a;
      if(axis==='x')gf.buildWall(group,zone.colliders,mid,.5,centre,long,1,T);else gf.buildWall(group,zone.colliders,centre,.5,mid,T,1,long);
      zone.colliders.push(axis==='x'?new B(new V(a,1,centre-T/2),new V(b,3.2,centre+T/2)):new B(new V(centre-T/2,1,a),new V(centre+T/2,3.2,b)));
      const rail=addModel(group,`wing-parapet-${id}-${side}`,s=>{
        const put=(u,y,l,t,d,c)=>axis==='x'?s.box(u,y,centre,l,t,d,c):s.box(centre,y,u,d,t,l,c);
        put(mid,1.02,long,.05,.30,0x7d8078);put(mid,1.42,long,.045,.045,0x5d6a66);put(mid,1.24,long,.022,.022,0x5d6a66);
        const n=Math.max(1,Math.round(long/1.5));for(let i=0;i<=n;i++)put(a+.06+i*(long-.12)/n,1.23,.035,.40,.035,0x5d6a66);
      });
      rail.name='WingLining';
    }else if(!shared.includes(side)){
      const centre=face+outward*T/2;
      const brick=(p,q,y,h)=>axis==='x'?gf.buildWall(group,zone.colliders,(p+q)/2,y,centre,q-p,h,T):gf.buildWall(group,zone.colliders,centre,y,(p+q)/2,T,h,q-p);
      for(const [p,q] of gaps(from-(axis==='x'?T:0),to+(axis==='x'?T:0),cuts[side]))brick(p,q,height/2,height);
      for(const [p,q,top] of cuts[side])brick(p,q,(top+height)/2,height-top);
    }
    const runs=gaps(from,to,[...holes[side],...(spec.blind?.[side]||[]).map(at=>[at-.59,at+.59])].sort((a,b)=>a[0]-b[0]));
    const lining=addModel(group,`wing-lining-${id}-${side}`,s=>{
      for(const [p,q] of runs){
        const mid=(p+q)/2,long=q-p;
        const strip=(y,tall,thick,color)=>axis==='x'?s.box(mid,y,face-outward*thick/2,long,tall,thick,color):s.box(face-outward*thick/2,y,mid,thick,tall,long,color);
        strip(.07,.14,.03,0x2f3a35);
        if(dado!==null){strip(.55,.82,.008,dado);strip(.98,.045,.034,0x8a7a58);strip(1.012,.014,.05,0xa99a76);}
        else strip(.15,.012,.034,0x8a8b80);
      }
      if(!runs.length)s.box(cx,-.05,cz,.01,.01,.01,0);
    });
    lining.name='WingLining';lining.castShadow=false;
  }
  for(const [x,z,turned] of tubes)gf.buildCeilingLight(group,x,height-.05,z,.7,7,spec.tubeColor||0xe9efe2,!!turned);
  // Lights stay outside the hideable group: changing their number would rebuild every shader.
  // '4f_pantry#2' asks for a certain lamp of that room, counted from its last; null keeps the lamp the room's own.
  if(spec.borrow)wing.borrowed=lamps.flatMap((lamp,i)=>{const [from,nth]=spec.borrow[i]?.split('#')||[];return from?[{from,nth:nth?+nth:spec.borrow.slice(0,i).filter(name=>name===from).length,
    home:null,here:{position:new V(lamp.x,lamp.y??height-.55,lamp.z),color:new THREE.Color(lamp.color??0xdfe8d8),power:lamp.power??11,reach:lamp.reach??8.5}}]:[];});
  for(const lamp of lamps.filter((lamp,i)=>!spec.borrow||spec.borrow[i]===null)){
    const light=new THREE.PointLight(lamp.color??0xdfe8d8,lamp.power??11,lamp.reach??8.5,lamp.decay??2);
    light.position.set(lamp.x,lamp.y??height-.55,lamp.z);light.name='WingLamp_'+id;zone.zoneGroup.add(light);wing.lights.push(light);
  }

  wing.solid=(x,z,w,d,h=1,y=0)=>{const box=new B(new V(x-w/2,y,z-d/2),new V(x+w/2,y+h,z+d/2));zone.colliders.push(box);return box;};
  const offer=(object,data)=>{object.userData={interactable:true,...data};zone.interactables.push(object);return object;};
  /** One merged prop. kind names its shared geometry; build(s) draws it with +Z as its front. */
  wing.put=(kind,build,x,z,yaw=0,{y=0,solid=true,name,data,scale,pad=0}={})=>{
    const model=addModel(group,'wing-'+kind,build);
    model.name=name||'Wing_'+kind;model.position.set(x,y,z);model.rotation.y=yaw;if(scale)model.scale.setScalar(scale);
    model.updateWorldMatrix(true,false);
    if(solid){
      const box=new B().setFromObject(model);if(pad)box.expandByVector(new V(pad,0,pad));
      box.min.y=Math.max(0,box.min.y);zone.colliders.push(box);
      if(data)model.userData.footprint=box;
    }
    if(data)offer(model,data);
    return model;
  };
  /** A printed sheet, sign or screen. glow keeps it bright in the dark. */
  wing.paper=(map,w,h,x,y,z,yaw=0,{data,glow=false,pitch=0,name='WingPaper',roll=0}={})=>{
    const material=glow?new THREE.MeshBasicMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:.86});
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    sheet.position.set(x,y,z);sheet.rotation.set(pitch,yaw,roll,'YXZ');sheet.scale.x=place.side;sheet.name=name;sheet.geometry.name='WingSheet';group.add(sheet);
    if(data)offer(sheet,data);
    return sheet;
  };
  wing.offer=offer;
  wing.asset=(kind,x,z,yaw=0,size=[1,1,1],w=0,d=0,h=1)=>{const model=asset(group,kind,[x,0,z],size,yaw);if(w)wing.solid(x,z,w,d,h);return model;};
  /** A partition inside the room, with an optional gap [centre,width] at door height. */
  wing.wall=(ax,az,bx,bz,{gap,tall=height,thick=.16,over=2.35,...door}={})=>{
    const alongX=az===bz,from=alongX?Math.min(ax,bx):Math.min(az,bz),to=alongX?Math.max(ax,bx):Math.max(az,bz),at=alongX?az:ax;
    const build=(p,q,y,h)=>alongX?gf.buildWall(group,zone.colliders,(p+q)/2,y,at,q-p,h,thick):gf.buildWall(group,zone.colliders,at,y,(p+q)/2,thick,h,q-p);
    for(const [p,q] of gaps(from,to,gap?[[gap[0]-gap[1]/2,gap[0]+gap[1]/2]]:[]))build(p,q,tall/2,tall);
    if(gap&&tall>over)build(gap[0]-gap[1]/2,gap[0]+gap[1]/2,(over+tall)/2,tall-over);
    if(!gap)return;const hole={axis:alongX?'x':'z',at,center:gap[0],width:gap[1],height:over};
    casing(group,hole,{near:at-thick/2,far:at+thick/2},paint);wing.inner.push({...hole,thick,...door});
  };
  /** A partition window: parapet and header are solid, the opening stops everybody. */
  wing.window=(ax,az,bx,bz,{sill=1,head=2.1,thick=.16,tint=true}={})=>{
    const alongX=az===bz,mid=[(ax+bx)/2,(az+bz)/2],long=alongX?Math.abs(bx-ax):Math.abs(bz-az);
    const slab=(y,h)=>gf.buildWall(group,zone.colliders,mid[0],y,mid[1],alongX?long:thick,h,alongX?thick:long);
    slab(sill/2,sill);slab((head+height)/2,height-head);
    wing.solid(mid[0],mid[1],alongX?long:thick,alongX?thick:long,head-sill,sill);
    if(tint){const pane=new THREE.Mesh(new THREE.PlaneGeometry(long,head-sill),paneGlass);pane.position.set(mid[0],(sill+head)/2,mid[1]);if(!alongX)pane.rotation.y=Math.PI/2;pane.name='WingPane';group.add(pane);}
    const frame=addModel(group,`wing-window-${long.toFixed(2)}-${sill}-${head}`,s=>{
      for(const y of [sill+.02,head-.02])s.box(0,y,0,long,.06,thick+.08,0x4c3527);
      for(const x of [-long/2+.03,long/2-.03])s.box(x,(sill+head)/2,0,.06,head-sill,thick+.08,0x4c3527);
    });
    frame.position.set(mid[0],0,mid[1]);if(!alongX)frame.rotation.y=Math.PI/2;frame.name='WingCasing';
  };
  furnish?.(wing);
  if(!place.still)move(wing,place,zone.colliders.slice(firstBox));
  wing.through=spec.through||null;wing.outside=wing.open;wing.mass=(spec.mass||[]).map(place.rect);
  (zone.wings??=[]).push(wing);
  const first=wing.openings[0];
  if(zone.roomAreas&&first)zone.roomAreas.push({id:spec.code||name,label:name,rect:[...wing.rect],door:first.door,point:wing.point,corridor:first.corridor,protectedArea:false,kind:'wing',wing:true,accessDoorId:null,doorType:'open'});
  wing.parent=spec.parent||null;
  if(spec.cells){const cells=spec.cells.map(place.rect);wing.compact=()=>{wing.compact=null;drawTogether(wing,cells);};}
  return wing;
}

/** The finished room to where it stands. What is added to its group later may still be given in the drawn places. */
function move(wing,place,boxes){
  const [ox,oz]=place.at(0,0),spot=v=>{const [x,z]=place.at(v.x,v.z);v.x=x;v.z=z;};
  wing.group.scale.x=place.side;wing.group.rotation.y=place.n*Math.PI/2;wing.group.position.set(ox,0,oz);wing.group.updateMatrixWorld(true);
  for(const box of boxes){const [a,b,c,d]=place.rect([box.min.x,box.min.z,box.max.x,box.max.z]);box.min.x=a;box.min.z=b;box.max.x=c;box.max.z=d;}
  wing.drawn=wing.rect;wing.rect=place.rect(wing.rect);wing.point=place.point(wing.point);wing.place=place;
  for(const room of wing.clinics||[]){spot(room);room.yaw=place.side*(room.yaw||0)+place.n*Math.PI/2;}
  for(const o of wing.openings){
    const real=place.opening(o),sign=place.across(o.axis);
    o.outer=real.at+sign*(o.outer-o.at);o.inside*=sign;o.corridor=place.point(o.corridor);o.door=place.point(o.door);
    o.axis=real.axis;o.at=real.at;o.center=real.center;o.side=o.axis==='x'?(o.inside>0?'north':'south'):o.inside>0?'west':'east';
  }
  wing.inner=wing.inner.map(o=>place.opening(o));
  wing.beside=wing.beside.map(([axis,at,a,b])=>{const o=place.opening({axis,at,center:(a+b)/2});return [o.axis,o.at,o.center-(b-a)/2,o.center+(b-a)/2];});
  for(const light of wing.lights)spot(light.position);for(const loan of wing.borrowed||[])spot(loan.here.position);
}

/** Some wall pieces are streamed in after the doors were cut. Whatever of them hangs in or
    over a doorway goes: whole pieces up to a door's size, and the stretch across it of anything longer. */
export function clearDoorways(zone,root){
  const openings=[...(zone.wings||[]).flatMap(w=>w.openings.filter(o=>!o.free)),...(zone.passages||[])];
  if(!openings.length||!root)return 0;
  root.updateWorldMatrix(true,true);
  let gone=0;
  const p=new V(),box=new B();
  root.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||!mesh.geometry?.attributes?.position)return;
    const near=openings.filter(o=>{
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
      return box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld).intersectsBox(volumeOf({...o,height:2.78,reach:.8}));
    });
    if(!near.length)return;
    const source=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry,position=source.attributes.position,count=position.count;
    // Pieces are what hangs together: corners at the same place belong to one piece.
    const owner=new Int32Array(count).map((_,i)=>i),seen=new Map();
    const find=i=>{while(owner[i]!==i)i=owner[i]=owner[owner[i]];return i;};
    for(let i=0;i<count;i++){
      const key=[position.getX(i),position.getY(i),position.getZ(i)].map(v=>Math.round(v*2000)).join();
      if(seen.has(key))owner[find(i)]=find(seen.get(key));else seen.set(key,i);
      if(i%3===2){owner[find(i)]=find(i-1);owner[find(i-1)]=find(i-2);}
    }
    const boxes=new Map();
    for(let i=0;i<count;i++){
      const id=find(i);if(!boxes.has(id))boxes.set(id,new B().makeEmpty());
      boxes.get(id).expandByPoint(p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));
    }
    const drop=new Set();
    for(const [id,b] of boxes)for(const o of near){
      const along=o.axis==='x'?'x':'z',volume=volumeOf({...o,height:2.78,reach:.8});
      volume.min[along]-=.04;volume.max[along]+=.04;
      if(b.intersectsBox(volume)&&b.max[along]-b.min[along]<2.4)drop.add(id);
    }
    if(drop.size){
      const keep=[];for(let i=0;i<count;i+=3)if(!drop.has(find(i)))keep.push(i,i+1,i+2);
      const geometry=new THREE.BufferGeometry();
      for(const [name,a] of Object.entries(source.attributes)){
        const data=new a.array.constructor(keep.length*a.itemSize);
        const plain=!a.isInterleavedBufferAttribute;
        keep.forEach((from,to)=>{for(let c=0;c<a.itemSize;c++)data[to*a.itemSize+c]=plain?a.array[from*a.itemSize+c]:a.getComponent(from,c);});
        geometry.setAttribute(name,new THREE.BufferAttribute(data,a.itemSize,plain&&a.normalized));
      }
      mesh.geometry=geometry;gone+=drop.size;
    }
    for(const o of near)if(cutSurface(mesh,volumeOf(o),o.axis))gone++;
  });
  return gone;
}

// A furnished room is some eighty pieces with one finish. The first time it is seen they
// become a few meshes; the shapes are kept, so the next visit to the floor costs nothing.
const together=new Map();
function drawTogether(wing,cells){
  const back=new THREE.Matrix4(),middle=new V(),finish=finishMaterial(),groups=cells.map(()=>[]);
  wing.group.updateWorldMatrix(true,true);back.copy(wing.group.matrixWorld).invert();
  wing.group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material!==finish||mesh.children.length||mesh.userData.interactable||!mesh.visible||mesh.userData.moves)return;
    new B().setFromObject(mesh).getCenter(middle);
    const i=cells.findIndex(([x1,z1,x2,z2])=>middle.x>=x1&&middle.x<=x2&&middle.z>=z1&&middle.z<=z2);if(i>=0)groups[i].push(mesh);
  });
  groups.forEach((list,i)=>{
    if(list.length<2)return;
    const key=wing.id+'/'+i+'/'+list.length;
    if(!together.has(key)){
      // A lining that another room's doorway was cut out of has lost its index: all or none may have one.
      const parts=list.map(mesh=>{const g=mesh.geometry.clone();if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(back,mesh.matrixWorld));}),merged=mergeGeometries(parts);
      parts.forEach(g=>g.dispose());merged.userData={sharedAsset:true};together.set(key,merged);
    }
    const one=new THREE.Mesh(together.get(key),finish);one.name='WingTogether_'+i;one.castShadow=one.receiveShadow=true;
    for(const mesh of list)mesh.removeFromParent();
    wing.group.add(one);
  });
}

// Two rooms can share a lamp when nobody can stand in both. It burns where the player is
// nearer, and is dimmed out before it changes places, so nobody sees it go.
const apart=([x1,z1,x2,z2],eye)=>Math.hypot(Math.max(x1-eye.x,0,eye.x-x2),Math.max(z1-eye.z,0,eye.z-z2));
// The night over a room without a ceiling: a dome, seen from close to its middle. The map runs
// once round from west to west, and from 40 degrees below the horizon to straight overhead.
// What would stand inside the building, below its roof, is left out.
// The compass of the map is that of the building, however often the room was turned.
function nightSky(group,map,[x1,z1,x2,z2],air,mass,[h1,h2,h3,h4],{n:turned,side}){
  const R=Math.max(17,Math.hypot(h3-h1,h4-h2)/2+8),cx=(h1+h3)/2,cz=(h2+h4)/2,cy=1.6,low=-40,turns=44,rows=32,position=[],uv=[],far=1e3;
  // Where the building stands, from the floor to the eaves, there is no night: it would hang in the rooms.
  const shut=side=>!air.some(p=>p===side||p[0]===side),west=shut('west')?-far:x1-.3,east=shut('east')?far:x2+.3,north=shut('north')?-far:z1-.3,south=shut('south')?far:z2+.3;
  const rooms=mass.map(([a,b,c,d])=>[a,b,c,d]);
  if(shut('north'))rooms.push([west,-far,east,z1+.1]);if(shut('south'))rooms.push([west,z2-.1,east,far]);
  if(shut('west'))rooms.push([-far,north,x1+.1,south]);if(shut('east'))rooms.push([x2-.1,north,far,south]);
  const solids=rooms.map(([a,b,c,d])=>[[0,a,1],[0,c,-1],[1,0,1],[1,3.2,-1],[2,b,1],[2,d,-1]]);
  const point=(i,j)=>{const a=i/turns*Math.PI*2,e=(low+(90-low)*j/rows)*Math.PI/180;return [cx+R*Math.cos(e)*Math.sin(a),cy+R*Math.sin(e),cz+R*Math.cos(e)*Math.cos(a),i/turns,j/rows];};
  // A piece of the sky without what lies inside a block: cut along its six faces, the parts outside are kept.
  const without=(piece,faces)=>{
    const kept=[];
    for(const [k,at,sign] of faces){
      const out=[],rest=[];
      piece.forEach((p,n)=>{
        const q=piece[(n+1)%piece.length],dp=(p[k]-at)*sign,dq=(q[k]-at)*sign;(dp>0?rest:out).push(p);
        if(dp>0!==dq>0){const t=dp/(dp-dq),cut=p.map((v,c)=>v+(q[c]-v)*t);out.push(cut);rest.push(cut);}
      });
      if(out.length>2)kept.push(out);if(rest.length<3)return kept;piece=rest;
    }
    return kept;
  };
  for(let j=0;j<rows;j++)for(let i=0;i<turns;i++)for(const corners of [[[i,j],[i,j+1],[i+1,j+1]],[[i,j],[i+1,j+1],[i+1,j]]]){
    let pieces=[corners.map(c=>point(...c))];for(const faces of solids)pieces=pieces.flatMap(piece=>without(piece,faces));
    for(const piece of pieces)for(let n=2;n<piece.length;n++)for(const p of [piece[0],piece[n-1],piece[n]]){position.push(p[0],p[1],p[2]);uv.push(side*p[3]+turned/4,p[4]);}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map}));mesh.name='WingSky';group.add(mesh);
}

function shareLamps(zone,eye){
  // zone.loans: parts of the old floor that are lent a lamp, {rect,bias,borrowed}.
  // zone.lenders: parts of the old floor whose lamps may be lent, {id,rect,lights}.
  // One lamp may be promised to several rooms: it goes to the one the player is most clearly
  // nearer to, and is dark whenever two of them have an equal claim.
  const claims=zone.lampClaims??=claim(zone);
  for(const {light,home,loans} of claims){
    let best=null,first=-Infinity,second=-Infinity;
    for(const loan of loans){
      const lead=apart(loan.owner,eye)-apart(loan.rect,eye)+loan.bias;
      if(lead>first){second=first;first=lead;best=loan;}else if(lead>second)second=lead;
    }
    const here=first>0?best:null,place=here?here.here:home,edge=here?Math.min(first,first-second):-first,power=place.power*Math.min(1,Math.abs(edge)/3);
    if(light.userData.at!==(here||home)){light.userData.at=here||home;light.position.copy(place.position);light.color.copy(place.color);light.distance=place.reach;light.updateMatrixWorld();light.intensity=power;}
    else if(Math.abs(light.intensity-power)>.03||power===place.power)light.intensity=power;
  }
}
function claim(zone){
  const found=new Map();
  for(const list of [zone.wings,zone.loans||[]])for(const wing of list)for(const loan of wing.borrowed||[]){
    const owner=zone.wings.find(w=>w.id===loan.from)||zone.lenders?.find(w=>w.id===loan.from),light=owner?.lights[owner.lights.length-1-loan.nth];if(!light)continue;
    if(!found.has(light))found.set(light,{light,loans:[],home:{position:light.position.clone(),color:light.color.clone(),power:light.intensity,reach:light.distance}});
    found.get(light).loans.push({rect:wing.rect,owner:owner.rect,bias:wing.bias??5,here:loan.here});
  }
  return [...found.values()];
}

// A room round the corner costs nothing: it is drawn only from inside, or from
// where its doorway can be looked through.
export function showWings(zone,eye){
  if(!zone?.wings)return;
  // Inner rooms first: an outer room is drawn while the room behind it is.
  for(let i=zone.wings.length-1;i>=0;i--){
    const wing=zone.wings[i],[x1,z1,x2,z2]=wing.rect;
    const parts=wing.through?wing.through[0]?.length?wing.through:[wing.through]:[];
    let seen=eye.x>x1-.4&&eye.x<x2+.4&&eye.z>z1-.4&&eye.z<z2+.4||parts.some(([a,b,c,d])=>eye.x>a&&eye.x<c&&eye.z>b&&eye.z<d);
    // Where the floor simply goes on there is no doorway to look through; such a room says itself from where it is seen.
    for(const o of seen?[]:wing.views?[...wing.openings,...wing.views]:wing.openings){
      if(o.free&&wing.through)continue;
      const along=o.axis==='x',far=((along?eye.z:eye.x)-o.outer)*-o.inside,aside=Math.abs((along?eye.x:eye.z)-o.center)-o.width/2;
      if(far>-.5&&aside<.6+Math.max(0,far)*4.6){seen=true;break;}
    }
    wing.group.visible=seen;if(seen)wing.compact?.();
  }
  // Under its own sky, the view that is hung up behind the windows is out of place.
  const open=zone.wings.filter(w=>w.open);
  if(open.length){zone.windowView??=zone.zoneGroup.getObjectByName('ArtRoot_ExteriorCampus');if(zone.windowView)zone.windowView.visible=open.every(w=>apart(w.rect,eye)>3);}
  shareLamps(zone,eye);
  // A room behind a room: from the inner one the outer one can be seen, and what lies before that.
  for(const wing of zone.wings)if(wing.group.visible)for(let outer=wing;outer=outer.parent&&zone.wings.find(w=>w.id===outer.parent&&!w.group.visible);)outer.group.visible=true;
}
