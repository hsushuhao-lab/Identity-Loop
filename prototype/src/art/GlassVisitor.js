// 小滿 at the glass, after the third wrong answer. Two soft taps, the light sinks, and her face is
// against the screen as if it were a pane. She asks her question; when she draws back, a piece of the
// player's own name is left in the breath on the glass. Whoever has fetched her from the hall
// (story/LastCall.js) is not frightened any more: only the taps and the writing.
// Drawn over the page: no light, no camera, nothing of the floor is touched.
import {lightDipLevel,lightDipPlan} from './ScareLibrary.js';
import {writeWithFinger} from './FingerWriting.js';
import {XIAOMAN} from '../story/Xiaoman.js';

export const VISIT=Object.freeze({taps:.95,stay:3,write:2.6,fade:.55});
let panel,picture,piece,left;
function build(doc){
  if(panel?.isConnected)return panel;
  if(!doc?.body?.append||typeof doc.createElement!=='function')return null;
  const said=(...lines)=>{const p=doc.createElement('p'),who=doc.createElement('small');who.textContent=XIAOMAN.name;p.append(who,...lines.map(text=>{const span=doc.createElement('span');span.textContent=text;return span;}));return p;};
  panel=doc.createElement('div');panel.id='xiaoman-visitor';panel.hidden=true;panel.setAttribute('aria-hidden','true');
  const face=doc.createElement('div');face.className='face';picture=doc.createElement('img');picture.alt='';picture.decoding='async';face.append(picture,said(...XIAOMAN.ask));
  left=doc.createElement('div');left.className='written';piece=doc.createElement('canvas');left.append(piece,said(XIAOMAN.piece));
  panel.append(face,left);doc.body.append(panel);
  return panel;
}
/** Fetches her once, long before she is wanted; until then she does not come. */
export function prepareVisitor(doc=globalThis.document){
  if(!build(doc))return false;
  if(!picture.src)picture.src=(import.meta.env?.BASE_URL??'/')+'assets/characters/xiaoman.webp';
  return !!(picture.complete&&picture.naturalWidth);
}
export class GlassVisitor{
  static stage(env){return prepareVisitor(env.document)?new GlassVisitor(env):null;}
  constructor(env){
    this.env=env;this.id='xiaoman_glass';this.phase='precursor';this.t=0;
    this.leaves=VISIT.taps+(env.gentle?0:VISIT.stay);this.ends=this.leaves+(env.piece?VISIT.write:0);
    this.dim=lightDipPlan(2,{gap:.62,hold:.3,reduced:env.reduced});
    this.write(env.piece||'');
    env.audio?.playGlassTaps?.(0,[[.05,.8],[.42,1]]);
  }
  write(text){
    piece.width=piece.height=560;piece.ariaLabel=text;const c=piece.getContext?.('2d');if(!c)return;
    c.strokeStyle='#14211f';writeWithFinger(c,text,60,40,430,34);
    // Two drops run down from it.
    c.lineWidth=7;for(const [x,y,l] of [[150,430,70],[392,446,96]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+l);c.stroke();}
  }
  show(look){panel.className=look+(this.env.reduced?' still':'');panel.hidden=false;}
  update(dt){
    this.t+=dt;const t=this.t;
    this.env.lamp?.(t<VISIT.taps+.3?lightDipLevel(this.dim,t,{dark:this.env.gentle?.6:.24,reduced:this.env.reduced}):1);
    if(this.phase==='precursor'&&t>=VISIT.taps){
      this.phase='payoff';
      if(!this.env.gentle){
        this.show('at-glass');this.env.shock?.('visitor',.85);this.env.audio?.playJumpScareSting?.('slam');this.env.audio?.playGlassTaps?.(0,[[.02,1]]);
        this.env.controller?.triggerCameraJolt?.(.5);
      }
    }
    else if(this.phase==='payoff'&&t>=this.leaves){this.phase='aftermath';if(this.env.piece)this.show('wrote');}
    if(t>=this.ends)panel.classList.add('leaving');
    return t<this.ends+VISIT.fade;
  }
  dispose(){this.env.lamp?.(1);if(panel){panel.hidden=true;panel.className='';}}
}
