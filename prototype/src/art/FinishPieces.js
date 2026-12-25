// Pieces that stand in more than one of the newer rooms, modelled the way the older
// furniture is: bent tube, pressed seats, stitched cushions, leaves that hang.
// Each is drawn into the shapes of a model (NightFurnishings.js): origin on the floor,
// front towards +Z, metres. No canvases and no materials of their own.
export const T=Object.freeze({sage:0x566c65,pine:0x31483f,steel:0x98a19b,chrome:0xa9b1ab,iron:0x2b3230,black:0x1b201e,white:0xd2d1c5,
  bone:0xbdb8a4,paper:0xcfc9b4,oak:0x76543b,walnut:0x4a3528,brass:0x9c8450,hide:0x4b4a3b,wine:0x693a33,slate:0x495a62,linen:0xafb2a4,
  rust:0x74452f,straw:0x8f7a4d,moss:0x3d5a45,leaf:0x48683f});
const {steel,chrome,iron,black,white,bone,paper,oak,walnut,hide,slate,linen,straw,moss,leaf}=T;
export const rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};

// ---- waiting rows ----------------------------------------------------------------
const PAN=[[.265,.386],[.272,.404],[.25,.424],[.17,.421],[-.02,.404],[-.13,.408],[-.186,.442],[-.214,.52],[-.262,.80],[-.252,.834],
  [-.268,.838],[-.283,.80],[-.236,.515],[-.206,.43],[-.14,.386],[-.02,.382],[.17,.398]];
/** One pressed seat with its back, edged in tube, bolted to a beam 34 cm up. */
export function pan(s,x,tone,wide=.5){
  s.of('paint');s.shell(x,0,0,PAN,wide,tone);
  s.of('metal');for(const d of [-1,1])s.tube([[x+d*wide*.5,.40,.25],[x+d*wide*.5,.412,.0],[x+d*wide*.5,.43,-.18],[x+d*wide*.5,.81,-.268]],.009,chrome,7,.4);
  s.box(x,.372,-.02,.2,.03,.16,iron);s.of();
}
/** Seats on a beam: n places, pitch apart, two feet, arms between. */
export function seating(s,n,tones,{pitch=.56,arms=true,wide=.5}={}){
  const w=n*pitch;
  s.of('metal');s.box(0,.345,-.02,w-.04,.05,.07,iron);
  for(const x of [-w/2+pitch*.5,w/2-pitch*.5]){
    s.shell(x,0,0,[[.28,0],[.28,.022],[.06,.05],[.03,.33],[-.07,.33],[-.09,.05],[-.30,.022],[-.30,0]],.055,iron);
    for(const z of [.255,-.275])s.box(x,.008,z,.075,.016,.05,black);
  }
  for(let i=0;i<n;i++)pan(s,(i-(n-1)/2)*pitch,Array.isArray(tones)?tones[i%tones.length]:tones,wide);
  if(arms)for(let i=0;i<=n;i++){
    const x=(i-n/2)*pitch;
    s.of('metal');s.tube([[x,.36,-.14],[x,.56,-.17],[x,.605,-.10],[x,.605,.13],[x,.56,.19],[x,.37,.15]],.011,chrome,11,.35);
    s.of('rubber');s.rounded(x,.619,.02,.042,.022,.25,.009,black);
  }
  s.of();
}

// ---- upholstery ------------------------------------------------------------------------
/** A sofa n places wide, facing +Z, 74 cm deep. */
export function sofa(s,n,tone=hide,seat=.6,dark=black){
  const w=n*seat+.34;
  s.of('wood');for(const x of [-w/2+.1,w/2-.1])for(const z of [-.3,.3])s.cylinder(x,.055,z,.026,.018,.11,walnut);
  s.of('cloth');
  s.rounded(0,.21,0,w-.04,.2,.74,.035,dark);
  s.rounded(0,.56,-.30,w-.06,.56,.17,.06,tone,-.10);
  for(const e of [-1,1]){s.rounded(e*(w/2-.085),.40,.02,.17,.42,.76,.055,tone);s.rounded(e*(w/2-.085),.62,.02,.19,.09,.77,.04,tone);}
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*seat;
    s.rounded(x,.385,.07,seat-.012,.17,.62,.055,tone,.02,(a,b,c)=>.94+.10*Math.cos(a*5)*Math.cos(c*4));
    s.rounded(x,.67,-.205,seat-.014,.40,.15,.06,tone,-.20,(a,b)=>.93+.10*Math.cos(a*5)*Math.cos(b*6));
    s.tube([[x-seat/2+.03,.468,.36],[x,.474,.375],[x+seat/2-.03,.468,.36]],.005,dark,4);
    for(const d of [-.13,.13])s.oval(x+d,.70,-.128,.013,.013,.009,dark);
  }
  // Where the hide has split and somebody has taped it.
  s.of('plain');s.box((n>1?-.5:.1)*seat,.473,.16,.17,.004,.045,0x5d6058,0,.3);s.of();
}
export const easyChair=(s,tone=hide)=>{
  s.of('wood');
  for(const x of [-.31,.31]){
    s.tube([[x,.02,.30],[x,.33,.31],[x,.61,.30],[x,.635,.20],[x,.635,-.22],[x,.60,-.34]],.024,walnut,13,.3);
    s.tube([[x,.02,-.36],[x,.30,-.30],[x,.60,-.34],[x,.93,-.42]],.021,walnut,8,.4);s.rounded(x,.652,.0,.062,.024,.46,.011,oak);
  }
  for(const z of [.25,-.27])s.box(0,.30,z,.60,.045,.03,walnut);
  s.of('cloth');s.rounded(0,.40,.02,.57,.16,.58,.055,tone,.05,(a,b,c)=>.94+.12*Math.cos(a*5)*Math.cos(c*4));
  s.rounded(0,.70,-.31,.56,.56,.14,.06,tone,-.17,(a,b)=>.93+.12*Math.cos(a*5)*Math.cos(b*4));
  for(const y of [.62,.80])for(const x of [-.13,.13])s.oval(x,y,-.232-(y-.62)*.17,.014,.014,.01,black);
  s.rounded(0,.965,-.375,.34,.10,.05,.02,linen,-.17);s.of();
};

// ---- plants ------------------------------------------------------------------------------
/** A pot of long arching leaves; h is the height it reaches. */
export function foliagePot(s,h=1.35,pot=0x6d5a4a,seed=1){
  s.of('paint');s.lathe(0,0,0,[[0,0],[.13,0],[.145,.02],[.185,.31],[.205,.33],[.205,.37],[.178,.37],[.172,.33]],pot,undefined,18);
  s.cylinder(0,.012,0,.21,.19,.024,pot);
  s.of('rubber');s.cylinder(0,.338,0,.17,.17,.02,0x241c16);
  for(let k=0;k<3;k++){
    const a=k*2.1+seed,r=.05,top=h*(.62+.17*k);
    s.of('wood');s.tube([[Math.sin(a)*r,.34,Math.cos(a)*r],[Math.sin(a)*(r+.03),top*.6,Math.cos(a)*(r+.02)],[Math.sin(a+.4)*(r+.06),top,Math.cos(a+.4)*(r+.05)]],.012,0x5a4936,6);s.of();
    for(let i=0;i<11;i++){
      const t=.34+.66*i/10,yaw=i*2.4+k*1.3,y=.34+(top-.34)*t,L=(.34+.16*rnd(seed*9+i+k*20))*(1.1-.35*t);
      s.blade(Math.sin(a+.4*t)*(r+.05*t),y,Math.cos(a+.4*t)*(r+.05*t),L,L*.30,yaw,.75-.25*rnd(i+k),.62+.3*rnd(i*3+k),[leaf,moss,0x567148][(i+k)%3]);
    }
  }
  // A leaf that has gone.
  s.blade(.05,.36,.06,.24,.07,2.2,-.1,.4,0x7d6b3f);
}
/** Low planting that fills a trough w by d, soil at height y. */
export function bed(s,w,d,y,seed=3){
  const n=Math.round(w*d*46);
  for(let i=0;i<n;i++){
    const x=(rnd(seed+i)-.5)*(w-.08),z=(rnd(seed*3+i*7)-.5)*(d-.06),L=.24+.24*rnd(seed+i*5);
    for(let k=0;k<3;k++){
      // Leaves arch over the rim but never into the wall behind the trough.
      const yaw=i*1.7+k*2.1,lift=.95-.3*rnd(i+k),out=Math.cos(lift),free=(half,from,way)=>Math.abs(way)<.02?9:(half+.06-from*Math.sign(way))/(Math.abs(way)*out);
      const long=Math.min(L*(1-.15*k),free(w/2,x,Math.sin(yaw)),free(d/2,z,Math.cos(yaw)));
      s.blade(x,y,z,long,L*.24,yaw,lift,.42+.3*rnd(i*2+k),[leaf,moss,0x506f4c,0x5f7650][(i+k)%4],3);
    }
  }
}

// ---- wheelchair, folded and open --------------------------------------------------------------
const Q=Math.PI/2;
function wheel(s,x,y,z,r,out){
  s.of('rubber');s.ring(x,y,z,r,.014,black,0,Q,6);s.of('metal');s.ring(x,y,z,r-.017,.0058,chrome,0,Q);s.ring(x+out*.024,y,z,r-.035,.0058,chrome,0,Q);
  for(let i=0;i<8;i++){const a=i*Math.PI/8;s.tube([[x,y+Math.sin(a)*(r-.02),z+Math.cos(a)*(r-.02)],[x,y-Math.sin(a)*(r-.02),z-Math.cos(a)*(r-.02)]],.0022,chrome,1);}
  s.cylinder(x,y,z,.026,.026,.05,steel,0,Q);s.of();
}
function caster(s,x,z){
  s.of('rubber');s.cylinder(x,.075,z,.075,.075,.026,black,0,Q,14);s.of('metal');s.cylinder(x,.075,z,.03,.03,.034,steel,0,Q);
  for(const d of [-.022,.022])s.box(x+d,.125,z-.012,.005,.12,.03,steel);s.cylinder(x,.20,z-.02,.012,.012,.07,chrome);s.of();
}
/** open: how far apart the wheels stand (.56 in use, .20 folded). */
export function wheelchair(s,cx=0,open=.56,cloth=slate){
  const half=open/2,folded=open<.4;
  for(const e of [-1,1]){
    const x=cx+e*(half-.03);
    wheel(s,cx+e*half,.30,-.10,.295,e);caster(s,x,.30);
    s.of('metal');
    s.tube([[x,.94,-.42],[x,.935,-.30],[x,.86,-.265],[x,.30,-.24],[x,.255,-.17]],.0125,chrome,11,.3);
    s.tube([[x,.20,-.12],[x,.20,.24],[x,.235,.30],[x,.50,.31],[x,.50,-.25]],.0125,chrome,12,.25);
    s.tube([[x,.50,.20],[x,.71,.19],[x,.735,.12],[x,.735,-.25]],.011,chrome,9,.3);
    s.tube([[x,.49,.31],[x,.40,.40],[x,.12,.47]],.0105,chrome,5);
    s.box(x-e*(folded?.02:.075),.12,.49,folded?.015:.15,folded?.15:.012,.15,steel);
    s.of('rubber');s.rounded(x,.757,-.04,.05,.03,.28,.012,black);s.cylinder(x,.94,-.435,.017,.017,.12,black,Q);
  }
  s.of('metal');
  for(const d of [-1,1])s.tube(folded?[[cx-d*.05,.17,0],[cx+d*.05,.60,0]]:[[cx-d*(half-.04),.21,-.02],[cx+d*(half-.04),.49,-.02]],.011,steel,1);
  s.of('cloth');
  if(folded){
    s.shell(cx,0,0,[[.24,.50],[.24,.62],[.0,.66],[-.23,.62],[-.23,.50]],.022,cloth);
    s.box(cx,.70,-.248,.09,.36,.026,cloth);
  }else{
    s.rounded(cx,.487,.03,open-.09,.03,.42,.012,cloth,0,u=>.86+.5*Math.abs(u));
    s.rounded(cx,.70,-.255,open-.08,.38,.022,.01,cloth,-.05);s.box(cx,.79,-.272,.16,.10,.006,0x3a4850);
  }
  s.of();
}

// ---- shelves full of things ------------------------------------------------------------------------
const spines=[0x5a3b35,0x35444d,0x465a52,0x6e6142,0x4f4337,0x63665a,0x3c4b43,0x7a7462,0x474247,0x6b4a3a,0x2f3835,0x8a8470];
/** Books along x from x-w/2: runs of one set, some leaning, some lying on the row. */
export function books(s,x,y,z,w,h,seed,d=.2,face=1){
  let at=x-w/2,i=0;const turn=face>0?0:Math.PI;
  s.of('plain');
  while(at<x+w/2-.02){
    const run=rnd(seed*11+Math.floor(i/5)),t=.026+.032*rnd(seed+i),tall=h*(.66+.30*(rnd(seed*3+Math.floor(i/4))*.7+rnd(seed*3+i)*.3)),deep=d*(.80+.18*rnd(seed*2+i));
    if(run>.12){
      const c=spines[Math.floor(rnd(seed*5+(run>.66?Math.floor(i/5):i))*spines.length)],lean=rnd(seed+i*2)>.95?.14:0;
      s.spine(at+t/2,y+tall/2,z+face*(d-deep)/2,t-.0015,tall,deep,c,lean,face);
      if(i%2)s.plate(at+t/2,y+tall*.80,z+face*(d/2+.0012),t*.82,tall*.10,rnd(seed+i*9)>.5?0xa39a7e:0x99814c,lean*face,turn);
      if(i%5===1)s.plate(at+t/2,y+.032,z+face*(d/2+.0013),t*.74,.026,paper,lean*face,turn);
    }else if(rnd(seed+i*4)>.6){
      s.box(at+.07,y+.018,z,.14,.034,d*.9,spines[i%12],0,.1);s.box(at+.07,y+.05,z,.13,.028,d*.86,spines[(i*5)%12],0,-.08);at+=.13;
    }
    at+=t;i++;
  }
  s.of();
}
/** A carton: board, tape along the seam, a stencilled label. */
export function carton(s,x,y,z,w,h,d,seed=1,turn=0){
  const c=[0x7f684a,0x8a7454,0x756044,0x8f7d60][Math.floor(rnd(seed)*4)],tape=0xa79a78;
  s.of('plain');s.box(x,y+h/2,z,w,h,d,c,0,turn);s.box(x,y+h+.0012,z,.055,.002,d*.995,tape,0,turn);
  if(Math.abs(turn)<.02){
    s.plate(x,y+h*.82,z+d/2+.0015,.055,h*.36,tape);s.plate(x-w*.2,y+h*.42,z+d/2+.0016,w*.34,h*.36,paper);
    for(let i=0;i<3;i++)s.plate(x-w*.2,y+h*(.50-.08*i),z+d/2+.0024,w*(.25-.05*i),h*.028,0x4b4a40);
  }
  s.of();
}
const wraps=[0x7a4336,0x42565e,0x6f6644,0x566b52,0x8b8672,0x5b4d3f,0x74705f];
/** One thing off a shop shelf, front to face (+1 or -1 along z). Returns how wide it is. */
export function grocery(s,x,y,z,seed,face=1){
  const kind=Math.floor(rnd(seed*3.7)*6),c=wraps[Math.floor(rnd(seed*1.9)*wraps.length)],l=wraps[Math.floor(rnd(seed*2.3+4)*wraps.length)];
  const turn=face>0?0:Math.PI;
  s.of('plain');
  if(kind===0){ // tin
    s.of('metal');s.cylinder(x,y+.055,z,.0375,.0375,.11,steel,0,0,8);s.of('plain');s.cylinder(x,y+.055,z,.0382,.0382,.086,c,0,0,8);s.cylinder(x,y+.062,z,.0387,.0387,.028,paper,0,0,8);s.of();return .085;
  }
  if(kind===1){ // bottle
    s.of('rubber');s.lathe(x,y,z,[[.034,0],[.036,.01],[.036,.13],[.013,.185],[.013,.215]],[0x3c2a1c,0x2f4636,0x5b5d50][Math.floor(rnd(seed)*3)],undefined,8);
    s.of('plain');s.cylinder(x,y+.075,z,.0368,.0368,.066,paper,0,0,8);s.cylinder(x,y+.082,z,.0374,.0374,.026,c,0,0,8);s.of('metal');s.cylinder(x,y+.216,z,.015,.015,.016,l,0,0,7);s.of();return .082;
  }
  if(kind===2){ // noodle bowl
    s.cylinder(x,y+.045,z,.062,.047,.088,bone,0,0,10);s.cylinder(x,y+.048,z,.0605,.0525,.042,c,0,0,10);s.cylinder(x,y+.0925,z,.066,.066,.006,l,0,0,10);s.of();return .14;
  }
  if(kind===3){ // packets, a few deep
    for(let i=0;i<2;i++)s.spine(x,y+.064,z+face*(.04-i*.05),.10,.125,.03,c,0,face);
    s.plate(x,y+.078,z+face*.0564,.078,.042,paper,0,turn);s.plate(x,y+.080,z+face*.0572,.056,.011,l,0,turn);s.of();return .115;
  }
  if(kind===4){ // carton of milk or tea
    s.box(x,y+.07,z,.062,.14,.062,bone);s.plate(x,y+.05,z+face*.0323,.062,.066,c,0,turn);s.shell(x,y+.14,z,[[.031,0],[.004,.034],[.004,.05],[-.004,.05],[-.004,.034],[-.031,0]],.062,bone);s.of();return .076;
  }
  // washing powder, medicine, cigarettes
  const w=.09+.07*rnd(seed*5),h=.12+.09*rnd(seed*7);
  s.spine(x,y+h/2,z,w,h,.07,c,0,face);s.plate(x,y+h*.62,z+face*.0363,w*.86,h*.30,paper,0,turn);s.plate(x,y+h*.64,z+face*.0370,w*.6,h*.08,l,0,turn);s.plate(x,y+h*.2,z+face*.0363,w,h*.07,l,0,turn);s.of();return w+.012;
}
/** A shelf of them from x0 to x1, with the gaps a night leaves. */
export function goodsRow(s,x0,x1,y,z,seed,face=1){
  let x=x0,i=0;
  while(x<x1-.13){
    if(rnd(seed*13+i)<.14){x+=.09;i++;continue;}
    const same=2+Math.floor(rnd(seed+i)*3),id=seed*31+i*7;
    for(let k=0;k<same&&x<x1-.13;k++)x+=grocery(s,x+.055,y,z,id,face);
    x+=.012;i++;
  }
}

// ---- small things that make a surface used --------------------------------------------------------
export const mug=(s,x,y,z,c=white)=>{s.of('plain');s.lathe(x,y,z,[[.03,0],[.037,.012],[.038,.09],[.034,.09],[.033,.02]],c,undefined,12);s.ring(x+.043,y+.048,z,.024,.0055,c);s.of('rubber');s.cylinder(x,y+.074,z,.033,.033,.002,0x2a1b12);s.of();};
export const papers=(s,x,y,z,turn=0,n=3)=>{s.of('plain');for(let i=0;i<n;i++)s.box(x+.006*(i%2),y+.0015+i*.003,z-.004*i,.21,.002,.29,i%3?paper:white,0,turn+.05*Math.sin(i*4));s.of();};
export const clipboard=(s,x,y,z,turn=0)=>{s.of('wood');s.box(x,y+.004,z,.23,.006,.32,oak,0,turn);s.of('plain');s.box(x,y+.0085,z+.006,.205,.002,.28,paper,0,turn);s.of('metal');s.box(x-Math.sin(turn)*.13,y+.014,z-Math.cos(turn)*.13,.09,.016,.03,steel,0,turn);s.of();};
/** A spray of small flowers in a vase. */
export function vase(s,x,y,z,seed=1,tall=.36){
  s.of('paint');s.lathe(x,y,z,[[.045,0],[.06,.04],[.062,.10],[.036,.17],[.044,.2],[.036,.2]],0x4b6660,undefined,14);
  for(let i=0;i<9;i++){
    const a=i*2.4+seed,r=.05+.075*rnd(seed+i),h=tall*(.72+.4*rnd(seed*2+i)),tx=x+Math.sin(a)*r,tz=z+Math.cos(a)*r,ty=y+.16+h*.72;
    s.of('leaf');s.tube([[x,y+.16,z],[x+Math.sin(a)*r*.4,y+.16+h*.4,z+Math.cos(a)*r*.4],[tx,ty,tz]],.0028,moss,3);
    s.of('plain');for(let k=0;k<5;k++){const b=k*1.257+i;s.oval(tx+Math.sin(b)*.021,ty+.005,tz+Math.cos(b)*.021,.018,.007,.018,i%4===3?0xb79b63:0xcfcab8);}s.oval(tx,ty+.011,tz,.010,.008,.010,straw);s.of();
    if(i%2)s.blade(x+Math.sin(a)*.02,y+.19,z+Math.cos(a)*.02,.17,.035,a+.5,.9,.3,leaf,3);
  }
}

// ---- cloth on hooks and rails -----------------------------------------------------------------------
/** A coat on its hanger, collar at height top. Seen along yaw: 0 shows its front to +Z. */
export function coatHung(s,x,top,z,c=white,yaw=0,long=.92){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),at=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs];
  s.of('metal');s.tube([[x,top+.13,z],[x+.015,top+.10,z],[x,top+.055,z]],.004,steel,4);
  s.of('cloth');
  for(const d of [-1,1]){const [px,pz]=at(0,d*.052);s.drape(px,top,pz,.40,top-long,2.4,.024,c,1.24,yaw);}
  for(const e of [-1,1]){
    const a=at(e*.10,0),b=at(e*.205,0),m=at(e*.245,.02),q=at(e*.235,.035);
    s.tube([[a[0],top+.035,a[1]],[b[0],top-.03,b[1]],[m[0],top-.30,m[1]],[q[0],top-.60,q[1]]],.052,c,6,.4);
    const l=at(e*.05,.075);s.box(l[0],top-.11,l[1],.055,.22,.012,c,e*-.26,yaw);
  }
  const p1=at(.10,.092),p2=at(-.12,.10),p3=at(.12,.10);
  s.box(p1[0],top-.25,p1[1],.10,.012,.006,bone,0,yaw);for(const q of [p2,p3])s.box(q[0],top-.60,q[1],.13,.012,.006,bone,0,yaw);s.of();
}
/** Folded linen in a pile n high. */
export const linens=(s,x,y,z,w,d,n,seed=1)=>{s.of('cloth');for(let i=0;i<n;i++)s.rounded(x+.008*(rnd(seed+i)-.5),y+.026+i*.05,z+.01*(rnd(seed*2+i)-.5),w*(.96+.04*rnd(seed*3+i)),.05,d,.02,[white,linen,0x93a39c,bone][Math.floor(rnd(seed*5+i)*4)]);s.of();};
