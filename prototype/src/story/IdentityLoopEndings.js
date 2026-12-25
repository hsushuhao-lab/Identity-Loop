import {IDENTITY_PROFILES} from '../core/IdentityManager.js';
import {endingTitle} from './EndingScript.js';

// What the ending panel shows about a finished shift. The endings themselves are
// played page by page from EndingScript.js.
export const GOOD_ENDINGS=Object.freeze(Object.fromEntries(Object.keys(IDENTITY_PROFILES).map(identity=>[identity,Object.freeze({title:endingTitle(identity)})])));
export function getGoodEnding(identity){return GOOD_ENDINGS[identity]||null;}
/** All four names have been signed and the last night has not been played to its end yet. */
export function closingDue(manager){return manager?.metaSave?.m10Unlocked===true&&manager.metaSave.m10Seen!==true;}
