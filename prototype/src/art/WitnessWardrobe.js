import * as T from 'three';
import {profileGeometry,characterMesh,mergedCharacterMesh,strokeGeometry} from './ClinicalCharacterGeometry.js';

// Outer garment, trousers, trim, shoes, hem height and sweep. All lengths are in rig metres.
const clothes={
 admin:  [0x743b3b,0x3d3536,0xe0ca99,0x402b26,-.104,.178],
 volunteer:[0xb7512c,0x4a4140,0xf4b35e,0x362e29,-.101,.184],
 office:[0xece3c8,0x34343a,0x6d6c5a,0x342a26,-.295,.202],
 bridge:[0x8ca4a5,0x4a606a,0x264551,0x2c2a24,-.088,.173],
 monitor:[0x4f6286,0x304057,0xa4afb3,0x231e1b,-.074,.174],
 log:[0x35495a,0x242b32,0xd1a660,0x27201c,-.08,.18],
 second:[0xc7dacc,0x44545a,0x447169,0x392c24,-.23,.19],
 rounds:[0x50737a,0x3c505b,0xa5c3b5,0x2c2c29,-.106,.181],
 lin:    [0x81b1aa,0xd6e0d6,0xeff0d9,0xbecbc0,-.245,.196],
 er:     [0xe6e4d6,0x343d42,0x627474,0x342b28,-.342,.203],
 outpatient:[0xe2e0d2,0x263849,0x354d57,0x241e1c,-.213,.185],
 pharmacist:[0xf0ecdd,0x30534f,0x2e6259,0x3f3d37,-.302,.192],
 watch:  [0x314561,0x202835,0xc8a263,0x231e1b,.012,.159],
 clerk:  [0x743e40,0x47343a,0xd3b18a,0x3c2822,-.385,.182],
 cleaner:[0x466662,0x394d4b,0xd7b979,0x385456,-.29,.205],
 salon:  [0x7f9183,0x3a3a44,0xb9b39d,0x39302c,-.27,.198],
 history:[0x713f32,0x3f3632,0xb69a6d,0x3d2b22,-.088,.17],
 patient:[0xa8bbc4,0x869aa9,0x385765,0x787d77,-.096,.172]
};
export function dressWitness(root,rig,id){
 const find=s=>root.getObjectByName('Attendant_'+s);
 const [coat,pants,edge,shoe,hem,sweep]=clothes[id];
 const fabric=find('ScrubTop').material,body=rig.torso;
 const trousers=find('Thigh_1').material;
 trousers.color.setHex(pants);
 // Let the trousers break over the shoes. The inside crease follows the bent knee.
 for(const s of [-1,1]){
   // Overlap the fabric around the moving knee. The cuff stays with the
   // ankle, even on the raised leg during a rush or a short patrol step.
   const knee=rig.knees[s===1?1:0].position.y;
   const upper=find('Thigh_'+s),lower=find('TrouserLeg_'+s);
   const makePanel=rings=>profileGeometry(rings,{segments:24,warp:(p,a,r)=>{
     const fold=.0028*Math.cos(a*7+r*.85)+.003*Math.sin(a*3+r);
     p[2]+=fold+.005*Math.min(0,Math.cos(a))**11;
     p[0]+=s*fold*.6;
     if(r<4)p[1]+=.006*Math.sin(a*2+s*r);
     return p;
   }});
   upper.geometry.dispose();
   upper.geometry=makePanel([[knee-.055,.035,.045],[knee-.022,.060,.067],[knee,.066,.071],
     [knee+.028,.064,.073],[-.32,.064,.072],[-.215,.066,.073],[-.16,.071,.08],[-.09,.078,.086],[.014,.072,.075]]);
   lower.geometry.dispose();
   lower.geometry=makePanel([[-.397,.059,.065],[-.375,.065,.070],[-.345,.057,.061],
     [-.312,.062,.068],[-.26,.057,.065],[-.16,.06,.069],[-.095,.063,.071],[-.055,.064,.069],
     [-.018,.062,.07],[.012,.061,.069],[.045,.047,.054]]);
   const shoeTop=find('WorkShoe_'+s);
   const laces=[];
   for(let j=0;j<3;j++){
     const y=-.026+j*.009,z=-.098+j*.013;
     laces.push(strokeGeometry([[-.027,y-.006,z+.011],[0,y,z],[.027,y-.006,z+.011]],.002));
   }
   mergedCharacterMesh(shoeTop.parent,laces,find('ShoeSole_1').material,'Witness_ShoeTies');
 }
 find('WorkShoe_1').material.color.setHex(shoe);
 find('TopSeams').visible=false;find('Pocket').visible=false;
 const trim=fabric.clone();trim.color.setHex(edge);
 const outer=fabric.clone();outer.vertexColors=true;
 // The sleeves inherit the supplied uniform dye. Keep that dye on the coat as well.
 outer.color.lerp(new T.Color(coat),id==='cleaner'?.84:.3);
 if(id==='volunteer'){
   // A woven cream blouse beneath the vermilion tabard.
   fabric.color.setHex(0xe3c8a9);
   trim.color.setHex(0x633d30);
   for(const key of ['Witness_FoldedCollar','Witness_CollarBand'])root.getObjectByName(key).material.color.setHex(0x733926);
 }
 const pleat=id==='clerk'||id==='lin',pattern=id==='patient',apron=id==='cleaner'||id==='salon';
 const waist=id==='watch'?.108:.14;
 const rings=[[hem,sweep,.128],[hem+.009,sweep+.001,.13],[hem+.021,sweep,.128],
   [(hem+waist)*.5,.168,.121],[waist-.025,.157,.113],[waist,.154,.112],[waist+.008,.157,.113],
   [.182,.154,.114],[.255,.161,.116],[.324,.167,.118],[.392,.181,.115],[.423,.185,.11],[.462,.174,.096]];
 if(apron)rings.splice(10);
 const material=profileGeometry(rings,{segments:96,warp:(p,a,r)=>{
   const hemWeight=Math.max(0,1-r/5);
   const fold=.0032*Math.sin(a*10+p[1]*7)+.0014*Math.cos(a*19-r*.6)+hemWeight*(pleat?.007:.003)*Math.cos(a*16);
   p[0]+=fold*Math.sin(a);p[2]+=fold*Math.cos(a);
   if(id==='er'&&r<5)p[2]-=.021*Math.min(0,Math.cos(a))**2*(1-r/5);
   if(id==='history')p[2]+=Math.max(0,-Math.cos(a))**18*.019*Math.max(0,1-r/4);
   p[1]+=.006*hemWeight*Math.sin(3*a+.8);
   return p;
 },color:(p,a,r)=>{
   let k=.93+.063*Math.cos(a*10+r*.56)+.024*Math.sin(a*27+r*.73);
   k*=1-.16*Math.abs(Math.sin(a))**6-.07*Math.cos(a*2+r*.32);
   if(pattern)k*=Math.round(a*48/Math.PI)%3===0?.46:1.1;
   if(id==='history')k*=Math.round(a*48/Math.PI)%4===0||r%3===0?.78:1.06;
   if(pleat&&r<5)k*=.91+.13*Math.cos(a*16);
   if(r===1||r===5)k*=.73;
   return [k,k,k];
 }});
 characterMesh(body,material,outer,'Witness_Coat_'+id);
 // From the neck the cloth slopes over the shoulder to the top of the arm, and lies on front and back.
 const slope=(name,cloth,reach=1,raise=0)=>{
 const yoke=new T.BufferGeometry(),at=[],tone=[],flat=[],faces=[],along=10,round=14;
 for(const side of [-1,1]){
   const first=at.length/3;
   for(let i=0;i<=along;i++)for(let j=0;j<=round;j++){
     const u=i/along*reach,a=(j/round-.5)*Math.PI*1.12,x=.048+.176*u,crest=.526-.046*u-.052*Math.max(0,u-.60)**1.5*4.6,deep=.058+.016*Math.sin(Math.min(1,u*1.2)*Math.PI*.6)-.016*Math.max(0,u-.75)*4*.6,fold=.0016*Math.sin(j*1.9+i*.8)+raise;
     at.push(side*(x-(1-Math.cos(a))*.010*u),crest-(1-Math.cos(a))*(.050+.030*u)+fold,Math.sin(a)*(deep+.004+raise));flat.push(u,j/round);
     const k=(.96+.05*Math.sin(j*1.3+i))*(1-.10*(Math.abs(a)/1.76)**3)*(i===0?.82:1);tone.push(k,k,k);
     if(i<along&&j<round){const p=first+i*(round+1)+j,q=p+round+1;if(side<0)faces.push(p,q,p+1,p+1,q,q+1);else faces.push(p,p+1,q,p+1,q+1,q);}
   }
 }
 yoke.setAttribute('position',new T.Float32BufferAttribute(at,3));yoke.setAttribute('color',new T.Float32BufferAttribute(tone,3));yoke.setAttribute('uv',new T.Float32BufferAttribute(flat,2));yoke.setIndex(faces);yoke.computeVertexNormals();
 characterMesh(body,yoke,cloth,name);};
 const under=fabric.clone();under.vertexColors=true;
 // A tabard or an apron ends on the shoulder; the shirt under it goes on to the arm.
 slope('Witness_Yoke',id==='volunteer'||apron?under:outer);if(id==='volunteer')slope('Witness_TabardShoulder',outer,.66,.004);
 const seams=[],hardware=[];
 const box=(x,y,z,w,h,d)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 const button=(x,y,z,r)=>new T.CylinderGeometry(r,r,.005,14).rotateX(Math.PI/2).translate(x,y,z);
 const welt=(pts,w=.002)=>seams.push(strokeGeometry(pts,w));
 // Work shirt, apron ties and sleeve folds move with the corresponding joint.
 for(const side of [-1,1]){
   const arm=find('Forearm_'+side);
   if(['lin','cleaner','patient'].includes(id)){
     const skin=find('Hand_'+side).material.clone();skin.vertexColors=false;
     arm.material=skin;
   }
   const short=arm.material!==fabric;
   const y=short?-.04:-.245,r=short?.047:.031;
   const cuff=profileGeometry([[y-.012,r,r],[y-.007,r+.003,r+.003],[y+.014,r+.004,r+.004],[y+.021,r,r]],{segments:20});
   characterMesh(arm.parent,cuff,trim,'Witness_Cuff_'+side);
   if(pattern){
     const sleeve=find('Sleeve_'+side);
     sleeve.material=outer;
     const attr=sleeve.geometry.attributes.position,colors=[];
     for(let i=0;i<attr.count;i++){const k=i%25%3===1?.57:1.12;colors.push(k,k,k);}
     sleeve.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   }
   if(apron){
     welt([[side*.073,.323,-.108],[side*.088,.414,-.104],[side*.101,.472,-.078],[side*.115,.481,.021],[side*.078,.338,.107]],.013);
     hardware.push(button(side*.071,.303,-.113,.009));
   }
   if(['er','history','clerk','admin','pharmacist','office','second','volunteer'].includes(id)){
     const lapel=new T.Shape();
     for(const [i,[x,h]] of [[.022,.263],[.116,.393],[.092,.404],[.125,.445],[.067,.493],[.021,.347]].entries()){
       if(i===0)lapel.moveTo(side*x,h);else lapel.lineTo(side*x,h);
     }
     const g=new T.ShapeGeometry(lapel),p=g.attributes.position;
     for(let i=0;i<p.count;i++)p.setZ(i,-.128+2.05*p.getX(i)**2+Math.max(0,p.getY(i)-.43)*.44);
     g.computeVertexNormals();
     const facing=fabric.clone();facing.side=T.DoubleSide;facing.color.copy(outer.color).multiplyScalar(1.24);
     characterMesh(body,g,facing,'Witness_Lapel_'+side);
     welt([[side*.022,.263,-.128],[side*.116,.393,-.101],[side*.092,.404,-.112],[side*.125,.445,-.091]],.0016);
   }
   if(id!=='clerk'&&id!=='watch'){
     const y0=Math.max(hem+.05,-.105);
     welt([[side*.041,.06,-.12],[side*.046,y0,-.127],[side*.116,y0,-.102],[side*.13,.05,-.083]],.0016);
     welt([[side*.038,.06,-.121],[side*.085,.057,-.11],[side*.13,.05,-.084]],.004);
   }
 }
 const beltColor={lin:0x437d78,watch:0x201d20,clerk:0x412531,cleaner:0x36504c,salon:0x5a6b5e};
 if(beltColor[id]){
   const belt=profileGeometry([[waist-.017,.162,.12],[waist+.017,.161,.12]],{segments:44});
   const m=fabric.clone();m.color.setHex(beltColor[id]);
   characterMesh(body,belt,m,'Witness_Waistband');
   hardware.push(box(0,waist,-.122,.049,.029,.006));
 }
 if(id==='watch'){
   const waistband=profileGeometry([[-.125,.145,.097],[-.098,.159,.106],[-.069,.165,.111],[.021,.164,.118],[.086,.155,.113]],{segments:36,warp:(p,a,r)=>{
     p[1]+=.042*Math.abs(Math.sin(a))**5*(1-r/4);
     p[2]+=.004*Math.sin(7*a+r*.4);
     return p;
   }});
   characterMesh(rig.hips,waistband,trousers,'Witness_TrouserSeat');
   const m=new T.MeshStandardMaterial({color:0x151a20,roughness:.7});
   mergedCharacterMesh(body,[box(-.129,.135,-.087,.071,.124,.047),box(-.147,.239,-.088,.009,.113,.01),box(.122,.074,-.084,.069,.083,.056)],m,'Witness_Radio');
   for(let i=0;i<4;i++)hardware.push(box(-.129,.153-.009*i,-.112,.041,.002,.004));
   welt([[-.142,.268,-.093],[-.169,.334,-.084],[-.15,.407,-.077],[-.106,.444,-.099]],.003);
 }
 if(id==='pharmacist'){
   // Twin capped markers sit in the pharmacy coat's narrow breast pocket.
   for(const x of [-.085,-.066])hardware.push(box(x,.353,-.11,.008,.062,.008));
   welt([[-.105,.346,-.098],[-.076,.343,-.11],[-.041,.346,-.119]],.006);
   welt([[-.103,.346,-.098],[-.096,.276,-.101],[-.044,.276,-.118],[-.041,.346,-.119]]);
 }
 if(['lin','er','office','bridge','second','rounds'].includes(id)){
   for(let i=0;i<2;i++)hardware.push(box(.08-i*.014,.346,-.112,.006,.053,.006));
   welt([[.068,.456,-.112],[0,.391,-.12],[-.044,.335,-.12],[-.042,.158,-.116]],.003);
 }
 if(id==='history'){
   const scarf=fabric.clone();scarf.color.setHex(0xb08959);
   for(const name of ['Witness_FoldedCollar','Witness_CollarBand','Witness_Piping'])root.getObjectByName(name).visible=false;
   const wrap=profileGeometry([[.382,.106,.132],[.428,.135,.139],[.451,.129,.131],[.49,.094,.113],[.523,.072,.078]],{segments:40,warp:(p,a,r)=>{
     p[1]+=.026*Math.sin(a+.57)+.007*Math.sin(a*6+r);
     p[2]+=.003*Math.cos(a*12+r);
     return p;
   }});
   characterMesh(body,wrap,scarf,'Witness_WoolScarf');
   hardware.push(button(.055,.443,-.117,.018));
 }
 if(id==='clerk'){
   for(let i=-5;i<=5;i++)hardware.push(button(i*.013,.408+i*i*.002,-.122+i*i*.00052,.006));
   hardware.push(button(0,.39,-.125,.011));
 }
 if(pattern){
   const wrist=find('Forearm_1').parent;
   const band=new T.MeshStandardMaterial({color:0xe7d6b9});
   mergedCharacterMesh(wrist,[new T.CylinderGeometry(.032,.031,.018,20).translate(0,-.239,0),new T.CylinderGeometry(.034,.033,.009,20).translate(0,-.215,0)],band,'Witness_DoubleBand');
 }
 if(!apron){
   const x=id==='lin'?-.042:.009;
   if(id!=='watch'&&id!=='er')welt([[x,.34,-.121],[x,.155,-.116],[x,.048,-.124],[x,hem+.009,-.132]],.002);
   for(let i=0;i<4;i++)if((.315-i*.072)>waist+.023&&id!=='er'&&id!=='watch')hardware.push(button(x,.315-i*.072,-.124,.005));
 }
 if(seams.length)mergedCharacterMesh(body,seams,trim,'Witness_Edging');
 if(hardware.length)mergedCharacterMesh(body,hardware,new T.MeshStandardMaterial({color:edge,roughness:.42,metalness:.33}),'Witness_Fasteners');
}
