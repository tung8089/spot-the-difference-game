// Procedural art primitives shared by every atlas page.
//
// Each helper draws one small thing — a lantern, a pine, a cat — in panel
// coordinates. Scene painters compose these into pictures; because both
// twins run the same painter with the same fixed scatter, the pictures
// match everywhere except at a registered difference.

export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, width, color, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = cap;
  ctx.stroke();
}

/** A soft radial glow, for lamps, moons and fireflies. */
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Four-point sparkle star, the atlas's favourite punctuation. */
export function sparkle(ctx, x, y, r, fill, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.32;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** Classic five-point star. */
export function star5(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Crescent moon; `flip` mirrors which way the horns point. */
export function crescent(ctx, x, y, r, fill, flip = false, skyColor = null) {
  circ(ctx, x, y, r, fill);
  if (skyColor) circ(ctx, x + (flip ? -r * 0.45 : r * 0.45), y - r * 0.18, r * 0.86, skyColor);
}

export function cloud(ctx, x, y, s, fill) {
  ell(ctx, x, y, 34 * s, 15 * s, fill);
  ell(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(ctx, x + 26 * s, y + 5 * s, 26 * s, 13 * s, fill);
  ell(ctx, x + 2 * s, y - 10 * s, 24 * s, 14 * s, fill);
}

/** Distant bird: two arcs, the universal shorthand. */
export function gull(ctx, x, y, s, color, flap = 0) {
  ctx.beginPath();
  ctx.lineWidth = 2.4 * s;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const lift = 5 * s + flap * 3 * s;
  ctx.moveTo(x - 13 * s, y + 2 * s);
  ctx.quadraticCurveTo(x - 6 * s, y - lift, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - lift, x + 13 * s, y + 2 * s);
  ctx.stroke();
}

/** Sitting cat silhouette, tail curled. The atlas's recurring resident. */
export function cat(ctx, x, y, s, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ell(ctx, 0, 0, 13, 15, fill); // body
  circ(ctx, 1, -18, 9.5, fill); // head
  poly(ctx, [[-8, -24], [-6, -33], [-1, -26]], fill); // ears
  poly(ctx, [[4, -26], [9, -33], [10, -23]], fill);
  ctx.beginPath(); // curled tail
  ctx.arc(15, 8, 9, Math.PI * 0.9, Math.PI * 2.15);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = fill;
  ctx.lineCap = 'round';
  ctx.stroke();
  ell(ctx, -4, 14, 9, 4, fill); // haunch
  ctx.restore();
}

/** Paper lantern hanging from (x, yTop), glowing body centred at (x, y). */
export function lantern(ctx, x, y, s, body, rib = 'rgba(90,30,20,0.35)') {
  glow(ctx, x, y, 30 * s, 'rgba(255,190,90,0.30)');
  ell(ctx, x, y, 13 * s, 16 * s, body);
  ctx.beginPath();
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.ellipse(x, y, Math.abs(f) * 13 * s + 1.5, 16 * s, 0, 0, Math.PI * 2);
  }
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = rib;
  ctx.stroke();
  rr(ctx, x - 6 * s, y - 19 * s, 12 * s, 4.5 * s, 2, '#5b3a22');
  rr(ctx, x - 6 * s, y + 14.5 * s, 12 * s, 4.5 * s, 2, '#5b3a22');
  strokeLine(ctx, x, y + 19 * s, x, y + 27 * s, 2, '#c94f43');
  circ(ctx, x, y + 29 * s, 2.6 * s, '#e8b34b');
}

/** String of festoon bulbs sagging between two points. */
export function festoon(ctx, x1, y1, x2, y2, sag, bulbs, colors, skipIndex = -1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(20,16,30,0.75)';
  ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    if (i === skipIndex) continue;
    const t = bulbs === 1 ? 0.5 : i / (bulbs - 1);
    const mt = 1 - t;
    const bx = mt * mt * x1 + 2 * mt * t * ((x1 + x2) / 2) + t * t * x2;
    const by = mt * mt * y1 + 2 * mt * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    const color = colors[i % colors.length];
    glow(ctx, bx, by + 7, 13, 'rgba(255,200,110,0.35)');
    circ(ctx, bx, by + 7, 4.4, color);
    circ(ctx, bx - 1.4, by + 5.4, 1.5, 'rgba(255,255,255,0.85)');
  }
}

/** Triangular bunting flags along a sagging line. */
export function bunting(ctx, x1, y1, x2, y2, sag, flags, colors, symbolIndex = -1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(23,38,59,0.8)';
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    const t0 = i / flags;
    const t1 = (i + 0.82) / flags;
    const point = (t) => {
      const mt = 1 - t;
      return [
        mt * mt * x1 + 2 * mt * t * ((x1 + x2) / 2) + t * t * x2,
        mt * mt * y1 + 2 * mt * t * (Math.max(y1, y2) + sag * 2) + t * t * y2,
      ];
    };
    const [ax, ay] = point(t0);
    const [bx, by] = point(t1);
    poly(ctx, [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 17]], colors[i % colors.length]);
    if (i === symbolIndex) star5(ctx, (ax + bx) / 2, (ay + by) / 2 + 6, 4.5, '#fff6dd');
  }
}

/** Pine tree: trunk plus three shrinking tiers. */
export function pine(ctx, x, y, s, fill, trunk = '#4a3423') {
  rr(ctx, x - 3 * s, y - 14 * s, 6 * s, 16 * s, 2, trunk);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s;
    const baseY = y - 10 * s - i * 20 * s;
    poly(ctx, [[x - w / 2, baseY], [x + w / 2, baseY], [x, baseY - 30 * s]], fill);
  }
}

/** Round leafy tree with a few highlight blobs. */
export function leafyTree(ctx, x, y, s, fill, highlight) {
  rr(ctx, x - 3.5 * s, y - 30 * s, 7 * s, 32 * s, 3, '#5b4030');
  circ(ctx, x, y - 52 * s, 27 * s, fill);
  circ(ctx, x - 22 * s, y - 38 * s, 19 * s, fill);
  circ(ctx, x + 22 * s, y - 38 * s, 19 * s, fill);
  circ(ctx, x - 10 * s, y - 62 * s, 11 * s, highlight);
  circ(ctx, x + 14 * s, y - 46 * s, 8 * s, highlight);
}

/** Lit or dark window with a cross frame. */
export function windowPane(ctx, x, y, w, h, lit, frame = '#2c2118') {
  rr(ctx, x - 2, y - 2, w + 4, h + 4, 3, frame);
  rr(ctx, x, y, w, h, 2, lit ? '#ffd98a' : '#33455c');
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, 'rgba(255,205,110,0.28)');
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, 2, frame);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, 2, frame);
}

/** Little house: walls, pitched roof, door, two windows. */
export function house(ctx, x, y, w, h, wall, roof, litWindows = [true, true]) {
  rr(ctx, x, y - h, w, h, 3, wall);
  poly(ctx, [[x - 7, y - h + 2], [x + w + 7, y - h + 2], [x + w / 2, y - h - h * 0.52]], roof);
  rr(ctx, x + w / 2 - 8, y - 30, 16, 30, 6, '#4a3423');
  circ(ctx, x + w / 2 + 4.5, y - 15, 2, '#e8b34b');
  windowPane(ctx, x + 10, y - h + 16, 17, 20, litWindows[0]);
  windowPane(ctx, x + w - 27, y - h + 16, 17, 20, litWindows[1]);
}

/** Simple fish, nose pointing +x, optionally flipped. */
export function fish(ctx, x, y, s, body, fin, flip = false, stripe = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  poly(ctx, [[-14, 0], [-26, -11], [-26, 11]], fin); // tail
  ell(ctx, 0, 0, 19, 10.5, body);
  poly(ctx, [[-2, -8], [6, -17], [10, -7]], fin); // dorsal fin
  if (stripe) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 10.5, 0, 0, Math.PI * 2);
    ctx.clip();
    rr(ctx, 2, -12, 6, 24, 3, stripe);
    rr(ctx, -10, -12, 5, 24, 2.5, stripe);
    ctx.restore();
  }
  circ(ctx, 11, -2.5, 2.6, '#10222e');
  circ(ctx, 11.9, -3.4, 1, '#ffffff');
  ctx.beginPath();
  ctx.arc(4, 0, 8, -0.9, 0.9);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(10,30,40,0.35)';
  ctx.stroke();
  ctx.restore();
}

/** Toothed gear with a hub hole. */
export function gear(ctx, x, y, r, teeth, fill, rot = 0, hole = '#101d2e') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rad = i % 4 === 1 || i % 4 === 2 ? r : r * 0.82;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  circ(ctx, 0, 0, r * 0.34, hole);
  circ(ctx, 0, 0, r * 0.16, fill);
  ctx.restore();
}

/** Hot-air balloon with striped envelope and basket. */
export function balloon(ctx, x, y, s, colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 36, 0, 0, Math.PI * 2);
  ctx.clip();
  const stripes = colors.length;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(-30 + (60 / stripes) * i, -38, 60 / stripes + 1, 76);
  }
  ell(ctx, -12, -14, 9, 16, 'rgba(255,255,255,0.28)');
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  strokeLine(ctx, -14, 30, -8, 48, 1.8, '#4a3423');
  strokeLine(ctx, 14, 30, 8, 48, 1.8, '#4a3423');
  rr(ctx, -10, 48, 20, 15, 3, '#8a5a33');
  rr(ctx, -10, 52, 20, 3.5, 1.5, '#6e4525');
  ctx.restore();
}

/** Butterfly with two wing pairs; `flap` in [0,1] narrows the wings. */
export function butterfly(ctx, x, y, s, wing, spot, flap = 0.3) {
  const spread = 1 - flap * 0.45;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (const dir of [-1, 1]) {
    ell(ctx, dir * 11 * spread, -7, 12 * spread, 8, wing, dir * -0.5);
    ell(ctx, dir * 9 * spread, 7, 9 * spread, 6.5, wing, dir * 0.5);
    circ(ctx, dir * 12 * spread, -8, 3.2, spot);
    circ(ctx, dir * 8 * spread, 7, 2.4, spot);
  }
  ell(ctx, 0, 0, 3, 11, '#2c2118');
  circ(ctx, 0, -12, 3.6, '#2c2118');
  strokeLine(ctx, 0, -14, -7, -21, 1.4, '#2c2118');
  strokeLine(ctx, 0, -14, 7, -21, 1.4, '#2c2118');
  ctx.restore();
}

/** Heart shape, used by the HUD and the garden hedges. */
export function heart(ctx, x, y, s, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-15, -3, -11, -14, -5, -14);
  ctx.bezierCurveTo(-1.5, -14, 0, -10, 0, -8);
  ctx.bezierCurveTo(0, -10, 1.5, -14, 5, -14);
  ctx.bezierCurveTo(11, -14, 15, -3, 0, 9);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** Wavy water line segment. */
export function waveLine(ctx, x, y, length, amp, color, width = 2.4, phase = 0) {
  ctx.beginPath();
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const px = x + (length * i) / steps;
    const py = y + Math.sin(phase + (i / steps) * Math.PI * 3) * amp;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Five-armed starfish with dotted texture. */
export function starfish(ctx, x, y, r, fill, dot) {
  star5(ctx, x, y, r, fill, -Math.PI / 2);
  circ(ctx, x, y, r * 0.22, dot);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    circ(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.1, dot);
  }
}

/** Branching coral: a trunk splitting into rounded fingers. */
export function coralBranch(ctx, x, y, s, fill, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ctx.lineCap = 'round';
  ctx.strokeStyle = fill;
  const limbs = [
    [0, 0, -4, -34, 11],
    [-3, -22, -20, -44, 8],
    [-2, -28, 12, -52, 8],
    [10, -44, 22, -62, 6],
    [-16, -38, -28, -56, 6],
  ];
  for (const [x1, y1, x2, y2, w] of limbs) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 3, (y1 + y2) / 2, x2, y2);
    ctx.lineWidth = w;
    ctx.stroke();
    circ(ctx, x2, y2, w * 0.52, fill);
  }
  ctx.restore();
}

/** Swaying seaweed fronds from a base point. */
export function seaweed(ctx, x, y, h, fill, sway = 0) {
  for (const [dx, hh, w] of [[-9, 0.75, 7], [0, 1, 9], [9, 0.62, 6]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.bezierCurveTo(
      x + dx - 10 + sway, y - h * hh * 0.4,
      x + dx + 12 + sway, y - h * hh * 0.7,
      x + dx + sway * 1.6, y - h * hh,
    );
    ctx.lineWidth = w;
    ctx.strokeStyle = fill;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}
