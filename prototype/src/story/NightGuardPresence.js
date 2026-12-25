// Wang works the first-campus desk. Other guards on the radio or the
// second-campus coffee shift are not identified as him in the script.
export function nightGuardOnDuty(step) {
  return step==='ZHOU_1F_PHOTO'||step==='ZHOU_SECURITY_TALK'||
    step==='ZHOU_1F_WARNING_CALL'||step==='CHEN_1F_TRANSIT_LOG'||step==='M7';
}
