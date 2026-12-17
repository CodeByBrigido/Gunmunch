/**
 * Procedural visuals for the Phase 8 weapons: projectiles that are cheap to
 * draw directly (disc, missile, mine, drone shot), the field, drones and the
 * line/burst effects. Everything is a few canvas calls, no images.
 */
import type { Effect } from '../game/entities/Effect';
import type { ProjectileVisual } from '../game/entities/Projectile';

const TAU = Math.PI * 2;
const OUTLINE = '#1c2a30';

export function drawShot(ctx: CanvasRenderingContext2D, v: ProjectileVisual, x: number, y: number, vx: number, vy: number, r: number, age: number, now: number): void {
  ctx.save();
  ctx.translate(x, y);
  switch (v) {
    case 'disc': {
      ctx.rotate(age * 18);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = '#7fe3ff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
        ctx.lineTo(Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r);
      }
      ctx.strokeStyle = '#e8fbff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, TAU);
      ctx.fillStyle = OUTLINE;
      ctx.fill();
      break;
    }
    case 'missile': {
      ctx.rotate(Math.atan2(vy, vx));
      // Flame
      ctx.beginPath();
      const f = 6 + Math.sin(now * 0.05) * 2;
      ctx.moveTo(-r, -3);
      ctx.lineTo(-r - f - 4, 0);
      ctx.lineTo(-r, 3);
      ctx.fillStyle = '#ffb347';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r + 4, 0);
      ctx.lineTo(r - 2, -4);
      ctx.lineTo(-r, -4);
      ctx.lineTo(-r, 4);
      ctx.lineTo(r - 2, 4);
      ctx.closePath();
      ctx.fillStyle = '#e8eef0';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.fillStyle = '#e8574b';
      ctx.fillRect(r - 6, -4, 3, 8);
      break;
    }
    case 'mine': {
      const armed = age > 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = '#4a5a62';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + Math.PI / 4;
        ctx.fillStyle = '#ffd45e';
        ctx.fillRect(Math.cos(a) * r - 2, Math.sin(a) * r - 2, 4, 4);
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, TAU);
      ctx.fillStyle = armed && Math.floor(now / 180) % 2 === 0 ? '#ff4a3a' : '#7a2a24';
      ctx.fill();
      break;
    }
    case 'droneShot': {
      ctx.rotate(Math.atan2(vy, vx));
      ctx.fillStyle = '#9dffb0';
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 4, r * 0.7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(1, 0, r, r * 0.35, 0, 0, TAU);
      ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/** Pulsing electric ring around the player. */
export function drawAura(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, now: number): void {
  const pulse = 0.5 + Math.sin(now * 0.008) * 0.5;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r);
  g.addColorStop(0, 'rgba(127, 227, 255, 0)');
  g.addColorStop(1, `rgba(127, 227, 255, ${0.14 + pulse * 0.1})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = `rgba(180, 240, 255, ${0.45 + pulse * 0.35})`;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -now * 0.04;
  ctx.stroke();
  ctx.setLineDash([]);
  // A few sparks running around the edge
  ctx.fillStyle = '#e8fbff';
  for (let i = 0; i < 4; i++) {
    const a = now * 0.003 + (i / 4) * TAU;
    ctx.fillRect(x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 4, 4);
  }
  ctx.restore();
}

export function drawDrone(ctx: CanvasRenderingContext2D, x: number, y: number, now: number): void {
  ctx.save();
  ctx.translate(x, y);
  // Rotors
  ctx.strokeStyle = 'rgba(232, 238, 240, 0.7)';
  ctx.lineWidth = 2;
  const spin = now * 0.06;
  for (const [ox, oy] of [[-9, -6], [9, -6], [-9, 6], [9, 6]] as const) {
    ctx.beginPath();
    ctx.moveTo(ox + Math.cos(spin) * 5, oy + Math.sin(spin) * 2);
    ctx.lineTo(ox - Math.cos(spin) * 5, oy - Math.sin(spin) * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(-8, -6, 16, 12, 4);
  ctx.fillStyle = '#5fd0a8';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, TAU);
  ctx.fillStyle = '#ff5a4a';
  ctx.fill();
  ctx.restore();
}

/** Zig-zag lightning from (x1,y1) to (x2,y2). */
function lightning(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, seed: number, jag: number): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(3, Math.round(len / 22));
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const off = (((seed * (i + 3) * 9301 + 49297) % 233280) / 233280 - 0.5) * jag;
    ctx.lineTo(x1 + dx * t + nx * off, y1 + dy * t + ny * off);
  }
  ctx.lineTo(x2, y2);
}

export function drawEffect(ctx: CanvasRenderingContext2D, fx: Effect, t: number): void {
  const fade = 1 - t;
  ctx.save();
  switch (fx.kind) {
    case 'beam': {
      ctx.lineCap = 'round';
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#ff4a6a';
      ctx.lineWidth = fx.size * 2 * (0.6 + fade * 0.6);
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
      ctx.strokeStyle = '#fff2f4';
      ctx.lineWidth = fx.size * 0.7;
      ctx.stroke();
      break;
    }
    case 'bolt': {
      ctx.globalAlpha = fade;
      ctx.lineJoin = 'round';
      lightning(ctx, fx.x, fx.y, fx.x2, fx.y2, fx.seed + Math.floor(t * 4), 26);
      ctx.strokeStyle = '#7fb8ff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case 'strike': {
      ctx.globalAlpha = fade;
      lightning(ctx, fx.x + 30, fx.y - 420, fx.x, fx.y, fx.seed, 50);
      ctx.strokeStyle = '#ffe680';
      ctx.lineWidth = 8 * fade + 2;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.size * (0.4 + t * 0.7), 0, TAU);
      ctx.fillStyle = `rgba(255, 230, 128, ${0.35 * fade})`;
      ctx.fill();
      break;
    }
    case 'blast': {
      const r = fx.size * (0.35 + t * 0.75);
      const g = ctx.createRadialGradient(fx.x, fx.y, 0, fx.x, fx.y, r);
      g.addColorStop(0, `rgba(255, 245, 200, ${fade})`);
      g.addColorStop(0.45, `rgba(255, 150, 60, ${0.85 * fade})`);
      g.addColorStop(1, 'rgba(200, 60, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.fill();
      break;
    }
    case 'frost': {
      const r = fx.size * (0.2 + t * 0.8);
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.fillStyle = 'rgba(160, 225, 255, 0.18)';
      ctx.fill();
      ctx.lineWidth = 10 * fade + 2;
      ctx.strokeStyle = '#bfefff';
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(fx.x + Math.cos(a) * r * 0.8, fx.y + Math.sin(a) * r * 0.8);
        ctx.lineTo(fx.x + Math.cos(a) * r * 1.05, fx.y + Math.sin(a) * r * 1.05);
        ctx.stroke();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
