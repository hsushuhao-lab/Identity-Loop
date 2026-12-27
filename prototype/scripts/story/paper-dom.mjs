// A page made of paper: just enough of a document for the sheets of ui/HandPanels.js to be opened, read and pressed without
// a browser. Nothing is laid out and nothing is drawn. pageTime(n) lets the pauses of the page pass n times as fast.
const dash=key=>key.replace(/-(\w)/g,(_,c)=>c.toUpperCase());
const ink=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?t=>({width:String(t).length*20}):()=>({addColorStop(){}}),set:(o,k,v)=>{o[k]=v;return true;}});
export class Leaf{
  constructor(tag){Object.assign(this,{tagName:tag.toUpperCase(),children:[],parent:null,attributes:{},dataset:{},listeners:{},own:'',disabled:false,hidden:false,className:''});this.style={setProperty(k,v){this[k]=v;}};
    this.classList={add:(...c)=>{this.className=[...new Set([...this.className.split(' '),...c])].join(' ').trim();},remove:(...c)=>{this.className=this.className.split(' ').filter(x=>!c.includes(x)).join(' ');},contains:c=>this.className.split(' ').includes(c),toggle:(c,on=!this.classList.contains(c))=>{this.classList[on?'add':'remove'](c);return on;}};}
  get textContent(){return this.own+this.children.map(c=>typeof c==='string'?c:c.textContent).join('');}
  set textContent(v){this.own=String(v);this.children=[];}
  setAttribute(k,v){this.attributes[k]=String(v);if(k==='class')this.className=String(v);if(k==='id')this.id=String(v);if(k.startsWith('data-'))this.dataset[dash(k.slice(5))]=String(v);}
  getAttribute(k){return this.attributes[k]??null;}
  append(...list){for(const c of list){if(c&&typeof c==='object')c.parent=this;this.children.push(c);}}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null;}
  get isConnected(){let top=this;while(top.parent)top=top.parent;return top===page.body;}
  get firstChild(){return this.children[0]||null;}get lastChild(){return this.children.at(-1)||null;}
  addEventListener(type,fn){(this.listeners[type]??=new Set()).add(fn);}removeEventListener(type,fn){this.listeners[type]?.delete(fn);}
  emit(type,event={}){const e={type,currentTarget:this,target:this,detail:1,preventDefault(){},stopPropagation(){},...event};for(const fn of [...this.listeners[type]||[]])fn(e);}
  click(){if(!this.disabled&&!this.hidden)this.emit('click');}
  focus(){page.activeElement=this;}
  all(test){const out=[];for(const c of this.children)if(typeof c==='object'){if(test(c))out.push(c);out.push(...c.all(test));}return out;}
  querySelectorAll(tag){return this.all(c=>c.tagName===tag.toUpperCase());}
  getContext(){return ink;}
}
const heard=new Leaf('window');
export const page={activeElement:null,body:null};
/** Puts the page in place of whatever document there is. */
export function openPage(){
  page.body=new Leaf('body');const before=globalThis.document||{};
  globalThis.document=new Proxy(before,{get:(o,k)=>k==='body'?page.body:k==='activeElement'?page.activeElement:k==='createElement'?tag=>new Leaf(tag):k==='addEventListener'?(type,fn)=>heard.addEventListener('doc-'+type,fn):k==='removeEventListener'?(type,fn)=>heard.removeEventListener('doc-'+type,fn):k==='exitPointerLock'?()=>{}:o[k]});
  globalThis.addEventListener=(type,fn)=>heard.addEventListener(type,fn);globalThis.removeEventListener=(type,fn)=>heard.removeEventListener(type,fn);return page;
}
/** A key goes to the window first, then to the document, unless somebody keeps it. */
export function key(type,code,more={}){let kept=false;const event={type,code,repeat:false,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){kept=true;},...more};for(const at of [type,'doc-'+type])for(const fn of [...heard.listeners[at]||[]]){if(!kept)fn(event);}return kept;}
export const byId=id=>page.body.all(c=>c.id===id)[0]||null;
export const byData=(name,value,root=page.body)=>root.all(c=>c.dataset[name]===value)[0]||null;
export const byClass=(name,root=page.body)=>root.all(c=>c.classList.contains(name))[0]||null;
export const listeners=()=>Object.values(heard.listeners).reduce((n,set)=>n+set.size,0);
export function pageTime(times){const real=globalThis.setTimeout;globalThis.setTimeout=(fn,ms=0,...rest)=>real(fn,ms/times,...rest);return ()=>{globalThis.setTimeout=real;};}
