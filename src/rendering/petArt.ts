/**
 * Pet art: small chunky creatures drawn with canvas paths (original designs),
 * seen from slightly above and in front so their faces read on a phone.
 * Body radius is about 12 units around the origin; the caller scales.
 */
import type { PetId } from '../data/pets';

const TAU = Math.PI * 2;
const INK = '#1c2a30';

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, stroke = true): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, stroke = true, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function poly(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, fill: string, stroke = true): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

/** Two eyes with a shine; `blink` closes them. */
function eyes(ctx: CanvasRenderingContext2D, x: number, y: number, gap: number, r: number, blink: boolean): void {
  for (const dx of [-gap, gap]) {
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(x + dx - r, y);
      ctx.lineTo(x + dx + r, y);
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      continue;
    }
    circle(ctx, x + dx, y, r, INK, false);
    circle(ctx, x + dx + r * 0.35, y - r * 0.35, r * 0.38, '#ffffff', false);
  }
}

type Draw = (ctx: CanvasRenderingContext2D, t: number, cast: number, blink: boolean) => void;

const ART: Record<PetId, Draw> = {
  // Round little robot with a visor and a glowing antenna.
  sparky(ctx, t, cast, blink) {
    for (const dx of [-7, 7]) ellipse(ctx, dx, 11, 3.5, 2.5, '#4a5a62');
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(2, -19);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    const glow = cast > 0 ? 1 : 0.55 + Math.sin(t * 6) * 0.25;
    ctx.globalAlpha = glow * 0.5;
    circle(ctx, 2, -20, 7, '#7fd3ff', false);
    ctx.globalAlpha = 1;
    circle(ctx, 2, -20, 3.5, '#e8fbff');
    circle(ctx, 0, 0, 12, '#7fd3ff');
    ellipse(ctx, 0, -4, 9, 3, 'rgba(255,255,255,0.35)', false);
    ctx.beginPath();
    ctx.roundRect(-8, -3, 16, 8, 4);
    ctx.fillStyle = '#1c3440';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    const c = cast > 0 ? '#fff6a0' : '#9ff2ff';
    if (blink) {
      ctx.fillStyle = c;
      ctx.fillRect(-5, 1, 4, 1.5);
      ctx.fillRect(1, 1, 4, 1.5);
    } else {
      circle(ctx, -3, 1, 2.2, c, false);
      circle(ctx, 3, 1, 2.2, c, false);
    }
  },
  // Mossy turtle-blob with a leaf sprout.
  mossy(ctx, t, _cast, blink) {
    for (const dx of [-8, 8]) ellipse(ctx, dx, 10, 4, 3, '#5c9a4a');
    ellipse(ctx, 0, 1, 13, 11, '#4f8a3c');
    circle(ctx, -5, -3, 3, '#7ddc7a', false);
    circle(ctx, 5, 1, 2.5, '#7ddc7a', false);
    circle(ctx, -1, 5, 2, '#9be87a', false);
    ellipse(ctx, 0, 7, 8, 6, '#b8e29a');
    eyes(ctx, 0, 6, 3.5, 1.8, blink);
    const sway = Math.sin(t * 3) * 0.25;
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(sway);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -5);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3c6a2c';
    ctx.stroke();
    ellipse(ctx, 4, -7, 5, 2.5, '#7ddc7a', true, -0.5);
    ellipse(ctx, -4, -6, 4, 2, '#9be87a', true, 0.5);
    ctx.restore();
  },
  // Plump purple bird with a crest and a long tail.
  magpie(ctx, t, cast, blink) {
    poly(ctx, [[-8, 6], [-18, 12], [-16, 4]], '#6a4aa0');
    circle(ctx, 0, 1, 12, '#a77bea');
    ellipse(ctx, 2, 5, 7, 6, '#efe4ff', false);
    const flap = cast > 0 ? Math.sin(t * 40) * 0.6 : Math.sin(t * 5) * 0.15;
    ctx.save();
    ctx.translate(-6, 2);
    ctx.rotate(-0.4 + flap);
    ellipse(ctx, -2, 0, 7, 4, '#7a55c0');
    ctx.restore();
    poly(ctx, [[-2, -11], [1, -18], [3, -11]], '#7a55c0');
    poly(ctx, [[2, -11], [7, -16], [6, -9]], '#7a55c0');
    eyes(ctx, 2, -2, 4, 2, blink);
    poly(ctx, [[0, 2], [8, 3.5], [0, 5.5]], '#ffb347');
  },
  // Fox kit with a flame for a tail.
  ember(ctx, t, cast, blink) {
    const f = Math.sin(t * 14) * 1.5 + (cast > 0 ? 3 : 0);
    poly(ctx, [[-9, 4], [-20, -2 - f], [-15, 4], [-21, 8 + f * 0.5], [-10, 10]], '#ff6a2a');
    poly(ctx, [[-10, 5], [-16, 2 - f * 0.5], [-14, 7]], '#ffd45e', false);
    ellipse(ctx, 0, 3, 12, 10, '#ff8a3d');
    poly(ctx, [[-9, -4], [-8, -16], [-2, -7]], '#ff8a3d');
    poly(ctx, [[9, -4], [8, -16], [2, -7]], '#ff8a3d');
    poly(ctx, [[-7.5, -6], [-7, -12], [-4, -7]], '#3a1a10', false);
    poly(ctx, [[7.5, -6], [7, -12], [4, -7]], '#3a1a10', false);
    ellipse(ctx, 0, 6, 7, 5, '#fff1d8', false);
    eyes(ctx, 0, 0, 4.5, 2, blink);
    circle(ctx, 0, 4.5, 1.6, INK, false);
  },
  // Snowball penguin with an ice crystal on its head.
  frosty(ctx, t, cast, blink) {
    for (const dx of [-5, 5]) ellipse(ctx, dx, 12, 3.5, 2, '#ffb347');
    ellipse(ctx, 0, 1, 12, 12, '#2f4f6a');
    ellipse(ctx, 0, 4, 9, 9, '#f4fbff', false);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 11, 3);
      ctx.rotate(s * (0.3 + (cast > 0 ? Math.sin(t * 30) * 0.4 : 0)));
      ellipse(ctx, 0, 0, 3, 6, '#2f4f6a');
      ctx.restore();
    }
    eyes(ctx, 0, -2, 4, 1.9, blink);
    poly(ctx, [[-2.5, 1], [2.5, 1], [0, 4.5]], '#ffb347');
    const spin = t * 1.5;
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(spin);
    poly(ctx, [[0, -5], [2, 0], [0, 5], [-2, 0]], '#bfefff');
    poly(ctx, [[-5, 0], [0, 2], [5, 0], [0, -2]], '#e8fbff');
    ctx.restore();
  },
  // Stocky bulldog with a spiked collar.
  brutus(ctx, _t, cast, blink) {
    for (const dx of [-7, 7]) ellipse(ctx, dx, 11, 4, 3, '#c49a52');
    ellipse(ctx, 0, 2, 14, 11, '#e0b46a');
    ellipse(ctx, -12, -4, 4, 6, '#6b4a2a', true, 0.5);
    ellipse(ctx, 12, -4, 4, 6, '#6b4a2a', true, -0.5);
    ellipse(ctx, 0, 6, 8, 5, '#f6e3c0', false);
    eyes(ctx, 0, -1, 5, 2, blink || cast > 0);
    if (cast > 0) {
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.lineTo(-3, -3);
      ctx.moveTo(8, -5);
      ctx.lineTo(3, -3);
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ellipse(ctx, 0, 4, 3, 2, INK, false);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, 8, 2, 2.5);
    ctx.fillRect(2, 8, 2, 2.5);
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(0, 15, 10, 10);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c0392b';
    ctx.stroke();
    ctx.fillStyle = '#ffd45e';
    for (const dx of [-6, 0, 6]) ctx.fillRect(dx - 1.5, 11 + (dx === 0 ? 1.5 : 0), 3, 3);
  },
};

/**
 * Draws a pet at the origin (shadow included). `t` is in seconds; `cast` > 0
 * plays the ability pose; `face` -1 mirrors it to look left.
 */
export function drawPet(ctx: CanvasRenderingContext2D, id: PetId, t: number, cast = 0, face = 1): void {
  ctx.save();
  ellipse(ctx, 0, 15, 11, 3.5, 'rgba(0,0,0,0.28)', false);
  const hop = Math.abs(Math.sin(t * 5)) * 3 + (cast > 0 ? Math.sin(cast * 20) * 1.5 : 0);
  const squash = 1 + (cast > 0 ? 0.08 : 0);
  ctx.translate(0, -hop);
  ctx.scale(face < 0 ? -squash : squash, 1 / squash);
  const blink = (t % 3.2) < 0.12;
  ART[id](ctx, t, cast, blink);
  ctx.restore();
}
