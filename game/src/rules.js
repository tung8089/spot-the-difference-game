// Game rules and state: the hunt itself.
//
// One state object drives every screen. `screen` is one of title, help,
// playing, paused, clear, over, victory. During play the state tracks the
// found set, hearts, hints, streak, score and the countdown; finding every
// difference clears the page, three wrong taps or an empty clock closes it.

import { RULES, STORAGE_KEY, gradeForScore } from './config.js';
import { SCENES } from './scenes.js';
import * as sfx from './audio.js';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlocked: Math.min(SCENES.length - 1, Math.max(0, parsed.unlocked | 0)),
        best: parsed.best && typeof parsed.best === 'object' ? parsed.best : {},
        bestCampaign: parsed.bestCampaign | 0,
      };
    }
  } catch {
    // Private mode or a locked store: play on without persistence.
  }
  return { unlocked: 0, best: {}, bestCampaign: 0 };
}

function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch {
    // Persistence is a courtesy, never a requirement.
  }
}

export function createState() {
  return {
    screen: 'title',
    helpReturn: 'title',
    level: 0,
    found: new Set(),
    foundOrder: [],
    hearts: RULES.heartsPerPage,
    hints: RULES.hintsPerPage,
    hintTarget: null,
    hintUntil: 0,
    streak: 0,
    bestStreak: 0,
    score: 0, // campaign score
    levelScore: 0,
    timeLeft: 0,
    message: '',
    messageKind: 'info',
    lastFindAt: -10,
    lastWrongAt: -10,
    wrongMarks: [], // {x, y, side, at} fading red crosses
    stars: 0,
    timeBonus: 0,
    totalStars: 0,
    campaignFrom: 0,
    progress: loadProgress(),
    shotMode: false,
    now: 0,
  };
}

export function sceneOf(state) {
  return SCENES[state.level];
}

export function remaining(state) {
  return sceneOf(state).diffs.length - state.found.size;
}

function setMessage(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

/** Begin a campaign at `level` (title Play uses 0, a page chip its page). */
export function startCampaign(state, level) {
  state.campaignFrom = level;
  state.score = 0;
  state.totalStars = 0;
  startLevel(state, level);
}

export function startLevel(state, level) {
  state.level = level;
  state.found = new Set();
  state.foundOrder = [];
  state.hearts = RULES.heartsPerPage;
  state.hints = RULES.hintsPerPage;
  state.hintTarget = null;
  state.streak = 0;
  state.bestStreak = 0;
  state.levelScore = 0;
  state.timeLeft = sceneOf(state).time;
  state.wrongMarks = [];
  state.screen = 'playing';
  setMessage(state, `${sceneOf(state).title} — find ${sceneOf(state).diffs.length} differences. Tap either picture.`);
}

function addScore(state, points) {
  state.levelScore = Math.max(0, state.levelScore + points);
}

function clearLevel(state) {
  state.timeBonus = Math.ceil(state.timeLeft) * RULES.timeBonusPerSecond;
  addScore(state, state.timeBonus);
  state.score += state.levelScore;
  const timeFrac = state.timeLeft / sceneOf(state).time;
  state.stars = state.hearts === RULES.heartsPerPage && timeFrac > 0.22 ? 3
    : state.hearts >= 2 ? 2 : 1;
  state.totalStars += state.stars;
  const scene = sceneOf(state);
  const prevBest = state.progress.best[scene.id] || 0;
  if (state.levelScore > prevBest) state.progress.best[scene.id] = state.levelScore;
  if (state.level + 1 < SCENES.length) {
    state.progress.unlocked = Math.max(state.progress.unlocked, state.level + 1);
  }
  saveProgress(state);
  if (state.level === SCENES.length - 1) {
    if (state.score > state.progress.bestCampaign) {
      state.progress.bestCampaign = state.score;
      saveProgress(state);
    }
    state.screen = 'victory';
    sfx.playVictory();
  } else {
    state.screen = 'clear';
    sfx.playPageClear(state.stars);
  }
}

function gameOver(state, reason) {
  state.screen = 'over';
  setMessage(state, reason, 'bad');
  sfx.playGameOver();
}

/**
 * A tap at panel-local (x, y) on either twin. Returns what happened:
 * 'found', 'already', 'wrong' or 'ignored'.
 */
export function tapAt(state, x, y, side) {
  if (state.screen !== 'playing') return 'ignored';
  const scene = sceneOf(state);
  // Nearest registered difference within its generous radius wins.
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d <= Math.max(diff.r, 27) && d < bestDist) {
      best = diff;
      bestDist = d;
    }
  }
  if (best && state.found.has(best.id)) {
    setMessage(state, 'Already marked — that one is in the atlas.');
    sfx.playAlreadyFound();
    return 'already';
  }
  if (best) {
    state.found.add(best.id);
    state.foundOrder.push(best.id);
    const points = RULES.findBasePoints + RULES.streakStepPoints * state.streak;
    addScore(state, points);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastFindAt = state.now;
    if (state.hintTarget === best.id) state.hintTarget = null;
    sfx.playFind(state.streak - 1);
    if (remaining(state) === 0) {
      setMessage(state, `Found: ${best.label}. Page complete!`, 'good');
      clearLevel(state);
    } else {
      setMessage(state, `Found: ${best.label}. +${points}`, 'good');
    }
    return 'found';
  }
  // Wrong tap: a heart, five seconds and fifty points.
  state.hearts -= 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft + RULES.wrongTapSeconds);
  addScore(state, RULES.wrongTapPoints);
  state.lastWrongAt = state.now;
  state.wrongMarks.push({ x, y, side, at: state.now });
  sfx.playWrong();
  if (state.hearts <= 0) {
    gameOver(state, 'Three wrong taps — the page closes. The missed differences are ringed in red.');
  } else if (state.timeLeft <= 0) {
    gameOver(state, 'Out of time — the page closes. The missed differences are ringed in red.');
  } else {
    setMessage(state, `Not a difference. −50 pts, −5s, ${state.hearts} ${state.hearts === 1 ? 'heart' : 'hearts'} left.`, 'bad');
  }
  return 'wrong';
}

/** Spend a hint: ring one unfound difference for a few seconds. */
export function useHint(state) {
  if (state.screen !== 'playing') return false;
  if (state.hints <= 0) {
    setMessage(state, 'No hints left on this page.', 'bad');
    return false;
  }
  const unfound = sceneOf(state).diffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return false;
  // Ring the difference nearest the middle of the hunt so far, which reads
  // as help rather than a giveaway of the hardest spot.
  const target = unfound[Math.floor(unfound.length / 2)];
  state.hints -= 1;
  state.hintTarget = target.id;
  state.hintUntil = state.now + RULES.hintRingSeconds;
  addScore(state, RULES.hintPoints);
  setMessage(state, `Hint: watch the pulsing ring. −75 pts, ${state.hints} left.`);
  sfx.playHint();
  return true;
}

export function togglePause(state) {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    sfx.playClick();
    return true;
  }
  if (state.screen === 'paused') {
    state.screen = 'playing';
    sfx.playClick();
    return true;
  }
  return false;
}

/** Advance timers. `dt` is seconds since the last frame. */
export function update(state, dt) {
  state.now += dt;
  if (state.screen !== 'playing' || state.shotMode) return;
  const before = Math.ceil(state.timeLeft);
  state.timeLeft -= dt;
  const after = Math.ceil(state.timeLeft);
  if (after !== before && after <= 10 && after > 0) sfx.playTick();
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    gameOver(state, 'Out of time — the page closes. The missed differences are ringed in red.');
  }
}

export function gradeOf(state) {
  return gradeForScore(state.score);
}
