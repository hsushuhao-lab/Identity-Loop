import {PageFilm} from './PageFilm.js';
import {goodEndingPages,endingTitle} from './EndingScript.js';
import {buildIdentityGoodEnding,ENDING_CODAS} from './IdentityGoodEndingScene.js';
import {FILM_ASSETS,FILM_SURFACES} from '../art/FilmKit.js';
import {FILM_PEOPLE,preloadPeople} from '../art/PeopleSkin.js';
import {cameModels} from './FilmPlaces.js';
import {preloadAssetNames} from '../art/AssetRegistry.js';
import {preloadMaterialSurfaces} from '../art/MaterialRegistry.js';
import {IDENTITY_PROFILES} from '../core/IdentityManager.js';
import './IdentityGoodEnding.css';

// A short voiced-instrument coda on the game's existing AudioContext, with
// independently composed intervals and partials for each restored identity.
function coda(audio,identity){
  const ctx=audio?.ctx;if(!ctx||ctx.state!=='running'||audio.isMuted)return null;
  const plan=ENDING_CODAS[identity],gain=ctx.createGain(),voices=[];
  gain.gain.value=.10;gain.connect(audio.destinationNode||ctx.destination);
  plan.notes.forEach((note,i)=>{
    const at=ctx.currentTime+.2+i*plan.spacing;
    for(const [j,partial]of plan.partials.entries()){
      const osc=ctx.createOscillator(),env=ctx.createGain();osc.type='sine';osc.frequency.value=440*2**((plan.root+note-69)/12)*partial;
      env.gain.setValueAtTime(.00001,at);env.gain.linearRampToValueAtTime(.36/(j+1),at+.09);env.gain.exponentialRampToValueAtTime(.00001,at+3.4);
      osc.connect(env);env.connect(gain);osc.start(at);osc.stop(at+3.5);voices.push(osc);
      osc.onended=()=>{osc.disconnect();env.disconnect();};
    }
  });
  return {gain,stop(){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.02);for(const osc of voices){try{osc.stop(ctx.currentTime+.12);}catch{}}setTimeout(()=>gain.disconnect(),160);}};
}
// The music waits for the last things said, once the player's hands are still.
const CODA_PAGES=5;

export class IdentityGoodEndingDirector{
  constructor({soundManager}){this.audio=soundManager;this.active=false;this.status='idle';this.film=null;}
  /**
   * result: the committed M9 result. context: endingContext() of the finished shift.
   * hold keeps the screen black afterwards, for a closing film that follows at once.
   * Resolves with 'complete' or 'skipped'.
   */
  async play(result,{context={},hold=false,onComplete}={}){
    if(this.active||result?.type!=='GOOD_END'||!IDENTITY_PROFILES[result.identity])return false;
    this.active=true;this.identity=result.identity;this.status='loading';
    const film=this.film=new PageFilm({soundManager:this.audio,label:'結局　'+endingTitle(result.identity),id:'identity-good-ending',kind:'good-ending'});
    let music=null,reason='failed';
    try{
      await film.open(async()=>{
        await Promise.all([preloadAssetNames(FILM_ASSETS),preloadMaterialSurfaces(FILM_SURFACES),preloadPeople([...FILM_PEOPLE,...cameModels(context.allies)])]);
        return buildIdentityGoodEnding(result.identity,context);
      });
      film.root.dataset.identity=result.identity;
      const pages=goodEndingPages(result.identity,context);
      film.onPage=index=>{if(!music&&index>=pages.length-CODA_PAGES)music=coda(this.audio,this.identity);};
      this.status='playing';
      reason=await film.play(pages);
    }finally{
      music?.stop();
      this.status=reason;this.active=false;
      if(hold)film.blackout();else{film.close();this.film=null;}
    }
    onComplete?.(reason);
    if(!hold)document.querySelector('.identity-loop-panel .identity-ending-replay')?.focus();
    return reason;
  }
  /** Takes the held black screen away. */
  release(){this.film?.close();this.film=null;}
}
