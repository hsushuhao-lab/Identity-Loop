import {INKS,gouges,paperGround,print,rule,written} from '../art/PaperPaint.js';

// A slip held up close for a moment while something happens to it: a signature that
// is there already, a line gone over again, or one line scraped away with a blade.
// It sits above the floor, takes no input except "go on", and always ends by itself.

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const W=1200,H=760;

function form(c,{title='',rows=[]}){
  paperGround(c,W,H,'#e7e1cd');
  print(c,title,W*.06,H*.13,H*.075,{weight:'700'});
  rule(c,W*.05,H*.18,W*.95,H*.18,{color:'#8b8672',width:4});
  rows.forEach((row,i)=>{const y=H*(.3+i*.115);print(c,row,W*.07,y,H*.05,{color:'#4a5049',limit:W*.86});rule(c,W*.05,y+H*.03,W*.95,y+H*.03,{color:'#a49f8a',width:2});});
}
/** The blade and the hand behind it, drawn from the point (x,y) down to the lower right. */
function blade(c,x,y,alpha){
  if(alpha<=0)return;
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(.72);
  c.shadowColor='#0008';c.shadowBlur=26;c.shadowOffsetX=-14;c.shadowOffsetY=22;
  const steel=c.createLinearGradient(0,-30,0,30);steel.addColorStop(0,'#f1f5f5');steel.addColorStop(.42,'#b7bfc0');steel.addColorStop(.5,'#6f797a');steel.addColorStop(1,'#cfd6d6');
  c.fillStyle=steel;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(60,-34,190,-32);c.lineTo(520,-24);c.lineTo(520,16);c.lineTo(150,20);c.quadraticCurveTo(60,18,0,0);c.fill();
  c.shadowColor='transparent';c.fillStyle='#8d9696';c.fillRect(512,-32,26,56);
  c.fillStyle='#17191b';c.beginPath();c.roundRect(536,-22,420,36,15);c.fill();
  // White cuff, four fingers over the grip.
  c.fillStyle='#dedbcd';c.beginPath();c.roundRect(860,-70,520,190,30);c.fill();
  c.fillStyle='#a27a62';for(let i=0;i<4;i++){c.beginPath();c.roundRect(640+i*58,-44,50,92,24);c.fill();}
  c.beginPath();c.roundRect(700,18,210,74,34);c.fill();
  c.restore();
}

const SCENES={
  // His writing is the player's. The ink has not dried.
  sign:{ms:2600,draw(c,t,o){
    form(c,{title:o.form||'單子',rows:o.rows||['1998-ER-0217　不詳男','409-A']});
    const y=H*.8;print(c,o.field||'簽名',W*.07,y,H*.055);rule(c,W*.24,y+H*.03,W*.93,y+H*.03,{color:'#5d5a4b',width:4});
    const show=o.still?1:smooth((t-.12)/.5);
    written(c,o.name||'值班醫師',W*.28,y-H*.005,H*.13,{color:'#16233f',amount:show});
    // Wet: a sheen that dries out of the strokes while it is looked at.
    c.save();c.globalAlpha=.55*(1-smooth((t-.62)/.38));c.globalCompositeOperation='screen';written(c,o.name||'值班醫師',W*.281,y-H*.012,H*.13,{color:'#7f9bd0',amount:show});c.restore();
  }},
  // The same line of the register, gone over once more.
  press:{ms:2600,draw(c,t,o){
    form(c,{title:o.form||'夜班簿　1998.10.12',rows:['17:00　簽到']});
    const y=H*.66,name=o.name||'值班醫師';
    c.save();c.globalAlpha=.72;written(c,name,W*.12,y,H*.17,{color:INKS.blue});c.restore();
    const over=o.still?1:smooth((t-.1)/.72);
    for(const [dx,dy] of [[0,0],[2,1],[-1,2],[3,-1]])written(c,name,W*.12+dx,y+dy,H*.17,{color:'#0b1222',amount:over,weight:'700'});
    if(!o.still&&!o.alone&&over<1)blade(c,W*.12+H*.17*4*over,y-H*.03,.96);
  }},
  scrape:{ms:3400,draw(c,t,o){
    form(c,{title:o.form||'警衛值勤簿',rows:(o.before||['01:39　工務要地下排煙道鑰匙。無書面，拒。','01:43　要 409 鑰匙。無書面，拒。'])});
    const y=H*.62,px=H*.06,x=W*.07;
    written(c,o.line||'02:14　0217 代管袋領回。',x,y,px,{color:INKS.black,limit:W*(o.thumb?.68:.84)});
    if(o.thumb){
      // A thumb pressed where a name should be.
      c.save();c.translate(W*.86,y-px*.3);c.rotate(.25);c.strokeStyle='#a33226';c.lineWidth=3.4;c.globalAlpha=.85;
      for(let i=1;i<8;i++){c.beginPath();c.ellipse(0,0,i*5.4,i*7.6,0,.5*i,.5*i+5.1);c.stroke();}
      c.restore();
    }
    rule(c,W*.05,y+H*.03,W*.95,y+H*.03,{color:'#a49f8a',width:2});
    const gone=o.still?1:smooth((t-.16)/.66),pull=o.still?0:Math.abs(Math.sin(t*26))*H*.012;
    gouges(c,x-6,y-px*1.05,W*.86,px*1.4,gone,{ground:'#e2dcc6',count:150});
    // What comes off lies in the fold of the page.
    c.fillStyle='#d8d1ba';let seed=5;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let i=0;i<60*gone;i++){c.globalAlpha=.85;c.save();c.translate(x+W*.86*next()*gone,y+H*(.06+.14*next()));c.rotate(next()*6);c.fillRect(0,0,9+next()*16,3+next()*4);c.restore();}
    c.globalAlpha=1;
    if(!o.alone&&!o.still&&t>.06&&gone<1)blade(c,x+W*.86*gone,y-px*.35+pull,Math.min(1,(t-.06)/.08));
  }}
};
export const CLOSEUPS=Object.freeze(Object.keys(SCENES));

/**
 * Resolves when it has been seen, or at once where there is no page to show it on.
 * alone: leave the hand and the blade out (scares are switched off). still: no movement.
 */
export function paperCloseup(kind,options={},{doc=globalThis.document,stroke=null}={}){
  const scene=SCENES[kind];
  if(!scene||!doc?.body||typeof requestAnimationFrame==='undefined')return Promise.resolve(false);
  const root=doc.createElement('div');root.className='paper-closeup';root.setAttribute('role','img');
  root.setAttribute('aria-label',options.label||[options.form,options.field,options.line||options.name].filter(Boolean).join('　'));
  const canvas=doc.createElement('canvas');canvas.width=W;canvas.height=H;root.append(canvas);
  const context=canvas.getContext('2d');
  if(!context)return Promise.resolve(false);
  doc.body.append(root);
  return new Promise(resolve=>{
    let start=null,last=0,frame=0,over=false;
    const end=()=>{
      if(over)return;over=true;
      cancelAnimationFrame(frame);clearTimeout(limit);
      removeEventListener('keydown',key,true);
      root.classList.add('leaving');setTimeout(()=>root.remove(),260);resolve(true);
    };
    const paint=t=>{context.save();context.clearRect(0,0,W,H);scene.draw(context,t,options);context.restore();};
    const step=now=>{
      start??=now;const t=(now-start)/scene.ms;
      paint(Math.min(1,t));
      if(kind!=='sign'&&t>.14&&t<.84&&!options.still)stroke?.((now-(last||now))/1000,kind);
      last=now;
      if(t>=1.18)end();else frame=requestAnimationFrame(step);
    };
    // The first half second belongs to the picture; after that a key or a tap goes on.
    const ready=()=>start!==null&&performance.now()-start>500;
    const key=event=>{
      if(!['KeyE','Space','Enter','NumpadEnter'].includes(event.code))return;
      event.preventDefault();event.stopImmediatePropagation();
      if(!event.repeat&&ready())end();
    };
    addEventListener('keydown',key,true);
    root.addEventListener('pointerdown',()=>{if(ready())end();});
    // A hidden tab draws nothing; the story behind must not wait for it.
    const limit=setTimeout(end,scene.ms*1.18+1500);
    paint(0);frame=requestAnimationFrame(step);
  });
}
