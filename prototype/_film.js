import {PageFilm} from './src/story/PageFilm.js';
import * as script from './src/story/EndingScript.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
import {preloadMaterialSurfaces} from './src/art/MaterialRegistry.js';
import {FILM_ASSETS,FILM_SURFACES} from './src/art/FilmKit.js';
const q=new URLSearchParams(location.search),which=q.get('film')||'signed';
const flags=JSON.parse(q.get('flags')||'{}'),ctx={scars:Number(q.get('scars')||0),left:Number(q.get('left')??3),round:1,flag:id=>flags[id],signed:'LI'};
const film=window.film=new PageFilm({kind:q.get('kind')||''});
let pages,build;
if(script.PATIENT_KINDS.includes(which)){pages=script.patientPages(which,ctx);build=async()=>(await import('./src/story/PatientizationScene.js')).buildPatientizationScene();}
else if(which==='M10'){pages=script.closingPages();build=async()=>(await import('./src/story/ClosingScene.js')).buildClosingScene();}
else{pages=script.goodEndingPages(which,ctx);build=async()=>(await import('./src/story/IdentityGoodEndingScene.js')).buildIdentityGoodEnding(which,ctx);}
await film.open(async()=>{await Promise.all([preloadAssetNames(FILM_ASSETS),preloadMaterialSurfaces(FILM_SURFACES)]);return build();});
window.pages=pages;window.ready=true;
film.play(pages).then(r=>{window.result=r;});
window.jump=i=>{film.doing=null;film.ui.act.hidden=true;film.timer=0;film.index=i-1;film.turn();};
