// Surface-gradient bump mapping in metres. Reuse the wear sample already
// fetched by the material and keep the underlying scanned normal intact.
export const reliefNormals = `
  #include <normal_fragment_maps>
  vec3 reliefX = -dFdx(vViewPosition);
  vec3 reliefY = -dFdy(vViewPosition);
  vec3 reliefU = cross(reliefY, nonPerturbedNormal);
  vec3 reliefV = cross(nonPerturbedNormal, reliefX);
  float reliefArea = dot(reliefX, reliefU);
  vec3 slope = dFdx(wearHeight) * reliefU + dFdy(wearHeight) * reliefV;
  normal = normalize(normal - slope * (sign(reliefArea) / max(abs(reliefArea), 1e-12)));
`;
