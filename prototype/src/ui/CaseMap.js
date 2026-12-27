import {Vector3} from 'three';
import {leads,kinds,floors,signals,verdict} from '../story/OpenCase.js';

const directions=['前方','右前','右側','右後','回頭','左後','左側','左前'];
const objectives={
 office:'進 316 翻交班簿，查誰改了欄名。',
 lin:'問林婉真，為何只點到 32 床。',
 history:'翻看合照，找出名冊上消失的人。',
 bridge:'查對景窗，確認推床是否過橋。',
 bed:'問 408C 病人，誰在火警後改了名冊。',
 order:'核對護理站桌上的轉床單，找經手人。',
 seal:'檢查 409 封條，確認當晚有沒有人進去。'
};
const handles=(o,id)=>o.userData?.id===id||o.userData?.doorId===id;
const point=o=>o.getWorldPosition(new Vector3());
function nextStop(current,target,zone,p){
 const find=id=>zone.interactables.find(o=>o.isObject3D&&o.userData?.interactable&&handles(o,id));
 const stop=(label,id)=>({label,object:find(id)});
 const here=current===target.floor;
 const cross=current[0]!==target.floor[0];
 const gate=current==='B'?(target.floor[0]==='1'?'BRIDGE_FIRST':'BRIDGE_SECOND'):'BRIDGE_ACCESS';
 const room=zone.roomAreas?.find(r=>r.rect&&p.x>r.rect[0]&&p.x<r.rect[2]&&p.z>r.rect[1]&&p.z<r.rect[3]);
 const roomId=({bed:'408',second:'504'})[target.id];
 if(room?.accessDoorId&&room.id!==roomId&&zone.keyedDoors?.[room.accessDoorId]?.closed)return stop('先從 '+room.id+' 出門',room.accessDoorId);
 if(current==='14'||current==='25'){
   const second=current==='25',x=p.x-(second?72:0),prefix=second?'second':'first';
   const station=Math.abs(x)<4.6&&p.z<0&&p.z>-8.6;
   const desk=['lin','order'].includes(target.id);
   if(station&&(!here||!desk)){
     if(here&&p.z<-7.45&&x>3&&!zone.accessDoors[prefix+'_station_ward']?.closed)
       return {label:'穿過門框往病房',object:{getWorldPosition:v=>v.set(second?76:4,1.6,-9.6)}};
     return here?stop('藥車旁・病房出口',prefix+'_station_ward'):stop('出護理站往電梯',prefix+'_ward_inner');
   }
   if(p.z>=2&&here)return stop('進入病房區',prefix+'_ward');
   if(p.z>=0&&p.z<2)return here?stop('穿過第二道門',prefix+'_ward_inner'):stop('出門往電梯',prefix+'_ward');
   if(!here&&p.z<0&&x>4.6)return stop('穿過玻璃門往電梯',prefix+'_ward_glass');
   if(p.z<0&&!station&&(!here||desk))return stop('走回護理站',prefix+'_station_ward');
   if(here&&roomId&&room?.id!==roomId)return stop(roomId+' 病房門','room_'+roomId);
 }
 if(!here){
   const office=zone.levelInstance?.office316;
   if(current==='13'&&office&&p.z>2.5&&p.x>office.x1&&p.x<office.x2){
     const x=office.door,aligned=Math.abs(p.x-x)<.46;
     return {label:'從 316 門口回走廊',object:{getWorldPosition:v=>v.set(x,1.55,aligned?1.8:3.25)}};
   }
   if(current==='B'||(cross&&['18','22'].includes(current)))return stop(current==='B'?(target.floor[0]==='1'?'往第一院區':'往第二院區'):'進入天橋',gate);
   return {label:'電梯往 '+(cross?(current[0]==='1'?'8F 天橋':'2F 天橋'):floors[target.floor]),object:zone.interactables.find(o=>o.userData?.type==='elevator')};
 }
 if(target.id==='office'&&!zone.levelInstance?.officeDoorOpen)return stop('開啟 316 房門','316_OFFICE_DOOR');
 const ids=signals[target.id];
 if(target.id==='order'){
   const sheets=ids.slice(0,2).map(find).filter(Boolean);
   if(sheets.length)return {label:target.label,object:sheets.sort((a,b)=>point(a).distanceToSquared(p)-point(b).distanceToSquared(p))[0]};
 }
 return {label:target.label,object:ids.map(find).find(Boolean)};
}

export class CaseMap{
 constructor(game){
   this.game=game;
   const hud=document.createElement('aside');hud.id='rounds-hud';
   hud.innerHTML='<button id="open-rounds">待辦任務　<span></span>　<kbd>M</kbd> 院區圖</button><p></p><div><b>↑</b><strong></strong></div><small></small><em hidden>查看其他地點中　按 G 回到班表</em>';
   document.body.append(hud);this.hud=hud;
   const modal=document.createElement('div');modal.className='modal-overlay';modal.id='rounds-map';
   modal.innerHTML='<section><header>青嶺醫療中心　／　夜班調查 <button>返回現場　Esc</button></header><h2>第 33 床</h2><p></p><article><div><canvas width="700" height="510"></canvas><p></p><small>▲ 你的朝向　◆ 指引　▣ 電梯　▥ 門　● 線索</small></div><nav></nav></article><footer></footer></section>';
   document.body.append(modal);this.modal=modal;
   modal.querySelector('header button').onclick=()=>this.close();
   hud.querySelector('button').onclick=()=>this.open();
   document.addEventListener('keydown',ev=>{
     if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.matches('input,textarea,select'))return;
     if(ev.code==='KeyG'&&game.canAct()){
       game.data.target=null;game.save();this.update();return;
     }
     if(['KeyM','KeyH','Escape'].includes(ev.code)&&this.active){ev.preventDefault();ev.stopImmediatePropagation();this.close();}
     else if(['KeyM','KeyH'].includes(ev.code)&&game.canAct()){ev.preventDefault();ev.stopImmediatePropagation();this.open();}
   },true);
 }
 close(resume=true){
   this.active=false;this.modal.classList.remove('active');
   if(resume)this.game.ui.onTerminalClose();
 }
 open(){
   const g=this.game;
   if(!g.canAct())return;
   this.active=true;g.controller.enabled=false;g.controller.cancelAutoMove();document.exitPointerLock?.();
   this.modal.classList.add('active');
   const nav=this.modal.querySelector('nav');nav.replaceChildren();
   const {found}=verdict(g.data.log),ready=!g.chapter.id;
   this.modal.querySelector('h2').textContent=g.chapter.title;
   this.modal.querySelector('section>p').textContent=ready?(g.data.ending?'這次值班已完成。可自由探索或回看結局。':'三章完成。用隨身對講機做最後決定，不必返回原樓層。'):objectives[g.chapter.id];
   const title=document.createElement('h3');title.textContent='值班進度';nav.append(title);
   for(const [index,id] of g.account.ids.entries()){
     const item=document.createElement('p'),lead=leads.find(l=>l.id===id);
     item.className='mission-step';
     item.textContent=(id in g.data.log?'✓':id===g.chapter.id?'▶':'○')+'　'+(index+1)+'　'+(id===g.chapter.id||id in g.data.log?floors[lead.floor]+' '+lead.label:'待調查');
     nav.append(item);
   }
   if(!ready){
     const b=document.createElement('button'),main=g.suggest();
     b.textContent='回到班表　'+floors[main.floor]+' '+main.label;b.className='focus';
     b.onclick=()=>{g.data.target=null;g.save();this.close()};nav.append(b);
   }
   const extra=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent='查看其他地點';
   extra.append(summary);nav.append(extra);nav.scrollTop=0;
   for(const [i,k] of kinds.entries()){
     const h=document.createElement('h3');h.textContent=k;extra.append(h);
     for(const l of leads.filter(l=>l.kind===i)){
       const b=document.createElement('button');b.textContent=floors[l.floor]+'　'+l.label;
       if(l.id in g.data.log)b.textContent+='　✓';
       if((!ready||g.data.target)&&l.id===g.target.id)b.className='focus';
       b.onclick=()=>{g.data.target=l.id;g.save();this.close()};extra.append(b);
     }
   }
   this.draw();
   const foot=this.modal.querySelector('footer');foot.replaceChildren();
   if(g.data.traces.length){
     const [shared,recorded,owned]=g.data.traces;
     const note=document.createElement('span');
     note.textContent=[g.account.token,shared?'交出證物':'隱瞞證物',recorded===undefined?'':recorded?'證人已錄音':'未錄音',owned===undefined?'':owned?'本人署名':'推給上一班'].filter(Boolean).join(' ・ ');
     note.style.color='#fed591';foot.append(note);
   }
   for(const l of found.flat()){
     const span=document.createElement('span');span.textContent=l.proof;foot.append(span);
   }
   if(ready){
     const finish=document.createElement('button');finish.textContent=g.data.ending?'回看交班結果':'用隨身對講機交班';
     finish.className='focus';finish.onclick=()=>{this.close(false);g.finish()};nav.insertBefore(finish,extra);
   }
 }
 stop(){
   const g=this.game;
   if(!g.data.target&&!g.chapter.id)return {label:g.data.ending?'自由探索':'用對講機交班'};
   return nextStop(g.floor,g.target,g.zone,g.controller.position);
 }
 update(){
   const g=this.game,{label,object}=this.stop(),ready=!g.chapter.id;
   const set=(sel,v)=>{const e=this.hud.querySelector(sel);if(e.textContent!==v)e.textContent=v};
   set('span',g.chapter.title.split('　')[0]);
   set('p',ready?(g.data.ending?'已完成，可繼續探索。':'按 M 交班，決定名冊的去向。'):floors[g.suggest().floor]+'　'+objectives[g.chapter.id]);
   this.hud.querySelector('em').hidden=ready||!g.data.target||g.data.target===g.chapter.id;
   set('strong',label);
   let heading='';
   if(object){
     const diff=point(object).sub(g.controller.position),f=g.world.camera.getWorldDirection(new Vector3());
     const angle=Math.atan2(f.x*diff.z-f.z*diff.x,f.x*diff.x+f.z*diff.z);
     this.hud.querySelector('b').style.transform='rotate('+angle+'rad)';
     heading=directions[(Math.round(angle*4/Math.PI)+8)%8]+'　'+Math.hypot(diff.x,diff.z).toFixed(1)+' m';
   }
   this.hud.querySelector('b').hidden=!object;
   set('small',g.lift?'對準物件按 E 互動，空處按 E 叫電梯':ready&&!g.data.target?(g.data.ending?'已交班　可繼續探索':'證據已齊　M 可交班'):(heading||floors[g.target.floor])+'　／　E 互動');
 }
 draw(){
   const {floor,zone,controller,world}=this.game,p=controller.position,canvas=this.modal.querySelector('canvas'),ctx=canvas.getContext('2d');
   const walls=zone.colliders.filter(b=>b.max.y>1&&b.min.y<1.85&&b.max.x-b.min.x<90&&b.max.z-b.min.z<90&&!b.isEmpty());
   const pts=walls.flatMap(b=>[b.min,b.max]).concat(p);
   const xs=pts.map(v=>v.x),zs=pts.map(v=>v.z),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
   const scale=Math.min(620/(right-left),416/(bottom-top)),X=x=>350+(x-(left+right)/2)*scale,Y=z=>255+(z-(top+bottom)/2)*scale;
   ctx.fillStyle='#102324';ctx.fillRect(0,0,700,510);
   ctx.fillStyle='#48625e';
   for(const {min:a,max:b} of walls)ctx.fillRect(X(a.x),Y(a.z),Math.max(2,scale*(b.x-a.x)),Math.max(2,scale*(b.z-a.z)));
   ctx.textAlign='center';ctx.font='bold 18px sans-serif';
   for(const r of zone.roomAreas||[])if(r.rect){ctx.fillStyle='#d5dfca';ctx.fillText(r.id==='STORE_ENTRY'?'儲藏':r.id,X((r.rect[0]+r.rect[2])/2),Y((r.rect[1]+r.rect[3])/2)+6)}
   if(floor==='14'||floor==='25'){ctx.fillStyle='#d5dfca';ctx.fillText('值班室',X(floor==='14'?-11:84),Y(7))}
   for(const o of zone.interactables){
     if(!o.isObject3D||!o.userData?.interactable||o.userData.doorLeaf)continue;
     const t=o.userData.type,a=point(o);
     if(t==='elevator'){ctx.fillStyle='#8ae2e4';ctx.fillText('▣ 電梯',X(a.x),Y(a.z));}
     else if(o.userData.doorId||t==='office_316_door'){ctx.fillStyle='#b8b096';ctx.fillRect(X(a.x)-4,Y(a.z)-4,8,8)}
     else if(leads.some(l=>l.floor===floor&&signals[l.id].includes(o.userData.id))){ctx.fillStyle='#dab66c';ctx.beginPath();ctx.arc(X(a.x),Y(a.z),5,0,Math.PI*2);ctx.fill()}
   }
   const {label,object}=this.stop();
   if(object){const t=point(object);ctx.strokeStyle='#f8d490';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(t.x),Y(t.z),13,0,Math.PI*2);ctx.stroke()}
   const f=world.camera.getWorldDirection(new Vector3());
   ctx.save();ctx.translate(X(p.x),Y(p.z));ctx.rotate(Math.atan2(f.x,-f.z));ctx.fillStyle='#fff';ctx.strokeStyle='#102324';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   this.modal.querySelector('article p').textContent=floors[floor]+'　／　下一站　'+label;
 }
}
