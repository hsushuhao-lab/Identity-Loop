import * as THREE from 'three';
import {preloadArtPass2Image} from './ArtPass2Assets.js';

// The same hospital commission runs from the ward to the old bridge. The ward
// uses vitreous enamel, the ER a mechanical ticket drum, the bridge etched glass.
const stations = {
  ward: {title:'床頭呼叫盤', english:'WARD 04   /   CALL REGISTER', width:1.65, height:.68, ink:'#163e3c', trim:'#bbab75',
    ZHANG:['床邊復歸', 'playBed33KnockPattern','408 的燈亮了。它旁邊還有一格，玻璃上的號碼被刮掉了。'],
    LI:['已覆核', 'playTerminalKey','燈才亮，覆核欄就有了一道勾。我把手縮回來。這一班還有誰能替我簽？'],
    ZHOU:['空格留影', 'playCameraShutter','我用玻璃邊框對齊兩排床號。快門響了一次，燈的餘像落在框外。'],
    CHEN:['移送方向', 'playCartWheelRattle','床號燈排成朝病房去的箭頭。我下意識替推床讓路，輪聲卻停在我腳邊。']},
  er: {title:'急診候號機', english:'EMERGENCY   /   NIGHT ADMISSIONS', width:1.30, height:.77, ink:'#522e28', trim:'#e1a378',
    ZHANG:['床邊保留', 'playIntercomBurst','叫號聲過後，窗口吐出一張「陪同」票。我替病人把它拿低，才想起身旁的椅子一直是空的。'],
    LI:['已受理', 'playPaperSign','我還沒報到，號碼已經從候診翻到結案。紙上受理人的簽名，看起來像我太累時寫的。'],
    ZHOU:['重曝', 'playCameraShutter','滾筒只停了一次。票上卻壓著兩個錯開的零，像同一個人走進了兩次曝光。'],
    CHEN:['逆向移送', 'playTrolleyWheelPass','出口那一格倒著走號。我照習慣轉向救護車道，背後的輪子也跟著轉了彎。']},
  bridge: {title:'跨院對景窗', english:'SKY PASSAGE   /   RIDGELINE STUDY', width:2.28, height:.79, ink:'#193643', trim:'#9eb8ab',
    ZHANG:['留燈', 'playBed33KnockPattern','對面只剩一扇窗亮著。我想等病人睡了再走。玻璃這一側，有人輕輕敲了三下。'],
    LI:['交接未完', 'playTerminalKey','刻線把兩院接得很準，交接欄卻少了一截。我聽見確認鍵響，缺口還在。'],
    ZHOU:['雙重地平線', 'playCameraShutter','我把刻在玻璃上的山稜對上遠山。第二條山線還在，像有人從旁邊半步的位置也拍了一張。'],
    CHEN:['回程軌跡', 'playWheelchairRattle','圖上的兩道輪痕只到伸縮縫。我停下來，細細的輪聲還自己往前走了一小段。']}
};
const paper='#eee1be', dark='#17292b';
const eastBankReadings={
  ZHANG:'河面上還有一道暖光。我沿著光往上找，病房那格窗已經暗了。剛才是誰替她關燈的？',
  LI:'我從屋頂的十字往右數。那扇窗黑了，水上的黃光還在原位。交班本裡這盞燈該記在哪一邊？',
  ZHOU:'我把東岸病房和水面的光收進同一格。窗框裡是黑的，底下那道金色還被水紋一截截剪開。',
  CHEN:'從第二院區往回走，我一向靠水上那道黃光認路。今晚倒影還在，岸上給我指路的窗卻黑了。'
};
function label(ctx,text,x,y,size,color=paper,font='sans-serif') {
  ctx.fillStyle=color; ctx.font='bold '+size+'px '+font; ctx.fillText(text,x,y);
}
function rule(ctx,x,y,w,h,color) {
  ctx.fillStyle=color; ctx.fillRect(x,y,w,h);
}
function wardFace(ctx,identity) {
  for(let i=0;i<8;i++) {
    const x=36+i%4*121,y=99+Math.floor(i/4)*75;
    const lit=identity==='ZHANG'?i===7:identity==='LI'?i===0:identity==='CHEN'?[1,2,3].includes(i):i===2;
    rule(ctx,x,y,109,62,'#0d2526');
    rule(ctx,x+3,y+3,103,54,lit?'#d9b475':'#42625a');
    rule(ctx,x+6,y+5,97,3,lit?'#ffdf99':'#769185');
    label(ctx,String(401+i),x+17,y+42,34,lit?dark:paper,'monospace');
  }
  if(identity==='ZHOU') ctx.strokeRect(524,109,85,52);
  if(identity==='LI') label(ctx,'✓',560,176,58);
  if(identity==='CHEN') label(ctx,'→',550,176,76);
}
function ticketFace(ctx,identity) {
  const digits={ZHANG:'033',LI:'---',ZHOU:'000',CHEN:'970'}[identity]||'079';
  for(let i=0;i<3;i++){
    const x=45+i*113;
    rule(ctx,x,92,102,135,'#251d19'); rule(ctx,x+5,97,92,119,'#403733');
    label(ctx,digits[i],x+12,199,104,'#efdfc3','monospace');
    rule(ctx,x+4,154,94,4,'#1d1715');
    if(identity==='ZHOU') {ctx.globalAlpha=.32;label(ctx,digits[i],x+22,203,104,'#f2b785','monospace');ctx.globalAlpha=1;}
  }
  label(ctx,identity==='CHEN'?'←':'→',430,188,78,'#edb382');
  label(ctx,identity==='ZHANG'?'陪同':identity==='LI'?'結案':'取票',548,176,38);
}
function ridge(ctx,offset,color,fill) {
  const profile=[0,15,20,36,31,53,67,49,54,32,35,61,73,52,45,28,47,67,59,33,22];
  ctx.beginPath();profile.forEach((h,i)=>{const x=32+i*35+offset,y=213-h+offset*.37;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
  if(fill){ctx.lineTo(732,227);ctx.lineTo(32,227);ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  else {ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();}
}
function bridgeFace(ctx,identity,print) {
  rule(ctx,32,103,700,124,'#33505b');
  if(print){
    ctx.drawImage(print,32,99,700,140);
    if(identity==='ZHANG'){
      rule(ctx,32,99,700,140,'rgba(12,24,37,.70)');
      rule(ctx,618,176,6,4,'#ffdf98');
    }
    if(identity==='ZHOU'){
      ctx.globalAlpha=.47;ctx.drawImage(print,42,105,690,134);ctx.globalAlpha=1;
    }
  }else{
    ridge(ctx,0,'#648184',true);ridge(ctx,0,'#c3cfb7',false);
    if(identity==='ZHOU')ridge(ctx,14,'#e2b58c',false);
    for(let i=0;i<2;i++){
      const x=82+i*500;rule(ctx,x,170,83,56,'#273e47');
      for(let k=0;k<8;k++)rule(ctx,x+8+k%4*18,181+Math.floor(k/4)*18,10,9,identity==='ZHANG'?(i&&k===1?'#ffe1a2':'#364e55'):'#92a6a1');
    }
  }
  rule(ctx,165,198,identity==='LI'?174:417,4,'#dcc79f');
  if(identity==='LI')rule(ctx,382,198,200,4,'#dcc79f');
  if(identity==='CHEN')for(let i=0;i<12;i++){rule(ctx,185+i*13,208,8,2,paper);rule(ctx,185+i*13,214,8,2,paper);}
}

export function installNightStation(zone,kind,position,yaw=0) {
  const spec=stations[kind], {width:w,height:h}=spec;
  const root=new THREE.Group();root.position.set(...position);root.rotation.y=yaw;
  root.name='NightStation_'+kind;zone.zoneGroup.add(root);
  const trim=new THREE.MeshStandardMaterial({color:spec.trim,metalness:.58,roughness:.39});
  function box(x,y,z,sx,sy,sz,mat) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  box(0,0,0,w+.05,h+.05,.075,zone.gf.materials.metal);
  box(0,h/2+.012,.045,w+.07,.027,.065,trim);
  box(0,-h/2-.012,.045,w+.07,.027,.065,trim);
  const enamel=new THREE.MeshStandardMaterial({color:spec.ink,roughness:.48});
  const lens=new THREE.MeshStandardMaterial({color:0xd9bd91,emissive:0xf4c288,emissiveIntensity:.23,roughness:.28});
  const friezeY=kind==='ward'?.72:.90;
  if(kind!=='bridge')box(0,friezeY,0,2.48,.56,.07,enamel);
  if(kind==='ward'){
    // The call board sits above the original glass sill. Its conduit descends
    // into a ribbed enamel apron on the solid half-wall.
    box(0,-1.1,.015,2.83,.88,.036,enamel);
    for(let i=0;i<9;i++)box(-1.29+i*.32,-1.1,.043,.009,.82,.014,trim);
    box(0,-.64,.049,2.88,.023,.058,trim);
    box(-.67,-.49,.016,.031,.32,.04,trim);
    box(w/2+.10,.22,.035,.17,.13,.095,trim);
    box(w/2+.10,.22,.093,.12,.080,.050,lens);
  }
  if(kind==='er'){
    box(0,.52,-.015,2.52,.175,.09,enamel);
    box(0,.46,.04,2.52,.016,.03,trim);
    box(-1.17,.52,.048,.075,.09,.024,lens);
    const band=document.createElement('canvas');band.width=1024;band.height=64;
    const ink=band.getContext('2d');
    rule(ink,0,0,1024,64,spec.ink);
    label(ink,'夜間掛號',24,47,40);label(ink,'NIGHT DESK',270,43,26,spec.trim,'monospace');
    label(ink,'取票後請至檢傷窗口　→',560,45,30);
    const print=new THREE.CanvasTexture(band);print.colorSpace=THREE.SRGBColorSpace;
    const fascia=new THREE.Mesh(new THREE.PlaneGeometry(2.14,.134),new THREE.MeshStandardMaterial({map:print,roughness:.56}));
    fascia.position.set(.08,.534,.035);root.add(fascia);
    for(const x of [-.53,.53])box(x,-.59,.06,.045,.35,.20,trim);
    box(0,-.72,.16,1.22,.032,.34,zone.gf.materials.stainless);
    box(0,-.69,.316,1.22,.052,.021,trim);
  }
  if(kind==='bridge'){
    for(const x of [-w*.39,w*.39])box(x,-h*.62,0,.045,h*.82,.06,trim);
    // A sighting reticle stands off the panorama: walking past it shifts the
    // nearby brass crosshair against the printed skyline by parallax.
    box(.72,.032,.16,.104,.006,.008,trim);
    box(.72,.032,.16,.006,.104,.008,trim);
    box(.72,-.22,.16,.008,.41,.008,trim);
    box(.72,-.405,.10,.024,.03,.14,trim);
    box(-w*.42,-h*.55,.043,.12,.026,.025,lens);
  }
  const canvas=document.createElement('canvas'); canvas.width=768;canvas.height=320;
  const ctx=canvas.getContext('2d'),map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({
    map,roughness:kind==='bridge'?.36:.60,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.32
  }));
  face.position.z=.042;root.add(face);
  let print,shownIdentity;
  const draw=id=>{
    rule(ctx,0,0,768,320,spec.ink);
    label(ctx,spec.english,33,41,20,spec.trim,'monospace');
    label(ctx,spec.title,33,79,32);
    rule(ctx,30,88,706,2,spec.trim);
    ctx.strokeStyle=spec.trim;ctx.lineWidth=4;
    ({ward:wardFace,er:ticketFace,bridge:bridgeFace})[kind](ctx,id,print);
    rule(ctx,33,251,701,1,spec.trim);
    label(ctx,id?spec[id][0]:({ward:'夜班待命',er:'候診順序',bridge:'兩院間山稜線'})[kind],35,291,26);
    if(kind==='bridge')label(ctx,'東岸觀測點　往第二院區端',234,290,18,spec.trim);
    for(let i=0;i<24;i++)rule(ctx,527+i*8,275,1,i%4===0?17:7,spec.trim);
    for(const x of [12,752])for(const y of [14,306]){
      rule(ctx,x-3,y-3,7,7,spec.trim);rule(ctx,x-2,y,5,1,dark);
    }
    map.needsUpdate=true;
  };
  draw(null);
  let ticket;
  if(kind==='er'){
    box(0,-h*.66,.033,.54,.13,.12,zone.gf.materials.metal);
    box(0,-h*.67,.10,.40,.033,.022,zone.gf.materials.wallDark);
    ticket=box(.06,-h*.72,.13,.17,.085,.016,zone.gf.materials.bedSheet);
    ticket.rotation.x=-.28;
  }
  face.userData={id:'night-station:'+kind,type:'night_station',label:'細看'+spec.title,interactable:true};
  zone.interactables.push(face);
  zone.nightStation={
    root,kind,face,seen:false,frontX:Math.sin(yaw),frontZ:Math.cos(yaw),
    readCall(room,from){
      this.seen=true;
      rule(ctx,33,257,460,51,spec.ink);
      label(ctx,'呼叫轉接　／　'+from,35,291,26);
      rule(ctx,530,101,193,135,'#431e1b');
      label(ctx,room+'-A',548,166,47,'#ffcb8a','monospace');
      label(ctx,'接 通 中',564,209,22);
      lens.emissiveIntensity=1.1;
      map.needsUpdate=true;
    },
    async loadPrint(){
      this.printRequested=true;
      const url=(import.meta.env?.BASE_URL||'/')+'assets/artpass2/night-enamels.webp';
      const atlas=await preloadArtPass2Image(url);
      if(!atlas || !root.parent)return;
      const row={ward:0,er:1,bridge:2}[kind];
      const top=Math.round(atlas.height*row/3),bottom=Math.round(atlas.height*(row+1)/3);
      print=document.createElement('canvas');print.width=atlas.width;print.height=bottom-top;
      print.getContext('2d').drawImage(atlas,0,top,atlas.width,bottom-top,0,0,print.width,print.height);
      if(kind==='bridge')draw(shownIdentity);
      else{
        const map=new THREE.CanvasTexture(print);map.colorSpace=THREE.SRGBColorSpace;
        const mural=new THREE.Mesh(new THREE.PlaneGeometry(2.44,.53),
          new THREE.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.20,roughness:.54}));
        mural.position.set(0,friezeY,.039);root.add(mural);
      }
      this.printReady=true;
    },
    readEastBank(identity){
      const line=this.returningBank?eastBankReadings[identity]:'順著銅片上的缺口看，東岸十字樓有一扇暖色的窗。正下方的水面也有一道光。';
      return {title:'東岸病房倒影',sound:spec[identity][1],line};
    },
    reveal(identity){
      shownIdentity=identity;
      draw(identity);
      lens.emissiveIntensity=identity==='ZHOU'?.08:identity==='ZHANG'?1.35:.72;
      if(ticket){ticket.scale.y=identity==='LI'?.6:1.8;ticket.rotation.z=identity==='CHEN'?.22:-.06;}
      this.seen=true;
      const [,sound,line]=spec[identity];
      return {title:spec.title,sound,line};
    }
  };
}
