// Nobody gets stuck on furniture. The player has shoulders, not corners: he walks along walls, round the
// ends of desks and door posts, squeezes past chairs and people, and gets out of whatever was put where
// he stands. A closed door and a wall still stop him. node scripts/test-walking.mjs
import assert from 'node:assert/strict';
import * as T from 'three';
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({style:{}})};
const {FPSController}=await import('../src/player/FPSController.js');
const floor=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial());floor.updateMatrixWorld(true);
const box=(x1,x2,z1,z2,top=2.6)=>new T.Box3(new T.Vector3(x1,0,z1),new T.Vector3(x2,top,z2));
const make=(...things)=>{const c=new FPSController(new T.PerspectiveCamera(),{addEventListener(){}},things,[],[floor]);c.enabled=true;return c;};
const walk=(c,from,dir,metres)=>{c.position.set(from[0],1.7,from[1]);const l=Math.hypot(...dir),n=Math.round(metres/.066);let far=0;for(let i=0;i<n;i++){const {x,z}=c.position;c.moveWithCollision(dir[0]/l*.066,dir[1]/l*.066);far=Math.max(far,Math.hypot(c.position.x-x,c.position.z-z));}assert(far<.15,'he jumped '+far.toFixed(2)+' m');return c.position;};
const touching=c=>c.colliders.some(b=>{const r=c.reachOf(b)-.004,a=Math.max(b.min.x-c.position.x,0,c.position.x-b.max.x),d=Math.max(b.min.z-c.position.z,0,c.position.z-b.max.z);return a*a+d*d<r*r;});
// Along a wall at a slant: he keeps going and never enters it.
{const c=make(box(-10,10,1,1.2)),p=walk(c,[0,0],[1,1],3);assert(p.x>1.9,'slides '+p.x);assert(Math.abs(p.z-.7)<.01);assert(!touching(c));}
// Straight at a wall or a closed door: stopped, and he does not wander off.
{const c=make(box(-10,10,1,1.2)),p=walk(c,[0,0],[0,1],4);assert(Math.abs(p.x)<.01&&Math.abs(p.z-.7)<.01);}
{const c=make(box(-6,-.6,1,1.2),box(.6,6,1,1.2),box(-.6,.6,1.05,1.15)),p=walk(c,[.2,0],[0,1],5);assert(p.z<.8,'through a closed door');}
// The end of a desk, 20 cm of it in the way: past it, on either side. In the middle of it: no.
for(const side of [-1,1]){const c=make(box(side>0?-2:-.0,side>0?0:2,1,1.7,.75)),p=walk(c,[side*-.02,0],[0,1],4);assert(p.z>2.4,'stopped by the end of a desk at '+p.z);assert(Math.sign(p.x)===side);}
{const c=make(box(-1,1,1,1.7,.75)),p=walk(c,[0,0],[0,1],4);assert(p.z<.8&&Math.abs(p.x)<.01);}
// A single door, one metre wide, walked at beside the middle: in he goes.
for(const x of [-.42,-.2,0,.2,.42]){const c=make(box(-6,-.5,1,1.2),box(.5,6,1,1.2)),p=walk(c,[x,0],[0,1],4);assert(p.z>2.5,`caught on the door post at ${x}`);}
// 0.65 between two beds is enough, 0.5 between a wall and a cupboard is not.
{const c=make(box(-2,-.325,1,3,.9),box(.325,2,1,3,.9)),p=walk(c,[0,0],[0,1],5);assert(p.z>3.5);}
{const c=make(box(-2,-.25,1,3),box(.25,2,1,3)),p=walk(c,[0,0],[0,1],5);assert(p.z<1);}
// A chair in a corridor one metre wide: he shoves past, slower. A cupboard there stops him.
{const walls=[box(-3,-.5,-1,6),box(.5,3,-1,6)],c=make(...walls,box(-.25,.25,1,1.5,.9)),p=walk(c,[0,0],[0,1],6);assert(p.z>2.5,'a chair closes the corridor: '+p.z);assert(p.z<5.4,'and costs him nothing');
 const d=make(...walls,box(-.25,.25,1,1.5,2));assert(walk(d,[0,0],[0,1],6).z<1);}
// Somebody stands in a doorway: likewise, in both directions, and only then.
{const man=box(-.21,.21,1,1.36,1.8);man.person=true;const c=make(box(-6,-.5,1,1.2),box(.5,6,1,1.2),man);assert(walk(c,[0,0],[0,1],5).z>2.4,'a guard closes the doorway');assert(walk(c,[0,3],[0,-1],5).z<0);
 man.person=false;assert(walk(c,[0,0],[0,1],5).z<1);}
// A stretcher comes to stand where he is: he can walk out of it, whichever way it is short, and not deeper through.
{const c=make(box(-.4,.4,-1,1,.9));for(const dir of [[1,0],[-1,0]]){const p=walk(c,[dir[0]*.1,0],dir,1.5);assert(Math.abs(p.x)>1,'held by a stretcher');}}
// The edge of the floor.
{const c=make(),p=walk(c,[19,0],[1,.2],4);assert(p.x<20&&p.z>.4);}
console.log('PASS walls, corners, doorways, chairs, people and stretchers: he gets past or is stopped, never caught');process.exit(0);
