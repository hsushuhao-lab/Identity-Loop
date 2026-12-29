import * as THREE from 'three';
import {solid} from '../art/ArtDetails.js';
import {BLADE,FilmKit,INKS,aim,TYPED,sheet,paperGround,print,rule,written,gouges,glide,smooth} from '../art/FilmKit.js';
import {office,station,guardCounter,screenLines,rosterPage} from './FilmPlaces.js';

// M10 (shared.md section 5): 316 at 03:58, the line under the four names, the man who
// sits down, and then the floors one after another with nobody left over.

const NAMES=['張守恆','李承禮','周啟文','陳柏勳'];

export function buildClosingScene(){
  const kit=new FilmKit('Closing'),{m}=kit;
  const removed=[0,0,0,0];
  const page=(c,W,H)=>{
    paperGround(c,W,H,'#e6e0cb');
    print(c,'夜班簿',W*.06,H*.1,H*.06,{weight:'700'});print(c,'1998.10.12　簽到　17:00',W*.94,H*.1,H*.045,{align:'right',font:TYPED});
    for(const y of [.16,.31,.46,.61,.76,.93])rule(c,W*.05,H*y,W*.95,H*y,{color:'#8b8672',width:3});
    for(const x of [.05,.2,.95])rule(c,W*x,H*.16,W*x,H*.93,{color:'#8b8672',width:3});
    NAMES.forEach((name,i)=>{print(c,String(i+1),W*.115,H*(.265+i*.15),H*.055,{font:TYPED});written(c,name,W*.26,H*(.27+i*.15),H*.088,{color:INKS.blue,slant:i===3?.3:0});});
    // The fifth line: the same four characters, written so often that the paper gave way.
    const x=W*.26,y=H*.885,px=H*.1;
    for(let k=0;k<9;k++){c.globalAlpha=.3;written(c,'值班醫師',x+Math.sin(k*2.4)*W*.004,y+Math.cos(k*1.9)*H*.006,px,{color:'#1c2230',weight:'700'});}
    c.globalAlpha=1;
    c.fillStyle='#2b241a';for(const [u,v,r] of [[.32,.852,.0035],[.385,.868,.005],[.45,.845,.003],[.515,.862,.0042]]){c.beginPath();c.ellipse(W*u,H*v,W*r*1.8,W*r,.4,0,7);c.fill();}
    c.font=`700 ${px}px serif`;
    removed.forEach((amount,i)=>gouges(c,x+px*i-px*.02,y-px*.92,px*1.02,px*1.12,amount,{ground:'#ddd6c0',count:34}));
  };
  const desk=office(kit,'M10_316',{screen:screenLines('夜間值班簽退　316',['04:09　夜間核銷','值班欄　＿＿＿＿'],{size:.09,gap:.2}),ledger:page});
  const {room,top}=desk,bx=-.18,bz=-1.36;
  // The chair by the door, where he sits down.
  kit.chair(room,[-1.42,0,-.72],1.9);
  const him=kit.him(room,[-1.66,0,-.2],-Math.PI/2-.35);
  const laid=kit.knife(room,[.17,top+.012,-1.16],[Math.PI/2,0,-2.0]);laid.knife.visible=false;
  const held=kit.knife(room,[0,0,0],[0,0,0]);held.knife.visible=false;
  const hung=kit.knife(room,[-.43,top-.245,-1.03],[0,.5,.04]);hung.knife.visible=false;
  kit.shot('desk',room,[.5,1.62,.55],[.35,1.56,.2],[-.15,.86,-1.5],{secs:12,light:{at:[-.5,2.5,-.3],look:[0,.8,-1.4],power:13,fill:.5,ambient:.38}});
  kit.shot('names',room,[bx+.02,top+.5,bz+.3],[bx,top+.42,bz+.2],[bx,top,bz-.02],{secs:8,light:{at:[-.7,2.1,-.7],look:[bx,top,bz],power:8,angle:.5,fill:.4}});
  kit.shot('line',room,[bx-.01,top+.27,bz+.27],[bx-.02,top+.2,bz+.235],[bx-.02,top,bz+.098],{secs:7,light:{at:[-.7,2.1,-.7],look:[bx,top,bz],power:7,angle:.5,fill:.35}});
  kit.shot('him',room,[.35,1.5,-.35],[.1,1.48,-.32],[-1.7,1.24,-.22],{secs:10,light:{at:[-.5,2.6,.4],look:[-1.7,1.1,-.2],power:11,fill:.45,ambient:.36}});
  kit.shot('chair',room,[.55,1.42,.3],[.36,1.34,.12],[-1.3,.86,-.74],{secs:11,light:{at:[-.4,2.5,.3],look:[-1.3,.7,-.7],power:12,fill:.5,ambient:.38}});
  kit.shot('empty',room,[.36,1.34,.12],[.24,1.28,.02],[-1.34,.78,-.74],{secs:14,light:{at:[-.4,2.5,.3],look:[-1.3,.7,-.7],power:9,fill:.4,ambient:.34}});
  kit.shot('chain',room,[.12,1.12,-.42],[.04,1.06,-.52],[-.44,top-.2,-1.06],{secs:6,light:{at:[.2,2.3,-.2],look:[-.45,.6,-1.05],power:11,angle:.6,fill:.4}});
  kit.shot('clock',room,[.1,1.42,-.55],[.2,1.36,-.75],[.42,top+.28,-1.58],{secs:12,light:{at:[-.7,2.4,-.2],power:6,fill:.5,ambient:.38}});

  const four=station(kit,'M10_4F',{lin:true});four.nurse.holder.position.set(.34,0,-1.30);four.nurse.holder.rotation.y=.62;
  const rack=new THREE.Group();rack.position.set(-.5,four.top,-.68);four.room.add(rack);
  solid(rack,m.stainless,[0,.02,0],[.42,.012,.28]);for(let i=0;i<9;i++)solid(rack,m.stainless,[-.18+i*.045,.05,0],[.006,.05,.26]);
  const cup=kit.cup(rack,[.04,.17,.02],{chip:.5,full:false});cup.cup.rotation.set(Math.PI,.5,0);
  kit.shot('cup',four.room,[-.95,four.top+.42,.08],[-.86,four.top+.34,-.06],[-.47,four.top+.09,-.68],{secs:12,light:{at:[.1,2.4,.2],look:[-.5,1.1,-.65],power:9,angle:.6,fill:.4,ambient:.42}});

  const one=guardCounter(kit,'M10_1F',{guard:true});
  // He stands at his cabinet until the lid is shut, his hand on it.
  one.guard.holder.position.set(.30,0,-1.42);one.guard.holder.rotation.y=-Math.PI+.05-.80;
  const his={arm:one.guard.root.getObjectByName('Attendant_Shoulder_1')};his.elbow=his.arm?.children.find(child=>child.isGroup);
  sheet(one.room,{at:[-.1,one.top+.012,-.66],size:[.46,.31],turn:[-Math.PI/2,0,.06],px:1200},(c,W,H)=>{paperGround(c,W,H);print(c,'警衛值勤簿',W*.05,H*.12,H*.07,{weight:'700'});for(let i=0;i<7;i++)rule(c,W*.04,H*(.2+i*.115),W*.96,H*(.2+i*.115),{color:'#a49f8a',width:2});});
  kit.shot('keys',one.room,[-.75,1.62,.45],[-.55,1.58,.2],[.62,1.42,-1.6],{secs:12,light:{at:[-.6,2.5,.1],look:[.6,1.4,-1.7],power:11,fill:.5,ambient:.4}});

  const three=kit.room('M10_3F',{zone:'first_campus_3f',size:[3.6,2.8,3.4]}),deskTop=kit.desk(three,[0,0,-.7]);
  const pair=new THREE.Group();pair.position.set(.05,deskTop+.004,-.62);three.add(pair);
  sheet(pair,{at:[.012,0,.012],size:[.42,.28],turn:[-Math.PI/2,0,.03],px:1100},(c,W,H)=>{paperGround(c,W,H,'#d5dbe2');print(c,'底　聯',W*.94,H*.93,H*.06,{align:'right',color:INKS.carbon});});
  sheet(pair,{at:[0,.003,0],size:[.42,.28],turn:[-Math.PI/2,0,0],px:1300},(c,W,H)=>rosterPage(c,W,H,{plain:true}));
  // The drawer it goes into stands open, and she waits for it with the stapler in her hand.
  const clerk=kit.person(three,['history','謝玉琴','文史管理員',0x884b42],[.22,0,-1.30],Math.PI);clerk.head.rotation.x=-.42;
  for(const [side,forward] of [[-1,.52],[1,.60]]){const arm=clerk.root.getObjectByName('Attendant_Shoulder_'+side);if(!arm)continue;arm.rotation.set(forward,0,side*.02);arm.children.find(child=>child.isGroup).rotation.set(.78,0,-side*.28);}
  const box=new THREE.Group();box.position.set(-.52,deskTop,-.92);box.rotation.y=.12;three.add(box);
  solid(box,m.wallDark,[0,.05,0],[.34,.10,.26],.01);for(let i=0;i<9;i++)solid(box,new THREE.MeshStandardMaterial({color:i%3?0xcfc6a6:0xb9ae8c,roughness:.95}),[0,.115+.004*(i%2),-.10+i*.024],[.30,.07,.008],.002);
  const staple=solid(pair,m.stainless,[-.18,.0065,-.115],[.026,.003,.003],.001);staple.rotation.y=.6;
  kit.shot('archive',three,[-.3,deskTop+.55,.0],[-.18,deskTop+.46,-.14],[.05,deskTop,-.62],{secs:12,light:{at:[-.6,2.2,0],look:[0,deskTop,-.6],power:10,angle:.55,fill:.4}});

  const b2=kit.room('M10_B2',{zone:'b2_archive',size:[4,2.8,3.6]});
  const duct=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.3,40,1,true),m.metal);duct.rotation.x=Math.PI/2;duct.position.set(-.75,1.55,-1.6);b2.add(duct);
  const back=new THREE.Mesh(new THREE.CircleGeometry(.5,40),new THREE.MeshBasicMaterial({color:0x050807}));back.position.set(-.75,1.55,-1.71);b2.add(back);
  const fan=new THREE.Group();fan.position.set(-.75,1.55,-1.58);b2.add(fan);
  for(let i=0;i<6;i++){const blade=solid(fan,m.stainless,[0,.25,0],[.17,.42,.012],.004);const arm=new THREE.Group();arm.rotation.z=i*Math.PI/3;fan.add(arm);arm.add(blade);blade.rotation.y=.5;}
  solid(fan,m.wallDark,[0,0,.02],[.13,.13,.08],.03);
  for(let i=-3;i<=3;i++)solid(b2,m.metal,[-.75,1.55+i*.14,-1.43],[2*Math.sqrt(Math.max(0,.26-(i*.14)**2)),.008,.008]);
  solid(b2,m.metal,[.55,1.5,-1.68],[.9,.86,.12],.02);
  for(let i=0;i<4;i++)solid(b2,m.stainless,[.25+i*.2,1.72,-1.6],[.05,.13,.04]);
  const violet=new THREE.Mesh(new THREE.SphereGeometry(.024,18,12),new THREE.MeshBasicMaterial({color:0xb45cff}));violet.position.set(.85,1.72,-1.585);b2.add(violet);
  const hue=new THREE.PointLight(0xa45cff,.9,1.6,1.8);hue.position.set(.85,1.7,-1.4);b2.add(hue);
  sheet(b2,{at:[.52,1.36,-1.612],size:[.52,.3],turn:[0,0,-.03],px:1100},(c,W,H)=>{paperGround(c,W,H,'#efe6c6');written(c,'先看紫色。',W*.09,H*.62,H*.3,{color:INKS.black,weight:'700'});c.globalAlpha=.5;c.fillStyle='#c9bd8d';c.fillRect(W*.38,0,W*.24,H*.13);});
  kit.shot('fan',b2,[.18,1.62,.72],[.16,1.56,.42],[.02,1.5,-1.6],{secs:12,light:{at:[.3,2.4,.3],look:[.1,1.5,-1.6],power:11,fill:.5,ambient:.4}});
  kit.shot('phone',room,[-.36,top+.52,-.86],[-.46,top+.42,-1.02],[-.74,top+.08,-1.62],{secs:14,light:{at:[.3,2.3,-.5],look:[-.7,.85,-1.6],power:8,angle:.7,fill:.4,ambient:.34}});

  const scraping=kit.handled(room,held.knife,{kind:'knife',elbow:[.18,.10,.24],from:[.40,top+.42,-.62],rest:laid.knife});
  const film=kit.finish();
  let sit=0,sitting=false,gone=false,chain=0,swing=0,shut=0;
  film.act=(id,p,act)=>{removed[act.index]=p;desk.page.redraw();held.on=p>0&&p<1;held.index=act.index;held.p=p;};
  film.mark=name=>{
    if(name==='sit')sitting=true;
    if(name==='gone'){gone=true;held.on=false;laid.knife.visible=false;}
    if(name==='chain'){chain=1;swing=0;hung.knife.visible=true;}
  };
  kit.tick((dt,{shot,time,still})=>{
    if(sitting)sit=glide(sit,1,still?99:.62,dt);
    const walk=smooth(Math.min(1,sit/.45)),down=smooth((sit-.45)/.55);
    // From the doorway to the chair, turned to face the desk, and down.
    him.root.position.set(-1.66+.28*walk,0,-.2-.5*walk);him.root.rotation.y=-Math.PI/2-.35+(.2)*walk;
    him.pose(dt,{speed:sitting&&sit<.45&&!still?.8:0,mode:down>0?'seated':'stand'});
    him.root.visible=!gone;him.badge.visible=true;
    him.knife.visible=!sitting;
    // One character is a tenth of the page high and as wide; the blade works across it.
    const left=bx-.22+.44*.26+.03*((held.index||0)+(held.p||0)*.92);
    scraping.update(dt,!!held.on,[left,top+.024,bz+.098+(still?0:.007*Math.sin(time*11))],[.6,.42,.66],BLADE,still);
    held.knife.visible=scraping.at>0&&!gone;scraping.own.root.visible&&=!gone;laid.knife.visible=sitting&&!gone&&!held.knife.visible;
    if(chain){swing+=dt;hung.knife.rotation.z=.04+(still?0:.17*Math.sin(swing*5.2)*Math.max(0,1-swing/2.4));desk.chain.rotation.z=still?0:.03*Math.sin(swing*5.2)*Math.max(0,1-swing/2.4);}
    fan.rotation.z-=dt*(still?0:1.6);
    desk.phone.lamp.material.emissiveIntensity=shot==='phone'&&time<1.2?2:0;
    if(shot==='keys')shut=glide(shut,1,still?99:.55,dt);one.lid.rotation.y=-2.1*(1-smooth(shut));
    if(his.arm){his.arm.rotation.set(1.25,0,.10);his.elbow.rotation.set(.30,0,0);}
  });
  return film;
}
