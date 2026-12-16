import * as T from 'three';

// One jagged aperture in the pane, with real empty space through to the trees.
// The sill, handrail, and walkable footprint are independent of this surface.
export function brokenWindow(pane,x,y,seed){
  const {width:w,height:h}=pane.geometry.parameters;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const ring=[];
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11,r=.15+.15*random();
    ring.push(new T.Vector2(x+Math.cos(a)*r,y+Math.sin(a)*r*1.14));
  }
  const outer=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new T.Vector2(a*w/2,b*h/2));
  const vertices=outer.concat(ring);
  const triangles=T.ShapeUtils.triangulateShape(outer,[ring]);
  const glass=pane.geometry;
  glass.setIndex(triangles.flat());
  glass.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(v=>[v.x,v.y,0]),3));
  glass.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(v=>[v.x/w+.5,v.y/h+.5]),2));
  glass.deleteAttribute('normal');glass.computeVertexNormals();
  pane.userData.fracture={x,y,radius:.49};

  // White highlights, cool internal facets and short branches on each fracture.
  const points=[],tones=[];
  const tints=[new T.Color(0xd3efff),new T.Color(0x6eabc0),new T.Color(0xffd598)];
  function shard(a,b,c,tint,light){
    points.push(a.x,a.y,.006,b.x,b.y,.006,c.x,c.y,.008);
    for(const strength of [light,light*.56,light*.12])tones.push(tint.r*strength,tint.g*strength,tint.b*strength);
  }
  const shift=(p,d,r)=>p.clone().add(new T.Vector2(Math.cos(d)*r,Math.sin(d)*r));
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],angle=(i+.5)*Math.PI/11;
    const tint=tints[i%3],middle=a.clone().lerp(b,.48);
    shard(a,b,shift(middle,angle,.018+random()*.05),tint,.65+random());
    shard(a,b,shift(middle,angle,.05+random()*.12),tint,.12);
    if(i%2)continue;
    let p=a,d=angle;
    for(let j=0;j<4;j++){
      d=angle+random()*.88-.44;
      const q=shift(p,d,.035+random()*.115);
      if(Math.abs(q.y)>h/2-.024)break;
      shard(p,q,shift(p,d+1.57,.005+random()*.008),tint,.95-.14*j);
      if(j<3)shard(q,shift(q,d-.72,random()*.11),shift(q,d,.008),tint,.51);
      p=q;
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const fx={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending};
  const glints=new T.Mesh(g,new T.MeshBasicMaterial({...fx,vertexColors:true}));
  glints.name='FractureGlints';glints.renderOrder=2;glints.raycast=()=>{};pane.add(glints);

  // Pigment travels along the direction of the incoming light. The broken
  // bristle lines and the pools of light are fixed to this window in 3D.
  const size=192,pixels=new Uint8ClampedArray(size*size*4);
  const bristles=Array.from({length:size},()=>random()**3);
  for(let row=0;row<size;row++)for(let col=0;col<size;col++){
    const u=2*col/(size-1)-1,v=row/(size-1);
    const stripe=bristles[Math.round(col+Math.sin(9*v+u)*.65)]||0;
    const ridges=.46+.35*Math.cos(17*u+v)+.13*Math.cos(39*u-v);
    const feather=(1-u*u)**2*T.MathUtils.smoothstep(v,0,.10)*T.MathUtils.smoothstep(1-v,0,.19);
    const k=feather*(ridges+1.8*stripe)*(.24+random()*.76);
    const warm=Math.abs(u-.28)<.1;
    pixels.set([warm?255:134,warm?196:211,warm?96:255,k*157],(row*size+col)*4);
  }
  const map=new T.DataTexture(new Uint8Array(pixels.buffer),size,size);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const light=new T.MeshBasicMaterial({...fx,map,vertexColors:true});
  const end=[1.08,-pane.position.y-y+.014,2.8];
  const parts=[],uv=[],colors=[],indices=[];
  function pass(origin,tip,dx,dy,dz,r1,r2,start,stop){
    const index=parts.length/3;
    for(const [p,r,k] of [[origin,r1,start],[tip,r2,stop]])for(const side of [-1,1]){
      parts.push(p[0]+dx*r*side,p[1]+dy*r*side,p[2]+dz*r*side);
      colors.push(k,k,k);
    }
    uv.push(0,0,1,0,0,1,1,1);
    indices.push(index,index+1,index+2,index+2,index+1,index+3);
  }
  pass([0,0,.01],end,1,0,-.38,.26,.67,.28,.052);
  pass([0,0,.01],end,0,1,.62,.28,.57,.2,.03);
  const [a,b,c]=end;
  pass([a-.36,b,c-.95],[a+.27,b,c+.69],1,0,-.38,.41,.74,.32,.18);
  const beamGeometry=new T.BufferGeometry();
  beamGeometry.setAttribute('position',new T.Float32BufferAttribute(parts,3));
  beamGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  beamGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  beamGeometry.setIndex(indices);
  const rays=new T.Mesh(beamGeometry,light);
  rays.position.set(x,y,0);rays.name='PastelWindowLight';rays.renderOrder=1;
  rays.raycast=()=>{};pane.add(rays);
}
