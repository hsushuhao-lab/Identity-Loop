// The last step of a person's file (after slim.py): the same triangles and the same points, put in the order in which they
// are drawn and packed as triangles instead of as a list of numbers. Not one value changes; the file is about a fifth
// smaller and the graphics card reads it faster. The packer is the one of the published format, from the npm package
// "meshoptimizer" (MIT), which the game itself does not need:
//   MESHOPT=<folder of the package> node scripts/blender-people/repack.mjs public/assets/remaster/person-*.glb
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const {MeshoptEncoder}=await import(new URL(process.env.MESHOPT.replace(/\/?$/,'/')+'meshopt_encoder.module.js','file://'));
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const EXT='EXT_meshopt_compression',WIDE={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
export function open(bytes){
  const n=bytes.readUInt32LE(12),g=JSON.parse(bytes.subarray(20,20+n)),data=bytes.subarray(28+n);
  const view=i=>{const v=g.bufferViews[i],e=v.extensions?.[EXT];if(!e)return data.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const out=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(out,e.count,e.byteStride,data.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);return out;};
  return {g,view};
}
const list=(g,i,b)=>{const a=g.accessors[i];return a.componentType===5125?new Uint32Array(b.slice().buffer):Uint32Array.from(new Uint16Array(b.slice().buffer));};
/** Every triangle with all that belongs to its corners, whatever the order: two files that look the same give the same. */
export function looks({g,view}){
  return g.meshes.map(m=>m.primitives.map(p=>{
    const at=Object.keys(p.attributes).sort().map(k=>{const v=view(g.accessors[p.attributes[k]].bufferView);return {v,s:g.bufferViews[g.accessors[p.attributes[k]].bufferView].byteStride};}),ix=list(g,p.indices,view(g.accessors[p.indices].bufferView)),corner=i=>at.map(({v,s})=>Buffer.from(v.subarray(i*s,i*s+s)).toString('latin1')).join('');
    const all=[];for(let i=0;i<ix.length;i+=3){const c=[corner(ix[i]),corner(ix[i+1]),corner(ix[i+2])],k=c[0]<=c[1]?(c[0]<=c[2]?0:2):(c[1]<=c[2]?1:2);all.push(c[k]+c[(k+1)%3]+c[(k+2)%3]);}
    const h=createHash('sha256');for(const t of all.sort())h.update(t,'latin1');return h.digest('hex');
  }).join()).join();
}
export function repack(bytes){
  const old=open(bytes),{g,view}=old,out=[],views=[];let size=0,loose=0;
  const lay=b=>{const gap=-size&3;if(gap){out.push(Buffer.alloc(gap));size+=gap;}const at=size;out.push(Buffer.from(b));size+=b.length;return at;};
  const squeeze=(raw,count,stride,mode,more)=>{const b=MeshoptEncoder.encodeGltfBuffer(raw,count,stride,mode);views.push({buffer:1,byteOffset:loose,byteLength:count*stride,...more,extensions:{[EXT]:{buffer:0,byteOffset:lay(b),byteLength:b.length,byteStride:stride,count,mode}}});loose+=count*stride+3&~3;return views.length-1;};
  const done=new Map(),put=i=>{if(!done.has(i)){const v=g.bufferViews[i],b=view(i),e=v.extensions?.[EXT];if(e)done.set(i,squeeze(b,e.count,e.byteStride,'ATTRIBUTES',v.byteStride?{byteStride:v.byteStride,target:v.target}:{}));else{const at=lay(b);views.push({...v,buffer:0,byteOffset:at});done.set(i,views.length-1);}}return done.get(i);};
  const seen=new Set();
  for(const m of g.meshes)for(const p of m.primitives){
    const ids=Object.values(p.attributes),ix=list(g,p.indices,view(g.accessors[p.indices].bufferView));for(const i of [...ids,p.indices]){if(seen.has(i))throw Error('shared accessor');seen.add(i);if(g.accessors[i].byteOffset)throw Error('shared view');}
    const [remap,unique]=MeshoptEncoder.reorderMesh(ix,true,true);
    for(const i of ids){const a=g.accessors[i],s=g.bufferViews[a.bufferView].byteStride,from=view(a.bufferView),to=new Uint8Array(unique*s);for(let v=0;v<a.count;v++)if(remap[v]!==0xffffffff)to.set(from.subarray(v*s,v*s+s),remap[v]*s);a.count=unique;a.bufferView=squeeze(to,unique,s,'ATTRIBUTES',{byteStride:s,target:34962});}
    const a=g.accessors[p.indices],short=a.componentType===5123;a.bufferView=squeeze(new Uint8Array((short?Uint16Array.from(ix):ix).buffer),ix.length,short?2:4,'TRIANGLES',{target:34963});
  }
  g.accessors.forEach((a,i)=>{if(!seen.has(i)&&a.bufferView!==undefined)a.bufferView=put(a.bufferView);});for(const im of g.images||[])im.bufferView=put(im.bufferView);
  const end=-size&3;if(end){out.push(Buffer.alloc(end));size+=end;}
  g.bufferViews=views;g.buffers=[{byteLength:size},{byteLength:loose,extensions:{[EXT]:{fallback:true}}}];
  let text=Buffer.from(JSON.stringify(g));text=Buffer.concat([text,Buffer.alloc(-text.length&3,32)]);
  const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+size,8);head.writeUInt32LE(text.length,12);head.write('JSON',16);mid.writeUInt32LE(size,0);mid.writeUInt32LE(0x004E4942,4);
  return Buffer.concat([head,text,mid,...out]);
}
let before=0,after=0;
for(const file of process.argv.slice(2)){
  const a=readFileSync(file),b=repack(a);if(looks(open(a))!==looks(open(b)))throw Error(file+' would not look the same');
  before+=a.length;const kept=b.length<a.length?b:a;after+=kept.length;if(kept===b)writeFileSync(process.env.OUT?process.env.OUT+'/'+file.split('/').pop():file,b);
}
console.log(process.argv.length-2,'files',before,'->',after);
