import {DataTexture,Vector2,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three';

// Pack a patch of impasto, a layer of broken pastel lines and the tooth of the
// paper into one tiling texture. No frame-dependent randomness on camera moves.
export function pigmentTexture(){
  const n=256;
  const data=new Uint8ClampedArray(n*n*4);
  let seed=617;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let k=0;k<data.length;k+=4){
    data[k]=data[k+1]=128;data[k+2]=noise()*255;data[k+3]=255;
  }
  function mark(x,y,angle,length,radius,layer){
    const dx=Math.cos(angle),dy=Math.sin(angle),bend=(noise()-.5)*length*.23;
    const color=(noise()-.5)*(layer?202:163);
    for(let j=-radius;j<=radius;j++){
      const tail=noise()*3,tip=length-noise()*4;
      const ridge=color+(noise()-.5)*49+(j===radius?54:j===-radius?-42:0);
      for(let i=tail;i<tip;i+=.8){
        const t=i/length;
        const across=j+4*bend*t*(1-t);
        const px=Math.floor(x+dx*i-dy*across)&255,py=Math.floor(y+dy*i+dx*across)&255;
        const offset=(py*n+px)*4;
        if(layer&&data[offset+2]<78)continue;
        const pressure=Math.min(1,5*t,5-5*t)*(layer?.87:.79);
        const k=offset+layer;
        data[k]+=(128+ridge-data[k])*pressure;
      }
    }
  }
  for(let i=0;i<1300;i++){
    const x=noise()*n,y=noise()*n;
    const direction=.85*Math.sin(x*Math.PI/64)+.57*Math.cos(y*Math.PI/32);
    mark(x,y,direction+noise()-.5,14+noise()*26,2+Math.floor(noise()*5),0);
  }
  for(let i=0;i<680;i++){
    const x=noise()*n,y=noise()*n;
    const direction=(noise()<.23?-.82:.85)+.16*Math.cos(x*.098)+.24*noise();
    for(let j=0;j<3;j++)mark(x+j*3.7,y,direction,9+16*noise(),0,1);
  }
  const map=new DataTexture(new Uint8Array(data.buffer),n,n);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}

// Work on the existing linear render target. Only mix neighbours with similar
// luminance, so a nameplate, eyes or a bright clue retain their fine edges.
const brush=/* glsl */`
  uniform sampler2D pigment;
  uniform vec2 pixel;
  uniform float paintStrength;
  uniform float lampLevel;
  uniform float uTime;
  uniform float uShock;
  uniform float uZoom;
  const vec3 weights=vec3(.2126,.7152,.0722);
  vec4 stroke(vec3 center,vec2 at,float level){
    vec3 sampleColor=texture2D(tDiffuse,at).rgb;
    float distanceToTone=abs(dot(sampleColor,weights)-level);
    return vec4(mix(sampleColor,center,smoothstep(.014,.13,distanceToTone/(.16+level))),min(1.,distanceToTone/(level+.035)));
  }
`;
const aberration=/* glsl */`
  vec2 ab=(vUv-.5)*(uShock*.014);
  gl_FragColor=vec4(
    texture2D(tDiffuse,clamp(vUv+ab,.001,.999)).r,
    texture2D(tDiffuse,vUv).g,
    texture2D(tDiffuse,clamp(vUv-ab,.001,.999)).b,
    1.
  );
`;
const underpainting=/* glsl */`
  vec2 paper=gl_FragCoord.xy/298.;
  paper+=.038*sin(paper.yx*vec2(2.5,3.7)+paper*1.6);
  vec3 marks=texture2D(pigment,paper).rgb-.5;
  vec3 scumble=texture2D(pigment,mat2(.65,.76,-.76,.65)*paper*1.45).rgb-.5;
  marks.r=.59*marks.r+.56*scumble.r;
  float pastel=scumble.g;
  float level=dot(gl_FragColor.rgb,weights);
  float contour=0.;
  if(paintStrength>0.){
    vec2 axis=vec2(1.,marks.r*2.5);
    vec2 along=axis*pixel*2.45,across=vec2(-axis.y,axis.x)*pixel*1.12;
    vec4 wash=.25*(stroke(gl_FragColor.rgb,vUv+along,level)+stroke(gl_FragColor.rgb,vUv-along,level)
                 +stroke(gl_FragColor.rgb,vUv+across,level)+stroke(gl_FragColor.rgb,vUv-across,level));
    contour=clamp(wash.a*2.,0.,1.);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,wash.rgb,.68*paintStrength*(1.-contour));
  }
`;
const finish=/* glsl */`
  vec3 rgb=gl_FragColor.rgb;
  float luma=dot(rgb,weights);
  vec2 edge=(vUv-.5)*(1.55+uZoom*.42+uShock*.35);
  float shade=1.-(.12+uZoom*.10+uShock*.16)*smoothstep(.08,1.18,dot(edge,edge));
  vec3 balance=mix(vec3(.72,.91,.87),vec3(1.055,1.01,.938),smoothstep(.02,.56,luma));
  vec3 base=rgb*balance*shade+vec3(.011,.014,.012)*(1.-smoothstep(.0,.24,luma));
  // Malachite shadows, amber pools of light and a broken dark outline.
  float lit=smoothstep(.065,.54,luma);
  float wax=marks.g+pastel*.74;
  float pigmentLight=(.53*marks.r+.42*wax+.123*marks.b)*(1.-.38*contour);
  float graphite=contour*(.22+.32*wax);
  float value=sqrt(max(luma,0.));
  float planes=.042*sin(61.*value+1.7*marks.r)*smoothstep(.05,.27,value);
  vec3 ground=mix(vec3(.58,.91,1.11),vec3(1.12,.96,.76),lit);
  vec3 paint=mix(vec3(luma),rgb,1.26)*ground*shade;
  paint*=1.+pigmentLight-graphite+planes;
  paint+=vec3(.009,.016,.021)*(1.-lit)*(1.+pigmentLight);
  paint+=vec3(.045,.021,-.023)*marks.r*min(1.,value*3.);
  // Lift dry pigment in the shadows as the paint builds, leave white paper alone.
  paint+=vec3(.020,.023,.022)*(1.-smoothstep(.02,.43,luma));
  paint*=1.+.19*(1.-smoothstep(.19,.69,luma));
  float halo=smoothstep(.58,1.05,luma)*.042;
  float grainSeed=dot(vUv*437.585+vec2(uTime*.13,uTime*.07),vec2(12.9898,78.233));
  float grain=(fract(sin(grainSeed)*43758.5453)-.5)*mix(.020,.004,smoothstep(.04,.34,luma));
  vec3 styled=mix(base,paint,paintStrength)+vec3(halo*1.05,halo*.96,halo*.82)+vec3(grain)+vec3(uShock*.09,uShock*.045,uShock*.05);
  gl_FragColor.rgb=max(vec3(0.),styled)*lampLevel;
  #ifdef SRGB_TRANSFER
`;

export function paintNight(output){
  const strength={value:1};
  const pixel=new Vector2();
  output.setSize=(width,height)=>pixel.set(1/Math.max(1,width),1/Math.max(1,height));
  output.uniforms.pixel={value:pixel};
  output.uniforms.pigment={value:pigmentTexture()};
  output.uniforms.paintStrength=strength;
  output.uniforms.lampLevel={value:1};
  output.uniforms.uTime={value:0};
  output.uniforms.uShock={value:0};
  output.uniforms.uZoom={value:0};
  output.material.fragmentShader=output.material.fragmentShader
    .replace('void main()',brush+'\nvoid main()')
    .replace('gl_FragColor = texture2D( tDiffuse, vUv );',aberration)
    .replace('// tone mapping',underpainting)
    .replace('#ifdef SRGB_TRANSFER',finish);
  return strength;
}
