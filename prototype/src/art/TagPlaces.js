// TagPlaces.js - where the yellow tags hang, a line for each floor: [what, measures]. What is not given is taken from the
// script; what can be given stands over each piece in YellowTag.js. World metres, yaw 0 looks towards +z.
export const TAG_PLACES={
  // first campus
  first_campus_1f:[['1f',{}]],
  // film store
  first_campus_2f:[['2f',{}]],
  // library
  first_campus_3f:[['3f',{}]],
  // speech room
  first_campus_4f:[['4f',{}]],
  // the hall where the relatives wait
  first_campus_5f:[['5f',{x:-7.885,y:1.42,z:6.1,yaw:Math.PI/2}]],
  // the round table in the middle of the hall
  first_campus_7f:[['7f',{x:-.55,z:-6.75,chair:[-.55,-5.33]}]],
  // glazed passage
  first_campus_8f:[['8f',{}]],
  // second campus: laundry
  second_campus_1f:[['s1',{}]],
  // tapes behind 202
  second_campus_2f:[['s2',{x:75.55,z:-19.05,yaw:0}]],
  // the bell of 504, and the red tag in the front corridor: ['red',{}]
  second_campus_5f:[['s5',{}],['red',{}]]
};
