// Page I — Harbor at Dawn. Six gentle differences to learn the hunt:
// a risen sun, a changed lamp, a re-dyed sail, an extra gull, a darkened
// window and a cat that has slipped away.

import { circ, ell, rr, poly, strokeLine, glow, cloud, gull, cat, house, windowPane, waveLine, sparkle } from './art.js';
import { scatter } from './random.js';

const WAVES = scatter(1101, 26, 8, 312, 568, 128);
const SPARKS = scatter(1102, 18, 240, 306, 130, 120);

export const harborScene = {
  id: 'harbor',
  title: 'Harbor at Dawn',
  subtitle: 'Page I · the fishing fleet wakes',
  time: 110,
  diffs: [
    { id: 'sun', x: 300, y: 132, r: 44, label: 'the sun climbed a little higher' },
    { id: 'lamp', x: 492, y: 104, r: 32, label: 'the lighthouse lamp turned sea-green' },
    { id: 'sail', x: 202, y: 292, r: 36, label: 'the big sail was dyed blue' },
    { id: 'gull', x: 118, y: 78, r: 30, label: 'one more gull joined the morning' },
    { id: 'window', x: 113, y: 258, r: 26, label: 'a harbour window went dark' },
    { id: 'cat', x: 372, y: 350, r: 32, label: 'the dock cat slipped away' },
  ],
  paint(ctx, is, t) {
    // Dawn sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 310);
    sky.addColorStop(0, '#7fb2d9');
    sky.addColorStop(0.45, '#c9d9e8');
    sky.addColorStop(0.78, '#f7d9a8');
    sky.addColorStop(1, '#ffbe82');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 584, 452);

    // The sun — higher and smaller in the twin.
    const sunY = is('sun') ? 116 : 148;
    const sunR = is('sun') ? 29 : 36;
    glow(ctx, 300, 132, 120, 'rgba(255,196,96,0.55)');
    circ(ctx, 300, sunY, sunR, '#ffd97a');
    circ(ctx, 300, sunY, sunR * 0.78, '#ffe9a8');

    cloud(ctx, 96, 62, 0.9, 'rgba(255,244,226,0.9)');
    cloud(ctx, 430, 48, 0.7, 'rgba(255,244,226,0.8)');
    cloud(ctx, 210, 108, 0.55, 'rgba(255,238,214,0.75)');
    cloud(ctx, 540, 150, 0.6, 'rgba(255,238,214,0.7)');

    // Gulls on the morning air; the twin has one extra.
    const flap = Math.sin(t * 2.2) * 0.5;
    gull(ctx, 176, 66, 0.9, '#33506b', flap);
    gull(ctx, 238, 92, 0.7, '#33506b', -flap);
    gull(ctx, 392, 74, 0.8, '#33506b', flap * 0.7);
    gull(ctx, 452, 118, 0.6, '#33506b', -flap);
    if (is('gull')) gull(ctx, 118, 78, 1, '#26425c', flap);

    // Far headland and its tiny beacon.
    poly(ctx, [[0, 300], [0, 262], [70, 244], [150, 258], [196, 300]], '#6d8aa5');
    poly(ctx, [[0, 300], [0, 278], [90, 262], [170, 282], [196, 300]], '#5b7a96');
    rr(ctx, 58, 226, 7, 20, 2, '#e8e2d2');
    circ(ctx, 61.5, 222, 4, '#ff8a5e');

    // Sea.
    const sea = ctx.createLinearGradient(0, 300, 0, 452);
    sea.addColorStop(0, '#f2b879');
    sea.addColorStop(0.18, '#7fa8bd');
    sea.addColorStop(1, '#38617d');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 300, 584, 152);
    for (const w of WAVES) {
      waveLine(ctx, w.x, w.y, 26 + w.u * 34, 1.8, 'rgba(255,246,224,0.5)', 2, w.v * 6 + t * 0.7);
    }
    // Sun glitter path.
    for (const s of SPARKS) {
      const wob = Math.sin(t * 2 + s.v * 9) * 3;
      rr(ctx, s.x + wob, s.y, 10 + s.u * 22, 3, 1.5, 'rgba(255,214,130,0.75)');
    }

    // Quay with harbour houses on the left.
    poly(ctx, [[0, 452], [0, 336], [238, 336], [268, 452]], '#8a7a63');
    poly(ctx, [[0, 352], [244, 352], [252, 380], [0, 380]], '#7a6a54');
    house(ctx, 36, 336, 96, 104, '#f2e3c2', '#b5533c', [true, !is('window')]);
    house(ctx, 142, 336, 82, 88, '#e8d3ae', '#7a5a8c', [true, true]);
    // Chimney smoke curls.
    for (let i = 0; i < 3; i++) {
      ell(ctx, 62 + i * 7, 196 - i * 15, 8 + i * 3.5, 6 + i * 2.4, 'rgba(250,246,238,0.75)');
    }
    // Bunting between the houses.
    strokeLine(ctx, 84, 252, 184, 264, 1.6, 'rgba(60,44,30,0.7)');
    const flagColors = ['#d95f4b', '#e8b34b', '#4b9e8f', '#5e7fb8'];
    for (let i = 0; i < 6; i++) {
      const fx = 92 + i * 16;
      const fy = 254 + Math.sin((i / 5) * Math.PI) * 6;
      poly(ctx, [[fx, fy], [fx + 11, fy + 1], [fx + 5.5, fy + 13]], flagColors[i % 4]);
    }

    // The big sailboat at anchor; its sail changes colour in the twin.
    strokeLine(ctx, 178, 336, 178, 238, 4, '#5b4030');
    poly(ctx, [[184, 244], [184, 326], [232, 326]], is('sail') ? '#4b7fb8' : '#d95f4b');
    poly(ctx, [[172, 252], [172, 326], [138, 326]], '#f6ecd7');
    poly(ctx, [[178, 238], [196, 243], [178, 249]], '#e8b34b');
    poly(ctx, [[128, 330], [238, 330], [222, 350], [146, 350]], '#6e4525');
    rr(ctx, 128, 330, 110, 7, 3, '#8a5a33');
    ell(ctx, 184, 358, 58, 5, 'rgba(30,60,80,0.35)');

    // Two small rowing boats.
    for (const [bx, by, hull] of [[300, 372, '#4b9e8f'], [420, 404, '#b5533c']]) {
      poly(ctx, [[bx - 34, by], [bx + 34, by], [bx + 24, by + 14], [bx - 24, by + 14]], hull);
      rr(ctx, bx - 36, by - 4, 72, 6, 3, '#8a5a33');
      strokeLine(ctx, bx + 6, by - 2, bx + 30, by + 12, 3, '#a87c4f');
      ell(ctx, bx, by + 20, 38, 4, 'rgba(30,60,80,0.3)');
    }

    // Lighthouse on its rocks, right side.
    poly(ctx, [[438, 452], [452, 352], [500, 330], [548, 356], [560, 452]], '#5d6b78');
    poly(ctx, [[452, 352], [500, 330], [528, 344], [470, 366]], '#71808e');
    for (let i = 0; i < 5; i++) {
      const y0 = 338 - i * 42;
      const w0 = 46 - i * 3.4;
      rr(ctx, 492 - w0 / 2, y0 - 42, w0, 43, 3, i % 2 === 0 ? '#f2ead8' : '#c94f43');
    }
    windowPane(ctx, 485, 268, 14, 18, true);
    windowPane(ctx, 485, 184, 14, 18, false);
    rr(ctx, 466, 122, 52, 9, 3, '#33455c'); // gallery
    for (let i = 0; i < 6; i++) strokeLine(ctx, 470 + i * 9, 122, 470 + i * 9, 112, 2, '#33455c');
    // The lamp room — warm amber here, sea-green in the twin.
    const lampColor = is('lamp') ? '#3fe0b0' : '#ffd166';
    glow(ctx, 492, 104, 44, is('lamp') ? 'rgba(63,224,176,0.4)' : 'rgba(255,205,102,0.45)');
    rr(ctx, 476, 88, 32, 26, 4, '#22364c');
    circ(ctx, 492, 101, 9.5, lampColor);
    circ(ctx, 492, 101, 4.5, '#fffbe8');
    poly(ctx, [[470, 88], [514, 88], [492, 66]], '#33455c');
    circ(ctx, 492, 63, 4, '#e8b34b');

    // Foreground dock: crates, barrels, rope — and the resident cat.
    rr(ctx, 268, 404, 210, 48, 4, '#7a5c3d');
    for (let i = 0; i < 6; i++) strokeLine(ctx, 282 + i * 34, 406, 282 + i * 34, 450, 2.4, 'rgba(60,40,22,0.45)');
    rr(ctx, 330, 372, 52, 36, 3, '#a87c4f');
    strokeLine(ctx, 330, 390, 382, 390, 3, '#8a5a33');
    strokeLine(ctx, 356, 372, 356, 408, 3, '#8a5a33');
    rr(ctx, 392, 382, 40, 26, 3, '#966f45');
    if (!is('cat')) cat(ctx, 372, 352, 1.05, '#2c3242');
    for (const bx of [452, 488]) {
      rr(ctx, bx, 396, 30, 44, 9, '#8a5a33');
      rr(ctx, bx - 1, 406, 32, 5, 2, '#5b4030');
      rr(ctx, bx - 1, 424, 32, 5, 2, '#5b4030');
    }
    ctx.beginPath();
    ctx.arc(306, 428, 15, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#c9a86a';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(306, 428, 8, 0, Math.PI * 2);
    ctx.stroke();
    sparkle(ctx, 528, 206, 7, 'rgba(255,240,200,0.9)', t * 0.4);
  },
};
