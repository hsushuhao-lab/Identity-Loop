import {openingBasket,vendingMachine} from './WaitingRoom.js';
import * as T from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {addModel} from './NightFurnishings.js';
import {addPotted,trough,waterweed,wreath} from './Greenery.js';

// The long axis is local X. The brass rail faces the waiting area.
const places={
 first_campus_1f:[['basket',8.64,6.95,2],['basket',-1.0,7.3,2],['drinks',12.75,7.38,2],['tank',-15.4,4.95,1],['garden',-15.38,.95,1],['garden',-10.55,-2.02,0],['garden',-5.45,-2.02,0],['garden',-12.02,2.1,1],['garden',-3.98,2.1,3],['fern',-11.9,-.45],['monstera',-4.1,-.45],['peace',-11.9,4.9],['monstera',-4.1,4.9],['flowers',7.24,7.28],['money',-15.42,15.42],['dracaena',-.6,15.42]],
 first_campus_2f:[['drinks',-15.48,5.4,1],['flowers',-22,.63],['flowers',-16.81,-3.58],['flowers',-27.35,.62],['flowers',-15.5,-13.95],['flowers',21.45,3.2],['snake',-15.42,10.9],['fern',-.62,5.0,3]],
 first_campus_3f:[['basket',-14.4,10.95,2],['flowers',-3.0,-13.95],['flowers',9.98,-1.60],['flowers',-16.56,9.62],['peace',-.55,10.9],['ivy',-2.7,10.98]],
 first_campus_4f:[['tank',8.88,7.75,1],['flowers',12.03,2.58],['flowers',15.48,5.39],['garden',4.28,9.38,2],['fern',-6.92,-14.79],['money',-5.05,9.42],['snake',3.4,.31,0]],
 first_campus_8f:[['basket',-16.4,12.75,2],['basket',-14.96,12.75,2],['flowers',-4,7],['flowers',-18.35,-11.55],['dracaena',-18.42,11.4],['peace',-18.42,6.6,1]],
 second_campus_1f:[['drinks',79.35,5.58,3],['basket',78.97,3.36,3],['garden',65.36,5.78,1],['flowers',66.91,-6.66],['flowers',77.6,9.62]],
 second_campus_2f:[['drinks',64.62,9.06,1],['tank',64.63,6.41,1,1.53],['flowers',67.32,5.34],['drinks',79.42,.02,3],['flowers',61.95,-3.95],['money',76.75,10.6,1]],
 second_campus_5f:[['tank',65.08,6.13,1],['flowers',78.2,3.69],['flowers',65.12,-14.98],['dracaena',78.8,9.42],['fern',75.4,.31,0]],
 ward_service_annex:[['flowers',-5.18,2.8]]
};
const brass=0xc5a56a;
/** How far leaves may reach from here, in the plant's own [back, front, left, right]. */
export function reachAt(zone,x,z,yaw,most=.62){
 return [[0,-1],[0,1],[-1,0],[1,0]].map(([u,v])=>{
   const dx=Math.round(u*Math.cos(yaw)+v*Math.sin(yaw)),dz=Math.round(v*Math.cos(yaw)-u*Math.sin(yaw));
   let free=most;
   for(const b of zone.colliders){
     if(!b?.isBox3||b.max.y<1.25||b.min.y>1.2)continue;
     const near=dx?[b.min.x,b.max.x,b.min.z,b.max.z,x,z,dx]:[b.min.z,b.max.z,b.min.x,b.max.x,z,x,dz],[lo,hi,p,q,at,side,way]=near;
     if(side<p-.3||side>q+.3)continue;
     const gap=way>0?lo-at:at-hi;if(gap>-.05)free=Math.min(free,Math.max(.12,gap-.03));
   }
   return Math.floor(free*10+.001)/10||.1;
 });
}
/** The quarter turn that puts a plant's back to the nearest wall. */
function backToWall(zone,x,z){
 let best=0,least=9;
 for(let k=0;k<4;k++){const [back]=reachAt(zone,x,z,k*Math.PI/2,1.2);if(back<least-.01){least=back;best=k;}}
 return best;
}

function tank(root){
 addModel(root,'garden-aquarium',s=>{
   s.rounded(0,.41,0,1.98,.78,.69,.026,0x553f32);
   for(let i=-15;i<=15;i++)s.box(.061*i,.423,.355,.043,.61,.026,i%2?0x876044:0x795840);
   for(const h of [.09,.77,1.61])s.box(0,h,0,2.04,.055,.73,brass);
   s.box(0,1.65,0,2.06,.093,.76,0x274043);
   s.box(0,1.19,-.33,1.96,.8,.034,0x17505a);
   for(const side of [-1,1])for(const face of [-1,1])s.box(side*.976,1.2,face*.33,.028,.81,.038,0x385654);
   s.box(0,.825,0,1.94,.064,.66,0xbaa37e);
   for(let i=0;i<61;i++){
     const r=.016+.027*(.5+.5*Math.sin(i*3));
     s.cylinder(.90*Math.sin(i*4),.855,.28*Math.cos(i*7),r*.64,r,r*1.2,[0xb69164,0x867862,0x557676][i%3]);
   }
   waterweed(s,[[-.78,-.19],[-.64,-.12],[-.39,-.22],[.36,-.19],[.72,-.16]],.855);
 });
 const glass=new T.Mesh(new T.BoxGeometry(1.94,.71,.66),new T.MeshBasicMaterial({
   color:0x79eddd,opacity:.134,transparent:true,depthWrite:false
 }));
 glass.position.y=1.19;root.add(glass);
 const glow=new T.Mesh(new T.BoxGeometry(1.86,.022,.57),new T.MeshBasicMaterial({color:0xc4ffea}));
 glow.position.y=1.571;root.add(glow);
 // Two slow streams from the air stone share a single draw call.
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
   new T.MeshBasicMaterial({color:0xd0fff8,transparent:true,opacity:.45,depthWrite:false}),32);
 bubbles.frustumCulled=false;
 bubbles.raycast=()=>{};
 const pose=new T.Matrix4();
 root.add(bubbles);
 const fish=[];
 for(let i=0;i<5;i++){
   const carp=new T.Group();root.add(carp);
   const body=addModel(carp,'garden-fish-'+i%2,s=>{
     const orange=i%2?0xff9946:0xe85c26;
     // Rounded backs catch the overhead light on both halves of a turn.
     s.oval(.004,0,0,.089,.042,.029,orange,(x,y,z)=>.76+y*6+Math.abs(z)*4);
     s.oval(-.008,-.001,0,.014,.042,.030,0xffe6c5,(x,y)=>.78+y*4);
     s.cloth([[-.056,.02],[-.046,.061],[.032,.041],[.03,.025]],-.008,0xffbb7c);
     for(const side of [-1,1]){
       s.oval(.059,.009,.022*side,.006,.006,.003,0x192021);
       s.oval(.059,.011,.025*side,.002,.002,.001,0xffffff);
       s.oval(.017,-.015,.027*side,.018,.008,.006,0xf8a563);
     }
   });
   const tail=addModel(carp,'garden-fin',s=>s.cloth([[.01,0],[-.061,.05],[-.042,0],[-.061,-.043]],-.01,0xffbc77));
   tail.position.x=-.077;
   carp.scale.setScalar(.64+.09*i);
   for(const part of [body,tail]){part.castShadow=false;part.material=new T.MeshBasicMaterial({vertexColors:true});}
   fish.push({carp,tail});
 }
 let t=0;
 return dt=>{
   t+=dt;
   for(let i=0;i<bubbles.count;i++){
     const rise=(i*.38197+t*(.32+.028*(i%4)))%1,r=.0035+.006*(i%5)/4;
     pose.makeScale(r,r,r).setPosition((i%2?.57:-.68)+.026*Math.sin(i+rise*10),.88+.659*rise,.19+.058*Math.cos(i));
     bubbles.setMatrixAt(i,pose);
   }
   bubbles.instanceMatrix.needsUpdate=true;
   fish.forEach(({carp,tail},i)=>{
     const a=t*(.32+.026*i)+i*2.45;
     carp.position.set(.73*Math.sin(a),1.01+i*.095+.041*Math.sin(a*3),.077+.122*Math.cos(a));
     carp.rotation.y=Math.atan2(.122*Math.sin(a),.73*Math.cos(a));
     carp.rotation.z=.12*Math.cos(a*3);
     tail.rotation.y=.52*Math.sin(7*t+i);
   });
 };
}

const KINDS=['monstera','ivy','peace','money','snake','dracaena','fern'];
export function installGardens(zone,id){
 let n=[...id].reduce((sum,c)=>sum+c.charCodeAt(0),0);
 for(const [kind,x,z,turns,span=1] of places[id]||[]){
   n++;
   const root=new T.Group();root.name='Garden_'+kind;
   const species=kind==='flowers'?KINDS[n%KINDS.length]:KINDS.includes(kind)?kind:null,quarter=turns??(species?backToWall(zone,x,z):0);
   root.position.set(x,0,z);root.rotation.y=quarter*Math.PI/2;
   zone.zoneGroup.add(root);
   if(species){
     const reach=reachAt(zone,x,z,root.rotation.y,.7);
     addPotted(root,species,n,{reach});
     // The pot stops people; leaves only brush them.
     const box=new T.Box3(new T.Vector3(x-.22,0,z-.22),new T.Vector3(x+.22,.62,z+.22));
     zone.colliders.push(box);root.userData.footprint=box;root.userData.reach=reach;continue;
   }
   if(kind==='drinks')vendingMachine(root,zone,id);
   else if(kind==='basket')openingBasket(root,n);
   else if(kind==='tank'){
     if(span>1)root.scale.set(span,1.34,1.12);
     zone.swim=tank(root);
     zone.swim(0); // Position and scale the bubbles before measuring the cabinet.
   }else if(kind==='wreath')addModel(root,'funeral-wreath-'+n%2,s=>wreath(s,n%2));
   else addModel(root,'garden-'+kind,s=>{
     s.rounded(0,.23,0,2.36,.42,.79,.045,0x3c6058);
     s.box(0,.422,0,2.38,.032,.78,brass);
     s.box(0,.448,0,2.29,.023,.704,0x4b372a);
     for(let i=-8;i<=8;i++)s.box(i*.134,.23,.399,.097,.29,.016,0x638073);
     // Where the water has run over the rim for years.
     s.of('plain');for(const [px,w,h] of [[-.72,.05,.21],[.18,.035,.28],[.83,.06,.16]])s.box(px,.40-h/2,.4085,w,h,.002,0x5d6a5a);s.of();
   });
   const box=CollisionFactory.addFurniture(zone.colliders,root);
   root.userData.footprint=box;
   if(kind==='drinks'){Object.assign(root.userData,{interactable:true,id:'DRINKS_'+id,type:'room_fixture',act:'drinks',label:'買一罐飲料'});zone.interactables.push(root);}
   if(kind==='garden'){
     const [back]=reachAt(zone,x,z,root.rotation.y,.6),seed=n%3;
     addModel(root,'garden-greens-'+seed+'-'+back,s=>trough(s,2.2,.62,.452,1+seed*2,[Math.max(.36,back),.56,1.22,1.22])).name='Garden_Foliage';
   }
 }
}
