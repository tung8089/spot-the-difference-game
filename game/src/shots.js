// Screenshot staging: ?shot=cover|title|reef|victory freezes a composed
// moment of the real game so the maker's screenshots are honest renders —
// same painters, same HUD, same markers, with the clock held still.
//
//   cover   the Night Market mid-hunt, three finds marked, four to go
//   title   the title screen with its twin preview plates
//   reef    the Coral Reef with finds marked and a hint ring pulsing
//   victory the completed atlas and its grade

import { SCENES } from './scenes.js';

function stageFinds(state, level, count) {
  state.level = level;
  state.screen = 'playing';
  state.found = new Set();
  state.foundOrder = [];
  for (let i = 0; i < count; i++) {
    const diff = SCENES[level].diffs[i];
    state.found.add(diff.id);
    state.foundOrder.push(diff.id);
  }
}

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  state.shotMode = true;
  state.now = 2.4;
  state.lastFindAt = -10;
  state.lastWrongAt = -10;
  if (shot === 'title') {
    state.screen = 'title';
    state.progress.unlocked = Math.max(state.progress.unlocked, 3);
    state.progress.best = { harbor: 1240, market: 1310, alpine: 1490 };
    state.progress.bestCampaign = 6420;
  } else if (shot === 'cover') {
    stageFinds(state, 1, 3);
    state.hearts = 3;
    state.hints = 2;
    state.streak = 3;
    state.levelScore = 475;
    state.score = 1240;
    state.timeLeft = 74;
    state.message = 'Found: one lantern turned jade green. +150';
    state.messageKind = 'good';
  } else if (shot === 'reef') {
    stageFinds(state, 3, 4);
    state.hearts = 2;
    state.hints = 2;
    state.streak = 2;
    state.levelScore = 550;
    state.score = 4020;
    state.timeLeft = 88;
    state.hintTarget = SCENES[3].diffs[6].id;
    state.hintUntil = state.now + 60;
    state.message = 'Hint: watch the pulsing ring. −75 pts, 2 left.';
    state.messageKind = 'info';
  } else if (shot === 'victory') {
    state.level = SCENES.length - 1;
    state.screen = 'victory';
    state.score = 8460;
    state.totalStars = 16;
    state.progress.bestCampaign = 8460;
  } else {
    state.shotMode = false;
    return false;
  }
  return true;
}
