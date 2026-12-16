import {face,printed} from './LiftLanding.js';
import {chalkScenes} from '../story/ShiftStory.js';

const positions={
  first_campus_1f:['lobby',-2,1.02,-6.612,0,.60],
  first_campus_3f:['office',-18.56,1.96,3.638,0,.56],
  first_campus_4f:['ward',6.747,1.045,-6,-Math.PI/2,.59]
};

// Same scrap of a child's exercise book, a different coloured square on each floor.
export function installChalkPage(zone,floor){
  const placement=positions[floor];
  if(!placement||zone.chalkPage)return;
  const [key,x,y,z,yaw,w]=placement;
  const story=chalkScenes[key];
  const map=printed(540,360,c=>{
    c.fillStyle='#ebdcae';c.fillRect(5,9,530,347);
    c.fillStyle='#48758444';
    for(let y=39;y<350;y+=32)c.fillRect(6,y,527,2);
    c.fillStyle='#b99960';c.fillRect(205,0,130,32);
    c.fillStyle='#ae483d';c.font='bold 57px serif';c.fillText(story.mark,32,114);
    c.lineJoin='round';
    const stroke=(points,color)=>{
      for(let i=0;i<8;i++){
        c.beginPath();c.globalAlpha=.32;c.strokeStyle=color;c.lineWidth=2+i%3;
        points.forEach(([a,b],j)=>c.lineTo(a+Math.sin(i*j+i)*4,b+Math.cos(i+2*j)*4));
        c.stroke();
      }
      c.globalAlpha=1;
    };
    stroke([[55,217],[101,156],[161,210],[52,217],[56,298],[157,293],[160,210]],'#356950');
    stroke([[85,294],[87,244],[118,246],[118,296]],'#a43b28');
    const boxes=[[336,268],[281,199],[393,199],[336,132],[281,65],[393,65]];
    const ink=['#366384','#a04d32','#307158'];
    boxes.forEach(([a,b],i)=>{
      const color=ink[i%3];
      stroke([[a,b],[a+103,b+3],[a+106,b+63],[a,b+66],[a,b]],color);
      if(i<5){
        c.fillStyle=color;c.font='bold 42px serif';c.fillText(String(i+1),a+37,b+49);
      }
    });
    stroke([[432,273],[449,303],[494,246]],'#a93826');
    c.font='bold 28px serif';c.fillStyle='#663933';c.fillText('小 滿',166,330);
  });
  const page=face(zone.zoneGroup,map,w,w*2/3,x,y,z,yaw);
  page.name='ChalkPage_'+key;page.rotation.z=.04;
  page.userData={interactable:true,type:'chalk_page',id:'chalk:'+key,key,label:'翻看小滿的畫《'+story.mark+'》'};
  zone.chalkPage=page;
  zone.interactables.push(page);
}
