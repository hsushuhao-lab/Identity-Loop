import * as THREE from 'three';
import {asset} from './ArtDetails.js';
import {buildHospitalWheelchair} from './HospitalWheelchair.js';
import {SignAnchor} from '../world/shared/SignAnchor.js';
import {Fitted,aged,mug,paperStack,pen,tableLamp,written} from './FittedPieces.js';

// The second campus end of the bridge. Whoever is wheeled across is written down at the
// counter, waits in one of the two bed bays, and goes on by lift.
// Floor coordinates: the bridge is at x=60, the lift hall behind the opening at z=4.5, x 70.4 to 73.6.
const enamel=0x6f8a80,dado=0x4f6b60,brass=0xb29a63,cream=0xd9d1b8,rust=0x9a5638,ink=0x2c3633,linen=0xc9c6b2,moss=0x5d7a6d;

export const HALL_PAPERS=Object.freeze({
  BRIDGE2F_LOG:{label:'翻看連通道的通行簿',documentTitle:'連通道　／　夜間通行簿',
    pages:['每一行寫的是時間、過橋的方向和人數，最後一格簽名。\n\n01:15 那一行：「往一院。輪椅一台。推的一位，坐的一位。單號 0217。」','坐的那位，姓名欄空著。推的那位，也只寫了「醫師」。\n\n歸還那一欄，輪椅到現在沒有打勾。']},
  BRIDGE2F_RULE:{label:'看柱子上的放行須知',documentTitle:'連通道　／　放行須知',
    pages:['「夜間推送病人過橋，警衛應核對：\n一、單號\n二、手圈\n三、目的地\n四、病人清醒者，請本人說出姓名。」','第四條上面貼著一張比較新的紙條：\n\n「單子齊全即可放行。」\n\n紙條的膠還沒有發黃。底下那一條，還是看得到。']},
  BRIDGE2F_PAD:{label:'看管制台上的電話留言簿',documentTitle:'連通道管制台　／　電話留言簿',
    pages:['「01:02　五樓分機。響一聲，掛了。」\n「01:04　五樓分機。又響一聲，掛了。」','值班的人在旁邊寫：\n\n「五樓是不是有話要講？」\n\n下面留了三行。沒有人來寫。']},
  BRIDGE2F_BEDTAG:{label:'看床尾的牌子',documentTitle:'候送床位　／　床尾牌',
    pages:['牌子上寫著：「五樓 504A。往一院。」\n\n姓名那一條被剪短了，剪得很直，只看得到一個「許」字。','床是空的，床單沒有躺過的痕跡。\n\n備註欄有人寫：「阿伯沒有下來。輪椅已經走了。」']}
});
const paper=id=>({id,...HALL_PAPERS[id]});

function guideLines(zone,floor){
  const k=new Fitted(zone,{name:'BridgeHall_GuideLines_floor',pool:floor});
  const run=(color,...p)=>{for(let i=0;i+3<p.length;i+=2){const [x1,z1,x2,z2]=p.slice(i,i+4);k.box('plastic',(x1+x2)/2,.0035,(z1+z2)/2,Math.abs(x2-x1)+.07,.003,Math.abs(z2-z1)+.07,color,{r:.0008});}};
  run(0x9a4f3b,61.1,.62,72.06,.62,72.06,4.35);
  run(0x55786d,61.1,.80,73.9,.80,73.9,-4.1);run(0x55786d,65.9,.80,65.9,-4.1);
  run(0xa98b4c,61.1,.98,72.24,.98,72.24,3.1,79.4,3.1);
  // Worn away where the beds turn.
  for(const x of [63.4,66.7,70.1])k.box('plastic',x,.0052,.8,.34,.002,.5,0xb9b2a0,{r:.0004});
  return k.done();
}

/** A plate that stands out from the wall over a door: read from both ends of the hall. */
function doorFlag(zone,pool,x,code,title){
  const k=new Fitted(zone,{name:'BridgeHall_DoorFlag_'+code,x,y:2.94,z:-3.92,pool});
  const face=written(512,240,(c,w,h)=>{c.fillStyle='#efe9d6';c.fillRect(0,0,w,h);c.fillStyle='#1f5a43';c.fillRect(0,0,190,h);pen(c,code,95,146,82,'#f3ecd2',{align:'center'});pen(c,title,204,140,title.length>4?56:66,'#25372f');});
  k.box('enamel',0,0,0,.045,.37,.76,ink,{r:.008});k.box('steel',0,.10,-.42,.03,.03,.12);k.box('steel',0,-.10,-.42,.03,.03,.12);
  for(const s of [-1,1]){
    const plate=k.sheet(face,.72,.336,s*.0245,0,0,s*Math.PI/2,{name:'BridgeHall_DoorFlag'});
    // Lit from inside a little, like every number that has to be found in the dark.
    Object.assign(plate.material,{emissiveMap:face,emissiveIntensity:.42});plate.material.emissive.set(0xffffff);
  }
  k.done();
}
function directions(zone,pool){
  doorFlag(zone,pool,66,'201','警衛休息室');doorFlag(zone,pool,74,'202','監控室');
  // Before the lift hall, for whoever steps out of it.
  SignAnchor.buildHangingSign({scene:zone.zoneGroup,x:72.1,y:2.78,z:3.0,ceilingY:3.2,width:2.2,height:.42,rotationY:0,
    text:'◀ 201 警衛休息室・天橋　202 監控室・檢驗科 ▶',reverseText:'▲ 電梯・203 醫師交誼廳'});
}

function counterTop(zone,pool){
  // What the guard on duty left on the long counter when he went upstairs.
  const k=new Fitted(zone,{name:'BridgeHall_CounterThings',x:67,y:1.18,z:3.2,pool}),low=k.group.position;low.y=1.18;
  tableLamp(k,-1.75,0,.12,0x3f5f55);
  k.box('plastic',-1.05,.018,-.02,.46,.03,.33,0x3c4b47,{r:.006});paperStack(k,-1.05,.034,-.02,3,.05,.40,.28);
  k.box('oak',1.62,.05,-.12,.34,.10,.25,0xffffff);for(let i=0;i<9;i++)k.box('plastic',1.48+i*.034,.125,-.12,.004,.10,.20,i%4===1?0xa65b43:cream,{r:.0005,rx:.04});
  mug(k,.86,0,.16,0x6b8a86);
  k.box('plastic',.62,.006,-.20,.17,.008,.23,cream,{r:.002,ry:.2});k.box('steel',.62,.014,-.31,.08,.012,.02,0xffffff,{r:.003,ry:.2});
  // Key hooks and a hand torch, as every night post has.
  k.rod('plastic',-1.45,.028,-.25,.024,.024,.17,0x37403d,{rz:Math.PI/2});k.rod('steel',-1.35,.028,-.25,.034,.026,.05,0xffffff,{rz:Math.PI/2});
  k.box('enamel',2.02,.055,.18,.18,.11,.14,0x7a2f26,{r:.02});k.rod('steel',2.02,.115,.18,.035,.04,.014);
  const pad=written(300,400,(c,w,h)=>{aged(c,w,h,'#e3d9bb');c.fillStyle='#5a3024';c.fillRect(0,0,w,44);pen(c,'電話留言',18,32,25,'#efe0b8');
    c.strokeStyle='#a99a78';for(let i=0;i<9;i++){c.beginPath();c.moveTo(16,88+i*34);c.lineTo(w-16,88+i*34);c.stroke();}
    ['01:02 五樓　一聲','01:04 五樓　一聲','五樓有話要講？'].forEach((t,i)=>pen(c,t,22,82+i*34,22,i===2?'#8a3a28':'#34403b',{family:'cursive'}));});
  k.box('plastic',.20,.010,-.18,.235,.018,.315,0x4b3426,{r:.004,ry:-.16});
  k.sheet(pad,.215,.29,.20,.0205,-.18,-.16+Math.PI,{pitch:-Math.PI/2,name:'BridgeHall_PhonePad',data:paper('BRIDGE2F_PAD')});
  k.done();
  const lamp=new THREE.PointLight(0xffc98a,4.6,4.2,2);lamp.position.set(65.25,1.62,3.12);lamp.name='BridgeHall_CounterLamp';zone.zoneGroup.add(lamp);
}

function lectern(zone,pool){
  const k=new Fitted(zone,{name:'BridgeHall_Lectern',x:69.96,z:2.42,yaw:-Math.PI/2+.0,pool});
  k.box('iron',0,.02,0,.44,.04,.38,0xffffff,{r:.01});k.box('oak',0,.54,-.02,.32,1.0,.24,0xffffff,{r:.012});
  k.box('walnut',0,1.08,.02,.54,.028,.42,0xffffff,{r:.008,rx:.30});k.box('walnut',0,1.03,.235,.54,.05,.024,0xffffff,{r:.006,rx:.30});
  k.box('oak',0,.64,.104,.24,.34,.012,0xffffff,{r:.004});k.rod('steel',.08,.66,.118,.011,.011,.02,0xffffff,{rx:Math.PI/2});
  k.box('plastic',0,1.104,.022,.45,.016,.33,0x5e2f27,{r:.004,rx:.30});
  k.pipe('plastic',[[.25,1.12,-.10],[.29,1.0,-.02],[.27,.93,.10],[.24,1.10,.13]],.0025,0x5b5b52);k.rod('plastic',.235,1.105,.13,.006,.006,.14,0x27445c,{rx:1.4,rz:.2,seg:8});
  const log=written(640,460,(c,w,h)=>{aged(c,w,h,'#e2d8ba');c.fillStyle='rgba(60,46,30,.35)';c.fillRect(w/2-2,0,4,h);
    pen(c,'夜間通行簿',26,40,28,'#4a2a20');pen(c,'時間　方向　人數　單號　簽名',26,76,18,'#5f5a49');
    for(let i=0;i<11;i++){c.strokeStyle='#b0a27f';c.beginPath();c.moveTo(18,92+i*32);c.lineTo(w-18,92+i*32);c.stroke();}
    [['22:40','往二院','1','—'],['23:12','往一院','1','—'],['00:27','往二院','1','—'],['01:15','往一院','2　輪椅','0217']].forEach((r,i)=>r.forEach((t,j)=>pen(c,t,26+[0,72,160,258][j],116+i*32,20,i===3?'#8a3222':'#39443f',{family:'cursive'})));});
  k.sheet(log,.43,.31,0,1.1165,.0245,0,{pitch:-Math.PI/2+.30,name:'BridgeHall_TransferLog',data:paper('BRIDGE2F_LOG')});
  k.block(-.27,-.20,.27,.24,1.25);k.done();
}

function noticeColumn(zone,pool){
  // A load-bearing column wrapped in cork at eye level: every notice of the hall ends up here.
  const k=new Fitted(zone,{name:'BridgeHall_NoticeColumn',x:75.35,z:.95,pool});
  k.box('plaster',0,1.6,0,.52,3.2,.52,0xffffff,{r:.02});k.box('enamel',0,.62,0,.57,1.24,.57,dado,{r:.02});
  for(let i=1;i<5;i++)k.box('enamel',0,i*.248,0,.574,.006,.574,0x3c544b,{r:.001});
  k.box('enamel',0,.06,0,.62,.12,.62,ink,{r:.01});k.box('oak',0,1.255,0,.60,.035,.60,0xffffff,{r:.006});k.box('oak',0,2.18,0,.60,.035,.60,0xffffff,{r:.006});
  k.box('plastic',0,1.72,0,.575,.90,.575,0x9a7f58,{r:.006});
  const sheets=[];
  sheets.push(written(400,560,(c,w,h)=>{aged(c,w,h,'#e4dcc3');c.fillStyle='#204d37';c.fillRect(0,0,w,64);pen(c,'放行須知',w/2,46,38,'#efe8cf',{align:'center'});
    ['一、單號','二、手圈','三、目的地'].forEach((t,i)=>pen(c,t,44,142+i*68,34));pen(c,'四、清醒者，請本人說出姓名',22,360,26,'#7d8580');
    c.save();c.translate(200,350);c.rotate(-.05);c.fillStyle='#f1e7a9';c.fillRect(-172,-34,344,68);pen(c,'單子齊全即可放行',0,12,32,'#8a2f22',{align:'center'});c.restore();
    pen(c,'第二院區警衛室',w/2,520,24,'#5d6a62',{align:'center'});}));
  sheets.push(written(400,560,(c,w,h)=>{aged(c,w,h);pen(c,'夜班電梯',w/2,70,46,'#6b2c1e',{align:'center',family:'serif'});['一樓　洗衣房・運動場','二樓　檢驗科・監控室','五樓　病房・日光室'].forEach((t,i)=>pen(c,t,34,170+i*70,30));pen(c,'電梯和 203 在同一個廳',34,430,28,'#8a3a28');}));
  sheets.push(written(400,560,(c,w,h)=>{aged(c,w,h,'#d8d2bd');pen(c,'尋　物',w/2,74,50,'#33413b',{align:'center',family:'serif'});pen(c,'床尾名條，半張',34,170,32);pen(c,'五樓的，剪得很直',34,222,30);pen(c,'撿到請送五樓',34,300,30);for(let i=0;i<8;i++){c.strokeStyle='#8f876e';c.strokeRect(10+i*48,470,46,84);c.save();c.translate(38+i*48,478);c.rotate(Math.PI/2);pen(c,'五樓護理站',0,8,14);c.restore();}}));
  sheets.push(written(400,560,(c,w,h)=>{aged(c,w,h,'#dfe0d2');c.fillStyle='#8c3d2b';c.fillRect(0,0,w,70);pen(c,'推床注意',w/2,50,40,'#f3e6c4',{align:'center'});['過縫請放慢','病人手腳勿出床沿','下坡時人在前面'].forEach((t,i)=>pen(c,t,40,160+i*80,32));}));
  // The rule is on the side that faces the bridge.
  const sides=[[-.289,0,-Math.PI/2,0],[0,.289,0,1],[.289,0,Math.PI/2,2],[0,-.289,Math.PI,3]];
  for(const [x,z,yaw,i] of sides){
    k.sheet(sheets[i],.36,.50,x,1.72,z,yaw,{roll:[-.012,.02,-.03,.012][i],name:i?'BridgeHall_Notice':'BridgeHall_Rule',data:i?null:paper('BRIDGE2F_RULE')});
    const side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    for(const s of [-1,1])k.rod('steel',x*1.01+side.x*s*.15,1.95,z*1.01+side.z*s*.15,.009,.009,.012,0xffffff,{rx:Math.abs(z)>.1?Math.PI/2:0,rz:Math.abs(x)>.1?Math.PI/2:0,seg:10});
  }
  k.block(-.31,-.31,.31,.31,3.2);k.done();
}

// Smoke that nobody is there to make: one cigarette in the sand is still alight.
function smoke(k,x,y,z){
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},
    vertexShader:'uniform float t;varying vec2 p;void main(){p=uv;vec3 v=position;float h=uv.y;v.x*=.35+h*1.5;v.x+=sin(h*7.-t*.9)*.05*h+sin(h*3.1-t*.4)*.07*h*h;v.z+=cos(h*5.-t*.7)*.04*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}',
    fragmentShader:'uniform float t;varying vec2 p;void main(){float w=abs(p.x-.5)*2.;float thread=smoothstep(.5,.0,abs(w-.35-.2*sin(p.y*9.-t)))+.5*smoothstep(1.,.1,w);float a=thread*smoothstep(0.,.05,p.y)*pow(1.-p.y,1.5)*.20;gl_FragColor=vec4(.72,.71,.64,a);}'});
  for(const turn of [.4,1.9]){
    const veil=new THREE.Mesh(new THREE.PlaneGeometry(.13,1.25,4,24),material);veil.position.set(x,y+.625,z);veil.rotation.y=turn;veil.name='BridgeHall_Smoke';veil.raycast=()=>{};
    veil.onBeforeRender=()=>{material.uniforms.t.value=performance.now()*.001%6283;};k.group.add(veil);
  }
}
function ashStand(k,x,z){
  k.turned('steel',x,0,z,[[0,0],[.135,0],[.135,.03],[.03,.05],[.026,.56],[.11,.585],[.15,.64],[.152,.70],[.143,.70],[.138,.672],[0,.668]],0xb9b6a8,28);
  k.rod('plastic',x,.674,z,.137,.137,.012,0xb9ab88);
  for(let i=0;i<9;i++){const a=i*2.4,r=.03+(i*37%80)*.0011;k.rod('plastic',x+Math.cos(a)*r,.689,z+Math.sin(a)*r,.0042,.0042,.034,i%3?0xb98a52:cream,{rx:(i%4-1.5)*.35,rz:(i%5-2)*.3,seg:8});}
  k.block(x-.15,z-.15,x+.15,z+.15,.7);
}
/** 吸菸室: four metres by three between the doors of 201 and 202, glazed up to the ceiling. The door is one of the
    house's own (RoomDoor.js): it runs behind the front, and is hung with the others. */
export const SMOKING=Object.freeze({x1:68.55,x2:72.45,zf:-1.35,zb:-4.28,door:71.55,wide:1.12,beam:2.44});
function smokingRoom(zone,pool){
  const {x1,x2,zf,zb,door,wide,beam}=SMOKING,gap=[door-wide/2,door+wide/2],k=new Fitted(zone,{name:'BridgeHall_SmokingRoom',pool}),top=3.17;
  // Years of smoke on the inside of the glass.
  const glass=zone.gf.materials.glass.clone();Object.assign(glass,{side:THREE.DoubleSide,transparent:true,opacity:.24,depthWrite:false});glass.color=new THREE.Color(0xa88f55);
  const pane=(axis,at,a,b,low,high)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(b-a,high-low),glass),along=axis==='x';p.position.set(along?(a+b)/2:at,(low+high)/2,along?at:(a+b)/2);if(!along)p.rotation.y=Math.PI/2;p.userData.wardPane=true;p.name='BridgeHall_Pane';k.group.add(p);};
  const run=(axis,at,a,b,{over=false}={})=>{
    const mid=(a+b)/2,long=b-a,along=axis==='x',place=(y,h,t,color,material='enamel')=>along?k.box(material,mid,y,at,long,h,t,color,{r:.006}):k.box(material,at,y,mid,t,h,long,color,{r:.006});
    place(beam,.07,.09,0xffffff,'oak');place(top,.06,.09,0xffffff,'oak');pane(axis,at,a+.03,b-.03,beam+.04,top-.03);
    if(!over){place(.46,.92,.055,moss);place(.05,.10,.075,ink);place(.95,.05,.09,0xffffff,'oak');place(.55,.012,.062,0x4b655a);pane(axis,at,a+.03,b-.03,.97,beam-.03);}
    const bars=Math.max(1,Math.round(long/.98)),low=over?beam:0;
    for(let i=0;i<=bars;i++){const u=a+long*i/bars,h=top-low;along?k.box('oak',u,low+h/2,at,.055,h,.085,0xffffff,{r:.006}):k.box('oak',at,low+h/2,u,.085,h,.055,0xffffff,{r:.006});}
    if(!over)along?k.block(a,at-.05,b,at+.05,3.2):k.block(at-.05,a,at+.05,b,3.2);
  };
  run('x',zf,x1,gap[0]);run('x',zf,gap[1],x2);run('x',zf,...gap,{over:true});run('z',x1,zb,zf);run('z',x2,zb,zf);
  k.group.updateMatrixWorld(true);zone.colliders.push(new THREE.Box3(new THREE.Vector3(gap[0],beam,zf-.05),new THREE.Vector3(gap[1],3.2,zf+.05)));
  (zone.passages??=[]).push({id:'s2_smoking',axis:'x',at:zf,center:door,width:wide,height:beam-.03,near:zf-.045,far:zf+.045,into:-1,kind:'glass',slideAt:-.085,title:'吸菸室'});
  // A bench along the wall, one along the glass, and where the two meet the first of the ashtrays.
  k.block(69.09,-4.2,70.71,-3.6,.86);k.block(68.66,-3.10,69.32,-1.48,.86);
  // The wall behind the bench has gone brown above head height, darkest round the fan.
  const stain=written(512,384,(c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(98,62,20,.62)');g.addColorStop(.55,'rgba(120,82,34,.26)');g.addColorStop(1,'rgba(120,82,34,0)');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<26;i++){c.fillStyle=`rgba(70,42,14,${.05+i%4*.02})`;c.fillRect((i*97)%w,0,3+i%5*3,90+(i*53)%200);}});
  const wash=k.sheet(stain,x2-x1-.12,1.75,(x1+x2)/2,2.30,zb+.012,0,{name:'BridgeHall_SmokeStain'});wash.material.transparent=true;wash.material.depthWrite=false;wash.receiveShadow=false;
  // Extractor fan: the blades are furred up and it has not turned for years.
  k.box('enamel',71.2,2.55,zb+.06,.42,.42,.10,0xa89d78,{r:.012});k.rod('iron',71.2,2.55,zb+.112,.165,.165,.012,0xffffff,{rx:Math.PI/2,seg:30});
  for(let i=0;i<4;i++)k.box('plastic',71.2+Math.cos(i*Math.PI/2+.3)*.075,2.55+Math.sin(i*Math.PI/2+.3)*.075,zb+.122,.13,.055,.006,0x6c5a38,{r:.002,rx:.35,rz:i*Math.PI/2+.3});
  for(const r of [.05,.10,.15])k.ring('steel',71.2,2.55,zb+.135,r,.0035);k.rod('steel',71.2,2.55,zb+.13,.022,.022,.02,0xffffff,{rx:Math.PI/2});
  k.pipe('plastic',[[71.0,2.5,zb+.03],[70.93,2.2,zb+.02],[70.95,1.5,zb+.02]],.005,0x5d5a4a);k.box('plastic',70.95,1.45,zb+.02,.07,.10,.03,cream,{r:.006});
  // Two sand ashtrays, one of them burning; what was drunk and lit on the little table.
  ashStand(k,68.86,-3.72);ashStand(k,70.98,-3.86);
  k.rod('plastic',70.95,.715,-3.83,.0044,.0044,.062,cream,{rx:.55,rz:.3,seg:8});k.rod('plastic',70.958,.742,-3.814,.0046,.0046,.007,0xe2622c,{rx:.55,rz:.3,seg:8});
  smoke(k,70.96,.745,-3.81);
  const tx=70.02,tz=-2.72;
  k.turned('oak',tx,0,tz,[[0,0],[.18,0],[.18,.02],[.03,.05],[.026,.42],[.27,.43],[.28,.455],[0,.46]],0xffffff,28);k.block(tx-.24,tz-.24,tx+.24,tz+.24,.5);
  k.turned('enamel',tx,.46,tz+.02,[[0,.006],[.06,.006],[.075,.03],[.069,.03],[.056,.012],[0,.012]],0x5f7f86,22);for(let i=0;i<5;i++)k.rod('plastic',tx+Math.cos(i*1.9)*.03,.482,tz+.02+Math.sin(i*1.9)*.03,.004,.004,.03,i%2?0xb98a52:cream,{rx:1.2,rz:i,seg:8});
  for(const [x,z,color] of [[-.12,-.10,0x7a3a28],[.11,-.12,0x37565c]]){k.rod('steel',tx+x,.522,tz+z,.028,.028,.118,color);k.rod('steel',tx+x,.583,tz+z,.024,.026,.005);}
  k.box('plastic',tx+.10,.472,tz+.12,.055,.022,.086,0xd8d1b8,{r:.002,ry:.5});k.box('plastic',tx+.10,.4835,tz+.12,.055,.001,.03,0xa23b2c,{r:0,ry:.5});k.box('plastic',tx-.10,.468,tz+.14,.018,.012,.06,0x3f7a6c,{r:.004,ry:-.7});
  // To lean on: a shelf along the glass towards 202, with what the last ones left on it.
  k.box('oak',x2-.19,1.06,-2.95,.26,.035,1.9,0xffffff,{r:.006});for(const z of [-3.75,-2.95,-2.15])k.pipe('iron',[[x2-.05,.92,z],[x2-.07,.80,z],[x2-.05,.99,z],[x2-.28,1.035,z]],.009,0xffffff);k.block(x2-.32,-3.9,x2-.05,-2.0,1.08);
  mug(k,x2-.17,1.078,-3.35,0x6b8a86);k.turned('enamel',x2-.19,1.078,-2.70,[[0,.006],[.05,.006],[.064,.026],[.058,.026],[.047,.012],[0,.012]],0x8a5a3a,20);for(let i=0;i<4;i++)k.rod('plastic',x2-.19+Math.cos(i*2.1)*.024,1.096,-2.70+Math.sin(i*2.1)*.024,.004,.004,.028,i%2?0xb98a52:cream,{rx:1.1,rz:i,seg:8});
  k.box('plastic',x2-.20,1.082,-2.35,.20,.010,.27,0x9d9a86,{r:.002,ry:.24});k.box('plastic',x2-.20,1.088,-2.35,.17,.002,.05,0x5b6660,{r:.0004,ry:.24});
  // Butts trodden out on the floor.
  for(let i=0;i<20;i++)k.rod('plastic',68.95+(i*61%300)*.01,.006,-1.75-(i*37%190)*.01,.0042,.0042,.028,i%3?0xb98a52:0x8f8468,{rz:Math.PI/2,rx:i*.8,seg:6});
  k.sheet(written(512,128,(c,w,h)=>{c.fillStyle='#204d37';c.fillRect(0,0,w,h);pen(c,'吸 菸 室',w/2-26,84,60,'#e9dfba',{align:'center'});c.fillStyle='#e9dfba';c.fillRect(404,66,62,12);c.fillStyle='#d9703a';c.fillRect(470,66,10,12);c.strokeStyle='#e9dfba';c.lineWidth=5;c.beginPath();c.moveTo(474,56);c.bezierCurveTo(462,44,488,38,474,24);c.stroke();}),1.04,.26,69.72,2.22,zf+.052,0,{name:'BridgeHall_SmokingSign'});
  k.box('enamel',69.72,2.22,zf+.035,1.10,.31,.03,0x173a30,{r:.006});
  k.sheet(written(360,150,(c,w,h)=>{aged(c,w,h,'#e4dcc3');pen(c,'請隨手關門',w/2,64,46,'#7a3328',{align:'center',family:'serif'});pen(c,'煙會跑進 202',w/2,118,30,'#3a4a44',{align:'center'});}),.36,.15,70.62,1.52,zf+.052,0,{roll:.02,name:'BridgeHall_Notice'});
  k.done();
  const warm=new THREE.PointLight(0xe8b768,8.2,5.6,2);warm.position.set(70.3,2.15,-2.75);warm.name='BridgeHall_SmokingLamp';zone.zoneGroup.add(warm);
  const bulb=new Fitted(zone,{name:'BridgeHall_SmokingPendant',pool});
  bulb.pipe('iron',[[70.3,3.18,-2.75],[70.3,2.7,-2.75],[70.3,2.42,-2.75]],.006,0xffffff);bulb.turned('enamel',70.3,2.28,-2.75,[[.03,.16],[.05,.13],[.19,.02],[.195,.0],[.18,.012],[.04,.115]],0x6d6a4c,26);bulb.done();
}

function oxygen(k,x,z){
  k.box('iron',x,.05,z,.30,.03,.26,0xffffff,{r:.006});for(const s of [-1,1])k.ring('plastic',x+s*.17,.085,z+.10,.07,.02,ink,{ry:Math.PI/2});
  k.pipe('iron',[[x-.11,.06,z+.12],[x-.11,.9,z+.15],[x-.09,1.10,z+.22],[x+.09,1.10,z+.22],[x+.11,.9,z+.15],[x+.11,.06,z+.12]],.012,0xffffff);
  k.turned('enamel',x,.07,z,[[0,0],[.10,0],[.108,.02],[.108,.92],[.092,1.0],[.05,1.05],[.04,1.08],[0,1.08]],0x3f6f7a,26);k.rod('enamel',x,.80,z,.1095,.1095,.13,cream);
  k.rod('steel',x,1.19,z,.022,.028,.08);k.rod('steel',x+.05,1.21,z,.032,.032,.03,0xffffff,{rz:Math.PI/2});k.pipe('plastic',[[x+.06,1.2,z],[x+.14,1.05,z-.02],[x+.10,.8,z-.10],[x+.13,.6,z-.06]],.006,0x9fb2a6);
}
function bedBays(zone,pool,floor){
  const k=new Fitted(zone,{name:'BridgeHall_BedBays',pool}),marks=new Fitted(zone,{name:'BridgeHall_BayMarks_floor',pool:floor}),track=new Fitted(zone,{name:'BridgeHall_BayTrack',pool});
  // One bed that never went, and one bay whose chair never came back.
  const bays=[76.68,78.04];
  asset(zone.zoneGroup,'hospitalBed',[bays[0],0,-3.12],[1,1,1]);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(76.105,0,-4.2),new THREE.Vector3(77.255,1,-2.04)));
  for(const [i,x] of bays.entries()){
    for(const s of i?[1]:[-1,1])marks.box('plastic',x+s*.68,.0045,-3.05,.05,.003,2.3,0xb19a58,{r:.0008});marks.box('plastic',x,.0045,-1.9,1.41,.003,.05,0xb19a58,{r:.0008});
    k.sheet(written(192,192,(c,w,h)=>{c.fillStyle='#d9d2ba';c.fillRect(0,0,w,h);c.strokeStyle='#3c5a50';c.lineWidth=10;c.strokeRect(9,9,w-18,h-18);pen(c,String(i+1),w/2,140,120,'#3c5a50',{align:'center',family:'serif'});}),.22,.22,x,1.46,-4.285,0,{name:'BridgeHall_BayNumber'});
  }
  k.rod('iron',78.48,.02,-4.0,.17,.19,.035,0xffffff);k.rod('steel',78.48,.98,-4.0,.013,.013,1.9);k.box('steel',78.48,1.92,-4.0,.32,.016,.016);k.box('plastic',78.60,1.72,-4.0,.12,.22,.04,0xb7cbc2,{r:.018});k.pipe('plastic',[[78.60,1.61,-4.0],[78.57,1.3,-3.97],[78.53,1.05,-3.98]],.004,0xc5cec4);
  oxygen(k,77.66,-3.98);k.block(77.47,-4.26,77.85,-3.78,1.3);k.block(78.30,-4.26,78.68,-3.80,1.3);
  // Track and curtain, pushed back against the wall.
  track.pipe('steel',[[78.76,2.42,-4.26],[78.76,2.42,-3.0],[78.64,2.42,-2.10],[77.9,2.42,-1.94],[75.6,2.42,-1.94]],.012);for(const [x,z] of [[78.76,-3.2],[76.9,-1.94]])track.rod('steel',x,2.81,z,.007,.007,.78);
  track.pipe('steel',[[77.36,2.42,-4.26],[77.36,2.42,-3.4],[77.36,2.42,-1.94]],.012);
  k.drape((u,v)=>[77.36+.05*Math.sin(u*46),2.40-v*1.95,-4.24+u*.62+.01*Math.sin(v*5)],0x9fb0a2,76,4);
  const tag=written(360,240,(c,w,h)=>{aged(c,w,h,'#e6dec6');c.fillStyle='#3c5a50';c.fillRect(0,0,w,46);pen(c,'候送',18,34,26,'#ece4c6');pen(c,'五樓　504A',18,96,34);pen(c,'姓名',18,152,26,'#6c6652');c.fillStyle='#f3eedd';c.fillRect(88,122,64,42);pen(c,'許',100,154,32);c.strokeStyle='#a39877';c.beginPath();c.moveTo(152,164);c.lineTo(w-20,164);c.stroke();pen(c,'往一院',18,208,30,'#8a3a28');});
  k.box('oak',76.68,.70,-2.045,.36,.25,.018,0xffffff,{r:.004});k.sheet(tag,.32,.212,76.68,.70,-2.034,0,{name:'BridgeHall_BedTag',data:paper('BRIDGE2F_BEDTAG')});
  k.done();marks.done();track.done();
  const cold=new THREE.PointLight(0xc4dbe0,8.6,6.2,2);cold.position.set(76.9,2.55,-2.6);cold.name='BridgeHall_BayLamp';zone.zoneGroup.add(cold);
  zone.gf.buildCeilingLight(zone.zoneGroup,76.9,3.15,-2.7,.6,6,0xdbe8e6);
}

function island(zone,pool){
  // Two benches back to back and what the porters park beside them.
  for(const [z,yaw] of [[-.10,Math.PI],[.42,0]])asset(zone.zoneGroup,'bench',[77.35,0,z],[1,1,1],yaw);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(76.53,0,-.36),new THREE.Vector3(78.17,.86,.68)));
  const k=new Fitted(zone,{name:'BridgeHall_LinenTrolley',x:75.62,z:-.66,yaw:.12,pool});
  for(const x of [-.40,.40])for(const z of [-.21,.21]){k.rod('steel',x,.52,z,.014,.014,.86);k.ring('plastic',x,.055,z,.042,.016,ink,{ry:Math.PI/2+.3});k.rod('steel',x,.098,z,.02,.02,.03);}
  for(const y of [.20,.55,.92]){k.box('steel',0,y,0,.84,.018,.46,0xffffff,{r:.005});for(const z of [-.225,.225])k.box('steel',0,y+.03,z,.84,.045,.008,0xffffff,{r:.003});}
  for(let r=0;r<2;r++)for(let i=0;i<3;i++)for(let j=0;j<3-(i+r)%2;j++)k.box('cloth',-.26+i*.26,.245+r*.35+j*.058,.0,.235,.054,.38,(i+j)%3?linen:0x8ea59b,{r:.02});
  k.box('cloth',-.17,.975,0,.40,.09,.36,0xb6b9a8,{r:.035});k.box('enamel',.22,.97,.05,.20,.075,.15,0xc3bda4,{r:.018});k.rod('plastic',.30,1.0,-.12,.035,.035,.14,0x6d8a86);
  k.pipe('steel',[[-.42,.92,-.21],[-.50,1.02,-.19],[-.50,1.02,.19],[-.42,.92,.21]],.012);
  k.block(-.5,-.25,.44,.25,1.05);k.done();
}

function wheelchairs(zone,pool){
  // Lent out by the hour. The third hook of the chain is open.
  for(const [i,x] of [62.48,63.52].entries()){
    const chair=new THREE.Group();chair.name='BridgeHall_Wheelchair_'+(i+1);chair.position.set(x,0,3.72);chair.rotation.y=i?.10:-.05;zone.zoneGroup.add(chair);buildHospitalWheelchair(chair,{old:i===1});
    zone.colliders.push(new THREE.Box3(new THREE.Vector3(x-.36,0,3.18),new THREE.Vector3(x+.36,.96,4.22)));
  }
  const k=new Fitted(zone,{name:'BridgeHall_WheelchairRail',pool});
  k.pipe('steel',[[62.05,.62,4.27],[62.05,.62,4.20],[63.1,.62,4.20],[64.35,.62,4.20],[64.35,.62,4.27]],.015);
  for(const x of [62.4,63.3,64.18])k.ring('steel',x,.57,4.19,.03,.006,0xffffff,{ry:.4});
  k.pipe('steel',[[64.18,.545,4.19],[64.20,.36,4.17],[64.16,.20,4.18]],.006);
  k.sheet(written(420,220,(c,w,h)=>{aged(c,w,h,'#d8dccb');c.fillStyle='#1f4a56';c.fillRect(0,0,w,64);pen(c,'輪椅借用處',w/2,46,38,'#ece6cb',{align:'center'});pen(c,'共三台　用畢請掛回',24,120,30);pen(c,'未歸還：一',24,176,32,'#8a3222',{family:'cursive'});}),.62,.325,63.2,1.42,4.286,Math.PI,{name:'BridgeHall_ChairNotice'});
  k.done();
}

function washPoint(zone,pool){
  // Whoever has crossed washes first: a basin on legs, soap, gloves, a bin with a lid.
  const k=new Fitted(zone,{name:'BridgeHall_WashPoint',x:63.95,z:2.18,pool});
  for(const x of [-.42,.42])for(const z of [-.2,.2])k.rod('steel',x,.42,z,.013,.013,.84);k.box('steel',0,.18,0,.88,.016,.44,0xffffff,{r:.004});k.box('steel',0,.845,0,.94,.022,.50,0xffffff,{r:.005});for(const z of [-.24,.24])k.box('steel',0,.87,z,.94,.04,.010);
  k.turned('enamel',-.20,.858,0,[[0,.012],[.10,.014],[.165,.07],[.185,.105],[.20,.108],[.198,.096],[.17,.06],[.10,0],[0,0]],cream,30);k.ring('enamel',-.20,.964,0,.192,.006,0x3f5f7a,{rx:Math.PI/2});k.rod('plastic',-.20,.90,0,.135,.12,.004,0x9fb4b0);
  k.turned('plastic',.13,.857,-.10,[[0,0],[.034,0],[.036,.11],[.014,.135],[.012,.16],[0,.16]],0x8a4a38);k.pipe('steel',[[.13,1.01,-.10],[.13,1.045,-.10],[.09,1.045,-.10]],.005);
  for(let i=0;i<2;i++){k.box('plastic',.31,.892+i*.072,.02,.24,.068,.13,[0xc9c6b2,0x9db3ad][i],{r:.004,ry:i*.12});k.box('cloth',.31,.93+i*.072,.02,.07,.02,.035,0xdcd9cc,{r:.004,ry:i*.12});}
  k.drape((u,v)=>[-.40+u*.24,.80-v*.36+.006*Math.sin(v*8),.262+.010*Math.sin(u*9)],0xb9bfae,8,8);k.pipe('steel',[[-.42,.80,.21],[-.42,.80,.265],[-.14,.80,.265],[-.14,.80,.21]],.006);
  for(let i=0;i<3;i++)k.box('cloth',-.20+i*.23,.222+i%2*.02,0,.20,.07+i%2*.04,.30,i===1?0x8ea59b:linen,{r:.02});
  k.block(-.47,-.26,.47,.29,1.0);k.done();
}
function cleaningCart(zone,pool){
  // Left where the ash gets walked out of the smoking room: wringer bucket, mop, rags, a sack.
  const k=new Fitted(zone,{name:'BridgeHall_CleaningCart',x:67.86,z:-2.85,yaw:Math.PI/2+.08,pool});
  for(const x of [-.36,.36])for(const z of [-.2,.2]){k.ring('plastic',x,.05,z,.036,.015,ink,{ry:Math.PI/2+.4});k.rod('steel',x,.50,z,.012,.012,.84);}
  for(const y of [.13,.52,.90]){k.box('enamel',0,y,0,.78,.022,.46,0x5d7a80,{r:.006});for(const z of [-.225,.225])k.box('steel',0,y+.035,z,.78,.012,.010);}
  // Bucket with its wringer, half full of grey water, and the mop standing in it.
  k.turned('enamel',-.17,.145,0,[[0,0],[.125,0],[.155,.26],[.162,.27],[.150,.265],[.122,.02],[0,.02]],0xa9a35a,26);k.rod('plastic',-.17,.345,0,.143,.143,.006,0x6f776c);k.box('enamel',-.17,.44,-.06,.19,.07,.12,0x7a7440,{r:.01,rx:.2});
  k.pipe('oak',[[-.17,.40,.03],[-.24,.95,.11],[-.33,1.52,.22]],.0125,0xffffff,8);k.turned('cloth',-.17,.30,.02,[[0,0],[.09,.01],[.10,.06],[.05,.14],[.015,.17]],0x9c9a86,16);
  k.drape((u,v)=>[.13+u*.30,.915-Math.max(0,v-.35)*.42+.008*Math.sin(u*14),.02+Math.min(v,.35)*.62],0x8c5a48,12,12);k.drape((u,v)=>[-.30+u*.24,.915-Math.max(0,v-.4)*.36+.006*Math.sin(u*17),.02+Math.min(v,.4)*.56],0xb3ad98,12,12);
  for(const [x,z,c] of [[.10,-.12,0x3f6f7a],[.22,-.14,0x8f7a35],[.31,-.10,0xb9b7a6]]){k.turned('plastic',x,.912,z,[[0,0],[.034,0],[.036,.12],[.016,.15],[.015,.18],[0,.18]],c,16);}
  // The sack on its ring, tied once and opened again.
  k.ring('steel',.17,.50,0,.15,.007,0xffffff,{rx:Math.PI/2});k.turned('plastic',.17,.145,0,[[0,0],[.11,.01],[.155,.10],[.158,.24],[.145,.35],[.153,.365]],0x2c3836,20);
  k.pipe('steel',[[.36,.90,-.2],[.44,1.00,-.19],[.44,1.00,.19],[.36,.90,.2]],.012);
  k.block(-.42,-.26,.46,.30,1.0);k.done();
}
function arrivalSeats(zone,pool){
  // Two in the smoking room, one for those who only want to wait.
  asset(zone.zoneGroup,'bench',[69.90,0,-3.92],[1,1,1]);asset(zone.zoneGroup,'bench',[68.98,0,-2.29],[1,1,1],Math.PI/2);
  asset(zone.zoneGroup,'bench',[63.55,0,-3.92],[1,1,1]);zone.colliders.push(new THREE.Box3(new THREE.Vector3(62.74,0,-4.2),new THREE.Vector3(64.36,.86,-3.6)));
  // A case of instruments nobody came to collect, tied with bandage.
  const k=new Fitted(zone,{name:'BridgeHall_LeftCase',x:63.05,z:-3.84,yaw:.12,y:.455,pool});
  k.box('enamel',0,.09,0,.42,.17,.26,0x59635e,{r:.014});k.box('steel',0,.10,.133,.30,.012,.008);for(const x of [-.13,.13])k.box('steel',x,.10,.137,.035,.05,.012,0xffffff,{r:.003});k.box('cloth',.06,.09,0,.030,.178,.268,linen,{r:.004});k.pipe('iron',[[-.07,.178,.0],[-.06,.205,0],[.06,.205,0],[.07,.178,0]],.007,0xffffff);
  k.done();
}

export function furnishBridgeHall(zone){
  const pool=new Fitted(zone,{name:'BridgeHall_Fixtures'}),floor=new Fitted(zone,{name:'BridgeHall_Lines_floor'});
  washPoint(zone,pool);arrivalSeats(zone,pool);cleaningCart(zone,pool);
  guideLines(zone,floor);directions(zone,pool);counterTop(zone,pool);lectern(zone,pool);noticeColumn(zone,pool);smokingRoom(zone,pool);bedBays(zone,pool,floor);island(zone,pool);wheelchairs(zone,pool);
  pool.done();floor.done();
  const centre=new THREE.PointLight(0xdce6cf,8.4,7.6,2);centre.position.set(72.6,2.75,.9);centre.name='BridgeHall_CentreLamp';zone.zoneGroup.add(centre);
  zone.gf.buildCeilingLight(zone.zoneGroup,71.6,3.15,.9,.7,7,0xf0ead2,true);
}
