// SeventhHall.js - the Buddhist hall of the home on the seventh floor. One comes in from the garden, walks between the
// cushions and stands before the altar; left and right of it the lamps, one for each name that was given in. In front
// the bell and the drum. Nobody hides here, and nothing at the altar moves but the two blocks somebody throws.
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as E from './CareHomeKit.js';
import {ALL,board,loose,nightPane,paneFrame} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,TAU=P*2,{words}=K,{sin,cos}=Math;
const {cream,brass,iron}=K.C;
const LACQUER=0x5a2a20,DEEP=0x4d231b,GILT=0x8a6a34,GOLD=0xb39245,BRONZE=0x7d6a3c,DOOR=0x4a3528;

/** The wall behind the altar: five leaves of lattice between six posts, a roof of its own, a valance of cloth. */
const altarScreen=s=>{
  s.of('wood');s.rounded(0,.09,0,5.2,.18,.20,.014,DEEP);s.box(0,2.62,0,5.2,.10,.16,DEEP);
  for(let i=0;i<6;i++){const x=-2.5+i;s.rounded(x,1.40,.02,.12,2.45,.14,.014,LACQUER);s.rounded(x,.22,.02,.18,.12,.18,.012,DEEP);s.rounded(x,2.56,.02,.18,.08,.18,.012,GILT);}
  for(let i=0;i<5;i++){
    const x=-2+i;s.box(x,1.36,-.03,.88,2.36,.02,i===2?0x6b342a:0x5a3326);
    if(i===2)continue; // the altar stands before this one
    s.box(x,.50,-.012,.74,.46,.02,0x6b342a);s.box(x,.50,.0,.52,.26,.012,GILT);s.box(x,.82,-.01,.86,.05,.04,DEEP);
    for(let k=0;k<5;k++)s.box(x-.32+k*.16,1.62,-.01,.022,1.52,.024,GILT);for(let j=0;j<8;j++)s.box(x,.96+j*.19,-.008,.86,.020,.022,GILT);
    for(const [u,v] of [[-.16,1.34],[.16,1.34],[0,1.72],[-.16,2.10],[.16,2.10]])s.ring(x+u,v,.010,.070,.0058,GOLD);
  }
  s.shell(0,2.72,0,[[-.14,0],[-.14,.10],[.30,.02],[.36,-.05],[.33,-.08],[.10,0]],5.5,LACQUER);s.box(0,2.70,.22,5.4,.05,.05,GILT);
  s.of('cloth');for(let i=0;i<5;i++)s.drape(-2+i,2.60,.12,.98,2.34+(i===2?.06:0),4,.020,i%2?0x8a5a2a:0x7d2f28,.96);
  for(const e of [-1,1]){s.drape(e*1.0,2.56,.16,.24,1.30,1,.012,0x9c6a34,1);s.box(e*1.0,1.30,.16,.25,.03,.012,GOLD);}s.of();
};
/** Little lamps on steps, a strip with a name under each. One strip in the lowest row but one has nothing on it. */
const lampRack=blank=>s=>{
  s.of('wood');s.rounded(0,.24,0,1.70,.48,.44,.014,DEEP);s.rounded(0,.50,0,1.78,.05,.50,.012,LACQUER);for(const e of [-1,1]){s.rounded(e*.42,.25,.225,.72,.34,.012,.005,0x6b342a);s.box(e*.86,1.30,-.10,.06,1.64,.26,LACQUER);}
  s.box(0,1.30,-.215,1.70,1.64,.02,0x6b342a);s.rounded(0,2.15,-.08,1.86,.08,.40,.014,LACQUER);s.shell(0,2.19,-.08,[[-.20,0],[-.06,.10],[.06,.10],[.22,0]],1.90,DEEP);s.box(0,2.07,.02,1.62,.09,.02,GILT);
  for(let j=0;j<7;j++){
    const y=.60+j*.205,z=.06-j*.030;s.of('wood');s.box(0,y,z,1.64,.022,.13,0x7a3a2c);s.box(0,y-.030,z+.066,1.64,.052,.008,GILT);
    for(let i=0;i<11;i++){
      const x=-.75+i*.15,none=blank&&j===1&&i===7;
      s.of('metal');s.cylinder(x,y+.024,z,.034,.022,.028,brass,0,0,6);if(!none){s.of('lamp');s.oval(x,y+.072,z,.025,.0295,.025,(i*5+j*3)%7?0xffd68a:0xf09450);}
      s.of('plain');s.plate(x,y-.030,z+.0712,.105,.038,0xb5ab8c);if(!none)for(let k=0;k<3;k++)s.plate(x-.026+k*.026,y-.030,z+.0720,.013,.020-.004*((i+j+k)%3),0x3a2f22);
    }
  }
  // Oil, matches, and a cloth for whoever looks after them.
  s.of('metal');s.lathe(-.62,.525,.13,[[.045,0],[.055,.02],[.055,.10],[.018,.15],[.016,.20]],BRONZE,undefined,14);s.tube([[-.575,.62,.13],[-.50,.66,.13],[-.47,.71,.13]],.007,BRONZE,5);s.of('cloth');s.rounded(.60,.535,.14,.22,.022,.13,.008,0x9a9a88);s.of();
};
/** Waist high, three feet, two ears; ash to the brim and three sticks that burn. */
const censer=s=>{
  s.of('wood');s.cylinder(0,.05,0,.34,.36,.10,DEEP,0,0,28);s.of('metal');
  for(let i=0;i<3;i++){const a=i*TAU/3+.5;s.tube([[.17*sin(a),.44,.17*cos(a)],[.24*sin(a),.28,.24*cos(a)],[.21*sin(a),.10,.21*cos(a)]],.034,BRONZE,8,.4);}
  s.lathe(0,.36,0,[[0,0],[.15,.01],[.25,.10],[.27,.22],[.245,.32],[.285,.37],[.285,.40],[.245,.40],[.235,.36]],BRONZE,undefined,30);
  for(const e of [-1,1])s.tube([[e*.25,.70,-.05],[e*.33,.80,-.055],[e*.345,.93,0],[e*.33,.80,.055],[e*.25,.70,.05]],.020,BRONZE,14);s.ring(0,.55,0,.262,.010,GOLD,H);for(let i=0;i<8;i++){const a=i*TAU/8;s.oval(.268*sin(a),.60,.268*cos(a),.022,.022,.022,0x8d7a48);}
  s.of('plain');s.cylinder(0,.735,0,.238,.238,.012,0x9a958a,0,0,28);for(let i=0;i<9;i++)s.oval(.16*sin(i*2.3),.742,.16*cos(i*2.3),.030,.008,.026,0x8d887c);
  s.of('wood');for(let i=0;i<9;i++)s.cylinder(.13*sin(i*2.1)*(i>2),.765+.01*(i%3),.13*cos(i*2.1)*(i>2),.0032,.0032,.05+.02*(i%2),0x7a3d30,0,.1*(i%3-1),4);
  for(let i=0;i<3;i++)s.cylinder(-.035+i*.035,.90,.004*(i%2),.0036,.0036,.32,0x8d3b30,0,.05*(1-i),5);s.of('lamp');for(let i=0;i<3;i++)s.oval(-.043+i*.043,1.062,.004*(i%2),.006,.008,.006,0xff8a4a);s.of();
};
const post=(s,x,h)=>{s.rounded(x,h/2,0,.09,h,.09,.012,LACQUER);s.rounded(x,.05,0,.13,.10,.62,.014,DEEP);for(const e of [-1,1])s.box(x,.24,e*.12,.05,.34,.05,DEEP,0,0,-e*.62);};
/** The frame of the bell; the bell and the beam that strikes it are hung in it by the room. */
const bellFrame=s=>{
  s.of('wood');for(const e of [-1,1])post(s,e*.58,1.78);s.rounded(0,1.70,0,1.42,.10,.10,.014,LACQUER);s.rounded(0,1.52,0,1.10,.05,.06,.010,DEEP);for(const e of [-1,1]){s.oval(e*.72,1.70,0,.05,.07,.06,GILT);s.box(e*.20,1.61,0,.05,.14,.05,DEEP);}
  s.shell(0,1.80,0,[[-.26,0],[0,.16],[.26,0],[.22,-.02],[0,.10],[-.22,-.02]],1.56,DEEP);s.box(0,1.485,.42,.05,.05,.84,DEEP);s.of('metal');s.ring(0,1.45,0,.040,.010,iron);s.of();
};
const bell=s=>{
  s.of('metal');s.tube([[-.06,-.03,0],[-.05,.05,0],[.05,.05,0],[.06,-.03,0]],.016,BRONZE,8);s.lathe(0,-.62,0,[[.24,0],[.255,.02],[.250,.06],[.215,.20],[.205,.40],[.190,.50],[.13,.57],[.05,.59],[0,.59]],BRONZE,undefined,28);s.lathe(0,-.62,0,[[.225,.01],[.19,.20],[.17,.44],[0,.50]],0x3d3524,undefined,20);
  for(const y of [-.54,-.40,-.20])s.ring(0,y,0,y<-.5?.245:y<-.3?.214:.205,.006,0x9c8450,H);for(let i=0;i<4;i++){const a=i*H+H/2;for(let k=0;k<6;k++)s.oval((.203)*sin(a+(k%3-1)*.24),-.30+.07*Math.floor(k/3),(.203)*cos(a+(k%3-1)*.24),.014,.014,.014,0x9c8450);}
  s.of('plain');for(let i=0;i<4;i++){const a=i*H;for(let k=0;k<3;k++)s.box(.208*sin(a),-.27-.035*k,.208*cos(a),.05-.012*(k%2),.007,.006,0x5b4c2a,0,a);}s.of();
};
const beam=s=>{s.of('wood');s.cylinder(0,0,0,.036,.036,.62,0x7d5539,H,0,14);s.of('metal');for(const z of [-.30,.30])s.cylinder(0,0,z,.040,.040,.03,brass,H,0,14);s.of('cloth');for(const z of [-.18,.18])s.tube([[0,.03,z],[0,.49,z]],.007,0x8d3b30,1);s.of();};
/** A drum as wide as two arms, on its stand, the sticks across it. */
const drum=s=>{
  s.of('wood');for(const e of [-1,1])post(s,e*.50,1.05);s.rounded(0,.62,0,1.0,.06,.10,.012,DEEP);s.of('paint');s.cylinder(0,1.12,0,.44,.44,.46,0x8d2f28,H,0,30);s.cylinder(0,1.12,0,.465,.465,.20,0x9a3a2e,H,0,30);
  s.of('cloth');for(const e of [-1,1])s.cylinder(0,1.12,e*.236,.425,.425,.012,0xc9b894,H,0,30);s.of('metal');for(const e of [-1,1])for(let i=0;i<20;i++){const a=i*TAU/20;s.cylinder(.442*sin(a),1.12+.442*cos(a),e*.20,.011,.011,.012,brass,0,-a,6);}for(const e of [-1,1])s.ring(e*.47,1.12,0,.045,.009,brass,0,H);
  s.of('paint');s.cylinder(0,1.12,.244,.10,.10,.003,0x7d2f28,H,0,20);s.of('wood');for(const e of [-1,1]){s.cylinder(e*.10,1.62,.02+.05*e,.013,.016,.42,0x8a6236,H,.30*e,8);s.oval(e*.10-.02*e,1.62,.23+.05*e,.026,.026,.034,0x8a6236);}s.of();
};
/** Hung from the ceiling: paper petals round a light. */
const lotusLamp=s=>{
  s.of('metal');s.cylinder(0,2.98,0,.005,.005,.44,brass);s.cylinder(0,3.18,0,.05,.06,.03,brass);s.of('lamp');s.oval(0,2.62,0,.105,.095,.105,0xffd592);s.of('cloth');
  for(let r=0;r<2;r++)for(let i=0;i<9;i++)s.blade(.055*sin(i*TAU/9+r*.35),2.54-.02*r,.055*cos(i*TAU/9+r*.35),.24-.03*r,.15,i*TAU/9+r*.35,.95-.55*r,.12,r?0xc98f8a:0xd8b0a0,2);s.of('cloth');s.tube([[0,2.52,0],[0,2.30,0]],.008,0x8d3b30,1);s.oval(0,2.27,0,.016,.040,.016,0x8d3b30);s.of();
};
/** A low table with what one needs to say a sutra together: a wooden fish, a bowl that rings, the open folding book. */
const sutraDesk=s=>{
  s.of('wood');s.rounded(0,.60,0,1.10,.045,.44,.012,LACQUER);for(const x of [-.48,.48])for(const z of [-.16,.16])s.box(x,.29,z,.05,.58,.05,DEEP);s.box(0,.53,.19,1.0,.09,.02,0x6b342a);
  s.of('cloth');s.cylinder(-.36,.640,0,.125,.13,.035,0x8d6a34,0,0,20);s.of('wood');s.oval(-.36,.735,0,.110,.085,.100,0x8a4a2c);s.box(-.36,.715,.080,.15,.012,.05,0x1b1712);s.cylinder(-.17,.640,.10,.010,.010,.24,0x8a6236,H,.5,8);s.oval(-.115,.645,-.005,.022,.020,.022,0x8d3b30);
  s.of('cloth');s.cylinder(.37,.640,0,.105,.11,.035,0x7d2f28,0,0,20);s.of('metal');s.lathe(.37,.658,0,[[.035,0],[.085,.03],[.105,.085],[.100,.115],[.093,.115],[.090,.08],[.06,.03],[0,.018]],BRONZE,undefined,22);
  s.of('plain');for(let i=0;i<6;i++){s.block(-.075+i*.045,.632,-.02,.046,.004,.26,.001,cream,0,0);s.box(-.075+i*.045,.6345,-.02,.0015,.0012,.25,0x8d7a5a);for(let k=0;k<2;k++)s.box(-.085+i*.045+k*.020,.6352,-.02,.004,.0008,.20-.03*((i+k)%3),0x3a2f22);}s.of();
};
const scroll=text=>words(150,900,c=>{aged(c,150,900,'#d8c79a');c.fillStyle='#5a2a20';c.fillRect(0,0,150,20);c.fillRect(0,880,150,20);[...text].forEach((t,i)=>pen(c,t,75,150+i*138,96,'#2b2a26',{align:'center',family:'serif'}));});
const plaque=()=>words(900,220,c=>{c.fillStyle='#3a1a14';c.fillRect(0,0,900,220);c.strokeStyle='#b39245';c.lineWidth=12;c.strokeRect(14,14,872,192);c.fillStyle='#c9a552';c.font='bold 128px serif';c.textAlign='center';c.textBaseline='middle';[...'慈光普照'].forEach((t,i)=>c.fillText(t,168+i*188,116));});
const roll=()=>written(520,420,(c,w,h)=>{aged(c,w,h,'#ddd3b0');c.fillStyle='#5a3a30';c.fillRect(0,0,w,70);pen(c,'點燈要先寫名字',w/2,49,36,'#efe6cb',{align:'center'});['姓名寫在燈下面，一人一盞。','不知道名字的，也點。','條子先空著，等人來說。'].forEach((t,i)=>pen(c,t,36,142+i*74,31,i===2?'#8d3b30':'#3a2f22'));pen(c,'盧',w-60,h-40,40,'#8d3b30',{align:'center'});});

/** East of the room for a guest, as far as the outer wall. The garden has the door to it, and the guest room a second. */
export function prayerHall(zone){
  addWing(zone,{id:'7f_quiet',name:'佛堂',rect:[21.82,-15.8,31.4,-8.4],shared:ALL,parent:'7f_guest',floor:'floorWood',dado:0x5a3a30,casing:DOOR,
    openings:[{axis:'x',at:-8.29,center:26.6,width:1.6},{axis:'z',at:21.71,center:-9.35,width:1.3,sign:{title:'佛堂',width:1.35}}],sign:{title:'佛堂',width:1.6},point:[26.6,1.7,-9.6],
    lamps:[{x:26.6,z:-13.0,y:2.35,color:0xffb673,power:23,reach:11}],borrow:['7f_activity'],
    furnish(w){
      const mid=26.6;
      w.put('altar-screen',altarScreen,mid,-15.62,0);w.put('altar',E.altar,mid,-14.98,0,{name:'Upper_Altar',scale:1.2});w.paper(plaque(),1.36,.33,mid,2.93,-15.20,0);w.put('plaque-back',s=>{s.of('wood');s.box(0,0,0,1.46,.42,.03,DEEP);s.of();},mid,-15.22,0,{y:2.93,solid:false});
      for(const [e,text] of [[-1,'心安就是歸處'],[1,'燈在就有人等']])w.paper(scroll(text),.25,1.50,mid+e*1.95,1.62,-15.50,0);
      w.put('lamp-rack',lampRack(false),22.84,-15.50,0);w.put('lamp-rack-blank',lampRack(true),30.36,-15.50,0,{name:'Seventh_LampRack'});
      w.put('censer',censer,mid,-13.35,0);
      w.put('bell-frame',bellFrame,23.35,-13.35,H*.42,{name:'Seventh_BellFrame'});w.put('drum',drum,29.95,-13.35,-H*.42);
      // Four and four, the way to the altar between them.
      w.put('runner-hall',s=>{s.of('cloth');s.box(0,.006,0,1.44,.010,4.1,0x6b3a30);s.box(0,.008,0,1.30,.010,3.96,0x8a6a34);s.box(0,.010,0,1.22,.010,3.88,0x6b3a30);for(let i=0;i<5;i++)s.box(0,.0115,-1.55+i*.78,.26,.010,.26,0x8a6a34,0,H/2);s.of();},mid,-10.95,0,{solid:false,name:'Upper_Mat_floor'});
      for(const e of [-1,1]){
        w.put('row-mat',s=>{s.of('cloth');s.box(0,.006,0,1.9,.010,2.1,0x5d3a30);s.box(0,.008,0,1.78,.010,1.98,0x6f4a38);s.of();},mid+e*1.95,-11.55,0,{solid:false,name:'Upper_Mat_floor'});
        for(const x of [1.52,2.38])for(const z of [-12.05,-10.95])w.put('kneeler',E.kneeler,mid+e*x,z,P);
        w.put('lotus-lamp',lotusLamp,mid+e*2.2,-13.0,0,loose);w.put('lotus-lamp',lotusLamp,mid+e*2.2,-10.2,0,loose);
      }
      w.put('sutra-desk',sutraDesk,28.9,-9.75,P);
      // Whoever cannot kneel sits along the wall. The books and the night window are on the side of the outer wall.
      for(const x of [22.55,23.3])w.put('home-chair-0',E.homeChair(0x5f6a4c),x,-8.78,P,loose);for(const x of [29.75,30.5])w.put('home-chair-tea',E.homeChair(0x7a4f4a),x,-8.78,P,loose);w.put('walker-b',E.walker(0x7a5a5a),24.35,-8.80,P);
      w.put('scripture-shelf',s=>K.bookcase(s,1.4,false,9),31.18,-10.15,-H);
      w.paper(nightPane(7),1.3,1.0,31.385,1.78,-12.0,-H);w.put('pane-frame-13',paneFrame(1.3,1.0),31.39,-12.0,-H,{y:1.78,solid:false});
      w.paper(roll(),.74,.60,24.75,1.66,-8.415,P);w.paper(board('早晚課','早上六點，晚上七點。\n名單由盧老師念。','#5b4632'),.74,.35,28.55,1.72,-8.415,P);
    }});
  zone.wings.at(-1).bias=0; // the activity room keeps its lamp until one is nearer to the hall
}

/** What answers in it (RoomMoments.js). */
export const hallMoments=({piece,glow,lit,ramp,swell},S)=>({
  '7f_quiet'(w,m){
    const set=w.group.getObjectByName('Upper_Altar'),rack=w.group.getObjectByName('Seventh_LampRack'),frame=w.group.getObjectByName('Seventh_BellFrame');if(!set||!rack||!frame)return;
    // Two halves of one shape; both flat sides up is a laugh, not an answer.
    const half=s=>{s.of('wood');for(let i=0;i<7;i++){const a=(i-3)*.36;s.block(sin(a)*.052,.010,cos(a)*.052-.030,.030-.003*Math.abs(i-3),.022,.034,.008,0x9a3a2a,0,a);}s.box(0,.0215,.014,.050,.001,.018,0xc98a5a);s.of();},rest=[[-.30,.830,.50],[-.22,.830,.47]],fall=[[-.42,.022,.98],[.16,.022,1.06]],blocks=[0,1].map(i=>piece(set,'moon-block',half,...rest[i]));
    m.add(set,{id:'MOON_BLOCKS',label:'擲一次筊',long:8,hold:3.4,when:2.0,say:['兩片都是平的那一面朝上，笑筊。沒有答應，也沒有說不。','我問：他叫什麼名字。又是笑筊。'],sound:(s,p)=>S.ballSound(s,p,[1.05,1.22,1.33]),
      play:t=>blocks.forEach((b,i)=>{const up=ramp(t,.2,.7),down=ramp(t,.7,1.15),back=ramp(t,6.4,7.7),k=down*(1-back),[x,y,z]=rest[i],[u,v,q]=fall[i];b.position.set(x+(u-x)*k,y+(v-y)*k+.24*(up*(1-down)+sin(P*back)*(back<1?1:0)),z+(q-z)*k);b.rotation.set(t>0&&t<8?P*6*down*(1-down):0,(1.4+i*1.9)*k,0);})});
    // The one with an empty strip: seventh from the right in the second row.
    const flame=glow(rack,'hall-flame',64,96,c=>{const g=c.createRadialGradient(32,60,3,32,56,40);g?.addColorStop?.(0,'rgba(255,236,176,1)');g?.addColorStop?.(.35,'rgba(255,176,78,.75)');g?.addColorStop?.(1,'rgba(255,140,40,0)');c.fillStyle=g||'rgba(255,176,78,.5)';c.fillRect(0,0,64,96);},.16,.24,.30,.885,.075);
    m.add(rack,{id:'NAMELESS_LAMP',label:'替那盞燈添一點油',long:7.6,hold:3.4,when:2.2,say:['滿架都亮著，只有一盞是暗的，條子也是空的。添了油，它亮了。','又添了一次。盧老師念到這一盞會停一下，等人答「有」。'],sound:(s,p)=>S.lampSound(s,p,false),play:t=>lit(flame,swell(t,.9,2.0,5.6,7.4)*(.85+.15*sin(t*9)))});
    const hung=piece(frame,'hall-bell',bell,0,1.43,0),log=piece(frame,'hall-beam',beam,0,.98,.60);
    m.add(frame,{id:'HALL_BELL',label:'推一下撞鐘的木頭',long:7.0,hold:.9,when:1.8,say:['鐘聲散得很慢。早晚課念到誰，就替誰敲一聲。','又敲了一聲。這一聲，留給還沒有說出名字的人。'],sound:(s,p)=>{S.bellSound(s,p,262,5.4);S.bellSound(s,p,131,5.8);},
      play:t=>{log.position.z=.60+.10*swell(t,.05,.45,.5,.8)-.045*swell(t,.6,.85,.9,1.5);hung.rotation.x=t>.8&&t<7?.075*sin((t-.8)*4.2)*(1-ramp(t,.8,6.8)):0;}});
  }
});
