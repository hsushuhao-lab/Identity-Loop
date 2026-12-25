// One photograph, seen for as long as the flash is lit: the room behind 409, and
// the note held against the glass with its writing toward the bed. Then the
// screen is black for two seconds, without a sound (route-ZHOU.md, M8).
// With "突發驚嚇與閃燈" off, or reduced motion, the picture comes up slowly instead.
const wait=ms=>new Promise(done=>setTimeout(done,ms));

/** Draws the still. memo: what is written on the note, seen from its back. */
export function drawBehindDoor(c,W,H,memo=''){
  const X=n=>n*W/1280,Y=n=>n*H/720;
  const poly=(points,fill)=>{c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](X(x),Y(y)));c.closePath();c.fillStyle=fill;c.fill();};
  c.fillStyle='#070908';c.fillRect(0,0,W,H);
  // Walls and floor, burnt out where the flash meets them.
  poly([[250,70],[1030,70],[1030,470],[250,470]],'#565e58');
  poly([[250,70],[250,470],[40,690],[40,0]],'#2b312d');
  poly([[1030,70],[1030,470],[1240,690],[1240,0]],'#2f3631');
  poly([[250,470],[1030,470],[1240,690],[40,690]],'#3b413c');
  c.strokeStyle='rgba(18,22,19,.45)';c.lineWidth=X(2);
  for(let x=350;x<1030;x+=100){c.beginPath();c.moveTo(X(x),Y(70));c.lineTo(X(x),Y(470));c.stroke();}
  for(let y=150;y<470;y+=80){c.beginPath();c.moveTo(X(250),Y(y));c.lineTo(X(1030),Y(y));c.stroke();}
  // The iron bed, head to the right.
  c.strokeStyle='#dfe4dc';c.lineCap='round';
  const bar=(x1,y1,x2,y2,w=7)=>{c.lineWidth=X(w);c.beginPath();c.moveTo(X(x1),Y(y1));c.lineTo(X(x2),Y(y2));c.stroke();};
  poly([[330,430],[880,410],[930,480],[300,506]],'#1b201c');
  poly([[336,398],[876,376],[926,446],[306,472]],'#c9cfc6');
  bar(306,360,306,590,9);bar(336,330,336,470,6);bar(306,360,336,330,7);
  bar(930,300,930,560,9);bar(880,276,880,452,6);bar(930,300,880,276,7);
  for(const t of [.25,.5,.75])bar(930-50*t,300-24*t,930-50*t,456-20*t,4);
  bar(306,520,930,494,7);
  // Who lies on it: a blanket, a shoulder, and a face that is only light.
  c.beginPath();c.moveTo(X(360),Y(440));c.bezierCurveTo(X(420),Y(356),X(640),Y(350),X(752),Y(360));c.lineTo(X(790),Y(430));c.bezierCurveTo(X(640),Y(452),X(470),Y(462),X(360),Y(440));c.closePath();c.fillStyle='#e6eae2';c.fill();
  c.fillStyle='#23281f';c.beginPath();c.ellipse(X(820),Y(357),X(50),Y(46),-.25,0,Math.PI*2);c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.ellipse(X(809),Y(364),X(38),Y(44),-.2,0,Math.PI*2);c.fill();
  // Four straps, each as wide as a hand.
  for(const [x,top,low] of [[430,384,486],[520,362,482],[650,352,474],[735,354,466]]){
    poly([[x,top],[x+34,top-3],[x+46,low],[x+10,low+3]],'#5b5647');
    poly([[x+12,(top+low)/2-12],[x+38,(top+low)/2-14],[x+42,(top+low)/2+12],[x+15,(top+low)/2+14]],'#d8dcd2');
  }
  const glow=c.createRadialGradient(X(809),Y(364),X(10),X(809),Y(364),X(250));
  glow.addColorStop(0,'rgba(255,255,250,.98)');glow.addColorStop(.26,'rgba(250,252,244,.72)');glow.addColorStop(1,'rgba(240,244,236,0)');
  c.fillStyle=glow;c.fillRect(0,0,W,H);
  // The note on this side of the glass, lit through.
  c.save();c.translate(X(74),Y(262));c.rotate(-.035);
  c.fillStyle='rgba(236,220,150,.9)';c.fillRect(0,0,X(300),Y(330));
  c.save();c.translate(X(300),0);c.scale(-1,1);c.fillStyle='rgba(40,36,28,.62)';c.textBaseline='top';
  c.font=`${Math.round(Y(25))}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
  const signs=[...memo];
  for(let i=0,row=0;i<signs.length&&row<9;row++,i+=10)c.fillText(signs.slice(i,i+10).join(''),X(20),Y(22+row*33));
  c.restore();c.restore();
  // The door's own dark around the little window, and the flash in the glass.
  const edge=c.createRadialGradient(X(640),Y(360),X(300),X(640),Y(360),X(760));
  edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(.62,'rgba(0,0,0,.35)');edge.addColorStop(1,'rgba(0,0,0,.96)');
  c.fillStyle=edge;c.fillRect(0,0,W,H);
  const lamp=c.createRadialGradient(X(196),Y(118),0,X(196),Y(118),X(170));
  lamp.addColorStop(0,'rgba(255,255,255,.95)');lamp.addColorStop(.2,'rgba(255,255,255,.4)');lamp.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=lamp;c.fillRect(0,0,W,H);
}

export async function doorFlash({memo='',calm=false}={},doc=document){
  const root=doc.createElement('div');root.id='door-flash';root.setAttribute('aria-hidden','true');
  root.style.cssText='position:fixed;inset:0;z-index:8700;background:#000;overflow:hidden';
  const still=doc.createElement('canvas');still.width=1280;still.height=720;
  still.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:'+(calm?0:1)+';transition:opacity .45s linear';
  const context=still.getContext('2d');
  if(context)drawBehindDoor(context,still.width,still.height,memo);
  root.append(still);
  const light=doc.createElement('div');
  light.style.cssText='position:absolute;inset:0;background:#fff;opacity:'+(calm?0:.92)+';transition:opacity .16s linear';
  root.append(light);doc.body.append(root);
  try{
    await wait(60);
    if(calm){still.style.opacity='.72';await wait(1500);}
    else{light.style.opacity='0';await wait(700);}
    still.style.transition='none';still.style.opacity='0';
    await wait(2000);
  }finally{root.remove();}
}
