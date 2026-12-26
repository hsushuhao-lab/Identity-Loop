// UpperMoments.js - what answers in the rooms of the fifth and the seventh floor (RoomMoments.js has the
// rules: one press, one line, a few seconds, and everything lies as it did).
import * as K from './WingKit.js';
import {coatHung} from './FinishPieces.js';
import * as S from '../audio/RoomSounds.js';

const H=Math.PI/2,P=Math.PI;
const named=(w,name)=>w.group.getObjectByName('Wing_'+name);
const soft=(c,draw,blur=8)=>{c.save?.();c.filter=`blur(${blur}px)`;draw();c.filter='none';c.restore?.();};
const figure=(c,x,y,k,color='#0a1211')=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y-150*k,25*k,32*k,0,0,7);c.fill();c.beginPath();c.moveTo(x-54*k,y-66*k);c.quadraticCurveTo(x-42*k,y-112*k,x,y-114*k);c.quadraticCurveTo(x+42*k,y-112*k,x+54*k,y-66*k);c.lineTo(x+48*k,y+130*k);c.lineTo(x-48*k,y+130*k);c.fill();};
const pool=(c,n)=>{const g=c.createRadialGradient(n/2,n/2,n*.06,n/2,n/2,n/2);g?.addColorStop?.(0,'rgba(255,246,214,.95)');g?.addColorStop?.(.55,'rgba(250,236,190,.55)');g?.addColorStop?.(1,'rgba(250,236,190,0)');c.fillStyle=g||'#fff2cc';c.fillRect(0,0,n,n);};
const pedal=s=>{s.of('metal');s.rounded(0,.03,0,.34,.05,.24,.012,0x59645d);s.block(0,.075,.02,.26,.025,.18,.008,0x8d958e,-.12);s.of('rubber');for(let i=0;i<4;i++)s.box(0,.092+i*.004,-.04+i*.04,.22,.006,.012,0x1b201e);s.of();};

export const upperMoments=({piece,glow,lit,ramp,swell})=>({
  '5f_dialysis'(w,m){
    // The one machine that is on.
    const set=named(w,'dialysis-machine-on');if(!set)return;
    const wheels=[-.11,.12].map((x,i)=>piece(set,'pump-wheel-'+i,s=>{s.of('metal');s.box(0,0,0,.125,.026,.014,0x23292a);s.cylinder(0,0,.004,.020,.020,.022,0xa9b1ab,H);for(const e of [-1,1])s.cylinder(e*.055,0,.006,.014,.014,.024,0xc6ccc6,H);s.of();},x,1.27,.226));
    m.add(set,{id:'DIALYSIS_PUMP',label:'看一下 5 號機',long:7,hold:3,when:1.4,say:['轉子轉了一圈又一圈，管子裡沒有血。螢幕從 20:00 一直數到現在。','又轉起來了。沒有人來按結束，姓名那一格只寫「小朋友」。'],sound:(s,p)=>S.motorSound(s,p,5.6),
      play:t=>wheels.forEach((wheel,i)=>{wheel.rotation.z=(i?-1:1)*P*6*ramp(t,.2,6.6)*(t>=7?0:1);})});
  },
  '5f_water'(w,m){
    const board=piece(w.group,'gauge-board',s=>{s.of('metal');s.box(0,0,0,1.12,.26,.03,0x59645d);for(let i=0;i<4;i++){s.cylinder(-.40+i*.267,0,.02,.09,.09,.03,0xa9b1ab,H,0,24);s.of('plain');s.cylinder(-.40+i*.267,0,.037,.078,.078,.006,0xd2d1c5,H,0,24);s.of('metal');}s.box(.40,-.105,.018,.12,.03,.006,0x6a4c86);s.of();},12.6,1.62,-21.0);
    const needles=[0,1,2,3].map(i=>piece(w.group,'gauge-needle-'+i,s=>{s.of('plain');s.box(0,.030,0,.007,.066,.004,0x7d3b31);s.of();},12.6-.40+i*.267,1.62,-21.0+.044));
    m.add(board,{id:'WATER_GAUGES',label:'敲一下壓力錶',long:6.4,hold:2.4,when:1.8,say:['三個錶一起掉到零。只有貼紫色膠帶的那個沒有動。','又掉了。底下有鉛筆字：「02:17 四個一起掉。」'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3);},
      play:t=>needles.forEach((n,i)=>{n.rotation.z=.7-(i<3?1.55*swell(t,.2+i*.18,1.1+i*.18,3.6,6):.10*Math.sin(t*14)*swell(t,.2,.4,5,6.2))-(t>0&&t<6.4?.0:0);})});
  },
  '5f_or1'(w,m){
    const step=piece(w.group,'lamp-pedal',pedal,-10.7,0,-2.75,-.5);
    const spot=glow(w.group,'theatre-pool',192,192,c=>pool(c,192),1.9,1.15,-11.5,.905,-3.6,0,-H);
    m.add(step,{id:'THEATRE_LAMP',label:'踩一下無影燈',long:7.4,hold:3,when:1.5,say:['燈打下來，檯子是空的。器械排好了，紗布點過了，只差一個有名字的人。','又亮了。綠布中間凹下去一塊，是人躺過的形狀。'],sound:(s,p)=>S.lampSound(s,p,true),
      play:t=>lit(spot,(t>.25&&t<.38||t>.55?1:0)*(1-ramp(t,5.8,7.2)))});
  },
  '5f_or2'(w,m){
    const set=named(w,'anaesthesia');if(!set)return;
    const bag=piece(set,'bellows',s=>{s.of('rubber');for(let i=0;i<8;i++)s.cylinder(0,.022+i*.028,0,.068-.005*(i%2),.068-.005*(i%2),.024,0x2b3532);s.of('metal');s.cylinder(0,.245,0,.074,.074,.012,0xa9b1ab);s.of();},.26,1.105,.14);
    m.add(set,{id:'THEATRE_BELLOWS',label:'打開麻醉機',long:8.4,hold:1.4,when:2.2,say:['風箱起來，又下去。面罩那一頭，沒有接人。','它還在替一個人呼吸。單子上寫：不詳男。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,7);},
      play:t=>{bag.scale.y=1-.62*(t>0&&t<8.4?Math.sin(Math.min(P,(t%2.1)/2.1*P))**2:0);}});
  },
  '5f_scrub'(w,m){
    const plate=piece(w.group,'scrub-pedal',pedal,-13.72,0,-9.35,H),runs=[-.9,0,.9].map((z,i)=>piece(w.group,'scrub-water-'+i,s=>{s.of('plain');s.cylinder(0,-.13,0,.009,.012,.26,0xb7cdd0);s.of();},-14.25,1.16,-9.35+z));
    const other=glow(w.group,'scrub-other',192,256,c=>soft(c,()=>figure(c,96,176,.95,'#16211f'),6),.34,.40,-14.075,1.67,-9.95,H);
    for(const run of runs)run.visible=false;
    m.add(plate,{id:'SCRUB_WATER',label:'踩一下水閥',long:7.6,hold:4,when:3.4,say:['三個水龍頭一起開。鏡子裡，我旁邊還有一個人在刷手。','水又開了。旁邊那個人刷得很慢，像在等人念名字。'],sound:(s,p)=>S.waterSound(s,p),
      play:t=>{for(const run of runs)run.visible=t>.3&&t<6.6;lit(other,.8*swell(t,2.2,3.4,5,6.2));}});
  },
  '5f_recovery'(w,m){
    const cloth=piece(w.group,'recovery-sheet',s=>{s.of('cloth');s.sheet(0,0,0,.74,1.30,0x9fb0a4,0,(x,z)=>.10*Math.exp(-(x*x*9+z*z*1.8))+.008*Math.sin(z*17+x*9));s.of();},-4.3,.665,-20.25);
    m.add(cloth,{id:'RECOVERY_BED',label:'看看中間那張床',long:7.2,hold:2.6,when:2.4,say:['薄被慢慢塌下去，又鼓起來。底下沒有人。','又鼓起來一次。床尾掛著牌子：「醒來先問一句，您叫什麼名字。」'],sound:(s,p)=>S.slideSound(s,p,1.8),
      play:t=>{cloth.scale.y=1-.82*swell(t,.4,2.2,3.6,6.4);}});
  },
  '5f_sterile'(w,m){
    const set=named(w,'steriliser');if(!set)return;
    const steam=[0,1,2].map(i=>glow(set,'steam',96,96,c=>{const g=c.createRadialGradient(48,48,4,48,48,46);g?.addColorStop?.(0,'rgba(214,226,222,.62)');g?.addColorStop?.(1,'rgba(214,226,222,0)');c.fillStyle=g||'#d6e2de';c.fillRect(0,0,96,96);},.62,.62,-.06+i*.07,1.42+i*.18,.05*i));
    m.add(set,{id:'STERILISER',label:'轉開滅菌鍋',long:6.4,hold:2.2,when:1.8,say:['蒸氣散掉，裡面只有一包器械。籤條寫著：10/12，不詳男。','同一包。沒有人來領，它就再煮一次。'],sound:(s,p)=>S.spraySound(s,p,3.4),
      play:t=>steam.forEach((puff,i)=>{lit(puff,.85*swell(t,.2+i*.25,.9+i*.25,2.4+i*.3,5.6));puff.position.y=1.42+i*.18+.22*ramp(t,.2,5.6)*(t>=6.4?0:1);})});
  },
  '7f_dorm'(w,m){
    const box=named(w,'dorm-lockers');if(!box)return;
    const hung=piece(box,'locker-inside',s=>{s.of('plain');s.box(0,0,0,.40,1.70,.004,0x101614);s.of();for(let i=0;i<4;i++)coatHung(s,-.12+i*.08,.62,.03+.012*i,[0xc6c8bc,0xbfc1b4,0xc6c8bc,0xb4b6aa][i],1.25,.72);s.of();},.23,1.0,.232);
    const leaf=piece(box,'locker-door',s=>{s.of('paint');s.rounded(.2175,0,0,.435,1.82,.018,.006,0x66756c);for(let k=0;k<4;k++)s.box(.2175,.68+k*.035,.0105,.20,.010,.003,0x2b3532);s.of('metal');s.box(.3675,.02,.017,.022,.12,.020,0xa9b1ab);s.of('plain');s.box(.2175,.52,.0115,.15,.055,.003,0xa49a7c);s.of();},.0125,1.0,.246);
    hung.visible=false;
    m.add(leaf,{id:'DORM_LOCKER',label:'拉開第三格衣櫃',long:7.6,hold:3,when:1.6,say:['四件白袍掛在同一格，一樣的尺寸。胸口的名牌都拆掉了。','還是四件。最裡面那一件，袖口是燒過的。'],sound:(s,p)=>S.slideSound(s,p,.9),
      play:t=>{const k=swell(t,.2,1.4,5.4,7.2);leaf.rotation.y=-1.9*k;hung.visible=k>.02;}});
  },
  '7f_wash'(w,m){
    const glass=w.group.getObjectByName('Upper_Mirror');if(!glass)return;
    const fog=glow(w.group,'wash-fog',640,240,c=>{const g=c.createLinearGradient(0,0,0,240);g?.addColorStop?.(0,'rgba(196,208,202,.52)');g?.addColorStop?.(1,'rgba(196,208,202,.80)');c.fillStyle=g||'#c4d0ca';c.fillRect(0,0,640,240);c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.strokeStyle='#000';c.lineWidth=11;c.lineCap='round';c.font='bold 92px cursive';c.textAlign='center';c.fillText('換你了',330,150);for(const x of [236,330,424]){c.beginPath();c.moveTo(x,160);c.lineTo(x+3,206+x%17);c.lineWidth=5;c.stroke();}c.globalCompositeOperation='source-over';},2.28,.61,-11.4,1.82,-11.578);
    m.add(glass,{id:'WASH_MIRROR',label:'看看鏡子',long:7.6,hold:3.6,when:2.2,say:['鏡子起了一層霧。有人用手指寫：「換你了。」','霧又上來了。字還在，寫字的人沒有名字。'],sound:(s,p)=>S.waterSound(s,p),play:t=>lit(fog,swell(t,.4,2.4,5.2,7.2))});
  },
  '7f_laundry'(w,m){
    let set=null;w.group.traverse(o=>{if(o.name==='Wing_washer'&&Math.abs(o.position.z+1.95)<.05)set=o;});if(!set)return;
    const drum=piece(set,'washer-drum',s=>{s.of('cloth');for(let i=0;i<3;i++){const a=i*2.09;s.rounded(Math.cos(a)*.10,Math.sin(a)*.10,0,.19,.12,.03,.03,i?0xb9bdb0:0xd2d1c5);}s.box(.04,-.02,.018,.30,.05,.012,0xd2d1c5,.6);s.of('plain');s.box(-.07,.08,.020,.07,.035,.004,0x9c5a30,.4);s.of();},0,.86,.492);
    m.add(set,{id:'LAUNDRY_DRUM',label:'按一下洗衣機',long:8,hold:2.5,when:2.4,say:['一件白袍貼著玻璃轉過去。袖口焦了一圈，洗不掉。','又轉過來。口袋裡掉出一張手圈，姓名是空的。'],sound:(s,p)=>S.motorSound(s,p,6.4),play:t=>{drum.rotation.z=P*10*ramp(t,.2,7.6)*(t>=8?0:1);}});
  },
  '7f_gallery'(w,m){
    const set=named(w,'projector');if(!set)return;
    const slide=glow(w.group,'gallery-slide',480,320,c=>{c.fillStyle='#d8c48f';c.fillRect(0,0,480,320);c.fillStyle='#b9a26c';c.fillRect(0,214,480,106);c.fillStyle='#5a4a30';c.fillRect(120,196,240,16);c.fillRect(128,212,10,60);c.fillRect(342,212,10,60);c.fillStyle='#efe6c8';c.fillRect(126,182,228,16);soft(c,()=>{for(const [x,y,k] of [[92,190,.95],[390,186,1.0],[438,196,.92]])figure(c,x,y,k,'#3f3320');c.fillStyle='#3f3320';c.beginPath();c.ellipse(158,172,20,14,0,0,7);c.fill();c.beginPath();c.ellipse(244,176,74,15,0,0,7);c.fill();},2);},2.1,1.4,-7.882,1.72,-19.3,H);
    m.add(set,{id:'GALLERY_SLIDE',label:'打開投影機',long:8,hold:3.4,when:1.8,say:['牆上亮出一張幻燈片：三個人站著，一個躺在床上，扮「不詳男」。','同一張。躺著的那個人，剛才頭是朝另一邊的。'],sound:(s,p)=>S.lampSound(s,p,true),play:t=>lit(slide,(t>.3&&t<.42||t>.62?.92:0)*(1-ramp(t,6.4,7.8)))});
  },
  '7f_props'(w,m){
    const cart=named(w,'trolley');if(!cart)return;
    const bag=piece(cart,'rescue-bag',s=>{s.of('rubber');s.oval(0,0,0,.13,.072,.072,0x4b6b7a);s.cylinder(.15,0,0,.022,.030,.05,0x2b3532,0,H);s.cylinder(-.15,0,0,.030,.022,.05,0x2b3532,0,H);s.lathe(.235,-.02,0,[[.055,0],[.062,.02],[.03,.05],[.018,.07]],0x8fae9c,undefined,14);s.of();},-.02,.985,.02);
    m.add(cart,{id:'RESCUE_BAG',label:'壓一下急救球',long:6.4,hold:1.0,when:1.6,say:['球癟下去，又自己鼓起來。鼓起來的聲音像有人吸了一口氣。','這一次我沒有壓，它先癟了。'],sound:(s,p)=>S.spraySound(s,p,.8),play:t=>{const k=swell(t,.1,.6,1.4,2.4)+swell(t,3.2,3.7,4.4,5.8);bag.scale.y=1-.55*k;bag.scale.z=1+.18*k;}});
  },
  '7f_study'(w,m){
    const seat=piece(w.group,'study-chair',K.chair,11.0,0,-13.35);
    m.add(seat,{id:'STUDY_CHAIR',label:'看看中間那張椅子',long:7,hold:2.6,when:1.8,say:['椅子自己拉開，像有人站起來要報告。白板第一題寫著：不詳男。','又拉開了。沒有人出聲，題目還是空著。'],sound:(s,p)=>S.chairSound(s,p),play:t=>{const k=swell(t,.3,1.5,4.6,6.4);seat.position.z=-13.35-.55*k;seat.rotation.y=.35*k;}});
  },
  '7f_terrace'(w,m){
    let line=null;w.group.traverse(o=>{if(o.name==='Upper_SheetLine'&&Math.abs(o.position.z+4.6)<.05)line=o;});if(!line)return;
    const who=glow(w.group,'terrace-shadow',256,400,c=>soft(c,()=>figure(c,128,232,1.18,'#141d20'),7),.98,1.52,10.62,1.18,-4.52);
    m.add(line,{id:'TERRACE_SHEET',label:'撥一下床單',long:7.4,hold:3,when:2.0,say:['床單後面站著一個人的影子，跟我一樣高，手也抬著。','我再撥一次。後面只有欄杆，跟四樓窗口的燈。'],sound:(s,p)=>S.flutter(s,p),play:(t,n)=>lit(who,(n%2?.85:.45)*swell(t,.5,1.6,4.2,5.4))});
  }
});
