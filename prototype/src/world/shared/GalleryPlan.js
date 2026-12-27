// GalleryPlan.js - the gallery of the eighth floor: a passage beside the old hall, from the lifts to the photograph on its
// last wall, and the glazed passage that leaves it half way and leads to the sky bridge. Where walls, windows and glass
// cases are; what is in them stands in art/GalleryHall.js and art/BridgePassage.js.

/** The group photograph: the end wall of the long gallery, seen down its whole length. */
export const PHOTO_AT=Object.freeze([-5.2,1.62,-18.36]);
/** Middles of its walls. At the end it is a little wider, for the frame. cases: middles of the glass cases in the west
    wall, wide and from sill to head; the side door of the hall is between the last of them and the photograph. */
export const GALLERY=Object.freeze({west:-6.4,east:-4,niche:-16.9,end:-18.5,out:Object.freeze([-6.95,-3.45]),cases:Object.freeze([.95,-1.85,-4.65,-7.45,-10.25]),wide:1.7,sill:.9,head:2.1});
/** The passage to the bridge: clear inside, the line down its middle, how wide it opens into the gallery, and the outer
    wall with the glass door. rib(k): where its six bays meet. */
export const PASSAGE=Object.freeze({rect:Object.freeze([-3.89,-12.09,20.39,-7.91]),mid:-10,mouth:3,door:20.5,rib:k=>-3.89+k*24.28/6});
