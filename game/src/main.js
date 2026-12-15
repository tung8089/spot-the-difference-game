// Boot: size the canvas, run the frame loop, expose a small state probe.
//
// The probe (`window.__twinAtlas`) reports screen, score, hearts and the
// canvas-space centre of every difference on the current page. It exists so
// automated playtests can click real spots and verify real rules; it cannot
// change the game.

import { VIEW_W, VIEW_H, panelRect } from './config.js';
import { createState, update, sceneOf, remaining } from './rules.js';
import { render } from './render.js';
import { attachInput, createView } from './input.js';
import { applyShot } from './shots.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const state = createState();
const view = createView();
applyShot(state, new URLSearchParams(window.location.search));
attachInput(canvas, state, view);

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.1, Math.max(0, (stamp - lastStamp) / 1000));
  lastStamp = stamp;
  update(state, dt);
  render(ctx, state, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__twinAtlas = {
  totalDiffs: TOTAL_DIFFS,
  sceneDiffCounts: SCENES.map((s) => s.diffs.length),
  probe() {
    const scene = sceneOf(state);
    const left = panelRect('left');
    const right = panelRect('right');
    return {
      screen: state.screen,
      level: state.level,
      sceneId: scene.id,
      found: [...state.found],
      foundCount: state.found.size,
      remaining: remaining(state),
      hearts: state.hearts,
      hints: state.hints,
      hintTarget: state.hintTarget,
      streak: state.streak,
      score: state.score,
      levelScore: state.levelScore,
      timeLeft: state.timeLeft,
      stars: state.stars,
      totalStars: state.totalStars,
      unlocked: state.progress.unlocked,
      diffs: scene.diffs.map((d) => ({
        id: d.id,
        label: d.label,
        found: state.found.has(d.id),
        left: { x: left.x + d.x, y: left.y + d.y },
        right: { x: right.x + d.x, y: right.y + d.y },
      })),
    };
  },
};
