import * as THREE from 'three';
import {attachSeal} from './ClosureNotice.js';
import {KIND,faceSpots,finishMaterial,kindOf,madeOf} from './FinishSurface.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Anchors are on the room side of the masonry. Yaw is in quarter turns.
const arrangements = {
  first_campus_1f: [
    ['queue',15.3,-1.55,-1,'夜間候位'],
    ['rain',-15.8,-.95,1,'訪客寄傘處']
  ],
  first_campus_2f: [
    ['linen',23.28,4.62,-1,'急診備用毯'],
    ['tea',9.2,-6.25,1,'值班茶水']
  ],
  first_campus_3f: [
    ['tea',6.25,2.70,0,'辦公室茶櫃'],
    ['files',-21.89,4.43,1,'行政留件'],
    ['archive',-11.47,-17.65,1,'科秘書舊卷'],
    ['archive',21.85,1.7,2,'院史索引'],
    ['peg',15.88,4.55,-1,'器材保養']
  ],
  first_campus_5f: [
    ['linen',2.0,-21.55,0,'手術巾備品'],
    ['files',-14.55,-.15,1,'手術同意書存查']
  ],
  first_campus_7f: [
    ['tea',7.87,.80,-1,'家屬奉茶'],
    ['coat',-7.87,4.62,1,'訪客外套']
  ],
  first_campus_8f: [
    ['archive',-12.0,-12.38,0,'展廊寄存']
  ],
  skybridge: [
    ['gauge',6.95,1.80,2,'西端伸縮縫'],
    ['gauge',52.9,-1.80,0,'東端風雨尺']
  ],
  second_campus_1f: [
    ['rain',77.8,-.55,-1,'山側值勤雨具'],
    ['files',69.0,-7.80,0,'訪客簿留存']
  ],
  second_campus_2f: [
    ['linen',76.85,4.30,2,'連通口備毯'],
    ['coat',62.2,-6.05,1,'夜班外套'],
    ['peg',77.8,-6.05,-1,'回放機檢修掛板'],
    ['coat',85.87,8.05,-1,'值班室衣鉤']
  ],
  b1_dispatch_hub: [
    ['peg',8.85,-13.75,-1,'工務線盤'],
    ['files',-2.15,2.85,2,'交車單留存']
  ],
  b2_archive: [
    ['archive',-2.95,1.85,2,'封存室移交架'],
    ['files',4.85,-.75,-1,'舊案索引']
  ],
  ward_service_annex: [
    ['peg',3.25,7.89,2,'檢修前室工具板'],
    ['linen',-5.89,.25,1,'工務擦拭布']
  ],
  phantom_6f: [
    ['files',3.85,-1.15,-1,'急救演練講義']
  ]
};

const enamel=0x526b67, timber=0x654a38, lip=0x947451, brass=0xb69961, steel=0x98a49e;
const dark=0x363e3a, cream=0xd8ccaa, wine=0x794a42, blue=0x546d77, linen=0xb6baaa;
const geometries=new Map();

// Batch static parts once per finished piece. The text face remains independently pickable.
// Parts are written straight into one buffer: a furnished floor is some twenty thousand of
// them, and an object for each is what used to cost the time.
const tint=new THREE.Color(),turn=new THREE.Matrix4(),angles=new THREE.Euler();
let room=4096,store={position:new Float32Array(room*3),normal:new Float32Array(room*3),color:new Float32Array(room*3),spot:new Float32Array(room*4),made:new Float32Array(room)};
function grow(needed){
  while(room<needed)room*=2;
  for(const k in store){const next=new Float32Array(room*({spot:4,made:1}[k]??3));next.set(store[k]);store[k]=next;}
}
const forms=new Map(),about=new THREE.Matrix4();
function shapes() {
  const faces=[],same=new Map();
  let stuff=null,count=0,parts=0;
  // A part before it is turned: its points, normals, triangles and place on its own face.
  function part(g,shape='free',size=null){
    const position=g.attributes.position.array,normal=g.attributes.normal.array,n=position.length/3;
    return {position,normal,n,index:g.index?.array??null,spot:faceSpots(position,normal,n,shape,size)};
  }
  const again=(key,make)=>same.get(key)??same.set(key,make()).get(key);
  function put(p,color,x,y,z,rx=0,ry=0,rz=0,wear,made){
    const {position:P,normal:N,n}=p;if(count+n>room)grow(count+n);
    const {position,normal,color:C,spot,made:M}=store;
    tint.set(color);const {r,g,b}=tint;
    // Turned about x, then y, then z, as the pieces were drawn.
    const e=turn.makeRotationFromEuler(angles.set(rx,ry,rz,'ZYX')).elements,still=!rx&&!ry&&!rz;
    for(let i=0,o=count*3;i<n;i++,o+=3){
      const a=P[i*3],h=P[i*3+1],d=P[i*3+2],u=N[i*3],v=N[i*3+1],w=N[i*3+2],light=wear?wear(a,h,d):1;
      if(still){position[o]=a+x;position[o+1]=h+y;position[o+2]=d+z;normal[o]=u;normal[o+1]=v;normal[o+2]=w;}
      else{
        position[o]=e[0]*a+e[4]*h+e[8]*d+x;position[o+1]=e[1]*a+e[5]*h+e[9]*d+y;position[o+2]=e[2]*a+e[6]*h+e[10]*d+z;
        normal[o]=e[0]*u+e[4]*v+e[8]*w;normal[o+1]=e[1]*u+e[5]*v+e[9]*w;normal[o+2]=e[2]*u+e[6]*v+e[10]*w;
      }
      C[o]=r*light;C[o+1]=g*light;C[o+2]=b*light;
    }
    spot.set(p.spot,count*4);M.fill(madeOf(stuff??made??kindOf(color),(parts*.6180339887)%1),count,count+n);
    if(p.index)for(let i=0;i<p.index.length;i++)faces.push(p.index[i]+count);else for(let i=0;i<n;i++)faces.push(i+count);
    count+=n;parts++;
  }
  // A flat double-sided piece: its points twice over, one set wound for each side.
  function loose(points,index,c,x,y,z,yaw,wear,made){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setIndex(index);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(points.length/3*2),2));g.computeVertexNormals();
    put(part(g),c,x,y,z,0,yaw,0,wear,made);
  }
  return {
    /** Everything after this is made of cloth, wood, metal… until of() lets the colour decide again. */
    of(name){stuff=name?KIND[name]:null;},
    box:(x,y,z,w,h,d,c,rz=0,ry=0,rx=0)=>put(again('b'+w+'|'+h+'|'+d,()=>part(new THREE.BoxGeometry(w,h,d),'box',[w,h,d])),c,x,y,z,rx,ry,rz),
    rounded:(x,y,z,w,h,d,r,c,rx=0,wear)=>put(again('r'+w+'|'+h+'|'+d+'|'+r,()=>part(new RoundedBoxGeometry(w,h,d,1,r),'box',[w,h,d])),c,x,y,z,rx,0,0,wear),
    block:(x,y,z,w,h,d,r,c,rx=0,ry=0,wear)=>put(again('r'+w+'|'+h+'|'+d+'|'+r,()=>part(new RoundedBoxGeometry(w,h,d,1,r),'box',[w,h,d])),c,x,y,z,rx,ry,0,wear),
    cylinder:(x,y,z,top,bottom,h,c,rx=0,rz=0,sides=Math.max(top,bottom)>.24?28:Math.max(top,bottom)<.045?8:16)=>put(again('c'+top+'|'+bottom+'|'+h+'|'+sides,()=>part(new THREE.CylinderGeometry(top,bottom,h,sides),'cylinder',[Math.max(top,bottom),h])),c,x,y,z,rx,0,rz),
    /** A label, card or print lying on a surface: one face, looking to +Z until it is turned. */
    plate:(x,y,z,w,h,c,rz=0,ry=0,rx=0)=>put(again('p'+w+'|'+h,()=>part(new THREE.PlaneGeometry(w,h))),c,x,y,z,rx,ry,rz),
    /** A box that stands with its back and foot out of sight. face: +1 or -1 along z. */
    spine:(x,y,z,w,h,d,c,rz=0,face=1)=>put(again('s'+face+w+'|'+h+'|'+d,()=>{
      const g=new THREE.BoxGeometry(w,h,d),keep=[...g.index.array.slice(0,18),...g.index.array.slice(face>0?24:30,face>0?30:36)];g.setIndex(keep);return part(g,'box',[w,h,d]);
    }),c,x,y,z,0,0,rz),
    /** A bent pipe or cable through the points. */
    tube(points,r,c,steps=points.length*3,round=.5){
      const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'catmullrom',round);
      put(part(new THREE.TubeGeometry(path,steps,r,r<.007?3:r<.014?5:7)),c,0,0,0);
    },
    /** One moulded piece: its side view [[z,y],...] drawn out along x. */
    shell(x,y,z,outline,width,c,wear){
      const shape=new THREE.Shape();outline.forEach(([u,v],i)=>i?shape.lineTo(-u,v):shape.moveTo(-u,v));shape.closePath();
      const g=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false});
      put(part(g.rotateY(Math.PI/2).translate(-width/2,0,0)),c,x,y,z,0,0,0,wear);
    },
    /** A leaf with a folded midrib, seen from both sides. lift: how steeply it leaves the stem. */
    blade(x,y,z,long,wide,yaw,lift,droop,c,steps=4){
      const at=[],index=[];
      for(let j=0;j<=steps;j++){
        const t=j/steps,w=wide*Math.sin(Math.PI*Math.min(1,.06+.94*t)**.72)*.5,out=long*t*Math.cos(lift),up=long*(t*Math.sin(lift)-droop*t*t);
        for(const u of [-1,0,1])at.push(u*w,up+Math.abs(u)*w*.32,out);
      }
      const n=at.length/3;
      for(let j=0;j<steps;j++)for(let i=0;i<2;i++){const a=j*3+i;index.push(a,a+3,a+1,a+1,a+3,a+4);index.push(n+a,n+a+1,n+a+3,n+a+1,n+a+4,n+a+3);}
      loose([...at,...at],index,c,x,y,z,yaw,(u,v,w)=>.72+.34*w/long+(Math.abs(u)<1e-6?.22:0),KIND.leaf);
    },
    /** Hanging cloth in folds, seen from both sides: w wide along x, from top down to foot. */
    drape(x,top,z,w,foot,folds,depth,c,spread=1,yaw=0){
      const nx=Math.round(folds*4),ny=4,at=[],index=[];
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,fold=Math.sin(u*folds*Math.PI*2+Math.sin(u*9)*.8);
        at.push((u-.5)*w*(1+(spread-1)*v),top+(foot-top)*v+.012*fold*v*v,depth*(.55+.45*v)*fold+.012*Math.sin(v*5+u*11));
      }
      const n=at.length/3,row=nx+1;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*row+i;index.push(a,a+row,a+1,a+1,a+row,a+row+1);index.push(n+a,n+a+1,n+a+row,n+a+1,n+a+row+1,n+a+row);}
      loose([...at,...at],index,c,x,0,z,yaw,(u,v,d)=>.9+.16*d/depth,KIND.cloth);
    },
    /** One shape used many times, a leaf or a petal: turned about y, then tipped, then rolled, and sized.
        make() returns {position,index,normal}; the shape is worked out once for all models. */
    form(key,make,x,y,z,yaw,pitch,roll,size,c,wear,made,spin=0){
      if(!forms.has(key)){
        const {position,index}=make(),g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();forms.set(key,part(g));
      }
      const p=forms.get(key),{position:P,normal:N,n}=p;if(count+n>room)grow(count+n);
      const {position,normal,color:C,spot,made:M}=store;tint.set(c);const {r,g,b}=tint;
      turn.makeRotationFromEuler(angles.set(pitch,yaw,roll,'YXZ'));if(spin)turn.multiply(about.makeRotationY(spin));
      const e=turn.elements;
      for(let i=0,o=count*3;i<n;i++,o+=3){
        const a=P[i*3],h=P[i*3+1],d=P[i*3+2],u=N[i*3],v=N[i*3+1],w=N[i*3+2],light=wear?wear(a,h,d):1;
        position[o]=(e[0]*a+e[4]*h+e[8]*d)*size+x;position[o+1]=(e[1]*a+e[5]*h+e[9]*d)*size+y;position[o+2]=(e[2]*a+e[6]*h+e[10]*d)*size+z;
        normal[o]=e[0]*u+e[4]*v+e[8]*w;normal[o+1]=e[1]*u+e[5]*v+e[9]*w;normal[o+2]=e[2]*u+e[6]*v+e[10]*w;
        C[o]=r*light;C[o+1]=g*light;C[o+2]=b*light;
      }
      spot.set(p.spot,count*4);M.fill(madeOf(made??stuff??KIND.leaf,(parts*.6180339887)%1),count,count+n);
      for(let i=0;i<p.index.length;i++)faces.push(p.index[i]+count);
      count+=n;parts++;
    },
    /** Everything drawn since from, turned about y and set down at x,y,z. */
    turn(from,x,y,z,yaw=0){const {position:P,normal:N}=store,c=Math.cos(yaw),q=Math.sin(yaw);for(let i=from*3;i<count*3;i+=3){const a=P[i],d=P[i+2],u=N[i],w=N[i+2];P[i]=a*c+d*q+x;P[i+1]+=y;P[i+2]=d*c-a*q+z;N[i]=u*c+w*q;N[i+2]=w*c-u*q;}},
    /** How much has been drawn so far; move(from) sends every later point through at(x,y,z)->[x,y,z]. */
    mark:()=>count,
    move(from,at){const P=store.position;for(let i=from;i<count;i++){const q=at(P[i*3],P[i*3+1],P[i*3+2]);P[i*3]=q[0];P[i*3+1]=q[1];P[i*3+2]=q[2];}},
    ring:(x,y,z,r,wire,c,rx=0,ry=0,around=wire<.006?4:7)=>put(again('t'+r+'|'+wire+'|'+around,()=>part(new THREE.TorusGeometry(r,wire,around,r<.09?14:24))),c,x,y,z,rx,ry),
    oval:(x,y,z,rx,ry,rz,c,wear)=>put(again('o'+rx+'|'+ry+'|'+rz,()=>part(new THREE.SphereGeometry(1,...(Math.max(rx,ry,rz)<.03?[6,4]:Math.max(rx,ry,rz)<.10?[10,7]:[16,10])).scale(rx,ry,rz))),c,x,y,z,0,0,0,wear),
    lathe:(x,y,z,profile,c,wear,sides=24)=>put(again('l'+sides+'|'+profile,()=>{const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),sides);g.normalizeNormals();return part(g);}),c,x,y,z,0,0,0,wear),
    sheet(x,y,z,width,depth,c,yaw,fold){
      const g=new THREE.PlaneGeometry(width,depth,6,6).rotateX(-Math.PI/2);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,fold(p.getX(i),p.getZ(i)));
      g.computeVertexNormals();
      put(part(g),c,x,y,z,0,yaw,0,(u,h,v)=>.87+.08*Math.sin(u*65)*Math.cos(v*26)+Math.min(h*5,.16),KIND.plain);
    },
    cloth:(outline,z,c)=>{
      const shape=new THREE.Shape();
      outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
      shape.closePath();
      put(part(new THREE.ExtrudeGeometry(shape,{depth:.021,bevelEnabled:false})),c,0,0,z,0,0,0,undefined,KIND.cloth);
    },
    merge(){
      const merged=new THREE.BufferGeometry(),add=(name,from,size)=>merged.setAttribute(name,new THREE.BufferAttribute(from.slice(0,count*size),size));
      add('position',store.position,3);add('normal',store.normal,3);add('color',store.color,3);add('faceSpot',store.spot,4);add('madeOf',store.made,1);
      merged.setIndex(new THREE.BufferAttribute(count>65535?new Uint32Array(faces):new Uint16Array(faces),1));
      return merged;
    }
  };
}

function modelGeometry(kind,build){
  if(!geometries.has(kind)){
    const s=shapes();build(s);
    const geometry=s.merge();geometry.userData.sharedAsset=true;geometries.set(kind,geometry);
  }
  return geometries.get(kind);
}

export function addModel(root,kind,build){
  const model=new THREE.Mesh(modelGeometry(kind,build),finishMaterial());
  model.castShadow=model.receiveShadow=true;root.add(model);
  return model;
}

export function addFurnitureInstances(root,kind,build,positions){
  const mesh=new THREE.InstancedMesh(modelGeometry(kind,build),finishMaterial(),positions.length);
  const transform=new THREE.Matrix4();
  positions.forEach(([x,y,z],index)=>mesh.setMatrixAt(index,transform.makeTranslation(x,y,z)));
  mesh.name=kind;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
  mesh.receiveShadow=true;root.add(mesh);
  return mesh;
}

function cabinet(s){
  s.box(0,.075,.31,1.14,.15,.35,dark);
  s.box(0,.421,.30,1.23,.68,.44,timber);
  for(const x of [-.305,.305]){
    s.box(x,.432,.529,.58,.57,.022,enamel);
    s.box(x,.432,.542,.50,.47,.012,0x465c58);
    s.box(x,.64,.560,.12,.019,.034,brass);
  }
  s.box(0,.775,.30,1.28,.05,.48,lip);
}

function foldedLinen(s){
  for(let side=0;side<2;side++)for(let i=0;i<3+side;i++){
    const x=-.295+side*.58+(i%2)*.014,y=.831+i*.069,z=.31+(i%2)*.013;
    s.box(x,y,z,.47,.062,.337,i%2===0?linen:cream);
    s.box(x-.15,y,z+.171,.019,.045,.008,side?blue:enamel);
    s.box(x,y-.014,z+.172,.397,.006,.006,0x85857c);
  }
}

function wornWardLinen(s){
  // A pulled corner and two pushed-back folds break the silhouette of the pile.
  for(let stack=0;stack<2;stack++){
    for(let layer=0;layer<3+stack;layer++){
      const x=(stack?1:-1)*.275+layer*.008,y=.800+layer*.055;
      const z=.293-.012*layer,shade=layer%2?0xb7b7a2:0xc8c4ac;
      const fold=(u,v)=>.015*Math.cos(v*8)+.005*Math.cos(u*32+v*20)+Math.max(0,-u-.08)*.14;
      s.box(x,y+.023,z,.417,.044,.32,shade,0,layer*.012);
      s.sheet(x,y+.049,z,.418,.319,shade,layer*.012,fold);
      s.sheet(x,y+.05,z+.14,.414,.020,stack?blue:enamel,layer*.012,(u,v)=>fold(u,v+.14));
      s.sheet(x,y+.05,z+.109,.413,.004,0x8f8c72,layer*.012,(u,v)=>fold(u,v+.109));
    }
  }
}

function teaService(s,withCups=true){
  s.box(0,.81,.31,.94,.021,.34,enamel);
  s.cylinder(-.25,1.01,.29,.095,.099,.38,0x748579);
  s.cylinder(-.25,1.225,.29,.063,.09,.052,brass);
  s.cylinder(-.25,1.272,.29,.061,.061,.043,cream);
  s.ring(-.147,1.08,.29,.076,.012,timber);
  if(!withCups)return;
  for(const x of [.095,.31]){
    s.cylinder(x,.829,.34,.082,.069,.012,cream);
    s.cylinder(x,.887,.34,.060,.047,.104,0xc8c3ab);
    s.cylinder(x,.941,.34,.050,.050,.003,dark);
    s.ring(x+.066,.892,.34,.023,.007,brass);
  }
}

function wornTeaService(s){
  // Polished high spots on a chipped enamel bottle and its screw cap.
  const bottle=[ [0,0],[.068,0],[.088,.016],[.092,.055],[.094,.23],[.089,.276],
    [.065,.30],[.051,.308],[.049,.334],[.041,.339],[.041,.297],[0,.292] ];
  s.box(0,.81,.31,.97,.02,.39,0x435751);
  for(const x of [-.465,.465])s.box(x,.833,.31,.014,.028,.39,0x757b62);
  for(const z of [.123,.497])s.box(0,.831,z,.94,.025,.014,0x747b63);
  s.ring(-.257,.824,.285,.103,.007,0x594537,-Math.PI/2);
  s.lathe(-.283,.82,.266,bottle,0x759079,(x,y,z)=>{
    const chip=Math.sin(x*420+y*190+z*184)*Math.cos(y*163+z*83);
    if(chip>.77&&(y<.051||y>.265))return .29;
    return .89+.16*Math.sin(x*11+z*20)+.04*Math.sin(y*357);
  });
  s.lathe(-.283,1.146,.266,[[0,0],[.051,0],[.056,.008],[.057,.039],[.05,.048],[0,.048]],0x917d59,
    (x,y,z)=>.83+.17*Math.cos(29*Math.atan2(x,z)));
  s.ring(-.283,1.172,.266,.056,.004,0xa99a78,-Math.PI/2);
  s.ring(-.181,1.016,.266,.057,.01,0x5d503b);
  for(const [x,z,size] of [[.052,.318,1],[.275,.263,.88]]){
    s.lathe(x,.82,z,[[0,0],[.039,0],[.057,.009],[.061,.016],[.047,.018],[0,.012]],0x9b9781);
    s.lathe(x,.833,z,[[0,0],[.035*size,0],[.043*size,.019],[.051*size,.078],
      [.049*size,.084],[.044*size,.083],[.041*size,.071],[.033*size,.015],[0,.015]],0xd8c7a5,
      (u,y,v)=>.92+.09*Math.cos(v*17)+.05*Math.sin(u*90+y*87));
    s.ring(x+.053*size,.881,z,.025,.009,0x9f8d6c);
    s.cylinder(x,.898,z,.039*size,.036*size,.003,0x35291d);
  }
  s.sheet(.22,.823,.429,.38,.118,0x8e806d,-.07,(u,v)=>.009*Math.cos(u*27+v*31)+.012);
  for(const offset of [-.042,.04])s.sheet(.22,.825,.429+offset,.375,.009,0x6e4f45,-.07,
    (u,v)=>.009*Math.cos(u*27+(v+offset)*31)+.012);
}

function bindings(s,x,y,z,count){
  const covers=[blue,wine,0x596953,timber,0x8e8068];
  for(let i=0;i<count;i++){
    const h=.27+(i%3)*.024,xx=x+i*.065;
    s.box(xx,y+h/2,z,.059,h,.207,covers[i%5]);
    s.box(xx,y+h*.72,z+.106,.038,.065,.006,cream);
    s.box(xx,y+.036,z+.106,.051,.011,.006,brass);
  }
}

function archiveTray(s){
  bindings(s,-.49,.8,.29,8);
  s.box(.29,.852,.31,.36,.103,.27,0x99815f);
  s.box(.29,.913,.31,.374,.018,.282,lip);
  s.box(.29,.925,.31,.026,.008,.28,cream);
  s.box(.29,.927,.31,.36,.008,.023,cream);
}

function galleryDeposit(s){
  bindings(s,-.49,.8,.26,7);
  for(const [offset,color] of [[0,0x6d5145],[.016,0x82755e],[.038,0x494f45]]){
    s.box(.26,.809+offset,.322,.45,.018,.308,color,0,-.08);
    s.box(.27,.815+offset,.463,.425,.006,.012,0x9c926f,0,-.08);
  }
  // Negative sleeves trail from the album instead of covering its caption.
  for(const [x,z,turn] of [[.22,.332,-.19],[.35,.316,.18]]){
    s.sheet(x,.862,z,.162,.230,0x958b6f,turn,(u,v)=>.003+Math.pow(Math.abs(v)*8,4)*.007);
    for(const dz of [-.064,0,.064]){
      s.box(x,.868,z+dz,.104,.003,.052,0x45463d,0,turn);
      s.box(x-.017,.870,z+dz,.058,.002,.030,0x666852,0,turn);
    }
  }
}

function wallRack(s,kind){
  for(const x of [-.46,.46])s.box(x,1.52,.016,.056,.10,.066,steel);
  s.box(0,1.39,.082,1.16,.78,.12,kind==='peg'?timber:enamel);
  s.box(0,1.39,.15,1.09,.705,.026,kind==='peg'?0x625b49:dark);
  s.box(0,1.01,.192,1.21,.037,.24,lip);
  if(kind==='peg'){
    for(const [i,x] of [-.4,-.25,-.1].entries()){
      const y=1.49-i*.042;
      s.cylinder(x,y-.132,.203,.014,.019,.23,steel);
      s.ring(x,y,.203,.036,.011,steel);s.box(x,y+.01,.183,.018,.02,.049,brass);
    }
    s.box(.25,1.51,.205,.045,.052,.1,brass);
    for(let i=0;i<3;i++)s.ring(.25,1.377,.219+i*.014,.143-i*.007,.011,i===0?dark:0x656157);
    s.box(.399,1.205,.241,.018,.165,.019,dark,-.16);
  }else{
    for(let i=0;i<3;i++){
      const x=-.35+i*.35;
      s.box(x,1.34,.175,.28,.37,.022,[cream,linen,0xc9b49a][i],(i-1)*.025);
      s.box(x,1.534,.21,.12,.033,.026,brass);
      for(let row=0;row<4;row++)s.box(x-.022,1.44-row*.054,.194,.163-(row%2)*.054,.008,.005,0x72746b);
      s.box(x,1.115,.22,.31,.115,.09,enamel);
    }
  }
}

function coatHooks(s){
  s.box(0,1.70,.037,.83,.09,.076,timber);
  for(const x of [-.28,0,.28]){
    s.box(x,1.70,.102,.028,.066,.086,brass);
    s.cylinder(x,1.734,.14,.018,.012,.04,brass);
  }
  s.ring(-.23,1.68,.136,.045,.006,brass);
  s.box(-.23,1.61,.125,.31,.016,.027,lip);
  s.cloth([[-.23,1.65],[-.39,1.58],[-.48,1.27],[-.392,1.21],[-.344,1.36],
    [-.374,.93],[-.245,.91],[-.17,.926],[-.073,.94],[-.108,1.36],[-.057,1.22],[.025,1.26],[-.058,1.57]],.128,0x536465);
  s.box(-.228,1.284,.156,.009,.594,.008,0x394949,-.013);
  s.box(-.307,1.233,.157,.069,.07,.006,0x697876);
  s.ring(.26,1.65,.125,.075,.010,timber);
  s.box(.26,1.495,.137,.27,.20,.072,0x846a50);
  s.box(.26,1.54,.184,.266,.073,.025,timber);
  s.box(.26,1.508,.202,.037,.044,.009,brass);
}

function rainStand(s){
  s.box(0,.055,.28,.86,.11,.38,dark);
  for(const x of [-.40,.40])for(const z of [.12,.45])s.cylinder(x,.29,z,.012,.012,.47,steel);
  for(const z of [.12,.45])s.box(0,.535,z,.82,.025,.026,brass);
  for(const x of [-.4,0,.4])s.box(x,.535,.285,.025,.025,.33,brass);
  for(const [i,x] of [-.26,.03,.24].entries()){
    const h=.74+i*.054,z=.27+(i%2)*.077;
    s.cylinder(x,.39,z,.058,.014,.54,[wine,blue,enamel][i]);
    s.cylinder(x,.116,z,.014,.009,.016,steel);
    s.cylinder(x,.68,z,.007,.008,.16,steel);
    s.box(x,.77,z,.018,.18,.018,lip);s.ring(x+.031,.854,z,.032,.009,timber);
    s.cylinder(x,.52,z,.051,.047,.022,0x968576);
  }
}

function gauge(s){
  for(const x of [-.43,.43])s.box(x,.48,.027,.061,.14,.10,dark);
  s.box(0,.496,.077,1.10,.425,.075,enamel);
  s.box(0,.530,.124,.99,.115,.031,cream);
  for(let i=0;i<21;i++)s.box(-.451+i*.045,.54,.142,.005,i%5?.039:.085,.006,dark);
  s.box(.09,.536,.155,.015,.118,.013,wine);
  for(const x of [-.49,.49])for(const y of [.337,.655])s.box(x,y,.124,.019,.019,.01,brass);
}

function bedsideRack(s,variant){
  // Between two beds, clear of the bedside numbers and above the nightstand.
  const y=1.82;
  for(const x of [-.27,.27])s.box(x,y,.010,.038,.11,.036,steel);
  s.box(0,y,.028,.64,.30,.045,timber);
  s.box(0,y-.12,.10,.66,.025,.155,lip);
  for(const x of [-.27,.27])s.box(x,y-.06,.08,.026,.12,.09,brass);
  if(variant===0){
    for(let i=0;i<3;i++)s.box(-.135+i*.117,y+.055,.095+i*.008,.183,.245,.013,[cream,blue,linen][i],(i-1)*.08);
    s.box(0,y-.046,.173,.6,.066,.018,enamel);
  }else if(variant===1){
    for(const x of [-.13,.12]){
      s.box(x,y-.063,.132,.191,.064,.076,linen);
      s.box(x,y+.016,.132,.191,.084,.055,cream);
      s.box(x-.056,y+.013,.164,.016,.138,.006,blue);
    }
  }else{
    s.cylinder(-.11,y-.004,.112,.047,.043,.195,cream);
    s.cylinder(-.11,y+.104,.112,.036,.035,.02,brass);
    s.box(.082,y-.007,.081,.158,.197,.012,0xac8775,-.06);
    s.box(.10,y-.064,.151,.214,.076,.022,enamel);
  }
}

function label(root,title,at,width){
  const tag=globalThis.document.createElement('canvas');tag.width=384;tag.height=72;
  const ctx=tag.getContext('2d');ctx.fillStyle='#4b5751';ctx.fillRect(0,0,384,72);
  ctx.strokeStyle='#b5a382';ctx.lineWidth=3;ctx.strokeRect(5,5,374,62);
  ctx.textAlign='center';ctx.font='600 34px sans-serif';ctx.fillStyle='#eee1c6';ctx.fillText(title,192,48,348);
  const map=new THREE.CanvasTexture(tag);map.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(width,width*72/384),new THREE.MeshStandardMaterial({map,roughness:.68}));
  face.position.set(...at);root.add(face);
}

function addGuardDeskPacking(zone){
  const table=zone.zoneGroup.getObjectByName('Second2F_GuardRestDesk');
  const root=new THREE.Group();root.name='NightFurnishing_GuardDeskPacking';root.userData.furnishingKind='guardDesk';
  root.position.set(.495,.8325,-.092);
  // Rest the address book and carbon slips to the right of the active tape.
  // Their creased edges remain inside the table footprint.
  const built=addModel(root,'guardDesk',s=>{
    const crease=(x,z)=>.003+.014*Math.pow(Math.max(0,x/.13),3)+.004*Math.sin(z*23);
    s.box(0,.011,0,.277,.022,.235,0x5e422b,0,-.10);
    s.box(-.001,.025,0,.252,.015,.218,0x9b8d6e,0,-.10);
    s.sheet(.007,.032,-.003,.272,.229,0x745649,-.09,(x,z)=>.002+.016*Math.pow(Math.max(0,x/.13),3));
    s.sheet(-.017,.040,.007,.211,.174,0xbfb293,.23,crease);
    s.sheet(.018,.043,-.007,.199,.162,0xd9c7a4,-.14,crease);
    for(let line=0;line<6;line++){
      const z=-.052+line*.019;
      s.sheet(.006,.044,z,.143-(line%3)*.015,.002,0x716c5b,-.14,(x,v)=>crease(x,v+z+.007));
    }
    s.box(.034,.052,.033,.17,.008,.008,0x43372a,0,.66);
    s.box(.097,.052,-.015,.020,.009,.009,0x9c8f66,0,.66);
  });
  // These flats have grounded shading under the papers. Their small geometry
  // is decorative and cannot divert the adjacent videotape interaction.
  built.raycast=()=>{};
  table.add(root);
}

function place(zone,id,index,[kind,x,z,turn,title]){
  const root=new THREE.Group();root.name='NightFurnishing_'+kind+'_'+index;
  root.position.set(x,0,z);root.rotation.y=turn*Math.PI/2;root.userData.furnishingKind=kind;
  const cabinetVariation={
    first_campus_3f:{tea:'316Tea'},first_campus_4f:{linen:'4FLinen',tea:'4FTea'},first_campus_8f:{archive:'galleryDeposit'}
  }[id]?.[kind]??kind;
  const countertop={
    tea:teaService,'4FTea':s=>teaService(s,false),linen:foldedLinen,archive:archiveTray,'316Tea':wornTeaService,'4FLinen':wornWardLinen,galleryDeposit
  }[cabinetVariation],standing=!!countertop;
  addModel(root,cabinetVariation,s=>{
    if(standing){cabinet(s);countertop(s);}
    else if(kind==='rain')rainStand(s);
    else if(kind==='gauge')gauge(s);
    else if(kind==='coat')coatHooks(s);
    else wallRack(s,kind);
  });
  if(standing)attachSeal(root,0,.33,.551,.076,1.31);
  const at=standing?[-.305,.425,.549]:kind==='rain'?[0,.54,.464]:kind==='gauge'?[0,.38,.116]:[0,1.66,.164];
  if(kind!=='coat')label(root,title,at,kind==='gauge'?.51:.44);
  zone.zoneGroup.add(root);
  root.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(root);
  zone.colliders.push(box);
}

function furnishBedWalls(zone){
  for(const room of zone.roomAreas){
    if(room.kind!=='ward'||!zone.bedAreas.some(bed=>bed.roomId===room.id))continue;
    const [x1,z1,x2,z2]=room.rect,[doorX,,doorZ]=room.door;
    const root=new THREE.Group();
    const alongX=doorZ===z1||doorZ===z2;
    const inward=alongX?(doorZ===z1?-1:1):(doorX===x1?-1:1);
    root.rotation.y=alongX?(inward>0?0:Math.PI):inward*Math.PI/2;
    root.position.set(alongX?(x1+x2)/2:(inward>0?x1+.11:x2-.11),0,alongX?(inward>0?z1+.11:z2-.11):(z1+z2)/2);
    // On an outer wall the middle belongs to the window (WardComfort.js).
    if(alongX&&inward>0)root.position.x-=1.42;
    // The rooms two metres wider have a cupboard or a basin there; the rack is over the couch (WardComfort.js).
    if(!alongX&&x2-x1>5.5){root.position.set((x1+x2)/2,0,z2-.11);root.rotation.y=Math.PI;}
    root.name='NightFurnishing_BedRack_'+room.id;root.userData.furnishingKind='bedside';
    const variant=Number(room.id)%3;
    addModel(root,'bedside'+variant,s=>bedsideRack(s,variant));zone.zoneGroup.add(root);
  }
}

export function furnishNightRooms(zone,id){
  const list=[...(arrangements[id]||[])];
  if(zone.bedAreas?.length&&zone.roomAreas?.some(r=>r.kind==='ward')){
    const o=zone.planOrigin||0;
    list.push(['linen',o-7.89,-11.35,1,'護理站清潔布巾'],
      ['tea',o+5.65,2.11,0,'陪病茶水'],['files',o-9.45,.11,0,'儲藏室清點']);
    if(o)list.push(['archive',o+11.25,9.89,2,'值班室交接冊']);
    furnishBedWalls(zone);
  }
  list.forEach((entry,index)=>place(zone,id,index,entry));
  if(id==='second_campus_2f')addGuardDeskPacking(zone);
}
