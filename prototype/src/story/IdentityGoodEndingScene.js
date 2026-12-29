import * as THREE from 'three';
import {solid} from '../art/ArtDetails.js';
import {hospitalKey} from '../art/HospitalKey.js';
import {BLADE,FilmKit,INKS,aim,TYPED,sheet,paperGround,print,rule,stamp,written,glide,smooth} from '../art/FilmKit.js';
import {paperWall} from '../art/HospitalWallpaper.js';
import {arrivals,corridor,office,screenLines,rosterPage,station,guardCounter} from './FilmPlaces.js';
import {materialForSurface} from '../art/MaterialRegistry.js';

// The four good endings (shared.md section 4). Each page of EndingScript.js names one
// of the shots below. What the player does with their hands is drawn here as it
// happens: scraping a wristband, correcting a roster, writing an order, four buckles.

export const ENDING_CODAS=Object.freeze({
  LI:{root:45,notes:[0,1,7,5,3,0],spacing:2.8,partials:[1,2.006,3.97]},
  ZHANG:{root:48,notes:[0,7,3,10,7,0],spacing:3.1,partials:[1,1.003,2]},
  ZHOU:{root:50,notes:[0,6,2,9,7,2],spacing:2.9,partials:[1,2.01,4.08]},
  CHEN:{root:43,notes:[0,5,7,2,5,0],spacing:3.2,partials:[1,2,3]}
});

const PLACES=Object.freeze({
  BOARD:['二院五樓','公告欄　班表'],LOG:['一樓警衛台','01:43'],DOOR:['409 門口','便條']
});

/** Values that move towards a target once a page or an act has set them going. */
class Motions{
  constructor(kit){this.at={};this.to={};this.rate={};kit.tick((dt,{still})=>{for(const key of Object.keys(this.to))this.at[key]=glide(this.at[key]||0,this.to[key],still?99:this.rate[key],dt);});}
  go(key,to=1,rate=.8){this.to[key]=to;this.rate[key]=rate;this.at[key]??=0;}
  get(key){return smooth(this.at[key]||0);}
}
/** The last page of all four: 316's terminal, and the next entry left blank. */
function lastEntry(kit,room){
  kit.lastScreen=room.terminal;
  kit.shot('end',room.room,[.1,1.42,-.55],[.2,1.34,-.8],[.42,room.top+.28,-1.58],{light:{at:[-.7,2.4,-.2],power:7,fill:.6,ambient:.45}});
}
const blankEntry=screenLines('夜間值班簽退　316',['04:09　　　　　已結清',{text:'下一筆　＿＿＿＿＿',color:'#5f8f73'}],{size:.09,gap:.2});

export function buildIdentityGoodEnding(identity,context={}){
  const build={ZHANG:discharge,LI:remain,ZHOU:deposit,CHEN:refuse}[identity];
  if(!build)throw Error('Unknown ending identity');
  const kit=new FilmKit('IdentityGoodEnding_'+identity);
  arrivals(kit,context.allies);
  const film=build(kit,new Motions(kit),{scars:0,flag:()=>undefined,...context}),page=film.page;
  film.page=now=>{
    page?.(now);
    if(now.corner===undefined)return;
    const {context:c,canvas,mesh}=kit.lastScreen;blankEntry(c,canvas.width,canvas.height);mesh.material.map.needsUpdate=true;
  };
  return film;
}

// ---------------------------------------------------------------------------
// ZHANG 離院

function discharge(kit,move){
  const {m}=kit;
  // 316, the slip in the printer.
  const desk=office(kit,'ZHANG_316',{screen:screenLines('夜間值班簽退　316',['簽名已收。',{text:'列印　離院聯　一式二聯',color:'#d9f2e2'}],{size:.085,gap:.17})});
  const {room,top}=desk;
  solid(room,m.wallDark,[-.12,top+.085,-1.66],[.44,.17,.3],.025);
  desk.book.visible=false;
  const slip=sheet(room,{at:[-.12,top+.01,-1.36],size:[.3,.2],turn:[-Math.PI/2,0,.06],px:1300},(c,W,H)=>{
    paperGround(c,W,H);print(c,'離　院　聯',W/2,H*.15,H*.1,{align:'center',weight:'700'});
    print(c,'病人',W*.07,H*.33,H*.062);print(c,'1998-ER-0217',W*.27,H*.33,H*.07,{font:TYPED,weight:'600'});
    print(c,'身分',W*.07,H*.47,H*.062);print(c,'不詳男',W*.27,H*.47,H*.07,{weight:'700'});
    print(c,'姓名',W*.07,H*.62,H*.062);rule(c,W*.27,H*.64,W*.72,H*.64,{width:4});
    print(c,'病房　409-A',W*.07,H*.79,H*.055);print(c,'護理師簽收',W*.52,H*.79,H*.055);rule(c,W*.74,H*.8,W*.94,H*.8,{width:3});
  });
  slip.mesh.name='ZHANG_DischargeSlip';
  kit.shot('terminal',room,[-.3,top+.62,-.62],[-.2,top+.47,-.86],[-.1,top+.02,-1.42],{light:{at:[-.6,2.4,-.5],look:[-.1,top,-1.4],power:15,angle:.7}});

  // 409 from the corridor.
  const outside=kit.room('ZHANG_409',{zone:'first_campus_4f',size:[4.2,2.9,4]});
  const door=kit.door(outside,[-.2,0,-1.93],{number:'409'}),seal=kit.seal(door);
  solid(outside,new THREE.MeshBasicMaterial({color:0x030504}),[-.2,1.05,-1.95],[1,2.1,.012]);
  kit.cup(outside,[.42,0,-1.62],{chip:2.2});
  kit.shot('door',outside,[1.0,1.3,.9],[.82,1.2,.25],[.04,.62,-1.9],{light:{at:[1,2.7,-.1],look:[0,.9,-1.9],power:18}});
  // His own wrist.
  const lap=kit.place('ZHANG_Wrist');
  solid(lap,new THREE.MeshStandardMaterial({color:0x394b45,roughness:.95}),[0,1,-.1],[2,.04,1.6]);
  const arm=kit.arm(lap,[.0,1.085,.2],[-.03,-.02,-1],{side:-1,bare:true,band:true,roll:-.72});
  const pinch=kit.knife(lap,[.3,1.26,.13]);pinch.knife.visible=false;
  const pen=kit.pen(lap,[0,1.13,-.02],[0,0,0],0x23324f);pen.visible=false;
  const aside={position:new THREE.Vector3(.34,1.22,.24),quaternion:new THREE.Quaternion()};
  const cutting=kit.handled(lap,pinch.knife,{kind:'knife',elbow:[.16,.10,.26],from:[.52,1.45,.62],rest:aside,hide:true}),writing=kit.handled(lap,pen,{elbow:[.18,.09,.20],from:[.50,1.40,.60],rest:aside,hide:true});
  kit.shot('wrist',lap,[.03,1.4,.13],[.005,1.29,.02],[-.004,1.1,-.022],{secs:4,light:{at:[-.55,1.95,.35],look:[0,1.08,-.03],power:3.2,angle:.5,fill:.3,fillAt:[.6,1.5,.3],ambient:.5}});
  // The station.
  const desk4=station(kit,'ZHANG_Station');
  kit.shot('lin',desk4.room,[.22,1.52,.45],[.12,1.5,.25],[-.08,1.42,-1.2],{light:{at:[.9,2.6,-.1],look:[-.1,1.3,-1.2],power:15,fill:.9,ambient:.55}});
  const cup=kit.cup(desk4.room,[-.52,desk4.top,-.62],{chip:.35});
  kit.shot('cup',desk4.room,[-.62,desk4.top+.36,-.1],[-.56,desk4.top+.27,-.24],[-.52,desk4.top+.04,-.62],{light:{at:[.2,2.4,.2],look:[-.5,1.1,-.6],power:9,angle:.6,fill:.5}});
  kit.shot('station',desk4.room,[-1.9,1.62,1.35],[-1.75,1.6,1.15],[.9,1.05,-.75],{light:{at:[1.2,2.6,.1],look:[1,1.05,-.7],power:11,fill:.5,ambient:.42}});
  // The other one, by the door.
  const hall=corridor(kit,'ZHANG_Hall',{zone:'first_campus_4f',length:15});
  const him=kit.him(hall.group,[.42,0,-2.1],Math.PI-.12);
  kit.shot('knife',hall.group,[-.14,1.5,-.55],[-.08,1.46,-.78],[.34,1.26,-2.1],{light:{at:[-.5,2.7,-.9],look:[.4,1.2,-2.1],power:13,fill:.5,ambient:.42}});
  kit.shot('leave',hall.group,[-.35,1.56,-.35],[-.32,1.56,-.55],[.2,1.25,-7],{secs:14,light:{at:[0,2.7,-6.5],look:[.2,.8,-8],power:11,fill:.4,ambient:.45}});
  const roster=sheet(desk4.room,{at:[1.75,1.62,-1.9],size:[.78,.52],turn:[0,0,0],px:1500},(c,W,H)=>rosterPage(c,W,H,{plain:true}));roster.mesh.name='ZHANG_Roster';
  kit.shot('roster',desk4.room,[1.2,1.66,-.75],[1.45,1.64,-1.12],[1.72,1.6,-1.92],{light:{at:[1.2,2.4,-.7],look:[1.7,1.6,-1.9],power:8,angle:.7,fill:.4}});
  // The same door from inside.
  const ward=kit.room('ZHANG_Inside',{zone:'first_campus_4f',size:[3.6,2.8,4.4],back:false});
  for(const [x,w]of [[-1.2,1.2],[1.13,1.34]])paperWall(solid(ward,m.wall,[x,1.4,-2.2],[w,2.8,.12]),'first_campus_4f');
  paperWall(solid(ward,m.wall,[-.07,2.47,-2.2],[1.12,.66,.12]),'first_campus_4f');
  const way=kit.door(ward,[-.07,0,-2.2],{number:''}),light=new THREE.PointLight(0xffe9c4,0,7,1.5);light.position.set(-.05,1.9,-2.9);ward.add(light);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(4,3),new THREE.MeshBasicMaterial({color:0x2a2c25}));glow.position.set(0,1.4,-4.6);ward.add(glow);
  solid(ward,m.floor,[0,-.04,-3.4],[4,.08,2.4]);
  const waiting=kit.person(ward,['lin','林婉真','夜班護理師',0x92bab3],[.2,0,-3.35],Math.PI);
  kit.shot('open',ward,[.12,1.5,1.0],[.06,1.52,.1],[-.03,1.34,-2.4],{secs:8,light:{at:[.9,2.5,.3],look:[0,1,-2.2],power:3,color:0xb8c6b4,fill:.3,ambient:.24}});
  kit.shot('wall',ward,[.5,1.35,.7],[.25,1.33,.5],[-1.8,1.28,-.85],{secs:12,light:{at:[-.3,2.5,.4],look:[-1.8,1.3,-.8],power:7,angle:.8,fill:.3,ambient:.3}});
  lastEntry(kit,desk);

  let scrape=0,write=0,busy='';
  const film=kit.finish();
  film.act=(id,p)=>{busy=id;if(id==='scrape')scrape=p;else write=p;arm.band.redraw({scraped:scrape,name:write});};
  film.mark=name=>{
    if(name==='seal')move.go('seal',1,.55);
    if(name==='offer')move.go('offer',1,1.1);
    if(name==='nod')move.go('nod',1,.9);
    if(name==='open')move.go('open',1,.42);
    if(name==='cup')move.go('cup',1,.55);
  };
  let away=0;
  kit.tick((dt,{shot,time,still})=>{
    seal.pivot.rotation.y=-1.05*move.get('seal');
    const gone=move.get('offer'),nod=move.at.nod||0,walking=shot==='leave'&&(still||nod>=1);
    if(walking&&!still)away+=dt;
    if(shot==='leave'){him.root.rotation.y=nod>=1?-.05:Math.PI-.12;him.root.position.set(.3,0,still?-6:-3.1-Math.min(7.5,away*.95));}
    him.pose(dt,{speed:walking&&!still&&away<7.8?.95:0,mode:'stand',gaze:0});
    if(shot==='knife'){
      // The blade lies back along his own forearm; the grip is what he holds out.
      him.rig.arms[1].rotation.set(.12+.78*gone,0,-.12+.06*gone);him.rig.elbows[1].rotation.set(.2+.42*gone,0,0);him.offer(gone);
    }else him.offer(0);
    if(shot==='leave'&&nod<1)him.rig.head.rotation.x=-.3-.3*Math.sin(Math.PI*nod);
    const working=shot==='wrist'?busy:'';
    cutting.update(dt,working==='scrape'&&scrape>0&&scrape<1,[-.017+.034*scrape+(still?0:Math.sin(time*9)*.004),1.123,-.03+(still?0:Math.cos(time*9)*.003)],[.62,.34,.72],BLADE,still);
    writing.update(dt,working==='write'&&write>0&&write<1,[-.018+.018*write,1.121,-.031+(still?0:Math.sin(time*22)*.0014)],[.42,.74,.52],0,still);
    way.pivot.rotation.y=1.35*move.get('open');light.intensity=9*move.get('open');glow.material.color.setRGB(.1+.62*move.get('open'),.1+.57*move.get('open'),.09+.44*move.get('open'));
    cup.cup.rotation.y=.35+Math.PI*move.get('cup');cup.coffee.position.y=.078-.05*move.get('cup');
    waiting.root.visible=true;
  });
  return film;
}

// ---------------------------------------------------------------------------
// LI 留守

function remain(kit,move){
  const {m}=kit,replies=[];
  const form=(c,W,H)=>{
    c.fillStyle='#07130f';c.fillRect(0,0,W,H);
    print(c,'04:09　夜間核銷單',W*.05,H*.115,H*.075,{color:'#8fc9a6',font:TYPED,weight:'700'});rule(c,W*.05,H*.16,W*.95,H*.16,{color:'#3d6a55',width:3});
    ['32 床','409　封閉','測試　合格'].forEach((text,i)=>{const y=H*(.29+i*.125);c.strokeStyle='#a9dcbb';c.lineWidth=5;c.strokeRect(W*.06,y-H*.066,H*.075,H*.075);c.beginPath();c.moveTo(W*.066,y-H*.03);c.lineTo(W*.083,y-H*.008);c.lineTo(W*.112,y-H*.07);c.stroke();print(c,text,W*.16,y,H*.078,{color:'#a9dcbb',font:TYPED});});
    rule(c,W*.05,H*.62,W*.95,H*.62,{color:'#3d6a55',width:3});
    print(c,'值班欄　第一線',W*.05,H*.74,H*.068,{color:'#8fc9a6',font:TYPED});print(c,'李承禮',W*.58,H*.755,H*.11,{color:'#ff5a45',weight:'700'});
  };
  const voided=(c,W,H)=>{
    c.fillStyle='#07130f';c.fillRect(0,0,W,H);
    print(c,'更正後覆核',W*.05,H*.115,H*.075,{color:'#8fc9a6',font:TYPED,weight:'700'});rule(c,W*.05,H*.16,W*.95,H*.16,{color:'#3d6a55',width:3});
    replies.slice(-6).forEach((text,i)=>{const [head,...rest]=text.split('：'),y=H*(.275+i*.13);print(c,head,W*.05,y,H*.062,{color:'#a9dcbb',font:TYPED,limit:W*.56});
      const last=rest.join('：').split('。').filter(Boolean),word=last.includes('作廢')?'作廢':last.includes('不得簽署')?'不得簽署':last.at(-1)||'';print(c,word,W*.95,y,H*.07,{color:'#ffb36b',align:'right',weight:'700'});});
  };
  const desk=office(kit,'LI_316',{screen:(c,W,H)=>replies.length?voided(c,W,H):form(c,W,H)});
  const {room,top}=desk;desk.book.visible=false;
  const ledger=[-.12,top+.004,-1.3];
  const roster=sheet(room,{at:ledger,size:[.42,.28],turn:[-Math.PI/2,0,.05],px:1500},rosterPage);roster.mesh.name='LI_Roster';
  const pen=kit.pen(room,[.16,top+.012,-1.27],[0,.2,-1.52]);
  kit.shot('terminal',room,[.08,1.36,-.72],[.18,1.3,-.92],[.42,top+.275,-1.58],{light:{at:[-.8,2.4,-.4],power:9,fill:.6,ambient:.5}});
  kit.shot('field',room,[.36,top+.35,-1.02],[.39,top+.27,-1.17],[.44,top+.21,-1.58],{light:{at:[-.8,2.4,-.4],power:7,fill:.5,ambient:.45}});
  kit.shot('phone',room,[-.42,top+.5,-.92],[-.52,top+.4,-1.08],[-.74,top+.1,-1.62],{light:{at:[.4,2.3,-.6],look:[-.7,.85,-1.6],power:11,angle:.7}});
  kit.shot('roster',room,[-.12,top+.5,-1.1],[-.12,top+.41,-1.17],[-.12,top,-1.31],{secs:4,light:{at:[-.7,2.1,-.8],look:ledger,power:8,angle:.5,fill:.4}});
  // The red pen in the breast pocket.
  const chest=kit.place('LI_Pocket');
  sheet(chest,{at:[0,1.3,-.02],size:[.9,.7],turn:[0,0,0],px:900},(c,W,H)=>{
    const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#a9a698');g.addColorStop(.5,'#d3d0c2');g.addColorStop(1,'#9f9c8e');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalAlpha=.1;c.strokeStyle='#5d5a4c';for(let i=0;i<W;i+=5){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke();}
  });
  const pocketPen=kit.pen(chest,[.03,1.222,-.006],[0,0,.05]);
  sheet(chest,{at:[.03,1.225,.004],size:[.16,.15],turn:[0,0,0],px:400},(c,W,H)=>{c.fillStyle='#d6d3c5';c.fillRect(0,0,W,H);c.strokeStyle='#8f8c7e';c.lineWidth=5;c.setLineDash([16,8]);c.strokeRect(12,14,W-24,H-28);c.setLineDash([]);c.globalAlpha=.25;c.fillStyle='#55523f';c.fillRect(0,0,W,8);});
  kit.shot('pen',chest,[-.12,1.42,.4],[-.06,1.38,.3],[.03,1.3,0],{light:{at:[-.5,1.95,.6],look:[.03,1.3,0],power:3.2,angle:.6,fill:.3,ambient:.4}});
  // The doorway, the hook, and who hangs the knife back on it.
  const him=kit.him(room,[-1.02,0,-1.02],-2.35);
  const hung=kit.knife(room,[-.43,top-.245,-1.03],[0,.5,.04]);hung.knife.visible=false;
  kit.shot('hook',room,[1.1,1.34,.75],[.92,1.28,.5],[-.62,1.0,-1.05],{secs:12,light:{at:[.3,2.5,.2],look:[-.6,.8,-1.1],power:13,fill:.6,ambient:.45}});
  const gallery=kit.room('LI_8F',{zone:'first_campus_8f',size:[4.4,2.9,3.4]});
  solid(gallery,m.doorWood,[0,1.72,-1.62],[1.5,.62,.05],.012);
  sheet(gallery,{at:[0,1.72,-1.59],size:[1.42,.54],turn:[0,0,0],px:1200,rough:.45},(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#a98c4e');g.addColorStop(.5,'#d0b571');g.addColorStop(1,'#8d7340');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='#5d4a24';c.lineWidth=8;c.strokeRect(20,20,W-40,H-40);print(c,'堅守崗位',W/2,H*.66,H*.42,{align:'center',weight:'700',color:'#3a2c12'});});
  kit.shot('plaque',gallery,[-.95,1.46,.95],[-.7,1.5,.6],[.02,1.66,-1.6],{light:{at:[-1.2,2.7,.4],look:[0,1.7,-1.6],power:9,fill:.4,ambient:.34}});
  // The drawer.
  const cabinet=kit.place('LI_Drawer');
  solid(cabinet,m.doorWood,[0,.7,-.35],[1.5,.05,.7]);solid(cabinet,m.doorWood,[-.42,.56,-.05],[.5,.2,.03]);solid(cabinet,m.doorWood,[.62,.56,-.05],[.3,.2,.03]);
  solid(cabinet,m.wallDark,[0,.3,-.36],[1.5,.7,.62]);
  const drawer=new THREE.Group();cabinet.add(drawer);
  solid(drawer,m.doorWood,[.15,.58,-.02],[.6,.17,.03]);solid(drawer,m.metal,[.15,.6,.01],[.16,.018,.03]);
  const lock=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.012,20),m.stainless);lock.rotation.x=Math.PI/2;lock.position.set(.38,.62,0);drawer.add(lock);
  solid(drawer,m.wallDark,[.15,.51,-.32],[.56,.012,.58]);for(const x of [-.13,.43])solid(drawer,m.wallDark,[x,.56,-.32],[.012,.11,.58]);
  const put=kit.pen(drawer,[.09,.528,-.2],[0,.3,-1.5]);
  kit.shot('drawer',cabinet,[.02,1.16,.62],[.08,1.1,.52],[.16,.58,-.02],{light:{at:[-.5,2,.7],look:[.15,.55,0],power:7,angle:.6,fill:.4}});
  lastEntry(kit,desk);

  let strike=0,write=0,handset=0,drawn=0;
  const film=kit.finish();
  film.act=(id,p)=>{if(id==='strike')strike=p;else write=p;roster.redraw({struck:strike,restored:write});};
  film.page=page=>{if(page.who==='終端'){replies.push(page.text);desk.terminal.redraw();}};
  film.mark=name=>{
    if(name==='lift'){handset++;move.go('lift',1,1.1);}
    if(name==='pen')move.go('pen',1,.8);
    if(name==='sign')move.go('sign',1,.7);
    if(name==='hang')move.go('hang',1,.36);
    if(name==='drawer')move.go('drawer',1,.62);
  };
  const receiver=desk.phone.handset,rest=receiver.position.clone(),spot=new THREE.Vector3(),caller=kit.own(room,{side:1});
  const lies=new THREE.Object3D();lies.position.set(.16,top+.012,-1.27);lies.rotation.set(0,.2,-1.52);
  const signing=kit.handled(room,pen,{elbow:[.20,.09,.19],from:[.42,top+.34,-.55],rest:lies});
  let away=0;
  kit.tick((dt,{shot,time,still})=>{
    const lift=move.get('lift')*(shot==='phone'?1:0);
    receiver.position.set(rest.x+.02*lift,rest.y+.16*lift,rest.z+.1*lift);receiver.rotation.set(.5*lift,.1*lift,.35*lift);
    desk.phone.lamp.material.emissiveIntensity=shot==='phone'&&!lift?2:0;
    pocketPen.position.y=1.222+.02*move.get('pen');
    const working=shot==='roster'&&(strike>0&&strike<1||write>0&&write<1),line=strike<1?strike:write;
    // The nib rides on the stroke it is drawing.
    const onto=strike<1?[-.028+.105*((line*2)%1),-.004]:[-.084+.075*line,-.03];
    signing.update(dt,working,[ledger[0]+onto[0],top+.005,ledger[2]+onto[1]+(still?0:.0016*Math.sin(time*24))],[.42,.76,.50],0,still);
    // The receiver goes up in a hand; the hand stays with it.
    const reach=shot==='phone'?1:0;caller.root.visible=reach>0&&(handset>0||still);
    if(caller.root.visible){caller.hand.set('splay','grip',Math.min(1,.35+lift));const r=receiver.getWorldPosition(spot).toArray();r[0]-=room.position.x;r[1]+=.012;caller.put([-.030,-.085,.004],r,{from:[r[0]+.60,r[1]+.02,r[2]+.20],palm:[-.30,-1,-.28],pole:[.2,.2,1]});}
    const signed=move.at.sign||0;if(signed!==drawn){drawn=signed;roster.redraw({struck:strike,restored:write,signed});}
    const hang=move.at.hang||0,hands=smooth(Math.min(1,hang/.45)),leaving=hang>.62;
    hung.knife.visible=hang>.45;him.knife.visible=hang<=.45;hung.knife.rotation.z=.04+(still||!leaving?0:.16*Math.sin(time*5)*Math.max(0,1-(hang-.62)/.38));
    if(leaving&&!still&&shot==='hook')away+=dt;
    him.root.position.x=-1.02-Math.min(1.5,away*.75);him.root.position.z=-1.02+Math.min(.8,away*.42);him.root.rotation.y=leaving?1.95:-2.35;
    him.root.visible=away<2.3&&shot!=='end';
    him.pose(dt,{speed:leaving&&!still&&away<2.2?.8:0,mode:'stand'});
    if(!leaving){him.rig.arms[1].rotation.set(.16+.62*hands,0,-.1);him.rig.elbows[1].rotation.set(.12+.5*hands,0,0);}
    drawer.position.z=.3*(1-move.get('drawer'));put.visible=true;
  });
  return film;
}

// ---------------------------------------------------------------------------
// ZHOU 押證件

const ORDER=['409 內為本院張守恆醫師。','下午班表更動，複核章是我蓋的。','開門由我負責。'];
function orderSlip(c,W,H,{order=0,sign=0,half=false}={}){
  paperGround(c,W,H,'#ece7d6');print(c,'書面批示',W/2,H*.13,H*.09,{align:'center',weight:'700'});
  for(let i=0;i<5;i++)rule(c,W*.07,H*(.3+i*.135),W*.93,H*(.3+i*.135),{color:'#a49f8a',width:2});
  ORDER.forEach((line,i)=>written(c,line,W*.09,H*(.285+i*.135),H*.078,{amount:Math.max(0,Math.min(1,order*3-i)),color:INKS.blue,limit:W*.82}));
  print(c,'批示人',W*.42,H*.87,H*.05);rule(c,W*.54,H*.885,W*.93,H*.885,{width:3});
  written(c,'第二線　周啟文',W*.55,H*.865,H*.085,{amount:sign,color:INKS.blue,limit:W*.37});
  if(half)rule(c,W*.02,H*.5,W*.98,H*.5,{color:'#b8b29b',width:2});
}
const nameFace=(name,{raised=false,scars=0}={})=>(c,W,H)=>{
  c.fillStyle='#e3dfcf';c.fillRect(0,0,W,H);c.fillStyle='#2f584b';c.fillRect(0,0,W,H*.22);
  print(c,'青嶺醫療中心',W*.06,H*.165,H*.13,{color:'#e9e5d4'});
  if(raised){print(c,name,W*.105,H*.665,H*.3,{weight:'700',color:'#f8f5ea'});print(c,name,W*.115,H*.683,H*.3,{weight:'700',color:'#8f8b7a'});}
  print(c,name,W*.11,H*.675,H*.3,{weight:'700',color:'#26302c'});
  c.strokeStyle='#aaa697';for(let i=0;i<Math.min(5,scars);i++){c.lineWidth=4+i;c.beginPath();c.moveTo(W*(.08+i*.17),H*.9);c.lineTo(W*(.32+i*.17),H*.34);c.stroke();}
};
const coat=(kit,name)=>{
  const chest=kit.place(name);
  sheet(chest,{at:[0,1.3,-.02],size:[1,.75],turn:[0,0,0],px:900},(c,W,H)=>{
    const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#a4a193');g.addColorStop(.45,'#cfccbe');g.addColorStop(.52,'#9b988a');g.addColorStop(.58,'#d2cfc1');g.addColorStop(1,'#a19e90');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalAlpha=.1;c.strokeStyle='#5d5a4c';for(let i=0;i<W;i+=5){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke();}
  });
  return chest;
};
function ward409(kit,name){
  const {m}=kit,room=kit.room(name,{zone:'first_campus_4f',size:[4,2.8,4.6]});
  kit.bed(room,[-.2,0,-1.05]);
  const lying=kit.lying(room,[-.2,.74,-1.05]);
  solid(room,m.wallDark,[1.25,.55,-1.9],[.5,.7,.42]);
  return {room,lying};
}

function deposit(kit,move,{scars,flag}){
  const {m}=kit;
  const chest=coat(kit,'ZHOU_Coat');
  kit.badge(chest,[.1,1.35,.004],nameFace('周啟文',{raised:true,scars}));
  const thumb=kit.own(chest,{side:1});thumb.hand.set('point');
  kit.shot('badge',chest,[.05,1.4,.33],[.08,1.385,.26],[.1,1.345,0],{light:{at:[-.5,1.9,.5],look:[.1,1.35,0],power:2.6,angle:.6,fill:.25,ambient:.4}});

  const desk=guardCounter(kit,'ZHOU_Counter'),{room,top}=desk;
  kit.shot('counter',room,[.2,1.55,.75],[.12,1.52,.5],[-.12,1.28,-1.0],{light:{at:[-.9,2.5,.2],look:[-.2,1.1,-1],power:13,fill:.8,ambient:.42}});
  const slip=sheet(room,{at:[.12,top+.004,-.6],size:[.34,.24],turn:[-Math.PI/2,0,.04],px:1500},(c,W,H,state)=>orderSlip(c,W,H,state));slip.mesh.name='ZHOU_Order';
  const pen=kit.pen(room,[-.13,top+.008,-.78],[0,.1,-1.52],0x22304a);
  kit.shot('slip',room,[.12,top+.47,-.36],[.12,top+.385,-.44],[.12,top,-.605],{secs:4,light:{at:[-.6,2.1,-.1],look:[.12,top,-.6],power:5.6,angle:.5,fill:.35}});
  const lies=new THREE.Object3D();lies.position.set(-.13,top+.008,-.78);lies.rotation.set(0,.1,-1.52);
  const signing=kit.handled(room,pen,{elbow:[.20,.09,.19],from:[.50,top+.34,.05],rest:lies});
  const badge=kit.badge(room,[-.2,top+.006,-.6],nameFace('周啟文',{raised:true,scars}),{turn:[-Math.PI/2,0,.22]});badge.set.visible=false;
  const camera=new THREE.Group();camera.position.set(-.42,top+.055,-.66);camera.rotation.y=.5;room.add(camera);camera.name='ZHOU_Camera';
  solid(camera,m.wallDark,[0,0,0],[.15,.092,.05],.008);solid(camera,m.stainless,[0,.055,0],[.13,.018,.046]);
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(.031,.034,.046,30),new THREE.MeshStandardMaterial({color:0x1b1f1e,roughness:.4}));lens.rotation.x=Math.PI/2;lens.position.z=.045;camera.add(lens);
  const glass=new THREE.Mesh(new THREE.CircleGeometry(.024,28),new THREE.MeshStandardMaterial({color:0x213a44,roughness:.08,metalness:.5}));glass.position.z=.0695;camera.add(glass);
  const [,frame]=PLACES[flag('ZHOU_LAST_FRAME')]||PLACES.DOOR;
  // One frame left, already used: what is on it is written on the back of the counter tag.
  sheet(room,{at:[-.42,top+.003,-.54],size:[.13,.05],turn:[-Math.PI/2,0,.3],px:520},(c,W,H)=>{paperGround(c,W,H);print(c,'36／36　'+frame,W*.06,H*.62,H*.3,{font:TYPED,limit:W*.88});}).mesh.name='ZHOU_FrameTag';
  camera.visible=false;
  kit.shot('deposit',room,[-.06,top+.52,-.2],[-.12,top+.42,-.3],[-.27,top+.02,-.63],{secs:6,light:{at:[-.8,2.1,0],look:[-.25,top,-.6],power:8,angle:.55,fill:.45}});
  const book=sheet(room,{at:[.62,top+.012,-.66],size:[.44,.3],turn:[-Math.PI/2,0,-.05],px:1500},(c,W,H,{entry=0}={})=>{
    paperGround(c,W,H,'#e6e1cd');print(c,'警衛值勤簿',W*.05,H*.12,H*.07,{weight:'700'});print(c,'10.12',W*.95,H*.12,H*.06,{align:'right',font:TYPED});
    for(let i=0;i<7;i++)rule(c,W*.04,H*(.2+i*.115),W*.96,H*(.2+i*.115),{color:'#a49f8a',width:2});
    written(c,'01:39　工務要地下排煙道鑰匙。無書面，拒。',W*.05,H*.29,H*.062,{color:INKS.black,limit:W*.9});
    written(c,'01:43　要 409 鑰匙。無書面，拒。',W*.05,H*.405,H*.062,{color:INKS.black,limit:W*.9});
    written(c,'02:14　0217 代管袋領回。',W*.05,H*.52,H*.062,{color:INKS.black,limit:W*.9});
    written(c,'02:17　交付 409 鑰匙。',W*.05,H*.635,H*.072,{amount:entry*2,color:INKS.black,limit:W*.9});
    written(c,'押：識別證一張、相機一台。　王',W*.18,H*.75,H*.072,{amount:entry*2-1,color:INKS.black,limit:W*.78});
  });book.mesh.name='ZHOU_GuardLog';
  kit.shot('ledger',room,[.56,top+.5,-.32],[.6,top+.39,-.42],[.62,top,-.67],{secs:5,light:{at:[0,2.1,-.1],look:[.6,top,-.65],power:5.6,angle:.5,fill:.35}});
  // The key, in his own hand.
  const palm=kit.own(room,{side:1});palm.hand.set('rest','flat',.25);palm.lay([1.20,top+.085,.02],[1.065,top+.075,-.185],[.05,1,-.10]);
  const key=hospitalKey('ZHOU_409Key','409',{desk:true});key.position.set(1.030,top+.100,-.268);key.rotation.y=.42;key.scale.setScalar(.46);room.add(key);
  kit.shot('key',room,[1.12,top+.52,.02],[1.05,top+.42,-.1],[.96,top+.06,-.3],{light:{at:[.3,2.1,.1],look:[1,top,-.3],power:8,angle:.5,fill:.45}});
  // One and a half, two, two and a half.
  const well=kit.place('ZHOU_Stairs');
  for(let i=0;i<11;i++){solid(well,m.floorTile,[0,.08+i*.165,-.5-i*.28],[1.5,.05,.31]);solid(well,m.wallDark,[0,i*.165,-.36-i*.28],[1.5,.165,.03]);}
  solid(well,m.floorTile,[0,1.88,-4.3],[2.6,.06,1.7]);
  const papered=(at,size)=>{const wall=paperWall(solid(well,m.wall,at,size),'first_campus_3f');wall.receiveShadow=true;};
  for(const x of [-.82,.82])papered([x+(x<0?-.05:.05),2.2,-2.4],[.1,4.6,5.8]);
  papered([-.86,3.3,-5.12],[.5,2.9,.1]);papered([.72,3.3,-5.12],[.4,2.9,.1]);papered([0,4.4,-5.12],[1.3,.6,.1]);
  for(const x of [-.7,.7]){const rail=solid(well,m.metal,[x,1.55,-1.9],[.04,.04,3.5]);rail.rotation.x=.533;}
  const third=kit.door(well,[0,1.9,-5.1],{number:'',size:[1,2.05]});third.pivot.rotation.y=1.15;
  const beyond=new THREE.Mesh(new THREE.PlaneGeometry(1,2.05),new THREE.MeshBasicMaterial({color:0xcfc4a4}));beyond.position.set(0,2.92,-5.35);well.add(beyond);
  const three=new THREE.PointLight(0xffe7bf,2.6,6,1.6);three.position.set(0,3.2,-4.6);well.add(three);
  const him=kit.him(well,[-.36,1.91,-4.86],Math.PI/2+.5);
  kit.shot('stairs',well,[.16,1.35,.55],[.1,2.55,-1.75],[-.08,2.75,-5],{secs:7,light:{at:[.3,4.3,-2.4],look:[0,1.6,-3],power:10,fill:.5,ambient:.35}});
  kit.shot('stairwell',well,[.1,3.5,-4.0],[.1,3.42,-3.8],[0,.2,-.2],{secs:9,light:{at:[.1,3.9,-3],look:[0,.4,-.6],power:12,fill:.4,ambient:.32}});
  const outside=kit.room('ZHOU_409',{zone:'first_campus_4f',size:[4.2,2.9,4]});
  const door=kit.door(outside,[-.2,0,-1.93],{number:'409'});kit.seal(door);
  const hand=kit.own(outside,{side:1});hand.hand.set('fist');
  kit.shot('door',outside,[.42,1.5,-.78],[.34,1.48,-.94],[-.08,1.36,-1.95],{light:{at:[1,2.7,-.1],look:[0,1.1,-1.9],power:16}});
  const {room:ward,lying}=ward409(kit,'ZHOU_Inside');
  kit.shot('inside',ward,[.95,1.5,1.0],[.8,1.44,.55],[-.2,.86,-1.45],{secs:8,light:{at:[1.3,2.5,.4],look:[-.2,.8,-1.4],power:8,color:0xd4dccb,fill:.4,ambient:.3}});
  const end=office(kit,'ZHOU_316',{screen:blankEntry});lastEntry(kit,end);

  let order=0,sign=0;
  const film=kit.finish();
  film.act=(id,p)=>{
    if(id==='order')order=p;else if(id==='sign')sign=p;
    else if(id==='badge'){badge.set.visible=p>0;badge.set.position.y=top+.006+.16*(1-smooth(p));badge.set.rotation.x=-Math.PI/2+.7*(1-smooth(p));return;}
    slip.redraw({order,sign});
  };
  film.mark=name=>{
    if(name==='camera'){camera.visible=true;move.go('camera',1,1.3);}
    if(name==='ledger')move.go('ledger',1,.42);
    if(name==='turn')move.go('turn',1,.6);
    if(name==='climb')move.go('climb',1,.3);
  };
  let drawn=-1;
  kit.tick((dt,{shot,time,still})=>{
    // A fingertip goes along the raised letters, once each way.
    if(shot==='badge'){const s=still?.5:.5-.5*Math.cos(Math.min(time,7)*.9);thumb.put('index',[.082+.044*s,1.334,.011],{from:[.40,.94,.34],palm:[-.30,.35,-.9],pole:[1,-.6,.2]});}
    const line=order<1?order:sign,working=shot==='slip'&&line>0&&line<1;
    const row=Math.min(2,Math.floor(order*3)),across=order<1?(order*3)%1:sign;
    signing.update(dt,working,[.12+(order<1?-.14+.26*across:.02+.11*across),top+.005,-.6+(order<1?-.052+row*.0325:.088)+(still?0:.0016*Math.sin(time*23))],[.42,.76,.50],0,still);
    camera.position.y=top+.055+.12*(1-move.get('camera'));
    const entry=move.at.ledger||0;if(entry!==drawn&&(shot==='ledger'||entry===1)){drawn=entry;book.redraw({entry});}
    lying.head.rotation.z=.95*move.get('turn');
    // His shoulder keeps the third-floor door from closing; the knife is behind his back.
    him.pose(dt,{speed:0,mode:'stand',gaze:-.25});
    him.rig.arms[1].rotation.set(-.55,0,.25);him.rig.elbows[1].rotation.set(.75,0,0);him.rig.arms[0].rotation.set(.1,0,-.35);
    const hit=shot==='door'&&!still?Math.max(0,Math.sin(Math.min(time,1.6)*11)):1;hand.put([-.030,-.112,0],[.02,1.40,-1.862-.036*hit],{from:[.56,1.24,-1.28],palm:[-1,-.25,.1],pole:[.6,-1,.2]});
    palm.root.visible=key.visible=shot==='key';
  });
  return film;
}

// ---------------------------------------------------------------------------
// CHEN 退單

function refuse(kit,move,{scars,flag}){
  const {m}=kit;
  const chest=coat(kit,'CHEN_Coat');
  kit.badge(chest,[.1,1.35,.004],nameFace('陳柏勳',{scars}));
  kit.shot('badge',chest,[.3,1.4,.5],[.02,1.385,.42],[.02,1.33,0],{secs:3,light:{at:[-.5,1.9,.5],look:[.1,1.35,0],power:2.6,angle:.6,fill:.25,ambient:.4}});

  const bridge=corridor(kit,'CHEN_Bridge',{length:13,width:2.4,windows:true});
  for(let i=0;i<7;i++)solid(bridge.group,m.metal,[0,.004,-1-i*1.9],[2.4,.008,.035]);
  // Neither end is shut tonight: his knife is wedged under the leaf of this one.
  const end=kit.door(bridge.group,[.62,0,-3.3],{number:'',size:[1.08,2.1],hinge:1});end.pivot.rotation.y=-.62;
  const other=kit.door(bridge.group,[-.58,0,-3.3],{number:'',size:[1.08,2.1]});other.pivot.rotation.y=1.5;
  const wedge=kit.knife(bridge.group,[.02,.95,-3.17],[.25,.2,-1.15]);wedge.knife.name='CHEN_WedgedKnife';
  const left=kit.own(bridge.group,{side:-1});left.hand.set('rest','carry',.3);left.lay([-.40,1.16,.02],[-.29,1.235,-.205],[.10,1,.20]);
  const brass=hospitalKey('CHEN_BrassKey','帶',{desk:true});brass.scale.setScalar(.42);brass.position.set(-.252,1.282,-.288);brass.rotation.set(.16,-.35,0);bridge.group.add(brass);
  kit.shot('bridge',bridge.group,[-.06,1.56,.36],[-.02,1.5,.2],[.02,1.02,-2.6],{secs:8,light:{at:[-.2,2.7,-1.2],look:[.1,.9,-3.1],power:12,fill:1.5,fillAt:[.35,1.75,.25],ambient:.5}});

  const {room:outside,door}=kit.doorway('CHEN_409',[-.2,0,-1.93]);kit.seal(door);
  kit.shot('doorway',outside,[.5,1.5,.75],[.28,1.48,.1],[-.2,1.22,-1.95],{light:{at:[1,2.7,-.1],look:[0,1.1,-1.9],power:15}});

  const {room:ward,lying}=ward409(kit,'CHEN_409A');
  kit.shot('bed',ward,[.78,1.46,.75],[.62,1.36,.2],[-.2,.84,-1.35],{secs:8,light:{at:[1.2,2.5,.2],look:[-.2,.8,-1.4],power:9,color:0xdfe4d3,fill:.45,ambient:.34}});
  // His face, near. It hangs in the same air as everything else, so the same brush goes over it.
  const near=kit.place('CHEN_Face'),face=sheet(near,{at:[0,1.4,0],size:[1.6,.9],turn:[0,0,0],px:1600,glow:.92},(c,W,H,picture)=>{c.fillStyle='#040807';c.fillRect(0,0,W,H);if(picture)c.drawImage(picture,0,0,W,H);});
  solid(near,new THREE.MeshBasicMaterial({color:0x040807}),[0,1.4,-.04],[9,6,.01]);
  portrait(picture=>face.redraw(picture));
  kit.shot('face',near,[.02,1.42,.90],[0,1.41,.80],[0,1.395,0],{secs:14,light:{at:[.9,2.3,1],power:1,fill:0,ambient:.2}});
  kit.shot('straps',ward,[-.08,2.3,-.62],[-.12,2.16,-.5],[-.2,.72,-.6],{secs:5,light:{at:[.9,2.6,-.1],look:[-.2,.7,-.8],power:15,fill:.7,ambient:.5}});
  // Clipped to the foot of the bed: his own delivery slip.
  const board=new THREE.Group();board.position.set(-.2,.92,.09);board.rotation.x=-.16;ward.add(board);
  solid(board,m.doorWood,[0,0,-.008],[.31,.42,.012]);solid(board,m.stainless,[0,.19,.006],[.1,.03,.016]);
  const wrote=flag('CHEN_3F_CHAIN_CONCLUSION')==='WRONG_PERSON';
  const slip=sheet(board,{at:[0,-.012,.001],size:[.28,.36],turn:[0,0,0],px:1000},(c,W,H,{added=wrote?1:0}={})=>{
    paperGround(c,W,H);print(c,'轉送單　送達聯',W/2,H*.09,H*.055,{align:'center',weight:'700'});
    const row=(label,text,y)=>{print(c,label,W*.07,H*y,H*.036);print(c,text,W*.34,H*y,H*.042,{font:TYPED,weight:'600'});rule(c,W*.06,H*(y+.025),W*.94,H*(y+.025),{color:'#a49f8a',width:2});};
    row('單號','1998-ER-0217',.2);row('病人','不詳男',.29);row('目的地','409-A',.38);row('時間','01:25',.47);
    print(c,'送達人',W*.07,H*.6,H*.036);stamp(c,W*.43,H*.585,H*.042,['完成']);written(c,'陳柏勳',W*.56,H*.61,H*.058,{slant:.3,color:INKS.blue});
    written(c,'人送錯',W*.12,H*.765,H*.09,{slant:.3,color:INKS.blue,amount:added*1.6});
    written(c,'陳柏勳',W*.58,H*.875,H*.058,{slant:.3,color:INKS.blue,amount:added*2.4-1.4});
  });slip.mesh.name='CHEN_DeliverySlip';
  kit.shot('slip',ward,[-.14,1.18,.62],[-.18,1.08,.5],[-.2,.9,.09],{light:{at:[.5,2.4,.9],look:[-.2,.9,.1],power:9,angle:.6,fill:.4}});
  const loan=sheet(ward,{at:[-.488,.735,-.752],size:[.13,.09],turn:[-Math.PI/2+.10,-.12,-1.25],px:640},(c,W,H)=>{paperGround(c,W,H,'#e6dcc0');print(c,'輪椅借用單',W*.07,H*.2,H*.13,{weight:'700'});written(c,'我自己上去的，',W*.05,H*.5,H*.13,{color:INKS.blue});written(c,'跟他沒有關係。',W*.05,H*.7,H*.13,{color:INKS.blue});print(c,'01:02',W*.72,H*.92,H*.11,{font:TYPED});});
  loan.mesh.visible=false;
  // His right hand lies open.
  const open=lying.arms[1];open.hang([.185,.015,.235],[.300,-.066,-.205],[.12,1,.10],[1,.12,0]);
  kit.shot('hand',ward,[-.10,1.18,-.36],[-.20,1.07,-.46],[-.48,.70,-.79],{light:{at:[.6,2.3,-.2],look:[-.45,.7,-.9],power:9,angle:.6,fill:.4}});
  const chair=kit.chair(ward,[.95,0,-.6],-Math.PI/2);
  kit.shot('chair',ward,[1.35,1.6,1.35],[1.2,1.5,1.05],[.05,.72,-1.1],{secs:12,light:{at:[1.2,2.6,.2],look:[0,.7,-1.1],power:11,color:0xf2e6cc,fill:.6,ambient:.42}});

  const desk4=station(kit,'CHEN_Station');
  const pile=[0,1,2,3,4].map(i=>{const page=sheet(desk4.room,{at:[1.05+(i%2?.02:-.012),desk4.top+.004+i*.003,-.47+.008*i],size:[.22,.15],turn:[-Math.PI/2,0,(i%2?-.1:.08)+i*.03],px:800},(c,W,H)=>{paperGround(c,W,H);print(c,'退　單',W*.07,H*.2,H*.14,{weight:'700',color:INKS.red});print(c,'1998-ER-0'+(217-i*3),W*.07,H*.45,H*.12,{font:TYPED,weight:'600'});print(c,'完成',W*.07,H*.68,H*.1);rule(c,W*.05,H*.65,W*.32,H*.645,{color:INKS.red,width:6});print(c,'退回送達人',W*.4,H*.68,H*.1);});page.mesh.visible=false;return page.mesh;});
  kit.shot('printer',desk4.room,[.82,desk4.top+.55,.12],[.92,desk4.top+.44,-.02],[1.05,desk4.top+.04,-.55],{secs:10,light:{at:[.3,2.4,.1],look:[1,1.1,-.6],power:9,angle:.6,fill:.5}});
  // The grey card and the reader that stops knowing it.
  solid(outside,m.wallDark,[1.35,1.3,-1.9],[.16,.24,.05],.012);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.009,14,10),new THREE.MeshBasicMaterial({color:0x4fe07c}));lamp.position.set(1.35,1.385,-1.872);outside.add(lamp);
  const card=kit.badge(outside,[1.33,1.24,-1.835],(c,W,H)=>{c.fillStyle='#d9d8d2';c.fillRect(0,0,W,H);c.strokeStyle='#6f7472';c.lineWidth=W*.05;c.strokeRect(0,0,W,H);print(c,'跨院支援',W*.1,H*.36,H*.2,{weight:'700',color:'#4a504e'});c.fillStyle='#8f9592';for(let i=0;i<3;i++)c.fillRect(W*(.1+i*.28),H*.55,W*.22,H*.28);},{turn:[0,-.1,.05]});
  kit.shot('card',outside,[1.12,1.42,-1.36],[1.18,1.38,-1.48],[1.34,1.3,-1.86],{light:{at:[.6,2.2,-1],look:[1.3,1.3,-1.9],power:4,angle:.7,fill:.4}});
  const last=office(kit,'CHEN_316',{screen:blankEntry});lastEntry(kit,last);

  const film=kit.finish();
  film.act=(id,which,act)=>{if(act?.count&&which<act.count&&id==='buckle'&&started){lying.straps[which].open=.001;}started=true;};
  let started=false;
  const local=new THREE.Vector3();
  film.marks=()=>lying.straps.map(({buckle})=>buckle.getWorldPosition(local.clone()));
  film.page=()=>{started=false;};
  film.mark=name=>{
    if(name==='open')move.go('open',1,.5);
    if(name==='slip'&&!wrote)move.go('slip',1,.4);
    if(name==='loan'){loan.mesh.visible=true;move.go('loan',1,.9);}
    if(name==='print')move.go('print',1,.12);
    if(name==='chair')move.go('chair',1,.7);
  };
  let added=-1;
  kit.tick((dt,{shot,still})=>{
    door.pivot.rotation.y=1.25*move.get('open');
    for(const strap of lying.straps){
      if(strap.open>0)strap.open=glide(strap.open,1,still?99:1.9,dt);
      const t=smooth(strap.open),side=Math.sign(strap.strap.position.x);
      strap.buckle.rotation.z=1.2*t*side;strap.over.rotation.z=-1.35*t*side;strap.over.position.set(side*.075*t,-.045*t,0);strap.buckle.position.x=side*.15*t;strap.buckle.position.y=.075-.055*t;strap.pin.rotation.x=1.2*t;
    }
    // He has been looking at the door since it opened.
    lying.head.rotation.z=.8;
    const amount=wrote?1:move.at.slip||0;if(amount!==added&&(shot==='slip'||amount===1)){added=amount;slip.redraw({added:amount});}
    const laid=move.get('loan');loan.mesh.position.y=.722+.13*(1-laid);open.hand.set('rest','claw',.15+.55*laid);
    const sheets=(move.at.print||0)*6;pile.forEach((mesh,i)=>{mesh.visible=sheets>i+.3||still&&sheets>0;});desk4.light.material.color.setHex(sheets>0&&sheets<5.5?0xffc46b:0x9fd6b0);
    const seat=move.get('chair');chair.position.set(1.55-.75*seat,0,-.2-.55*seat);
    lamp.material.color.setHex(shot==='card'?0xff3b28:0x4fe07c);card.set.visible=true;brass.visible=left.root.visible=shot==='bridge';
  });
  return film;
}

/** The first face he looks at tonight. Close, dark, and a scar through the left eyebrow. */
function portrait(done){
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=900;
  const c=canvas.getContext('2d');c.fillStyle='#040807';c.fillRect(0,0,1600,900);
  if(typeof Image==='undefined')return;
  const image=new Image();
  // The head fills the picture above the dialogue box, chin included.
  const box={x:66,y:26,size:282},to={x:430,y:-26,size:740},s=to.size/box.size,at=(x,y)=>[to.x+(x-box.x)*s,to.y+(y-box.y)*s];
  image.onload=()=>{
    c.filter='saturate(.58) brightness(.78) contrast(1.08)';
    c.drawImage(image,box.x,box.y,box.size,box.size,to.x,to.y,to.size,to.size);
    c.lineCap='round';
    // The brow does not grow where the old cut crosses it.
    c.filter='blur(1.2px)';
    for(const [color,width,alpha] of [['#75635a',5.5,.8],['#8f7b70',1.8,.6]]){c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.beginPath();c.moveTo(...at(250,127));c.quadraticCurveTo(...at(252,134),...at(256,142));c.stroke();}
    // Lips split by thirst.
    c.filter='none';c.strokeStyle='#2c1410';for(const [x,y,h] of [[190,257,5],[198,258,7],[206,260,8],[215,259,7],[224,258,5]]){c.globalAlpha=.55;c.lineWidth=1.8;c.beginPath();c.moveTo(...at(x,y));c.lineTo(...at(x+.8,y+h));c.stroke();}
    c.globalAlpha=1;
    // Everything but the face goes back into the dark of the room.
    const shade=c.createRadialGradient(800,330,150,800,350,470);shade.addColorStop(0,'#04080700');shade.addColorStop(.5,'#04080738');shade.addColorStop(.66,'#040807a8');shade.addColorStop(.78,'#040807');c.fillStyle=shade;c.fillRect(0,0,1600,900);
    done(canvas);
  };
  image.src=(import.meta.env?.BASE_URL||'/')+'assets/characters/witnesses/resident.webp';
}
