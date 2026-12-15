// The atlas itself: six pages in rising difficulty, and the panel painter
// that frames each twin picture.
//
// A scene is { id, title, subtitle, time, diffs, paint }. `paint(ctx, is, t)`
// draws one picture in panel coordinates; `is(diffId)` is false for the
// left twin and true for the right, and each painter branches on it only
// at its registered differences. That single rule is what keeps the twins
// identical everywhere else.

import { PANEL_W, PANEL_H, GOLD, GOLD_DEEP, INK } from './config.js';
import { rr } from './art.js';
import { harborScene } from './scene-harbor.js';
import { marketScene } from './scene-market.js';
import { alpineScene } from './scene-alpine.js';
import { reefScene } from './scene-reef.js';
import { gardenScene } from './scene-garden.js';
import { festivalScene } from './scene-festival.js';

export const SCENES = [harborScene, marketScene, alpineScene, reefScene, gardenScene, festivalScene];

export const TOTAL_DIFFS = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);

/**
 * Paint one twin of `scene` into the panel at (px, py).
 * `variant` is 'left' (the original) or 'right' (the altered twin).
 */
export function paintPanel(ctx, scene, variant, px, py, t) {
  const is = variant === 'right' ? () => true : () => false;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(px, py);
  scene.paint(ctx, is, t);
  ctx.restore();
  // Gilt frame with an inner keyline, like a plate in a printed atlas.
  ctx.beginPath();
  ctx.roundRect(px - 3, py - 3, PANEL_W + 6, PANEL_H + 6, 17);
  ctx.lineWidth = 5;
  ctx.strokeStyle = GOLD_DEEP;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(px + 3.5, py + 3.5, PANEL_W - 7, PANEL_H - 7, 11);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,246,220,0.55)';
  ctx.stroke();
}

/** Small framed preview of a scene, for the title screen's twin plates. */
export function paintPreview(ctx, scene, variant, x, y, w, h, t) {
  const is = variant === 'right' ? () => true : () => false;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / PANEL_W, h / PANEL_H);
  scene.paint(ctx, is, t);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, 14);
  ctx.lineWidth = 4;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 9);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(23,38,59,0.35)';
  ctx.stroke();
}

/** A parchment plate behind a screen's text. */
export function parchmentPlate(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 18, '#f6ecd7');
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x + 9, y + 9, w - 18, h - 18, 12);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(160,120,60,0.55)';
  ctx.stroke();
  ctx.fillStyle = INK;
}
