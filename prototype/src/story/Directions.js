// Directions.js - which way to go, for the player who asks (H). Left and right are those of somebody who walks the way the
// sentence describes; scripts/test-directions.mjs measures every one of them against the floors.

// Where things stand, for the player who asks (H). Never what they are for.
export const DIRECTIONS=Object.freeze({
  IDENTITY_4F_NURSE_STATION:'看向 409 封條，玻璃下方亮橘燈的呼叫盤按 E。也可用靠窗的白色螢幕。',
  IDENTITY_SECOND_5F_NURSE_STATION:'刷開第一道鐵門，走到第二道門再按 E，護理師會來接你。若門已開，可直接用左邊靠窗的白色螢幕。',
  BED33_409_SEALED:'對著藥車旁的玻璃門按 E，出去就是 408 對面，沿玻璃牆外側走。貼黃封條的門就是 409。',
  BED33_ASSIGNMENT:'護理站雙扇門旁那排桌子走到底，藍綠資料夾旁那張單子。',
  DUTY_LOG:'進 316，走到桌燈下。簿子攤在桌上。',
  credential_drawer_316:'繞到書桌電話那一側，桌下帶兩個把手的木抽屜。也可以直接用左邊的白色螢幕。',
  workstation:'316 裡左側的白色螢幕。',
  locker_316:'316 牆角的黑櫃，正面有一顆燈。',
  '316_PHONE':'桌燈旁、靠桌沿的深綠色電話。',
  GUARD_SIGN_2117:'出電梯廳沿長廊往右走，經過 316，走到底就是查哨點。對準右邊牆上白色的「夜間聯絡」板按 E。',
  '4F_DUTY_PHONE':'進入值班室，電腦右側、靠牆的深綠色電話。',
  ARCHIVE_HISTORY_PHOTO_WALL:'經過 316 走到查哨點，右邊牆上，夜間聯絡板再過去那扇門就是文史館。',
  CHEN_5042_LOCKBOX:'從護理站回電梯間，長椅旁的木門是醫師值班室。看桌下。',
  CHEN_WHEELCHAIR:'值班室門外，擋在往電梯的路上。',
  IDENTITY_GUARD_PHONE:'繞到警衛台側面，警衛身後那支電話。',
  FLOOR6_STETHOSCOPE_SEARCH:'半垂的燈管下，床的左側地上。',
  B2_ARCHIVE_TERMINAL:'沿中央通道走到底，黑底綠字的螢幕。兩側白色螢幕是查閱席。',
  B2_FINAL_TERMINAL:'面對綠色螢幕向右轉，沿黃線走進隔壁的覆核室。',
  '2F_JANE_DOE_ASSESSMENT':'出電梯直走到等候區，右手邊的感應門就是急診。刷卡進去，一直走進玻璃門後面的留觀區。右手邊靠牆那一排，第一床就是 01。',
  ER_DOCTOR_CHARTING:'進留觀區的玻璃門，左手邊就是 208 急診醫師診療研究室。進門後看最裡面的桌上螢幕。',
  ER_NURSE_COMPUTERS:'在急診檢傷櫃台前即可操作，不用進玻璃門。',
  ER_DESK_PHONE:'檢傷櫃台上的深綠色電話，在右邊螢幕旁。不用進玻璃門。',
  MEMORY_M5_GUARD_REST_LOG:'201 是離天橋最近的那扇門，裡面亮著黃色立燈。照片掛在立燈旁的牆上。',
  LI_GUARD_LOUNGE_CCTV_CLUE:'201 是離天橋最近的那扇門，裡面亮著黃色立燈。錄影帶在沙發前的桌上。',
  SECOND_2F_CCTV_DESK:'202 在 201 隔壁。進門看桌上「席位 01」的螢幕，牆上六格是以前的錄影。'
});

/** From the floor one is on to the one the errand of the night leads to. */
export function wayTo(here,away,identity,label){
  if(here==='b2_archive')return '背對綠色螢幕，走回另一端的 EXIT 逃生門。對準門把按 E 離開。離開後無法返回。';
  if(here==='b1_dispatch_hub')return '背對鎖櫃往回走，左手邊的牆上是後勤工務電梯。對準電梯門按 E。';
  if(away==='b2_archive')return '留在一樓警衛台後。對同一扇服務門按 E，從這裡進入 B2。';
  if(here==='first_campus_2f')return '經過檢傷櫃台，出急診感應門，往等候區走，電梯廳在左手邊。另一端只進不出。';
  if(away==='second_campus_5f'){
    if(here==='first_campus_8f')return '出電梯往右前方走進院史長廊，天橋走道在右手邊，走到底就是天橋門。過橋後直走，電梯廳在右手邊，搭電梯上五樓。';
    if(here==='second_campus_2f')return '從天橋入口直走，電梯廳在右手邊，搭電梯上五樓。';
    if(here==='skybridge')return '沿天橋走向第二院區。過橋後直走，電梯廳在右手邊，搭電梯上五樓。';
  }
  if(away==='phantom_6f')return identity==='ZHOU'?'回到電梯廳，搭一般電梯到四樓。':'回到電梯廳，搭一般電梯到一樓。';
  if(here==='first_campus_4f'&&away==='first_campus_2f')return '從值班室出來，電梯就在右前方；或從護理站穿過雙扇門。搭電梯到二樓急診。';
  if(here==='first_campus_3f'&&away==='first_campus_4f')return '沿長廊走回去，走到底，左手邊就是電梯廳。對著電梯門按 E，選四樓。';
  if(here==='phantom_6f')return '回到入口電梯按 E。';
  if(here==='first_campus_4f'||here==='second_campus_5f')return '從護理站穿過櫃台後方的雙扇門就到電梯。若還在病房外，先從藥車旁的玻璃門回站。';
  if(here==='skybridge')return '走向第一院區。出天橋門直走到底，左轉沿院史長廊走進電梯廳，電梯在右前方。';
  if(here==='first_campus_8f'&&away==='first_campus_3f')return '沿院史長廊走回電梯廳，搭到三樓找 316。';
  if(away==='first_campus_3f')return '搭電梯到第一院區三樓。';
  if(away==='b1_dispatch_hub')return '搭電梯到地下一樓。';
  return '搭電梯到'+(label||'下一層')+'。';
}
