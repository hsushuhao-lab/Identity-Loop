import * as T from 'three';
import {addModel} from './NightFurnishings.js';

// The mouldings, brass rail and shade share one static mesh on all landings.
function moulding(s){
  const walnut=0x53392b,gilt=0xb8874e;
  for(const side of [-1,1]){
    for(const [x,y,t,z,color] of [[.852,.431,.056,0,walnut],[.873,.452,.011,.024,gilt],
      [.835,.414,.024,.032,0x2e201d],[.82,.399,.012,.036,0xe6b478]]){
      s.rounded(0,side*y,z,2*x+t,t,.047,.005,color);
      s.rounded(side*x,0,z,t,2*y-t,.047,.005,color);
    }
    s.box(side*.304,.51,.022,.023,.038,.18,gilt);
    s.ring(side*.304,.505,.121,.019,.004,walnut);
  }
  s.rounded(0,.53,.134,.998,.059,.094,.019,0xb5884e);
  s.box(0,.514,.178,.98,.017,.012,0x654125);
}

// A baked pool of amber light avoids adding a shadow-casting light to every room.
function pictureLight(root){
  const lamp=new T.Mesh(new T.BoxGeometry(.928,.016,.06),new T.MeshBasicMaterial({color:new T.Color(2.6,1.52,.61)}));
  lamp.position.set(0,.496,.134);root.add(lamp);
  const wash=new T.PlaneGeometry(2.37,1.46,24,24);
  const coords=wash.getAttribute('position'),colors=[];
  for(let i=0;i<coords.count;i++){
    const x=coords.getX(i),y=coords.getY(i),fall=.51-y;
    const width=.48+.48*Math.max(0,fall);
    const light=Math.exp(-((x/width)**4)-Math.abs(fall)*(fall>0?3.8:26));
    const k=light*(1-T.MathUtils.smoothstep(Math.abs(x),.91,1.18))*(1-T.MathUtils.smoothstep(Math.abs(y),.54,.73));
    colors.push(.21*k,.098*k,.024*k);
  }
  wash.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const glow=new T.Mesh(wash,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  glow.position.z=.084;glow.raycast=()=>{};root.add(glow);
}

export function hangPainting(label,relief,id){
  const frame=new T.Group();frame.name='GalleryOil_'+id;
  frame.position.copy(relief.position);frame.position.z+=.049;
  label.add(frame);frame.visible=false;
  addModel(frame,'gallery-oil-moulding',moulding);
  pictureLight(frame);
  const canvas=new T.PlaneGeometry(1.646,.81,32,20),p=canvas.attributes.position,tones=[];
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)/.823,v=p.getY(i)/.405;
    const shade=(1-.33*u**4-.17*v**6)*(.84+.13*v);
    tones.push(shade,shade*.98,shade*.93);
  }
  canvas.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,bumpScale:.0018,
    emissive:new T.Color(.62,.55,.47)});
  const picture=new T.Mesh(canvas,paint);
  picture.name='OilOnLinen';picture.position.z=.02;frame.add(picture);
  if(typeof Image==='undefined')return;
  let released=false;
  paint.addEventListener('dispose',()=>{released=true;});
  const url=(import.meta.env?.BASE_URL||'./')+'assets/gallery/'+id+'.webp';
  new T.TextureLoader().load(url,map=>{
    if(released){map.dispose();return;}
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    paint.map=paint.emissiveMap=paint.bumpMap=map;
    paint.needsUpdate=true;
    // Keep the interactive relief visible if the network is unavailable.
    relief.visible=false;frame.visible=true;
  });
}
