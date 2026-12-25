export const ERA_POSTERS = Object.freeze({
  poster_01_restraint_sop: Object.freeze({
    id:'poster_01_restraint_sop',
    title:'精神科急性病房保護性約束作業指引',
    shortTitle:'保護性約束 SOP',
    category:'AMBIGUOUS',
    displayTexture:'assets/posters/era/display/poster_01_restraint_sop.webp',
    inspectTexture:'assets/posters/era/inspect/poster_01_restraint_sop.webp',
    inspectable:true,
    commentary:'「『解除優先』四個字印得很大。沒有寫由誰來解。」',
    tags:['restraint','ward','institution','patientization']
  }),
  poster_06_night_shift_attendance: Object.freeze({
    id:'poster_06_night_shift_attendance',
    title:'精神科夜間醫療值班與差勤登錄管理辦法',
    shortTitle:'夜間值班與差勤登錄規範',
    category:'TRUE_CLUE',
    displayTexture:'assets/posters/era/display/poster_06_night_shift_attendance.webp',
    inspectTexture:'assets/posters/era/inspect/poster_06_night_shift_attendance.webp',
    inspectable:true,
    commentary:'「『當班人員應親自完成交班』。底下那一行寫：禁止代簽。」',
    tags:['2117','316','duty','attendance','identity']
  }),
  poster_08_er_jane_doe_triage: Object.freeze({
    id:'poster_08_er_jane_doe_triage',
    title:'精神科急診危險個案與無身分者高危指引',
    shortTitle:'急診無名氏檢傷與高危通報',
    category:'TRUE_CLUE',
    displayTexture:'assets/posters/era/display/poster_08_er_jane_doe_triage.webp',
    inspectTexture:'assets/posters/era/inspect/poster_08_er_jane_doe_triage.webp',
    inspectable:true,
    commentary:'「先救治，再核對身分。核對的人呢？」',
    tags:['jane_doe','0033','er','1998-ER-0217']
  })
});

export function getEraPoster(id){ return ERA_POSTERS[id] || null; }
