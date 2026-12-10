import {BoxGeometry, Mesh} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// All rails in one direction have the same dimensions, UVs and material.
// Keep each room separate so offscreen rooms can still be culled.
export function addCeilingGrid(parent, material, x, y, z, width, depth, thickness, height, shadows=false) {
  const parts = [];
  const longRail = new BoxGeometry(thickness, height, depth);
  const crossRail = new BoxGeometry(width, height, thickness);
  for (let u = -width / 2 + .6; u < width / 2; u += .6) parts.push(longRail.clone().translate(u, 0, 0));
  for (let v = -depth / 2 + .6; v < depth / 2; v += .6) parts.push(crossRail.clone().translate(0, 0, v));
  if (!parts.length) return;
  const grid = new Mesh(mergeGeometries(parts), material);
  grid.position.set(x, y, z);
  grid.castShadow = grid.receiveShadow = shadows;
  parent.add(grid);
}
