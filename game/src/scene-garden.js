// Page V — The Clockwork Garden. Ten differences among the gears: the
// clock's hands, a brass gear, the fountain's arc, a reshaped topiary, a
// butterfly, a dark lamp, flower colours, a wind-up key, a watering can
// and a peacock's missing eye.

import { circ, ell, rr, poly, strokeLine, glow, gear, butterfly, leafyTree, sparkle } from './art.js';
import { scatter } from './random.js';

const FLOWERS = scatter(5501, 44, 10, 384, 564, 60);
const FIREFLIES = scatter(5502, 22, 10, 60, 564, 300);

function hedge(ctx, x, y, w, h, fill, light) {
  rr(ctx, x, y, w, h, 16, fill);
  for (let i = 0; i < Math.floor(w / 26); i++) {
    circ(ctx, x + 16 + i * 26, y + 8, 15, fill);
    circ(ctx, x + 10 + i * 26, y + 20, 9, light);
  }
}

function lamppost(ctx, x, y, lit) {
  strokeLine(ctx, x, y, x, y - 92, 5, '#26344a');
  rr(ctx, x - 11, y - 4, 22, 6, 3, '#26344a');
  if (lit) glow(ctx, x, y - 108, 46, 'rgba(255,205,110,0.45)');
  rr(ctx, x - 13, y - 124, 26, 32, 6, '#26344a');
  rr(ctx, x - 9, y - 120, 18, 24, 4, lit ? '#ffd98a' : '#3d4c63');
  poly(ctx, [[x - 16, y - 124], [x + 16, y - 124], [x, y - 140]], '#26344a');
  circ(ctx, x, y - 142, 3.4, '#e8b34b');
}

export const gardenScene = {
  id: 'garden',
  title: 'The Clockwork Garden',
  subtitle: 'Page V · gears among the roses',
  time: 150,
  diffs: [
    { id: 'clock', x: 292, y: 232, r: 40, label: 'the garden clock tells a new time' },
    { id: 'gear', x: 118, y: 178, r: 34, label: 'one gear turned from brass to copper' },
    { id: 'fountain', x: 292, y: 330, r: 36, label: 'the fountain leaps higher' },
    { id: 'topiary', x: 470, y: 302, r: 36, label: 'the topiary was clipped to a cone' },
    { id: 'butterfly', x: 178, y: 262, r: 30, label: 'the butterfly changed its wings' },
    { id: 'lamp', x: 528, y: 238, r: 32, label: 'a garden lamp went out' },
    { id: 'flowers', x: 92, y: 404, r: 34, label: 'the rose bed bloomed white' },
    { id: 'key', x: 402, y: 212, r: 30, label: 'the wind-up key was taken away' },
    { id: 'can', x: 356, y: 404, r: 30, label: 'the watering can was repainted' },
    { id: 'peacock', x: 140, y: 348, r: 34, label: 'the peacock lost a tail eye' },
  ],
  paint(ctx, is, t) {
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 452);
    sky.addColorStop(0, '#2c2a55');
    sky.addColorStop(0.55, '#6e4a7a');
    sky.addColorStop(0.85, '#c97a6a');
    sky.addColorStop(1, '#e8a06a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 584, 452);
    circ(ctx, 84, 58, 20, '#f6ecd7');
    circ(ctx, 76, 52, 4, '#e2d4b8');
    circ(ctx, 92, 66, 3, '#e2d4b8');
    glow(ctx, 84, 58, 52, 'rgba(246,236,215,0.3)');
    for (const f of FIREFLIES) {
      const fx = f.x + Math.sin(t * 0.9 + f.v * 11) * 9;
      const fy = f.y + Math.cos(t * 0.7 + f.u * 9) * 7;
      const a = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.6 + f.v * 17));
      glow(ctx, fx, fy, 9, `rgba(255,240,160,${a * 0.5})`);
      circ(ctx, fx, fy, 1.9, `rgba(255,244,180,${a})`);
    }

    // Lawn and gravel paths.
    poly(ctx, [[0, 452], [0, 330], [584, 330], [584, 452]], '#2f6b4a');
    poly(ctx, [[0, 380], [584, 380], [584, 452], [0, 452]], '#27603f');
    poly(ctx, [[252, 452], [278, 356], [306, 356], [340, 452]], '#d9c9a3');
    ell(ctx, 292, 420, 74, 13, 'rgba(20,50,32,0.35)');

    // Hedges framing the garden.
    hedge(ctx, -8, 318, 196, 52, '#1f5138', '#2c6b4a');
    hedge(ctx, 396, 318, 196, 52, '#1f5138', '#2c6b4a');
    leafyTree(ctx, 52, 330, 0.9, '#265c40', '#35805a');
    leafyTree(ctx, 540, 326, 0.8, '#265c40', '#35805a');

    // Clock tower at the garden's heart.
    rr(ctx, 246, 196, 92, 168, 6, '#8a7a9c');
    for (let i = 0; i < 6; i++) strokeLine(ctx, 248, 222 + i * 24, 336, 222 + i * 24, 2.2, 'rgba(60,48,80,0.4)');
    rr(ctx, 238, 188, 108, 14, 5, '#6e5f86');
    poly(ctx, [[234, 190], [350, 190], [292, 128]], '#4a3f66');
    circ(ctx, 292, 122, 6, '#e8b34b');
    strokeLine(ctx, 292, 128, 292, 108, 3, '#4a3f66');
    poly(ctx, [[292, 108], [314, 113], [292, 119]], '#c94f43');
    // The clock face; its hands move in the twin.
    glow(ctx, 292, 232, 58, 'rgba(255,230,170,0.35)');
    circ(ctx, 292, 232, 42, '#6e5f86');
    circ(ctx, 292, 232, 37, '#f6ecd7');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r1 = i % 3 === 0 ? 28 : 31.5;
      strokeLine(ctx, 292 + Math.cos(a) * r1, 232 + Math.sin(a) * r1,
        292 + Math.cos(a) * 34.5, 232 + Math.sin(a) * 34.5, i % 3 === 0 ? 3.4 : 2, '#4a3f66');
    }
    const hourA = is('clock') ? -Math.PI * 0.12 : -Math.PI * 0.72;
    const minA = is('clock') ? Math.PI * 0.42 : -Math.PI * 0.08;
    strokeLine(ctx, 292, 232, 292 + Math.cos(hourA) * 19, 232 + Math.sin(hourA) * 19, 5, '#26344a');
    strokeLine(ctx, 292, 232, 292 + Math.cos(minA) * 28, 232 + Math.sin(minA) * 28, 3.6, '#26344a');
    circ(ctx, 292, 232, 4.5, '#c98f2d');
    rr(ctx, 274, 306, 36, 58, 16, '#4a3f66');
    circ(ctx, 302, 336, 3, '#e8b34b');
    windowPaneGlow(ctx, 262, 282);
    windowPaneGlow(ctx, 310, 282);

    // Great gears turning on either side; one changes metal in the twin.
    gear(ctx, 118, 178, 46, 9, is('gear') ? '#c97a4b' : '#d9a84b', t * 0.14, '#57456e');
    gear(ctx, 176, 222, 30, 8, '#a8895e', -t * 0.2, '#6e4a7a');
    gear(ctx, 470, 168, 40, 9, '#b8c4d4', -t * 0.12, '#57456e');
    gear(ctx, 420, 214, 26, 8, '#d9a84b', t * 0.22, '#6e4a7a');
    strokeLine(ctx, 118, 224, 118, 330, 7, '#4a3f66');
    strokeLine(ctx, 470, 208, 470, 330, 7, '#4a3f66');

    // Wind-up key on the tower's flank — taken away in the twin.
    if (!is('key')) {
      ctx.save();
      ctx.translate(402, 212);
      ctx.rotate(Math.sin(t * 0.8) * 0.12);
      strokeLine(ctx, -34, 0, -6, 0, 7, '#8a97a8');
      ctx.beginPath();
      ctx.ellipse(8, -14, 13, 10, 0.5, 0, Math.PI * 2);
      ctx.ellipse(8, 14, 13, 10, -0.5, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#c9a84b';
      ctx.stroke();
      circ(ctx, -4, 0, 6, '#8a97a8');
      ctx.restore();
    }

    // Fountain before the tower; its arc leaps higher in the twin.
    ell(ctx, 292, 392, 66, 15, '#7d8aa0');
    ell(ctx, 292, 386, 60, 13, '#9fb4cc');
    ell(ctx, 292, 385, 52, 10.5, '#6ab8d9');
    rr(ctx, 284, 344, 16, 42, 5, '#8a97a8');
    ell(ctx, 292, 346, 24, 7, '#9fb4cc');
    circ(ctx, 292, 336, 7, '#c9d6e8');
    const leap = is('fountain') ? 66 : 40;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(292, 332);
      ctx.quadraticCurveTo(292 + dir * 26, 332 - leap, 292 + dir * 46, 384);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = 'rgba(190,235,255,0.9)';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(292, 334);
      ctx.quadraticCurveTo(292 + dir * 14, 334 - leap * 0.8, 292 + dir * 26, 384);
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const dx = 252 + i * 13;
      circ(ctx, dx, 380 + Math.sin(t * 4 + i * 2) * 2.4, 2.4, 'rgba(220,245,255,0.9)');
    }

    // Topiary pair; the right one is clipped to a cone in the twin.
    rr(ctx, 84, 330, 34, 26, 4, '#b5533c');
    circ(ctx, 101, 306, 27, '#2c6b4a');
    circ(ctx, 90, 292, 10, '#35805a');
    rr(ctx, 452, 330, 36, 26, 4, '#b5533c');
    if (is('topiary')) {
      poly(ctx, [[442, 332], [498, 332], [470, 246]], '#2c6b4a');
      poly(ctx, [[458, 300], [482, 300], [470, 246]], '#35805a');
      circ(ctx, 470, 242, 6, '#35805a');
    } else {
      circ(ctx, 470, 302, 30, '#2c6b4a');
      circ(ctx, 458, 286, 12, '#35805a');
      circ(ctx, 484, 314, 9, '#35805a');
    }

    // Lampposts; the right one is dark in the twin.
    lamppost(ctx, 56, 356, true);
    lamppost(ctx, 528, 356, !is('lamp'));

    // Butterfly over the left hedge, re-winged in the twin.
    const bx = 178 + Math.sin(t * 1.3) * 8;
    const by = 262 + Math.cos(t * 1.7) * 6;
    butterfly(ctx, bx, by, 1.05,
      is('butterfly') ? '#6ab8e8' : '#e86a9e',
      is('butterfly') ? '#dff2ff' : '#ffe3f0',
      0.35 + Math.abs(Math.sin(t * 7)) * 0.5);

    // Peacock strutting left of the path; a tail eye is missing in the twin.
    ctx.save();
    ctx.translate(140, 386);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.34;
      const ex = Math.cos(a) * 52;
      const ey = Math.sin(a) * 52 - 6;
      strokeLine(ctx, 0, -8, ex, ey, 3.4, '#1f7a6e');
      ell(ctx, ex, ey, 9, 13, '#2fae8f', a + Math.PI / 2);
      if (!(is('peacock') && i === 5)) {
        ell(ctx, ex, ey, 5.5, 8, '#2c5f9e', a + Math.PI / 2);
        ell(ctx, ex, ey, 2.8, 4.2, '#e8b34b', a + Math.PI / 2);
      }
    }
    ell(ctx, 0, 0, 17, 12, '#2c5f9e');
    strokeLine(ctx, 13, -6, 20, -26, 6, '#2c5f9e');
    circ(ctx, 21, -29, 6.5, '#2c5f9e');
    poly(ctx, [[26, -31], [34, -28], [26, -25]], '#e8a13d');
    circ(ctx, 22.5, -30.5, 1.8, '#ffffff');
    for (const dx of [-4, 0, 4]) {
      strokeLine(ctx, 21, -35, 21 + dx, -44, 1.6, '#2c5f9e');
      circ(ctx, 21 + dx, -45, 2.6, '#2fae8f');
    }
    strokeLine(ctx, -4, 11, -5, 24, 3, '#8a6a45');
    strokeLine(ctx, 6, 11, 7, 24, 3, '#8a6a45');
    ctx.restore();

    // Flower beds; the left bed blooms white in the twin.
    for (const f of FLOWERS) {
      const leftBed = f.x < 210;
      const palette = leftBed && is('flowers')
        ? ['#ffffff', '#f2f2ea', '#e8ecf4']
        : ['#e86a9e', '#d94b6e', '#f2a0b8', '#e8b34b'];
      const color = palette[Math.floor(f.u * palette.length) % palette.length];
      strokeLine(ctx, f.x, f.y + 8, f.x, f.y, 2, '#2c6b4a');
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circ(ctx, f.x + Math.cos(a) * 4.4, f.y + Math.sin(a) * 4.4, 3.6, color);
      }
      circ(ctx, f.x, f.y, 2.8, '#e8b34b');
    }

    // Watering can by the path, repainted in the twin.
    const canColor = is('can') ? '#d95f4b' : '#4b9e8f';
    rr(ctx, 338, 392, 36, 26, 6, canColor);
    poly(ctx, [[338, 398], [316, 384], [310, 392], [334, 410]], canColor);
    ell(ctx, 312, 388, 7, 5, canColor, -0.6);
    ctx.beginPath();
    ctx.arc(356, 392, 13, Math.PI, 0);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = canColor;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      circ(ctx, 300 - i * 4, 398 + i * 5 + Math.sin(t * 5 + i) * 1.5, 1.9, 'rgba(190,235,255,0.9)');
    }
    sparkle(ctx, 512, 96, 7, 'rgba(255,240,200,0.9)', t * 0.5);
  },
};

function windowPaneGlow(ctx, x, y) {
  glow(ctx, x + 8, y + 10, 26, 'rgba(255,205,110,0.35)');
  rr(ctx, x, y, 16, 20, 7, '#ffd98a');
  strokeLine(ctx, x + 8, y, x + 8, y + 20, 2, '#4a3f66');
}
