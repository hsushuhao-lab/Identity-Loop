// 小滿 at the glass. Two soft taps, the light sinks, and her face is against the screen as if
// it were a pane. She asks her one question and the breath on the glass takes her away again.
// The picture is drawn over the page: no light, no camera, nothing of the floor is touched.
import {lightDipLevel,lightDipPlan} from './ScareLibrary.js';

const TAPS=.95,STAY=2.15,FADE=.55;
let panel,picture;
function build(doc){
  if(panel?.isConnected)return panel;
  if(!doc?.body?.append||typeof doc.createElement!=='function')return null;
  panel=doc.createElement('div');panel.id='xiaoman-visitor';panel.hidden=true;panel.setAttribute('aria-hidden','true');
  picture=doc.createElement('img');picture.alt='';picture.decoding='async';
  const line=doc.createElement('p'),who=doc.createElement('small'),said=doc.createElement('span');
  who.textContent='小滿';said.textContent='「大哥哥，陪我玩嗎？」';line.append(who,said);
  panel.append(picture,line);doc.body.append(panel);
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
    this.dim=lightDipPlan(2,{gap:.62,hold:.3,reduced:env.reduced});
    env.audio?.playGlassTaps?.(0,[[.05,.8],[.42,1]]);
  }
  update(dt){
    this.t+=dt;const t=this.t;
    this.env.lamp?.(t<TAPS+.3?lightDipLevel(this.dim,t,{dark:.24,reduced:this.env.reduced}):1);
    if(this.phase==='precursor'&&t>=TAPS){
      this.phase='payoff';panel.className=this.env.reduced?'still':'';panel.hidden=false;
      this.env.shock?.('visitor',.85);this.env.audio?.playJumpScareSting?.('slam');this.env.audio?.playGlassTaps?.(0,[[.02,1]]);
      this.env.controller?.triggerCameraJolt?.(.5);
    }
    if(this.phase==='payoff'&&t>=TAPS+STAY){this.phase='aftermath';panel.classList.add('leaving');}
    return t<TAPS+STAY+FADE;
  }
  dispose(){this.env.lamp?.(1);if(panel){panel.hidden=true;panel.className='';}}
}
