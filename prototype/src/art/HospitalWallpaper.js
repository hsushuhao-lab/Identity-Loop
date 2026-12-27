import * as THREE from 'three';
import {preloadArtPass2Image} from './ArtPass2Assets.js';

// A print repeat is one 64 cm strip. The design and its fine textile ground
// are generated once per stock, independently of the room's dimensions.
const strip=.64;
const stocks={
  linen:['#cdc3ad','#918371','#e1d7bd'],
  ward:['#c2c6af','#88977e','#dfe1ca'],
  clinic:['#bcc6c2','#899e99','#dbe2db'],
  gallery:['#c7bda5','#938364','#e1d6b7'],
  service:['#b4b5a7','#879084','#ccd0bd'],
  bridge:['#bac5bf','#8b9d97','#dde3d9']
};
const zoneStock={
  first_campus_3f:'linen',first_campus_4f:'ward',first_campus_2f:'clinic',first_campus_1f:'gallery',first_campus_8f:'gallery',first_campus_5f:'clinic',first_campus_7f:'linen',
  skybridge:'bridge',second_campus_2f:'bridge',second_campus_1f:'linen',second_campus_std:'ward',second_campus_5f:'ward',
  second_campus_4f_story:'ward',phantom_6f:'clinic',ward_service_annex:'service',b1_dispatch_hub:'service',b2_archive:'service'
};
const finishes=new Map();

// Neutral samples keep the first frame on the shared Standard program.
function onePixel(r,g,b){
  const map=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1);
  map.userData.sharedAsset=true;map.needsUpdate=true;
  return map;
}
const paperRoughness=onePixel(255,255,255),flatNormal=onePixel(128,128,255);

function embossedNormal(context,size){
  const pixels=context.getImageData?.(0,0,size,size)?.data;
  // Geometry-only scene builders supply a canvas without a pixel buffer.
  if(!pixels)return flatNormal;
  const normal=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++){
    const up=((y+size-1)%size)*size,down=((y+1)%size)*size,row=y*size;
    for(let x=0;x<size;x++){
      const left=(x+size-1)%size,right=(x+1)%size;
      // The old height sampler used red. Canvas rows run down, UVs run up.
      const nx=(pixels[(row+left)*4]-pixels[(row+right)*4])/255;
      const ny=(pixels[(down+x)*4]-pixels[(up+x)*4])/255;
      const scale=127.5/Math.sqrt(1+nx*nx+ny*ny),i=(row+x)*4;
      normal[i]=Math.round(127.5+nx*scale);
      normal[i+1]=Math.round(127.5+ny*scale);
      normal[i+2]=Math.round(127.5+scale);normal[i+3]=255;
    }
  }
  const map=new THREE.DataTexture(normal,size,size);
  map.flipY=true;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.userData.sharedAsset=true;map.needsUpdate=true;
  return map;
}

// Reuse the paper's existing colour sampler and world UVs. The pattern stays
// on its original 64 cm repeat while a full damp bay spans ten adjacent rolls.
const dampFinish=new Map();
function agePaper(material,print,stock,height){
  const age=new URL('./WallAge.webp',import.meta.url);
  preloadArtPass2Image(age.href).then(stains=>{
    const map=material.map;
    const panel=document.createElement('canvas');
    const rows=height/strip,step=stains.width/10;
    panel.width=stains.width;panel.height=rows*step;
    const ctx=panel.getContext('2d');
    // Anchor the print at floor level even in the four-metre entrance hall.
    for(let y=panel.height-step;y>-step;y-=step){
      for(let x=0;x<panel.width;x+=step)ctx.drawImage(print,x,y,step,step);
    }
    ctx.globalCompositeOperation='multiply';
    ctx.globalAlpha=stock==='service'?.84:stock==='bridge'?.56:.71;
    ctx.drawImage(stains,0,0,panel.width,panel.height);
    map.dispose();
    map.image=panel;
    map.repeat.set(.1,1/rows);
    map.wrapT=THREE.ClampToEdgeWrapping;
    map.needsUpdate=true;
    // Share a low-frequency moisture map between stocks of the same height.
    // White protects dry paper. Even the darkest wet marks stay satin.
    if(!dampFinish.has(height)){
      const wet=document.createElement('canvas');
      wet.width=512;wet.height=256;
      const w=wet.getContext('2d');
      w.fillStyle='#fff';w.fillRect(0,0,wet.width,wet.height);
      w.globalAlpha=.58;w.drawImage(stains,0,0,wet.width,wet.height);
      const rough=new THREE.CanvasTexture(wet);
      rough.wrapS=THREE.RepeatWrapping;rough.repeat.copy(map.repeat);
      rough.userData.sharedAsset=true;
      dampFinish.set(height,rough);
    }
    material.roughnessMap=dampFinish.get(height);
  }).catch(error=>console.warn('[art] wall ageing',error));
}

function makeFinish(stock,height){
  const [ground,ink,silk]=stocks[stock];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');c.fillStyle=ground;c.fillRect(0,0,256,256);
  let seed=83231;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // The sizing yellows slightly at the edge of the pasted roll.
  c.fillStyle=ink;
  for(let x=0;x<256;x+=4){
    c.globalAlpha=.09*Math.exp(-Math.min(x,256-x)/13)+.026*(1+Math.cos(x*Math.PI/128));
    c.fillRect(x,0,4,256);
  }
  // Irregular paper fibres, with a quieter straight warp behind the print.
  c.globalAlpha=.2;
  for(let i=0;i<1800;i++){
    c.fillStyle=i%3===0?ink:silk;
    c.fillRect(random()*256,random()*256,1+random()*2,.65+random()*2.5);
  }
  for(let x=0;x<256;x+=4){c.fillStyle=x%12===0?ink:silk;c.fillRect(x,0,.5,256);}
  function motif(x,y,highlight){
    c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=highlight?silk:ink;
    c.globalAlpha=highlight?.46:.48;c.lineWidth=highlight?1.15:1.35;
    c.beginPath();
    if(stock==='linen'){
      // Continuous willow trails wind up the roll. The branching changes at
      // each joint, with a fine vein crossing the lightly printed leaf.
      c.moveTo(0,64);c.bezierCurveTo(27,29,-25,-30,0,-64);c.stroke();
      for(const [sx,sy,dx,dy] of [[6,36,30,-18],[4,20,-22,-22],[-4,-10,23,-29],[-7,-30,-26,-11]]){
        const tipX=sx+dx,tipY=sy+dy;
        c.beginPath();c.moveTo(sx,sy);
        c.quadraticCurveTo(sx+dx*.25,sy+dy*.86,tipX,tipY);
        c.quadraticCurveTo(sx+dx*.66,sy+dy*.05,sx,sy);c.stroke();
        c.save();c.globalAlpha*=.40;c.fill();c.restore();
        c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+dx*.47,sy+dy*.48,tipX,tipY);c.stroke();
      }
    }else if(stock==='ward'){
      // Narrow paired cords with an occasional embroidered bud, like the
      // washable ticking used in the ward, rather than a standalone emblem.
      c.moveTo(0,-32);c.lineTo(0,32);c.moveTo(3,-32);c.lineTo(3,32);
      c.moveTo(3,9);c.quadraticCurveTo(15,4,18,-6);c.quadraticCurveTo(7,-4,3,9);
      c.moveTo(0,0);c.quadraticCurveTo(-12,-6,-14,-14);c.quadraticCurveTo(-3,-12,0,0);c.stroke();
    }else if(stock==='gallery'){
      // Fluted fan, copied in offset rows like the gallery's old intaglio rolls.
      for(const r of [12,21,30]){c.moveTo(-r,11);c.quadraticCurveTo(-r*.8,-r*.53,0,-r*.73);c.quadraticCurveTo(r*.8,-r*.53,r,11);}
      for(const dx of [-21,-10,0,10,21]){c.moveTo(0,13);c.lineTo(dx,-19+Math.abs(dx)*.59);}
      c.stroke();
    }else if(stock==='bridge'){
      c.moveTo(0,-23);c.lineTo(14,0);c.lineTo(0,23);c.lineTo(-14,0);c.closePath();
      c.moveTo(-3,0);c.lineTo(0,-5);c.lineTo(3,0);c.lineTo(0,5);c.closePath();c.stroke();
    }else{
      const span=stock==='clinic'?9:14;
      for(let i=-2;i<=2;i++){
        c.moveTo(i*span-5,-11);c.lineTo(i*span+1,-5);c.lineTo(i*span-5,1);
        if(stock==='service'){c.moveTo(i*span,5);c.lineTo(i*span,13);}
      }
      c.stroke();
    }
    c.restore();
  }
  const pitch=stock==='linen'?128:64;
  for(let row=-1;row<=256/pitch;row++)for(let col=-1;col<=256/pitch;col++){
    const trail=stock==='linen'||stock==='ward';
    const x=pitch/2+col*pitch+(trail?0:Math.abs(row%2)*pitch/2);
    const y=pitch/2+row*pitch+(trail?Math.abs(col%2)*pitch/2:0);
    motif(x+.85,y+1,true);motif(x,y,false);
  }
  c.globalAlpha=.34;c.fillStyle=ink;c.fillRect(0,0,1.2,256);
  c.globalAlpha=.57;c.fillStyle=silk;c.fillRect(1.2,0,1.2,256);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;map.userData.sharedAsset=true;
  const material=new THREE.MeshStandardMaterial({map,normalMap:flatNormal,roughnessMap:paperRoughness,roughness:.86});
  material.normalScale.setScalar(.39);
  // Keep both fine embossing and the shared macro stains off the first frame.
  const bake=()=>{
    material.normalMap=embossedNormal(c,canvas.width);
    if(typeof Image==='function')agePaper(material,canvas,stock,height);
  };
  if(typeof requestAnimationFrame==='function'){
    requestAnimationFrame(()=>setTimeout(()=>{
      if(typeof requestIdleCallback==='function')requestIdleCallback(bake,{timeout:1500});
      else bake();
    },250));
  }else bake();
  material.name='hospital/wallpaper/'+stock;
  material.userData={sharedAsset:true,wallpaperStyle:stock,physicalMetres:strip};
  return material;
}
function finish(stock,height=3.2){
  const key=stock+'-'+height;
  if(!finishes.has(key))finishes.set(key,makeFinish(stock,height));
  return finishes.get(key);
}

// Project in world metres so the cut above a doorway lines up with the next strip.
export function paperWall(mesh,zoneId){
  const geometry=mesh.geometry,{position,normal,uv}=geometry.attributes;
  const p=new THREE.Vector3(),n=new THREE.Vector3();
  mesh.updateWorldMatrix(true,false);
  const centre=new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld);
  const common=finish(zoneStock[zoneId],zoneId==='first_campus_1f'?4:3.2),base=mesh.material;
  const faceNormals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const side=zoneId==='skybridge'?0:zoneId==='first_campus_8f'?-10:null,bridgeWindow=side!==null&&Math.abs(centre.z-side)===2;
  const officeWindow=zoneId==='first_campus_3f'&&Math.abs(centre.z+2.42)<.013;
  // Return the original exterior finish on window spandrels facing outdoors.
  // Only 2F room partitions need distinct stock on opposite inhabited faces.
  const byFace=geometry.groups.map(group=>{
    n.fromArray(faceNormals[group.materialIndex]).transformDirection(mesh.matrixWorld);
    if(bridgeWindow&&(n.z*Math.sign(centre.z-side)>.9||Math.abs(n.y)>.8))return base;
    if(officeWindow&&(n.z<-.8||Math.abs(n.y)>.8))return base;
    p.copy(centre).addScaledVector(n,.25);
    const room=zoneId==='second_campus_2f'&&p.z<-4.5&&p.z>-10.9&&p.x>61.7&&p.x<78.3;
    const stock=room?finish(p.x<70?'linen':'clinic'):common;
    for(let j=group.start;j<group.start+group.count;j++){
      const i=geometry.index?geometry.index.getX(j):j;
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      n.fromBufferAttribute(normal,i).transformDirection(mesh.matrixWorld);
      if(Math.abs(n.y)>.7)uv.setXY(i,p.x/strip,p.z/strip);
      else uv.setXY(i,(Math.abs(n.x)>Math.abs(n.z)?-Math.sign(n.x)*p.z:Math.sign(n.z)*p.x)/strip,p.y/strip);
    }
    return stock;
  });
  uv.needsUpdate=true;
  const sheets=[...new Set(byFace)];
  if(sheets.length===1)mesh.material=sheets[0];
  else{
    // One draw per distinct stock, even where pieces of the original sill
    // and exterior cladding wrap three faces of the same solid frame.
    const indices=[],groups=geometry.groups.slice();geometry.clearGroups();
    for(const [slot,material] of sheets.entries()){
      const start=indices.length;
      for(const [face,group] of groups.entries())if(byFace[face]===material){
        for(let j=group.start;j<group.start+group.count;j++)indices.push(geometry.index?geometry.index.getX(j):j);
      }
      geometry.addGroup(start,indices.length-start,slot);
    }
    geometry.setIndex(indices);mesh.material=sheets;
  }
  mesh.userData.wallpaper=true;
  return mesh;
}

export function dressHospitalWalls(root,zoneId){
  root.traverse(mesh=>{if(mesh.userData.wallpaper)paperWall(mesh,zoneId);});
}
