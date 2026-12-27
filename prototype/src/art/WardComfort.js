// The wards of the fourth and the fifth floor as somebody lives in them: a painted lower wall, a lamp and a
// bell at every bed, lockers with what the family brought, a curtain on its rail, slippers, and towards the
// outside a window with the night in it. Every room has its own things. Measured from the plan of the floor
// (roomAreas, bedAreas); all beds have their heads towards -Z.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {basin} from './ClinicKit.js';
import {wardrobe} from './CareHomeKit.js';
import {linens} from './FinishPieces.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';
import {Growth,TONES,azalea,fern,snake} from './GardenPlants.js';

const {sin,cos,PI}=Math,H=PI/2,rnd=n=>{const v=sin(n*53.7+9.1)*43758.5453;return v-Math.floor(v);},pick=(list,n)=>list[Math.floor(rnd(n)*list.length)];
const {iron,oak,walnut,brass,steel,chrome,cream,bone,enamel}=K.C,DADO=0x4c665b;
/** Wards on an outer wall towards -Z. */
const NIGHT=new Set(['403','404','405','406','407','503','504','505','506','507']);

let view;
/** Hills, a few lights and their reflection, seen through a pane nobody has washed. */
const outside=()=>view??=Object.assign(printed(512,384,c=>{
  const g=c.createLinearGradient(0,0,0,384);for(const [k,v] of [[0,'#16243a'],[.42,'#2a3d50'],[.60,'#3a4a55'],[1,'#141d22']])g?.addColorStop?.(k,v);c.fillStyle=g||'#22303c';c.fillRect(0,0,512,384);
  for(const [y,h,tone,s] of [[214,34,'#24343d',1],[236,26,'#1a272d',2.3],[262,22,'#101a1d',3.9]]){c.fillStyle=tone;c.beginPath();c.moveTo(0,384);for(let x=0;x<=512;x+=8)c.lineTo(x,y-h*(.5+.5*sin(x*.013*s+s*2))-h*.3*sin(x*.041+s));c.lineTo(512,384);c.fill();}
  for(let i=0;i<26;i++){const x=rnd(i)*512,y=250+rnd(i*3)*70;c.fillStyle=i%5?'rgba(226,170,92,.72)':'rgba(170,205,214,.60)';c.fillRect(x,y,2.2,2.2);}
  for(let i=0;i<34;i++){c.fillStyle=`rgba(214,224,230,${.18+.4*rnd(i*7)})`;c.fillRect(rnd(i*5)*512,rnd(i*9)*150,1.6,1.6);}
  // Rain that has dried on the glass, and the shine of the room.
  for(let i=0;i<60;i++){const x=rnd(i*13)*512,y=rnd(i*17)*384;c.strokeStyle='rgba(190,206,206,.10)';c.lineWidth=1+rnd(i)*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(i)*5-2,y+20+rnd(i*3)*70);c.stroke();}
  c.fillStyle='rgba(216,210,176,.05)';c.beginPath();c.moveTo(40,0);c.lineTo(190,0);c.lineTo(60,384);c.lineTo(0,384);c.fill();
}),{userData:{sharedAsset:true}});

const set=(s,x,y,z,yaw,draw)=>{const from=s.mark();draw(s);s.turn(from,x,y,z,yaw);};
// ---- what stands on a locker -------------------------------------------------------------------------------
const THINGS=[
  s=>{s.of('metal');s.lathe(0,0,0,[[.050,0],[.054,.01],[.054,.21],[.040,.25],[.030,.262]],0x8a3f35,undefined,16);s.lathe(0,.262,0,[[.034,0],[.036,.05],[.0,.055]],0xc9c2ae,undefined,14);s.tube([[.054,.07,0],[.092,.10,0],[.092,.18,0],[.054,.21,0]],.007,0x5b2f29,5);}, // a thermos
  s=>{s.of('paint');s.lathe(0,0,0,[[.030,0],[.038,.004],[.040,.085],[.036,.085],[.033,.01]],0xd9d4c2,undefined,14);s.ring(.047,.045,0,.022,.005,0xd9d4c2,0,0,4);}, // a mug
  s=>{s.of('plain');s.rounded(0,.045,0,.23,.09,.12,.012,0x7f9a94);s.box(0,.092,0,.12,.004,.03,0x33403d);s.of('cloth');s.box(.01,.115,0,.10,.05,.008,0xe6e2d6,.1);}, // tissues
  s=>{s.of('wood');s.box(0,.075,0,.13,.15,.012,oak,0,.18,-.16);s.of('plain');s.box(.002,.077,.009,.10,.115,.004,0xb9b4a0,0,.18,-.16);s.oval(-.018,.095,.014,.014,.018,.003,0x6a5b4c);s.oval(.022,.092,.014,.013,.017,.003,0x57493e);}, // a photograph of two
  s=>{s.of('plastic');s.rounded(0,.07,0,.22,.13,.07,.012,0x5a4a3a);s.of('metal');s.cylinder(-.055,.07,.037,.038,.038,.004,0x2d2a26,H);s.cylinder(.066,.095,.037,.012,.012,.008,brass,H);s.cylinder(.095,.23,-.02,.0022,.0022,.22,chrome,0,-.35);}, // a radio
  s=>{for(const [x,z,c] of [[-.04,0,0xb0702c],[.04,.01,0xb8782f],[0,-.045,0xa8662a],[.002,.012,0xc08238]]){s.of('leaf');s.oval(x,.037+(c===0xc08238?.05:0),z,.037,.034,.037,c);}s.of('plain');s.lathe(0,0,0,[[.07,0],[.10,.012],[.115,.04],[.110,.04]],0xc6c2b2,undefined,18);}, // oranges
  s=>{s.of('plain');for(const [i,c] of [0x7a3b36,0x3f5a63,0xa79a78].entries())s.box(.004*i,.013+.024*i,0,.15-.01*i,.022,.20-.012*i,c,0,.1*i);s.of('metal');s.ring(-.02,.080,.02,.019,.0022,iron,H,0,3);s.ring(.028,.080,.028,.019,.0022,iron,H,0,3);}, // books and glasses
  s=>{for(const [x,z,h,c] of [[-.05,0,.10,0xd8d2be],[.0,.03,.075,0x8a5a34],[.045,-.01,.09,0xd8d2be]]){s.of('plain');s.cylinder(x,h/2,z,.021,.021,h,c);s.cylinder(x,h+.008,z,.018,.018,.018,0x4e6b66);}s.box(.02,.003,.06,.12,.005,.07,0xe2ddcd);} // medicine
];
const locker=(n,three)=>s=>{
  const c=pick([0x8a9a90,0x9aa196,0x7f8f8a],n);s.of('paint');s.rounded(0,.40,0,.40,.66,.36,.012,c);s.box(0,.742,0,.43,.025,.39,0x6b5a45);s.box(0,.66,.183,.35,.13,.008,0x748379);s.box(0,.42,.183,.35,.30,.008,0x748379);
  s.of('metal');s.box(0,.665,.192,.09,.012,.012,chrome);s.box(.13,.44,.192,.012,.07,.012,chrome);for(const x of [-.16,.16])for(const z of [-.14,.14]){s.cylinder(x,.045,z,.010,.010,.05,iron);s.cylinder(x,.022,z,.022,.022,.016,0x2b2f2d,0,H);}
  s.of('cloth');s.box(-.206,.47,.02,.006,.34,.24,pick([0x9d8f7c,0xa8b1a6,0x8c7672],n*3),0,0,.02); // a towel over the side
  const first=Math.floor(rnd(n*7)*THINGS.length);for(let i=0;i<three;i++)set(s,-.12+.12*i,.755,(i%2?-.07:.05),(rnd(n+i)-.5)*.9,THINGS[(first+i*3)%THINGS.length]);s.of();
};
const slippers=(tone)=>s=>{s.of('rubber');for(const [x,a,z] of [[-.055,.08,0],[.065,-.22,.05]])set(s,x,0,z,a,q=>{q.of('rubber');q.rounded(0,.012,0,.088,.022,.25,.010,tone);q.of('plain');q.tube([[-.042,.018,.03],[-.030,.052,.052],[.030,.052,.052],[.042,.018,.03]],.013,tone,6,.5);});s.of();};
/** On the wall beside a bed: sockets, a lamp on a bent arm, and the bell on its cord. Looks to +X. */
const bedside=lit=>s=>{
  s.of('paint');s.rounded(.030,1.16,0,.055,.15,.50,.012,0xb9bdb0);s.of('metal');s.box(.060,1.16,0,.006,.10,.44,0x8f978d);for(const [z,c] of [[-.15,0x5d8f74],[-.06,0xc3b64d]]){s.cylinder(.070,1.17,z,.022,.022,.022,c,0,H);s.cylinder(.083,1.17,z,.010,.010,.012,iron,0,H);}s.box(.064,1.16,.08,.006,.05,.06,0x3a403c);
  s.tube([[.055,1.20,.19],[.10,1.36,.19],[.17,1.46,.17],[.25,1.44,.13]],.009,0x7a8078,9);s.lathe(.27,1.36,.12,[[.066,0],[.060,.03],[.026,.075],[.012,.085]],0x5f7269,undefined,16);
  s.of('lamp');s.oval(.27,1.372,.12,.034,.020,.034,lit?0xf6cf86:0x6d6a5c);
  s.of('rubber');s.tube([[.062,1.12,.20],[.12,.98,.22],[.20,.80,.18],[.30,.72,.12]],.0045,0xc9c3b0,10);s.rounded(.33,.72,.10,.075,.024,.030,.008,0xd4cdb8);s.of('plain');s.cylinder(.35,.735,.10,.007,.007,.006,0xb5442f);s.of();
};
const window_=(w,shut,n)=>s=>{
  const y0=.98,y1=2.20,h=y1-y0,m=(y0+y1)/2;s.of('wood');for(const y of [y0,y1])s.box(0,y,.03,w+.12,.07,.11,0x5d4b3a);for(const x of [-w/2,0,w/2])s.box(x,m,.03,x?.07:.045,h,x?.11:.06,0x5d4b3a);s.box(0,m+.22,.03,w,.035,.05,0x5d4b3a);s.box(0,y0-.045,.075,w+.24,.035,.18,0x6d5946);
  s.of('metal');s.cylinder(0,y1+.10,.115,.011,.011,w+.5,0x8a7a58,0,H);for(const x of [-w/2-.22,w/2+.22])s.oval(x,y1+.10,.115,.022,.022,.022,brass);
  const tone=pick([0x8b9a92,0xa39a83,0x90887c],n);s.of('cloth');s.drape(-w/2+(shut?.10:-.06),y1+.09,.115,shut?w*.62:.30,y0-.22,shut?6:4,.030,tone,.96);s.drape(w/2+.04,y1+.09,.115,.32,y0-.22,4,.030,tone,.96);s.of();
};
/** Lower wall and rail round the room, open at the door. */
const lowerWall=(w,d,door)=>s=>{
  const run=(x,z,long,yaw)=>{if(long>.05)set(s,x,0,z,yaw,q=>{q.of('paint');q.box(0,.53,0,long,.90,.010,DADO);q.box(0,.045,.004,long,.09,.018,0x3b4a44);q.of('wood');q.box(0,.99,.010,long,.045,.034,0x7c6b4e);q.box(0,1.018,.012,long,.012,.046,0x94835f);q.of();});};
  const X=w/2-.106,Z=d/2-.106,G=.74;
  for(const side of ['west','east','north','south']){
    const along=side==='north'||side==='south',half=along?w/2-.10:d/2-.10,sign=side==='west'||side==='north'?-1:1,yaw=side==='north'?0:side==='south'?PI:side==='west'?H:-H,spans=door.side===side?[[-half,door.at-G],[door.at+G,half]]:[[-half,half]];
    for(const [a,b] of spans)run(along?(a+b)/2:sign*X,along?sign*Z:(a+b)/2,b-a,yaw);
  }
};
/** Rail from the wall over the head of a bed, the cloth pushed to both ends. toward: which way the aisle is. */
const bedCurtain=(long,toward,n)=>s=>{
  const tone=pick([0x7f9790,0x93a096,0x86998f],n);s.of('metal');s.cylinder(toward*long/2,2.32,0,.012,.012,long,0xaeb2a6,0,H);for(const x of [.08,long/2,long-.05])s.cylinder(toward*x,2.76,0,.006,.006,.86,0xaeb2a6);
  const wide=.34+.42*rnd(n*3);s.of('cloth');s.drape(toward*(.05+wide/2),2.30,0,wide,.40,5+Math.round(wide*4),.034,tone,.95);s.drape(toward*(long-.15),2.30,0,.26,.40,4,.034,tone,.95);s.of();
};

/** A couch that is pulled out at night for whoever stays: thin mattress, a blanket folded at one end, a pillow with a dent. */
const sofaBed=s=>{
  s.of('metal');for(const x of [-.80,.80]){s.tube([[x,.02,.36],[x,.40,.36],[x,.44,.30],[x,.44,-.30],[x,.02,-.34]],.016,chrome,14,.2);s.tube([[x,.44,.30],[x,.60,.26],[x,.60,-.26],[x,.72,-.34]],.014,chrome,12,.2);}s.box(0,.30,.33,1.62,.04,.03,iron);s.box(0,.30,-.30,1.62,.04,.03,iron);
  s.of('cloth');for(const x of [-.40,.40])s.rounded(x,.385,.02,.78,.13,.70,.04,0x5c6a5a);s.rounded(0,.66,-.31,1.58,.40,.12,.045,0x53604f,-.16);for(const x of [-.40,.40])s.box(x,.66,-.243,.70,.006,.008,0x6d7b69,0,0,-.16);
  s.box(0,.455,.03,1.56,.012,.62,0xb9bcaf);linens(s,.52,.462,.04,.42,.46,3,5);s.rounded(-.56,.505,.0,.40,.09,.30,.040,0xc9c6b6,0,(x,y,z)=>1.05-.22*Math.exp(-40*(x*x+z*z)));s.of();
};

export function furnishWards(zone){
  if(!zone.bedAreas?.length)return null;
  const root=new THREE.Group();root.name='WardComfort';zone.zoneGroup.add(root);const glows=[];let n=0,fitted=[];
  const solid=(x,z,w,d,h)=>zone.colliders.push(new THREE.Box3(new THREE.Vector3(x-w/2,0,z-d/2),new THREE.Vector3(x+w/2,h,z+d/2)));
  const model=(key,draw,x,z,yaw=0,y=0)=>{const m=addModel(root,key,draw);m.position.set(x,y,z);m.rotation.y=yaw;m.name='WardComfort_'+key;m.raycast=()=>{};return m;};
  /** What hangs on the walls of a room or lies on its floor is one piece with it: seventeen wards are not two hundred things to draw. */
  const fit=(key,draw,x,z,yaw=0,y=0)=>fitted.push([key,draw,x,z,yaw,y]);
  const taken=(x,z)=>(zone.interactables||[]).some(o=>{if(!o?.isObject3D)return false;const p=o.getWorldPosition(new THREE.Vector3());return Math.hypot(p.x-x,p.z-z)<.55;})||zone.colliders.some(b=>b.min.x<x+.20&&b.max.x>x-.20&&b.min.z<z+.18&&b.max.z>z-.18&&b.max.y>.2&&b.min.y<.7);
  zone.zoneGroup.updateMatrixWorld(true);
  for(const room of zone.roomAreas){
    const beds=zone.bedAreas.filter(b=>b.roomId===room.id);if(room.kind!=='ward'||!beds.length)continue;
    const [x1,z1,x2,z2]=room.rect,w=x2-x1,roomy=w>5.5,d=z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2,[dx,,dz]=room.door,number=Number(room.id),seed=number*3+1;
    const plants=new Growth(),door=dx===x1?{side:'west',at:dz-cz}:dx===x2?{side:'east',at:dz-cz}:dz===z1?{side:'north',at:dx-cx}:{side:'south',at:dx-cx};
    fit('lower-'+w+'-'+d+'-'+door.side+door.at.toFixed(1),lowerWall(w,d,door),cx,cz);
    if(NIGHT.has(room.id)){
      const wide=roomy?2.2:w>4.5?1.7:1.5,shut=number%4===1;fit('window-'+wide+'-'+(shut?1:0)+'-'+number%3,window_(wide,shut,number%3),cx,z1+.10);
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(wide,1.22),new THREE.MeshBasicMaterial({map:outside(),color:0x9fb0b4}));pane.position.set(cx,1.59,z1+.112);pane.name='WardComfort_Night';pane.raycast=()=>{};root.add(pane);
    }
    // Between the two heads at the wall there is room for their lockers.
    const [a,b]=[...beds].sort((p,q)=>p.position[2]-q.position[2]||p.position[0]-q.position[0]),near=a.position[2]-1.02-z1<.5;
    for(const bed of beds){
      const [bx,,bz]=bed.position,left=bx<cx,wall=left?x1+.10:x2-.10,lit=(number+n)%7===2;n++;
      fit('bedside-'+(lit?1:0),bedside(lit),wall,bz-.55,left?0:PI);if(lit)glows.push([wall+(left?.27:-.27),1.36,bz-.55+(left?.12:-.12)]);
      if(bed.id!=='408C'&&bed.id!=='404A'&&n%3)fit('slippers-'+n%4,slippers([0x5f6f7a,0x7a4a44,0x4f6257,0x8a7d62][n%4]),left?bx+.66:bx-.66,bz-.2+.5*rnd(n),(rnd(n*3)-.5)*.8+(left?H:-H));
    }
    const put=(x,z,yaw)=>{if(taken(x,z))return false;const key=seed+n*7;model('locker-'+key%12+'-'+(2+key%2),locker(key%12,2+key%2),x,z,yaw);solid(x,z,.43,.39,.77);n++;return true;};
    const aside=roomy?1.05:w>4.5?.56:.23;
    if(near)for(const s of [-1,1])if(put(cx+s*aside,z1+.32,0)&&(n+number)%3===0){const x=cx+s*aside;azalea(plants,x-.02,.90,z1+.34,.085,n,pick([TONES.rose,TONES.cream,TONES.salmon],n),1.6);fit('vase',q=>{q.of('plain');q.lathe(0,0,0,[[.030,0],[.042,.02],[.038,.09],[.028,.13],[.034,.145]],0x6f8f97,undefined,14);q.of();},x-.02,z1+.34,0,.755);}
    // The two beds nearer the door: a locker and a curtain behind the head, where no door is.
    for(const bed of beds.filter(q=>Math.abs(q.position[2]-a.position[2])>1||!near)){
      const [bx,,bz]=bed.position,left=bx<cx,wall=left?x1+.10:x2-.10,back=bz-1.02;if(door.side===(left?'west':'east')&&Math.abs(back-.3-dz)<1.15)continue;
      fit('curtain-'+(w>4.5?1:0)+(left?'l':'r')+n%5,bedCurtain(w>4.5?1.55:1.38,left?1:-1,n%5),wall,back-.05);n++;
      if(!near&&bed.position[2]-a.position[2]<1)[.32,.60,.88].some(d=>put(wall+(left?.23:-.23),back-d,0)); // in the corner behind the head, where nobody passes
    }
    if(!near){ // the long rooms have a corner for whoever stays the night
      const free=(x,z)=>!taken(x,z),seat=(x,yaw)=>{if(free(x,z1+.60)){model('family-chair',K.chair,x,z1+.60,yaw);solid(x,z1+.60,.46,.46,.9);}};
      if(roomy)seat(cx-1.62,.35);else{seat(cx-.75,.35);if(number%2)seat(cx+.75,-.35);}
      const tx=roomy?cx+1.35:cx;if(free(tx,z1+.50)){model('family-table',s=>{s.of('wood');s.cylinder(0,.52,0,.27,.27,.03,walnut);s.cylinder(0,.27,0,.022,.030,.50,walnut);s.cylinder(0,.02,0,.17,.19,.03,walnut);s.of();set(s,-.08,.535,.03,.3,THINGS[0]);set(s,.10,.535,.05,.2,THINGS[5]);},tx,z1+.50);solid(tx,z1+.50,.5,.5,.56);}
      const px=[x2-.42,x1+.42].find(x=>free(x,z1+.42)),pz=z1+.42;
      if(px!==undefined){model('ward-pot',q=>{q.of('paint');q.lathe(0,0,0,[[.11,0],[.12,.01],[.155,.24],[.17,.245],[.17,.29],[.15,.29]],0x7c5138,undefined,16);q.of('rubber');q.cylinder(0,.26,0,.145,.145,.02,0x2a211a);q.of();},px,pz);solid(px,pz,.34,.34,.5);(number%2?fern:snake)(plants,px,.27,pz,number%2?.40:.66,number,number%2?22:12);}
    }
    if(roomy){ // the rooms on the west side: a cupboard for four, a basin, and a couch for a relative
      const fitted=(key,draw,x,z,yaw,wide,deep,h)=>{model(key,draw,x,z,yaw);const turned=Math.abs(sin(yaw))>.5;solid(x,z,turned?deep:wide,turned?wide:deep,h);};
      if(near){fitted('ward-wardrobe-'+number%2,wardrobe(number%2),cx-.02,z1+.42,0,1.1,.58,2);fitted('sofa-bed',sofaBed,cx,z2-.56,PI,1.66,.80,.8);if(!taken(x1+.45,cz))fitted('ward-basin',basin,x1+.29,cz,H,1,.5,1);}
      else{fitted('ward-wardrobe-'+number%2,wardrobe(number%2),x1+.42,cz,H,1.1,.58,2);fitted('ward-basin',basin,x2-.29,cz,-H,1,.5,1);fitted('sofa-bed',sofaBed,cx-.1,z1+.60,0,1.66,.80,.8);}
    }
    if(plants.index.length)root.add(plants.mesh('WardComfort_Plants_'+room.id));
    const parts=fitted;fitted=[];
    const one=model('fittings-'+room.id+'-'+x1,s=>{for(const [,draw,x,z,yaw,y] of parts){const from=s.mark();draw(s);s.turn(from,x-cx,y,z-cz,yaw);}},cx,cz);one.userData.parts=parts.map(([key,,x,z])=>({key,x,z}));
  }
  if(glows.length){ // the lamps somebody has left on
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(glows.flat(),3));
    const halo=Object.assign(printed(64,64,c=>{const q=c.createRadialGradient(32,32,1,32,32,31);for(const [k,v] of [[0,.9],[.18,.42],[.45,.12],[1,0]])q?.addColorStop?.(k,`rgba(255,206,130,${v})`);c.fillStyle=q||'rgba(255,206,130,.1)';c.fillRect(0,0,64,64);}),{userData:{sharedAsset:false}});
    const p=new THREE.Points(g,new THREE.PointsMaterial({map:halo,size:.62,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xb08a50}));p.name='WardComfort_Glow';p.raycast=()=>{};root.add(p);
  }
  return root;
}
