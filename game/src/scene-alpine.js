// Page III — Alpine Observatory. Nine differences in the snow: a swung
// telescope, a new star, a vanished owl, cold chimney, re-knitted scarf,
// a felled pine, a fuller moon, a repainted sled and a changed flag.

import { circ, ell, rr, poly, strokeLine, glow, crescent, pine, sparkle, windowPane } from './art.js';
import { scatter } from './random.js';

const STARS = scatter(3301, 90, 6, 6, 572, 190);
const SNOWFALL = scatter(3302, 46, 6, 6, 572, 440);
const FOREST = scatter(3303, 22, 8, 318, 568, 60);

function peak(ctx, x, baseY, w, h, rock, snow) {
  poly(ctx, [[x - w / 2, baseY], [x, baseY - h], [x + w / 2, baseY]], rock);
  poly(
    ctx,
    [[x - w * 0.17, baseY - h * 0.72], [x, baseY - h], [x + w * 0.17, baseY - h * 0.72],
     [x + w * 0.07, baseY - h * 0.79], [x, baseY - h * 0.7], [x - w * 0.08, baseY - h * 0.8]],
    snow,
  );
}

export const alpineScene = {
  id: 'alpine',
  title: 'Alpine Observatory',
  subtitle: 'Page III · snow, stars and a telescope',
  time: 130,
  diffs: [
    { id: 'telescope', x: 408, y: 148, r: 38, label: 'the telescope swung to a new star' },
    { id: 'star', x: 140, y: 52, r: 28, label: 'a new star joined the constellation' },
    { id: 'owl', x: 96, y: 212, r: 30, label: 'the owl left its branch' },
    { id: 'smoke', x: 212, y: 252, r: 30, label: 'the cabin chimney went cold' },
    { id: 'scarf', x: 482, y: 356, r: 30, label: 'the snowman got a new scarf' },
    { id: 'pine', x: 300, y: 330, r: 32, label: 'one pine was felled in the night' },
    { id: 'moon', x: 522, y: 58, r: 32, label: 'the moon filled out' },
    { id: 'sled', x: 238, y: 398, r: 32, label: 'the sled was repainted teal' },
    { id: 'flag', x: 386, y: 216, r: 28, label: 'the observatory flag changed colour' },
  ],
  paint(ctx, is, t) {
    // High-altitude night with a whisper of aurora.
    const sky = ctx.createLinearGradient(0, 0, 0, 452);
    sky.addColorStop(0, '#0d1830');
    sky.addColorStop(0.6, '#1d3352');
    sky.addColorStop(1, '#33506e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 584, 452);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-20, 92 + i * 26);
      ctx.bezierCurveTo(150, 40 + i * 30, 330, 130 + i * 22, 604, 58 + i * 28);
      ctx.lineWidth = 17 - i * 4;
      ctx.strokeStyle = `rgba(80,230,180,${0.13 - i * 0.03})`;
      ctx.stroke();
    }
    for (const s of STARS) {
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.2 + s.v * 14));
      circ(ctx, s.x, s.y, 0.8 + s.u * 1.6, `rgba(240,248,255,${tw})`);
    }
    // A named constellation, joined by faint lines; the twin gains a star.
    const constellation = [[92, 96], [118, 74], [152, 84], [178, 58], [206, 72]];
    ctx.beginPath();
    constellation.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(190,220,255,0.4)';
    ctx.stroke();
    for (const [x, y] of constellation) sparkle(ctx, x, y, 6, '#eaf4ff');
    if (is('star')) {
      strokeLine(ctx, 118, 74, 140, 46, 1.2, 'rgba(190,220,255,0.4)');
      sparkle(ctx, 140, 44, 8, '#fff3c4');
    }
    // Moon: crescent here, full in the twin.
    glow(ctx, 522, 58, 56, 'rgba(230,240,255,0.35)');
    if (is('moon')) {
      circ(ctx, 522, 58, 24, '#f4f7ff');
      circ(ctx, 514, 50, 5, '#d8e2f2');
      circ(ctx, 530, 66, 4, '#d8e2f2');
      circ(ctx, 524, 44, 3, '#e2eaf6');
    } else {
      crescent(ctx, 522, 58, 24, '#f4f7ff', false, '#14264a');
    }

    // Peaks.
    peak(ctx, 90, 330, 300, 210, '#3d5a78', '#eef5fc');
    peak(ctx, 300, 340, 340, 250, '#46678a', '#f4f9ff');
    peak(ctx, 510, 336, 280, 196, '#3d5a78', '#eef5fc');
    peak(ctx, 196, 348, 240, 150, '#52779c', '#ffffff');

    // Snowfield.
    const ground = ctx.createLinearGradient(0, 330, 0, 452);
    ground.addColorStop(0, '#dfeaf6');
    ground.addColorStop(1, '#b9cfe4');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 336, 584, 116);
    ell(ctx, 120, 356, 150, 20, '#eef5fc');
    ell(ctx, 470, 366, 160, 22, '#e8f1fa');
    for (const s of SNOWFALL) {
      const fall = (s.y + t * 14 * (0.5 + s.u)) % 452;
      circ(ctx, s.x + Math.sin(t + s.v * 8) * 5, fall, 1.4 + s.u * 1.8, 'rgba(255,255,255,0.75)');
    }

    // Pine forest band; one tree is missing in the twin.
    for (const p of FOREST) {
      if (Math.abs(p.x - 300) < 26) continue; // keep the clearing for the diff pine
      pine(ctx, p.x, 348 + p.v * 26, 0.62 + p.u * 0.5, p.u > 0.5 ? '#1f4538' : '#26503f');
    }
    if (!is('pine')) pine(ctx, 300, 362, 1.05, '#1c4034');

    // The owl's bare branch, left foreground.
    strokeLine(ctx, 28, 252, 128, 222, 7, '#3a2c20');
    strokeLine(ctx, 84, 234, 108, 210, 4.5, '#3a2c20');
    strokeLine(ctx, 52, 244, 40, 222, 4, '#3a2c20');
    ell(ctx, 80, 228, 46, 6, '#eef5fc');
    if (!is('owl')) {
      ell(ctx, 96, 208, 14, 17, '#6e5638');
      circ(ctx, 96, 192, 11, '#7d6542');
      poly(ctx, [[87, 186], [89, 176], [94, 184]], '#6e5638');
      poly(ctx, [[98, 184], [103, 176], [105, 186]], '#6e5638');
      circ(ctx, 91.5, 192, 4.6, '#f6ecd7');
      circ(ctx, 100.5, 192, 4.6, '#f6ecd7');
      circ(ctx, 91.5, 192, 2.2, '#17263b');
      circ(ctx, 100.5, 192, 2.2, '#17263b');
      poly(ctx, [[93, 197], [99, 197], [96, 202]], '#e8a13d');
      ell(ctx, 96, 212, 8.5, 10, '#a8895e');
    }

    // Cabin with a smoking chimney — cold in the twin.
    rr(ctx, 128, 316, 88, 52, 4, '#6e4a30');
    for (let i = 0; i < 4; i++) strokeLine(ctx, 130, 328 + i * 12, 214, 328 + i * 12, 2.4, 'rgba(50,32,18,0.5)');
    poly(ctx, [[118, 318], [226, 318], [172, 278]], '#4a3423');
    poly(ctx, [[118, 318], [226, 318], [172, 278], [160, 292], [196, 318]], '#f4f9ff');
    rr(ctx, 196, 282, 13, 26, 2, '#5d4a3a');
    if (!is('smoke')) {
      for (let i = 0; i < 3; i++) {
        ell(ctx, 204 + i * 9, 268 - i * 16, 8 + i * 4, 6 + i * 2.6, 'rgba(240,246,252,0.8)');
      }
    }
    windowPane(ctx, 142, 330, 18, 20, true, '#3a2c20');
    rr(ctx, 182, 330, 20, 38, 8, '#4a3423');
    circ(ctx, 197, 350, 2.2, '#e8b34b');
    glow(ctx, 151, 340, 34, 'rgba(255,205,110,0.3)');

    // Observatory: stone drum, dome, slit and telescope.
    rr(ctx, 356, 286, 104, 82, 5, '#7d8aa0');
    for (let i = 0; i < 4; i++) strokeLine(ctx, 358, 306 + i * 18, 458, 306 + i * 18, 2.2, 'rgba(50,64,84,0.45)');
    windowPane(ctx, 372, 316, 16, 20, true, '#33455c');
    rr(ctx, 412, 322, 22, 46, 9, '#3c4c62');
    circ(ctx, 428, 346, 2.4, '#e8b34b');
    ctx.beginPath();
    ctx.arc(408, 288, 56, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#aebdd2';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(408, 288, 56, Math.PI, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#7d8aa0';
    ctx.stroke();
    // Dome slit and the telescope poking through it; it swings in the twin.
    const swing = is('telescope') ? -0.62 : -0.98; // radians from horizontal
    poly(ctx, [[398, 288], [424, 288], [416, 234], [404, 234]], '#22364c');
    ctx.save();
    ctx.translate(408, 196);
    ctx.rotate(swing + Math.PI / 2);
    rr(ctx, -9, -58, 18, 84, 7, '#c94f43');
    rr(ctx, -11, -64, 22, 14, 5, '#8c3b2e');
    rr(ctx, -6, 24, 12, 16, 4, '#33455c');
    circ(ctx, 0, -57, 6.5, '#bfe3ff');
    ctx.restore();
    circ(ctx, 408, 196, 8, '#33455c');
    // Flag on the dome — crimson here, gold in the twin.
    strokeLine(ctx, 372, 252, 372, 210, 3, '#33455c');
    const wave = Math.sin(t * 3) * 2.5;
    poly(
      ctx,
      [[372, 210], [398, 215 + wave], [372, 224]],
      is('flag') ? '#e8b34b' : '#c94f43',
    );

    // Snowman with a scarf that changes colour.
    ell(ctx, 482, 420, 40, 9, 'rgba(120,150,185,0.4)');
    circ(ctx, 482, 398, 27, '#ffffff');
    circ(ctx, 482, 360, 19, '#ffffff');
    circ(ctx, 482, 330, 13.5, '#ffffff');
    circ(ctx, 477, 327, 2, '#17263b');
    circ(ctx, 487, 327, 2, '#17263b');
    poly(ctx, [[482, 330], [500, 334], [482, 336]], '#e87a2e');
    circ(ctx, 482, 356, 2.6, '#33455c');
    circ(ctx, 482, 366, 2.6, '#33455c');
    const scarf = is('scarf') ? '#2f8f7a' : '#c94f43';
    rr(ctx, 466, 340, 32, 9, 4.5, scarf);
    rr(ctx, 490, 346, 10, 26, 4, scarf);
    strokeLine(ctx, 464, 356, 436, 338, 4, '#5b4030');
    strokeLine(ctx, 500, 356, 528, 340, 4, '#5b4030');

    // Sled in the foreground, repainted in the twin.
    const sledColor = is('sled') ? '#2f8f7a' : '#c94f43';
    ctx.beginPath();
    ctx.moveTo(196, 416);
    ctx.quadraticCurveTo(272, 416, 282, 398);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#5b4030';
    ctx.stroke();
    rr(ctx, 202, 398, 72, 9, 4, sledColor);
    for (let i = 0; i < 4; i++) rr(ctx, 208 + i * 17, 386, 11, 14, 3, sledColor);
    strokeLine(ctx, 282, 400, 306, 388, 2.6, '#8a6a45');
    ell(ctx, 240, 428, 52, 6, 'rgba(120,150,185,0.35)');
  },
};
