// The pieces of a name as a child writes them with a finger on a pane she has breathed on. Drawn
// stroke by stroke on a square of 100, so that it is the same hand on every device and in no font.
export const STROKES=Object.freeze({
  寸:[[[12,35],[50,31],[89,30]],[[61,8],[62,50],[60,84],[50,92],[41,83]],[[25,50],[38,64]]],
  長:[[[31,7],[29,32],[30,55]],[[31,10],[74,8]],[[30,25],[68,23]],[[30,39],[70,37]],[[7,56],[48,54],[93,52]],[[33,56],[31,90],[49,78]],[[70,60],[52,73]],[[46,56],[62,77],[91,92]]],
  豆:[[[17,13],[52,11],[85,12]],[[27,30],[31,55]],[[27,30],[74,27],[69,54]],[[31,54],[69,51]],[[35,62],[42,77]],[[66,60],[56,78]],[[9,89],[50,86],[92,87]]],
  子:[[[25,17],[73,13],[50,37]],[[50,37],[56,60],[51,89],[36,81]],[[8,52],[50,47],[93,48]]],
  戶:[[[68,7],[50,13],[33,17]],[[33,28],[76,25],[73,52]],[[33,52],[73,50]],[[33,20],[32,58],[12,93]]],
  文:[[[46,5],[55,18]],[[9,30],[50,27],[92,27]],[[69,29],[50,62],[12,92]],[[29,32],[54,64],[92,91]]],
  力:[[[14,33],[79,28],[74,70],[62,91],[47,81]],[[47,7],[44,50],[12,92]]],
  東:[[[11,20],[89,17]],[[25,34],[27,64]],[[25,34],[76,31],[73,63]],[[27,49],[73,47]],[[27,64],[73,62]],[[51,4],[49,50],[51,95]],[[47,65],[10,90]],[[53,65],[92,88]]]
});
/** Writes piece into a square of side size with its corner at x,y. The colour is the caller's. */
export function writeWithFinger(c,piece,x,y,size,width=size*.075){
  const k=size/100;c.lineCap=c.lineJoin='round';c.lineWidth=width;
  for(const stroke of STROKES[piece]||[]){
    const at=stroke.map(([u,v])=>[x+u*k,y+v*k]);c.beginPath();c.moveTo(...at[0]);
    if(at.length===2)c.lineTo(...at[1]);
    // Rounded off only a little: a corner stays a corner.
    else for(let i=1;i<at.length;i++){const [ax,ay]=at[i-1],[bx,by]=at[i],n=at[i+1];if(!n){c.lineTo(bx,by);continue;}
      const t=Math.min(.35,14*k/(Math.hypot(bx-ax,by-ay)||1)),s=Math.min(.35,14*k/(Math.hypot(n[0]-bx,n[1]-by)||1));c.lineTo(bx+(ax-bx)*t,by+(ay-by)*t);c.quadraticCurveTo(bx,by,bx+(n[0]-bx)*s,by+(n[1]-by)*s);}
    c.stroke();
  }
}
