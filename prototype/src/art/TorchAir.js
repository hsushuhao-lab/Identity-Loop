import * as THREE from 'three';

// One translucent shell and one point cloud. Both use depth testing, so
// geometry in front of the torch occludes the haze and motes.
export function torchAir(camera){
  const group=new THREE.Group();
  group.name='RoundsTorchAir';camera.add(group);
  const uniforms={strength:{value:0},elapsed:{value:0}};
  const common={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms};
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(.016,1.34,4.8,24,1,true).rotateX(Math.PI/2).translate(0,0,-2.4),
    new THREE.ShaderMaterial({...common,side:THREE.BackSide,
      vertexShader:`varying float along;
        void main(){along=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float strength;varying float along;
        void main(){
          float fade=smoothstep(.0,.66,along)*(1.-smoothstep(.87,1.,along));
          gl_FragColor=vec4(1.,.79,.53,.043*fade*strength);
        }`}));
  const geometry=new THREE.BufferGeometry(),points=[];
  for(let i=0;i<46;i++){
    const z=.4+((i*17)%47)*.083,r=z*(.035+.17*((i*13)%29)/29);
    points.push(Math.cos(i*2.4)*r,Math.sin(i*2.4)*r,-z);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const dust=new THREE.Points(geometry,new THREE.ShaderMaterial({...common,
    vertexShader:`uniform float elapsed;varying float alpha;
      void main(){
        vec3 p=position;
        float t=elapsed*.43+p.z*13.;
        p.xy+=vec2(sin(t),cos(.7*t))*.035;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(3.6/-p.z,1.4,3.2);
        alpha=.14+.11*sin(t);
      }`,
    fragmentShader:`uniform float strength;varying float alpha;
      void main(){float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.87,.7,strength*alpha*(1.-smoothstep(.0,.5,r)));}`}));
  group.add(shell,dust);
  group.rotation.x=-.017;group.rotation.y=.048;
  return (torch,level,dt,reduce,performanceMode)=>{
    group.visible=level>.01;
    if(!group.visible)return;
    group.position.copy(torch.position);
    uniforms.strength.value=level;
    if(!reduce)uniforms.elapsed.value+=dt;
    geometry.setDrawRange(0,performanceMode?20:46);
  };
}
