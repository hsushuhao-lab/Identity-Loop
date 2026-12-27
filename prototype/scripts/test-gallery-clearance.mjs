// Isolated 8F art fixtures only. No game scene or player state.
import assert from 'node:assert/strict';
import {Box3,Group,Triangle,Vector3} from 'three';
import {windowDepth} from '../src/art/WindowDepth.js';
import {installRuins} from '../src/art/Ruins.js';
import {PASSAGE} from '../src/world/shared/GalleryPlan.js';

globalThis.requestAnimationFrame=fn=>fn();
const pen={fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},translate(){},closePath(){},fill(){}};
globalThis.document={createElement:()=>({getContext:()=>pen})};

const exterior=new Group();
new Group().add(new Group().add(exterior));
windowDepth(exterior,'gallery');
const vertices=exterior.getObjectByName('Reservoir service line and pines').geometry.attributes.position;
// VerticalCore floor with an allowance for the exterior wall thickness.
const lobby=new Box3(new Vector3(-16.2,0,3.3),new Vector3(.2,3.2,11.7));
// The passage, and the roofs and the terrace on both sides of it, up to the outer wall.
const inside=[lobby,new Box3(new Vector3(-4.2,-3.5,-18.6),new Vector3(20.7,4,3.5))];
const triangle=new Triangle();
let hits=0;
for(let i=0;i<vertices.count;i+=3){
  triangle.setFromAttributeAndIndices(vertices,i,i+1,i+2);
  if(inside.some(box=>box.intersectsTriangle(triangle)))hits++;
}
const zoneGroup=new Group();
installRuins({zoneGroup},'first_campus_8f');
const pane=new Box3().setFromObject(zoneGroup.getObjectByName('ShatteredPane'));
// The first window on the north side of the passage to the bridge: between its frame and the bar in its middle.
const windowBay=new Box3(new Vector3(PASSAGE.rib(1)+.29,.9,-12.225),new Vector3((PASSAGE.rib(1)+PASSAGE.rib(2))/2-.03,2.7,-12.18));
assert.deepEqual({lobbyIntersections:hits,onGlass:windowBay.containsBox(pane)},
  {lobbyIntersections:0,onGlass:true});
console.log('Gallery clear of exterior geometry. Fracture contained in 8F window.');
