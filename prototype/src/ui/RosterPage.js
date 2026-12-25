import { setPortrait } from './DialoguePortrait.js';

const el=(tag,className,text)=>{
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!=null)node.textContent=text;
  return node;
};

// Where a photograph used to be: the paper under it never faded, the corners held.
function tornPhoto(){
  const canvas=el('canvas');canvas.width=420;canvas.height=520;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','照片已經撕掉了');
  const ctx=canvas.getContext('2d');
  const paper=ctx.createLinearGradient(0,0,420,520);paper.addColorStop(0,'#cdb98f');paper.addColorStop(1,'#b59e74');
  ctx.fillStyle=paper;ctx.fillRect(0,0,420,520);
  const [x,y,w,h]=[62,62,296,384];
  ctx.fillStyle='#eadfc4';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#8c74518c';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  // Dried glue, then the one corner of the print that would not come away.
  let seed=409;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(const [cx,cy,d] of [[.24,.2,46],[.72,.17,40],[.48,.52,58],[.22,.8,42]]){
    const glue=ctx.createRadialGradient(x+w*cx,y+h*cy,d*.2,x+w*cx,y+h*cy,d);
    glue.addColorStop(0,'#a78e6614');glue.addColorStop(.86,'#a78e6640');glue.addColorStop(1,'#a78e6600');
    ctx.fillStyle=glue;ctx.fillRect(x,y,w,h);
  }
  ctx.fillStyle='#4a4038';ctx.beginPath();ctx.moveTo(x+w,y+h);ctx.lineTo(x+w-86,y+h);
  for(let i=0;i<=8;i++)ctx.lineTo(x+w-86+i*10.75+r()*7,y+h-4-i*10.5-r()*13);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#231d18';
  for(const [px,py,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){
    ctx.beginPath();ctx.moveTo(px-9*sx,py-9*sy);ctx.lineTo(px+43*sx,py-9*sy);ctx.lineTo(px-9*sx,py+43*sy);ctx.closePath();ctx.fill();
  }
  return canvas;
}

/** One page of the 1998 night roster. A field without a value has been scraped off. */
export function rosterPage(page){
  const card=el('div','personnel-dossier-card');
  const portrait=el('div','personnel-dossier-portrait');
  if(page.scraped)portrait.append(tornPhoto());
  else{
    const photo=el('img','personnel-duty-photo');photo.alt=`${page.name}的證件照`;
    setPortrait(photo,page.name);portrait.append(photo);
  }
  portrait.append(el('div','personnel-dossier-index',`夜班人員名錄　第 ${page.rosterIndex+1} 頁`));

  const copy=el('div','personnel-dossier-copy');
  copy.append(el('small','personnel-dossier-head',page.head),el('h3','',page.name),
    el('div','personnel-dossier-role',page.role?`${page.employeeId}｜${page.role}`:page.employeeId));
  const grid=el('div','personnel-dossier-grid');
  for(const [label,value] of page.fields){
    const field=el('div','personnel-dossier-field'),text=el('span','',value);
    if(!value){text.className='personnel-scraped';text.setAttribute('role','img');text.setAttribute('aria-label','刮掉了');}
    field.append(el('b','',label),text);grid.append(field);
  }
  copy.append(grid,el('div','personnel-dossier-quote',page.remark));
  card.append(portrait,copy);
  return card;
}
