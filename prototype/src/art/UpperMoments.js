// UpperMoments.js - what answers in the rooms of the fifth and the seventh floor (RoomMoments.js has the
// rules: one press, one line, a few seconds, and everything lies as it did).
import {doorLamp} from './IcuKit.js';
import {hoistSeat,teachingBand} from './CareHomeKit.js';
import {fifthMoments} from './FifthRooms.js';
import {scarecrowMoment,seventhMoments} from './SeventhRooms.js';
import * as S from '../audio/RoomSounds.js';

const H=Math.PI/2,P=Math.PI;
const named=(w,name)=>w.group.getObjectByName('Wing_'+name);
const soft=(c,draw,blur=8)=>{c.save?.();c.filter=`blur(${blur}px)`;draw();c.filter='none';c.restore?.();};
const figure=(c,x,y,k,color='#0a1211')=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y-150*k,25*k,32*k,0,0,7);c.fill();c.beginPath();c.moveTo(x-54*k,y-66*k);c.quadraticCurveTo(x-42*k,y-112*k,x,y-114*k);c.quadraticCurveTo(x+42*k,y-112*k,x+54*k,y-66*k);c.lineTo(x+48*k,y+130*k);c.lineTo(x-48*k,y+130*k);c.fill();};
const pool=(c,n)=>{const g=c.createRadialGradient(n/2,n/2,n*.06,n/2,n/2,n/2);g?.addColorStop?.(0,'rgba(255,246,214,.95)');g?.addColorStop?.(.55,'rgba(250,236,190,.55)');g?.addColorStop?.(1,'rgba(250,236,190,0)');c.fillStyle=g||'#fff2cc';c.fillRect(0,0,n,n);};
const pedal=s=>{s.of('metal');s.rounded(0,.03,0,.34,.05,.24,.012,0x59645d);s.block(0,.075,.02,.26,.025,.18,.008,0x8d958e,-.12);s.of('rubber');for(let i=0;i<4;i++)s.box(0,.092+i*.004,-.04+i*.04,.22,.006,.012,0x1b201e);s.of();};

export const upperMoments=({piece,glow,lit,ramp,swell})=>({
  ...fifthMoments({piece,glow,lit,ramp,swell},S),...seventhMoments({piece,glow,lit,ramp,swell},S),
  '5f_prep'(w,m){
    // The box over the way in. It is on for as long as somebody lies in there.
    const box=piece(w.group,'theatre-sign',doorLamp,-9.56,2.52,-2.92),on=glow(w.group,'theatre-words',420,120,c=>{c.fillStyle='#b8402c';c.fillRect(0,0,420,120);c.fillStyle='#ffe9c4';c.font='bold 78px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('手術中',210,63);},.80,.21,-9.56,2.52,-2.845);
    m.add(box,{id:'THEATRE_SIGN',label:'看看手術中的燈',long:7.2,hold:3,when:1.6,say:['「手術中」亮了。裡面沒有人，刀已經取消了。','又亮起來。它在等那個沒有名字的人出來。'],sound:(s,p)=>S.lampSound(s,p,true),
      play:t=>lit(on,(t>.25&&t<.36||t>.55?.95:0)*(1-ramp(t,5.6,7))*(t>3.2&&t<3.3?.3:1))});
  },
  '5f_scrub'(w,m){
    const plate=piece(w.group,'scrub-pedal',pedal,-7.2,0,-6.5,-H),runs=[-.9,0,.9].map((z,i)=>piece(w.group,'scrub-water-'+i,s=>{s.of('plain');s.cylinder(0,-.13,0,.009,.012,.26,0xb7cdd0);s.of();},-6.67,1.16,-6.5+z));
    const other=glow(w.group,'scrub-other',192,256,c=>soft(c,()=>figure(c,96,176,.95,'#16211f'),6),.34,.40,-6.845,1.67,-5.9,-H);
    for(const run of runs)run.visible=false;
    m.add(plate,{id:'SCRUB_WATER',label:'踩一下水閥',long:7.6,hold:4,when:3.4,say:['三個水龍頭一起開。鏡子裡，我旁邊還有一個人在刷手。','水又開了。旁邊那個人刷得很慢，像在等人念名字。'],sound:(s,p)=>S.waterSound(s,p),
      play:t=>{for(const run of runs)run.visible=t>.3&&t<6.6;lit(other,.8*swell(t,2.2,3.4,5,6.2));}});
  },
  '5f_or1'(w,m){
    const step=piece(w.group,'lamp-pedal',pedal,-11.05,0,-4.85,-.5);
    const spot=glow(w.group,'theatre-pool',192,192,c=>pool(c,192),1.9,1.15,-11.66,.905,-5.7,0,-H);
    m.add(step,{id:'THEATRE_LAMP',label:'踩一下無影燈',long:7.4,hold:3,when:1.5,say:['燈打下來，檯子是空的。器械排好了，紗布點過了，只差一個有名字的人。','又亮了。綠布中間凹下去一塊，是人躺過的形狀。'],sound:(s,p)=>S.lampSound(s,p,true),
      play:t=>lit(spot,(t>.25&&t<.38||t>.55?1:0)*(1-ramp(t,5.8,7.2)))});
  },
  '5f_or2'(w,m){
    const set=named(w,'anaesthesia');if(!set)return;
    const bag=piece(set,'bellows',s=>{s.of('rubber');for(let i=0;i<8;i++)s.cylinder(0,.022+i*.028,0,.068-.005*(i%2),.068-.005*(i%2),.024,0x2b3532);s.of('metal');s.cylinder(0,.245,0,.074,.074,.012,0xa9b1ab);s.of();},.26,1.105,.14);
    m.add(set,{id:'THEATRE_BELLOWS',label:'打開麻醉機',long:8.4,hold:1.4,when:2.2,say:['風箱起來，又下去。面罩那一頭，沒有接人。','它還在替一個人呼吸。單子上寫：不詳男。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,7);},
      play:t=>{bag.scale.y=1-.62*(t>0&&t<8.4?Math.sin(Math.min(P,(t%2.1)/2.1*P))**2:0);}});
  },
  '5f_sterile'(w,m){
    const set=named(w,'steriliser');if(!set)return;
    const steam=[0,1,2].map(i=>glow(set,'steam',96,96,c=>{const g=c.createRadialGradient(48,48,4,48,48,46);g?.addColorStop?.(0,'rgba(214,226,222,.62)');g?.addColorStop?.(1,'rgba(214,226,222,0)');c.fillStyle=g||'#d6e2de';c.fillRect(0,0,96,96);},.62,.62,-.06+i*.07,1.42+i*.18,.05*i));
    m.add(set,{id:'STERILISER',label:'轉開滅菌鍋',long:6.4,hold:2.2,when:1.8,say:['蒸氣散掉，裡面只有一包器械。籤條寫著：10/12，不詳男。','同一包。沒有人來領，它就再煮一次。'],sound:(s,p)=>S.spraySound(s,p,3.4),
      play:t=>steam.forEach((puff,i)=>{lit(puff,.85*swell(t,.2+i*.25,.9+i*.25,2.4+i*.3,5.6));puff.position.y=1.42+i*.18+.22*ramp(t,.2,5.6)*(t>=6.4?0:1);})});
  },
  '5f_recovery'(w,m){
    const cloth=piece(w.group,'recovery-sheet',s=>{s.of('cloth');s.sheet(0,0,0,.74,1.30,0x9fb0a4,0,(x,z)=>.10*Math.exp(-(x*x*9+z*z*1.8))+.008*Math.sin(z*17+x*9));s.of();},-9.62,.665,-18.45,H);
    m.add(cloth,{id:'RECOVERY_BED',label:'看看裡面那張床',long:7.2,hold:2.6,when:2.4,say:['薄被慢慢塌下去，又鼓起來。底下沒有人。','又鼓起來一次。床尾掛著牌子：「醒來先問一句，您叫什麼名字。」'],sound:(s,p)=>S.slideSound(s,p,1.8),
      play:t=>{cloth.scale.y=1-.82*swell(t,.4,2.2,3.6,6.4);}});
  },
  '5f_icu'(w,m){
    // The one screen that is on, over the bed with nobody in it.
    const screen=w.group.getObjectByName('Upper_SixthScreen');if(!screen)return;
    const {x,y,z}=screen.position,flat=glow(w.group,'icu-flat',360,280,c=>{c.fillStyle='#160b0a';c.fillRect(0,0,360,280);c.strokeStyle='#e0563c';c.lineWidth=5;c.strokeRect(5,5,350,270);c.lineWidth=4;for(const v of [96,170,240]){c.beginPath();c.moveTo(14,v);c.lineTo(262,v);c.stroke();}c.fillStyle='#e0563c';c.font='bold 40px monospace';c.textAlign='right';for(const v of [104,178,250])c.fillText('0',346,v);c.textAlign='left';},.28,.225,x+.003,y,z,H);
    m.add(screen,{id:'ICU_ALARM',label:'按掉六床的警報',long:7.4,hold:2.2,when:4.0,say:['線平了，過三秒，又自己跳起來。床上沒有人。','又平了，又跳起來。呼吸那一格一直寫著十六。'],sound:(s,p)=>{S.clickSound(s,p);S.beatSound(s,p,[.1,.5,.9,3.9,4.7,5.5,6.3]);},play:t=>lit(flat,t>.15&&t<3.7?1:0)});
    // Isolation: the ribbons in the grille show which way the air goes.
    const grille=piece(w.group,'air-grille',s=>{s.of('metal');s.rounded(0,0,0,.46,.26,.05,.010,0x7f8a85);s.of('plain');s.box(0,0,.026,.40,.20,.003,0x131a1a);s.of('metal');for(let i=0;i<6;i++)s.box(0,-.08+i*.032,.030,.40,.008,.012,0x98a19b,0,0,.5);s.of();},6.1,2.26,-14.89);
    const ribbons=piece(w.group,'air-ribbons',s=>{s.of('plain');for(let i=0;i<4;i++)s.box(-.14+i*.093,-.13,.0,.014,.27,.002,[0xd2d1c5,0xa04a44][i%2]);s.of();},6.1,2.32,-14.85);
    m.add(grille,{id:'ISOLATION_AIR',label:'看看通風口的紙條',long:8,hold:1.6,when:2.4,say:['紙條飄起來，又貼回去。一下進，一下出，像呼吸。','又飄了一次。隔離室裡的床墊是捲起來的，沒有人躺。'],sound:(s,p)=>S.spraySound(s,p,1.4),
      play:t=>{ribbons.rotation.x=-1.15*(swell(t,.2,1.4,1.8,3.0)+swell(t,3.4,4.6,5.0,6.2)*.8+swell(t,6.4,6.9,7.2,7.9)*.4);}});
  },
  '5f_dialysis'(w,m){
    // The one machine that is on.
    const set=named(w,'dialysis-machine-on');if(!set)return;
    const wheels=[-.11,.12].map((x,i)=>piece(set,'pump-wheel-'+i,s=>{s.of('metal');s.box(0,0,0,.125,.026,.014,0x23292a);s.cylinder(0,0,.004,.020,.020,.022,0xa9b1ab,H);for(const e of [-1,1])s.cylinder(e*.055,0,.006,.014,.014,.024,0xc6ccc6,H);s.of();},x,1.27,.226));
    m.add(set,{id:'DIALYSIS_PUMP',label:'看一下 5 號機',long:7,hold:3,when:1.4,say:['轉子轉了一圈又一圈，管子裡沒有血。螢幕從 20:00 一直數到現在。','又轉起來了。沒有人來按結束，姓名那一格只寫「小朋友」。'],sound:(s,p)=>S.motorSound(s,p,5.6),
      play:t=>wheels.forEach((wheel,i)=>{wheel.rotation.z=(i?-1:1)*P*6*ramp(t,.2,6.6)*(t>=7?0:1);})});
  },
  '5f_weigh'(w,m){
    const set=named(w,'scale');if(!set)return;
    const needle=piece(set,'scale-needle',s=>{s.of('plain');s.box(0,.050,0,.008,.115,.003,0x8d3b30);s.cylinder(0,0,.002,.012,.012,.006,0x2b3230,H);s.of();},0,1.41,-.229);
    m.add(set,{id:'DIALYSIS_SCALE',label:'站上體重秤',long:7.6,hold:4,when:3.0,say:['指針過了我的體重，又退回來，停在二十一公斤。','又是二十一。牆上的體重表，第五格每次都寫這個數字。'],sound:(s,p)=>{S.slideSound(s,p,.5);S.clickSound(s,p);},
      play:t=>{needle.rotation.z=2.51-3.1*swell(t,.2,1.3,1.7,2.6)-1.15*swell(t,1.8,2.7,6.2,7.4);}});
  },
  '5f_water'(w,m){
    const board=piece(w.group,'gauge-board',s=>{s.of('metal');s.box(0,0,0,1.12,.26,.03,0x59645d);for(let i=0;i<4;i++){s.cylinder(-.40+i*.267,0,.02,.09,.09,.03,0xa9b1ab,H,0,24);s.of('plain');s.cylinder(-.40+i*.267,0,.037,.078,.078,.006,0xd2d1c5,H,0,24);s.of('metal');}s.box(.40,-.105,.018,.12,.03,.006,0x6a4c86);s.of();},13.25,1.62,-18.60);
    const needles=[0,1,2,3].map(i=>piece(w.group,'gauge-needle-'+i,s=>{s.of('plain');s.box(0,.030,0,.007,.066,.004,0x7d3b31);s.of();},13.25-.40+i*.267,1.62,-18.60+.044));
    m.add(board,{id:'WATER_GAUGES',label:'敲一下壓力錶',long:6.4,hold:2.4,when:1.8,say:['三個錶一起掉到零。只有貼紫色膠帶的那個沒有動。','又掉了。底下有鉛筆字：「02:17 四個一起掉。」'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3);},
      play:t=>needles.forEach((n,i)=>{n.rotation.z=.7-(i<3?1.55*swell(t,.2+i*.18,1.1+i*.18,3.6,6):.10*Math.sin(t*14)*swell(t,.2,.4,5,6.2))-(t>0&&t<6.4?.0:0);})});
  },
  '7f_day'(w,m){
    const set=named(w,'television');if(set){
      const show=(key,people)=>glow(set,key,320,250,c=>{c.fillStyle='#1c2621';c.fillRect(0,0,320,250);c.fillStyle='#31413a';c.fillRect(0,150,320,100);c.fillStyle='#8a6a40';c.fillRect(96,38,128,70);c.fillStyle='#141c18';for(const x of [138,182])c.fillRect(x,38,5,70);for(let i=0;i<4;i++){const x=70+i*60;c.fillStyle='#4a5a50';c.fillRect(x-17,112,34,52);c.fillRect(x-20,160,40,8);if(people)figure(c,x,150,.42,'#0c1412');}c.fillStyle='#a9b8a8';c.fillRect(54,196,212,9);for(let i=0;i<4;i++)c.fillRect(72+i*58,186,9,10);c.fillStyle='rgba(190,214,196,.10)';for(let y=0;y<250;y+=5)c.fillRect(0,y,320,2);c.fillStyle='#b9cfc0';c.font='bold 22px monospace';c.fillText('7F',14,30);},.435,.335,-.08,.895,.2125);
      const full=show('tv-four',true),none=show('tv-none',false);
      m.add(set,{id:'DAYROOM_TV',label:'打開電視',long:8,hold:2.4,when:2.0,say:['畫面是這間交誼廳。四張椅子都有人坐，背對著鏡頭。','同一個畫面。椅子空了，茶還在。'],sound:(s,p)=>S.staticSound(s,p,3),
        play:(t,n)=>{const on=(t>.25&&t<.4||t>.6?.92:0)*(1-ramp(t,6.6,7.8));lit(full,n%2?on:0);lit(none,n%2?0:on);}});
    }
    const table=w.group.getObjectByName('Upper_Mahjong');if(!table)return;
    const tile=piece(table,'blank-tile',s=>{s.of('plain');s.box(0,.002,0,.036,.018,.050,0xe6e0cc);s.box(0,-.0095,0,.0365,.006,.0505,0x3f6a55);s.box(0,.0113,0,.027,.0006,.040,0x495f6b);s.box(0,.0117,0,.022,.0006,.035,0xe6e0cc);s.of();},.20,.748,.10);
    m.add(table,{id:'MAHJONG_TILE',label:'翻開一張牌',long:6.4,hold:2.8,when:1.6,say:['我翻開一張牌，是白板。上面什麼字也沒有。','再翻一張，還是白板。四個人都不要的那一張。'],sound:(s,p)=>S.clickSound(s,p),
      play:t=>{const k=swell(t,.2,1.0,4.8,6.0);tile.rotation.z=P*(1-k);tile.position.y=.748+.09*Math.sin(P*k)+.004*k;}});
  },
  '7f_701'(w,m){
    const chest=named(w,'care-chest-0');if(!chest)return;
    const dial=glow(chest,'radio-dial',96,40,c=>{c.fillStyle='#ffcf7a';c.fillRect(0,0,96,40);c.fillStyle='#5a2a18';for(let i=0;i<9;i++)c.fillRect(8+i*10,8,2,i%2?10:18);c.fillStyle='#c0402c';c.fillRect(56,2,3,36);},.062,.032,.15,.77,.0135);
    m.add(chest,{id:'BEDSIDE_RADIO',label:'轉一下收音機',long:8,hold:3,when:2.0,say:['收音機在播尋人：「不詳男的家屬，請到一樓批價窗口。」','又播了一次。後面多一句：「無人回應。」'],sound:(s,p)=>S.staticSound(s,p,5),play:t=>lit(dial,(t>.2?1:0)*(.75+.25*Math.sin(t*9))*(1-ramp(t,6.6,7.8)))});
  },
  '7f_702'(w,m){
    // Down the pipe beside the bed of the man who used to sit at a telegraph.
    const pipe=piece(w.group,'riser',s=>{s.of('metal');s.cylinder(0,1.6,0,.035,.035,3.18,0x7d8883,0,0,12);for(const y of [.35,1.95,2.85])s.box(0,y,-.05,.12,.03,.10,0x59645d);s.cylinder(0,1.12,0,.055,.055,.12,0x9c8450);s.cylinder(0,1.12,.075,.018,.018,.09,0x9c8450,H);s.ring(0,1.12,.125,.095,.012,0x7d3b31);for(let i=0;i<2;i++)s.box(0,1.12,.125,.18,.014,.010,0x7d3b31,i*H);s.of();},-2.02,0,-21.42),beats=[...[0,1,2,3].map(i=>.5+i*.36),...Array.from({length:9},(_,i)=>2.9+i*.36)];
    m.add(pipe,{id:'RISER_KNOCK',label:'摸一下水管',long:7.4,hold:.52,when:2.4,say:['水管在響。四下，停一下，又九下。從底下傳上來的。','又是四下、九下。小本子的最後一頁，也是這樣畫的。'],sound:(s,p)=>S.knockSound(s,p,beats,310),
      play:t=>{let k=0;for(const at of beats)if(t>at&&t<at+.16)k=1-(t-at)/.16;pipe.position.x=-2.02+.014*k*Math.sin(t*120+1);pipe.rotation.z=.006*k;}});
  },
  '7f_703'(w,m){
    const pile=named(w,'named-clothes');if(!pile)return;
    const collar=piece(pile,'white-collar',s=>{s.of('cloth');s.box(0,.006,.085,.34,.012,.17,0xe0dfd3);s.box(0,.013,.11,.18,.006,.07,0xd2d1c5);s.of('plain');s.box(0,.0175,.12,.12,.002,.030,0xf4eed8);s.of('metal');s.cylinder(.075,.020,.12,.0016,.0016,.05,0xa9b1ab,H,.4,4);s.of();},0,.362,-.02);
    m.add(pile,{id:'BLANK_LABEL',label:'翻開白袍的領口',long:7,hold:3,when:1.8,say:['名條縫得很整齊，上面沒有字。','針還別在旁邊，線也穿好了。她在等那個人來講名字。'],sound:(s,p)=>S.flutter(s,p),play:t=>{collar.rotation.x=-1.15*swell(t,.3,1.5,4.9,6.6);}});
  },
  '7f_quiet'(w,m){
    const set=w.group.getObjectByName('Upper_Altar');if(!set)return;
    // Two halves of one shape; both flat sides up is a laugh, not an answer.
    const half=s=>{s.of('wood');for(let i=0;i<7;i++){const a=(i-3)*.36;s.block(Math.sin(a)*.052,.010,Math.cos(a)*.052-.030,.030-.003*Math.abs(i-3),.022,.034,.008,0x9a3a2a,0,a);}s.box(0,.0215,.014,.050,.001,.018,0xc98a5a);s.of();},rest=[[-.30,.830,.50],[-.22,.830,.47]],fall=[[-.42,.022,1.18],[.16,.022,1.34]],blocks=[0,1].map(i=>piece(set,'moon-block',half,...rest[i]));
    m.add(set,{id:'MOON_BLOCKS',label:'擲一次筊',long:8,hold:3.4,when:2.0,say:['兩片都是平的那一面朝上，笑筊。沒有答應，也沒有說不。','我問：他叫什麼名字。又是笑筊。'],sound:(s,p)=>S.ballSound(s,p,[1.05,1.22,1.33]),
      play:t=>blocks.forEach((b,i)=>{const up=ramp(t,.2,.7),down=ramp(t,.7,1.15),back=ramp(t,6.4,7.7),k=down*(1-back),[x,y,z]=rest[i],[u,v,q]=fall[i];b.position.set(x+(u-x)*k,y+(v-y)*k+.24*(up*(1-down)+Math.sin(P*back)*(back<1?1:0)),z+(q-z)*k);b.rotation.set(t>0&&t<8?P*6*down*(1-down):0,(1.4+i*1.9)*k,0);})});
  },
  '7f_bath'(w,m){
    const tub=named(w,'high-tub');if(!tub)return;
    const chair=piece(tub,'hoist-seat',hoistSeat,-.72,1.36,0);
    m.add(tub,{id:'BATH_HOIST',label:'按下升降椅',long:8.6,hold:4,when:3.0,say:['椅子自己降下去，停在水面的高度，等了一下，再升上來。','又降了一次。帶子是扣好的，裡面沒有人。'],sound:(s,p)=>S.motorSound(s,p,7),play:t=>{chair.position.y=1.36-.62*swell(t,.4,3.2,4.8,8.2);}});
  },
  '7f_laundry'(w,m){
    let set=null;w.group.traverse(o=>{if(o.name==='Wing_washer'&&Math.abs(o.position.z+8.45)<.05)set=o;});if(!set)return;
    const drum=piece(set,'washer-drum',s=>{s.of('cloth');for(let i=0;i<3;i++){const a=i*2.09;s.rounded(Math.cos(a)*.10,Math.sin(a)*.10,0,.19,.12,.03,.03,i?0xb9bdb0:0xd2d1c5);}s.box(.04,-.02,.018,.30,.05,.012,0xd2d1c5,.6);s.of('plain');s.box(-.07,.08,.020,.07,.035,.004,0x9c5a30,.4);s.of();},0,.86,.492);
    m.add(set,{id:'LAUNDRY_DRUM',label:'按一下洗衣機',long:8,hold:2.5,when:2.4,say:['一件白袍貼著玻璃轉過去。袖口焦了一圈，洗不掉。','又轉過來。口袋裡掉出一張手圈，姓名是空的。'],sound:(s,p)=>S.motorSound(s,p,6.4),play:t=>{drum.rotation.z=P*10*ramp(t,.2,7.6)*(t>=8?0:1);}});
  },
  '7f_props'(w,m){
    const cart=w.group.getObjectByName('Wing_PracticeTrolley');if(!cart)return;
    const bag=piece(cart,'rescue-bag',s=>{s.of('rubber');s.oval(0,0,0,.13,.072,.072,0x4b6b7a);s.cylinder(.15,0,0,.022,.030,.05,0x2b3532,0,H);s.cylinder(-.15,0,0,.030,.022,.05,0x2b3532,0,H);s.lathe(.235,-.02,0,[[.055,0],[.062,.02],[.03,.05],[.018,.07]],0x8fae9c,undefined,14);s.of();},-.02,.985,.02);
    m.add(cart,{id:'RESCUE_BAG',label:'壓一下急救球',long:6.4,hold:1.0,when:1.6,say:['球癟下去，又自己鼓起來。鼓起來的聲音像有人吸了一口氣。','這一次我沒有壓，它先癟了。'],sound:(s,p)=>S.spraySound(s,p,.8),play:t=>{const k=swell(t,.1,.6,1.4,2.4)+swell(t,3.2,3.7,4.4,5.8);bag.scale.y=1-.55*k;bag.scale.z=1+.18*k;}});
    // Its blank side hangs outward until somebody turns it.
    const board=named(w,'band-board');if(!board)return;
    const band=piece(board,'teaching-band',teachingBand,.243,.146,.075),name=glow(band,'band-name',162,58,c=>{c.fillStyle='#e4e0cf';c.fillRect(0,0,162,58);c.fillStyle='#26332d';c.font='bold 40px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('安妮',81,31);},.150,.054,0,-.172,.0335);
    m.add(board,{id:'TEACHING_BAND',label:'看看教學用的手圈',long:7.6,hold:3,when:1.8,say:['手圈的姓名欄寫著「安妮」。人偶有名字，那天晚上送來的人沒有。','扣子沒有剪開，圈是空的。手是自己抽出去的。'],sound:(s,p)=>S.flutter(s,p),
      play:t=>{const k=swell(t,.2,1.4,5.6,7.2);band.rotation.set(0,P*(1-k),.16*k*Math.sin(t*2.6));band.scale.setScalar(1+.35*k);band.position.set(.243-.08*k,.146,.075+.10*k);lit(name,k>.5?1:0);}});
  },
  '7f_terrace'(w,m){
    scarecrowMoment(w,m,{ramp,swell},S);
    let line=null;w.group.traverse(o=>{if(o.name==='Upper_SheetLine'&&Math.abs(o.position.z+5.0)<.05)line=o;});if(!line)return;
    const who=glow(w.group,'terrace-shadow',256,400,c=>soft(c,()=>figure(c,128,232,1.18,'#141d20'),7),.98,1.52,10.22,1.18,-4.92);
    m.add(line,{id:'TERRACE_SHEET',label:'撥一下床單',long:7.4,hold:3,when:2.0,say:['床單後面站著一個人的影子，跟我一樣高，手也抬著。','我再撥一次。後面只有欄杆，跟四樓窗口的燈。'],sound:(s,p)=>S.flutter(s,p),play:(t,n)=>lit(who,(n%2?.85:.45)*swell(t,.5,1.6,4.2,5.4))});
  },
  '7f_activity'(w,m){
    const set=named(w,'sewing-machine');if(!set)return;
    const wheel=piece(set,'sewing-wheel',s=>{s.of('metal');s.ring(0,0,0,.062,.012,0x98a19b,0,H);for(let i=0;i<2;i++)s.box(0,0,0,.010,.110,.012,0x7f8a85,0,0,i*H);s.oval(.018,.052,0,.012,.012,.012,0x2b3230);s.of();},.315,1.03,0),needle=piece(set,'sewing-needle',s=>{s.of('metal');s.cylinder(0,-.02,0,.0042,.0042,.09,0xc6ccc6,0,0,8);s.box(0,.022,.012,.026,.020,.020,0xa9b1ab);s.of();},-.17,.865,.045);
    m.add(set,{id:'SEWING_MACHINE',label:'看看裁縫車',long:7.6,hold:2.1,when:2.6,say:['踏板自己動了。針走了一排，布上沒有線。','又走了一排。針孔排成四個，空一格，九個。'],sound:(s,p)=>S.motorSound(s,p,5.4),
      play:t=>{const k=t>0&&t<7.6?ramp(t,.3,1.2)*(1-ramp(t,5.6,7.0)):0;wheel.rotation.x=P*14*ramp(t,.3,7.0)*(t>=7.6?0:1);needle.position.y=.865-.028*k*Math.abs(Math.sin(t*11));}});
  }
});
