import * as T from 'three';
import {addModel} from './NightFurnishings.js';
import {clueKey,keepsakes} from '../story/XiaomanKeepsakes.js';

const red=0xb33b2c,brass=0xdba859,ink=0x202b2e,ivory=0xede0bb,blue=0x315574;
const flat=Math.PI/2;
const models={
 clerk(s){
   s.rounded(0,.054,0,.30,.085,.21,.022,red);
   s.cylinder(0,.101,.024,.073,.077,.02,ivory);
   for(let i=0;i<10;i++)s.cylinder(.054*Math.sin(i*.628),.113,.024+.054*Math.cos(i*.628),.009,.009,.004,ink);
   s.rounded(0,.172,-.059,.302,.049,.067,.021,red);
   for(const x of [-.115,.115]){
     s.cylinder(x,.136,-.059,.034,.049,.068,red);
     s.cylinder(x,.101,-.059,.047,.045,.009,ink);
   }
 },
 er(s){
   s.rounded(0,.092,0,.36,.09,.155,.02,ivory);
   s.rounded(-.053,.155,0,.252,.112,.156,.015,ivory);
   s.box(.102,.148,0,.052,.062,.151,blue);
   s.rounded(.066,.204,0,.046,.044,.102,.01,red);
   for(const z of [-.08,.08]){
     s.box(-.05,.15,z,.068,.021,.007,red);
     s.box(-.05,.15,z,.021,.068,.007,red);
     s.box(0,.086,z,.34,.013,.007,red);
     for(const x of [-.116,.111]){
       if(x<0&&z<0)continue;
       s.ring(x,.06,z,.033,.014,ink);s.ring(x,.06,z,.016,.009,brass);
     }
   }
 },
 cleaner(s){
   for(const x of [-.062,.062]){
     s.rounded(x,.028,.02,.11,.032,.227,.015,ink);
     s.rounded(x,.068,.022,.108,.092,.222,.035,red);
     s.lathe(x,.063,-.036,[[.05,0],[.053,.109],[.061,.19],[.047,.19],[.04,.11],[.037,0]],red);
     s.ring(x,.248,-.036,.056,.01,brass,flat);
     s.cylinder(x,.196,-.036,.046,.046,.006,ink);
   }
 },
 admin(s){
   s.rounded(0,.035,0,.26,.045,.167,.008,ink);
   s.box(0,.06,0,.234,.011,.144,red);
   s.rounded(.028,.084,0,.138,.043,.10,.008,0x694533);
   s.lathe(.028,.10,0,[[.038,0],[.026,.023],[.022,.064],[.047,.093],[.047,.125],[.032,.143],[0,.148]],0x854a31);
   s.ring(.028,.13,0,.027,.005,brass,flat);
 },
 lin(s){
   s.lathe(0,.014,0,[[0,0],[.083,0],[.096,.019],[.099,.184],[.09,.184],[.085,.026],[0,.019]],ivory);
   s.ring(0,.196,0,.096,.007,blue,flat);
   s.ring(.109,.109,0,.052,.011,blue);
   for(let i=0;i<5;i++)s.ring(.023*Math.sin(i*1.257),.11+.023*Math.cos(i*1.257),.096,.011,.006,red);
   s.box(0,.053,.098,.005,.061,.005,0x315648);
 },
 history(s){
   s.rounded(0,.109,-.026,.31,.19,.137,.021,ink);
   s.rounded(0,.184,-.024,.312,.052,.141,.012,0x939890);
   s.box(-.074,.189,.048,.063,.033,.012,ink);
   s.cylinder(.101,.224,-.017,.03,.031,.03,brass);
   for(const [r,z,c] of [[.079,.071,ink],[.075,.103,0x8d9288],[.061,.127,ink],[.041,.141,blue]])
     s.ring(.019,.104,z,r,.014,c);
   s.rounded(.019,.104,.131,.079,.079,.013,.01,ink);
 },
 watch(s){
   s.cylinder(0,.035,0,.118,.125,.044,ink);
   s.lathe(0,.055,0,[[.106,0],[.105,.039],[.096,.066],[.072,.086],[.03,.102],[0,.102]],brass);
   s.cylinder(0,.177,0,.01,.01,.065,ink);
   s.cylinder(0,.209,0,.035,.036,.014,brass);
   s.ring(0,.165,0,.026,.005,red,flat);
 },
 log(s){
   s.rounded(0,.159,0,.243,.243,.115,.055,red);
   s.box(0,.159,.059,.173,.173,.008,ivory);
   s.ring(0,.159,.068,.098,.016,brass);
   for(let i=0;i<12;i++)s.box(.079*Math.sin(i*Math.PI/6),.159+.079*Math.cos(i*Math.PI/6),.067,.008,.011,.006,ink,-i*Math.PI/6);
   s.box(.036,.155,.076,.079,.006,.008,ink,-.105);
   s.box(.022,.169,.071,.055,.009,.006,ink,.39);
   for(const x of [-.079,.079]){
     s.box(x,.046,0,.016,.067,.021,brass,x*4);
     s.lathe(x,.272,0,[[.058,0],[.052,.033],[.03,.05],[0,.055]],brass);
   }
   s.ring(0,.295,0,.041,.006,ink);
 },
 patient(s){
   s.cylinder(0,.028,0,.071,.08,.032,brass);
   s.cylinder(0,.168,0,.009,.011,.25,0x775535);
   for(let i=0;i<4;i++){
     const a=i*flat;
     s.rounded(.072*Math.sin(a),.275+.072*Math.cos(a),.026,.061,.009,.04,.004,ink);
     s.box(.074*Math.sin(a),.275+.074*Math.cos(a),.035,.078,.139,.012,[red,ivory,blue,brass][i],-a-.28);
   }
   s.box(0,.275,.05,.034,.034,.014,brass,.78);
 }
};

export const rainBoots=models.cleaner;

// Most of the small props have a dedicated tabletop. The others sit on the
// actual bench seat in the lift lobby, independent of the relief above it.
const tops={
 clerk:[1.014,1.15,-.295,Math.PI],
 er:[17.755,1,-2.99,0], // top of the three folded blankets
 admin:[-19.78,.82,5.52,0],lin:[5.84,.821,2.42,0],
 watch:[72.942,1.18,-4.34,0],log:[65.868,.833,-8.43,0]
};
export function setKeepsakes(zone,floor,run){
 if(zone.keepsakes)return;
 zone.keepsakes=[];
 for(const [id,k] of Object.entries(keepsakes)){
   if(floor!==k.floor)continue;
   const parent=tops[id]?zone.zoneGroup:zone.zoneGroup.getObjectByName('GalleryBench');
   if(!parent)continue;
   const root=new T.Group();
   const [x,y,z,yaw]=tops[id]||[.13,.488,.37,0];
   root.position.set(x,y,z);
   root.rotation.y=yaw;
   root.name='Keepsake_'+id;
   root.userData={id:'keepsake:'+id,type:'keepsake',interactable:true,label:'查看'+k.item,keeper:id};
   parent.add(root);
   const prop=addModel(root,'childhood-'+id,s=>{
     s.rounded(0,.007,0,.369,.012,.277,.006,0x976e48);
     s.box(0,.014,.105,.365,.004,.018,red);
     s.box(-.14,.014,0,.019,.005,.276,red);
     models[id](s);
   });
   // Make small objects forgiving to aim at without covering nearby papers.
   const height=prop.geometry.boundingBox||new T.Box3().setFromBufferAttribute(prop.geometry.attributes.position);
   const hit=new T.Mesh(new T.BoxGeometry(.39,height.max.y+.055,.31),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
   hit.position.y=height.max.y/2;
   root.add(hit);
   const gleam=new T.Mesh(new T.OctahedronGeometry(.027),new T.MeshBasicMaterial({color:0xffe7a6}));
   gleam.position.set(.139,height.max.y+.018,.047);
   gleam.scale.y=1.8;
   gleam.visible=!run.evidence[clueKey(id)];
   root.add(gleam);
   zone.interactables.push(root);
   zone.keepsakes.push({root,gleam});
   root.updateWorldMatrix(true,true);
 }
}
