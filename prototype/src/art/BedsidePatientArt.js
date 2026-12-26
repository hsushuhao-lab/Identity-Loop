import * as THREE from 'three';
import {clinicalCottonWeave} from './ClinicalCharacterMaterials.js';

const smooth=THREE.MathUtils.smoothstep;
const bell=x=>Math.exp(-x*x);

// Positions, UVs and crease shadows on a continuous piece of fabric. Outer
// rows terminate on the mattress; all folds share normals with their valleys.
function clothSurface(columns,rows,sample){
  const points=[],uvs=[],colors=[],indices=[];
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const u=2*col/columns-1,t=row/rows;
    const [x,y,z,tone]=sample(u,t);
    points.push(x,y,z);uvs.push((u+1)/2,t);colors.push(...tone);
    if(row<rows&&col<columns){
      const a=row*(columns+1)+col,b=a+columns+1;
      indices.push(a,b,a+1,a+1,b,b+1);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

// Height above the mattress, half-width across the body, then loose fabric.
// The folded foot has two toes beneath it; waist and knees break the outline.
const coverProfile=[
  [-.95,0,.165,.307],[-.915,.073,.154,.355],[-.85,.168,.159,.38],
  [-.76,.157,.164,.388],[-.64,.110,.157,.39],[-.52,.161,.173,.402],
  [-.40,.174,.182,.407],[-.25,.151,.184,.411],[-.10,.177,.191,.405],
  [.04,.212,.198,.393],[.165,.239,.202,.365],[.235,.239,.204,.358]
];
const folds=[
  [-.78,.20,-.12,.18,.018],[-.58,-.33,.12,.18,.016],
  [-.47,.43,-.14,.16,.015],[-.26,-.24,.13,.20,.020],
  [-.11,.28,-.09,.20,.015],[.045,-.18,.15,.25,.014]
];
function coverPoint(u,t,bandSide){
  const z0=-.95+1.185*t;
  const edge=Math.abs(u);
  let j=1;while(j<coverProfile.length-1&&coverProfile[j][0]<z0)j++;
  const a=coverProfile[j-1],b=coverProfile[j],mix=smooth(z0,a[0],b[0]);
  const value=i=>THREE.MathUtils.lerp(a[i],b[i],mix);
  const lift=value(1),body=value(2);
  const wristOpening=Math.max(0,bandSide*u)*.175*Math.exp(-(((z0+.11)/.27)**4));
  const x=u*(value(3)-wristOpening);
  // At the wrist the sheet is tucked in beside the arm, leaving the ID free.
  const z=z0+Math.pow(t,7)*(.018*Math.cos(u*3.1)-.044*bandSide*u)+.010*u*(1-t);
  const spread=Math.exp(-((Math.abs(x)/body)**3.6));
  const valley=(.030*bell((z+.83)/.095)+.020*bell((z+.47)/.17))*bell(x/.052);
  let crease=0,shadow=0;
  for(const [at,slant,anchor,reach,height] of folds){
    const offset=z-at-slant*x-.22*x*x, taper=bell((x-anchor)/reach);
    crease+=height*taper*(bell(offset/.023)-.63*bell((offset+.026)/.020));
    shadow+=taper*bell((offset+.026)/.022)*.070;
  }
  const topReturn=.013*bell((t-.933)/.014)-.006*bell((t-.91)/.018);
  const drape=1-Math.pow(edge,3);
  const y=-.176+(lift*spread-valley+crease+topReturn)*drape;
  const stripe=.13*bell((t-.943)/.012)+.07*bell((t-.977)/.008)+.045*bell((edge-.92)/.023);
  const light=.98-shadow-stripe-.055*edge*edge+.045*smooth(t,.925,.96);
  return [x,y,z,[light*(1-stripe*.15),light,light*(1-stripe*.08)]];
}

export function dressBedsidePatient(patient,skin,bandSide){
  const weave=clinicalCottonWeave();
  weave.repeat.set(3.1,4.4);weave.generateMipmaps=true;
  weave.minFilter=THREE.LinearMipmapLinearFilter;weave.magFilter=THREE.LinearFilter;
  const fabric=color=>new THREE.MeshStandardMaterial({color,map:weave,bumpMap:weave,bumpScale:.0014,
    vertexColors:true,side:THREE.DoubleSide,roughness:.96});
  const blanket= new THREE.Mesh(clothSurface(36,68,(u,t)=>coverPoint(u,t,bandSide)),fabric(bandSide<0?0xc3c4ae:0xd7cdb4));
  blanket.name=patient.name+'_Blanket';patient.add(blanket);
  // The V neckline opens toward the sternum; stitched facing follows its lip.
  const gown=new THREE.Mesh(clothSurface(32,18,(u,t)=>{
    const edge=Math.abs(u),width=.241+.029*bell((t-.65)/.34);
    const x=u*width;
    const collarZ=.485-.151*edge-.096*Math.max(0,1-edge/.40);
    const z=THREE.MathUtils.lerp(.09,collarZ,t);
    const shoulder=.099-.028*t+.025*bell((edge-.55)/.20)*t;
    const drape=1-smooth(edge,.58,1);
    const seam=.009*bell((t-.944)/.028);
    const y=-.081+(shoulder+.081)*drape+seam+.006*bell((z-.328-x*.35)/.027);
    const edgeTint=.20*smooth(t,.903,.972)+.065*bell((Math.abs(x)-.167)/.008);
    const light=.98-edgeTint-.055*edge+.025*Math.cos(z*32+x*7);
    return [x,y,z,[light,light,light]];
  }),fabric(bandSide<0?0x78877b:0x8faaa1));
  gown.name=patient.name+'_Gown';patient.add(gown);
  const collarbone=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),skin);
  collarbone.scale.set(.112,.060,.121);collarbone.position.set(0,.004,.405);patient.add(collarbone);
  return blanket;
}

// From chin to crown: width, facial depth, skull depth in metres. More rows
// between cheek and brow preserve the nose bridge and orbital hollows in profile.
const headSections=[
  [0,.018,.047,.030],[.035,.041,.071,.041],[.085,.057,.085,.056],
  [.16,.069,.092,.067],[.25,.077,.097,.075],[.34,.081,.099,.081],
  [.43,.085,.098,.085],[.53,.087,.103,.086],[.63,.086,.108,.087],
  [.74,.085,.104,.084],[.84,.081,.091,.078],[.92,.065,.069,.065],
  [.975,.041,.038,.041],[1,.011,.011,.010]
];
// Portraits laid over the head of somebody lying down, as parts of the picture: the middle of the face,
// the chin, how far up one head's height goes, half the width at the chin and at the cheekbones.
const FRONTAL={
  'bed-404':{x:264/512,chin:370/512,rise:376/512,narrow:60/512,wide:119/512},
  // 劉志遠, as he looks everywhere else. His hair ends below the edge of the picture.
  monitor:{x:.536,chin:.746,rise:.861,narrow:.125,wide:.236,crown:.05}
};
function fittedHead(bandSide,frontal){
  const points=[],uv=[],colors=[],index=[];
  const columns=40,rows=44;
  for(let row=0;row<=rows;row++){
    const t=row/rows;
    let j=1;while(j<headSections.length-1&&headSections[j][0]<t)j++;
    const a=headSections[j-1],b=headSections[j],f=(t-a[0])/(b[0]-a[0]);
    const at=i=>THREE.MathUtils.lerp(a[i],b[i],f);
    for(let c=0;c<=columns;c++){
      const u=c/columns,theta=(u-.25)*Math.PI*2;
      const sine=Math.sin(theta),cosine=Math.cos(theta);
      const ear=.010*bell((t-.44)/.097)*bell(cosine/.26);
      const x=sine*(at(1)*(bandSide<0?1.04:.96)+ear);
      const nose=(.026*bell((t-.317)/.056)+.014*bell((t-.42)/.11))*bell(sine/.19);
      const brow=.005*bell((t-.55)/.052)*bell((Math.abs(sine)-.36)/.27);
      const orbit=-.006*bell((t-.46)/.043)*bell((Math.abs(sine)-.36)/.22);
      const cheek=.007*bell((t-.36)/.081)*bell((Math.abs(sine)-.54)/.26);
      const lips=.005*bell((t-.21)/.042)*bell(sine/.23);
      const anterior=cosine>0?nose+brow+orbit+cheek+lips:0;
      const y=cosine*(cosine>0?at(2):at(3))+anterior;
      const shade=.90+.10*Math.max(0,cosine);
      points.push(x,y,(t-.5)*.269);
      if(frontal){
        // Project the portrait across the cheekbones. Beyond the temples
        // use only hair and skin from the edge, never a second set of eyes.
        const across=cosine>0?sine:Math.sign(sine);
        // Behind the ears the picture has nothing but the room: hair, and under it the skin of the jaw.
        const hair=cosine<0&&t>(frontal.crown?.13:.34),nape=frontal.crown&&cosine<0?.58:1;
        const {x:middle,chin,rise,narrow,wide,crown}=frontal,down=chin-rise*t;
        const span=THREE.MathUtils.lerp(narrow,wide,smooth(t,0,.38))*(crown?1-.55*smooth(t,.70,1):1)*nape;
        uv.push(middle-across*span,hair?.91:1-(crown?Math.max(crown,down):down));
      }else uv.push(u,t);
      colors.push(shade,shade,shade);
      if(row<rows&&c<columns){const i=row*(columns+1)+c,k=i+columns+1;index.push(i,k,i+1,i+1,k,k+1);}
    }
  }
  // The top and chin are closed even from the side of a raised bed.
  for(const top of [false,true]){
    const ring=(top?rows:0)*(columns+1),center=points.length/3;
    points.push(0,0,(top?.5:-.5)*.269);uv.push(.75,top?1:0);colors.push(.93,.93,.93);
    for(let c=0;c<columns;c++)if(top)index.push(center,ring+c+1,ring+c);else index.push(center,ring+c,ring+c+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(index);geometry.computeVertexNormals();return geometry;
}

export function fitPatientHead(patient,face,hair,bandSide){
  const own=patient.userData.portrait||(patient.name==='Ward404A'?'bed-404':''),frontal=FRONTAL[own];
  const file=frontal?'witnesses/'+own:bandSide<0?'patients/bay-01':'patients/ward-504b';
  const url=`${import.meta.env?.BASE_URL||'./'}assets/characters/${file}.webp`;
  let released=false;
  face.geometry.addEventListener('dispose',()=>{released=true;});
  new THREE.TextureLoader().load(url,map=>{
    if(released||!patient.parent){map.dispose();return;}
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    face.geometry.dispose();face.geometry=fittedHead(bandSide,frontal);
    face.material=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.76,
      emissiveMap:map,emissive:0xffffff,emissiveIntensity:.12});
    face.position.set(0,.005,.648);face.scale.setScalar(1);face.rotation.z=bandSide*.065;
    hair.visible=false;patient.userData.portraitReady=true;
  });
}
