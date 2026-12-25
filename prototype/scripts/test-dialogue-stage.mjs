// Behaviour of the shared dialogue stage: typing, completing, paging, the
// answer guard and what is restored when a conversation ends. Pure Node.
import assert from 'node:assert/strict';
import {
  Typewriter, paginate, charBudgetFit, ChoiceGuard, MenuCursor, StageSession, voiceOf, nameParts, optionMark,
  loadPrefs, savePrefs, TEXT_SPEEDS, CHOICE_GUARD_MS, dialogueStage, installDialogueStage
} from '../src/ui/DialogueStage.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('PASS ' + name); };

test('types 35-45 characters a second at the default speed', () => {
  const tw = new Typewriter('一'.repeat(200));
  tw.advance(1000);
  assert.ok(tw.count >= 35 && tw.count <= 45, 'got ' + tw.count);
  assert.equal(tw.done, false);
});

test('punctuation holds the beat and a closing quote stays with its sentence', () => {
  const plain = new Typewriter('甲乙丙丁戊己'), paused = new Typewriter('甲乙。丙丁戊');
  assert.ok(paused.total > plain.total + 200);
  const quoted = new Typewriter('「好。」他說');
  const at = quoted.at, step = 1000 / TEXT_SPEEDS.normal;
  assert.ok(at[3] - at[2] <= step + 1e-6, 'the closing quote must not wait');
  assert.ok(at[4] - at[3] >= 250, 'the pause comes after the quote');
});

test('the first confirm completes the line; text is whole from the start for readers', () => {
  const tw = new Typewriter('醫師，你也聽見了嗎？');
  tw.advance(120);
  assert.ok(!tw.done && tw.count > 0);
  assert.equal(tw.shown + tw.rest, '醫師，你也聽見了嗎？');
  tw.complete();
  assert.equal(tw.done, true);
  assert.equal(tw.rest, '');
});

test('instant speed and reduced motion show everything at once', () => {
  assert.equal(new Typewriter('立刻看到整句。', { cps: Infinity }).done, true);
  assert.equal(new Typewriter('', {}).done, true);
});

test('long lines page at about three lines and break on a sentence', () => {
  const text = '她從碎花衫口袋裡拿出小滿的守則。紅燈只錄音，不能回答。這條是寫給我看的。上次我應了一聲，貨梯就把一張空床送上來了。那張床到現在還停在走廊盡頭，沒有人敢推。';
  const pages = paginate(text, charBudgetFit(20, 3));
  assert.ok(pages.length >= 2, 'expected more than one page');
  assert.equal(pages.join(''), text);
  for (const page of pages) assert.ok(Array.from(page).length <= 60, 'page too long: ' + page.length);
  for (const page of pages.slice(0, -1)) assert.match(page, /[。！？…」]$/, 'page should end a sentence: ' + page);
  assert.deepEqual(paginate('短句。', charBudgetFit(20, 3)), ['短句。']);
  assert.deepEqual(paginate('', charBudgetFit(20, 3)), ['']);
});

test('a page never starts with punctuation when no sentence end is near', () => {
  const pages = paginate('一二三四五六七八九十，一二三四五六七八九十', charBudgetFit(10, 1));
  for (const page of pages.slice(1)) assert.doesNotMatch(page, /^[，。、；：！？」]/);
  assert.equal(pages.join(''), '一二三四五六七八九十，一二三四五六七八九十');
});

test('answers ignore confirm keys just after they appear', () => {
  const guard = new ChoiceGuard();
  guard.open(1000);
  assert.equal(guard.armed(1000 + CHOICE_GUARD_MS - 1), false);
  assert.equal(guard.armed(1000 + CHOICE_GUARD_MS), true);
  assert.ok(CHOICE_GUARD_MS >= 250 && CHOICE_GUARD_MS <= 600);
});

test('the answer cursor wraps and remembers that the player moved it', () => {
  const cursor = new MenuCursor(3);
  assert.equal(cursor.index, 0); assert.equal(cursor.moved, false);
  assert.equal(cursor.move(-1), 2); assert.equal(cursor.move(1), 0); assert.equal(cursor.moved, true);
  assert.equal(cursor.set(1), 1); assert.equal(cursor.set(9), 1);
  assert.equal(new MenuCursor(0).move(1), -1);
  const unset = new MenuCursor(4, -1);           // nothing marked until the player moves
  assert.equal(unset.index, -1); assert.equal(unset.moved, false);
  assert.equal(unset.move(1), 0);
  unset.reset(4, -1); assert.equal(unset.move(-1), 3); assert.equal(unset.moved, true);
});

test('line -> question -> line is one session; the end restores once', () => {
  const pending = []; let opened = 0, closed = 0;
  const session = new StageSession({ onOpen: () => opened++, onClose: () => closed++, defer: fn => pending.push(fn) });
  const flush = () => { while (pending.length) pending.shift()(); };
  assert.equal(session.enter('line'), true);
  session.leave('line');            // the last line ends ...
  assert.equal(session.enter('choice'), false, 'the question must not replay the entrance'); // ... and asks
  flush();
  assert.equal(closed, 0, 'no close between a line and its question');
  session.leave('choice');
  session.enter('line');            // the answer starts the next line
  flush();
  assert.equal(closed, 0);
  session.leave('line'); flush();
  assert.deepEqual([opened, closed, session.live], [1, 1, false]);
  session.leave('line'); flush();
  assert.equal(closed, 1, 'leaving twice restores once');
});

test('voices: other people, the doctor, thoughts, the building, the telephone', () => {
  assert.equal(voiceOf('急診護理師', { photo: true }), 'npc');
  assert.equal(voiceOf('學長'), 'npc');
  assert.equal(voiceOf('值班醫師'), 'self');
  assert.equal(voiceOf('內心'), 'inner');
  for (const s of ['現場', '門禁', 'HIS', '打卡機・第二聯', '409', '']) assert.equal(voiceOf(s), 'ambient', s);
  for (const s of ['電話', '院內廣播', '王世榮・對講機', '504B・分機', '封存錄音']) assert.equal(voiceOf(s, { photo: true }), 'phone', s);
});

test('name plates keep the label text and tell title from name', () => {
  for (const label of ['護理師・林婉真', '王世榮・對講機', '學長', '']) assert.equal(nameParts(label).map(p => p.text).join(''), label);
  assert.deepEqual(nameParts('護理師・林婉真').map(p => p.kind), ['role', 'sep', 'nm']);
  assert.deepEqual(nameParts('王世榮・對講機').map(p => p.kind), ['nm', 'sep', 'role']);
});

test('answers that open a thread or show evidence carry a written mark', () => {
  assert.equal(optionMark('拿出髮夾，問起小滿', 'keepsake'), 'thread');
  assert.equal(optionMark('請林婉真一起作證，留下聯絡方式', 'ally'), 'evidence');
  assert.equal(optionMark('結束交談', 'leave'), 'leave');
  assert.equal(optionMark('問走廊的推床聲', 'wheels'), '');
});

test('speed and size persist; automation without a choice keeps the legacy timing', () => {
  const data = new Map(), storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  assert.deepEqual(loadPrefs(storage), { speed: 'normal', size: 'normal', compat: false });
  assert.equal(loadPrefs(storage, { automation: true }).compat, true);
  assert.equal(loadPrefs(storage, { automation: true, forceReal: true }).compat, false);
  savePrefs(storage, { speed: 'fast', size: 'large' });
  assert.deepEqual(loadPrefs(storage, { automation: true }), { speed: 'fast', size: 'large', compat: false });
  data.set('il.dialogue.speed', 'bogus');
  assert.equal(loadPrefs(storage).speed, 'normal');
  assert.equal(loadPrefs({ getItem() { throw new Error('blocked'); } }).speed, 'normal');
});

test('before installation every call is a no-op and the caller advances itself', () => {
  assert.equal(dialogueStage.installed, false);
  assert.equal(dialogueStage.confirm(), false);
  assert.equal(dialogueStage.cardKey({}, {}), false);
  assert.equal(dialogueStage.armed(), true);
  dialogueStage.line(); dialogueStage.lineEnd(); dialogueStage.choice(); dialogueStage.choiceEnd(); dialogueStage.card();
  assert.equal(installDialogueStage({ doc: null }), dialogueStage);
  assert.equal(dialogueStage.installed, false);
});

console.log(`\n${passed} dialogue stage checks passed`);
