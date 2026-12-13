// The same stub is held at the bedside, clipped to the monitor and examined in hand.
export function ticketFace(back,stage='first'){
  const late=stage==='recording'||stage==='returned',c=document.createElement('canvas');
  c.width=1260;c.height=506;
  const g=c.getContext('2d');
  g.scale(2,2);g.translate(5,4);
  const ink='#254448',red='#a83929',gold='#da8733';
  let seed=504;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function text(s,x,y,sz,color=ink,font='monospace'){
    g.fillStyle=color;g.font='bold '+sz+'px '+font;g.fillText(s,x,y);
  }
  function line(d,color,w=1){
    g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d));
  }
  function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  const card=new Path2D('M0 0H620V221L595 245H0Z');
  g.clip(card);
  const tint=g.createLinearGradient(0,0,560,246);
  ['#dec094','#fff1ce','#f2dfb7','#e0bf8a'].forEach((v,i)=>tint.addColorStop(i/3,v));
  g.fillStyle=tint;g.fillRect(0,0,620,245);
  g.strokeStyle='#8d6a54';g.stroke(card);
  for(let i=0;i<1300;i++){
    g.fillStyle=rand()>.5?'#81674719':'#fffff355';
    g.fillRect(rand()*620,rand()*245,rand()*6,.55);
  }
  if(!back){
    g.fillStyle=ink;g.fillRect(0,12,620,40);
    text('青 嶺 客 運',20,41,24,'#ffebbe','serif');
    text('QINGLING   /   NIGHT LINE',190,39,14,'#f3e0b8');
    text('全 票',511,41,23,'#ffebbe','serif');
    text('醫院站',28,112,37,ink,'serif');text('河岸站',310,112,37,ink,'serif');
    line('M162 99H282L265 92',ink,2);line('M24 133H442 M24 192H442',ink);
    text('末班車',30,172,21,ink,'serif');text('22 : 10',135,173,27);
    text('靠窗',312,172,21,ink,'serif');text('02',387,174,29);
    text('單程有效　／　請留票至下車',26,223,15,ink,'serif');
    text('A 061327',330,225,20,red);
    g.setLineDash([5,5]);line('M472 0V245','#594833',1.4);g.setLineDash([]);
    text('存　根',505,87,22,ink,'serif');text('061327',499,217,23,red);
    g.save();g.translate(545,142);g.rotate(-.20);
    g.strokeStyle=red;g.lineWidth=2;g.beginPath();g.arc(0,0,44,0,7);g.stroke();
    line('M-42 -15H42M-42 15H42',red,1.4);
    text(late?'02:17':'22:10',-34,8,22,red);text(late?'明 日':'當 日',-21,-21,13,red,'serif');
    text('青 嶺',-21,33,13,red,'serif');g.restore();
  }else{
    g.lineCap='round';g.lineJoin='round';
    function crayon(path,color,w=3){
      g.save();g.globalAlpha=.36;
      for(let k=0;k<6;k++){
        g.save();g.translate((rand()-.5)*3,(rand()-.5)*3);line(path,color,w*rand()+.7);g.restore();
      }g.restore();
    }
    crayon('M34 187 Q114 202 218 178T408 183T584 173','#93813f',2);
    crayon('M83 98 C30 39 91 0 107 87 Q120 83 131 89 C155 27 184 64 154 101 C218 190 10 188 83 98Z','#8d4a40',4);
    crayon('M87 80 Q63 29 93 76 M149 81 L142 91','#d36b5a',6);
    crayon('M89 157 L74 193 L153 190 L139 155 M95 197L92 211 M136 193L142 208 M78 178L54 163 M144 172L177 151',red);
    for(let i=0;i<7;i++)crayon('M'+(94+i*6)+' 161l-8 26',red,4);
    dot(94,119,4.2,ink);dot(136,116,4.8,ink);
    crayon('M110 132l9 6 M118 131l-7 9',ink,2);crayon('M78 134l10 -1 M143 131l9 -1','#db7162',5);
    crayon('M498 84Q486 77 479 86L463 120L466 158L579 159L571 86Z','#447066');
    crayon('M478 116L485 94H510V117Z M522 94H559L563 119H522Z','#447066',2);
    for(let t=0;t<5;t++)crayon('M475 '+(130+t*5)+'l93 2',gold,4);
    dot(489,161,10,ink);dot(553,162,10,ink);
    crayon('M503 60Q510 14 537 32C552 48 533 63 512 59Z M486 53l-13 2M500 29l-12 -9M522 18l1 -9 M550 27l9 -9M552 51l16 3',gold);
    g.save();g.translate(202,91);g.rotate(-.04);
    text('媽媽，靠窗的位子',0,0,29,'#3b5871','KaiTi,"DFKai-SB",cursive');
    text('我幫妳留著。',12,46,31,'#3b5871','KaiTi,"DFKai-SB",cursive');
    text('小滿',178,80,21,red,'KaiTi,"DFKai-SB",cursive');g.restore();
    if(late){
      g.save();g.translate(310,212);g.rotate(.017);
      text(stage==='recording'?'媽明早回去。  媽明早回去。':'409-A   ／   已入座',0,0,19,'#842e24','monospace');g.restore();
      dot(536,108,6,ink);line('M528 116Q535 104 545 116',ink,5);
    }
  }
  const fold=g.createLinearGradient(286,0,329,0);
  ['#72472b00','#6b391425','#fffde794','#60432700'].forEach((v,i)=>fold.addColorStop([0,.49,.54,1][i],v));
  g.fillStyle=fold;g.fillRect(280,0,54,246);
  g.fillStyle='#be9566';g.fill(new Path2D('M595 245L590 215L620 221Z'));
  g.globalCompositeOperation='destination-out';
  for(const x of [0,620])for(let y=0;y<=245;y+=10)dot(x,y,3.1,'#000');
  for(const x of [26,587])dot(x,68,6,'#000');
  return c;
}
