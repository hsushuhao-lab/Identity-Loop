// The dialogue stage: one presentation for every spoken line, question and
// call. The first half of this file is plain logic (typewriter, paging, menu
// guard, session) and runs in Node; installDialogueStage() binds it to the
// existing hosts: #subtitle-box, #story-choice-modal, dialog.ward-card.

export const TEXT_SPEEDS = { slow: 22, normal: 40, fast: 75, instant: Infinity };
export const SPEED_LABELS = { slow: '慢', normal: '中', fast: '快', instant: '立即' };
export const SIZE_LABELS = { normal: '標準', large: '大' };
export const CHOICE_GUARD_MS = 350;
const KEY_SPEED = 'il.dialogue.speed', KEY_SIZE = 'il.dialogue.size';

const CLOSERS = '」』）》〉”’)]';
const SENTENCE_END = '。！？…\n!?';
const CLAUSE_END = '，、；：—,;:';
const PAUSES = {
  '，': 110, '、': 80, '；': 150, '：': 150, '。': 260, '！': 260, '？': 260, '…': 120, '—': 70, '\n': 220,
  ',': 90, ';': 120, ':': 120, '.': 220, '!': 220, '?': 220
};

// Players choose a speed and size once. Automated runs that never chose get
// the legacy timing (instant, unpaged, no answer delay) so one key press still
// equals one line in the existing browser checks; ?dlg=real opts back in.
export function loadPrefs(storage, { automation = false, forceReal = false } = {}) {
  let speed = null, size = null;
  try { speed = storage?.getItem(KEY_SPEED); size = storage?.getItem(KEY_SIZE); } catch {}
  const chosen = Object.hasOwn(TEXT_SPEEDS, speed || '');
  return {
    speed: chosen ? speed : 'normal',
    size: Object.hasOwn(SIZE_LABELS, size || '') ? size : 'normal',
    compat: Boolean(automation && !forceReal && !chosen)
  };
}
export function savePrefs(storage, prefs) {
  try { storage?.setItem(KEY_SPEED, prefs.speed); storage?.setItem(KEY_SIZE, prefs.size); } catch {}
}

// Reveals a line character by character. Punctuation holds the beat, and a
// closing quote stays with the sentence it ends.
export class Typewriter {
  constructor(text, { cps = TEXT_SPEEDS.normal } = {}) {
    this.chars = Array.from(String(text ?? ''));
    this.at = [];
    const instant = !(cps > 0) || cps === Infinity;
    const step = instant ? 0 : 1000 / cps;
    const scale = instant ? 0 : Math.max(.45, Math.min(1.5, TEXT_SPEEDS.normal / cps));
    let t = 0, pending = 0;
    for (const ch of this.chars) {
      if (!CLOSERS.includes(ch)) { t += pending; pending = 0; }
      if (ch !== ' ' && ch !== '　' && ch !== '\n') t += step;
      this.at.push(t);
      pending = Math.max(pending, (PAUSES[ch] || 0) * scale);
    }
    this.total = this.at.length ? this.at[this.at.length - 1] : 0;
    this.elapsed = 0;
    this.count = 0;
    if (instant) this.complete();
  }
  advance(ms) {
    this.elapsed += Math.max(0, ms);
    while (this.count < this.chars.length && this.at[this.count] <= this.elapsed) this.count++;
    return this.count;
  }
  complete() { this.count = this.chars.length; this.elapsed = this.total; return this.count; }
  get done() { return this.count >= this.chars.length; }
  get shown() { return this.chars.slice(0, this.count).join(''); }
  get rest() { return this.chars.slice(this.count).join(''); }
}

function breakAt(chars, limit) {
  const floor = Math.max(1, Math.floor(limit * .5));
  for (let i = limit; i > floor; i--) {
    let j = i - 1;
    while (j > 0 && CLOSERS.includes(chars[j])) j--;
    const next = chars[i] || '';
    if (SENTENCE_END.includes(chars[j]) && !SENTENCE_END.includes(next) && !CLOSERS.includes(next)) return i;
  }
  for (let i = limit; i > Math.floor(limit * .7); i--) {
    if (CLAUSE_END.includes(chars[i - 1]) && !CLOSERS.includes(chars[i] || '')) return i;
  }
  let i = limit;
  while (i > floor && (SENTENCE_END + CLAUSE_END + CLOSERS).includes(chars[i] || ' ')) i--;
  return i;
}

// Splits a long line into pages. fit(text) answers how many leading characters
// of text fit on one page; pages end on a sentence where one is near.
export function paginate(text, fit, { maxPages = 40 } = {}) {
  let rest = Array.from(String(text ?? '').replace(/\r/g, '').trim());
  const pages = [];
  while (rest.length && pages.length < maxPages - 1) {
    const room = Math.floor(Number(fit(rest.join(''))) || 0);
    if (room >= rest.length) break;
    const cut = breakAt(rest, Math.max(1, room));
    pages.push(rest.slice(0, cut).join('').replace(/\s+$/, ''));
    rest = rest.slice(cut);
    while (rest.length && /\s/.test(rest[0])) rest.shift();
  }
  if (rest.length || !pages.length) pages.push(rest.join(''));
  return pages;
}

// A width budget for places without layout (tests, hidden boxes).
export function charBudgetFit(perLine, maxLines) {
  return text => {
    let line = 0, col = 0, i = 0;
    for (const ch of Array.from(text)) {
      if (ch === '\n') { line++; col = 0; }
      else {
        const w = ch.charCodeAt(0) < 0x2e80 ? .55 : 1;
        if (col + w > perLine + 1e-6) { line++; col = 0; }
        col += w;
      }
      if (line >= maxLines) return i;
      i++;
    }
    return i;
  };
}

// Answers ignore confirm keys for a moment after they appear, so the E that
// finished the last line cannot also pick the first answer.
export class ChoiceGuard {
  constructor(delay = CHOICE_GUARD_MS) { this.delay = delay; this.openedAt = -Infinity; }
  open(now) { this.openedAt = now; }
  armed(now) { return now - this.openedAt >= this.delay; }
}

export class MenuCursor {
  constructor(count = 0, start = 0) { this.reset(count, start); }
  // start -1: nothing is marked until the player moves the cursor.
  reset(count, start = 0) { this.count = Math.max(0, count); this.index = this.count ? Math.max(-1, Math.min(this.count - 1, start)) : -1; this.moved = false; }
  move(step) {
    if (!this.count) return -1;
    this.index = this.index < 0 ? (step > 0 ? 0 : this.count - 1) : (this.index + step + this.count) % this.count;
    this.moved = true;
    return this.index;
  }
  set(index) { if (index >= 0 && index < this.count) this.index = index; return this.index; }
}

// One stage session spans line -> question -> line. It opens once, and only
// closes after every host has left and nothing re-entered straight away.
export class StageSession {
  constructor({ onOpen, onClose, defer } = {}) {
    this.onOpen = onOpen; this.onClose = onClose;
    this.defer = defer || (fn => setTimeout(fn, 90));
    this.owners = new Set(); this.live = false; this.token = 0;
  }
  enter(owner) {
    this.token++;
    this.owners.add(owner);
    if (this.live) return false;
    this.live = true;
    this.onOpen?.(owner);
    return true;
  }
  leave(owner) {
    if (!this.owners.delete(owner) || this.owners.size) return;
    const token = ++this.token;
    this.defer(() => {
      if (token !== this.token || this.owners.size || !this.live) return;
      this.live = false;
      this.onClose?.();
    });
  }
}

const OBJECT_VOICE = /門禁|門鎖|門牌|HIS|系統|電梯|顯示器|告示|標籤|筆記|札記|紀錄|終端|覆核台|封存層|文史館|打卡機|寄物|紙條|複寫紙|接回單|吊牌|作業簿|玻璃|胸件|筆尖|現場|觀察|操作|載入|^交班|病房$|^清晨$|^\d{3}[A-Z]?$|^提示$|^背後$|^耳後$/;
// npc: full box and plate. self: the doctor, from the right. inner: thoughts.
// ambient: the building. phone: handset, intercom, public address, tape.
export function voiceOf(speaker, { photo = false } = {}) {
  const s = String(speaker || '').trim();
  if (!s) return 'ambient';
  if (/^內心$/.test(s)) return 'inner';
  if (/^(值班醫師|我|夜班人員|交班人)$|身分待核/.test(s)) return 'self';
  if (/電話|分機|廣播|對講機|呼叫盤|錄音|回放|傳真|來電|話筒|監控室/.test(s)) return 'phone';
  if (photo) return 'npc';
  return OBJECT_VOICE.test(s) ? 'ambient' : 'npc';
}

const TITLE_FIRST = /護理|警衛|志工|醫師|秘書|技師|藥師|主任|督導|員$|阿姨$|家屬|病人/;
// "護理師・林婉真" is a title and a name; "王世榮・對講機" is a name and a channel.
export function nameParts(label) {
  const s = String(label || '');
  const at = s.indexOf('・');
  if (at <= 0 || at === s.length - 1) return [{ kind: 'nm', text: s }];
  const a = s.slice(0, at), b = s.slice(at + 1);
  return TITLE_FIRST.test(a) && !/對講機|分機|錄音|電話/.test(b)
    ? [{ kind: 'role', text: a }, { kind: 'sep', text: '・' }, { kind: 'nm', text: b }]
    : [{ kind: 'nm', text: a }, { kind: 'sep', text: '・' }, { kind: 'role', text: b }];
}

// What an answer does, shown as a written tag on the button.
export function optionMark(label, value) {
  if (value === 'keepsake') return 'thread';
  const s = String(label || '');
  if (/^(拿出|出示|交出|遞出|把.{1,8}交給)|一起作證|留下聯絡方式|比對|核對原件/.test(s)) return 'evidence';
  if (value === 'leave' || /^(先離開|離開|結束交談|先回去值班|先去值班|回去值班|先不|不打擾)/.test(s)) return 'leave';
  return '';
}

/* ------------------------------------------------------------------ DOM */

const noop = () => {};
// UIManager and WardDialogue call this singleton. Until the stage is installed
// (Node tests, early boot) every call is a no-op and the old behaviour runs.
export const dialogueStage = {
  installed: false,
  line: noop, lineEnd: noop, confirm: () => false,
  choice: noop, choiceEnd: noop, armed: () => true, picked: noop,
  card: noop, cardKey: () => false
};

const OIL_FILTER = `<svg id="ds-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
<filter id="ds-oil" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035 .07" numOctaves="2" seed="11" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feGaussianBlur in="d" stdDeviation=".55" result="b"/>
<feColorMatrix in="b" type="matrix" values=".64 .25 .05 0 -.02  .13 .80 .05 0 .004  .12 .25 .56 0 0  0 0 0 1 0"/>
</filter></svg>`;

export function installDialogueStage({ ui, controller, doc = globalThis.document, win = globalThis.window } = {}) {
  if (!doc?.body || dialogueStage.installed) return dialogueStage;
  let storage = null; try { storage = win.localStorage; } catch {}
  const prefs = loadPrefs(storage, {
    automation: Boolean(win.navigator?.webdriver),
    forceReal: /[?&]dlg=real(?:&|$)/.test(win.location?.search || '')
  });
  const reduced = () => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const now = () => win.performance?.now?.() ?? Date.now();
  const cps = () => prefs.compat || reduced() ? Infinity : TEXT_SPEEDS[prefs.speed];
  const guard = new ChoiceGuard(prefs.compat ? 0 : CHOICE_GUARD_MS);
  const cursor = new MenuCursor();
  const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  doc.body.dataset.dsSize = prefs.size;
  doc.body.insertAdjacentHTML('beforeend', OIL_FILTER);
  const scrim = el('div'); scrim.id = 'ds-scrim'; scrim.setAttribute('aria-hidden', 'true');
  doc.body.append(scrim);

  // A conversation can be dropped by clearing the sequence directly. The stage
  // must never outlive the conversation it frames, or it would keep the touch
  // controls hidden with nothing on screen to dismiss.
  if (ui) {
    let sequence = ui.dialogueSequence ?? null;
    Object.defineProperty(ui, 'dialogueSequence', {
      configurable: true, enumerable: true,
      get: () => sequence,
      set: value => { sequence = value; if (!value) dialogueStage.lineEnd(); }
    });
  }

  const session = new StageSession({
    onOpen: () => doc.body.classList.add('ds-on'),
    onClose: () => {
      doc.body.classList.remove('ds-on');
      // Nothing may keep the keyboard on a button that has left the screen.
      const a = doc.activeElement;
      if (a && a !== doc.body && (!a.isConnected || a.closest('#subtitle-box,#story-choice-modal,dialog.ward-card,#ds-log'))) a.blur?.();
      // The view belongs to the player again: one click locks, a drag turns at once.
      controller?.resumeLook?.();
      controller?.onInputState?.();
    }
  });

  /* ---- typing ---- */
  const typers = new Set();
  let frame = 0, last = 0;
  function loop(t) {
    const dt = Math.min(250, t - last); last = t;
    for (const ty of typers) ty.step(dt);
    frame = typers.size ? win.requestAnimationFrame(loop) : 0;
  }
  function pageFit(target, lines) {
    const cs = win.getComputedStyle(target);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.7 || 30;
    const limit = lh * lines + 2;
    const probe = el('span', 'ds-probe');
    target.replaceChildren(probe);
    return text => {
      const chars = Array.from(text);
      probe.textContent = text;
      if (!target.clientWidth || probe.offsetHeight <= limit) return chars.length;
      let lo = 1, hi = chars.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        probe.textContent = chars.slice(0, mid).join('');
        if (probe.offsetHeight <= limit) lo = mid; else hi = mid - 1;
      }
      return lo;
    };
  }
  function type(target, text, { speed = cps(), lines = 0, onReady } = {}) {
    target.typer?.stop();
    const pages = lines > 0 && !prefs.compat ? paginate(text, pageFit(target, lines)) : [String(text ?? '')];
    const nodes = pages.map((page, i) => {
      const span = el('span', 'ds-page'); span.hidden = i > 0;
      span.append(el('span', 'ds-shown'), el('span', 'ds-rest', page));
      return span;
    });
    target.replaceChildren(...nodes);
    const ty = {
      index: 0, tw: null, pages,
      paint() { nodes[ty.index].firstChild.textContent = ty.tw.shown; nodes[ty.index].lastChild.textContent = ty.tw.rest; },
      show(i) {
        ty.index = i;
        nodes.forEach((n, k) => { n.hidden = k !== i; });
        ty.tw = new Typewriter(pages[i], { cps: speed });
        ty.paint();
        if (ty.tw.done) ty.settle();
        else { onReady?.(false, ty); typers.add(ty); if (!frame) { last = now(); frame = win.requestAnimationFrame(loop); } }
      },
      step(dt) { const before = ty.tw.count; ty.tw.advance(dt); if (ty.tw.count !== before) ty.paint(); if (ty.tw.done) ty.settle(); },
      settle() { typers.delete(ty); onReady?.(true, ty); },
      complete() { if (ty.tw.done) return false; ty.tw.complete(); ty.paint(); ty.settle(); return true; },
      next() { if (ty.index >= pages.length - 1) return false; ty.show(ty.index + 1); return true; },
      stop() { typers.delete(ty); if (target.typer === ty) target.typer = null; },
      get busy() { return !ty.tw.done; },
      get lastPage() { return ty.index >= pages.length - 1; }
    };
    target.typer = ty;
    ty.show(0);
    return ty;
  }

  /* ---- shared pieces ---- */
  // Screen readers get each line once, whole; the animated text is decoration.
  function announce(host, text) {
    let live = host.querySelector(':scope > .ds-live');
    if (!live) {
      live = el('div', 'ds-live il-sr');
      live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true');
      host.append(live);
    }
    live.textContent = text;
  }
  function plate(node, label) {
    node.classList.add('ds-name');
    node.replaceChildren(...nameParts(label).map(p => el('span', 'ds-' + p.kind, p.text)));
  }
  let lastBust = '';
  function bust(face, voice, fresh) {
    const img = face.querySelector('img');
    const photo = img && !img.hidden && !img.classList.contains('sheet');
    const sheet = img && !img.hidden && img.classList.contains('sheet');
    face.classList.add('ds-bust');
    face.dataset.bust = voice === 'phone' && !photo ? 'phone' : photo ? 'photo' : sheet ? 'sheet' : 'none';
    const id = face.dataset.bust + '|' + voice + '|' + (img?.getAttribute('src') || '') + '|' + (img?.style.transform || '');
    if (!fresh && id !== lastBust && !reduced()) {
      face.classList.remove('ds-swap'); void face.offsetWidth; face.classList.add('ds-swap');
    }
    lastBust = id;
  }
  function enter(box, owner) {
    const fresh = session.enter(owner);
    if (fresh) {
      box.classList.add('ds-enter');
      win.setTimeout(() => box.classList.remove('ds-enter'), 420);
    }
    return fresh;
  }
  let menuButtons = [];
  function menu(buttons, start = 0) {
    menuButtons = buttons;
    cursor.reset(buttons.length, start);
    buttons.forEach((b, i) => {
      b.classList.add('ds-opt');
      b.classList.toggle('ds-cur', i === cursor.index);
      if (b.dsMenu) return;
      b.dsMenu = true;
      // Keyboard focus carries the cursor; a resting mouse never chooses for the player.
      b.addEventListener('focus', () => { const k = menuButtons.indexOf(b); if (k >= 0 && cursor.index >= 0) paintCursor(cursor.set(k)); });
    });
    guard.open(now());
  }
  function paintCursor(index, focus = false) {
    menuButtons.forEach((b, i) => b.classList.toggle('ds-cur', i === index));
    if (focus) menuButtons[index]?.focus({ preventScroll: true });
    menuButtons[index]?.scrollIntoView?.({ block: 'nearest' });
  }
  const moveKey = e => ['ArrowUp', 'KeyW'].includes(e.code) ? -1 : ['ArrowDown', 'KeyS'].includes(e.code) ? 1 : 0;
  const confirmKey = e => ['KeyE', 'Enter', 'Space', 'NumpadEnter'].includes(e.code);
  const plainKey = e => !(e.ctrlKey || e.altKey || e.metaKey || e.isComposing);
  const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const otherControl = node => Boolean(node?.closest?.('button,summary,a,input,select,textarea') && !menuButtons.includes(node));

  /* ---- host: #subtitle-box ---- */
  const box = doc.getElementById('subtitle-box');
  const textEl = doc.getElementById('subtitle-text');
  const nameEl = doc.getElementById('subtitle-speaker');
  const actions = box?.querySelector('.subtitle-action');
  let logButton = null;
  if (box) {
    box.classList.add('ds-box');
    box.removeAttribute('aria-live'); box.removeAttribute('aria-atomic');
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', '對話');
    textEl.classList.add('ds-text'); textEl.setAttribute('aria-hidden', 'true');
    actions?.classList.add('ds-actions');
    if (actions) {
      logButton = el('button', 'ds-log-open');
      logButton.type = 'button'; logButton.setAttribute('aria-keyshortcuts', 'L');
      logButton.append(el('kbd', '', 'L'), '紀錄');
      logButton.addEventListener('click', e => { e.stopPropagation(); openLog(); });
      actions.insertBefore(logButton, doc.getElementById('subtitle-skip'));
    }
  }
  let lineTyper = null;
  dialogueStage.line = (owner, { speaker, shown, text, sequence }) => {
    if (!box) return;
    const img = doc.getElementById('subtitle-portrait');
    const photo = Boolean(img && !img.hidden && !img.classList.contains('sheet'));
    const voice = voiceOf(speaker, { photo });
    const interactive = Boolean(sequence);
    box.dataset.voice = voice;
    box.dataset.mode = interactive ? 'line' : 'caption';
    plate(nameEl, shown);
    const fresh = interactive ? enter(box, 'line') : false;
    bust(box.querySelector('.dialogue-face'), voice, fresh || !interactive);
    box.classList.remove('ds-ready');
    announce(box, (shown && voice !== 'ambient' ? shown + '：' : '') + text);
    const lines = interactive ? Number(win.getComputedStyle(box).getPropertyValue('--ds-lines')) || 3 : 0;
    // A caption is never slower than the time it stays on screen.
    const speed = interactive ? cps() : Math.max(cps() * 1.5, Array.from(text).length / 1.6);
    lineTyper = type(textEl, text, { speed, lines, onReady: ready => box.classList.toggle('ds-ready', ready) });
  };
  dialogueStage.lineEnd = () => { lineTyper?.stop(); lineTyper = null; session.leave('line'); };
  // First press completes the text, the next turns the page, then the caller advances.
  dialogueStage.confirm = () => {
    if (!lineTyper) return false;
    if (lineTyper.complete()) return true;
    return lineTyper.next();
  };

  /* ---- host: #story-choice-modal ---- */
  const modal = doc.getElementById('story-choice-modal');
  let choiceTyper = null;
  dialogueStage.choice = (owner, { title, body, primary, secondary }) => {
    if (!modal) return;
    const form = modal.querySelector('.bed33-form');
    const face = modal.querySelector('.dialogue-face');
    const titleEl = doc.getElementById('story-choice-title');
    const bodyEl = doc.getElementById('story-choice-body');
    const img = doc.getElementById('choice-portrait');
    const voice = voiceOf(title, { photo: Boolean(img && !img.hidden && !img.classList.contains('sheet')) });
    form.classList.add('ds-box'); form.dataset.voice = voice;
    modal.querySelector('.bed33-form-actions')?.classList.add('ds-menu');
    bodyEl.classList.add('ds-text'); bodyEl.setAttribute('aria-hidden', 'true');
    plate(titleEl, title);
    const fresh = enter(form, 'choice');
    bust(face, voice, fresh);
    form.classList.remove('ds-ready');
    announce(form, (title ? title + '：' : '') + body);
    owner?.recordDialogueHistory?.(title, body);
    const buttons = [primary, secondary].filter(Boolean);
    buttons.forEach(b => b.classList.add('ds-num'));
    choiceTyper = type(bodyEl, body, { onReady: ready => { form.classList.toggle('ds-ready', ready); if (ready) guard.open(now()); } });
    menu(buttons, 0);
  };
  dialogueStage.choiceEnd = () => {
    choiceTyper?.stop(); choiceTyper = null;
    const form = modal?.querySelector('.bed33-form');
    if (form) {
      form.classList.remove('ds-box', 'ds-ready', 'ds-enter');
      delete form.dataset.voice;
      modal.querySelector('.bed33-form-actions')?.classList.remove('ds-menu');
      for (const id of ['story-choice-title', 'story-choice-body']) {
        const n = doc.getElementById(id);
        n.classList.remove('ds-name', 'ds-text'); n.removeAttribute('aria-hidden'); n.typer?.stop();
      }
      modal.querySelector('.dialogue-face')?.classList.remove('ds-bust', 'ds-swap');
      modal.querySelectorAll('.ds-opt').forEach(b => b.classList.remove('ds-opt', 'ds-cur', 'ds-num'));
    }
    session.leave('choice');
  };
  dialogueStage.armed = () => guard.armed(now()) && !choiceTyper?.busy;
  dialogueStage.picked = (owner, label) => owner?.recordDialogueHistory?.('你的回答', label);
  const choiceOpen = () => Boolean(modal?.classList.contains('active') && modal.classList.contains('story-conversation'));

  /* ---- host: dialog.ward-card ---- */
  dialogueStage.card = (d, { kicker, title, body, caption, options = [] } = {}) => {
    const section = d.querySelector('section'), aside = d.querySelector('aside');
    if (!section || !aside) return;
    const first = !d.classList.contains('ds-stage');
    if (first) {
      d.classList.add('ds-stage');
      section.classList.add('ds-box');
      section.prepend(aside);
      const header = section.querySelector('header');
      header.classList.add('ds-meta');
      header.insertBefore(el('span', 'ds-tag'), header.querySelector('button'));
      const log = el('button', 'ds-log-open');
      log.type = 'button'; log.setAttribute('aria-keyshortcuts', 'L'); log.append(el('kbd', '', 'L'), '紀錄');
      log.onclick = () => openLog();
      header.append(log);
      section.querySelector('.dialogue-face')?.classList.add('ds-badge');
      section.querySelector('nav')?.classList.add('ds-menu');
      const p = section.querySelector('p');
      // Text and follow-up questions share one scroll area, so the answers always keep their room.
      const scroll = el('div', 'ds-scroll');
      p.before(scroll);
      scroll.append(p, ...[section.querySelector('.ward-inquiry')].filter(Boolean));
      p.classList.add('ds-text'); p.removeAttribute('aria-live'); p.setAttribute('aria-hidden', 'true');
      p.addEventListener('click', () => p.typer?.complete());
      d.addEventListener('close', () => { section.querySelector('p')?.typer?.stop(); session.leave(d); });
    }
    const still = d.querySelector('.ward-still');
    const photo = Boolean(still?.querySelector(':scope > img'));
    const voice = photo ? 'npc' : voiceOf(title, { photo: false }) === 'phone' ? 'phone' : 'npc';
    section.dataset.voice = voice;
    aside.classList.add('ds-bust');
    aside.classList.toggle('ds-cutin', !photo);
    aside.dataset.bust = 'photo';
    section.querySelector('.ds-tag').textContent = caption || '';
    plate(section.querySelector('h2'), title);
    const fresh = enter(section, d);
    const id = 'card|' + (still?.querySelector('img')?.getAttribute('src') || still?.innerHTML.length || '');
    if (!fresh && id !== lastBust && !reduced()) { aside.classList.remove('ds-swap'); void aside.offsetWidth; aside.classList.add('ds-swap'); }
    lastBust = id;
    section.classList.remove('ds-ready');
    announce(section, (title ? title + '：' : '') + body);
    ui?.recordDialogueHistory?.(title, body);
    const p = section.querySelector('p');
    const buttons = [...section.querySelectorAll('nav > button')];
    buttons.forEach((b, i) => {
      const mark = optionMark(options[i]?.[0], options[i]?.[1]);
      if (mark) b.dataset.mark = mark; else delete b.dataset.mark;
      if (!b.dsLogged) { b.dsLogged = true; b.addEventListener('click', () => ui?.recordDialogueHistory?.('你的回答', options[i]?.[0] || b.textContent)); }
    });
    type(p, body, { onReady: ready => { section.classList.toggle('ds-ready', ready); if (ready) guard.open(now()); } });
    p.parentElement.scrollTop = 0;
    // What E meant before the cursor existed still holds until the player moves it:
    // with the rule sheet on offer E opens the sheet, and three scenes answer E with "leave".
    const tab = section.querySelector('header button:not(.ds-log-open)');
    const many = buttons.length > 1;
    const rulesFirst = many && Boolean(tab && !tab.hidden);
    const leaveFirst = many && !rulesFirst && ['secretary', 'chalk', 'rest'].includes(d.dataset.cut);
    const leaveAt = options.findIndex(o => o?.[1] === 'leave');
    d.dsKeepE = rulesFirst || leaveFirst;
    menu(buttons, rulesFirst ? -1 : leaveFirst ? (leaveAt >= 0 ? leaveAt : buttons.length - 1) : 0);
    if (tab) tab.textContent = rulesFirst ? '醫院守則　E' : '醫院守則　R';
    if (cursor.index >= 0) paintCursor(cursor.index, true);
  };
  // Returns true when the stage handled the key; otherwise the card's own keys run.
  dialogueStage.cardKey = (event, d, { paper, tab, toggle } = {}) => {
    if (logOpen() || !d.classList.contains('ds-stage')) return logOpen();
    if (paper && !paper.hidden) return false;
    const p = d.querySelector('section p.ds-text');
    if (event.code === 'KeyL') { event.preventDefault(); if (!event.repeat) openLog(); return true; }
    if (event.code === 'KeyR' && tab && !tab.hidden) { event.preventDefault(); if (!event.repeat) toggle?.(); return true; }
    const step = moveKey(event);
    if (step) {
      event.preventDefault();
      if (!p?.typer?.busy) {
        paintCursor(cursor.move(step), true);
        if (d.dsKeepE && tab && !tab.hidden) tab.textContent = '醫院守則　R';
      }
      return true;
    }
    if (/^[1-9]$/.test(event.key) && p?.typer?.busy) { event.preventDefault(); if (!event.repeat) p.typer.complete(); return true; }
    if (!confirmKey(event)) return false;
    // Enter and Space belong to whatever control has the keyboard; E acts on the cursor.
    const focused = event.code === 'KeyE' ? null : menuButtons.find(b => b === doc.activeElement);
    if (event.code !== 'KeyE' && !focused && otherControl(doc.activeElement)) return false;
    event.preventDefault();
    if (event.repeat) return true;
    if (p?.typer?.complete()) return true;
    if (!guard.armed(now())) return true;
    if (focused) { focused.click(); return true; }
    if (menuButtons.length > 1 && d.dsKeepE && !cursor.moved) return false;
    (menuButtons[cursor.index] || menuButtons[0])?.click();
    return true;
  };

  /* ---- conversation log ---- */
  const log = el('dialog'); log.id = 'ds-log'; log.setAttribute('aria-labelledby', 'ds-log-title');
  log.innerHTML = '<header><h2 id="ds-log-title">對話紀錄</h2><button type="button" class="il-btn"><kbd>L</kbd>回到對話</button></header><ol tabindex="0" aria-label="最近的對話"></ol>';
  doc.body.append(log);
  const logOpen = () => log.open;
  function openLog() {
    if (log.open || !session.live) return;
    const list = log.querySelector('ol');
    const entries = ui?.dialogueHistory || [];
    list.replaceChildren(...(entries.length ? entries.map(entry => {
      const li = el('li'); if (entry.speaker === '你的回答') li.dataset.kind = 'pick';
      const who = el('b', '', entry.speaker || '現場');
      if (entry.time) who.append(el('small', '', entry.time));
      li.append(who, el('p', '', entry.text));
      return li;
    }) : [el('li', 'ds-empty', '還沒有可以回看的對話。')]));
    log.showModal();
    list.scrollTop = list.scrollHeight;
    list.focus({ preventScroll: true });
  }
  log.querySelector('button').onclick = () => log.close();
  log.addEventListener('click', e => { if (e.target === log) log.close(); });

  /* ---- keys the stage owns ---- */
  win.addEventListener('keydown', event => {
    if (!plainKey(event)) return;
    if (log.open) {
      // Reading back: the conversation underneath waits. Esc is the dialog's own.
      if (event.code === 'Escape' || event.code === 'Tab') return;
      const scroll = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.code);
      event.stopImmediatePropagation();
      if (scroll) return;
      event.preventDefault();
      if (!event.repeat && ['KeyL', 'KeyE', 'Enter', 'Space'].includes(event.code)) log.close();
      return;
    }
    if (!session.live || event.target?.closest?.('input,textarea,select,[contenteditable]')) return;
    if (event.code === 'KeyL' && !doc.querySelector('dialog.ward-card[open]')) { eat(event); if (!event.repeat) openLog(); return; }
    if (!choiceOpen()) return;
    if (/^[12]$/.test(event.key) && choiceTyper?.busy) { eat(event); choiceTyper.complete(); return; }
    const step = moveKey(event);
    if (step) { eat(event); if (!choiceTyper?.busy) paintCursor(cursor.move(step), true); return; }
    if (!confirmKey(event)) return;
    const focused = event.code === 'KeyE' ? null : menuButtons.find(b => b === doc.activeElement);
    if (event.code !== 'KeyE' && !focused && otherControl(doc.activeElement)) return;
    eat(event);
    if (event.repeat || choiceTyper?.complete() || !guard.armed(now())) return;
    (focused || menuButtons[cursor.index])?.click();
  }, true);
  modal?.addEventListener('click', e => { if (choiceOpen() && e.target.closest?.('#story-choice-body')) choiceTyper?.complete(); });

  /* ---- settings ---- */
  function mountPrefs() {
    const root = doc.getElementById('quality-settings');
    if (!root || root.querySelector('.ds-prefs')) return;
    const field = el('fieldset', 'ds-prefs');
    field.append(el('legend', '', '對話'));
    const row = (label, key, labels) => {
      const line = el('div'); line.setAttribute('role', 'group'); line.setAttribute('aria-label', label);
      line.append(el('span', '', label));
      for (const [value, text] of Object.entries(labels)) {
        const b = el('button', '', text); b.type = 'button'; b.dataset.dsPref = key; b.value = value;
        b.setAttribute('aria-pressed', String(prefs[key] === value));
        b.onclick = () => {
          prefs[key] = value; prefs.compat = false; guard.delay = CHOICE_GUARD_MS;
          savePrefs(storage, prefs);
          doc.body.dataset.dsSize = prefs.size;
          for (const other of line.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === b));
        };
        line.append(b);
      }
      field.append(line);
    };
    row('文字速度', 'speed', SPEED_LABELS);
    row('字級', 'size', SIZE_LABELS);
    const anchor = root.querySelector('#comfort-anchor');
    if (anchor) root.insertBefore(field, anchor); else root.append(field);
  }
  mountPrefs();

  Object.assign(dialogueStage, { installed: true, session, prefs, openLog, mountPrefs, guard });
  return dialogueStage;
}
