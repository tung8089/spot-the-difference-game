// Rendering: the atlas frame, HUD, markers and every screen.
//
// Buttons are drawn here and registered into `buttons` each frame with an
// id; input.js hit-tests that list and dispatches the id. Keeping the
// registry rebuilt per frame means a button can never outlive its screen.

import {
  VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y, panelRect,
  INK, INK_SOFT, PAPER, GOLD, GOLD_DEEP, MINT, MINT_DEEP, CORAL, SKY_DEEP, RULES,
} from './config.js';
import { circ, ell, rr, poly, strokeLine, glow, heart, star5, sparkle } from './art.js';
import { SCENES, TOTAL_DIFFS, paintPanel, paintPreview, parchmentPlate } from './scenes.js';
import { sceneOf, remaining, gradeOf } from './rules.js';
import { isMuted } from './audio.js';
import { scatter } from './random.js';

export const buttons = [];

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, sans-serif';
const BG_STARS = scatter(9901, 90, 0, 0, VIEW_W, VIEW_H);

export function text(ctx, str, x, y, size, color, align = 'center', weight = '700', family = SANS) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawButton(ctx, id, x, y, w, h, label, opts = {}) {
  const { fill = GOLD, ink = INK, size = 21, disabled = false, sub = null } = opts;
  buttons.push({ id, x, y, w, h, disabled });
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, h / 2, fill);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.beginPath();
  ctx.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, h / 2 - 2.5);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,250,230,0.65)';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 10 : 0), size, ink);
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 16, 13.5, ink, 'center', '600');
  ctx.restore();
}

function atlasBackground(ctx, t) {
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2 - 60, 120, VIEW_W / 2, VIEW_H / 2, 820);
  g.addColorStop(0, '#1d3352');
  g.addColorStop(0.6, '#14263f');
  g.addColorStop(1, SKY_DEEP);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint contour rings, as on a surveyor's chart.
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(VIEW_W / 2, VIEW_H / 2, 150 + i * 105, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(160,195,230,${0.10 - i * 0.011})`;
    ctx.stroke();
  }
  for (const s of BG_STARS) {
    circ(ctx, s.x, s.y, 0.8 + s.u * 1.4, `rgba(240,246,255,${0.16 + 0.3 * Math.abs(Math.sin(t * 0.8 + s.v * 9))})`);
  }
}

function compassRose(ctx, x, y, r, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.24) * 0.05);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? r : r * 0.58;
    poly(ctx, [
      [Math.cos(a - 0.16) * r * 0.22, Math.sin(a - 0.16) * r * 0.22],
      [Math.cos(a) * len, Math.sin(a) * len],
      [Math.cos(a + 0.16) * r * 0.22, Math.sin(a + 0.16) * r * 0.22],
    ], i % 2 === 0 ? GOLD : '#8fa8c4');
  }
  circ(ctx, 0, 0, r * 0.2, PAPER);
  circ(ctx, 0, 0, r * 0.1, GOLD_DEEP);
  ctx.restore();
}

function markerRing(ctx, x, y, r, number, pop) {
  const rr2 = r * pop;
  glow(ctx, x, y, rr2 + 16, 'rgba(63,224,176,0.35)');
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = MINT;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, rr2 - 5.5, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();
  // Numbered badge at the ring's shoulder.
  const bx = x + rr2 * 0.72;
  const by = y - rr2 * 0.72;
  circ(ctx, bx, by, 13.5, MINT_DEEP);
  ctx.beginPath();
  ctx.arc(bx, by, 13.5, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#eafff6';
  ctx.stroke();
  text(ctx, String(number), bx, by + 0.5, 15, '#ffffff');
}

function drawMarkers(ctx, state) {
  const scene = sceneOf(state);
  const byId = new Map(scene.diffs.map((d) => [d.id, d]));
  state.foundOrder.forEach((id, i) => {
    const diff = byId.get(id);
    const isLast = i === state.foundOrder.length - 1;
    const age = state.now - state.lastFindAt;
    const pop = isLast && age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
    for (const side of ['left', 'right']) {
      const rect = panelRect(side);
      markerRing(ctx, rect.x + diff.x, rect.y + diff.y, Math.max(24, diff.r * 0.82), i + 1, pop);
    }
  });
  // Hint ring pulsing on both twins.
  if (state.hintTarget && state.now < state.hintUntil) {
    const diff = byId.get(state.hintTarget);
    if (diff && !state.found.has(diff.id)) {
      const pulse = 1 + Math.sin(state.now * 7) * 0.16;
      for (const side of ['left', 'right']) {
        const rect = panelRect(side);
        const x = rect.x + diff.x;
        const y = rect.y + diff.y;
        glow(ctx, x, y, 58 * pulse, 'rgba(255,209,102,0.4)');
        ctx.beginPath();
        ctx.arc(x, y, 40 * pulse, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 7]);
        ctx.strokeStyle = '#ffd166';
        ctx.stroke();
        ctx.setLineDash([]);
        sparkle(ctx, x, y - 46 * pulse, 9, '#ffd166', state.now * 2);
      }
    }
  }
  // Fading red crosses where wrong taps landed.
  for (const mark of state.wrongMarks) {
    const age = state.now - mark.at;
    if (age > 1) continue;
    const rect = panelRect(mark.side);
    const x = rect.x + mark.x;
    const y = rect.y + mark.y;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    strokeLine(ctx, x - 13, y - 13, x + 13, y + 13, 5.5, CORAL);
    strokeLine(ctx, x + 13, y - 13, x - 13, y + 13, 5.5, CORAL);
    ctx.restore();
  }
  // On the game-over page, missed differences are ringed in dashed red.
  if (state.screen === 'over') {
    scene.diffs.forEach((diff) => {
      if (state.found.has(diff.id)) return;
      for (const side of ['left', 'right']) {
        const rect = panelRect(side);
        const x = rect.x + diff.x;
        const y = rect.y + diff.y;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(24, diff.r * 0.82), 0, Math.PI * 2);
        ctx.lineWidth = 3.6;
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = CORAL;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }
}

function drawReticles(ctx, state, view) {
  if (state.screen !== 'playing') return;
  if (view.hover) {
    for (const side of ['left', 'right']) {
      const rect = panelRect(side);
      const x = rect.x + view.hover.x;
      const y = rect.y + view.hover.y;
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = side === view.hover.side ? 'rgba(255,255,255,0.95)' : 'rgba(255,209,102,0.9)';
      ctx.stroke();
      circ(ctx, x, y, 2.4, side === view.hover.side ? '#ffffff' : '#ffd166');
      for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
        strokeLine(ctx, x + dx * 0.72, y + dy * 0.72, x + dx, y + dy, 2.2,
          side === view.hover.side ? 'rgba(255,255,255,0.9)' : 'rgba(255,209,102,0.85)');
      }
    }
  }
  if (view.reticleActive) {
    const rect = panelRect(view.reticle.side);
    const x = rect.x + view.reticle.x;
    const y = rect.y + view.reticle.y;
    const other = panelRect(view.reticle.side === 'left' ? 'right' : 'left');
    for (const [cx, main] of [[x, true], [other.x + view.reticle.x, false]]) {
      ctx.save();
      ctx.strokeStyle = main ? GOLD : 'rgba(255,209,102,0.55)';
      ctx.lineWidth = main ? 3.4 : 2.2;
      const s = 21;
      const c = 9;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * s, y + sy * (s - c));
        ctx.lineTo(cx + sx * s, y + sy * s);
        ctx.lineTo(cx + sx * (s - c), y + sy * s);
        ctx.stroke();
      }
      ctx.restore();
    }
    circ(ctx, x, y, 2.6, GOLD);
  }
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(ctx, state) {
  const scene = sceneOf(state);
  const left = remaining(state);
  // Page title, left.
  text(ctx, scene.title.toUpperCase(), 36, 44, 30, PAPER, 'left', '700', SERIF);
  text(ctx, scene.subtitle, 37, 76, 16.5, '#a9c2dc', 'left', '600');
  text(ctx, `Page ${state.level + 1} of ${SCENES.length}`, 37, 104, 15, GOLD, 'left', '700');

  // The counter: the heart of the hunt, impossible to miss.
  const counterPulse = state.now - state.lastFindAt < 0.4
    ? 1 + Math.sin(((state.now - state.lastFindAt) / 0.4) * Math.PI) * 0.09 : 1;
  ctx.save();
  ctx.translate(VIEW_W / 2, 52);
  ctx.scale(counterPulse, counterPulse);
  text(ctx, `${left} TO GO`, 0, 0, 56, left === 0 ? MINT : GOLD, 'center', '800');
  ctx.restore();
  // Found pips under the counter.
  const total = scene.diffs.length;
  const pipGap = 25;
  const pipStart = VIEW_W / 2 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const px = pipStart + i * pipGap;
    if (i < state.found.size) {
      circ(ctx, px, 96, 8.5, MINT);
      text(ctx, '✓', px, 96.5, 11, '#0b3d2c');
    } else {
      ctx.beginPath();
      ctx.arc(px, 96, 8.5, 0, Math.PI * 2);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(246,236,215,0.65)';
      ctx.stroke();
    }
  }

  // Score, streak, hearts — right side.
  const displayScore = state.score + state.levelScore;
  text(ctx, `SCORE ${displayScore.toLocaleString('en-US')}`, VIEW_W - 36, 40, 27, PAPER, 'right', '800');
  if (state.streak >= 2) {
    text(ctx, `STREAK ×${state.streak}  (+${RULES.findBasePoints + RULES.streakStepPoints * state.streak} next)`,
      VIEW_W - 36, 70, 16, '#ffd166', 'right', '700');
  } else {
    text(ctx, `BEST ${Math.max(state.progress.best[scene.id] || 0, state.levelScore).toLocaleString('en-US')}`,
      VIEW_W - 36, 70, 16, '#a9c2dc', 'right', '600');
  }
  for (let i = 0; i < RULES.heartsPerPage; i++) {
    const hx = VIEW_W - 52 - i * 38;
    const alive = i < state.hearts;
    const shake = !alive && i === state.hearts && state.now - state.lastWrongAt < 0.5
      ? Math.sin(state.now * 40) * 2.4 : 0;
    heart(ctx, hx + shake, 104, 1.25, alive ? CORAL : 'rgba(150,165,185,0.35)');
    if (alive) ell(ctx, hx - 5, 98, 4, 2.6, 'rgba(255,255,255,0.55)', -0.6);
  }

  // Timer bar across the top of the plates.
  const frac = Math.max(0, state.timeLeft / scene.time);
  const low = state.timeLeft <= RULES.lowTimeSeconds && state.screen === 'playing';
  const barX = 36;
  const barW = VIEW_W - 72;
  rr(ctx, barX, 126, barW, 13, 6.5, 'rgba(246,236,215,0.16)');
  const barColor = low ? (Math.sin(state.now * 9) > 0 ? CORAL : '#ffb0a6') : frac > 0.35 ? MINT : GOLD;
  if (frac > 0) rr(ctx, barX, 126, Math.max(13, barW * frac), 13, 6.5, barColor);
  const timeLabel = formatTime(state.timeLeft);
  ctx.save();
  const pulse = low ? 1 + Math.abs(Math.sin(state.now * 6)) * 0.12 : 1;
  ctx.translate(VIEW_W / 2, 132.5);
  ctx.scale(pulse, pulse);
  rr(ctx, -42, -13, 84, 26, 13, low ? '#b23a2e' : INK);
  ctx.beginPath();
  ctx.roundRect(-42, -13, 84, 26, 13);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,246,220,0.7)';
  ctx.stroke();
  text(ctx, timeLabel, 0, 0.5, 19, '#ffffff', 'center', '800');
  ctx.restore();
}

function drawMessageBar(ctx, state) {
  const y = PANEL_Y + PANEL_H + 16;
  rr(ctx, 32, y, VIEW_W - 64, 62, 14, 'rgba(246,236,215,0.97)');
  ctx.beginPath();
  ctx.roundRect(32, y, VIEW_W - 64, 62, 14);
  ctx.lineWidth = 2;
  ctx.strokeStyle = GOLD_DEEP;
  ctx.stroke();
  const color = state.messageKind === 'good' ? MINT_DEEP
    : state.messageKind === 'bad' ? '#b23a2e' : INK_SOFT;
  text(ctx, state.message, 58, y + 31, 21.5, color, 'left', '700', SERIF);
  // Hint / pause / mute controls ride the right end of the bar.
  drawButton(ctx, 'hint', VIEW_W - 432, y + 9, 168, 44,
    `Hint × ${state.hints}`, { fill: state.hints > 0 ? '#ffd166' : '#cbbd9d', size: 19 });
  drawButton(ctx, 'pause', VIEW_W - 248, y + 9, 104, 44, 'Pause', { fill: PAPER, size: 19 });
  drawButton(ctx, 'mute', VIEW_W - 128, y + 9, 72, 44, isMuted() ? 'Muted' : 'Sound',
    { fill: PAPER, size: 16.5 });
}

function drawPlay(ctx, state, view, t) {
  const scene = sceneOf(state);
  // Centre spine with compass rose between the twins.
  compassRose(ctx, VIEW_W / 2, PANEL_Y + PANEL_H / 2, 21, t);
  text(ctx, 'TWIN', VIEW_W / 2, PANEL_Y + 26, 11, 'rgba(246,236,215,0.75)');
  text(ctx, 'ATLAS', VIEW_W / 2, PANEL_Y + PANEL_H - 24, 11, 'rgba(246,236,215,0.75)');
  for (const side of ['left', 'right']) {
    const rect = panelRect(side);
    paintPanel(ctx, scene, side, rect.x, rect.y, t);
  }
  drawMarkers(ctx, state);
  drawReticles(ctx, state, view);
  drawHud(ctx, state);
  drawMessageBar(ctx, state);
}

function dim(ctx, alpha = 0.62) {
  ctx.fillStyle = `rgba(10,18,32,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitle(ctx, state, t) {
  text(ctx, 'THE TWIN ATLAS', VIEW_W / 2, 66, 64, PAPER, 'center', '700', SERIF);
  text(ctx, 'Six twin pictures · fifty-three differences · one sharp eye',
    VIEW_W / 2, 112, 20, '#c9d9ec', 'center', '600', SERIF);
  sparkle(ctx, 268, 62, 11, GOLD, t * 0.7);
  sparkle(ctx, 1012, 62, 11, GOLD, -t * 0.7);

  // Twin preview plates of the Night Market with sample markers.
  const market = SCENES[1];
  const pw = 392;
  const ph = Math.round((pw / PANEL_W) * PANEL_H);
  const py = 138;
  paintPreview(ctx, market, 'left', 118, py, pw, ph, t);
  paintPreview(ctx, market, 'right', VIEW_W - 118 - pw, py, pw, ph, t);
  const sample = [market.diffs[2], market.diffs[4], market.diffs[6]];
  sample.forEach((diff, i) => {
    for (const ox of [118, VIEW_W - 118 - pw]) {
      markerRing(ctx, ox + (diff.x / PANEL_W) * pw, py + (diff.y / PANEL_H) * ph, 21, i + 1, 1);
    }
  });
  compassRose(ctx, VIEW_W / 2, py + ph / 2, 34, t);
  text(ctx, '4 TO GO', VIEW_W / 2, py + ph / 2 + 62, 27, GOLD, 'center', '800');

  // Page chips: unlocked pages can be opened directly.
  const chipW = 176;
  const chipGap = 14;
  const chipsX = VIEW_W / 2 - (SCENES.length * chipW + (SCENES.length - 1) * chipGap) / 2;
  SCENES.forEach((scene, i) => {
    const x = chipsX + i * (chipW + chipGap);
    const unlocked = i <= state.progress.unlocked;
    const best = state.progress.best[scene.id];
    drawButton(ctx, `level:${i}`, x, 470, chipW, 64,
      unlocked ? `${['I', 'II', 'III', 'IV', 'V', 'VI'][i]} · ${scene.title.split(' ').slice(-1)[0]}` : 'Locked',
      {
        fill: unlocked ? PAPER : '#93a5ba',
        size: 17.5,
        disabled: !unlocked,
        sub: unlocked ? `${scene.diffs.length} diffs${best ? ` · best ${best.toLocaleString('en-US')}` : ''}` : 'clear the page before',
      });
  });

  drawButton(ctx, 'play', VIEW_W / 2 - 190, 556, 380, 66, '▶  Open the Atlas', { size: 27 });
  drawButton(ctx, 'help', VIEW_W / 2 + 212, 556, 196, 66, 'How to Play', { fill: PAPER, size: 21 });
  drawButton(ctx, 'mute', VIEW_W / 2 - 408, 556, 196, 66, isMuted() ? 'Muted' : 'Sound', { fill: PAPER, size: 21 });
  const bestLine = state.progress.bestCampaign > 0
    ? `Best campaign ${state.progress.bestCampaign.toLocaleString('en-US')} · `
    : '';
  text(ctx, `${bestLine}Click either picture · Arrows + Enter · H hint · P pause · M mute`,
    VIEW_W / 2, 662, 17, '#a9c2dc', 'center', '600');
}

function drawHelp(ctx, state) {
  dim(ctx, 0.55);
  const x = 290;
  const y = 84;
  const w = 700;
  const h = 552;
  parchmentPlate(ctx, x, y, w, h);
  text(ctx, 'How to Play', VIEW_W / 2, y + 52, 40, INK, 'center', '700', SERIF);
  const lines = [
    ['The hunt', 'Each page shows two near-identical pictures. Find every'],
    ['', 'difference before the clock runs out.'],
    ['Marking', 'Click or tap EITHER picture. A numbered mint ring marks'],
    ['', 'the find on both twins, and the counter drops.'],
    ['Scoring', '+100 per find, +25 more for each step of your streak.'],
    ['', 'Leftover seconds pay +5 each when the page clears.'],
    ['Wrong taps', '−50 points, −5 seconds and one of your 3 hearts.'],
    ['', 'Lose all three and the page closes.'],
    ['Hints', '3 per page (H). A gold ring pulses on a difference'],
    ['', 'still hiding — for −75 points.'],
    ['Keyboard', 'Arrows or WASD move the gold reticle, Enter or Space'],
    ['', 'marks it. P or Esc pauses, M mutes.'],
    ['The atlas', `Six pages, ${TOTAL_DIFFS} differences, rising difficulty.`],
    ['', 'Clear a page to unlock the next; finish all six to earn'],
    ['', 'your cartographer’s grade.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 108 + i * 27.5;
    if (head) text(ctx, head, x + 52, ly, 18.5, GOLD_DEEP, 'left', '800');
    text(ctx, body, x + 196, ly, 18.5, INK_SOFT, 'left', '600');
  });
  drawButton(ctx, 'back', VIEW_W / 2 - 110, y + h - 76, 220, 54, 'Back', { size: 22 });
}

function statLine(ctx, label, value, x, y, w) {
  text(ctx, label, x, y, 19, INK_SOFT, 'left', '600');
  text(ctx, value, x + w, y, 19, INK, 'right', '800');
}

function drawPaused(ctx, state) {
  dim(ctx, 0.6);
  const x = 440;
  const y = 196;
  const w = 400;
  const h = 330;
  parchmentPlate(ctx, x, y, w, h);
  text(ctx, 'Paused', VIEW_W / 2, y + 56, 42, INK, 'center', '700', SERIF);
  text(ctx, `${sceneOf(state).title} · ${remaining(state)} still hiding`,
    VIEW_W / 2, y + 102, 18, INK_SOFT, 'center', '600');
  drawButton(ctx, 'resume', VIEW_W / 2 - 130, y + 132, 260, 56, 'Resume', { size: 23 });
  drawButton(ctx, 'restart', VIEW_W / 2 - 130, y + 200, 260, 52, 'Restart Page', { fill: PAPER, size: 20 });
  drawButton(ctx, 'title', VIEW_W / 2 - 130, y + 262, 260, 52, 'Title Screen', { fill: PAPER, size: 20 });
}

function drawClear(ctx, state, t) {
  dim(ctx, 0.45);
  const x = 390;
  const y = 150;
  const w = 500;
  const h = 420;
  parchmentPlate(ctx, x, y, w, h);
  text(ctx, 'Page Complete!', VIEW_W / 2, y + 54, 42, INK, 'center', '700', SERIF);
  text(ctx, sceneOf(state).title, VIEW_W / 2, y + 96, 20, GOLD_DEEP, 'center', '700', SERIF);
  for (let i = 0; i < 3; i++) {
    const sx = VIEW_W / 2 + (i - 1) * 84;
    const earned = i < state.stars;
    const pop = earned ? 1 + Math.max(0, Math.sin(t * 3 + i)) * 0.06 : 1;
    star5(ctx, sx, y + 152, 34 * pop, earned ? GOLD : '#d8cba8');
    if (earned) sparkle(ctx, sx + 26, y + 128, 8, GOLD, t * 2 + i);
  }
  const sx = x + 76;
  const sw = w - 152;
  statLine(ctx, 'Differences found', `${sceneOf(state).diffs.length} / ${sceneOf(state).diffs.length}`, sx, y + 212, sw);
  statLine(ctx, 'Time bonus', `+${state.timeBonus.toLocaleString('en-US')}`, sx, y + 244, sw);
  statLine(ctx, 'Best streak', `×${state.bestStreak}`, sx, y + 276, sw);
  statLine(ctx, 'Page score', state.levelScore.toLocaleString('en-US'), sx, y + 308, sw);
  statLine(ctx, 'Campaign score', state.score.toLocaleString('en-US'), sx, y + 340, sw);
  drawButton(ctx, 'next', VIEW_W / 2 - 150, y + h - 72, 300, 56,
    `Next: ${SCENES[state.level + 1].title}`, { size: 21 });
}

function drawOver(ctx, state) {
  const scene = sceneOf(state);
  const missed = remaining(state);
  const x = 370;
  const y = 486;
  const w = 540;
  const h = 204;
  parchmentPlate(ctx, x, y, w, h);
  text(ctx, 'The Page Closes', VIEW_W / 2, y + 40, 34, INK, 'center', '700', SERIF);
  text(ctx, `${missed} difference${missed === 1 ? '' : 's'} still hiding — ringed in red above.`,
    VIEW_W / 2, y + 80, 18.5, INK_SOFT, 'center', '600');
  text(ctx, `Found ${state.found.size} of ${scene.diffs.length} · page score ${state.levelScore.toLocaleString('en-US')}`,
    VIEW_W / 2, y + 108, 18.5, INK_SOFT, 'center', '600');
  drawButton(ctx, 'retry', VIEW_W / 2 - 216, y + 132, 204, 52, 'Try Again', { size: 21 });
  drawButton(ctx, 'title', VIEW_W / 2 + 12, y + 132, 204, 52, 'Title Screen', { fill: PAPER, size: 21 });
}

function drawVictory(ctx, state, t) {
  text(ctx, 'THE ATLAS IS COMPLETE', VIEW_W / 2, 74, 52, PAPER, 'center', '700', SERIF);
  text(ctx, `All ${TOTAL_DIFFS} differences found across six twin pages`,
    VIEW_W / 2, 118, 20, '#c9d9ec', 'center', '600', SERIF);
  // Festival twins as the victory plate.
  const festival = SCENES[5];
  const pw = 330;
  const ph = Math.round((pw / PANEL_W) * PANEL_H);
  paintPreview(ctx, festival, 'left', 108, 150, pw, ph, t);
  paintPreview(ctx, festival, 'right', VIEW_W - 108 - pw, 150, pw, ph, t);
   [0, 2, 5, 7, 9].map((i) => festival.diffs[i]).forEach((diff, i) => {
    for (const ox of [108, VIEW_W - 108 - pw]) {
      markerRing(ctx, ox + (diff.x / PANEL_W) * pw, 150 + (diff.y / PANEL_H) * ph, 18, i + 1, 1);
    }
  });
  // Confetti sparkles.
  for (let i = 0; i < 26; i++) {
    const sx = 60 + ((i * 173) % 1160);
    const sy = 140 + ((i * 97 + Math.floor(t * 30)) % 420);
    sparkle(ctx, sx, sy, 6 + (i % 3) * 2.4, ['#ffd166', '#7ae0c3', '#ff8a7a'][i % 3], t * 2 + i);
  }
  const x = 430;
  const y = 168;
  const w = 420;
  const h = 300;
  parchmentPlate(ctx, x, y, w, h);
  text(ctx, 'Your Grade', VIEW_W / 2, y + 44, 20, GOLD_DEEP, 'center', '800');
  // Wrap the grade title by hand: it is long and proud.
  const grade = gradeOf(state);
  const words = grade.split(' ');
  const mid = Math.ceil(words.length / 2);
  text(ctx, words.slice(0, mid).join(' '), VIEW_W / 2, y + 88, 33, INK, 'center', '700', SERIF);
  text(ctx, words.slice(mid).join(' '), VIEW_W / 2, y + 126, 33, INK, 'center', '700', SERIF);
  for (let i = 0; i < 3; i++) {
    star5(ctx, VIEW_W / 2 + (i - 1) * 62, y + 172, 24, i < Math.round(state.totalStars / 6) ? GOLD : '#d8cba8');
  }
  statLine(ctx, 'Campaign score', state.score.toLocaleString('en-US'), x + 56, y + 216, w - 112);
  statLine(ctx, 'Stars earned', `${state.totalStars} / 18`, x + 56, y + 244, w - 112);
  statLine(ctx, 'Best campaign', Math.max(state.progress.bestCampaign, state.score).toLocaleString('en-US'),
    x + 56, y + 272, w - 112);
  drawButton(ctx, 'play', VIEW_W / 2 - 300, 540, 280, 62, '↻  Play Again', { size: 24 });
  drawButton(ctx, 'title', VIEW_W / 2 + 20, 540, 280, 62, 'Title Screen', { fill: PAPER, size: 24 });
  text(ctx, 'The twins rest — until the next printing.', VIEW_W / 2, 650, 17, '#a9c2dc', 'center', '600', SERIF);
}

/** Draw the whole frame for the current screen. */
export function render(ctx, state, view) {
  buttons.length = 0;
  const t = state.shotMode ? 2.4 : state.now;
  atlasBackground(ctx, t);
  switch (state.screen) {
    case 'title':
      drawTitle(ctx, state, t);
      break;
    case 'help':
      if (state.helpReturn === 'playing' || state.helpReturn === 'paused') drawPlay(ctx, state, view, t);
      else drawTitle(ctx, state, t);
      drawHelp(ctx, state);
      break;
    case 'victory':
      drawVictory(ctx, state, t);
      break;
    default:
      drawPlay(ctx, state, view, t);
      if (state.screen === 'paused') drawPaused(ctx, state);
      else if (state.screen === 'clear') drawClear(ctx, state, t);
      else if (state.screen === 'over') drawOver(ctx, state);
  }
}
