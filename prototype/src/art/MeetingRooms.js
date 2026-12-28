// MeetingRooms.js - third floor, between the lift hall and the library: two rooms with solid walls and doors of wood, side
// by side along the outer wall, with a door between them. In the first one reports in the morning: a long table with a
// name before every seat, the blackboard at its end, the cabinet with the models. In the second one shows slides, and
// what was decided stands on the white board. Both open on the passage that leads from the lifts to the library, which is
// four metres wide. What answers: at the end of this file (RoomMoments.js).
import {addWing,trimLinings} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {pen,written} from './FittedPieces.js';
import {papers} from './FinishPieces.js';
import {earModel} from './ClinicKit.js';
import {board,nightPane,paneFrame,whiteboard} from './UpperParts.js';
import {cabinetOfModels,chart,classClock,classCurtain,heart,rollingBoard,spine,stackedChairs} from './TeachingRooms.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin}=Math,{iron,steel,chrome,cream,white,oak,walnut,brass}=K.C,loose={solid:false},ALL=['north','south','west','east'];
const LEATHER=0x4a3a30,GREEN=0x4f6b60;
/** Where they are: the face of the passage, the wall between them, the door in it; and the door of the library beyond. */
export const MEETING=Object.freeze({east:-5.3,between:-3,through:-12.6,doors:Object.freeze([-5.9,.3]),library:-3.15,rooms:Object.freeze([Object.freeze([-21.89,-8.99,-5.41,-3.11]),Object.freeze([-21.89,-2.89,-5.41,3.39])])});
const TABLES=Object.freeze([Object.freeze({x:-13.3,z:-6.03,long:7.9,deep:1.7}),Object.freeze({x:-13.2,z:.30,long:6.4,deep:1.5})]);
/** The eight who have a name before them at the first table. */
const PLATES=Object.freeze([-2.4,-.8,.8,2.4].flatMap(u=>[[u,-1],[u,1]]));

/** A long table with a rounded edge, a dark band let into the top, three feet like chests; flasks, pads, two microphones. */
const conference=(w,d,mics=2)=>s=>{
  s.of('wood');s.rounded(0,.735,0,w,.050,d,.020,0x7a5638);s.rounded(0,.7615,0,w-.44,.004,d-.44,.001,0x4a3122);s.rounded(0,.7625,0,w-.52,.004,d-.52,.001,0x84603e);
  for(const x of [-w/2+.75,0,w/2-.75]){s.rounded(x,.36,0,.42,.70,d-.62,.014,walnut);s.box(x,.035,0,.50,.07,d-.54,0x2c211a);for(const e of [-1,1])s.rounded(x,.38,e*(d/2-.302),.30,.52,.012,.006,0x6b4a34);}s.box(0,.48,0,w-1.5,.26,.04,walnut);
  const n=Math.round(w/1.05);for(let i=0;i<n;i++)for(const e of [-1,1]){const x=-w/2+(i+.5)*w/n;s.of('plain');s.box(x-.02,.768,e*(d/2-.24),.23,.006,.30,0x35524a+(i%3)*0x080402,0,.03*sin(i*3+e));s.box(x-.02,.773,e*(d/2-.24),.20,.004,.27,0xe2dcc6,0,.03*sin(i*3+e));if((i+(e>0?1:0))%3===0)papers(s,x+.20,.766,e*(d/2-.25),.22,2);s.of('metal');s.box(x+.13,.770,e*(d/2-.20),.006,.006,.14,[0x23292a,0x8d3b30,0x2f4a6a][i%3],0,.2);}
  for(let i=0;i<mics;i++){const x=(i-(mics-1)/2)*w*.42;s.of('metal');s.rounded(x,.776,.06,.13,.024,.17,.008,0x2b3230);s.tube([[x,.785,.02],[x,.92,.0],[x+.02,1.05,.06],[x+.03,1.09,.12]],.0055,0x59645d,10);s.of('rubber');s.oval(x+.032,1.095,.135,.017,.017,.026,0x171c1b);s.of('lamp');s.box(x-.03,.789,.12,.012,.003,.012,i?0x3a2620:0xc0432e);
    s.of('plain');s.lathe(x+.42,.764,-.05,[[.062,0],[.066,.02],[.066,.19],[.050,.235],[.036,.25],[.036,.275]],0x8fa7a0,undefined,18);s.tube([[x+.482,.80,-.05],[x+.53,.86,-.05],[x+.482,.95,-.05]],.009,0x59645d,8);for(const [a,b] of [[.24,.05],[.60,.04],[.33,-.16]])s.lathe(x+a,.764,b,[[.030,0],[.035,.085],[.032,.085],[.028,.008]],white,undefined,14);}
  s.of();
};
/** One sits in it longer than one wants to: padded back, arms, five castors. */
const boardChair=s=>{
  s.of('metal');for(let i=0;i<5;i++){const a=i*1.2566;s.box(sin(a)*.14,.075,Math.cos(a)*.14,.045,.028,.29,0x3b4744,0,a);s.of('rubber');s.cylinder(sin(a)*.27,.032,Math.cos(a)*.27,.030,.030,.032,0x171c1b,0,H,10);s.of('metal');}s.cylinder(0,.25,0,.024,.030,.34,chrome,0,0,12);
  s.of('cloth');s.rounded(0,.455,.01,.50,.10,.49,.040,LEATHER);s.block(0,.80,-.225,.47,.56,.085,.036,LEATHER,-.13);s.of('plain');s.block(0,.80,-.272,.43,.50,.016,.008,0x2b211c,-.13);
  s.of('metal');for(const e of [-1,1])s.tube([[e*.24,.42,.10],[e*.275,.50,.12],[e*.275,.655,.12],[e*.265,.665,-.17]],.012,0x3b4744,10);s.of('rubber');for(const e of [-1,1])s.rounded(e*.272,.672,-.02,.050,.024,.27,.010,0x1b201e);s.of();
};
/** A white plate folded like a roof; the names have been scraped off. */
const namePlate=s=>{s.of('plain');for(const e of [-1,1])s.block(0,.036,e*.022,.24,.080,.004,.001,0xe6e2d2,e*.52);s.box(0,.002,0,.24,.003,.088,0xd2cdb8);for(let i=0;i<7;i++)for(const e of [-1,1])s.block(-.075+i*.025,.040,e*.0235,.030,.004,.001,.0002,i%2?0x9a8e72:0x6d634c,e*.52,0);s.of();};
const blankPlate=s=>{s.of('plain');for(const e of [-1,1])s.block(0,.036,e*.022,.24,.080,.004,.001,0xe9e6da,e*.52);s.box(0,.002,0,.24,.003,.088,0xd2cdb8);s.of();};
/** Against the wall: doors, an urn, cups upside down on a cloth, biscuits nobody has touched. */
const sideboard=(w=2.0)=>s=>{
  s.of('wood');s.rounded(0,.42,0,w,.80,.46,.012,walnut);const n=Math.round(w/.5);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;s.rounded(x,.43,.236,w/n-.04,.68,.014,.006,0x7d5b40);s.of('metal');s.box(x+(i%2?-.16:.16),.48,.248,.016,.10,.014,brass);s.of('wood');}s.rounded(0,.835,0,w+.06,.030,.50,.010,oak);
  s.of('cloth');s.box(.32,.853,.0,.74,.004,.36,0xc9c4b0);s.of('paint');for(let i=0;i<8;i++)s.lathe(.06+(i%4)*.17,.856,-.08+Math.floor(i/4)*.17,[[.036,.0],[.040,.005],[.032,.060],[.022,.068],[0,.068]],[0xd6d0bc,0xcdd2c8][i%2],undefined,14);
  s.of('metal');s.lathe(-w/2+.34,.850,-.02,[[.14,0],[.15,.02],[.15,.34],[.13,.38],[.05,.42],[.015,.45]],0xa9b1ab,undefined,24);s.cylinder(-w/2+.34,.93,.155,.011,.011,.05,brass,H);s.of('plain');s.box(-w/2+.34,1.10,.1515,.12,.05,.002,cream);
  s.of('paint');s.lathe(-w/2+.72,.850,.02,[[0,.006],[.10,.006],[.13,.026],[.125,.028],[.095,.012],[0,.012]],0x8fa39a,undefined,20);s.of('plain');for(let i=0;i<6;i++)s.cylinder(-w/2+.72+.055*sin(i*1.05),.870+.004*(i%2),.02+.055*Math.cos(i*1.05),.026,.026,.010,0xb08a55,.1,0,12);s.of();
};
const screen=s=>{s.box(0,2.72,0,2.5,.09,.09,0x2c3532);s.box(0,1.75,0,2.3,1.85,.012,0xe4e0cc);s.box(0,.81,0,2.36,.035,.03,0x2c3532);s.box(0,1.75,.008,2.0,1.45,.004,0xcfd6c2);for(const x of [-1.1,1.1])s.box(x,2.95,0,.02,.44,.02,0x2c3532);};
const chalk=(c,text,x,y,size=30,tone='#dfe5d2')=>{c.fillStyle=tone;c.globalAlpha=.9;c.font=size+'px serif';c.fillText(text,x,y);c.globalAlpha=1;};
const doc=(id,label,title,...pages)=>({id:'WING_'+id,type:'archive_document',label,documentTitle:title,pages});

/** The chair right behind whoever reads the white board; it is put there with the moment, since it turns round. */
const TURNS=Object.freeze({table:1,i:2,e:1});
const place=({x,z,long,deep},i,e)=>{const n=Math.round(long/1.05),k=sin(i*2.3+e*3+z);return [x-long/2+(i+.5)*long/n+.04*k,z+e*(deep/2+.30+.05*k),(e>0?P:0)+.16*k];};
const seats=(w,table,ends=[])=>{
  const {x,z,long}=table,n=Math.round(long/1.05);for(let i=0;i<n;i++)for(const e of [-1,1]){if(table===TABLES[TURNS.table]&&i===TURNS.i&&e===TURNS.e)continue;const [a,b,yaw]=place(table,i,e);w.put('board-chair',boardChair,a,b,yaw,loose);}
  for(const e of ends)w.put('board-chair',boardChair,x+e*(long/2+.42),z+.05,-e*H+.1,loose);
};
/** The passage and everything one sees into these rooms from; the rooms see each other through the door between them. */
const PASSAGE=[-5.4,-9.2,-.8,11.6],CORRIDOR=[-1,-2.6,16,3.6];
export function meetingRooms(zone){
  const {east,between,through,doors,rooms}=MEETING,[one,two]=TABLES;
  addWing(zone,{id:'3f_classroom',name:'會議室一',rect:[...rooms[0]],shared:ALL,through:[PASSAGE,CORRIDOR,rooms[1]],floor:'floor',dado:GREEN,
    openings:[{axis:'z',at:east,center:doors[0],width:1.4,kind:'wood'},{axis:'x',at:between,center:through,width:1.3,kind:'wood',sign:{title:'會議室二',width:1.35}}],sign:{title:'會議室一',width:1.5},point:[-6.7,1.7,doors[0]],
    lamps:[{x:-13.4,z:-6.0,color:0xe6e2c8,power:28,reach:13.5}],tubes:[[-18.2,-6.0,true],[-13.4,-6.0,true],[-8.6,-6.0,true]],cells:[[-22,-9.1,-13.3,-3],[-13.3,-9.1,-5.3,-3]],
    furnish(w){
      w.put('conference-79',conference(one.long,one.deep,3),one.x,one.z,0,{name:'Meeting_Table'});seats(w,one,[1]);
      for(const [i,[u,e]] of PLATES.entries())if(i<7)w.put('name-plate',namePlate,one.x+u,one.z+e*.38,.04*sin(i*4),{y:.764,solid:false});
      // At the end of the table the blackboard. Whoever reports stands before it.
      w.paper(words(1024,460,c=>{
        chalk(c,'晨 會　　值班報告',44,72,48);c.fillStyle='#cdbf9044';c.fillRect(40,96,944,3);
        ['床號　408C','主訴　夜裡敲牆','處置　無'].forEach((t,i)=>chalk(c,t,60,156+i*58,38));chalk(c,'姓名',560,156,38);
        c.fillStyle='#cfd8c61c';for(let i=0;i<8;i++)c.fillRect(650+i*30,120+(i%3)*4,60,46);
        chalk(c,'誰問過本人？',560,300,42,'#e3c58a');
      },'#21362f'),2.25,1.0,-21.865,1.62,-7.30,H,{name:'Wing_Blackboard',data:doc('3F_BOARD','看看黑板','晨會的黑板',
        '黑板上的格式寫得很整齊：床號、主訴、處置。\n\n姓名那一格被手掌抹過，粉筆灰還在上面。',
        '下面有另一行，字比較重：「誰問過本人？」\n\n底下沒有人回答。')});
      w.put('board-frame',s=>{for(const y of [-.53,.53])s.box(0,1.62+y,0,2.35,.05,.05,0x76543b);for(const x of [-1.15,1.15])s.box(x,1.62,0,.05,1.1,.05,0x76543b);s.box(0,1.07,.05,2.3,.025,.1,0x76543b);for(let i=0;i<4;i++)s.box(-.6+i*.13,1.09,.055,.07,.013,.013,i%3?0xd9d8c9:0xb98a52);s.box(.5,1.095,.055,.16,.03,.06,0x35524a);},-21.85,-7.30,H,loose);
      w.put('lectern',K.lectern,-20.95,-5.75,H);w.paper(board('晨會七點半','報告的人站前面。\n名字要寫，寫全名。','#33413c'),.86,.41,-21.875,1.62,-5.62,H);
      w.paper(nightPane(),1.5,1.05,-21.875,1.72,-4.18,H);w.put('pane-frame-15',paneFrame(1.5,1.05),-21.88,-4.18,H,{y:1.72,solid:false});w.put('curtain-class',classCurtain,-21.86,-4.18,H,loose);
      // Along the wall of the library what one teaches with, and something to drink.
      w.put('models',cabinetOfModels,-18.7,-8.72,0,{name:'Wing_Models'});w.paper(chart('脊椎',spine),.72,1.02,-19.25,1.92,-8.975,0);w.paper(chart('心臟',heart),.72,1.02,-18.25,1.92,-8.975,0);w.put('ear-model',earModel,-18.07,-8.64,0,{y:.87,solid:false,scale:.8});
      w.put('sideboard-20',sideboard(2.0),-13.3,-8.72);w.put('class-clock',classClock,-13.3,-8.97,0,{y:2.25,solid:false});
      const bx=-8.3,bz=-8.62;w.put('board-rolling',rollingBoard,bx,bz,0,{name:'Wing_RollingBoard'});
      w.paper(words(880,510,c=>{c.fillStyle='#dfe2d8';c.fillRect(0,0,880,510);c.fillStyle='rgba(96,110,104,.10)';for(let i=0;i<26;i++)c.fillRect(i*97%820,i*i*23%470,70+i*9%130,10);
        [['晨會之後要做的',46,'#2f4a6a',44],['1　補問 408C 床　夜裡聽到什麼',122,'#26332d',34],['2　院內廣播的稿子　誰寫的',180,'#26332d',34],['3　出院章　為什麼先蓋',238,'#26332d',34]].forEach(([t,y,tone,size])=>pen(c,t,40,y,size,tone));
        pen(c,'負責：＿＿＿＿',40,330,34,'#8d3b30');pen(c,'（沒有人寫名字）',330,330,28,'#8a8f86');c.strokeStyle='#8d3b30';c.lineWidth=4;c.beginPath();c.arc(150,430,38,.3,6.0);c.stroke();}),1.74,1.0,bx,1.32,bz+.024,0,{name:'WingPaper'});
      w.put('stacked-chairs',stackedChairs,-20.2,-3.42,P);w.put('coat-stand',K.coatStand,-5.85,-8.62,0,{pad:-.05});w.put('plant-tall-dracaena-2',K.plantTall('dracaena',2),-21.35,-8.45);
    }});
  addWing(zone,{id:'3f_meeting',name:'會議室二',rect:[...rooms[1]],shared:ALL,through:[PASSAGE,CORRIDOR,rooms[0]],floor:'floor',dado:GREEN,
    openings:[{axis:'z',at:east,center:doors[1],width:1.4,kind:'wood'}],sign:{title:'會議室二',width:1.5},point:[-6.7,1.7,doors[1]],
    lamps:[{x:-13.4,z:.3,color:0xe9dcb8,power:25,reach:13}],borrow:['3f_classroom'],tubes:[[-17.6,.3,true],[-13.2,.3,true],[-8.8,.3,true]],cells:[[-22,-3,-13.3,3.5],[-13.3,-3,-5.3,3.5]],
    furnish(w){
      w.put('conference-64',conference(two.long,two.deep,2),two.x,two.z,0,{name:'Meeting_Table'});seats(w,two,[1]);
      w.put('screen',screen,-21.80,.12,H,loose);w.put('projector',K.projector,-18.95,.30,-H);
      w.paper(nightPane(),1.2,1.05,-21.875,1.72,2.42,H);w.put('pane-frame-12',paneFrame(1.2,1.05),-21.88,2.42,H,{y:1.72,solid:false});
      // North: a sideboard, the picture of the year the house was opened. South: what was said, and who is still missing.
      w.put('sideboard-16',sideboard(1.6),-17.2,-2.62);w.put('file-shelf',s=>K.bookcase(s,2.4,false,23),-8.6,-2.68);
      w.paper(whiteboard('評鑑前會議　十月',[['一','排煙報修　還沒修好'],['二','四樓 409　先不要提'],['三','名牌　統一重做'],['','出席八位　簽到七位','late']],'#2f4a6a'),1.55,.96,-13.4,1.66,3.372,P,{name:'Meeting_Whiteboard'});w.put('board-lip',s=>{s.of('metal');for(const y of [-.50,.50])s.box(0,y,0,1.63,.035,.03,chrome);for(const x of [-.80,.80])s.box(x,0,0,.035,1.03,.03,chrome);s.box(0,-.53,.04,1.1,.014,.07,steel);for(let i=0;i<3;i++)s.cylinder(-.25+i*.18,-.515,.045,.008,.008,.12,[0x2f4a6a,0x8d3b30,0x23292a][i],0,H,8);s.of();},-13.4,3.375,P,{y:1.66,solid:false});
      w.paper(written(520,360,(c,W,Y)=>{c.fillStyle='#dcd3b6';c.fillRect(0,0,W,Y);c.fillStyle='#33413c';c.fillRect(0,0,W,62);pen(c,'會議室使用登記',W/2,44,34,'#efe6cb',{align:'center'});[['週一','晨會'],['週三','病例討論'],['週五','評鑑前會議'],['今晚','＿＿＿＿']].forEach(([a,b],i)=>{pen(c,a,40,118+i*58,30,i===3?'#8d3b30':'#3a3a30');pen(c,b,190,118+i*58,30,i===3?'#8d3b30':'#3a3a30');});}),.80,.55,-9.6,1.62,3.375,P);
      w.put('stacked-chairs',stackedChairs,-17.6,3.05,P);w.put('coat-stand',K.coatStand,-5.90,2.95,0,{pad:-.05});w.put('plant-tall-snake-9',K.plantTall('snake',9),-20.9,-2.45);
    }});
  // The lamp of the first room goes over to the second with whoever goes there, and not before.
  zone.wings.at(-1).bias=0;trimLinings(zone);
}

/** What answers in them (RoomMoments.js). */
export const meetingMoments=({piece,glow,lit,ramp,swell,bedPicture},S)=>({
  '3f_classroom'(w,m){
    // Seven of the eight had a name. The last one turns round.
    const table=w.group.getObjectByName('Meeting_Table');if(!table)return;const {x,z}=TABLES[0],[u,e]=PLATES[7],card=piece(w.group,'last-plate',blankPlate,x+u,.764,z+e*.38);
    m.add(table,{id:'MEETING_PLATE',label:'看看桌上的名牌',long:7.2,hold:3,when:2.0,say:['八張名牌，前七張的名字都被刮掉了。第八張自己轉過去，背面是空的。','它又轉回來。正面也沒有字，好像在等我寫。'],sound:(s,p)=>S.slideSound(s,p,.6),
      play:t=>{const k=ramp(t,.4,1.7)-ramp(t,5.0,6.7);card.rotation.y=P*k;card.position.y=.764+.030*sin(P*k);}});
  },
  '3f_meeting'(w,m){
    const lamp=w.group.getObjectByName('Wing_projector'),slide=glow(w.group,'slide',640,464,c=>{bedPicture(c,640,464);c.fillStyle='#2a332e';c.font='bold 54px sans-serif';c.fillText('409-A',40,86);c.font='28px sans-serif';c.fillText('病人：',40,130);c.fillStyle='rgba(255,240,196,.22)';c.fillRect(0,0,640,464);},1.98,1.43,-21.780,1.75,.12,H);
    m.add(lamp,{id:'CLASS_SLIDE',label:'打開投影機',long:8,hold:3,when:1.0,say:['投影片是一張空床，床頭寫 409-A。病人那一行沒有字。','下一張還是它。整盤投影片都是這張床。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3.5);},play:t=>lit(slide,swell(t,.2,.7,7,7.8)*(t<1?.6+.4*sin(t*46):.92))});
    const [cx,cz,yaw]=place(TABLES[TURNS.table],TURNS.i,TURNS.e),chair=piece(w.group,'chair-that-turns',boardChair,cx,0,cz);chair.rotation.y=yaw;
    const sheet=w.group.getObjectByName('Meeting_Whiteboard');if(!sheet)return;
    const line=(key,text)=>glow(w.group,key,460,70,c=>{c.fillStyle='#8d3b30';c.font='42px cursive';c.fillText(text,6,50,448);},.80,.122,-13.5,1.255,3.364,P),first=line('meeting-line','第八位　已到'),second=line('meeting-line-2','請先坐下');
    m.add(sheet,{id:'MEETING_BOARD',label:'看看會議的白板',long:7.8,hold:3.4,when:2.4,say:['底下自己多了一行：「第八位　已到。」可是椅子都是空的。','那一行擦掉了，換成：「請先坐下。」有一張椅子轉過來對著我。'],sound:(s,p)=>S.knockSound(s,p,[.5,.8,1.1,1.5,1.8,2.1],950),play:(t,n)=>{const k=swell(t,.4,2.0,5.8,7.4),again=n%2===0&&n>0;lit(first,again?0:k);lit(second,again?k:0);chair.rotation.y=yaw-(again?(yaw-.1)*(ramp(t,1.0,2.6)-ramp(t,5.9,7.6)):0);}});
  }
});
