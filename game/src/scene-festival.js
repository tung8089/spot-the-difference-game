// Page VI — Festival of the Floating City. Eleven differences, the
// hardest page: a re-striped balloon, a lost pennant, an extra firework,
// a kite's bows, a dried waterfall, a dark bridge lantern, a stowaway
// balloon, a re-tiled dome, a dark window, a swapped banner and a tree.

import { circ, ell, rr, poly, strokeLine, glow, cloud, balloon, bunting, festoon, star5, sparkle, crescent, windowPane, leafyTree, gull } from './art.js';
import { scatter } from './random.js';

const STARS = scatter(6601, 46, 6, 6, 572, 150);
const CONFETTI = scatter(6602, 40, 8, 40, 568, 330);

function floatingIsland(ctx, x, y, w, rock, grass) {
  ell(ctx, x, y, w / 2, 15, grass);
  poly(ctx, [[x - w / 2 + 6, y + 4], [x + w / 2 - 6, y + 4], [x + 12, y + 58], [x - 16, y + 66]], rock);
  poly(ctx, [[x - w / 4, y + 6], [x + w / 5, y + 6], [x - 4, y + 52]], 'rgba(0,0,0,0.14)');
}

function firework(ctx, x, y, r, color, t, phase) {
  const spread = 0.82 + 0.18 * Math.sin(t * 1.8 + phase);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + phase;
    const r1 = r * 0.35 * spread;
    const r2 = r * spread;
    strokeLine(ctx, x + Math.cos(a) * r1, y + Math.sin(a) * r1,
      x + Math.cos(a) * r2, y + Math.sin(a) * r2, 2.6, color);
    circ(ctx, x + Math.cos(a) * r2, y + Math.sin(a) * r2, 2.6, color);
  }
  circ(ctx, x, y, 3.4, '#fff6dd');
}

export const festivalScene = {
  id: 'festival',
  title: 'Festival of the Floating City',
  subtitle: 'Page VI · the grand finale aloft',
  time: 165,
  diffs: [
    { id: 'balloon', x: 110, y: 118, r: 38, label: 'the great balloon changed its stripes' },
    { id: 'pennant', x: 330, y: 94, r: 28, label: 'the airship lost its pennant' },
    { id: 'firework', x: 520, y: 158, r: 36, label: 'an extra firework burst' },
    { id: 'kite', x: 252, y: 238, r: 34, label: 'the kite tail lost its bows' },
    { id: 'waterfall', x: 30, y: 392, r: 34, label: 'the island waterfall dried up' },
    { id: 'bridgelamp', x: 362, y: 302, r: 28, label: 'a bridge lantern went dark' },
    { id: 'miniballoon', x: 484, y: 262, r: 30, label: 'a stowaway balloon appeared' },
    { id: 'dome', x: 300, y: 238, r: 36, label: 'the festival dome was re-tiled' },
    { id: 'window', x: 402, y: 330, r: 26, label: 'a tower window went dark' },
    { id: 'banner', x: 196, y: 272, r: 30, label: 'the banner swapped its emblem' },
    { id: 'tree', x: 158, y: 306, r: 32, label: 'a tree sprouted on the islet' },
  ],
  paint(ctx, is, t) {
    // Twilight festival sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 452);
    sky.addColorStop(0, '#1d2a5e');
    sky.addColorStop(0.5, '#4a3f86');
    sky.addColorStop(0.85, '#b85c7a');
    sky.addColorStop(1, '#e89a6a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 584, 452);
    for (const s of STARS) {
      circ(ctx, s.x, s.y, 0.8 + s.u * 1.5, `rgba(255,246,214,${0.35 + 0.6 * Math.abs(Math.sin(t + s.v * 10))})`);
    }
    crescent(ctx, 52, 46, 17, '#ffeeb8', false, '#232f66');
    for (const c of CONFETTI) {
      const cy = 40 + ((c.y - 40 + t * 16 * (0.4 + c.u)) % 340);
      ctx.save();
      ctx.translate(c.x + Math.sin(t * 2 + c.v * 9) * 5, cy);
      ctx.rotate(t * 2 + c.v * 7);
      rr(ctx, -3.4, -1.8, 6.8, 3.6, 1, ['#ffd166', '#ff8a7a', '#7ae0c3', '#c3a6ff'][Math.floor(c.u * 4) % 4]);
      ctx.restore();
    }

    // Fireworks over the city; the twin bursts one more.
    firework(ctx, 330, 74, 40, '#ffd166', t, 0.4);
    firework(ctx, 140, 196, 30, '#7ae0c3', t, 2.1);
    if (is('firework')) firework(ctx, 520, 158, 38, '#ff8ac2', t, 4.0);
    sparkle(ctx, 448, 196, 7, '#ffe9a8', t * 0.6);

    // The great balloon, re-striped in the twin.
    const bob = Math.sin(t * 0.9) * 5;
    balloon(ctx, 110, 112 + bob, 1.05,
      is('balloon') ? ['#2f8f7a', '#f6ecd7', '#2f8f7a', '#f6ecd7', '#2f8f7a']
                    : ['#d95f4b', '#f6ecd7', '#d95f4b', '#f6ecd7', '#d95f4b']);
    balloon(ctx, 540, 330 + Math.cos(t * 0.8) * 4, 0.55, ['#7a5a8c', '#f6ecd7', '#7a5a8c']);
    if (is('miniballoon')) balloon(ctx, 484, 256 + Math.sin(t * 1.1) * 4, 0.5, ['#e8a13d', '#f6ecd7', '#e8a13d']);

    // Airship cruising top-right; its pennant is gone in the twin.
    const shipX = 428 + Math.sin(t * 0.45) * 7;
    ell(ctx, shipX, 96, 72, 25, '#c94f43');
    ell(ctx, shipX - 12, 88, 52, 16, '#e0705e');
    for (const fx of [-46, -16, 14, 44]) {
      strokeLine(ctx, shipX + fx, 76, shipX + fx, 116, 3, 'rgba(120,40,30,0.45)');
    }
    poly(ctx, [[shipX + 62, 84], [shipX + 88, 66], [shipX + 86, 92]], '#8c3b2e');
    poly(ctx, [[shipX + 62, 108], [shipX + 88, 124], [shipX + 86, 100]], '#8c3b2e');
    rr(ctx, shipX - 30, 118, 60, 17, 6, '#6e4525');
    for (let i = 0; i < 4; i++) windowPane(ctx, shipX - 22 + i * 14, 121, 9, 11, true, '#4a3423');
    strokeLine(ctx, shipX - 66, 96, shipX - 84, 96, 4, '#8c3b2e');
    if (!is('pennant')) {
      const wave = Math.sin(t * 4) * 3;
      poly(ctx, [[shipX - 84, 88], [shipX - 112, 94 + wave], [shipX - 84, 102]], '#e8b34b');
      star5(ctx, shipX - 94, 95 + wave * 0.5, 4.5, '#8c3b2e');
    }
    gull(ctx, 250, 64, 0.8, '#2c2a55', Math.sin(t * 2.4) * 0.5);
    gull(ctx, 292, 88, 0.62, '#2c2a55', -Math.sin(t * 2.4) * 0.5);

    // Kite with a bowed tail; the bows vanish in the twin.
    const kx = 252 + Math.sin(t * 1.2) * 7;
    const ky = 168 + Math.cos(t * 1.5) * 5;
    poly(ctx, [[kx, ky - 30], [kx + 22, ky], [kx, ky + 38], [kx - 22, ky]], '#e8a13d');
    poly(ctx, [[kx, ky - 30], [kx + 22, ky], [kx, ky]], '#d95f4b');
    poly(ctx, [[kx, ky - 30], [kx - 22, ky], [kx, ky]], '#f2c14e');
    strokeLine(ctx, kx - 22, ky, kx + 22, ky, 2, 'rgba(90,50,20,0.5)');
    ctx.beginPath();
    ctx.moveTo(kx, ky + 38);
    ctx.bezierCurveTo(kx - 16, ky + 62, kx + 18, ky + 78, kx - 6, ky + 104);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(246,236,215,0.85)';
    ctx.stroke();
    if (!is('kite')) {
      const bows = [[kx - 8, ky + 56], [kx + 8, ky + 74], [kx - 4, ky + 94]];
      bows.forEach(([bx, by], i) => {
        const color = ['#ff8a7a', '#7ae0c3', '#c3a6ff'][i];
        poly(ctx, [[bx, by], [bx - 11, by - 6], [bx - 11, by + 6]], color);
        poly(ctx, [[bx, by], [bx + 11, by - 6], [bx + 11, by + 6]], color);
        circ(ctx, bx, by, 3, '#f6ecd7');
      });
    }

    // Main island with the festival dome and towers.
    floatingIsland(ctx, 300, 356, 330, '#6e5a7a', '#3f9e6e');
    // Dome hall; its tiles change colour in the twin.
    rr(ctx, 248, 282, 104, 66, 6, '#f2e3c2');
    for (let i = 0; i < 3; i++) windowPane(ctx, 260 + i * 32, 302, 18, 26, true, '#8a6a45');
    rr(ctx, 288, 318, 24, 30, 10, '#8c3b2e');
    ctx.beginPath();
    ctx.arc(300, 284, 58, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = is('dome') ? '#2f8f7a' : '#c94f43';
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      strokeLine(ctx, 300, 284, 300 + Math.cos(a) * 56, 284 + Math.sin(a) * 56, 2.6, 'rgba(255,240,210,0.4)');
    }
    circ(ctx, 300, 222, 7, '#e8b34b');
    strokeLine(ctx, 300, 228, 300, 206, 3, '#8a6a45');
    poly(ctx, [[300, 206], [322, 211], [300, 217]], '#e8b34b');
    // Side towers.
    for (const [tx2, th] of [[196, 96], [404, 112]]) {
      rr(ctx, tx2 - 24, 348 - th, 48, th, 5, '#e8d3ae');
      poly(ctx, [[tx2 - 30, 348 - th], [tx2 + 30, 348 - th], [tx2, 348 - th - 40]], '#4a3f86');
      circ(ctx, tx2, 348 - th - 44, 4.5, '#e8b34b');
    }
    windowPane(ctx, 188, 286, 16, 22, true, '#8a6a45');
    windowPane(ctx, 396, 262, 16, 22, true, '#8a6a45');
    windowPane(ctx, 394, 318, 16, 22, !is('window'), '#8a6a45');
    // Banner between the left tower and the dome; emblem swapped in twin.
    strokeLine(ctx, 220, 272, 248, 282, 2.4, '#4a3423');
    rr(ctx, 182, 252, 30, 42, 4, '#7a5a8c');
    rr(ctx, 182, 252, 30, 8, 4, '#e8b34b');
    if (is('banner')) crescent(ctx, 197, 276, 10, '#ffeeb8', false, '#7a5a8c');
    else star5(ctx, 197, 276, 11, '#ffeeb8');
    // Bunting and festoons across the plaza.
    bunting(ctx, 176, 300, 424, 300, 20, 12, ['#d95f4b', '#e8b34b', '#2f8f7a', '#7a5a8c']);
    festoon(ctx, 196, 246, 404, 240, 22, 9, ['#ffd166', '#ff8a7a', '#7ae0c3']);

    // Left islet with a cottage; a tree sprouts in the twin, and its
    // waterfall pours off the edge — dry in the twin.
    floatingIsland(ctx, 104, 348, 170, '#7a6488', '#359e7a');
    rr(ctx, 72, 306, 58, 42, 5, '#f2e3c2');
    poly(ctx, [[64, 308], [138, 308], [101, 278]], '#8c3b2e');
    windowPane(ctx, 82, 318, 14, 17, true, '#8a6a45');
    rr(ctx, 108, 318, 15, 30, 7, '#6e4525');
    if (is('tree')) leafyTree(ctx, 158, 348, 0.68, '#2c7a52', '#3f9e6e');
    if (!is('waterfall')) {
      const flow = ctx.createLinearGradient(0, 352, 0, 452);
      flow.addColorStop(0, 'rgba(170,230,255,0.85)');
      flow.addColorStop(1, 'rgba(170,230,255,0.1)');
      ctx.fillStyle = flow;
      rr(ctx, 21, 352, 17, 100, 8, 'rgba(170,230,255,0.55)');
      for (let i = 0; i < 4; i++) {
        const fy = 362 + ((t * 60 + i * 26) % 84);
        rr(ctx, 25 + (i % 2) * 6, fy, 4, 15, 2, 'rgba(240,252,255,0.85)');
      }
      ell(ctx, 30, 448, 24, 6, 'rgba(200,240,255,0.5)');
    }

    // Right islet with a windmill.
    floatingIsland(ctx, 500, 372, 150, '#6e5a7a', '#3f9e6e');
    poly(ctx, [[478, 372], [488, 306], [512, 306], [522, 372]], '#e8d3ae');
    poly(ctx, [[482, 308], [518, 308], [500, 282]], '#8c3b2e');
    windowPane(ctx, 492, 330, 15, 19, true, '#8a6a45');
    ctx.save();
    ctx.translate(500, 300);
    ctx.rotate(t * 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i / 4) * Math.PI * 2);
      rr(ctx, -4, -52, 15, 46, 4, '#f6ecd7');
      rr(ctx, -4, -52, 15, 10, 4, '#d95f4b');
      ctx.restore();
    }
    circ(ctx, 0, 0, 6, '#8a6a45');
    ctx.restore();

    // Rope bridge from the main island to the right islet, lanterns along
    // it; one lantern is dark in the twin.
    ctx.beginPath();
    ctx.moveTo(452, 352);
    ctx.quadraticCurveTo(478, 372, 452 + 52, 366);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#8a6a45';
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const bx = 458 + i * 9;
      const by = 354 + Math.sin((i / 5) * Math.PI) * 9 + i * 1.6;
      rr(ctx, bx, by, 7, 4.5, 2, '#a87c4f');
    }
    // Bridge lanterns on the main island's east edge (the diff spot).
    for (const [lx, ly] of [[338, 316], [362, 306], [386, 316]]) {
      strokeLine(ctx, lx, ly + 26, lx, ly + 6, 3.4, '#4a3423');
    }
    const lampLit = [true, !is('bridgelamp'), true];
    [[338, 306], [362, 296], [386, 306]].forEach(([lx, ly], i) => {
      if (lampLit[i]) glow(ctx, lx, ly, 30, 'rgba(255,205,110,0.5)');
      rr(ctx, lx - 8, ly - 10, 16, 20, 4, '#4a3423');
      rr(ctx, lx - 5, ly - 7, 10, 14, 3, lampLit[i] ? '#ffd98a' : '#3d4c63');
    });

    // Clouds drifting below the islands.
    cloud(ctx, 120, 428, 1.15, 'rgba(246,230,240,0.85)');
    cloud(ctx, 330, 440, 1.3, 'rgba(246,230,240,0.8)');
    cloud(ctx, 520, 430, 1.05, 'rgba(246,230,240,0.85)');
    cloud(ctx, 452, 140, 0.55, 'rgba(230,220,250,0.55)');
  },
};
