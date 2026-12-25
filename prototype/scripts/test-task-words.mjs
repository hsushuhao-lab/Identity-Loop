// What the task line names is what the player can touch: a phone for a call, the desk
// for the desk, a photo for a photo, and the person who is named.
import assert from 'node:assert/strict';
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js');
const {PLACES}=await import('../src/story/StoryBindings.js');
const RULES=[
  [/接起|接電話|的電話(響|，|$)/,/電話|分機|話機|手機|PHONE/i],[/警衛台(?!後面)/,/警衛|GUARD/i],[/照片/,/照片|PHOTO|REFLECTION/i],
  [/配電盤/,/配電盤/],[/轉送單/,/轉送單/],[/504B/,/504B/],
  [/林婉真/,/林婉真|護理站|LIN|STATION/i],[/王世榮/,/王世榮|警衛|GUARD/i],[/護理師/,/護理師|護理站|檢傷|NURSE/i],[/病歷/,/病歷|檔案|CHART|RECORD|紀錄|ARCHIVE/i]
];
let goals=0,ruled=0;const wrong=[];
for(const identity of Object.keys(IDENTITY_ROUTES))for(const row of IDENTITY_ROUTES[identity]){
  const step=typeof row==='string'?row:row.step||row.id;
  for(const [i,beat] of (getIdentityRouteScene(step,identity)||[]).entries()){
    const ids=beat.bind?.ids||[];if(!beat.goal||!ids.length)continue;goals++;
    // A person who hands over a named paper, or stands at a named bed, is met there.
    const labels=ids.map(id=>PLACES[id]?.label||'');
    const things=ids.map(id=>id+' '+(PLACES[id]?.label||PLACES[id]?.[2]||'')).join(' / ');
    for(const [words,object] of RULES)if(words.test(beat.goal)){ruled++;if(!object.test(things)&&!labels.some(l=>l.length>3&&beat.goal.includes(l.replace(/ 床邊$/,''))))wrong.push(`${identity} ${step}:${i+1} 「${beat.goal}」 → ${things}`);}
  }
}
assert.deepEqual(wrong,[]);assert(goals>60&&ruled>25,`${goals} goals, ${ruled} checked`);
console.log(`PASS ${goals} task lines, ${ruled} naming a phone, a desk, a picture or a person, all reach what they name`);
