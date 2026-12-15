// Page IV — The Coral Reef. Ten differences under the surface: a chest
// opened, a pearl taken, a turtle's spots, one odd fish, a jellyfish's
// colour, a starfish, a bubble column, extra coral, a crab and a stripe.

import { circ, ell, rr, poly, strokeLine, glow, fish, starfish, coralBranch, seaweed, sparkle } from './art.js';
import { scatter } from './random.js';

const PLANKTON = scatter(4401, 60, 6, 6, 572, 400);
const SAND_DOTS = scatter(4402, 36, 8, 404, 568, 42);
const SCHOOL = scatter(4403, 9, 60, 96, 240, 90);

function bubble(ctx, x, y, r) {
  circ(ctx, x, y, r, 'rgba(200,235,255,0.20)');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(220,245,255,0.75)';
  ctx.stroke();
  circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
}

export const reefScene = {
  id: 'reef',
  title: 'The Coral Reef',
  subtitle: 'Page IV · ten secrets in the blue',
  time: 140,
  diffs: [
    { id: 'chest', x: 300, y: 388, r: 36, label: 'the treasure chest was opened' },
    { id: 'pearl', x: 470, y: 400, r: 30, label: 'the clam gave up its pearl' },
    { id: 'turtle', x: 150, y: 238, r: 36, label: 'the turtle grew new spots' },
    { id: 'fish', x: 196, y: 128, r: 30, label: 'one fish in the school changed colour' },
    { id: 'jelly', x: 500, y: 118, r: 34, label: 'the jellyfish blushed pink' },
    { id: 'starfish', x: 110, y: 406, r: 30, label: 'the starfish turned violet' },
    { id: 'bubbles', x: 382, y: 222, r: 32, label: 'a column of bubbles vanished' },
    { id: 'coral', x: 76, y: 322, r: 34, label: 'a new coral branch grew' },
    { id: 'crab', x: 528, y: 416, r: 28, label: 'a little crab scuttled in' },
    { id: 'stripe', x: 392, y: 300, r: 32, label: 'the angelfish lost its stripes' },
  ],
  paint(ctx, is, t) {
    // Sunlit water deepening downward.
    const water = ctx.createLinearGradient(0, 0, 0, 452);
    water.addColorStop(0, '#3d9db8');
    water.addColorStop(0.45, '#22779c');
    water.addColorStop(1, '#144a70');
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, 584, 452);
    // God rays slanting from the surface.
    for (let i = 0; i < 5; i++) {
      const rx = 40 + i * 118 + Math.sin(t * 0.4 + i) * 7;
      poly(ctx, [[rx, 0], [rx + 44, 0], [rx + 118, 452], [rx + 34, 452]], 'rgba(190,240,255,0.10)');
    }
    for (const p of PLANKTON) {
      circ(ctx, p.x + Math.sin(t * 0.6 + p.v * 9) * 4, p.y, 1 + p.u * 1.6, 'rgba(220,245,255,0.5)');
    }
    // Surface shimmer.
    for (let i = 0; i < 8; i++) {
      ell(ctx, 40 + i * 72 + Math.sin(t * 1.3 + i * 2) * 6, 12, 30, 5, 'rgba(230,250,255,0.4)');
    }

    // Sandy floor with ripples.
    poly(ctx, [[0, 452], [0, 408], [150, 394], [330, 404], [470, 392], [584, 404], [584, 452]], '#e6d3a3');
    for (const d of SAND_DOTS) ell(ctx, d.x, d.y, 12 + d.u * 14, 3.4, 'rgba(190,160,105,0.45)');

    // Rock outcrops left and right.
    poly(ctx, [[0, 452], [0, 300], [52, 282], [104, 322], [118, 452]], '#5d7d8c');
    poly(ctx, [[0, 380], [60, 352], [110, 392], [118, 452], [0, 452]], '#4c6a7a');
    poly(ctx, [[584, 452], [584, 292], [532, 276], [492, 330], [486, 452]], '#5d7d8c');
    poly(ctx, [[584, 386], [528, 356], [492, 398], [486, 452], [584, 452]], '#4c6a7a');

    // Corals and seaweed dressing the rocks.
    coralBranch(ctx, 44, 330, 1, '#ff8a7a');
    coralBranch(ctx, 96, 386, 0.8, '#c98fd9', -1);
    coralBranch(ctx, 540, 336, 0.95, '#ffb35e', -1);
    coralBranch(ctx, 500, 392, 0.7, '#ff8a7a');
    if (is('coral')) coralBranch(ctx, 76, 348, 0.85, '#5ed9c3');
    seaweed(ctx, 140, 420, 92, '#2f8f6e', Math.sin(t * 1.1) * 4);
    seaweed(ctx, 446, 424, 76, '#359e7a', Math.cos(t) * 4);
    seaweed(ctx, 566, 430, 64, '#2f8f6e', Math.sin(t * 0.9 + 2) * 4);
    // Anemone puffs.
    for (const [ax, ay, color] of [[70, 300, '#ff9ec4'], [524, 302, '#b79ced'], [210, 414, '#ff9ec4']]) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI - Math.PI;
        strokeLine(ctx, ax, ay, ax + Math.cos(a) * 15, ay + Math.sin(a) * 13 - 4, 3.6, color);
        circ(ctx, ax + Math.cos(a) * 15, ay + Math.sin(a) * 13 - 4, 3, color);
      }
    }

    // Fish school drifting upper-left; one member changes colour.
    SCHOOL.forEach((p, i) => {
      const fx = p.x + Math.sin(t * 0.8 + i) * 5;
      const fy = p.y + Math.cos(t * 1.1 + i * 1.7) * 3;
      fish(ctx, fx, fy, 0.62, '#f2c14e', '#e09a2e');
    });
    fish(ctx, 196 + Math.sin(t * 0.8) * 5, 128 + Math.cos(t * 1.1) * 3, 0.85,
      is('fish') ? '#e86a9e' : '#f2c14e', is('fish') ? '#c94f7e' : '#e09a2e');

    // The turtle cruising mid-water; extra shell spots in the twin.
    const tx = 150 + Math.sin(t * 0.5) * 6;
    const ty = 238 + Math.cos(t * 0.7) * 4;
    ell(ctx, tx - 38, ty + 16, 17, 8, '#5e9e7a', 0.6); // rear flipper
    ell(ctx, tx + 30, ty + 18, 19, 8.5, '#5e9e7a', -0.5 + Math.sin(t * 2) * 0.12);
    ell(ctx, tx, ty, 52, 34, '#6fae86');
    ell(ctx, tx, ty - 3, 44, 27, '#4c8a66');
    ell(ctx, tx, ty - 5, 30, 18, '#5e9e7a');
    circ(ctx, tx - 18, ty - 12, 7, '#3d7554');
    circ(ctx, tx + 14, ty - 14, 6, '#3d7554');
    circ(ctx, tx + 2, ty + 4, 6.5, '#3d7554');
    if (is('turtle')) {
      circ(ctx, tx - 30, ty + 2, 6, '#2f5e42');
      circ(ctx, tx + 28, ty - 2, 6, '#2f5e42');
      circ(ctx, tx - 4, ty - 18, 5.5, '#2f5e42');
    }
    circ(ctx, tx + 58, ty - 6, 12, '#6fae86'); // head
    circ(ctx, tx + 63, ty - 9, 2.4, '#10222e');
    ctx.beginPath();
    ctx.arc(tx + 62, ty - 1, 5, 0.2, 1.5);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#2f5e42';
    ctx.stroke();

    // Angelfish by the right rocks; its stripes vanish in the twin.
    const ax = 392 + Math.sin(t * 0.9 + 2) * 5;
    fish(ctx, ax, 300 + Math.cos(t * 1.2) * 4, 1.25, '#f6e7c8', '#e8b34b', true,
      is('stripe') ? null : '#33455c');

    // Jellyfish pulsing top-right; blushes pink in the twin.
    const jx = 500 + Math.sin(t * 0.6) * 5;
    const jy = 112 + Math.cos(t * 0.8) * 5;
    const jellyBody = is('jelly') ? 'rgba(255,150,190,0.85)' : 'rgba(150,210,255,0.8)';
    const jellyDeep = is('jelly') ? '#e86a9e' : '#6ab8e8';
    glow(ctx, jx, jy, 52, is('jelly') ? 'rgba(255,150,190,0.3)' : 'rgba(150,210,255,0.3)');
    ctx.beginPath();
    ctx.arc(jx, jy, 30, Math.PI, 0);
    ctx.quadraticCurveTo(jx + 18, jy + 12, jx, jy + 8);
    ctx.quadraticCurveTo(jx - 18, jy + 12, jx - 30, jy);
    ctx.closePath();
    ctx.fillStyle = jellyBody;
    ctx.fill();
    ell(ctx, jx - 9, jy - 16, 9, 13, 'rgba(255,255,255,0.45)');
    circ(ctx, jx + 10, jy - 8, 4, jellyDeep);
    circ(ctx, jx - 16, jy - 4, 3, jellyDeep);
    for (let i = 0; i < 6; i++) {
      const ox = -22 + i * 9;
      ctx.beginPath();
      ctx.moveTo(jx + ox, jy + 8);
      ctx.bezierCurveTo(
        jx + ox + Math.sin(t * 2 + i) * 6, jy + 30,
        jx + ox - Math.sin(t * 2 + i) * 6, jy + 48,
        jx + ox + Math.sin(t * 1.6 + i * 2) * 5, jy + 66,
      );
      ctx.lineWidth = 3;
      ctx.strokeStyle = jellyDeep;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Bubble column rising from a crack; gone in the twin.
    if (!is('bubbles')) {
      const rise = (t * 26) % 30;
      bubble(ctx, 382, 262 - rise * 0.4, 6);
      bubble(ctx, 374, 236 - rise * 0.5, 8);
      bubble(ctx, 390, 208 - rise * 0.6, 10);
      bubble(ctx, 380, 178 - rise * 0.7, 7);
      bubble(ctx, 392, 150 - rise * 0.8, 5);
    }
    // A second, permanent bubble stream by the left rock.
    bubble(ctx, 128, 300 - ((t * 20) % 24), 5);
    bubble(ctx, 120, 268 - ((t * 20) % 24), 7);
    bubble(ctx, 132, 238 - ((t * 20) % 24), 4.5);

    // Treasure chest on the sand; lid open and gold spilling in the twin.
    ell(ctx, 300, 428, 62, 9, 'rgba(140,110,60,0.4)');
    rr(ctx, 252, 382, 96, 44, 6, '#7a4a28');
    for (const bx of [268, 292, 316]) rr(ctx, bx, 382, 7, 44, 3, '#5b3418');
    if (is('chest')) {
      glow(ctx, 300, 376, 52, 'rgba(255,214,110,0.5)');
      for (const [gx, gy] of [[272, 378], [292, 370], [312, 372], [330, 380], [282, 384], [320, 384]]) {
        circ(ctx, gx, gy, 8, '#ffd166');
        circ(ctx, gx, gy, 5, '#f2b84b');
      }
      sparkle(ctx, 300, 356, 9, '#fff3c4', t * 0.8);
      ctx.save();
      ctx.translate(252, 382);
      ctx.rotate(-0.85);
      rr(ctx, 0, -26, 96, 28, 12, '#8a5a33');
      rr(ctx, 0, -8, 96, 8, 3, '#5b3418');
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(300, 384, 48, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#8a5a33';
      ctx.fill();
      rr(ctx, 252, 378, 96, 9, 4, '#5b3418');
      rr(ctx, 290, 380, 20, 24, 5, '#e8b34b');
      circ(ctx, 300, 390, 4.5, '#7a4a28');
    }

    // Clam with a pearl — or without, in the twin.
    ell(ctx, 470, 426, 44, 8, 'rgba(140,110,60,0.4)');
    ctx.beginPath();
    ctx.arc(470, 414, 36, Math.PI * 0.08, Math.PI * 0.92);
    ctx.closePath();
    ctx.fillStyle = '#c98fd9';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(470, 412, 36, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fillStyle = '#e3b3ec';
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.15 + i * 0.175);
      strokeLine(ctx, 470, 412, 470 + Math.cos(a) * 34, 412 + Math.sin(a) * 34, 2.4, 'rgba(120,70,150,0.5)');
    }
    ell(ctx, 470, 410, 26, 9, '#f6d9f2');
    if (!is('pearl')) {
      glow(ctx, 470, 398, 26, 'rgba(255,255,255,0.55)');
      circ(ctx, 470, 400, 10, '#ffffff');
      circ(ctx, 466, 396, 3.4, '#ffeef8');
    }

    // Starfish on the sand, violet in the twin.
    starfish(ctx, 110, 410, 24, is('starfish') ? '#9b6dd6' : '#ff9e5e', is('starfish') ? '#c9a8ec' : '#ffd0a0');

    // Little crab, present only in the twin.
    if (is('crab')) {
      const cx = 528;
      const cy = 420;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          strokeLine(ctx, cx + dir * 12, cy + 4, cx + dir * (24 + i * 3), cy + 12 - i * 5, 3.4, '#d95f4b');
        }
        circ(ctx, cx + dir * 20, cy - 10, 8, '#e86a5e');
        circ(ctx, cx + dir * 24, cy - 15, 5, '#f08a7a');
      }
      ell(ctx, cx, cy, 17, 12, '#e86a5e');
      strokeLine(ctx, cx - 6, cy - 10, cx - 7, cy - 18, 2.6, '#d95f4b');
      strokeLine(ctx, cx + 6, cy - 10, cx + 7, cy - 18, 2.6, '#d95f4b');
      circ(ctx, cx - 7, cy - 19, 3.4, '#10222e');
      circ(ctx, cx + 7, cy - 19, 3.4, '#10222e');
    }

    // Anchor half-buried, left of the chest.
    ctx.save();
    ctx.translate(196, 404);
    ctx.rotate(0.5);
    strokeLine(ctx, 0, -30, 0, 26, 6, '#44586a');
    circ(ctx, 0, -36, 7, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(0, -36, 7, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#44586a';
    ctx.stroke();
    strokeLine(ctx, -16, -18, 16, -18, 5, '#44586a');
    ctx.beginPath();
    ctx.arc(0, 8, 24, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 6;
    ctx.stroke();
    poly(ctx, [[-26, 16], [-14, 22], [-24, 30]], '#44586a');
    poly(ctx, [[26, 16], [14, 22], [24, 30]], '#44586a');
    ctx.restore();
  },
};
