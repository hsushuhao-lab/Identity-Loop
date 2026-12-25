// The item bar and the page that opens from it. What is carried, and what it says,
// comes from story/CarriedItems.js; this file only draws it. Nothing has to be
// chosen before it is used: a key in the pocket opens its door by itself.
import {carriedItems,itemFor,itemPages} from '../story/CarriedItems.js';
import {picture} from './ItemPictures.js';
import './item-bar.css';

const SLOTS=5;

/** What the bar shows: the first few that matter, and one slot for everything else. */
export function slotsFor(items,room=SLOTS){
  const main=items.filter(item=>!item.optional),rest=items.filter(item=>item.optional);
  const crowded=main.length>room,shown=crowded?main.slice(0,room-(rest.length?0:1)):main;
  const over=main.length-shown.length+rest.length;
  return {shown,more:over>0};
}

export class ItemBar{
  constructor({manager,game,controller,ui,mask=text=>text,canOpen=()=>true,away=()=>false},doc=document){
    Object.assign(this,{manager,game,controller,ui,mask,canOpen,away,doc});
    this.known=null;this.signature='';this.items=[];this.fresh=new Set();
    const bar=this.bar=doc.createElement('div');
    bar.id='item-bar';bar.hidden=true;bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','道具');
    const view=this.view=doc.createElement('div');
    view.id='item-view';view.className='modal-overlay';
    view.setAttribute('role','dialog');view.setAttribute('aria-modal','true');view.setAttribute('aria-labelledby','item-view-title');
    view.innerHTML='<div class="item-window"><header><h2 id="item-view-title">身上的東西</h2><button type="button" class="item-close">收起　<kbd>I</kbd></button></header><div class="item-body"><nav aria-label="身上的東西"></nav><article></article></div></div>';
    doc.body.append(bar,view);
    view.querySelector('.item-close').onclick=()=>this.close();
    view.addEventListener('click',event=>{if(event.target===view)this.close();});
    doc.addEventListener('keydown',event=>this.key(event),true);
    this.timer=setInterval(()=>{if(!doc.hidden)this.refresh();},500);
    this.refresh();
  }
  get opened(){return this.view.classList.contains('active');}

  refresh(){
    const aimed=this.controller?.currentInteractable,usable=aimed&&itemFor(aimed,this.manager,this.game)?.id;
    const items=this.items=carriedItems(this.manager,this.game);
    const ids=items.map(item=>item.id);
    // Nothing glows for what was already carried when the page was opened.
    if(this.known)for(const id of ids)if(!this.known.has(id)){this.fresh.add(id);setTimeout(()=>{this.fresh.delete(id);},3400);}
    this.known=new Set(ids);
    // Out of the way while somebody is after the player.
    this.bar.classList.toggle('away',!!this.away());
    const signature=JSON.stringify([items.map(item=>[item.id,item.name,item.now]),usable||'',[...this.fresh]]);
    if(signature===this.signature)return;
    this.signature=signature;
    this.draw(usable);
  }
  draw(usable){
    const {doc,bar}=this,{shown,more}=slotsFor(this.items),focused=doc.activeElement?.dataset?.item;
    bar.replaceChildren();
    bar.hidden=!this.items.length;
    if(bar.hidden)return;
    const slot=(id,name,icon,open)=>{
      const button=doc.createElement('button');
      button.type='button';button.dataset.item=id;button.title=name;button.innerHTML=picture(icon);
      const label=doc.createElement('span');label.textContent=name;
      button.setAttribute('aria-label',name);button.append(label);
      button.onclick=()=>this.open(open);
      bar.append(button);
      return button;
    };
    // What fits the thing ahead is never hidden behind the last slot.
    const list=usable&&!shown.some(item=>item.id===usable)?[...shown.slice(0,-1),this.items.find(item=>item.id===usable)]:shown;
    for(const item of list){
      const button=slot(item.id,this.mask(item.name),item.icon,item.id);
      if(item.now)button.classList.add('now');
      if(item.id===usable)button.classList.add('usable');
      if(this.fresh.has(item.id))button.classList.add('fresh');
      if(item.id===focused)button.focus?.();
    }
    if(more){
      const button=slot('more','其他','more',this.items.find(item=>!list.includes(item))?.id);
      if(this.items.some(item=>!list.includes(item)&&this.fresh.has(item.id)))button.classList.add('fresh');
    }
    const key=doc.createElement('kbd');key.textContent='I';key.setAttribute('aria-hidden','true');
    bar.append(key);
  }

  open(id){
    if(this.opened||!this.items.length||!this.controller?.enabled||!this.canOpen())return false;
    this.doc.exitPointerLock?.();
    this.controller.cancelAutoMove?.();this.controller.resetInput?.();this.controller.enabled=false;
    this.view.classList.add('active');
    this.show(this.items.some(item=>item.id===id)?id:this.items[0].id);
    return true;
  }
  close(){
    if(!this.opened)return;
    this.view.classList.remove('active');
    this.ui?.onTerminalClose?.();
  }
  show(id){
    const {doc}=this,nav=this.view.querySelector('nav'),article=this.view.querySelector('article');
    nav.replaceChildren();article.replaceChildren();
    const group=(title,list)=>{
      if(!list.length)return;
      const head=doc.createElement('h3');head.textContent=title;nav.append(head);
      for(const item of list){
        const button=doc.createElement('button');button.type='button';button.dataset.item=item.id;
        button.innerHTML=picture(item.icon);button.append(this.mask(item.name));
        button.setAttribute('aria-current',String(item.id===id));
        button.onclick=()=>this.show(item.id);
        nav.append(button);
      }
    };
    group('帶在身上',this.items.filter(item=>!item.optional));
    group('其他',this.items.filter(item=>item.optional));
    const item=this.items.find(entry=>entry.id===id);
    const part=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;node.textContent=text;article.append(node);return node;};
    part('div','item-picture','').innerHTML=picture(item.icon);
    part('h3','',this.mask(item.name));
    if(item.now)part('div','item-now','跟今晚要查清楚的事有關');
    part('p','item-from',this.mask(item.from));
    for(const text of itemPages(item,this.manager,this.game))part('p','item-page',this.mask(text));
    article.scrollTop=0;
    const current=nav.querySelector('[aria-current=true]');
    current?.focus?.({preventScroll:true});current?.scrollIntoView?.({block:'nearest',inline:'nearest'});
  }

  key(event){
    if(event.ctrlKey||event.altKey||event.metaKey||event.target?.matches?.('input,textarea,select'))return;
    if(event.code==='KeyI'){
      if(event.repeat)return;
      if(this.opened)this.close();else if(!this.open())return;
    }else if(this.opened&&event.code==='Escape')this.close();
    else if(this.opened&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.code)){
      const at=this.items.findIndex(item=>item.id===this.view.querySelector('nav [aria-current=true]')?.dataset.item);
      const order=[...this.items.filter(i=>!i.optional),...this.items.filter(i=>i.optional)];
      this.show(order[(at+(/Down|Right/.test(event.code)?1:-1)+order.length)%order.length].id);
    }else if(this.opened&&!['Tab','Enter','Space'].includes(event.code)){event.stopImmediatePropagation();return;}
    else return;
    event.preventDefault();event.stopImmediatePropagation();
  }
}
