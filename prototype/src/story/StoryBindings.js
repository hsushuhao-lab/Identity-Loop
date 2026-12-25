// The things in the building a script binding refers to: which floor they are
// on, where a player who resumes there is put, and what the hover label says.
// Also what each beat leaves behind in the building (keys, doors, props). The
// story's own flags are in the scripts; these are the building's.
import { shiftRound } from './CaseNotes.js';

const at=(zoneId,spawn,label,extra={})=>Object.freeze({zoneId,spawn,label,...extra});
const F1='first_campus_1f',F2='first_campus_2f',F3='first_campus_3f',F4='first_campus_4f',F8='first_campus_8f';
const S1='second_campus_1f',S2='second_campus_2f',S5='second_campus_5f',SKY='skybridge',P6='phantom_6f',B2='b2_archive',B1='b1_dispatch_hub';

export const PLACES=Object.freeze({
  IDENTITY_4F_NURSE_STATION:at(F4,'m3_4f_nursing_station','找林婉真'),
  '408C_BED_PLAQUE':at(F4,'m3_4f_nursing_station','408C 床邊',{room:'408',bed:'408C'}),
  BED33_409_SEALED:at(F4,'m2_4f_409','409 門外'),
  BED33_ASSIGNMENT:at(F4,'m3_4f_nursing_station','0217 轉送單'),
  IDENTITY_4F_CLINICAL_CART:at(F4,'m3_4f_nursing_station','工作車'),
  '4F_DUTY_PHONE':at(F4,'m2_4f_duty_room','值班室的電話'),
  DUTY_LOG:at(F3,'m0_316_entrance','值班簿'),
  credential_drawer_316:at(F3,'m0_316_office','書桌抽屜',{type:true}),
  workstation:at(F3,'m0_316_office','316 的終端',{type:true}),
  locker_316:at(F3,'m0_316_office','電子櫃',{type:true}),
  KEY_PICKUP:at(F3,'m0_316_office','值班鑰匙'),
  '316_PHONE':at(F3,'m0_316_office','316 的電話'),
  GUARD_SIGN_2117:at(F3,'m0_3f_corridor','查哨板'),
  ARCHIVE_HISTORY_PHOTO_WALL:at(F3,'m0_3f_corridor','找謝玉琴'),
  IDENTITY_HISTORY_GROUP_PHOTO:at(F8,'zhou_gallery_photo','1998 夜班的合照'),
  IDENTITY_SECOND_5F_NURSE_STATION:at(S5,'second_5f_lift','找二院護理師'),
  SECOND_CHEST_PATIENT:at(S5,'second_5f_lift','504B 床邊',{room:'504',bed:'504B'}),
  CHEN_5042_LOCKBOX:at(S5,'second_5f_lift','桌下的手提保險箱'),
  CHEN_GREY_BADGE:at(S5,'second_5f_lift','灰邊的證件'),
  CHEN_WHEELCHAIR:at(S5,'second_5f_lift','值班室外的輪椅'),
  IDENTITY_SECOND_GUARD_COFFEE:at(S1,'second_1f_lift','找趙志成'),
  SECOND_2F_CCTV_DESK:at(S2,'m9_second_campus_2f','監控室的螢幕',{room:'202',yaw:0}),
  MEMORY_M5_GUARD_REST_LOG:at(S2,'m9_second_campus_2f','牆上的照片',{room:'201',yaw:0}),
  LI_GUARD_LOUNGE_CCTV_CLUE:at(S2,'m9_second_campus_2f','找休班警衛',{room:'201',yaw:0}),
  '2F_JANE_DOE_ASSESSMENT':at(F2,'m4_2f_er_bays','01 床邊'),
  ER_NURSE_COMPUTERS:at(F2,'m4_2f_er_triage','檢傷櫃台'),
  ER_DESK_PHONE:at(F2,'m4_2f_er_triage','接檢傷櫃台的電話'),
  ER_DOCTOR_CHARTING:at(F2,'m4_2f_er_triage','急診醫師電腦'),
  OLD_GUARD_POST:at(F1,'first_1f_guard_back','找王世榮'),
  IDENTITY_GUARD_REFLECTION_PHOTO:at(F1,'first_1f_guard_back','牆上的舊照片'),
  IDENTITY_GUARD_PHONE:at(F1,'first_1f_guard_back','警衛台的電話'),
  '1F_HIDDEN_SERVICE_DOOR':at(F1,'first_1f_guard_back','配電盤'),
  FLOOR6_SAFE_RETURN:at(P6,'phantom_6f_lift','電梯'),
  FLOOR6_STETHOSCOPE_SEARCH:at(P6,'phantom_6f_lift','燒黑的那一塊'),
  B2_ARCHIVE_TERMINAL:at(B2,'b2_archive_entry','封存終端'),
  B2_FINAL_TERMINAL:at(B2,'b2_archive_entry','覆核台'),
  CHEN_DISPATCH_LOCKER_READER:at(B1,'chen_b1_dispatch','鎖櫃的讀卡機')
});
export const BRIDGE=Object.freeze({zoneId:SKY,spawn:'bridge_from_second'});

// Phones that ring until the player picks them up. The value tells the floor which one.
export const RINGING=Object.freeze({
  'ZHANG/M1:C':'IDENTITY_ZHANG_SECOND_CAMPUS','LI/M1:4':'IDENTITY_LI_GIGGLE',
  'CHEN/CHEN_1F_TRANSIT_LOG:2':'IDENTITY_CHEN_ER','ZHOU/ZHOU_1F_WARNING_CALL:1':'ZHOU_1F_WARNING_CALL',
  'LI/LI_RETURN_DUTY_2117:1':'LI_RETURN_DUTY_2117','LI/LI_316_ARCHIVE:1':'LI_316_ARCHIVE'
});
/** In these the phone is only there when nobody has to open a cupboard first. */
export const ringsNow=(key,beat,round)=>!!RINGING[key]&&(key!=='ZHANG/M1:C'||round===4);

// Automatic beats the script sets somewhere else on the same floor. The player
// walks there; the beat starts within `radius` metres of the thing named.
export const WALK_TO=Object.freeze({
  'ZHOU/M4:3':{near:{id:'IDENTITY_SECOND_5F_NURSE_STATION'},radius:3.2},
  'ZHOU/M4:4':{near:{room:'SECOND_DUTY'},radius:2.6},
  'ZHOU/ZHOU_2117_RETURN:3':{away:{id:'GUARD_SIGN_2117'},radius:2.6}
});
// Leaving B2 is the beat: the player walks out through EXIT and up the stairs.
export const THROUGH_EXIT=Object.freeze(['ZHOU/B2:3']);

const M1_TASKS=['HIS_CREDENTIALS_FOUND','E_HANDOFF'];
// key: 'STEP:beat' for every route, or 'ROUTE/STEP:beat'.
const LEAVES=Object.freeze({
  'ZHANG_OPEN_4F:1':{set:['ZHANG_4F_SPARE_KEY_BORROWED','IDENTITY_4F_TEMP_ACCESS_CARD'],tasks:['P1_4F_REPORT']},
  'ZHANG/M2:1':{tasks:['P1_NORMAL_EVENT_DONE']},
  'ZHANG/M2:2':{set:['FOURF_409_SEAL_CHECKED_AFTER_408C']},
  'ZHANG/M2:3':{set:['BED33_RESOLVED','M2_CART_CHECKED']},
  'LI/M2:1':{tasks:['P1_4F_REPORT']},'LI/M2:2':{tasks:['P1_NORMAL_EVENT_DONE']},'LI/M2:3':{set:['FOURF_409_SEAL_CHECKED_AFTER_408C']},'LI/M2:4':{set:['BED33_RESOLVED','M2_CART_CHECKED']},
  'CHEN/M2:1':{tasks:['P1_4F_REPORT']},'CHEN/M2:2':{tasks:['P1_NORMAL_EVENT_DONE']},'CHEN/M2:3':{set:['FOURF_409_SEAL_CHECKED_AFTER_408C']},'CHEN/M2:4':{set:['BED33_RESOLVED','M2_CART_CHECKED']},
  'ZHOU/M2:1':{set:['BED33_RESOLVED','M2_CART_CHECKED'],tasks:['P1_4F_REPORT']},'ZHOU/M2:2':{tasks:['P1_NORMAL_EVENT_DONE']},'ZHOU/M2:3':{set:['FOURF_409_SEAL_CHECKED_AFTER_408C']},
  'M1:A':{tasks:['DUTY_LOG']},'M1:1':{tasks:['DUTY_LOG']},
  'M1:B':{set:['HIS_CREDENTIALS','HIS_AUTHENTICATED','M1_HANDOFF_CHOICE_RESOLVED'],tasks:M1_TASKS},
  'M1:2':{set:['HIS_CREDENTIALS','HIS_AUTHENTICATED','M1_HANDOFF_CHOICE_RESOLVED'],tasks:M1_TASKS},
  'M1:C':{set:['LOCKER_OPENED'],tasks:['LOCKER_OPENED','KEY_PICKUP']},'M1:3':{set:['LOCKER_OPENED'],tasks:['LOCKER_OPENED','KEY_PICKUP']},
  'ZHOU/M4:1':{set:['SECOND_5F_CONSULT_KEY_BORROWED']},'CHEN/M4:1':{set:['SECOND_5F_CONSULT_KEY_BORROWED']},
  'ZHOU/M4:3':{set:['UNDELIVERED_MEMO_FRAGMENT'],clear:['SECOND_5F_CONSULT_KEY_BORROWED']},
  'CHEN/M4:2':{clear:['SECOND_5F_CONSULT_KEY_BORROWED']},
  'CHEN/M4:3':{set:['CHEN_5042_LOCKBOX_OPENED','CHEN_5042_PROCEDURAL_MEMORY','CHEN_GREY_BADGE_INSPECTED','CHEN_GREY_BADGE_COLLECTED']},
  'CHEN/M4:4':{set:['CHEN_WHEELCHAIR_PUSHED','CHEN_WHEELCHAIR_MOTOR_MEMORY'],clear:['CHEN_WHEELCHAIR_BLOCKING']},
  'ZHANG_SECOND_CAMPUS_SECURITY:1':{set:['ZHANG_GUARD_ALBUM_REVIEWED','ZHANG_CCTV_HINT_RECEIVED']},
  'ZHOU/M5:1':{set:['ZHOU_GUARD_REST_PHOTOS_REVIEWED']},'ZHOU/M5:2':{set:['M5_CCTV_RESOLVED']},
  'ZHANG/M5:1':{set:['M5_CCTV_RESOLVED']},'LI/M5:2':{set:['M5_CCTV_RESOLVED']},'CHEN/M5:1':{set:['M5_CCTV_RESOLVED']},
  'ZHANG/M3:3':{set:['ER0033_SLIP_COLLECTED']},'ZHOU/M3:2':{set:['ER0033_SLIP_COLLECTED']},'CHEN/M3:2':{set:['ER0033_SLIP_COLLECTED']},
  'LI_ER_0033:1':{set:['ER0033_SLIP_COLLECTED']},
  'LI_2117_PATROL:2':{set:['LI_2117_ENV_DRIFT']},
  'LI_316_ARCHIVE:2':{set:['SECOND_CAMPUS_ACCESS','BRIDGE_ACCESS','SECOND_CAMPUS_OBJECTIVE_ACTIVE']},
  'ZHANG_2F_PRESENCE_CHECK:2':{set:['ZHANG_ER_OBSERVATIONS_SEPARATED']},
  'ZHANG_4F_WITNESS_RETURN:1':{set:['ZHANG_WITNESS_ACCOUNT_PRESERVED']},
  'ZHANG_3F_OBSERVATION_RECORD:1':{set:['ZHANG_OBSERVATION_HANDOFF_SAVED']},
  'ZHOU_1F_WARNING_CALL:1':{set:['ZHOU_WARNING_SENT']},
  'ZHOU_2F_WARNING_READBACK:1':{set:['ZHOU_WARNING_READBACK_CONFIRMED']},
  'CHEN_1F_TRANSIT_LOG:1':{set:['CHEN_TRANSIT_LOG_REVIEWED']},
  'CHEN_2F_HANDOFF_RECEIPT:2':{set:['CHEN_RECEIPT_PENDING_RECORDED']},
  'CHEN_4F_DESTINATION_CHECK:2':{set:['CHEN_DESTINATION_HELD']},
  'CHEN_3F_ROUTE_RECONCILE:2':{set:['CHEN_ROUTE_RECONCILED']},
  // Only his lift is next. The others still have to look in the burnt corner, which these switch off.
  'ZHANG/M6:1':{set:['FLOOR6_STETHOSCOPE_FOUND','FLOOR6_STETHOSCOPE_INSPECTED']},
  'M6:2':{set:['FLOOR6_STETHOSCOPE_FOUND','FLOOR6_STETHOSCOPE_INSPECTED','M6_FLOOR6_RESOLVED','SIX_FLOOR_HISTORY_CONFIRMED']},
  'ZHANG/M7:2':{set:['B_PANEL_KEY','FIRST_FLOOR_GUARD_KEY','HIDDEN_SERVICE_DOOR_DISCOVERED']},
  'LI/M7:3':{set:['B_PANEL_KEY','FIRST_FLOOR_GUARD_KEY','HIDDEN_SERVICE_DOOR_DISCOVERED']},
  'ZHOU/M7:2':{set:['B_PANEL_KEY','FIRST_FLOOR_GUARD_KEY','HIDDEN_SERVICE_DOOR_DISCOVERED']},
  'CHEN/M7:1':{set:['B_PANEL_KEY','FIRST_FLOOR_GUARD_KEY','HIDDEN_SERVICE_DOOR_DISCOVERED']},
  'B2:2':{set:['B2_TERMINAL_CONTACTED','B2_FIRE_RECAP_SEEN']},
  'ZHOU/B2:2':{set:['B2_TERMINAL_CONTACTED','B2_FIRE_RECAP_SEEN','B2_REVIEW_FILED']},
  'B2:3':{set:['B2_REVIEW_FILED']},
  'CHEN/B2:3':{set:['B2_REVIEW_FILED','CHEN_B1_DISPATCH_ACCESS']},
  'ZHANG_3F_ARCHIVE:1':{set:['ARCHIVE_HISTORY_WALL_REVIEWED','ARCHIVE_ROOM_ENTERED']},
  'LI_3F_EVIDENCE:1':{set:['ARCHIVE_ROOM_ENTERED']},
  'ZHOU/M8:3':{set:['M8_IDENTITY_REJECTED']},
  'CHEN_M8_DISPATCH:1':{set:['CHEN_DISPATCH_LOCKER_OPENED','CHEN_DISPATCH_LOG_VERIFIED']}
});
const NOTHING=Object.freeze({});
export function beatLeaves(identity,step,id){
  return LEAVES[`${identity}/${step}:${id}`]||LEAVES[`${step}:${id}`]||NOTHING;
}
export const LEFT_BY_SCRIPT=LEAVES;

/** How many tries the 316 cupboard still wants this round (shared.md 7.2). */
export const cupboardLocked=manager=>shiftRound(manager)<=2;
