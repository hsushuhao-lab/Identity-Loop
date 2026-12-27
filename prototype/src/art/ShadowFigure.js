// The black one that runs at you. Seen from afar it is only the shape of somebody, with no light on it at
// all; four drawings of a run, seen from the front. Up close there is a face after all: ShadowHead.js has it,
// modelled, and drawShadowMantle is the black it looks out of. drawShadowFace is there until the model has come.
// What is here is painted into canvases when the scares are warmed up.
const {sin,cos,PI,hypot,min,max}=Math,rnd=n=>{const v=sin(n*91.7+4.3)*43758.5453;return v-Math.floor(v);};
const INK='#040506';

/** A limb: a line that is thick here and thin there. */
function limb(c,points,widths){
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i],p=widths[i-1],q=widths[i],n=max(4,Math.ceil(hypot(bx-ax,by-ay)/3));
    for(let k=0;k<=n;k++){const t=k/n;c.beginPath();c.arc(ax+(bx-ax)*t,ay+(by-ay)*t,p+(q-p)*t,0,PI*2);c.fill();}
  }
}
/** Rags and smoke: long thin strokes that come off it. */
function rags(c,x,y,spread,long,n,seed,lean=0){
  c.lineCap='round';
  for(let i=0;i<n;i++){
    const u=rnd(seed+i)*2-1,x0=x+u*spread,l=long*(.35+.85*rnd(seed+i*3)),s=lean+(rnd(seed+i*7)-.5)*.5;
    c.strokeStyle=`rgba(4,5,6,${.35+.55*rnd(seed+i*5)})`;c.lineWidth=1+3.4*rnd(seed+i*11);c.beginPath();c.moveTo(x0,y+rnd(i+seed)*8);c.quadraticCurveTo(x0+s*l*.4,y+l*.5,x0+s*l+sin(i)*5,y+l);c.stroke();
  }
}
/** 256 x 384, feet at the lower edge. step 0..3: the run from the front; -1: standing, arms hanging too long. */
export function drawShadow(c,w,h,step=-1){
  c.clearRect(0,0,w,h);c.save();c.scale(w/256,h/384);
  const still=step<0,a=still?0:step*PI/2,sway=still?3:9*sin(a),dip=still?0:7*Math.abs(cos(a)),X=128+sway,top=still?30:40+dip;
  // A breath of black round it: it does not end where a body ends.
  for(let i=0;i<20;i++){const x=X+(rnd(i)-.5)*110,y=70+rnd(i*3)*270,r=22+38*rnd(i*7),g=c.createRadialGradient(x,y,1,x,y,r);g?.addColorStop?.(0,'rgba(3,4,5,.34)');g?.addColorStop?.(1,'rgba(3,4,5,0)');c.fillStyle=g||INK;c.fillRect(x-r,y-r,r*2,r*2);}
  c.fillStyle=INK;const hip=top+158,sh=top+62;
  // legs
  if(still){limb(c,[[X-15,hip],[X-19,hip+88],[X-18,372]],[21,12,9]);limb(c,[[X+15,hip],[X+17,hip+90],[X+20,372]],[21,12,9]);limb(c,[[X-18,374],[X-29,378]],[8,5]);limb(c,[[X+20,374],[X+31,378]],[8,5]);}
  else for(const side of [-1,1]){
    const lift=max(0,sin(a+(side>0?0:PI))),foot=372-104*lift,knee=hip+86-46*lift;
    limb(c,[[X+side*15,hip],[X+side*(20+13*lift),knee],[X+side*(17+4*lift),foot]],[22,14+4*lift,9+5*lift]);limb(c,[[X+side*17,foot],[X+side*19,foot+9]],[9,7]);
  }
  // body, bent forward when it runs
  limb(c,[[X,sh+4],[X,sh+52],[X,hip]],[33,28,24]);limb(c,[[X-31,sh+8],[X,sh-4],[X+31,sh+8]],[15,17,15]);
  // arms
  for(const side of [-1,1]){
    if(still)limb(c,[[X+side*37,sh+8],[X+side*46,sh+82],[X+side*43,sh+172]],[13,9,6]);
    else{const f=sin(a+(side>0?PI:0)),out=36+22*max(0,f);limb(c,[[X+side*37,sh+8],[X+side*(out+20),sh+56-10*f],[X+side*(out-8*max(0,f)),sh+(f>0?46:96)]],[14,11,8+4*max(0,f)]);}
    const hx=X+side*(still?43:(40+10*max(0,sin(a+(side>0?PI:0))))),fore=!still&&sin(a+(side>0?PI:0))>0,hy=still?sh+174:sh+(fore?46:98);
    for(let k=0;k<5;k++){const b=(fore?PI/2+side*.75:PI/2)+(k-2)*(fore?.42:.30),l=still?26:fore?19:23;limb(c,[[hx,hy],[hx+cos(b)*l,hy+sin(b)*l]],[fore?5.4:4.2,1.3]);}
  }
  // head: a little too low between the shoulders, a little on one side
  c.save();c.translate(X+(still?5:0),top+22);c.rotate(still?.20:.10*sin(a));c.beginPath();c.ellipse(0,0,18,25,0,0,PI*2);c.fill();limb(c,[[0,18],[-1,42]],[10,13]);rags(c,0,-14,18,70,30,step*13+3);
  // Wet hair to the shoulders and past them: the head has no outline of its own, and nothing between it and the coat.
  for(const s of [-1,1])rags(c,s*15,-10,9,104,16,step*23+s*31+60,s*.16);c.restore();
  rags(c,X,sh+40,40,110,34,step*17+40);rags(c,X,hip-8,30,96,26,step*19+90);
  c.restore();
  // The least light along its edge, from one side, or a dark hall would swallow it.
  const edge=c.canvas?.ownerDocument?.createElement?.('canvas');
  if(edge&&c.drawImage){
    edge.width=w;edge.height=h;const e=edge.getContext('2d');if(e){
      for(const [dx,dy,tone] of [[2.6,1.4,'rgba(158,188,180,.72)'],[-1.8,.8,'rgba(120,146,146,.42)']]){
        e.globalCompositeOperation='source-over';e.clearRect(0,0,w,h);e.drawImage(c.canvas,0,0);e.globalCompositeOperation='destination-out';e.drawImage(c.canvas,dx*w/256,dy*h/384);e.globalCompositeOperation='source-in';e.fillStyle=tone;e.fillRect(0,0,w,h);
        c.globalCompositeOperation='source-atop';c.drawImage(edge,0,0);c.globalCompositeOperation='source-over';
      }
    }
  }
}
/** 512 x 512, her head goes before the middle of it: shoulders that are only darkness, and hair and rags that come off
    it on every side. It has no edge, and under the chin there is no neck to be seen. */
export function drawShadowMantle(c,w,h){
  c.clearRect(0,0,w,h);c.save();c.scale(w/512,h/512);
  const blot=(x,y,rx,ry,a,hard)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const q=c.createRadialGradient(0,0,rx*hard,0,0,rx);for(const [k,v] of [[0,1],[.35,.80],[.7,.30],[1,0]])q?.addColorStop?.(k,`rgba(2,3,3,${a*v})`);c.fillStyle=q||INK;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();};
  blot(256,236,205,232,1,.52);blot(256,250,250,256,.72,.38);blot(256,470,256,150,1,.42);blot(150,452,140,92,.9,.3);blot(362,452,140,92,.9,.3);
  // Locks that stand off the head, wet and heavy, and end in points; then what drifts from the shoulders.
  c.lineCap='round';
  for(let i=0;i<210;i++){
    const s=i%2?1:-1,u=rnd(i*3),x=256+s*(58+96*u),y=70+70*u*u+20*rnd(i*5),l=(210+190*rnd(i*7))*(1-.25*u),out=s*(10+44*rnd(i*11)),a=.35+.6*rnd(i*13);
    for(let k=0;k<3;k++){c.strokeStyle=`rgba(${rnd(i)>.9?'20,26,26':'2,3,3'},${a})`;c.lineWidth=(3.4-1.2*k)*(.4+rnd(i*17));c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+out*.9,y+l*.3,x+out*.6+8*sin(i),y+l*(.55+.1*k),x+out*(.4+.5*rnd(i*19)),y+l*(.72+.14*k));c.stroke();}
  }
  for(let i=0;i<90;i++){const s=i%2?1:-1,x=256+s*(40+200*rnd(i*23)),y=372+90*rnd(i*29),l=40+90*rnd(i*31);c.strokeStyle=`rgba(2,3,3,${.2+.5*rnd(i*37)})`;c.lineWidth=1+4*rnd(i*41);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*(18+40*rnd(i)),y-l*.4,x+s*(30+60*rnd(i*3)),y-l*(.2+.8*rnd(i*7)));c.stroke();}
  c.restore();
}
/** 512 x 512: what is in front of you. Hardly more than the shape of a skull in the dark, and that it looks. */
export function drawShadowFace(c,w,h){
  c.clearRect(0,0,w,h);c.save();c.scale(w/512,h/512);
  const blot=(x,y,rx,ry,tone,a,turn=0,hard=0)=>{c.save();c.translate(x,y);c.rotate(turn);c.scale(1,ry/rx);const q=c.createRadialGradient(0,0,rx*hard,0,0,rx);q?.addColorStop?.(0,`rgba(${tone},${a})`);q?.addColorStop?.(.55,`rgba(${tone},${a*.55})`);q?.addColorStop?.(1,`rgba(${tone},0)`);c.fillStyle=q||INK;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();};
  const K='0,0,0',BONE='186,194,180',COLD='92,104,102';
  // The black of it: shoulders and hair, wider than you are.
  blot(256,262,236,240,'2,3,3',1,0,.60);blot(256,430,226,82,'2,3,3',1,0,.4);
  c.save();c.beginPath();c.moveTo(256,84);c.bezierCurveTo(338,84,350,186,336,262);c.bezierCurveTo(328,336,300,436,256,446);c.bezierCurveTo(212,436,184,336,176,262);c.bezierCurveTo(162,186,174,84,256,84);c.clip();
  c.fillStyle='#0b0d0d';c.fillRect(120,60,272,400);
  // Bone under wet skin, lit by your own torch from below.
  blot(256,140,82,56,BONE,.62);blot(210,268,48,34,BONE,.95,.5);blot(302,268,48,34,BONE,.86,-.5);blot(256,244,15,60,BONE,.95);blot(256,277,27,14,BONE,.75);blot(256,428,44,28,BONE,.95);blot(204,178,44,14,BONE,.80,-.18);blot(308,178,44,14,BONE,.74,.18);blot(222,318,15,60,BONE,.55,.1);blot(290,318,15,60,BONE,.48,-.1);
  blot(200,316,34,66,K,.95,.16);blot(312,316,34,66,K,.95,-.16);blot(172,190,34,90,K,.95);blot(340,190,34,90,K,.95);
  for(const x of [214,298]){blot(x,212,47,38,K,1,0,.35);blot(x,214,40,30,K,1,0,.4);}
  for(const s of [-1,1])blot(256+s*9,288,7,5,K,1,0,.4);
  // Pores, veins, water.
  for(let i=0;i<420;i++){const x=176+160*rnd(i),y=90+350*rnd(i*3);blot(x,y,1.5+3.5*rnd(i*5),1.5+3*rnd(i*7),rnd(i*9)>.5?K:COLD,.10+.18*rnd(i*11));}
  c.lineCap='round';for(let i=0;i<26;i++){const x=180+152*rnd(i*13),y=110+280*rnd(i*17);c.strokeStyle='rgba(0,0,0,.36)';c.lineWidth=.7+rnd(i);c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+9*(rnd(i)-.5),y+14,x+20*(rnd(i*3)-.5),y+26,x+22*(rnd(i*5)-.5),y+48);c.stroke();}
  c.restore();
  // Eyes far back in the head, clouded over; one is not quite level with the other.
  for(const [x,y,t,r] of [[215,213,.10,1],[297,209,-.16,1.06]]){
    c.save();c.translate(x,y);c.rotate(t);c.scale(r,r);c.beginPath();c.moveTo(-19,2);c.quadraticCurveTo(-3,-13,18,-1);c.quadraticCurveTo(2,14,-19,2);c.clip();
    c.fillStyle='#e6e5d2';c.fillRect(-24,-20,48,40);blot(0,-11,26,12,K,.92);blot(-20,0,13,16,K,.85);blot(19,0,12,16,K,.85);blot(0,13,22,7,'70,26,20',.5);
    blot(x<256?3:-3,1,9.5,9.5,'168,176,160',.95,0,.2);blot(x<256?3:-3,1,3.2,3.2,K,1,0,.5);c.fillStyle='rgba(236,240,230,.85)';c.beginPath();c.arc(x<256?0:-6,-3,1.3,0,PI*2);c.fill();c.restore();
  }
  // The mouth: a hole that goes on opening.
  c.fillStyle='#000';c.beginPath();c.moveTo(222,330);c.bezierCurveTo(238,312,274,312,290,330);c.bezierCurveTo(300,366,288,414,256,420);c.bezierCurveTo(224,414,212,366,222,330);c.fill();
  blot(256,322,52,16,'150,84,72',.55);blot(256,366,34,48,K,1,0,.5);
  for(let i=0;i<8;i++){const x=228+i*7.6,l=7+5*rnd(i*3),y=325-5*sin((i+.5)/8*PI);if(i===2)continue;c.fillStyle=`rgba(${196-30*rnd(i)},${186-30*rnd(i)},150,${.80+.2*rnd(i)})`;c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y+.6);c.lineTo(x+5-rnd(i),y+l);c.lineTo(x+1+rnd(i*5),y+l-.6);c.fill();}
  // Hair, wet, in strings; most of it on one side, some of it over an eye.
  for(let i=0;i<230;i++){const u=rnd(i*3)*2-1,edge=Math.abs(u),x=258+u*104,l=(edge>.36?300:u<-.05?150:70)*(.45+.8*rnd(i*5));c.strokeStyle=`rgba(${rnd(i)>.86?'44,52,51':'2,3,3'},${.45+.5*rnd(i)})`;c.lineWidth=.8+3.6*rnd(i*7)**2;c.beginPath();c.moveTo(250+u*70+5*sin(i*5),76+22*edge*edge);c.bezierCurveTo(x+u*16,118,x+u*30+8*sin(i),120+l*.45,x+u*14+18*(rnd(i*9)-.5),88+l);c.stroke();}
  blot(252,96,60,34,'2,3,3',.96,0,.3);
  // It has not stopped yet.
  if(c.drawImage&&c.canvas)for(let k=1;k<=9;k++){const z=1+k*.013;c.globalAlpha=.20;c.drawImage(c.canvas,0,0,w,h,256-256*z,250-250*z,512*z,512*z);}
  c.restore();
}
