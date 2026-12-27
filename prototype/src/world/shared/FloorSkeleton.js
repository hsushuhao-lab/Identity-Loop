import {PlanWalls,glazing} from './PlanArchitecture.js';

/** What every floor of the first campus has in the same place, seen from the lifts: the lift hall, the gate in
    front of it, a cross corridor, a glass box in the middle with a corridor round it, rooms on the outside.
    Measured on the fourth floor, whose own corner is 0,0; `at` is where that corner lies on another floor.
    Only a ward needs a gate: on the floors in OPEN_FOYERS nothing is locked behind the lift hall. There is no wall
    in front of it there, and what would be the cross corridor is the front of one foyer, up to the glass. */
export const SKELETON=Object.freeze({hall:Object.freeze([-8,-16,7,0]),lobby:Object.freeze([-7,0,12,2]),box:Object.freeze([-4.6,-8.6,4.6,0]),gate:Object.freeze([0,2]),bypass:6,core:Object.freeze([0,6])});
export const FLOOR_CORNERS=Object.freeze({first_campus_1f:[-8,6],first_campus_2f:[-8,1.5],first_campus_3f:[-8,1.5],first_campus_4f:[0,0],first_campus_5f:[0,0],first_campus_7f:[0,0],first_campus_8f:[-11,3.5]});
export const OPEN_FOYERS=Object.freeze(['first_campus_2f','first_campus_3f','first_campus_5f','first_campus_7f','first_campus_8f']);
/** The fourth floor again, and the measure of all others: what lies beside the lift hall (the duty room, the pantry),
    the outline of the whole, wall to wall. */
export const BESIDE=Object.freeze({west:Object.freeze([-14,2,-8,10]),east:Object.freeze([8.3,2,16.3,10.8])});
export const OUTLINE=Object.freeze([-14,-22,31.5,10.8]);
/** How far north of its usual place, on an open floor, stands what elsewhere leans on the wall of the gate. */
export const foyerDepth=zoneId=>OPEN_FOYERS.includes(zoneId)?SKELETON.gate[1]:0;

/** Floor, ceiling and walls of the corridor. Returns the walls: add and cut what the floor needs, then build().
    lobby: ends of the cross corridor, from the corner; west, north, east: how far each outer wall runs (null: none).
    hollow: the box is a room with its own floor and ceiling; as [x1,z1,x2] a room that goes on past the box, up to there.
    hall: there is no box, and so nothing beside it either: from the lift hall to the north wall it is one room. */
export function corridorPlan(zone,{at:[ox,oz]=[0,0],lobby=[-7,12],west=[-16.11,.11],north=[-8.11,7.11],east=[-16.31,.11],hollow=false,hall=false,floor}={}){
  const {gf,zoneGroup:root}=zone,m=gf.materials,tile=floor||m.floorTile,walls=new PlanWalls(zone),[bx1,bz1,bx2]=SKELETON.box;
  const slab=(x1,z1,x2,z2)=>{gf.buildFloor(root,zone.walkables,ox+(x1+x2)/2,0,oz+(z1+z2)/2,x2-x1,z2-z1,tile);gf.buildCeiling(root,ox+(x1+x2)/2,3.2,oz+(z1+z2)/2,x2-x1,z2-z1);};
  if(hollow){
    const [hx1,hz1,hx2]=hollow===true?[bx1,bz1,bx2]:hollow,back=hz1>-15.9?hz1+.12:-16,left=hx1>-7.9?hx1+.08:-8;
    if(back>-16)slab(-8,-16,7,back);if(left>-8)slab(-8,back,left,0);slab(hx2-.08,back,7,0);slab(left,-.08,hx2-.08,0);
  }else slab(-8,-16,7,0);
  slab(lobby[0],0,lobby[1],2);
  if(west)walls.line('z',ox-8,oz+west[0],oz+west[1]);if(east)walls.line('z',ox+7,oz+east[0],oz+east[1]);if(north)walls.line('x',oz-16,ox+north[0],ox+north[1]);
  if(!hall){walls.line('x',oz,ox-8.11,ox+bx1);walls.line('x',oz,ox+bx2,ox+7.11);walls.cut('x',oz,ox+SKELETON.bypass,1.4);}
  // An end that lies under the side wall of the lift hall goes on into it.
  walls.line('z',ox+lobby[0],oz,oz+(lobby[0]>-8?2.11:2));if(lobby[1]>7.2&&!hall)walls.line('x',oz,ox+7,ox+lobby[1]+.11);
  if(lobby[1]>8){walls.line('z',ox+lobby[1],oz-.11,oz+2.11);walls.line('x',oz+2,ox+8.11,ox+lobby[1]+.11);}
  return walls;
}
/** The glass box. gaps: doorways {south:[from,to],north:[..]} from the corner; solid: sides left to the masonry;
    lower, glass: how high the wall and the panes are, where it is not as on the fourth floor. */
export function glassBox(zone,{at:[ox,oz]=[0,0],gaps={},solid=[],lower,glass}={}){
  const glazed=glazing(zone,{lower,glass}),[x1,z1,x2,z2]=SKELETON.box;
  for(const [side,axis,at,a,b] of [['south','x',z2,x1,x2],['north','x',z1,x1,x2],['west','z',x1,z1,z2],['east','z',x2,z1,z2]]){
    if(solid.includes(side))continue;const along=axis==='x'?ox:oz,line=(axis==='x'?oz:ox)+at,gap=gaps[side];
    if(gap){glazed(axis,line,along+a,along+gap[0]);glazed(axis,line,along+gap[1],along+b);}else glazed(axis,line,along+a,along+b);
  }
}
