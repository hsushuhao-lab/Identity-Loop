// Isolate the hit surface. Maps and geometry remain shared, and a single
// inexpensive rim term is evaluated in the existing material's colour pass.
export function aimLight(){
  let active=null;
  return mesh=>{
    if(active&&active.mesh===mesh&&mesh.material===active.lit)return;
    if(active){
      if(active.mesh.material===active.lit)active.mesh.material=active.original;
      active.lit.dispose();
      active=null;
    }
    const original=mesh?.material;
    if(!mesh?.isMesh||mesh.isInstancedMesh||!original?.emissive||original.opacity<.25)return;
    const lit=original.clone();
    lit.onBeforeCompile=function(shader,renderer){
      original.onBeforeCompile.call(this,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float edgeLight=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        totalEmissiveRadiance+=vec3(1.,.72,.32)*(.035+.35*edgeLight*edgeLight);
      `);
    };
    lit.customProgramCacheKey=()=>original.customProgramCacheKey()+'-aim-v1';
    mesh.material=lit;
    active={mesh,lit,original};
  };
}
