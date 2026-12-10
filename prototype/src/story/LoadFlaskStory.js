// The standalone story module has no imports. Vite emits its content-hashed
// URL, which lets us use a fresh module URL after a failed native import.
let story,request,retry=0,lastIntent;
export function withFlaskStory(open,stillHere,notice){
  lastIntent?.abort();
  if(story){open(story);return;}
  const intent=new AbortController();
  lastIntent=intent;
  const cancel=event=>{if(!event.repeat)intent.abort();};
  for(const event of ['keydown','pointerdown','wheel','visibilitychange']){
    document.addEventListener(event,cancel,{capture:true,passive:true,signal:intent.signal});
  }
  const active=()=>!intent.signal.aborted&&stillHere();
  const hint=setTimeout(()=>{if(active())notice('正在讀取七號寄物。');},450);
  if(!request){
    const url=new URL('./FlaskRecords.js',import.meta.url);
    if(retry)url.searchParams.set('retry',String(retry));
    request=import(/* @vite-ignore */ url.href).then(module=>story=module,error=>{
      request=null;retry++;throw error;
    });
  }
  return request.then(module=>{if(active())open(module);},()=>{
    if(active())notice('七號寄物暫時無法讀取。再按一次互動即可重試。');
  }).finally(()=>{
    clearTimeout(hint);intent.abort();if(lastIntent===intent)lastIntent=null;
  });
}
