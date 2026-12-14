import * as T from 'three';
import {solid} from './ArtDetails.js';

const porcelain=()=>new T.MeshStandardMaterial({color:0xe0e0cf,roughness:.32});
const turned=points=>new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),36);
function place(root,g,m,x,y,z){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;
}
export function bowl(root,prefix,x,z,reverse=false){
 const group=new T.Group();root.add(group);group.position.set(x,0,z);if(reverse)group.rotation.y=Math.PI;
 const ceramic=porcelain();
 const basin=place(group,turned([[.14,.015],[.151,.024],[.119,.16],[.141,.235],[.197,.30],[.225,.376],[.226,.423],[.215,.445],[.18,.445],[.165,.408],[.121,.29],[.063,.24],[.001,.235]]),ceramic,0,0,0);
 basin.name=prefix+'ToiletBowl';basin.scale.z=1.36;
 const seat=place(group,turned([[.161,.45],[.207,.45],[.222,.464],[.214,.48],[.164,.48],[.155,.465],[.161,.45]]),new T.MeshStandardMaterial({color:reverse?0xbac3b8:0xb2b6a1}),0,0,.012);
 seat.name=prefix+'ToiletSeat';seat.scale.z=1.36;
 const water=place(group,new T.CircleGeometry(.112,32),new T.MeshStandardMaterial({color:0x507877,roughness:.18}),0,.276,0);
 water.rotation.x=-Math.PI/2;water.scale.y=1.34;
 solid(group,ceramic,[0,.25,-.24],[.26,.4,.17]);
 for(const side of [-1,1])solid(group,new T.MeshStandardMaterial({metalness:.58,color:0x92998d}),[side*.085,.464,-.25],[.046,.038,.086]);
}
export function washstand(root,prefix,x,z,yaw,metal){
 const group=new T.Group();group.position.set(x,.783,z);group.rotation.y=yaw;root.add(group);
 const ceramic=porcelain();
 const sink=place(group,turned([[.122,0],[.176,.014],[.266,.108],[.277,.152],[.262,.165],[.237,.163],[.209,.111],[.111,.044],[.032,.036],[.001,.03]]),ceramic,0,0,.031);
 sink.scale.z=.71;sink.name=prefix+'Sink';
 solid(group,ceramic,[0,.045,-.205],[.61,.09,.11]);
 const dark=new T.MeshStandardMaterial({color:0x263536});
 place(group,new T.CylinderGeometry(.029,.028,.006,24),metal,0,.037,.031);
 place(group,new T.CylinderGeometry(.016,.016,.008,18),dark,0,.038,.031);
 const path=new T.CatmullRomCurve3([[0,.083,-.207],[0,.31,-.207],[0,.358,-.176],[0,.343,-.038],[0,.30,-.016]].map(p=>new T.Vector3(...p)));
 place(group,new T.TubeGeometry(path,26,.015,10),metal,0,0,0).name=prefix+'Faucet';
 place(group,new T.CylinderGeometry(.023,.021,.035,16),metal,0,.293,-.016);
 for(const side of [-1,1]){
   place(group,new T.CylinderGeometry(.032,.027,.052,16),metal,.121*side,.116,-.20);
   solid(group,metal,[.142*side,.15,-.20],[.105,.022,.027]);
   place(group,new T.CylinderGeometry(.012,.012,.005,12),new T.MeshStandardMaterial({color:side===1?0x3c6484:0x973a34}),.121*side,.163,-.20);
 }
 solid(group,metal,[0,-.10,.251],[.19,.018,.029]);
 const bottle=place(group,new T.CylinderGeometry(.042,.046,.14,18),new T.MeshStandardMaterial({color:yaw?0x4e827d:0x875637}),-.244,.16,-.202);
 place(bottle,new T.CylinderGeometry(.013,.014,.05,12),ceramic,0,.092,0);
 solid(bottle,ceramic,[.025,.12,0],[.073,.014,.017]);
}
export function wetTiles(root,prefix,metal){
 const part=n=>root.getObjectByName(prefix+n);
 const grout=new T.MeshStandardMaterial({color:0x839489,roughness:.9});
 const glass=part('ShowerScreen');
 const wet=glass.material;
 wet.opacity=.3;wet.depthWrite=false;wet.roughness=.38;
 solid(glass,metal,[0,1.057,0],[.047,.042,1.10]);
 solid(glass,metal,[0,-1.05,0],[.047,.05,1.10]);
 for(const y of [-.21,.18])solid(glass,metal,[0,y,.4],[.088,.025,.022]);
 for(const s of [-1,1])solid(glass,metal,[.042*s,-.015,.4],[.021,.412,.023]);
 const drain=part('ShowerDrain'),head=part('ShowerHead');
 for(let i=-3;i<=3;i++)solid(drain,grout,[i*.019,.009,0],[.008,.004,.112]);
 const jets=new T.InstancedMesh(new T.CylinderGeometry(.004,.004,.008,6),grout,30);
 for(let i=0;i<30;i++){
   const a=i*Math.PI*.2,r=.022+Math.floor(i/10)*.027;
   jets.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.cos(a)*r,-.02,Math.sin(a)*r));
 }
 head.add(jets);
 for(const n of ['EastTiles','WestTiles','NorthTiles','SouthTiles']){
   const joints=[];
   const tile=part(n);if(!tile)continue;
   const {x,y,z}=tile.position,alongZ=n==='EastTiles'||n==='WestTiles',w=alongZ?3:2.24;
   for(let i=-3;i<=3;i++)joints.push([x,y+i*.294,z,alongZ?.03:w,.006,alongZ?w:.03]);
   for(let i=-Math.floor(w/.6);i<=Math.floor(w/.6);i++)joints.push([x+(alongZ?0:i*.294),y,z+(alongZ?i*.294:0),alongZ?.03:.006,1.97,alongZ?.006:.03]);
   const grid=new T.InstancedMesh(new T.BoxGeometry(),grout,joints.length);
   grid.name=prefix+n+'_Grout';
   joints.forEach(([x,y,z,w,h,d],i)=>grid.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)));
   root.add(grid);
 }
}
