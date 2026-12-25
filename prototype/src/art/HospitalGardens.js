import {openingBasket,vendingMachine} from './WaitingRoom.js';
import * as T from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {addModel} from './NightFurnishings.js';

// The long axis is local X. The brass rail faces the waiting area.
const places={
 first_campus_1f:[['basket',8.64,6.95,2],['basket',-1.02,5.64,2],['drinks',12.75,7.38,2],['tank',-5.05,7.46,2],['garden',-13.38,-3.3,1],['flowers',-12.8,-6.95],['flowers',7.24,7.28]],
 first_campus_2f:[['drinks',-15.48,5.4,1],['flowers',-18,2.63],['flowers',-12.81,-1.58],['flowers',-23.31,-1.44],['garden',-4.6,-2.84,0],['flowers',-11.16,1.85],['flowers',20.7,2.58]],
 first_campus_3f:[['basket',-14.4,10.95,2],['flowers',-4.43,1.78],['flowers',9.98,-1.60],['flowers',-16.56,9.62]],
 first_campus_4f:[['tank',8.88,5.48,1],['flowers',12.03,2.58],['flowers',15.48,5.39],['garden',4.28,9.38,2],['flowers',-6.92,-14.79]],
 first_campus_8f:[['basket',-13.4,10.75,2],['basket',-11.96,10.75,2],['garden',-15.49,7.36,1],['flowers',-1,5],['flowers',-9.3,-2.62]],
 second_campus_1f:[['drinks',79.35,5.58,3],['basket',78.97,3.36,3],['garden',65.36,5.78,1],['flowers',66.91,-6.66],['flowers',78.69,8.83]],
 second_campus_2f:[['drinks',64.62,9.06,1],['tank',64.63,6.41,1,1.53],['flowers',67.32,5.34],['flowers',78.92,3.52],['garden',79.38,-.75,3],['flowers',76.47,-2.89]],
 second_campus_5f:[['tank',65.08,6.13,1],['flowers',78.2,3.69],['flowers',65.12,-14.98]],
 ward_service_annex:[['flowers',-5.18,2.8]]
};
const turn=Math.PI*2;
const green=[0x316757,0x60834b,0x759448,0x285e4d,0x43795a];
const brass=0xc5a56a;
// Curved blades, folded veins and layered petals share one indexed surface.
export function foliage(root,kind){
 const water=kind==='tank',long=kind==='garden',position=[],color=[],index=[];
 function blade(x,y,z,angle,rise,span,bend,width,tint){
   const base=position.length/3,c=new T.Color(tint);
   for(let j=0;j<=8;j++){
     const t=j/8,r=span*t**1.28,w=width*(.013+Math.sin(Math.PI*t)**.78);
     const height=y+rise*t+bend*Math.sin(Math.PI*t);
     for(let i=-2;i<=2;i++){
       const u=i*.5,edge=u*w;
       position.push(x+r*Math.sin(angle)+edge*Math.cos(angle),height+w*(Math.abs(u)*.32+.08*Math.sin(11*t+angle)),z+r*Math.cos(angle)-edge*Math.sin(angle));
       const k=(.52+.52*t)*(i===0?1.5:i===-1?.84:1.08);
       color.push(c.r*k,c.g*k,c.b*k);
       const a=base+5*j+i+2;
       if(i<2&&j<8)index.push(a,a+1,a+5,a+1,a+6,a+5);
     }
   }
 }
 for(const x of water?[-.78,-.64,-.39,.36,.72]:long?[-.86,-.49,-.11,.26,.62,.91]:[0]){
   const y=water?.85:long?.42:.58,z=water?-.19:0;
   for(let j=0;j<(water?10:21);j++){
     const a=j*2.4+x*9,f=(j*13%23)/23;
     const span=water?.06+.13*f:.14+.23*f;
     const rise=water?.19+.39*Math.sin(j*5+x)**2:.09+.74*(1-f)**2;
     blade(x,y,z,a,rise,span,water?.027:.08+.13*f,water?.018:.042+.033*f,green[j%green.length]);
   }
   if(water)continue;
   // Orchid sprays above the broad leaves. The blossoms turn toward the aisle.
   for(const side of [-1,1]){
     const h=y+.69+.16*side+.15*Math.sin(12*x);
     blade(x,y,z,side*1.57,h-y,.19,.07,.009,0x779055);
     for(let i=0;i<4;i++){
       const ax=x+side*(.19-.026*i),ay=h-.049*i,az=.015+.032*(i%2);
       for(let j=0;j<6;j++){
         const a=turn*j/6+i*.42;
         blade(ax,ay,az,a,.064*Math.cos(a),.055,.014,.033,side===1?0xffdfb0:j%2?0xc45653:0xec8d72);
       }
       blade(ax,ay,az,.01,.01,.071,.018,.023,0xffaf25);
     }
   }
 }
 const g=new T.BufferGeometry();g.setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.computeVertexNormals();
 const plant=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73}));
 plant.name='Garden_Foliage';root.add(plant);return plant;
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

export function installGardens(zone,id){
 for(const [kind,x,z,turns=0,span=1] of places[id]||[]){
   const root=new T.Group();root.name='Garden_'+kind;
   root.position.set(x,0,z);root.rotation.y=turns*Math.PI/2;
   zone.zoneGroup.add(root);
   if(kind==='drinks')vendingMachine(root,zone,id);
   else if(kind==='basket')openingBasket(root);
   else if(kind==='tank'){
     if(span>1)root.scale.set(span,1.34,1.12);
     zone.swim=tank(root);
     zone.swim(0); // Position and scale the bubbles before measuring the cabinet.
   }
   else addModel(root,'garden-'+kind,s=>{
     if(kind==='garden'){
       s.rounded(0,.23,0,2.36,.42,.79,.045,0x3c6058);
       s.box(0,.422,0,2.38,.032,.78,brass);
       s.box(0,.448,0,2.29,.023,.704,0x4b372a);
       for(let i=-8;i<=8;i++)s.box(i*.134,.23,.399,.097,.29,.016,0x638073);
     }else{
       s.lathe(0,0,0,[[.16,.01],[.17,.08],[.259,.41],[.26,.55],[.274,.58],[.244,.60],[.235,.538]],0x49817c);
       for(const y of [.44,.49,.57])s.ring(0,y,0,.262,.009,brass,Math.PI/2);
       s.cylinder(0,.558,0,.237,.237,.047,0x382b24);
     }
   });
   // Only the solid planter or cabinet blocks the player and walking staff.
   const box=CollisionFactory.addFurniture(zone.colliders,root);
   root.userData.footprint=box;
   if(kind!=='drinks'&&kind!=='basket')foliage(root,kind);
 }
}
