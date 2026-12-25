// Print, handwriting, stamps and scraping on a 2D canvas. Used by the ending films
// (FilmKit.js) and by the close-ups of a slip during a shift (ui/PaperCloseup.js).

export const HAND='"BiauKai","DFKai-SB","Kaiti TC","KaiTi","STKaiti","AR PL UKai TW","Noto Serif TC","Noto Serif CJK TC",serif';
export const PRINT='"Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';
export const TYPED='ui-monospace,"Noto Sans Mono CJK TC","Courier New",monospace';
const RED='#a02a20',INK='#22304a',BLACK='#26302c';
export const INKS=Object.freeze({red:RED,blue:INK,black:BLACK,carbon:'#3a5fa0'});
export const BLACK_INK=BLACK;

export function paperGround(c,w,h,color='#e4dfcd'){
  c.fillStyle=color;c.fillRect(0,0,w,h);
  // Fibres and a darker edge, the same every time it is drawn.
  let seed=7;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
  c.globalAlpha=.05;c.strokeStyle='#5c5134';c.lineWidth=1;
  for(let i=0;i<150;i++){const x=next()*w,y=next()*h,a=next()*6.3,l=8+next()*26;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}
  c.globalAlpha=.13;c.lineWidth=w*.012;c.strokeRect(0,0,w,h);c.globalAlpha=1;
}
/** Handwriting that appears from left to right. amount 0..1. slant leans the strokes. */
export function written(c,text,x,y,px,{color=INK,amount=1,slant=0,weight='',limit}={}){
  if(amount<=0)return;
  c.save();c.font=`${weight} ${px}px ${HAND}`;c.fillStyle=color;
  const width=limit?Math.min(limit,c.measureText(text).width):c.measureText(text).width;
  c.translate(x,y);c.transform(1,-slant*.35,-slant,1,0,0);
  c.beginPath();c.rect(-px*.3,-px*1.2,(width+px*.6)*amount,px*1.7);c.clip();
  c.fillText(text,0,0,limit);
  c.restore();
}
export function print(c,text,x,y,px,{color=BLACK,weight='500',align='left',limit,font=PRINT}={}){
  c.save();c.font=`${weight} ${px}px ${font}`;c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y,limit);c.restore();
}
export function rule(c,x1,y1,x2,y2,{color='#6d6a58',width=2}={}){c.save();c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();}
/** A round duty stamp. */
export function stamp(c,x,y,r,lines,{color=RED,turn=-.12,alpha=.82}={}){
  c.save();c.translate(x,y);c.rotate(turn);c.globalAlpha=alpha;c.strokeStyle=c.fillStyle=color;c.lineWidth=r*.09;
  c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.textAlign='center';c.textBaseline='middle';
  c.font=`700 ${r*(lines.length>1?.5:.72)}px ${PRINT}`;lines.forEach((line,i)=>c.fillText(line,0,(i-(lines.length-1)/2)*r*.62,r*1.7));
  c.restore();
}
/** The print under a blade: pale gouges cross the box until nothing can be read. */
export function gouges(c,x,y,w,h,amount,{ground='#d9d6c8',count=46}={}){
  if(amount<=0)return;
  let seed=11;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
  c.save();c.beginPath();c.rect(x-6,y-6,w+12,h+12);c.clip();c.lineCap='round';
  const shown=Math.ceil(count*amount);
  for(let i=0;i<shown;i++){
    const part=i/count,px=x+w*Math.min(1,part*1.08+(next()-.5)*.12),py=y+h*next(),length=h*(.6+next()*.7),lean=.35+next()*.3;
    const groove=i%4===3,pale=i%4===1;
    c.strokeStyle=groove?'#77756a':pale?'#f6f4ea':ground;c.globalAlpha=groove?.5:pale?.6:.94;c.lineWidth=h*(groove?.016+next()*.02:pale?.05:.17+next()*.13);
    c.beginPath();c.moveTo(px-length*lean,py+length*.5);c.lineTo(px+length*lean,py-length*.5);c.stroke();
  }
  c.restore();
}
