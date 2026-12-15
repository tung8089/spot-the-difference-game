// Page II — The Night Market. Seven differences among the lanterns:
// a flipped crescent, a vanished rooftop cat, a re-coloured lantern and
// awning, a missing jar, a changed sign and fruit that ripened differently.

import { circ, ell, rr, poly, strokeLine, glow, crescent, cat, lantern, festoon, star5, sparkle, windowPane } from './art.js';
import { scatter } from './random.js';

const STARS = scatter(2201, 70, 6, 6, 572, 170);
const COBBLES = scatter(2202, 40, 8, 404, 568, 42);

function stall(ctx, x, y, w, awningA, awningB, counter) {
  // Posts and counter.
  rr(ctx, x + 4, y - 96, 7, 96, 3, '#4a3423');
  rr(ctx, x + w - 11, y - 96, 7, 96, 3, '#4a3423');
  rr(ctx, x - 4, y - 44, w + 8, 44, 4, counter);
  rr(ctx, x - 8, y - 52, w + 16, 11, 4, '#8a5a33');
  // Striped awning with a scalloped edge.
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 12 + ((w + 24) / stripes) * i;
    poly(
      ctx,
      [[sx, y - 96], [sx + (w + 24) / stripes + 1, y - 96], [sx + (w + 24) / stripes - 3, y - 128], [sx + 4, y - 128]],
      i % 2 === 0 ? awningA : awningB,
    );
    ctx.beginPath();
    ctx.arc(sx + (w + 24) / stripes / 2, y - 96, (w + 24) / stripes / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.fill();
  }
  rr(ctx, x - 4, y - 133, w + 8, 7, 3, '#3c2a1c');
}

function fruitPile(ctx, x, y, colors) {
  const rows = [5, 4, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * 17;
      const fy = y - row * 13;
      circ(ctx, fx, fy, 8.6, colors[(i + row) % colors.length]);
      circ(ctx, fx - 2.6, fy - 3, 2.4, 'rgba(255,255,255,0.55)');
      strokeLine(ctx, fx, fy - 8, fx + 2, fy - 12, 1.8, '#4a6b35');
    }
  });
}

function jar(ctx, x, y, body, lid) {
  ell(ctx, x, y, 15, 19, body);
  rr(ctx, x - 8, y - 24, 16, 8, 3, lid);
  ell(ctx, x - 5, y - 6, 4, 9, 'rgba(255,255,255,0.35)');
  rr(ctx, x - 15, y + 3, 30, 5, 2, 'rgba(40,24,16,0.25)');
}

export const marketScene = {
  id: 'market',
  title: 'The Night Market',
  subtitle: 'Page II · lanterns over the lane',
  time: 120,
  diffs: [
    { id: 'moon', x: 512, y: 62, r: 34, label: 'the crescent moon turned around' },
    { id: 'cat', x: 150, y: 118, r: 32, label: 'the rooftop cat slipped away' },
    { id: 'lantern', x: 300, y: 152, r: 32, label: 'one lantern turned jade green' },
    { id: 'awning', x: 476, y: 286, r: 38, label: 'the striped awning changed its colours' },
    { id: 'jar', x: 184, y: 334, r: 30, label: 'a spice jar went missing' },
    { id: 'sign', x: 92, y: 200, r: 30, label: 'the shop sign swapped its emblem' },
    { id: 'fruit', x: 500, y: 338, r: 34, label: 'the oranges became apples' },
  ],
  paint(ctx, is, t) {
    // Night sky over the rooftops.
    const sky = ctx.createLinearGradient(0, 0, 0, 452);
    sky.addColorStop(0, '#131c38');
    sky.addColorStop(0.55, '#27335c');
    sky.addColorStop(1, '#3d3560');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 584, 452);
    for (const s of STARS) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + s.v * 12));
      circ(ctx, s.x, s.y, 0.9 + s.u * 1.5, `rgba(255,246,214,${tw})`);
    }
    // Crescent moon — horns reversed in the twin.
    glow(ctx, 512, 62, 62, 'rgba(255,240,190,0.35)');
    crescent(ctx, 512, 62, 27, '#ffeeb8', is('moon'), '#1a2447');
    sparkle(ctx, 452, 96, 7, '#ffe9a8', t * 0.5);
    sparkle(ctx, 64, 52, 6, '#ffe9a8', -t * 0.4);

    // Rooftop silhouettes with lit windows.
    poly(ctx, [[0, 210], [0, 150], [70, 118], [150, 142], [210, 128], [210, 210]], '#1d2748');
    poly(ctx, [[360, 210], [360, 140], [440, 112], [520, 138], [584, 124], [584, 210]], '#1d2748');
    poly(ctx, [[-6, 152], [70, 112], [152, 140], [140, 150], [70, 126], [4, 160]], '#141d38');
    poly(ctx, [[354, 142], [440, 106], [524, 134], [512, 144], [440, 120], [366, 152]], '#141d38');
    windowPane(ctx, 34, 162, 15, 19, true, '#10182e');
    windowPane(ctx, 118, 168, 15, 19, false, '#10182e');
    windowPane(ctx, 392, 156, 15, 19, true, '#10182e');
    windowPane(ctx, 486, 162, 15, 19, true, '#10182e');
    windowPane(ctx, 540, 156, 15, 19, false, '#10182e');
    // Chimneys.
    rr(ctx, 176, 104, 14, 30, 2, '#141d38');
    rr(ctx, 404, 96, 14, 30, 2, '#141d38');
    ell(ctx, 183, 94, 9, 6, 'rgba(200,205,230,0.5)');
    ell(ctx, 192, 80, 12, 7, 'rgba(200,205,230,0.4)');
    // The rooftop cat, present here and gone in the twin.
    if (!is('cat')) {
      cat(ctx, 150, 122, 0.95, '#0a0f22');
      circ(ctx, 148, 103, 1.9, '#ffd166');
      circ(ctx, 155, 103, 1.9, '#ffd166');
    }

    // Festoon lights strung across the lane.
    const bulbColors = ['#ffd166', '#ff8a7a', '#7ae0c3', '#ffd166', '#c3a6ff'];
    festoon(ctx, 8, 176, 292, 138, 34, 11, bulbColors);
    festoon(ctx, 292, 138, 576, 172, 34, 11, bulbColors);
    festoon(ctx, 60, 232, 524, 226, 26, 13, bulbColors);

    // Hanging lanterns; the middle one changes colour in the twin.
    strokeLine(ctx, 196, 128, 196, 140, 2, '#0e1526');
    lantern(ctx, 196, 158, 0.95, '#e4573d');
    strokeLine(ctx, 300, 118, 300, 132, 2, '#0e1526');
    lantern(ctx, 300, 152, 1.15, is('lantern') ? '#2fae72' : '#e4573d');
    strokeLine(ctx, 404, 128, 404, 140, 2, '#0e1526');
    lantern(ctx, 404, 158, 0.95, '#e8a13d');

    // Cobblestone lane.
    poly(ctx, [[0, 452], [0, 398], [584, 398], [584, 452]], '#2a2c4a');
    for (const c of COBBLES) ell(ctx, c.x, c.y, 15 + c.u * 12, 5.5, 'rgba(140,150,200,0.22)');

    // Left stall: spice jars and hanging sign.
    stall(ctx, 28, 398, 168, '#c94f43', '#f2e3c2', '#5e4030');
    jar(ctx, 58, 330, '#c96f3d', '#7a3b2e');
    jar(ctx, 100, 334, '#7a9e4b', '#4a6b35');
    jar(ctx, 142, 330, '#b5536e', '#6e2f45');
    if (!is('jar')) jar(ctx, 184, 336, '#4b7fb8', '#2c4a6e');
    // Small bowls of spice in front.
    for (const [bx, color] of [[52, '#e8b34b'], [92, '#d95f4b'], [132, '#7a9e4b'], [172, '#c96f3d']]) {
      poly(ctx, [[bx - 16, 372], [bx + 16, 372], [bx + 10, 386], [bx - 10, 386]], '#8a5a33');
      ell(ctx, bx, 370, 15, 5.5, color);
    }
    // Hanging shop sign: star here, crescent in the twin.
    strokeLine(ctx, 92, 252, 92, 222, 2.4, '#0e1526');
    rr(ctx, 66, 178, 52, 46, 6, '#f2e3c2');
    rr(ctx, 70, 182, 44, 38, 5, '#8c3b2e');
    if (is('sign')) crescent(ctx, 92, 201, 13, '#ffeeb8', false, '#8c3b2e');
    else star5(ctx, 92, 201, 14, '#ffeeb8');

    // Middle stall: fabrics and paper fans.
    stall(ctx, 222, 398, 150, '#4b7fb8', '#f2e3c2', '#54402e');
    const clothColors = ['#7a5a8c', '#2fae72', '#d95f4b', '#e8a13d', '#4b7fb8'];
    clothColors.forEach((color, i) => {
      const cx = 240 + i * 27;
      rr(ctx, cx, 300, 20, 58 + (i % 2) * 10, 4, color);
      rr(ctx, cx, 300, 20, 7, 3, 'rgba(255,255,255,0.35)');
    });
    for (const [fx, color] of [[258, '#ffd166'], [300, '#ff8a7a'], [342, '#7ae0c3']]) {
      ctx.beginPath();
      ctx.moveTo(fx, 392);
      ctx.arc(fx, 392, 17, Math.PI * 1.15, Math.PI * 1.85);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      strokeLine(ctx, fx, 392, fx, 402, 3, '#5b4030');
    }

    // Right stall: fruit; oranges here, apples in the twin. Its awning
    // swaps crimson/cream for teal/cream in the twin.
    stall(ctx, 392, 398, 168, is('awning') ? '#2f8f7a' : '#c94f43', '#f2e3c2', '#5e4030');
    fruitPile(ctx, 438, 348, ['#f08c3d', '#e87a2e', '#f5a54b']);
    fruitPile(ctx, 500, 348, is('fruit') ? ['#d94b4b', '#c23b3b', '#e86a5e'] : ['#f08c3d', '#e87a2e', '#f5a54b']);
    fruitPile(ctx, 545, 352, ['#a8c256', '#93b04a', '#bcd977']);
    // Crates under the fruit.
    rr(ctx, 404, 360, 66, 30, 3, '#8a5a33');
    rr(ctx, 476, 360, 66, 30, 3, '#966f45');
    strokeLine(ctx, 404, 375, 470, 375, 3, '#6e4525');
    strokeLine(ctx, 476, 375, 542, 375, 3, '#6e4525');

    // A shopper silhouette with a basket, mid-lane.
    circ(ctx, 318, 356, 11, '#141d38');
    poly(ctx, [[306, 452], [312, 368], [326, 368], [334, 452]], '#1d2748');
    poly(ctx, [[338, 404], [366, 404], [360, 428], [344, 428]], '#8a5a33');
    circ(ctx, 346, 400, 6, '#f08c3d');
    circ(ctx, 358, 400, 6, '#d94b4b');
    // Warm light pooling on the lane.
    glow(ctx, 292, 420, 190, 'rgba(255,190,110,0.16)');
  },
};
