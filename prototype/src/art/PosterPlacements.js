const P=(posterId,x,y,z,rotationY,width=.78,variant='clean',inspectable=true,rotationZ=0)=>Object.freeze({
  posterId,x,y,z,rotationY,width,variant,inspectable,rotationZ
});

// Three posters, one each, where the rule on it was broken that night: the nameless
// patient at triage, the signing-in rule by the roster, the strap rule on 409's floor.
export const ERA_POSTER_PLACEMENTS=Object.freeze({
  first_campus_2f:Object.freeze([
    P('poster_08_er_jane_doe_triage',3.5,1.72,8.28,Math.PI,.88,'clean',true,-.008)
  ]),
  first_campus_3f:Object.freeze([
    P('poster_06_night_shift_attendance',-21.78,1.62,6.3,Math.PI/2,.78,'stained',true,-.008)
  ]),
  first_campus_4f:Object.freeze([
    P('poster_01_restraint_sop',-3.15,1.66,.13,0,.68,'clean',true,-.01)
  ])
});

export function getEraPosterPlacements(zoneId){ return ERA_POSTER_PLACEMENTS[zoneId] || []; }
