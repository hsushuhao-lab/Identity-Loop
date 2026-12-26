import * as T from 'three';

// Landmarks in the 414px source portraits. Pupil centres, base of the nose,
// lip seam, chin, then the amount of visible skin on each side of the face.
const portraits={
  // The new cast is painted on 512px tiles. Convert the landmarks into
  // the same coordinate space as the original set.
  ...Object.fromEntries(Object.entries({
    mother: [215,199,314,196,265,268,266,312,266,375,120,116],
    director:[213,187,310,184,261,255,264,299,263,367,120,113],
    triage:[211,196,305,194,260,261,260,302,259,364,109,108],
    ward5:[220,210,313,208,269,276,270,321,271,378,110,109],
    patrol:[208,186,307,184,258,256,260,305,260,370,119,115]
  }).map(([key,row])=>[key,row.map(v=>v*414/512)])),
  admin:     [176,153,245,153,209,205,211,235,212,280,85,80],
  lin:       [176,173,253,170,217,231,218,262,217,307,81,81],
  salon:     [170,166,250,165,212,220,213,256,213,305,81,81],
  clerk:     [170,166,250,165,212,222,213,261,213,305,81,81],
  er:        [176,166,256,163,217,221,217,257,218,305,86,85],
  history:   [185,140,265,142,227,189,228,227,228,280,91,85],
  patient:   [172,149,252,143,218,207,221,246,220,297,85,80],
  watch:     [177,162,256,160,218,215,220,249,218,302,92,91],
  cleaner:   [184,154,265,152,228,214,229,256,229,303,86,83],
  volunteer: [170,153,248,154,208,210,208,242,208,300,92,92],
  pharmacist:[171,177,266,177,222,246,223,287,223,341,102,98],
  outpatient:[163,162,260,161,212,224,211,273,211,336,110,108],
  office:    [177,162,273,161,228,230,228,274,228,337,101,98],
  resident:  [177,154,268,154,226,224,226,266,226,319,97,93],
  bridge:    [168,139,261,137,220,207,220,254,220,316,100,96],
  monitor:   [171,146,268,144,222,208,222,249,222,309,103,101],
  log:       [181,144,276,145,230,209,231,257,231,312,108,102],
  second:    [171,141,265,141,216,212,218,251,218,315,103,102],
  technician:[186,125,258,127,223,176,223,213,222,255,79,75],
  rounds:    [170,154,269,153,221,220,221,269,221,326,106,106],
  // The four doctors on one set of landmarks (scripts/build-stalker-face.py).
  stalker:   [160,160,254,160,207,231,207,275,207,331,101,101]
};
const bell=(t,width)=>Math.exp(-((t/width)**2));
export function sculpt(id){
  const [lx,ly,rx,ry,nx,ny,mx,my,cx,cy,left,right]=portraits[id];
  const broad=['volunteer','monitor','outpatient','watch','rounds'].includes(id);
  const rows=[[-.107,.036,.044,cx,cy],[-.090,broad?.064:.059,.083,cx,cy-13],[-.053,broad?.078:.074,.088,mx,my],
    [-.022,.081,.088,nx,ny],[.013,.085,.086,(lx+rx)/2,(ly+ry)/2],[.061,.084,.081,(lx+rx)/2,(ly+ry)/2-(rx-lx)*.69],
    [.085,.074,.069,(lx+rx)/2,(ly+ry)/2-(rx-lx)*.96]];
  const pos=[],uv=[],indices=[],blink=[],speak=[],worry=[],tones=[];
  const cols=48,steps=8;
  for(let j=0;j<=(rows.length-1)*steps;j++){
    const band=Math.min(rows.length-2,Math.floor(j/steps));
    const [y,w,d,u,v]=rows[band].map((a,k)=>T.MathUtils.lerp(a,rows[band+1][k],j/steps-band));
    for(let i=0;i<=cols;i++){
      // The actor looks towards local -Z. Screen right maps to negative local X.
      const angle=(i/cols-.5)*Math.PI,side=Math.sin(angle),x=-side*w,ax=Math.abs(x);
      const nose=.021*bell(x,.014)*bell(y+.021,.016)+.012*bell(x,.012)*bell(y,.028)+.005*bell(ax-.012,.007)*bell(y+.023,.008);
      const eye=bell(ax-.031,.019),socket=eye*bell(y-.013,.013);
      const cheek=.008*bell(ax-.044,.026)*bell(y+.012,.024);
      const lips=bell(x,.025)*bell(y+.053,.011);
      const chin=.008*bell(x,.032)*bell(y+.091,.014);
      const brow=.0038*eye*bell(y-.034,.012);
      const lipRidge=.003*bell(x,.019)*bell(y+.049,.004)+.0025*bell(x,.016)*bell(y+.058,.005);
      const fold=.002*bell(ax-.022+.33*(y+.04),.004)*bell(y+.042,.019);
      const z=-d*Math.cos(angle)**.66-nose+.004*socket-cheek-.004*lips-chin-brow-lipRidge+fold;
      // Round the underside into the throat and lift the angle of the jaw near the ears.
      pos.push(x,y+.019*side**4*bell(y+.098,.037),z+.021*side**8);
      const across=Math.abs(side),span=(side<0?left:right)*(.94-.09*bell(y+.081,.025));
      const pupilOffset=.368+.066*bell(y+.054,.022);
      const px=across<pupilOffset?(rx-lx)*.5*across/pupilOffset:T.MathUtils.lerp((rx-lx)*.5,span,(across-pupilOffset)/(1-pupilOffset));
      // Follow the line of the pupils, tapering the tilt before the chin.
      const slope=(ry-ly)*side/.78*w/.085;
      uv.push((u+Math.sign(side)*px*w/.085)/414,1-(v+slope*(.45+.55*bell(y-.013,.056)))/414);
      const shade=1-(id==='patrol'?.26*bell(y-.042,.038):0)-.21*across**6-.32*bell(y+.11,.013)-.08*bell(y-.066,.022)+.12*socket;
      const flush=cheek*7+lips*.035;
      tones.push(shade*(1+flush),shade*(1-.45*flush),shade*(1-.28*flush));
      blink.push(0,(.012-y)*eye*bell(y-.013,.012)*1.09,-.002*socket);
      const jaw=T.MathUtils.smoothstep(-y,.054,.076)*(.42+.58*bell(x,.051));
      speak.push(.0016*lips,-jaw*.006-.002*lips,jaw*.002-.002*lips);
      worry.push(0,eye*bell(y-.034,.012)*(.005-ax*.084)-.003*bell(ax-.023,.01)*lips,0);
      if(i<cols&&j<(rows.length-1)*steps){
        const a=j*(cols+1)+i,b=a+cols+1;
        indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.morphAttributes.position=[blink,speak,worry].map(a=>new T.Float32BufferAttribute(a,3));
  g.morphTargetsRelative=true;
  g.computeVertexNormals();
  return g;
}
export function fitWitnessFace(head,id,source=id,onReady){
  const skin=new T.MeshStandardMaterial({roughness:.72,vertexColors:true,color:new T.Color(1.19,1.14,1.09)});
  if(id==='patrol')skin.color.setRGB(.83,.82,.82);
  const portrait=new T.Mesh(sculpt(source),skin);
  portrait.name='WitnessFace_'+id;
  portrait.visible=false;
  head.add(portrait);
  if(typeof Image!=='undefined'){
    let released=false;
    skin.addEventListener('dispose',()=>{released=true;});
    new T.TextureLoader().load((import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/'+source+'.webp',map=>{
      if(released){map.dispose();return;}
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4;
      skin.map=skin.emissiveMap=map;
      skin.emissive.setRGB(.115,.104,.093);
      skin.needsUpdate=true;
      // Retain the masked face until its replacement is ready. Keep the back of the skull.
      for(const name of ['EyesAndBrows','FittedMask','MaskLoops','NoseBridge'])head.getObjectByName('Attendant_'+name).visible=false;
      const skull=head.getObjectByName('Attendant_AdultFace');
      skull.scale.set(.94,.80,.75);skull.position.set(0,.014,.018);
      portrait.visible=true;
      onReady?.(portrait);
    });
  }
  return portrait.morphTargetInfluences;
}
