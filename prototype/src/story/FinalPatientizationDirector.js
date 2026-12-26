import {PageFilm} from './PageFilm.js';
import {patientPages} from './EndingScript.js';
import {buildPatientizationScene} from './PatientizationScene.js';
import {FILM_ASSETS,FILM_SURFACES} from '../art/FilmKit.js';
import {preloadPeople} from '../art/PeopleSkin.js';
import {preloadAssetNames} from '../art/AssetRegistry.js';
import {preloadMaterialSurfaces} from '../art/MaterialRegistry.js';

// The player becomes the patient (shared.md section 3): after a wrong signature at
// 316, after filing a patient who does not exist, or after 1, 3, 4 at the B-Panel.
// Every page waits for the player. The two seconds of black in the middle do not.
export class FinalPatientizationDirector{
  constructor({soundManager=null}={}){this.sound=soundManager;this.active=false;this.film=null;}

  /**
   * kind: signed, record, panel or badge. signed: the name on the slip, for the knocking.
   * skippable: offered once the player has read it through before.
   * onComplete may return a promise; the screen stays black until it is done.
   */
  async play({kind='signed',scars=0,signed=null,skippable=false,onComplete}={}){
    if(this.active)return false;
    this.active=true;
    const film=this.film=new PageFilm({soundManager:this.sound,label:'病人',id:'patientization-film',kind:'patientization',skipText:skippable?'略過':''});
    try{
      await film.open(async()=>{
        await Promise.all([preloadAssetNames(FILM_ASSETS),preloadMaterialSurfaces(FILM_SURFACES),preloadPeople()]);
        return buildPatientizationScene();
      });
      await film.play(patientPages(kind,{scars,signed}));
      film.blackout();
      await onComplete?.();
    }finally{
      film.close();this.film=null;this.active=false;
    }
    return true;
  }
}
