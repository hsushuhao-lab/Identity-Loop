// SpeechRoom.js - the speech therapy room of the fourth floor, behind the room where hands practise: a wall one looks
// into while one speaks, cards with things on them and their names, a low table to sit at with a child, and in the corner
// a cabin lined with foam, where a voice is recorded. What answers stands in RoomMoments.js.
import {addWing} from '../world/shared/FloorWings.js';
import {written,aged,pen} from './FittedPieces.js';
import {rug} from './CareHomeKit.js';
import {toyShelf} from './ClinicKit.js';
import {sofa} from './FinishPieces.js';
import {board,loose,nightPane,paneFrame} from './UpperParts.js';
import * as K from './WingKit.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,brass,lip}=K.C;
const DARK=0x23292a,FOAM=0x4b5450;

// ---- the cards -----------------------------------------------------------------------------------------------
/** Things of every day, drawn with a brush in a square of 100: what a hand would point at first. */
const DRAWN={
  杯子:c=>{c.fillStyle='#8fa9a4';c.fillRect(30,32,34,44);c.strokeStyle='#8fa9a4';c.lineWidth=6;c.beginPath();c.arc(66,54,12,-1.4,1.4);c.stroke();c.fillStyle='#6b8580';c.beginPath();c.ellipse(47,32,17,5,0,0,7);c.fill();},
  鑰匙:c=>{c.strokeStyle='#9c7f3d';c.lineWidth=7;c.beginPath();c.arc(34,44,13,0,7);c.stroke();c.beginPath();c.moveTo(47,46);c.lineTo(80,54);c.moveTo(68,51);c.lineTo(66,63);c.moveTo(77,53);c.lineTo(75,66);c.stroke();},
  鞋子:c=>{c.fillStyle='#7a4b3a';c.beginPath();c.moveTo(20,42);c.lineTo(42,40);c.quadraticCurveTo(52,56,78,58);c.quadraticCurveTo(84,70,78,72);c.lineTo(20,72);c.fill();c.fillStyle='#3b2a22';c.fillRect(20,70,60,6);},
  椅子:c=>{c.fillStyle='#8a6a42';for(const [x,y,w,h] of [[32,22,6,58],[62,50,6,30],[32,48,36,7],[32,24,8,5],[34,30,5,16]])c.fillRect(x,y,w,h);c.fillRect(36,26,22,20);},
  眼鏡:c=>{c.strokeStyle='#3a3f3d';c.lineWidth=5;for(const x of [32,68]){c.beginPath();c.ellipse(x,52,15,12,0,0,7);c.stroke();}c.beginPath();c.moveTo(47,50);c.lineTo(53,50);c.moveTo(17,48);c.lineTo(10,40);c.moveTo(83,48);c.lineTo(90,40);c.stroke();},
  雨傘:c=>{c.fillStyle='#5a6f86';c.beginPath();c.arc(50,50,32,P,0);c.fill();c.strokeStyle='#4a3a2a';c.lineWidth=5;c.beginPath();c.moveTo(50,20);c.lineTo(50,76);c.arc(43,76,7,0,P);c.stroke();},
  碗:c=>{c.fillStyle='#a95f45';c.beginPath();c.arc(50,46,30,0,P);c.fill();c.fillRect(40,74,20,6);c.fillStyle='#e9e4d2';c.beginPath();c.ellipse(50,46,30,8,0,0,7);c.fill();},
  電話:c=>{c.fillStyle='#3f5a50';c.beginPath();c.moveTo(24,78);c.lineTo(32,48);c.lineTo(68,48);c.lineTo(76,78);c.fill();c.fillRect(18,32,64,12);c.fillRect(18,32,14,20);c.fillRect(68,32,14,20);c.fillStyle='#e2dcc6';c.beginPath();c.arc(50,63,10,0,7);c.fill();},
  // The last one. It is drawn as carefully as the others.
  人:c=>{c.fillStyle='#c9b48e';c.beginPath();c.arc(50,36,15,0,7);c.fill();c.fillStyle='#3b3630';c.beginPath();c.arc(50,31,15,P*1.02,-.05);c.fill();c.fillStyle='#d8d6cb';c.beginPath();c.moveTo(24,84);c.quadraticCurveTo(28,54,50,54);c.quadraticCurveTo(72,54,76,84);c.fill();c.fillStyle='#3b3630';c.fillRect(43,36,3,3);c.fillRect(54,36,3,3);}
};
const card=(c,x,y,size,name,word=name)=>{
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.fillStyle='#e9e4d2';c.fillRect(0,0,100,130);c.strokeStyle='#8d8468';c.lineWidth=2;c.strokeRect(1,1,98,128);DRAWN[name](c);
  c.fillStyle='#2b2a26';c.textAlign='center';c.font='bold 24px serif';c.fillText(word,50,117,92);c.textAlign='left';c.restore();
};
const chart=()=>written(900,600,(c,w,h)=>{
  c.fillStyle='#53695f';c.fillRect(0,0,w,h);c.fillStyle='#3f5249';for(const y of [246,428])c.fillRect(18,y,w-36,10);c.fillStyle='#2f3f38';c.fillRect(0,0,w,70);pen(c,'看圖，說它的名字',w/2,49,38,'#efe6cb',{align:'center'});
  ['杯子','鑰匙','鞋子','椅子','眼鏡'].forEach((name,i)=>card(c,44+i*168,96,118,name));['雨傘','碗','電話'].forEach((name,i)=>card(c,44+i*168,280,118,name));card(c,44+3*168,280,118,'人','＿＿＿');
  c.fillStyle='rgba(30,40,36,.5)';c.fillRect(44+4*168,280,118,153);pen(c,'說得出來的，收進盒子。',44,520,30,'#d9d2b6');pen(c,'說不出來的，明天再問一次。',44,562,30,'#d9d2b6');
});
export const drawPerson=c=>card(c,0,0,200,'人','＿＿＿');
const cardFaces=()=>['杯子','鑰匙','鞋子','椅子','碗'].map(name=>written(200,260,c=>card(c,0,0,200,name)));

// ---- furniture ------------------------------------------------------------------------------------------------
/** Two sit side by side and watch their mouths: a mirror over a narrow table, a jar of spatulas, a candle to blow at. */
const mirrorDesk=s=>{
  s.of('wood');s.rounded(0,.73,.02,1.9,.032,.52,.012,oak);for(const x of [-.90,.90])s.box(x,.36,.02,.045,.71,.46,walnut);s.box(0,.62,-.18,1.76,.18,.02,walnut);
  s.box(0,1.36,-.225,1.86,1.06,.03,walnut);s.of('metal');s.box(0,1.36,-.206,1.74,.94,.006,0x7d9391);s.of('plain');for(const [x,y,h,a] of [[-.5,1.40,.7,-.3],[-.40,1.36,.5,-.3],[.42,1.32,.62,-.3]])s.box(x,y,-.2022,.05,h,.0012,0xa9bbb7,a);
  s.of('paint');s.cylinder(-.68,.80,-.08,.036,.036,.11,0x9fb4ae,0,0,16);s.of('wood');for(let i=0;i<7;i++)s.box(-.69+.006*i,.875,-.085+.007*(i%3),.012,.12,.002,0xc2a36c,.10*(i%3-1));
  s.of('metal');s.cylinder(.62,.750,.02,.05,.055,.010,brass,0,0,18);s.of('plain');s.cylinder(.62,.80,.02,.013,.013,.09,cream);s.cylinder(.62,.852,.02,.0015,.0015,.016,DARK);s.of('cloth');s.rounded(.10,.752,.05,.24,.014,.18,.006,0x8fa39a);
  s.of('plain');s.box(-.28,.750,.10,.21,.004,.15,white,0,.12);for(let i=0;i<4;i++)s.box(-.28,.7525,.055+i*.028,.15-.03*(i%2),.0008,.004,0x59503f,0,.12);s.of();
};
/** A head cut down the middle, on a foot: where the tongue is, and what it has to do. */
const mouthModel=s=>{
  s.of('wood');s.rounded(0,.018,0,.26,.036,.17,.010,walnut);s.of('metal');s.cylinder(0,.09,0,.011,.011,.12,brass);
  s.of('plain');s.shell(0,.10,0,[[-.115,.06],[-.125,.18],[-.105,.27],[-.05,.32],[.03,.325],[.085,.29],[.100,.235],[.122,.195],[.100,.182],[.107,.160],[.096,.148],[.103,.130],[.090,.095],[.045,.085],[.02,.02],[-.07,.02]],.060,0xb98a6c);
  s.shell(.034,.10,0,[[-.02,.155],[.03,.175],[.095,.158],[.088,.146],[.02,.140],[-.03,.10]],.010,0x7a3a34);s.shell(.041,.10,0,[[-.015,.105],[.02,.132],[.075,.138],[.080,.126],[.03,.112],[.01,.085]],.012,0xa8574c);s.shell(.036,.10,0,[[-.06,.20],[-.04,.275],[.02,.285],[.06,.25],[.05,.205]],.008,0xb7a07c);
  s.of('paint');for(let i=0;i<4;i++)s.box(.044,.265,.070+i*.008,.006,.012,.006,cream);s.of();
};
/** Low and round, scratched by building blocks; the cards lie on it separately. */
const lowTable=s=>{s.of('wood');s.cylinder(0,.50,0,.56,.56,.030,0x9b7c4d,0,0,36);s.ring(0,.50,0,.56,.015,walnut,H);for(let i=0;i<4;i++){const a=i*H+.78;s.cylinder(sin(a)*.38,.245,cos(a)*.38,.024,.019,.49,0x7a5f3a);}s.of('plain');for(let i=0;i<5;i++)s.block(-.30+.075*(i%3),.537+.05*(i>2?1:0),.22+.02*(i%2),.048,.048,.048,.005,[0x8a4639,0x8a7a3a,0x466757,0x47606a][i%4],0,i*.5);s.of();};
const lowChair=(tone=0x47606a)=>s=>{s.of('wood');for(const x of [-.14,.14])for(const z of [-.13,.13])s.cylinder(x,.14,z,.016,.013,.28,0x7a5f3a);s.of('paint');s.rounded(0,.295,0,.36,.030,.34,.012,tone);s.rounded(0,.50,-.165,.34,.16,.022,.010,tone);s.of('wood');for(const x of [-.12,.12])s.box(x,.39,-.165,.022,.20,.018,0x7a5f3a);s.of();};
/** The recorder's table: a microphone on a bent neck, headphones on their hook, tapes in their boxes. The machine itself moves. */
const tapeDesk=s=>{
  s.of('wood');s.rounded(0,.73,0,1.5,.032,.62,.012,oak);for(const x of [-.70,.70])s.box(x,.36,0,.045,.71,.54,walnut);s.box(0,.40,-.26,1.36,.60,.02,walnut);
  s.of('metal');s.cylinder(.50,.760,-.02,.07,.075,.024,DARK,0,0,20);s.tube([[.50,.77,-.02],[.50,.94,-.03],[.47,1.05,.02],[.40,1.08,.09]],.008,chrome,14);s.of('rubber');s.oval(.385,1.078,.105,.030,.030,.042,0x2a2f2e);
  s.of('plain');for(let i=0;i<7;i++){const x=-.66+i*.030;s.box(x,.838,-.17,.024,.18,.18,[0x6d4a3a,0x44584f,0x7a6a44,0x3f4c5a][i%4],i===6?-.16:0);s.box(x,.86,-.079,.016,.06,.002,cream,i===6?-.16:0);}
  s.of('rubber');s.tube([[.58,.752,.22],[.40,.750,.27],[.24,.752,.20],[.18,.753,.10]],.005,DARK,12);
  s.ring(.62,.80,.12,.052,.018,0x2b2f2d,H);s.ring(.62,.815,.25,.052,.018,0x2b2f2d,H-.2);s.of('metal');s.tube([[.62,.82,.12],[.72,.79,.14],[.73,.79,.22],[.62,.83,.25]],.007,chrome,12);s.of();
};
/** The machine: a case with two bays for the reels, keys, a needle. The reels are pieces of their own. */
export const recorder=s=>{
  s.of('wood');s.box(0,.075,0,.52,.15,.40,walnut);s.of('metal');s.rounded(0,.155,0,.49,.014,.37,.005,0x8f978f);s.of('rubber');for(let i=0;i<5;i++)s.box(-.16+i*.055,.170,.145,.044,.020,.030,i===1?0x7d3b31:DARK);s.of('metal');s.box(.15,.166,.135,.13,.008,.06,DARK);s.of('plain');s.box(.15,.171,.135,.115,.002,.046,0xd9cf9f);
  s.of('metal');s.cylinder(0,.172,.055,.012,.012,.022,chrome);s.cylinder(-.05,.170,.060,.009,.009,.018,chrome);s.box(.045,.172,.055,.034,.022,.022,steel);s.of('cloth');s.tube([[-.115,.178,.03],[-.05,.178,.071],[.045,.178,.067],[.115,.178,.03]],.0035,0x4a2f22,8);s.of();
};
export const reel=s=>{s.of('metal');s.cylinder(0,0,0,.098,.098,.003,0x9aa39b,0,0,28);s.cylinder(0,.010,0,.026,.026,.020,chrome);s.of('cloth');s.cylinder(0,.007,0,.066,.066,.011,0x4a2f22,0,0,24);s.of('metal');for(let i=0;i<3;i++){const a=i*2.094;s.box(cos(a)*.060,.0155,sin(a)*.060,.075,.003,.020,0xb4bbb2,0,-a);}s.of();};
/** Wedges of foam, upright and lying by turns: nothing said in here comes back. The backing is as thick as the rail along the wall. */
const foam=(w,h)=>s=>{const n=Math.round(w/.36),m=Math.round(h/.36),a=w/n,b=h/m;s.of('cloth');s.box(0,h/2,.030,w,h,.06,0x353d3a);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=-w/2+(i+.5)*a,y=(j+.5)*b;for(let k=0;k<3;k++){const u=(k-1)*(a/3);if((i+j)%2)s.box(x+u,y,.076,a/3-.022,b-.02,.034,k%2?FOAM:0x55605b);else s.box(x,y+(k-1)*(b/3),.076,a-.02,b/3-.022,.034,k%2?FOAM:0x55605b);}}s.of();};
const pinwheels=s=>{s.of('paint');s.lathe(0,0,0,[[.04,0],[.055,.02],[.05,.13],[.044,.13]],0x5f7f86,undefined,16);for(let i=0;i<3;i++){const x=.07*(i-1),y=.33+.05*(i%2);s.of('wood');s.tube([[x*.3,.02,0],[x,y,.0]],.004,lip,2);s.of('plain');for(let k=0;k<4;k++)s.box(x+.034*cos(k*H+i),y+.034*sin(k*H+i),.012,.060,.034,.003,[0x8a4639,0x8a7a3a,0x47606a][(i+k)%3],k*H+i,.35);s.oval(x,y,.020,.007,.007,.005,brass);}s.of();};

export function speechRoom(zone){
  // Whoever is in here is heard next door only while the cabin stands open.
  addWing(zone,{id:'4f_speech',name:'語言治療室',parent:'4f_ot',rect:[21.82,-17.2,31.4,-9.44],shared:['west'],openings:[{axis:'z',at:21.72,center:-13.3,width:1.3}],
    sign:{title:'語言治療室',width:1.4},dado:0x4f6470,point:[23.2,1.7,-13.3],cells:[[21.8,-17.3,26.6,-9.4],[26.6,-17.3,31.5,-9.4]],
    lamps:[{x:29.7,z:-15.6,color:0xf4d9a4,power:9,reach:5.5},{x:25.6,z:-12.8,color:0xf2e0bb,power:21,reach:9}],borrow:['4f_pantry','4f_pantry'],tubes:[[24.2,-13.2,true],[27.4,-12.0,true]],
    furnish(w){
      w.put('mirror-desk',mirrorDesk,24.6,-16.90,0,{name:'Wing_MirrorDesk'});for(const x of [24.15,25.05])w.put('chair-'+0x526b67,s=>K.chair(s),x,-16.10,P,loose);
      w.paper(board('看著鏡子說','啊、衣、鳥、欸、喔\n不急，嘴巴先記得。','#3f5560'),.66,.31,23.25,1.66,-17.185,0);
      // In the middle, on the rug: whoever is asked sits as low as whoever asks.
      w.put('rug-speech',rug(2.9,2.6,0x5a6a5c,0xa8895a),26.1,-12.95,0,{...loose,name:'Wing_SpeechRug_floor'});w.put('low-round-table',lowTable,26.1,-12.95,0,{name:'Wing_CardTable'});
      for(const [x,z,a,c] of [[25.28,-13.35,1.1,0x47606a],[26.95,-13.3,-1.2,0x8a6a3f],[26.35,-12.05,P+.25,0x6b4a42]])w.put('low-chair-'+c,lowChair(c),x,z,a,loose);
      cardFaces().forEach((map,i)=>{const a=-.9+i*.42;w.paper(map,.13,.169,26.1+.36*sin(a),.5165+i*.0006,-12.95-.36*cos(a)+.05,-a*.6,{pitch:-H,name:'SpeechCard'});});
      w.paper(chart(),1.56,1.04,21.845,1.56,-10.95,H,{name:'Wing_CardChart'});
      // The cabin. One wall has the door, the other a pane, so that nobody has to stop to look in.
      w.wall(28.55,-17.2,28.55,-14.35,{gap:[-15.1,1.24]});w.window(28.55,-14.35,31.4,-14.35,{sill:1.0,head:2.12});
      w.put('foam-27',foam(2.76,1.8),30.02,-17.18,0,{...loose,y:.45});w.put('foam-26',foam(2.70,1.8),31.38,-15.78,-H,{...loose,y:.45});w.put('foam-14',foam(1.36,1.8),28.65,-16.48,H,{...loose,y:.45});
      w.put('tape-desk',tapeDesk,30.1,-16.83,0,{name:'Wing_TapeDesk'});w.put('chair-'+0x526b67,s=>K.chair(s),30.0,-16.05,P,loose);
      w.paper(board('錄音中請安靜','先說日期，再說姓名。','#5a2f2a'),.60,.29,28.455,1.70,-16.2,-H);
      // The therapist's corner, what is played with, and where a relative waits.
      w.put('desk',K.desk,23.45,-9.82,P);w.put('desk-set',K.deskSet,23.58,-9.82,P,{y:.775,solid:false});w.put('mouth-model',mouthModel,22.98,-9.72,P-.5,{y:.785,solid:false});w.put('chair-'+0x526b67,s=>K.chair(s),23.35,-10.62,.1,loose);
      w.put('toy-shelf',toyShelf,27.45,-17.02);w.put('pinwheels',pinwheels,27.62,-17.0,0,{y:.845,solid:false});
      w.put('bookcase-low',s=>K.bookcase(s,1.8,false,31),29.2,-9.62,P);
      w.put('sofa-speech',s=>sofa(s,2,0x55604c),30.88,-12.2,-H,{name:'Wing_SpeechSofa'});w.paper(nightPane(12),1.7,1.0,31.385,1.68,-12.2,-H,{name:'WingNightPane',glow:true});w.put('pane-frame-17',paneFrame(1.7,1.0,0x54473a),31.39,-12.2,-H,{...loose,y:1.68});
      w.put('plant-tall-peace',K.plantTall('monstera',6),30.9,-10.35);
    }});
}
