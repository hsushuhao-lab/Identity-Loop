// Everything that grows in the building, and the flowers that are sent to it. Real
// habits instead of a tuft: a monstera's split leaves on long stalks, ivy up a moss
// pole, stiff snake plants, a plaited money tree, ferns that hang, peace lilies with
// their white sails. Leaves are a few shared shapes, turned, tipped and sized by hand;
// they come out of the soil on stems, droop, and some of them have died. Drawn into
// the shapes of a model (NightFurnishings.js) with its finish, so a plant is one mesh.
import {addModel} from './NightFurnishings.js';

const GREEN=Object.freeze({deep:0x33503a,leaf:0x466440,moss:0x3f5a44,olive:0x616b42,pale:0x7d8656,young:0x7f8f55,blue:0x47635a,dead:0x7b6338,brown:0x5e4a2e,straw:0x9a8652,bark:0x5f4c37,soil:0x2a211a});
const rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);},TAU=Math.PI*2,{sin,cos,PI,abs,min,max}=Math;

// ---- shared shapes: stalk end at the origin, a leaf one long towards +Z ----------------------
/** A leaf laid out by at(t,u): t 0..1 from the stalk, u -1..1 across. Two faces with a hair between them. */
function leaf(rows,across,at,faces=2){
  const position=[],index=[],n=(rows+1)*across.length;
  for(const face of [0,1].slice(0,faces))for(let j=0;j<=rows;j++)for(const u of across){const [x,y,z]=at(j/rows,u);position.push(x,y-face*.004,z);}
  const k=across.length;
  for(let j=0;j<rows;j++)for(let i=0;i<k-1;i++){
    const a=j*k+i,b=a+1,c=a+k,d=c+1;index.push(a,c,b,b,c,d);if(faces>1)index.push(n+a,n+b,n+c,n+b,n+d,n+c);
  }
  return {position,index};
}
const FINE=[-1,-.52,0,.52,1],PLAIN=[-1,0,1];
export {GREEN,leaf as leafShape,lens};
/** width along the leaf: widest at peak, pointed at the end. */
const lens=(t,peak=.42)=>t<peak?Math.sqrt(max(0,1-((peak-t)/peak)**2)):max(0,1-((t-peak)/(1-peak))**1.7);
function frond(n,wide){
  const position=[],index=[],rib=t=>[-.40*t*t+.10*sin(PI*t),t-.13*t*t];
  for(let j=1;j<n;j++)for(const side of [-1,1]){
    const t=j/n,[y,z]=rib(t),long=.135*Math.sqrt(sin(PI*min(1,t*.93+.06))),o=position.length/3,hang=-.030-.02*rnd(j);
    for(const f of [0,1]){const d=-f*.003;position.push(0,y+d,z-wide*.7, side*long*.62,y+hang*.35+d,z-wide*.9, side*long,y+hang+d,z+wide*.5, 0,y+d,z+wide*.8);}
    const q=side>0?[0,2,1,0,3,2]:[0,1,2,0,2,3];index.push(...q.map(i=>o+i),...q.map((_,i)=>o+4+q[i%3===0?i:i%3===1?i+1:i-1]));
}
  for(let j=0;j<8;j++){const o=position.length/3,[y,z]=rib(j/8),[p,q]=rib((j+1)/8),w=.006;position.push(-w,y+.003,z,w,y+.003,z,-w*.8,p+.003,q,w*.8,p+.003,q);index.push(o,o+2,o+1,o+1,o+2,o+3);}
  return {position,index};
}
const LEAVES={
  // Broad, heart-backed, cut in from the edge between the veins.
  monstera:()=>leaf(15,FINE,(t,u)=>{
    const cut=abs(u)>.9&&t>.16&&t<.93&&Math.round(t*15)%2?.46:1,w=.50*lens(min(1,t*.94+.06),.34),back=abs(u)*(1-t)**3*.20;
    return [u*w*cut,abs(u)*w*.20-.34*t*t-.05*abs(u)*u*u,t-back];
  }),
  heart:()=>leaf(6,PLAIN,(t,u)=>[u*.43*lens(min(1,t*.93+.07),.30),abs(u)*.10-.26*t*t,t-abs(u)*(1-t)**3*.18]),
  // Peace lily, money tree, ficus: a blade with a waved edge.
  lance:()=>leaf(7,PLAIN,(t,u)=>[u*.155*lens(min(1,t*.97+.03),.45),abs(u)*(.05+.018*sin(t*19))-.30*t*t,t]),
  oval:()=>leaf(5,PLAIN,(t,u)=>[u*.25*lens(min(1,t*.95+.05),.5),abs(u)*.055-.16*t*t,t]),
  // Sword of a snake plant: it stands, half turned round itself.
  sword:()=>leaf(7,PLAIN,(t,u)=>{const w=.072*min(1,.55+t*2.2)*(t>.78?Math.sqrt(max(0,1-((t-.78)/.22)**2)):1),a=.9*t;return [u*w*cos(a)-.02*t*t,abs(u)*.022*cos(a)+u*w*sin(a),t];}),
  // Dracaena, gladiolus: a strap that goes over at the end.
  strap:()=>leaf(5,PLAIN,(t,u)=>[u*.062*min(1,.5+t*4)*(1-t**4),abs(u)*.016-.46*t**2.4,t-.10*t**4]),
  // Long arching frond of a sword fern, leaflets on both sides.
  // The same, for outside: seen through a window or in passing.
  spray:()=>frond(9,.05),
  tuft:()=>leaf(2,PLAIN,(t,u)=>[u*.27*(t===.5?1:.16),abs(u)*.05-.16*t*t,t]),
  frond:()=>frond(17,.026),
  // A sail: the white leaf behind a peace lily's flower.
  sail:()=>leaf(6,PLAIN,(t,u)=>[u*.27*lens(min(1,t*.96+.04),.42),abs(u)*.16+.10*t*t,t])
};
const vein=(a,h,d)=>.74+.30*d+(abs(a)<.012?.20:0)+.06*sin(d*44+abs(a)*30);
const light=(a,h,d)=>.80+.26*d+(abs(a)<.004?.16:0);
const edged=(a,h,d)=>(abs(a)>.03?1.30:.86)+.10*sin(d*52+a*20);
/** A leaf put where it belongs. pitch above 0 lifts the tip. */
const put=(s,kind,x,y,z,yaw,pitch,roll,size,c,shade=light)=>s.form('leaf/'+kind,LEAVES[kind],x,y,z,yaw,-pitch,roll,size,c,shade);

// ---- pots ---------------------------------------------------------------------------------------
const POTS={
  clay:{c:0x7c5138,r:.17,h:.30,p:[[.115,0],[.125,.01],[.158,.245],[.180,.248],[.182,.30],[.160,.30],[.152,.255]]},
  glazed:{c:0x44605a,r:.19,h:.34,p:[[.125,0],[.135,.015],[.188,.12],[.196,.22],[.178,.30],[.190,.325],[.186,.34],[.166,.335],[.160,.29]]},
  white:{c:0xaaa898,r:.18,h:.32,p:[[.150,0],[.156,.008],[.180,.30],[.182,.32],[.164,.32],[.160,.28]]},
  tub:{c:0x5f5145,r:.24,h:.40,p:[[.180,0],[.190,.012],[.232,.35],[.246,.355],[.246,.40],[.220,.40],[.212,.36]]}
};
/** Pot, saucer with a tide mark, soil that is not flat. Returns the height of the soil. */
export function pot(s,kind='clay',k=1,seed=1){
  const {c,r,h,p}=POTS[kind];
  s.of('paint');s.lathe(0,.018*k,0,p.map(([a,b])=>[a*k,b*k]),c,(a,b)=>(.80+.24*b/(h*k))*(b>.06*k&&b<.10*k?1.10:1)+.05*sin(a*70+b*31),20);
  s.lathe(0,0,0,[[r*.62*k,0],[r*1.02*k,.006],[r*1.12*k,.030],[r*1.06*k,.030],[r*.98*k,.014]],kind==='white'?0x8f8d7e:0x584536,undefined,18);
  const y=.018*k+(h-.035)*k;soil(s,0,y,0,r*.90*k,seed);return y;
}
function soil(s,x,y,z,r,seed){
  s.of('rubber');s.lathe(x,y-.03,z,[[r,0],[r*.98,.026],[r*.6,.036],[.001,.040]],GREEN.soil,(a,b,d)=>.8+.5*rnd(Math.round(a*60)+Math.round(d*60)*7),14);
  for(let i=0;i<6;i++){const a=i*2.4+seed,q=r*(.35+.5*rnd(seed+i));s.oval(x+sin(a)*q,y+.007,z+cos(a)*q,.016,.007,.011,i%3?0x4a3a2a:0x6b6457);}
  // One that has fallen and dried.
  put(s,'oval',x+sin(seed)*r*.4,y+.012,z+cos(seed)*r*.4,seed*3,.02,.2,.12,GREEN.dead);s.of();
}
/** Leaves give way to a wall, as they would: [back, front, left, right] in metres from the middle. */
export function within(s,from,[back,front,left,right]){
  const soft=(v,L)=>{const free=L*.62;return v<free?v:free+(L-free)*(1-Math.exp(-(v-free)/(L-free)));};
  s.move(from,(x,y,z)=>[x<0?-soft(-x,left):soft(x,right),y,z<0?-soft(-z,back):soft(z,front)]);
}
const stalk=(s,points,r,c)=>{s.of('leaf');s.tube(points,r,c,max(3,points.length*2));s.of();};

// ---- species: x,z is where it grows, y the soil ------------------------------------------------------
/** 龜背芋: each leaf on its own long bent stalk, the old ones low and torn. */
function monstera(s,x,y,z,h=1.05,seed=1){
  for(let i=0;i<10;i++){
    const f=i/9,a=i*2.4+seed+.5*rnd(seed+i),out=h*(.16+.30*(1-f)+.06*rnd(i+seed)),up=y+h*(.30+.62*f+.05*rnd(seed*3+i)),size=h*(.27+.13*sin(PI*(.2+.7*f))),bx=x+sin(a)*.035,bz=z+cos(a)*.035,tx=x+sin(a)*out,tz=z+cos(a)*out;
    stalk(s,[[bx,y-.01,bz],[x+sin(a)*out*.38,y+(up-y)*.62,z+cos(a)*out*.38],[tx,up,tz]],.0072,i%3?GREEN.olive:GREEN.leaf);
    put(s,'monstera',tx,up,tz,a+.35*(rnd(seed+i*7)-.5),-.30-.55*(1-f)+.25*rnd(i*5+seed),.5*(rnd(i*3+seed)-.5),size*1.25,i===0?GREEN.pale:i===9?GREEN.young:[GREEN.deep,GREEN.leaf,GREEN.moss][i%3],vein);
  }
  for(let i=0;i<3;i++){const a=i*2.1+seed;stalk(s,[[x+sin(a)*.04,y+.16,z+cos(a)*.04],[x+sin(a)*.12,y+.12,z+cos(a)*.12],[x+sin(a)*.13,y-.02,z+cos(a)*.13]],.0036,GREEN.bark);}
}
/** 黃金葛 up a pole wrapped in coir, tied twice, with ends that hang over the rim. */
function ivy(s,x,y,z,h=1.2,seed=1){
  s.of('cloth');s.cylinder(x,y+h/2-.02,z,.028,.031,h,0x5b4630);s.of('plain');for(const t of [.3,.68])s.ring(x,y+h*t,z,.033,.0032,0x8a8a78,PI/2);s.of();
  stalk(s,Array.from({length:9},(_,i)=>[x+sin(i*1.5+seed)*.038,y+h*i/8.2,z+cos(i*1.5+seed)*.038]),.0052,GREEN.olive);
  const n=Math.round(h*34);
  for(let i=0;i<n;i++){
    const t=i/n,a=i*2.4+seed,q=.045+.065*rnd(seed+i),size=(.205-.07*t)*(.75+.45*rnd(i*3+seed)),yy=y+.03+h*.99*t,tx=x+sin(a)*q,tz=z+cos(a)*q;
    if(i%2)stalk(s,[[x+sin(a)*.03,yy-.035,z+cos(a)*.03],[tx,yy,tz]],.003,GREEN.olive);
    put(s,'heart',tx,yy,tz,a+.5*(rnd(i)-.5),-.55+.6*rnd(seed*2+i),.7*(rnd(i*7)-.5),size,i%13===5?GREEN.straw:[GREEN.leaf,GREEN.olive,GREEN.young,GREEN.leaf,GREEN.pale][(i*3+seed)%5],vein);
  }
  for(let k=0;k<3;k++)trail(s,x,y,z,k*2.2+seed*.7,.17,.24+.16*rnd(k+seed),seed+k*5);
}
function trail(s,x,y,z,a,rim,drop,seed){
  const at=t=>{const q=rim*min(1,t*2.2)+.05*max(0,t-.45);return [x+sin(a)*q+.02*sin(t*9+seed),y+.035*sin(min(1,t*2.2)*PI)-drop*max(0,t-.45)/.55,z+cos(a)*q];};
  stalk(s,Array.from({length:7},(_,i)=>at(i/6)),.0032,GREEN.olive);
  for(let i=1;i<8;i++){const p=at(i/7.2);put(s,'heart',p[0],p[1],p[2],a+(i%2?1:-1)*(.5+.5*rnd(seed+i)),-.5-.5*rnd(i+seed),.3*(i%2?1:-1),.10+.045*rnd(seed*3+i),[GREEN.leaf,GREEN.young,GREEN.olive][i%3],vein);}
}
/** 虎尾蘭: stiff, close together, no two the same height. */
export function snake(s,x,y,z,h=.72,seed=1,spread=.10){
  for(let i=0;i<17;i++){
    const a=i*2.4+seed,q=spread*Math.sqrt((i+.3)/17),lean=.10+.20*rnd(seed+i)*q/spread,size=h*(.55+.45*rnd(seed*5+i));
    put(s,'sword',x+sin(a)*q,y-.015,z+cos(a)*q,a,PI/2-lean,rnd(i+seed)*3,size,i===4?GREEN.straw:i%3?GREEN.blue:GREEN.moss,edged);
  }
}
/** 發財樹: a plait of trunks and hands of five to seven leaves. */
function money(s,x,y,z,h=1.35,seed=1){
  const crown=y+h*.56;
  s.of('wood');for(let k=0;k<3;k++)s.tube(Array.from({length:11},(_,i)=>{const t=i/10,a=t*TAU*1.35+k*TAU/3+seed,q=.034-.010*t;return [x+sin(a)*q,y-.02+(crown-y+.02)*t,z+cos(a)*q];}),.021,GREEN.bark,20);
  s.oval(x,y+.015,z,.062,.05,.062,GREEN.bark);s.of();
  for(let k=0;k<11;k++){
    const a=k*2.4+seed,f=k/10,out=h*(.10+.17*sin(PI*(.15+.65*rnd(k+seed)))),up=crown+h*(.06+.32*f),tx=x+sin(a)*out,tz=z+cos(a)*out,n=5+k%3;
    stalk(s,[[x,crown-.03,z],[x+sin(a)*out*.45,crown+(up-crown)*.72,z+cos(a)*out*.45],[tx,up,tz]],.0062,GREEN.leaf);
    for(let i=0;i<n;i++)put(s,'lance',tx,up,tz,a+(i-(n-1)/2)*TAU/n*.92,-.16-.34*rnd(k*7+i)-.3*(1-f),.25*(rnd(i+k)-.5),h*(.17+.035*rnd(i*3+k))*(1-.25*abs(i-(n-1)/2)/n),k===1&&i>2?GREEN.pale:k===3&&i===0?GREEN.dead:[GREEN.leaf,GREEN.deep,GREEN.moss][(k+i)%3],light);
  }
}
/** 腎蕨: fronds up and over in every direction, brown ones underneath. */
export function fern(s,x,y,z,r=.42,seed=1,n=32){
  for(let i=0;i<n;i++){
    const a=i*2.4+seed,f=i/n,dead=i%9===2;
    put(s,'frond',x+sin(a)*.02,y,z+cos(a)*.02,a,dead?.10:.52+.72*f+.12*rnd(i+seed),.3*(rnd(i*3+seed)-.5),r*(.92+.30*rnd(seed+i))*(dead?.82:1),dead?GREEN.dead:[GREEN.leaf,GREEN.olive,GREEN.moss,GREEN.young][(i+seed)%4],(u,h,d)=>.72+.42*d);
  }
}
/** 白鶴芋: arching blades and a few white sails, one of them going green. */
export function peace(s,x,y,z,h=.62,seed=1){
  for(let i=0;i<17;i++){
    const f=i/16,a=i*2.4+seed,out=h*(.10+.20*(1-f)),up=y+h*(.22+.42*f),tx=x+sin(a)*out,tz=z+cos(a)*out;
    stalk(s,[[x+sin(a)*.02,y-.01,z+cos(a)*.02],[x+sin(a)*out*.5,y+(up-y)*.68,z+cos(a)*out*.5],[tx,up,tz]],.0040,GREEN.leaf);
    put(s,'lance',tx,up,tz,a,.32*f-.12-.2*rnd(i+seed),.5*(rnd(i*5+seed)-.5),h*(.46+.12*rnd(seed+i)),i===2?GREEN.straw:[GREEN.deep,GREEN.leaf,GREEN.moss][i%3],light);
  }
  for(let i=0;i<4;i++){
    const a=i*1.9+seed,q=h*.10,up=y+h*(.88+.16*rnd(seed*3+i)),tx=x+sin(a)*q,tz=z+cos(a)*q,c=i===3?0x97a27a:0xc3c2ae;
    stalk(s,[[x,y,z],[x+sin(a)*q*.4,y+(up-y)*.6,z+cos(a)*q*.4],[tx,up,tz]],.0034,GREEN.leaf);
    put(s,'sail',tx,up,tz,a,.95-.4*(i===3),.2,h*.21,c,(u,v,d)=>.88+.14*d);s.of('leaf');s.cylinder(tx+sin(a)*.012,up+.035,tz+cos(a)*.012,.0055,.007,.06,0xa79a62,.35*cos(a),-.35*sin(a));s.of();
  }
}
/** 巴西鐵樹: sawn canes with heads of straps. */
function dracaena(s,x,y,z,h=1.5,seed=1){
  [[-.045,.03,.50],[.05,-.02,.72],[.0,.055,.30]].forEach(([dx,dz,t],k)=>{
    const top=y+h*t;s.of('wood');s.cylinder(x+dx,(y+top)/2-.01,z+dz,.027,.031,top-y+.02,GREEN.bark,.02*k,.03*(1-k));for(let i=1;i<7;i++)s.ring(x+dx,y+(top-y)*i/7,z+dz,.0295,.0022,0x4a3a2a,PI/2);s.of('plain');s.cylinder(x+dx,top+.003,z+dz,.026,.026,.004,0x8b7a5a);s.of();
    for(const side of [0,1]){
      if(side&&k===2)continue;
      const hx=x+dx+(side?.035:-.012),hy=top-.02-.13*side,hz=z+dz+(side?-.02:.02);
      for(let i=0;i<17;i++){const a=i*2.4+k+side*2,f=i/16;put(s,'strap',hx,hy+.05*f,hz,a,.12+1.18*f**.8,.3*(rnd(i+k)-.5),h*(.23+.06*rnd(i*3+k))*(1-.25*side),i===1?GREEN.dead:i%4===0?GREEN.young:i%2?GREEN.leaf:GREEN.olive,light);}
    }
  });
}
const SPECIES={monstera:[monstera,'glazed',1.02],ivy:[ivy,'white',1.12],snake:[snake,'clay',.78],money:[money,'tub',1.42],fern:[fern,'clay',.50],peace:[peace,'white',.66],dracaena:[dracaena,'tub',1.62]};
export const speciesNames=Object.keys(SPECIES);

/** A whole potted plant. limits: how far the leaves may reach [back, front, left, right]. */
export function potted(s,kind='monstera',seed=1,k=1,limits=null,vessel=null){
  const [grow,own,h]=SPECIES[kind],y=pot(s,vessel||own,k,seed),from=s.mark();
  grow(s,0,y,0,h*k,seed);if(limits)within(s,from,limits);
  // What hangs down to the floor lies on it.
  if(kind==='ivy')s.move(from,(x,y,z)=>[x,y<.03?.004+Math.max(0,y+.2)*.11:y,z]);
}
/** Mixed planting along a trough w by d, soil at y. */
export function trough(s,w,d,y,seed=1,limits=null){
  s.of('rubber');for(let i=0;i<Math.round(w*9);i++)s.oval((rnd(seed+i)-.5)*(w-.1),y+.004,(rnd(seed*3+i)-.5)*(d-.1),.03,.012,.022,i%4?0x33291f:0x5b5346);s.of();
  const from=s.mark(),n=max(2,Math.round(w/.43)),order=['snake','peace','fern','peace','ivy','fern','snake'];
  for(let i=0;i<n;i++){
    const x=-w/2+w*(i+.5)/n+.05*(rnd(seed+i)-.5),z=(i%2?-.12:.12)*d*(kindAt(i)==='fern'?1:-.6),q=seed+i*3;
    switch(kindAt(i)){case 'snake':snake(s,x,y,z,.62+.16*rnd(q),q,.085);break;case 'peace':peace(s,x,y,z,.56+.10*rnd(q),q);break;case 'fern':fern(s,x,y,z,.36+.06*rnd(q),q,13);break;default:for(let k=0;k<4;k++)trail(s,x,y,z,k*1.7+q,d*.5+.05,.18+.14*rnd(q+k),q+k);peace(s,x,y,z-.05,.5,q);}
  }
  function kindAt(i){return order[(i+seed)%order.length];}
  // Something dropped in by somebody waiting.
  s.of('plain');s.box(w*.31,y+.012,d*.22,.012,.012,.05,0xa59a78,0,1.1);s.of();
  if(limits)within(s,from,limits);
}
/** Under water: ribbons that lean one way. */
export function waterweed(s,places,y){
  places.forEach(([x,z],k)=>{for(let i=0;i<11;i++){
    const a=i*2.4+k,q=.035*rnd(i+k),h=.20+.36*rnd(i*3+k*7),bend=.05+.05*rnd(i+k*3),dir=.6+.5*sin(k);
    s.of('leaf');s.tube([[x+sin(a)*q,y,z+cos(a)*q],[x+sin(a)*q+bend*.4,y+h*.5,z+cos(a)*q],[x+sin(a)*q+bend*(1+dir*.5),y+h,z+cos(a)*q+.02*sin(i)]],.0052,[GREEN.leaf,GREEN.olive,GREEN.young][i%3],5);s.of();
  }});
}
/** One leaf of a tree indoors, for crowns built elsewhere. */
export const treeLeaf=(s,x,y,z,yaw,pitch,size,i)=>put(s,'oval',x,y,z,yaw,pitch,.5*(rnd(i)-.5),size,i%23===7?GREEN.straw:[GREEN.leaf,GREEN.deep,GREEN.moss,GREEN.olive][i%4],light);
export const fallenLeaf=(s,x,y,z,i)=>put(s,'oval',x,y,z,i*2.3,.03,.12,.13,i%2?GREEN.dead:GREEN.brown,light);

// ---- cut flowers ------------------------------------------------------------------------------------------
const petal=(rows,wide,rise,curl)=>leaf(rows,PLAIN,(t,u)=>[u*wide*lens(min(1,t*.9+.1),.55),rise*t+curl*t*t+abs(u)*wide*.35,t],1);
const ringOf=(rings,make)=>()=>{ // several petals fused into one shape
  const position=[],index=[];
  for(const [n,long,tilt,shift,lift] of rings){
    const one=make();
    for(let i=0;i<n;i++){
      const a=(i+shift)*TAU/n,o=position.length/3,ct=cos(tilt),st=sin(tilt),L=long*(.9+.2*rnd(i*3+n));
      for(let v=0;v<one.position.length;v+=3){const x=one.position[v]*L,y=one.position[v+1]*L,z=one.position[v+2]*L+.06,yy=y*ct+z*st,zz=z*ct-y*st;position.push(x*cos(a)+zz*sin(a),yy+lift,zz*cos(a)-x*sin(a));}
      for(const k of one.index)index.push(k+o);
    }
  }
  return {position,index};
};
// Heads look towards +Y, radius about one.
const HEADS={
  mum:ringOf([[12,.98,.06,0,0],[9,.84,.42,.5,.05],[6,.62,.84,.2,.10],[4,.42,1.22,.5,.14]],()=>petal(2,.23,.05,.14)),
  daisy:ringOf([[13,.98,.10,0,0]],()=>petal(2,.18,.06,-.14)),
  lily:ringOf([[3,1.05,.55,0,0],[3,.98,.62,.5,.03]],()=>leaf(4,PLAIN,(t,u)=>[u*.22*lens(min(1,t*.9+.1),.55),.42*t-.72*t*t+abs(u)*.07,t])),
  floret:ringOf([[5,1,.62,0,0]],()=>petal(2,.36,.30,-.30)),
  carnation:ringOf([[9,.80,.18,0,0],[8,.68,.62,.4,.06],[6,.46,1.02,.1,.12]],()=>petal(2,.30,.10,.10))
};
const TONE={white:0xbfbca9,cream:0xb9ab83,yellow:0xb0923f,rust:0x8c4d33,red:0x7e3730,pink:0xa67d74,mauve:0x7b687a};
/** A head at x,y,z looking along yaw/pitch (pitch 0 faces up, PI/2 faces the way yaw points). */
export function bloom(s,kind,x,y,z,yaw,pitch,r,c,i=0){
  s.form('head/'+kind,HEADS[kind],x,y,z,yaw,pitch,0,r,c,(a,h,d)=>.66+.40*min(1,Math.hypot(a,d))+.10*h,5,rnd(i)*6);
  const n=[sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch)],e=kind==='lily'?.42:.14;
  if(kind==='lily'){for(let k=0;k<4;k++){const a=k*1.57+i,q=r*.16;s.of('plain');s.oval(x+n[0]*r*e+sin(a)*q,y+n[1]*r*e+.01*sin(k),z+n[2]*r*e+cos(a)*q,.0045,.0045,.008,0x7c4524);s.of();}}
  else if(kind==='daisy'){s.of('plain');s.oval(x+n[0]*r*e*.7,y+n[1]*r*e*.7,z+n[2]*r*e*.7,r*.24,r*.16,r*.24,TONE.yellow);s.of();}
}
/** A spike of gladioli: buds at the tip, open flowers below. */
export function gladiolus(s,x,y,z,yaw,lean,h,c,i=0){
  const at=t=>[x+sin(yaw)*lean*t*t,y+h*t*(1-.10*lean*t),z+cos(yaw)*lean*t*t];
  stalk(s,[at(0),at(.35),at(.7),at(1)],.0048,GREEN.leaf);
  for(let k=0;k<9;k++){const t=.42+.56*k/8,p=at(t),r=.050*(1.15-t*.85),side=(k%2?.75:-.75);if(k>6){s.of('leaf');s.oval(p[0],p[1],p[2],.008,.020,.008,GREEN.pale);s.of();}else bloom(s,'floret',p[0]+sin(yaw+side)*.012,p[1],p[2]+cos(yaw+side)*.012,yaw+side,1.15,r,k===0?GREEN.dead:c,i+k);}
  for(const d of [-.5,.5])put(s,'strap',x,y,z,yaw+d,1.18,0,h*.72,GREEN.leaf);
}
/** The usual mixture for a face of flowers w by h, seen from +Z: green behind, then heads. */
function face(s,cx,cy,cz,w,h,seed,tones,size=.062,dense=1){
  for(let i=0;i<Math.round(22*dense);i++){const a=i*2.4+seed,q=.62+.42*rnd(i+seed),x=cx+sin(a)*w/2*q,y=cy+cos(a)*h/2*q;put(s,i%3?'lance':'spray',x-sin(a)*.05,y-cos(a)*.05,cz-.03,Math.atan2(sin(a),.45),cos(a)*.9,rnd(i)*2,.17+.07*rnd(i*5),[GREEN.leaf,GREEN.moss,GREEN.olive][i%3],light);}
  const n=Math.round(23*dense);
  for(let i=0;i<n;i++){
    const f=Math.sqrt((i+.4)/n),a=i*2.4+seed,x=cx+sin(a)*w/2*f*.93,y=cy+cos(a)*h/2*f*.93,z=cz+.075*(1-f*f)+.03*rnd(i*7+seed),kind=i%7===3?'lily':i%5===1?'carnation':i%4===2?'daisy':'mum';
    const spent=rnd(i*11+seed)>.87;
    bloom(s,kind,x,y,z,Math.atan2(sin(a)*.5,1),1.45-cos(a)*.45+(spent?.7:0),size*(kind==='lily'?1.25:.85+.35*rnd(i*3)),spent?0x7a6847:tones[(i*3+seed)%tones.length],i);
  }
  for(let i=0;i<Math.round(11*dense);i++){const a=i*2.4+seed+1,f=Math.sqrt((i+.5)/11);s.of('plain');s.oval(cx+sin(a)*w/2*f,cy+cos(a)*h/2*f,cz+.09*(1-f*f)+.035,.0075,.0075,.0075,0xc9c6b6);s.of();}
}
const ribbon=(s,x,y,z,long,yaw,c,lean=0)=>{s.of('cloth');s.drape(x,y,z,.075,y-long,1.2,.014,c,1.1,yaw);s.of();};
function bow(s,x,y,z,c){s.of('cloth');for(const d of [-1,1]){s.tube([[x,y,z],[x+d*.055,y+.045,z+.02],[x+d*.105,y+.012,z+.012],[x+d*.05,y-.022,z+.014],[x,y,z]],.013,c,9);}s.oval(x,y,z+.016,.021,.019,.016,c);s.of();}

/** 高架花籃: two tiers on a cane tripod, a ribbon that has slipped. */
export function standingBasket(s,seed=1){
  const cane=0x7c6240,tones=[[TONE.red,TONE.pink,TONE.cream,TONE.yellow],[TONE.yellow,TONE.cream,TONE.rust,TONE.white]][seed%2];
  s.of('wood');
  s.tube([[-.235,0,.13],[-.10,.75,.045],[-.03,1.62,-.02]],.013,cane,8);s.tube([[.235,0,.13],[.10,.75,.045],[.03,1.62,-.02]],.013,cane,8);s.tube([[0,0,-.24],[0,.75,-.10],[0,1.62,-.03]],.013,cane,8);
  for(const [y,q] of [[.30,.205],[.74,.135]])s.tube([[-q,y,.09],[q,y,.09],[0,y,-.20+.1*y],[-q,y,.09]],.008,cane,9,.05);
  for(const [y,r,h] of [[.60,.155,.17],[1.24,.175,.20]]){
    s.lathe(0,y,.045,[[r*.62,0],[r*.70,.012],[r,h],[r*1.05,h+.012],[r*.92,h]],0x7a5d38,(a,b)=>.72+.34*(abs(sin(b*95))*.6+.4*abs(sin(Math.atan2(a,.1)*9))),16);
    for(let i=0;i<3;i++)s.ring(0,y+.035+i*h/3.3,.045,r*(.71+.10*i),.0062,i%2?0x8f7044:0x6b5030,PI/2,0,5);
  }
  s.of();
  face(s,0,.86,.10,.56,.36,seed+3,tones,.060,.50);face(s,0,1.56,.075,.74,.56,seed,tones,.072,.72);
  for(let i=0;i<5;i++)gladiolus(s,(i-2)*.10,1.48,-.02,(i-2)*.42,.22,.50+.07*rnd(i+seed),tones[(i+1)%4],i+seed);
  bow(s,0,1.36,.245,0x7a2f2a);ribbon(s,-.055,1.35,.25,.50,.1,0x7a2f2a);ribbon(s,.06,1.35,.245,.40,-.12,0x7a2f2a);
}
/** 花圈: a ring of chrysanthemums on two bamboo poles, white bow, long tails. */
export function wreath(s,seed=1,r=.42,cy=1.32){
  s.of('wood');for(const d of [-1,1]){s.tube([[d*.30,0,.12],[d*.17,.9,.02],[d*.05,1.95,-.05]],.014,0x8d7a4e,7);for(const t of [.3,.62,.9])s.ring(d*(.30-.128*t*2),1.95*t*.98,.12-.17*t,.0148,.002,0x5d4f30,PI/2);}
  s.tube([[0,0,-.42],[0,.9,-.18],[0,1.90,-.05]],.013,0x8d7a4e,7);s.tube([[-.235,.45,.07],[.235,.45,.07]],.009,0x7a693f,2);s.of();
  s.of('leaf');s.ring(0,cy,0,r,.058,0x34402d,0,0,8);s.of();
  for(let i=0;i<34;i++){const a=i*TAU/34,q=r+(i%2?.075:-.065);put(s,i%3?'lance':'spray',sin(a)*q,cy+cos(a)*q,.02,Math.atan2(sin(a)*(i%2?1:-1),.7),cos(a)*(i%2?.75:-.75),rnd(i)*2,.14+.05*rnd(i),[GREEN.moss,GREEN.leaf,GREEN.deep][i%3],light);}
  for(let i=0;i<40;i++){
    const a=i*TAU/40+.06*rnd(i+seed),lane=(i%3)-1,q=r+lane*.056+.012*rnd(i*3),old=rnd(i*13+seed)>.84;
    bloom(s,i%9===4?'carnation':'mum',sin(a)*q,cy+cos(a)*q,.058-.024*abs(lane)+.01*rnd(i),Math.atan2(sin(a)*lane*.6,1),1.45-cos(a)*lane*.45+(old?.55:0),.086+.016*rnd(i*7+seed),old?0x7f6f4e:lane===0?TONE.yellow:i%4?TONE.white:TONE.cream,i);
  }
  bow(s,0,cy-r+.01,.12,0xb8b5a4);ribbon(s,-.07,cy-r,.125,.62,.08,0xb8b5a4);ribbon(s,.075,cy-r,.12,.54,-.1,0xaeab9a);
}
/** A bunch in a vase on a table; y is the table. */
export function bunch(s,x,y,z,seed=1,tall=.36,wilt=false){
  s.of('paint');s.lathe(x,y,z,[[.040,0],[.055,.015],[.062,.09],[.040,.17],[.046,.20],[.040,.20]],[0x4b6660,0x8a8877,0x5b4a3e][seed%3],undefined,14);s.of();
  const tones=[[TONE.white,TONE.cream,TONE.yellow],[TONE.white,TONE.white,TONE.mauve],[TONE.pink,TONE.cream,TONE.rust]][seed%3];
  for(let i=0;i<11;i++){
    const a=i*2.4+seed,q=.035+.085*Math.sqrt(i/11),down=wilt&&i%2?.55:0,h=tall*(.95-.35*i/11)*(1-down*.35),tx=x+sin(a)*q*(1+down),tz=z+cos(a)*q*(1+down),ty=y+.18+h*.62-down*.05;
    stalk(s,[[x+sin(a)*.012,y+.17,z+cos(a)*.012],[x+sin(a)*q*.5,y+.18+h*.45,z+cos(a)*q*.5],[tx,ty,tz]],.0028,GREEN.leaf);
    bloom(s,i%4===1?'lily':i%3===0?'daisy':'mum',tx,ty,tz,a,.35+q*4+down*2.2,.028+.012*rnd(seed+i),wilt&&i%2?0x7a6847:tones[i%3],i+seed);
    if(i%2)put(s,'lance',x+sin(a)*.02,y+.19,z+cos(a)*.02,a+.6,.7,0,.16,GREEN.leaf,light);
  }
}

// ---- standing in the building ----------------------------------------------------------------------------------
/** One mesh of a potted plant; reach in metres [back,front,left,right] keeps it off the walls. */
export function addPotted(root,kind,seed=1,{k=1,reach=null,vessel=null}={}){
  const limits=reach&&reach.map(v=>Math.round(v*10)/10),key=['green',kind,seed%3,k,vessel,limits?.join('_')].join('-');
  const mesh=addModel(root,key,s=>potted(s,kind,1+seed%3,k,limits,vessel));mesh.name='Garden_Foliage';return mesh;
}

// ---- out of doors, and wherever a plain plant is asked for by name (AssetRegistry.js) ----------------------------
/** A fern rooted in the ground: nothing of it below the earth. */
function groundFern(s,r,seed){
  const from=s.mark(),n=24;
  for(let i=0;i<n;i++){const a=i*2.4+seed,f=i/n,dead=i%11===3;put(s,'spray',sin(a)*.02,.0,cos(a)*.02,a,.50+.70*f+.14*rnd(i+seed),.3*(rnd(i*3+seed)-.5),r*(.80+.35*rnd(seed+i)),dead?GREEN.dead:[GREEN.leaf,GREEN.olive,GREEN.moss,GREEN.deep][(i+seed)%4],(u,h,d)=>.66+.40*d);}
  s.move(from,(x,y,z)=>[x,max(0,y),z]);
}
/** A clipped hedge plant that has not been clipped for a while. */
function shrub(s,w,h,seed){
  s.of('wood');
  const ends=[];
  for(let k=0;k<9;k++){const a=k*2.4+seed,q=w*.40*(.45+.55*rnd(k+seed)),t=h*(.55+.38*rnd(k*3+seed)),x=sin(a)*q,z=cos(a)*q;s.tube([[sin(a)*.05,0,cos(a)*.05],[x*.45,t*.55,z*.45],[x,t,z]],.017,GREEN.bark,5);ends.push([x*.55,t*.62,z*.55],[x*.85,t*.86,z*.85],[x,t,z]);}
  s.of();
  ends.push([0,h*.8,0]);
  ends.forEach(([x,y,z],k)=>{for(let i=0;i<13;i++){const a=i*2.4+k,q=.09+w*.10*rnd(i+k*7);put(s,'tuft',x+sin(a)*q,min(h*.97,y+h*.13*(rnd(i*5+k)-.45)),z+cos(a)*q,a+.6*(rnd(i+k)-.5),.35-.8*rnd(i*3+k),.4,w*(.085+.035*rnd(i+k)),(i+k)%17===5?GREEN.dead:[GREEN.deep,GREEN.moss,GREEN.leaf,GREEN.olive][(i*3+k)%4],light);}});
}
const INDOORS=[['ivy',.90],['peace',1.30],['money',.71],['snake',1.10],['dracaena',.65],['monstera',.93],['fern',1.18]];
const REACH=[.24,.30,.42,.42];
const OUTDOORS={fern_a:[.36,1],fern_b:[.52,2],fern_c:[.47,3],fern_d:[.33,4],shrub_a:[1.65,2.1,5],shrub_b:[2.0,1.9,6],shrub_c:[2.4,2.3,7],shrub_d:[1.6,1.9,8]};
export const grows=name=>name==='plant'||name==='fern'||name==='shrub'||Object.hasOwn(OUTDOORS,name);
/** Fills root with the plant of that name. seed, usually its place, decides which. */
export function grow(root,name,seed=0){
  let mesh;
  if(name==='plant'){
    const i=((Math.round(seed)%INDOORS.length)+INDOORS.length)%INDOORS.length,[kind,k]=INDOORS[i];
    mesh=addModel(root,'green-plant-'+kind,s=>potted(s,kind,i+1,k,REACH));
  }else{
    const key=OUTDOORS[name]?name:name+'_a',v=OUTDOORS[key];
    mesh=addModel(root,'green-'+key,s=>v.length===2?groundFern(s,...v):shrub(s,...v));
  }
  mesh.name='Greenery_'+name;const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();
  root.userData.dimensions=[0,1,2].map(i=>g.boundingBox.max.getComponent(i)-g.boundingBox.min.getComponent(i));
  return mesh;
}
