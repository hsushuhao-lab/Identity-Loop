import * as THREE from 'three';
import {hangPainting} from '../../art/GalleryPainting.js';
import {solid} from '../../art/ArtDetails.js';
import {addModel} from '../../art/NightFurnishings.js';
import {face,printed} from '../../art/LiftLanding.js';

function relief(s,id){
  const paper=0xd6c7a5,ink=0x293331,red=0xa14b3c,brass=0xb5955e,teal=0x48716c;
  s.rounded(0,0,-.057,1.05,.553,.154,.02,0x5c4434);
  s.box(0,0,.023,.998,.504,.01,ink);
  for(const x of [-.47,.47])for(const y of [-.224,.224])s.box(x,y,.031,.015,.015,.009,brass);
  if(id==='first_campus_1f'||id==='second_campus_5f'){
    const child=id==='first_campus_1f';
    s.box(0,0,.034,.799,.423,.009,child?paper:teal,-.025);
    if(child){
      for(const [x,h] of [[-.13,.19],[.13,.101]]){
        s.ring(x,h-.07,.044,.042,.006,teal);
        s.cloth([[x,h-.11],[x-.072,-.091],[x+.072,-.091]],.041,x<0?red:teal);
        for(const d of [-1,1])s.box(x+d*.036,-.124,.046,.013,.079,.013,teal,d*.28);
      }
      s.box(0,-.028,.046,.257,.014,.01,red,-.3);
      s.ring(.29,.112,.045,.046,.007,brass);
    }else{
      s.cloth([[-.19,-.042],[0,.168],[.19,-.042]],.04,paper);
      s.cloth([[-.35,.053],[.215,-.135],[-.219,-.135]],.062,0xbfa174);
      s.cloth([[.35,.053],[-.2,-.135],[.219,-.135]],.085,paper);
    }
  }else if(id==='first_campus_3f'||id==='second_campus_1f'){
    const keys=id==='first_campus_3f';
    for(const x of [-.28,0,.28]){
      s.box(x,.157,.042,.115,.052,.029,paper);
      s.box(x,.089,.068,.027,.027,.08,brass);
      if(!x)continue;
      s.ring(x,.057,.081,.043,.009,brass);
      s.box(x,-.085,.081,.019,.21,.018,brass);
      if(keys){
        s.box(x+.023,-.156,.081,.059,.041,.019,brass);
        s.box(x+.019,-.106,.081,.048,.019,.019,brass);
      }else s.cloth([[x-.073,.009],[x,-.194],[x+.073,.009]],.083,x<0?red:teal);
    }
  }else if(id==='first_campus_8f'){
    s.box(0,0,.035,.856,.371,.012,0x937951);
    for(const y of [-.153,.153])for(let n=-7;n<=7;n++)s.box(n*.055,y,.045,.029,.03,.01,ink);
    for(const x of [-.3,-.1,.1,.3]){
      s.box(x,0,.047,.179,.228,.012,x===.1?ink:0xb7b69f);
      if(x===.1)continue;
      s.box(x,-.042,.058,.113,.136,.014,teal);
      s.ring(x,.053,.059,.028,.013,teal);
    }
  }else if(id==='second_campus_2f'){
    s.rounded(0,0,.051,.685,.4,.053,.024,0x776555);
    s.box(0,.028,.08,.581,.211,.014,paper);
    s.box(0,.028,.09,.246,.062,.009,ink);
    for(const x of [-.177,.177]){
      s.ring(x,.028,.097,.056,.018,ink);
      s.ring(x,.028,.099,.032,.007,brass);
    }
    s.box(0,-.136,.088,.397,.054,.024,ink);
  }else{
    // Paired patient cards and the cut lead on the ward call station.
    for(const x of [-.302,-.086]){
      s.box(x,0,.037,.184,.336,.015,paper);
      s.box(x,.106,.047,.185,.062,.01,red);
      for(let i=0;i<4;i++)s.box(x,.025-.038*i,.047,.132,.009,.008,teal);
      s.box(x,.165,.06,.069,.039,.068,brass);
    }
    if(id==='first_campus_2f'){
      for(const x of [.14,.279])s.ring(x,0,.055,.091,.026,paper);
      s.box(.23,.07,.082,.123,.054,.012,red,-.1);
    }else{
      s.rounded(.23,.064,.073,.19,.202,.09,.019,paper);
      s.ring(.23,.064,.122,.047,.019,red);
      s.box(.23,-.078,.071,.015,.089,.016,paper);
      s.box(.23,-.194,.051,.06,.035,.051,brass);
      s.box(.23,-.168,.071,.013,.054,.016,paper);
    }
  }
}

function galleryBench(s){
  for(const x of [-.57,.57]){
    s.box(x,.215,.32,.06,.43,.43,0x293331);
    s.box(x,.03,.32,.12,.06,.5,0x293331);
  }
  for(let i=0;i<5;i++)s.rounded(0,.45,.11+i*.108,1.48,.075,.098,.012,0x916648);
}

export function buildNightNoteBay(zone,id,local){
  const first=id.startsWith('first');
  const bay=new THREE.Group();bay.name='NightNoteBay';
  // On the fifth floor the beds go out through that wall: there it hangs beside the lifts.
  if(id==='first_campus_5f')bay.position.set(6.73,0,3.78);
  else if(first)bay.position.set(7.78,0,id==='first_campus_2f'?1:0);
  else bay.position.set(-5,0,3.78);
  bay.rotation.y=first&&id!=='first_campus_5f'?-Math.PI/2:Math.PI;
  local.zoneGroup.add(bay);
  const m=zone.gf.materials;
  const bench=addModel(bay,'gallery-bench',galleryBench);
  bench.name='GalleryBench';
  bench.position.x=1.43;
  bay.updateMatrixWorld(true);
  local.colliders.push(new THREE.Box3().setFromObject(bench));

  const art=addModel(bay,'night-relief-'+id,s=>relief(s,id));
  art.name='PatientRelief';
  art.position.set(1.43,1.57,.052);
  art.scale.set(1.65,1.65,1);
  solid(bay,m.wallDark,[1.43,2.435,-.05],[2.84,.441,.17]);
  face(bay,printed(896,128,c=>{
    c.fillStyle='#213b3b';c.fillRect(0,0,896,128);c.fillStyle='#d8ad6d';
    c.font='bold 54px serif';c.textAlign='center';c.fillText('病　友　畫　廊',448,82);
  }),2.8,.4,1.43,2.435,.039);
  hangPainting(bay,art,id);
}
