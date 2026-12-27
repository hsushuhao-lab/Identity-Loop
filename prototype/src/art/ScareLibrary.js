// Data for every sudden scare in the hospital, and the scheduler that picks
// the next one. This file stays free of rendering code so the pacing rules
// can be tested without a GPU. Stagings live in ScareStagings.js.

/** Every floor with a hall one walks through. Whoever deals frights reads it here, so that a new floor is not forgotten again. */
export const HALL_FLOORS = Object.freeze([
  'first_campus_1f', 'first_campus_2f', 'first_campus_3f', 'first_campus_4f', 'first_campus_5f', 'first_campus_7f', 'first_campus_8f',
  'second_campus_1f', 'second_campus_2f', 'second_campus_5f', 'phantom_6f', 'b2_archive'
]);
const WARD_FLOORS = Object.freeze(['first_campus_4f', 'second_campus_5f', 'first_campus_2f', 'phantom_6f']);
const LIFT_FLOORS = Object.freeze([
  'first_campus_1f', 'first_campus_2f', 'first_campus_3f', 'first_campus_4f', 'first_campus_5f', 'first_campus_7f', 'first_campus_8f',
  'second_campus_1f', 'second_campus_2f', 'second_campus_5f'
]);

// Not where she has a place of her own: the training room on the third floor and the sixth.
const ANNIE_FLOORS = Object.freeze(HALL_FLOORS.filter(id => !['first_campus_3f', 'phantom_6f', 'b2_archive'].includes(id)));

export const SCARE_PHASES = Object.freeze(['precursor', 'payoff', 'aftermath']);

// tier: 1 a wrong detail, 2 something moves, 3 it comes at you.
// minCount: how many scares the shift must already have seen (ramp).
// minEvidence: story progress gate, counted in collected evidence.
// needs: capabilities the director reports for the current moment.
// flash: the staging dims the lights; reduced motion gets one slow dim instead.
//        Held back for a minute after a story beat (ctx.afterBeat).
// 小滿 is not in the bag: she comes only to somebody who has gone up to her prints (GlassInvitation.js).
export const SCARE_CATALOG = Object.freeze([
  { id: 'behind_guard', label: '背後的巡夜警衛', tier: 3, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: ['guard'], cooldown: [57, 90] },
  { id: 'shoulder_tap_guard', label: '拍肩後回頭', tier: 3, floors: HALL_FLOORS, minCount: 1, minEvidence: 0, needs: ['guard'], cooldown: [62, 96] },
  { id: 'corridor_lunge', label: '走廊盡頭的小孩', tier: 3, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], flash: true, cooldown: [50, 77] },
  { id: 'shadow_rush', label: '衝到面前的黑影', tier: 3, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], flash: true, cooldown: [46, 72] },
  { id: 'screen_riser', label: '屏風後站起的剪影', tier: 2, floors: WARD_FLOORS, minCount: 0, minEvidence: 0, needs: [], cooldown: [34, 50] },
  { id: 'ceiling_eyes', label: '天花板縫隙裡的眼睛', tier: 2, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], cooldown: [30, 46] },
  { id: 'gurney_pass', label: '自己滑過的推床', tier: 2, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], cooldown: [32, 48] },
  { id: 'lift_crowd', label: '電梯裡站滿的人', tier: 3, floors: LIFT_FLOORS, minCount: 0, minEvidence: 0, needs: ['lift'], cooldown: [53, 82] },
  { id: 'glass_double', label: '玻璃櫃裡多一個人', tier: 1, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], cooldown: [20, 32] },
  { id: 'phone_blackout', label: '聽筒裡自己的聲音', tier: 2, floors: HALL_FLOORS, minCount: 0, minEvidence: 2, needs: [], flash: true, cooldown: [40, 60] },
  { id: 'false_turn', label: '回頭沒有人', tier: 3, floors: HALL_FLOORS, minCount: 1, minEvidence: 0, needs: [], cooldown: [54, 83] },
  { id: 'wheelchair_turn', label: '自己轉過來的輪椅', tier: 1, floors: HALL_FLOORS, minCount: 0, minEvidence: 0, needs: [], cooldown: [21, 34] },
  { id: 'torch_face', label: '站在椅子上的小孩', tier: 3, floors: HALL_FLOORS, minCount: 1, minEvidence: 0, needs: ['torch'], flash: true, cooldown: [58, 89] },
  { id: 'annie_behind', label: '站在身後的安妮', tier: 3, floors: ANNIE_FLOORS, minCount: 1, minEvidence: 0, needs: [], cooldown: [58, 92] }
].map(entry => Object.freeze(entry)));

export function scareEntry(id, catalog = SCARE_CATALOG) {
  return catalog.find(entry => entry.id === id) || null;
}

export function storyHour(time) {
  const hour = Number(String(time || '18:00').slice(0, 2));
  return Number.isFinite(hour) ? hour : 18;
}

export function isDeepNight(time) {
  const hour = storyHour(time);
  return hour < 7 || hour >= 22;
}

// One switch for every flash, strobe and sudden actor in the game.
export function scaresAllowed(doc = globalThis.document) {
  return !!doc?.getElementById?.('rounds-scares')?.checked;
}

export function prefersReducedMotion() {
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

// No light in the game may reverse more than this many times a second.
export const MAX_FLASH_HZ = 3;

// A dip schedule for staged light failures: [start, end] pairs in seconds.
// Reduced motion collapses the pattern into one slow dim with no reversal.
export function lightDipPlan(count, { gap = 0.62, hold = 0.24, reduced = false } = {}) {
  if (reduced) return [[0, Math.max(hold, count * gap)]];
  const period = Math.max(gap, 1 / MAX_FLASH_HZ + 0.02);
  return Array.from({ length: count }, (_, i) => [i * period, i * period + Math.min(hold, period * 0.6)]);
}

export function lightDipLevel(plan, t, { dark = 0.16, ramp = 0.07, reduced = false } = {}) {
  let level = 1;
  for (const [start, end] of plan) {
    const edge = reduced ? Math.min(0.6, (end - start) / 2) : ramp;
    const inward = Math.min(1, Math.max(0, (t - start) / edge));
    const outward = Math.min(1, Math.max(0, (end - t) / edge));
    const depth = Math.min(inward, outward);
    level = Math.min(level, 1 - (1 - (reduced ? Math.max(dark, 0.55) : dark)) * depth);
  }
  return level;
}

// A wrong detail barely registers; something coming at you takes minutes to shake.
const TENSION_GAIN = Object.freeze([0, 0.06, 0.2, 0.36]);

function shuffle(list, random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Shuffle bag over the catalogue with a tension curve on top.
// - every scare is dealt once before any returns, and never twice in a row
// - tension rises with each payoff and bleeds off in quiet time; a high
//   reading only admits low tiers, so a peak is always followed by a valley
// - a shift opens with a wrong detail (tier 1-2) before anything lunges
export class ScareScheduler {
  constructor({ catalog = SCARE_CATALOG, random = Math.random } = {}) {
    this.catalog = catalog;
    this.random = random;
    this.bag = [];
    this.last = '';
    this.lastTier = 0;
    this.count = 0;
    this.tension = 0;
    this.history = [];
    this.deferred = new Set();
  }

  tick(seconds) {
    const dt = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    // A full peak takes about two and a half quiet minutes to drain.
    this.tension = Math.max(0, this.tension - dt / 150);
  }

  tierCap({ time = '18:00', count = this.count, afterBeat = false } = {}) {
    let cap = count < 1 ? 2 : 3;
    // Right after a discovery nothing comes at the player.
    if (afterBeat) cap = Math.min(cap, 2);
    if (!isDeepNight(time) && count < 2) cap = Math.min(cap, 2);
    if (this.lastTier >= 3) cap = Math.min(cap, 2);
    if (this.tension > 0.78) cap = 1;
    else if (this.tension > 0.5) cap = Math.min(cap, 2);
    return cap;
  }

  allows(entry, ctx = {}) {
    if (!entry || entry.id === this.last) return false;
    if (ctx.zoneId && !entry.floors.includes(ctx.zoneId)) return false;
    if ((ctx.count ?? this.count) < entry.minCount) return false;
    if ((ctx.evidence ?? 0) < entry.minEvidence) return false;
    const caps = ctx.caps || new Set();
    if (entry.needs.some(need => !caps.has(need))) return false;
    if (ctx.exclude?.has?.(entry.id)) return false;
    // A floor-wide light failure would bury the beat the player just read.
    if (ctx.afterBeat && entry.flash) return false;
    return entry.tier <= this.tierCap(ctx);
  }

  eligible(ctx = {}) {
    return this.catalog.filter(entry => this.allows(entry, ctx));
  }

  refill() {
    const ids = shuffle(this.catalog.map(entry => entry.id), this.random);
    // The seam between two bags must not deal the same scare twice.
    if (ids.length > 1 && ids[0] === this.last) ids.push(ids.shift());
    this.bag = ids;
  }

  // Returns the next catalogue entry for this moment, or null. The entry
  // stays in the bag until commit(), so a staging that finds no room for
  // itself costs nothing.
  draw(ctx = {}) {
    for (let pass = 0; pass < 2; pass++) {
      if (!this.bag.length) this.refill();
      for (const id of this.bag) {
        const entry = scareEntry(id, this.catalog);
        if (this.allows(entry, ctx)) return entry;
      }
      // Nothing left in this bag fits here. Deal a fresh one only when the
      // catalogue still has a candidate, otherwise keep the remainder.
      const fresh = this.catalog.some(entry => !this.bag.includes(entry.id) && this.allows(entry, ctx));
      if (!fresh) return null;
      // Whatever this moment held back goes to the front of the new bag,
      // so a run of bad timing can never starve a scare out of the shift.
      const keep = this.bag;
      this.refill();
      this.bag = keep.concat(this.bag.filter(id => !keep.includes(id)));
    }
    return null;
  }

  commit(entry, ctx = {}) {
    const at = this.bag.indexOf(entry.id);
    if (at >= 0) this.bag.splice(at, 1);
    this.last = entry.id;
    this.lastTier = entry.tier;
    this.count += 1;
    this.tension = Math.min(1, this.tension + TENSION_GAIN[entry.tier]);
    this.history.push(entry.id);
    if (this.history.length > 24) this.history.shift();
    return this.cooldownFor(entry, ctx);
  }

  cooldownFor(entry, { time = '18:00' } = {}) {
    const [low, high] = entry.cooldown;
    const pace = isDeepNight(time) ? 0.82 : 1;
    return (low + this.random() * (high - low)) * pace;
  }
}
