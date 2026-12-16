const format = 'Identity-Loop/progress/1';
const allowed = /^(?:Explore_)?(?:IdentyLoop_IdentityState_v1|IdentyLoop_RuntimeData|IdentityLoop_Hospital_v1|IdentityLoop_Optional_(?:EchoSurvey|SignalLedger)_v1:(?:linear-session|\d+))$/;
const record = value => value && typeof value === 'object' && !Array.isArray(value);

function check(entries) {
  if (!record(entries) || !Object.keys(entries).length) throw Error('沒有可還原的遊戲紀錄。');
  for (const [key, raw] of Object.entries(entries)) {
    if (!allowed.test(key) || typeof raw !== 'string') throw Error('含有不屬於本作的資料。');
    const data = JSON.parse(raw);
    if (!record(data)) throw Error('存檔欄位損毀。');
    if (key.endsWith('IdentityState_v1')) {
      const run = data.runSave;
      if (![1, 2].includes(data.version) || !record(run) || !record(data.metaSave) ||
          ![null, 'LI', 'ZHANG', 'CHEN', 'ZHOU'].includes(run.currentIdentity) ||
          !Number.isInteger(run.currentRouteStep) || run.currentRouteStep < 0 ||
          !Array.isArray(run.completedStoryModules) || !Array.isArray(data.metaSave.identityBag) ||
          !Array.isArray(data.metaSave.completedGoodEnds)) throw Error('身分或章節紀錄不完整。');
    }
  }
}

export function collect(storage) {
  const entries = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (allowed.test(key)) entries[key] = storage.getItem(key);
  }
  return entries;
}

async function checksum(entries) {
  const bytes = new TextEncoder().encode(JSON.stringify(entries));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

export async function encode(entries) {
  check(entries);
  return JSON.stringify({format, entries, sha256: await checksum(entries)}, null, 2);
}

export async function decode(text) {
  const file = JSON.parse(text);
  if (file?.format !== format) throw Error('請選擇由《夜班迴廊》匯出的 JSON 存檔。');
  check(file.entries);
  if (file.sha256 !== await checksum(file.entries)) throw Error('檔案校驗未通過，請使用完整的原始備份。');
  return file.entries;
}

export function restore(storage, entries) {
  check(entries);
  const previous = [];
  try {
    for (const [key, raw] of Object.entries(entries)) {
      const old = storage.getItem(key);
      storage.setItem(key, raw);
      previous.push([key, old]);
    }
  } catch (error) {
    for (const [key, old] of previous.reverse()) {
      if (old === null) storage.removeItem(key);
      else storage.setItem(key, old);
    }
    throw error;
  }
}
