import {PageFilm} from './PageFilm.js';
import {closingPages} from './EndingScript.js';
import {buildClosingScene} from './ClosingScene.js';
import {FILM_ASSETS,FILM_SURFACES} from '../art/FilmKit.js';
import {preloadPeople} from '../art/PeopleSkin.js';
import {preloadAssetNames} from '../art/AssetRegistry.js';
import {preloadMaterialSurfaces} from '../art/MaterialRegistry.js';

// M10 (shared.md section 5). It follows the fourth good ending by itself, belongs to
// nobody, and is finished only when the last page has been read: a reload before that
// starts it again. What the title screen shows afterwards follows metaSave.m10Seen.
export class ClosingDirector{
  constructor({soundManager=null}={}){this.sound=soundManager;this.active=false;this.film=null;}
  async play({manager=null,onComplete}={}){
    if(this.active)return false;
    this.active=true;
    const film=this.film=new PageFilm({soundManager:this.sound,label:'終章',id:'closing-film',kind:'closing',skipText:''});
    try{
      await film.open(async()=>{
        await Promise.all([preloadAssetNames(FILM_ASSETS),preloadMaterialSurfaces(FILM_SURFACES),preloadPeople()]);
        return buildClosingScene();
      });
      await film.play(closingPages());
      if(manager){manager.metaSave.m10Seen=true;manager.save();}
      film.blackout();
      await onComplete?.();
    }finally{
      film.close();this.film=null;this.active=false;
    }
    return true;
  }
}
