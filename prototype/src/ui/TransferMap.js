import {FIRST_FLOORS,SECOND_FLOORS} from '../world/shared/WorldRoutes.js';

const restricted={
  b2_archive:'B2 封存層 · 一院 1F 警衛台後方紫色門',
  b1_dispatch_hub:'B1 調度室 · 後勤工務電梯',
  ward_service_annex:'檢修廊 · 一院 4F 儲藏室',
  phantom_6f:'6F · 留意電梯顯示',
  second_campus_4f_story:'二院 4F · 管制樓層'
};
export function transferMap(from,to){
  const map=document.createElement('section');
  map.className='transfer-map';
  map.setAttribute('aria-label','院區樓層與電梯轉乘');
  const alias=z=>z==='second_campus_std'?'second_campus_5f':z;
  const here=alias(from),target=alias(to);
  function stop(parent,id,label){
    const node=document.createElement('span');
    node.textContent=label;
    if(id===here){node.classList.add('here');node.setAttribute('aria-current','location');}
    if(id===target)node.classList.add('next');
    parent.append(node);
  }
  function line(key,title,floors){
    const row=document.createElement('div');
    const name=document.createElement('b');name.textContent=title;row.append(name);
    for(const n of floors)stop(row,key+'_campus_'+n+'f',n+'F');
    map.append(row);
  }
  line('first','一院',FIRST_FLOORS);
  stop(map,'skybridge','一院 8F ── 天橋 ── 二院 2F');
  line('second','二院',SECOND_FLOORS);
  for(const id of new Set([here,target]))if(restricted[id])stop(map,id,restricted[id]);
  const key=document.createElement('small');
  key.textContent=here===target?'● 現在就在待辦樓層':'● 所在樓層　◇ 待辦樓層';
  map.append(key);
  return map;
}
