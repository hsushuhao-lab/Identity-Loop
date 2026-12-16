import * as T from 'three';

// Portrait landmarks in pixels. Left/right pupil, nostril centre, lip seam, chin,
// then the visible width of each cheek. Asymmetry compensates for the camera angle.
const portraits={
  lin:    [137,134,194,120,174,165,181,191,186,224,57,55],
  clerk:  [135,123,193,120,164,161,167,191,170,222,55,57],
  er:     [131,128,187,124,162,170,163,193,163,222,54,53],
  history:[160,84,214,87,195,113,198,141,189,178,69,47],
  patient:[128,100,178,80,168,125,180,154,190,185,54,52],
  watch:  [146,123,201,119,175,156,178,183,176,213,65,55],
  cleaner:[137,129,194,118,172,165,179,194,186,225,57,55]
};
const bell=(t,width)=>Math.exp(-((t/width)**2));
function sculpt(id){
  const [lx,ly,rx,ry,nx,ny,mx,my,cx,cy,left,right]=portraits[id];
  const rows=[[-.111,.024,.065,cx,cy],[-.091,.052,.081,cx,cy-9],[-.059,.070,.086,mx,my],
    [-.022,.081,.088,nx,ny],[.013,.085,.086,(lx+rx)/2,(ly+ry)/2],[.061,.084,.081,(lx+rx)/2,(ly+ry)/2-39],
    [.085,.074,.069,(lx+rx)/2,(ly+ry)/2-53]];
  const pos=[],uv=[],indices=[],blink=[],speak=[],worry=[],tones=[];
  const cols=48,steps=8;
  for(let j=0;j<=(rows.length-1)*steps;j++){
    const band=Math.min(rows.length-2,Math.floor(j/steps));
    const [y,w,d,u,v]=rows[band].map((a,k)=>T.MathUtils.lerp(a,rows[band+1][k],j/steps-band));
    for(let i=0;i<=cols;i++){
      // The actor looks towards local -Z. Screen right maps to negative local X.
      const angle=(i/cols-.5)*Math.PI,side=Math.sin(angle),x=-side*w,ax=Math.abs(x);
      const nose=.021*bell(x,.014)*bell(y+.021,.016)+.012*bell(x,.012)*bell(y,.028)+.005*bell(ax-.012,.007)*bell(y+.023,.008);
      const eye=bell(ax-.033,.019),socket=eye*bell(y-.013,.013);
      const cheek=.008*bell(ax-.044,.026)*bell(y+.012,.024);
      const lips=bell(x,.025)*bell(y+.059,.011);
      const chin=.008*bell(x,.032)*bell(y+.091,.014);
      const z=-d*Math.cos(angle)**.65-nose+.004*socket-cheek-.006*lips-chin;
      pos.push(x,y,z);
      const across=Math.abs(side),span=side<0?left:right;
      const px=across<.39?(rx-lx)*.5*across/.39:T.MathUtils.lerp((rx-lx)*.5,span,(across-.39)/.61);
      // Follow the line of the pupils, tapering the tilt before the chin.
      const slope=(ry-ly)*side/.78*w/.085;
      uv.push((u+Math.sign(side)*px*w/.085)/320,1-(v+slope*(.45+.55*bell(y-.013,.056)))/320);
      const shade=1-.21*across**6-.14*bell(y+.11,.011)-.08*bell(y-.066,.022)+.12*socket;
      tones.push(shade,shade,shade);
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
export function fitWitnessFace(head,id){
  const source=({pharmacist:'clerk',outpatient:'er'})[id]||id;
  const skin=new T.MeshStandardMaterial({roughness:.78,vertexColors:true,color:new T.Color(1.55,1.45,1.38)});
  const portrait=new T.Mesh(sculpt(source),skin);
  if(id==='outpatient')skin.color.setRGB(1.84,1.72,1.56);
  portrait.name='WitnessFace_'+id;
  portrait.visible=false;
  head.add(portrait);
  if(typeof Image!=='undefined'){
    new T.TextureLoader().load((import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/'+source+'.webp',map=>{
      map.colorSpace=T.SRGBColorSpace;
      skin.map=skin.emissiveMap=map;
      skin.emissive.setRGB(.34,.31,.27);
      skin.needsUpdate=true;
      // Retain the masked face until its replacement is ready. Keep the back of the skull.
      for(const name of ['EyesAndBrows','FittedMask','MaskLoops','NoseBridge'])head.getObjectByName('Attendant_'+name).visible=false;
      const skull=head.getObjectByName('Attendant_AdultFace');
      skull.scale.set(.966,.94,.78);skull.position.z=.018;
      portrait.visible=true;
    });
  }
  return portrait.morphTargetInfluences;
}
