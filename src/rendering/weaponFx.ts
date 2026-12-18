/**
 * Procedural visuals for the Phase 8 weapons: projectiles that are cheap to
 * draw directly (disc, missile, mine, drone shot), the field, drones and the
 * line/burst effects. Everything is a few canvas calls, no images.
 */
import type { Effect } from '../game/entities/Effect';
import type { ProjectileVisual } from '../game/entities/Projectile';

const TAU = Math.PI * 2;
const OUTLINE = '#1c2a30';

/** Evolved palette: [main, light, dark accent]. */
const EVO_GOLD = ['#ffc23d', '#fff4c2', '#a0520f'] as const;

export function drawShot(ctx: CanvasRenderingContext2D, v: ProjectileVisual, x: number, y: number, vx: number, vy: number, r: number, age: number, now: number, evo = false): void {
  ctx.save();
  ctx.translate(x, y);
  switch (v) {
    case 'disc': {
      ctx.rotate(age * 18);
      if (evo) {
        // Razor saw: spiked gold ring with a hot glow.
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU;
          const rr = i % 2 === 0 ? r * 1.22 : r * 0.92;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.shadowColor = '#ffb020';
        ctx.shadowBlur = 12;
        ctx.fillStyle = EVO_GOLD[0];
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2;
        ctx.strokeStyle = EVO_GOLD[2];
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.55, 0, TAU);
        ctx.fillStyle = EVO_GOLD[1];
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.25, 0, TAU);
        ctx.fillStyle = '#ff5a2a';
        ctx.fill();
        break;
      }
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
      const f = (evo ? 12 : 6) + Math.sin(now * 0.05) * 2;
      ctx.moveTo(-r, -3);
      ctx.lineTo(-r - f - 4, 0);
      ctx.lineTo(-r, 3);
      ctx.fillStyle = evo ? '#ff6a2a' : '#ffb347';
      ctx.fill();
      if (evo) {
        ctx.beginPath();
        ctx.moveTo(-r, -1.5);
        ctx.lineTo(-r - f * 0.6, 0);
        ctx.lineTo(-r, 1.5);
        ctx.fillStyle = '#fff4c2';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(r + 4, 0);
      ctx.lineTo(r - 2, -4);
      ctx.lineTo(-r, -4);
      ctx.lineTo(-r, 4);
      ctx.lineTo(r - 2, 4);
      ctx.closePath();
      ctx.fillStyle = evo ? '#3a2430' : '#e8eef0';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.fillStyle = evo ? EVO_GOLD[0] : '#e8574b';
      ctx.fillRect(r - 6, -4, 3, 8);
      if (evo) ctx.fillRect(-r + 2, -4, 3, 8);
      break;
    }
    case 'mine': {
      const armed = age > 0.35;
      if (evo && armed) {
        const k = (now % 900) / 900;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4 + k * 14, 0, TAU);
        ctx.strokeStyle = `rgba(255, 194, 61, ${0.6 * (1 - k)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = evo ? '#6b4a12' : '#4a5a62';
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
      ctx.fillStyle = armed && Math.floor(now / 180) % 2 === 0 ? (evo ? '#fff4c2' : '#ff4a3a') : evo ? '#ff6a2a' : '#7a2a24';
      ctx.fill();
      break;
    }
    case 'droneShot': {
      ctx.rotate(Math.atan2(vy, vx));
      ctx.fillStyle = evo ? '#ffb83d' : '#9dffb0';
      ctx.beginPath();
      ctx.ellipse(evo ? -3 : 0, 0, r + (evo ? 9 : 4), r * 0.7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(1, 0, r, r * 0.35, 0, 0, TAU);
      ctx.fill();
      break;
    }
    case 'fireball': {
      const flick = Math.sin(now * 0.04) * 1.5;
      ctx.rotate(Math.atan2(vy, vx));
      ctx.beginPath();
      ctx.moveTo(r, -r * 0.8);
      ctx.quadraticCurveTo(-r * 3 - flick * 2, 0, r, r * 0.8);
      ctx.fillStyle = 'rgba(255, 106, 42, 0.7)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r + flick * 0.3, 0, TAU);
      ctx.fillStyle = '#ff8a3d';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(1, 0, r * 0.55, 0, TAU);
      ctx.fillStyle = '#fff1b8';
      ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/** Pulsing electric ring around the player. */
export function drawAura(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, now: number, evo = false): void {
  if (evo) {
    drawStorm(ctx, x, y, r, now);
    return;
  }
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

/** Storm Shroud: violet storm disc with arcs crackling inside. */
function drawStorm(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, now: number): void {
  const pulse = 0.5 + Math.sin(now * 0.012) * 0.5;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(180, 110, 255, 0.04)');
  g.addColorStop(0.75, `rgba(170, 100, 255, ${0.12 + pulse * 0.08})`);
  g.addColorStop(1, `rgba(255, 200, 80, ${0.2 + pulse * 0.12})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(255, 214, 110, ${0.55 + pulse * 0.35})`;
  ctx.setLineDash([16, 10]);
  ctx.lineDashOffset = now * 0.08;
  ctx.stroke();
  ctx.setLineDash([]);
  // Arcs that flicker from the inner ring to the edge
  const tick = Math.floor(now / 70);
  ctx.lineJoin = 'round';
  for (let i = 0; i < 5; i++) {
    const a = ((tick * 37 + i * 71) % 360) * (Math.PI / 180);
    lightning(ctx, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a + 0.3) * r, y + Math.sin(a + 0.3) * r, tick + i * 13, 18);
    ctx.strokeStyle = 'rgba(200, 150, 255, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDrone(ctx: CanvasRenderingContext2D, x: number, y: number, now: number, evo = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (evo) {
    ctx.scale(1.25, 1.25);
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.fillStyle = 'rgba(255, 194, 61, 0.18)';
    ctx.fill();
  }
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
  ctx.fillStyle = evo ? EVO_GOLD[0] : '#5fd0a8';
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
      if (fx.evo) {
        // Prism Lance: rainbow body, white-hot core, sparkle at the tip.
        const g = ctx.createLinearGradient(fx.x, fx.y, fx.x2, fx.y2);
        const shift = (t * 2) % 1;
        ['#ff4a6a', '#ffb83d', '#fff06a', '#5dffb0', '#5ac8ff', '#c77bff'].forEach((c, i) => g.addColorStop((i / 5 + shift) % 1, c));
        ctx.strokeStyle = g;
        ctx.lineWidth = fx.size * 2 * (0.7 + fade * 0.6);
        ctx.beginPath();
        ctx.moveTo(fx.x, fx.y);
        ctx.lineTo(fx.x2, fx.y2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = fx.size * 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx.x2, fx.y2, fx.size * (1 + t), 0, TAU);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
        break;
      }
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
      lightning(ctx, fx.x, fx.y, fx.x2, fx.y2, fx.seed + Math.floor(t * 4), fx.evo ? 34 : 26);
      ctx.strokeStyle = fx.evo ? '#c77bff' : '#7fb8ff';
      ctx.lineWidth = fx.evo ? 9 : 6;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case 'strike': {
      ctx.globalAlpha = fade;
      const bolts = fx.evo ? 2 : 1;
      for (let b = 0; b < bolts; b++) {
        lightning(ctx, fx.x + (b === 0 ? 30 : -40), fx.y - 420, fx.x, fx.y, fx.seed + b * 17, 50);
        ctx.strokeStyle = fx.evo ? '#c77bff' : '#ffe680';
        ctx.lineWidth = (fx.evo ? 12 : 8) * fade + 2;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.size * (0.4 + t * 0.7), 0, TAU);
      ctx.fillStyle = fx.evo ? `rgba(200, 140, 255, ${0.4 * fade})` : `rgba(255, 230, 128, ${0.35 * fade})`;
      ctx.fill();
      if (fx.evo) {
        ctx.lineWidth = 3 * fade;
        ctx.strokeStyle = '#ffd45e';
        ctx.stroke();
      }
      break;
    }
    case 'blast': {
      const r = fx.size * (0.35 + t * 0.75);
      const g = ctx.createRadialGradient(fx.x, fx.y, 0, fx.x, fx.y, r);
      if (fx.evo) {
        g.addColorStop(0, `rgba(255, 255, 255, ${fade})`);
        g.addColorStop(0.35, `rgba(255, 120, 220, ${0.9 * fade})`);
        g.addColorStop(0.7, `rgba(140, 70, 255, ${0.6 * fade})`);
        g.addColorStop(1, 'rgba(60, 20, 140, 0)');
      } else {
        g.addColorStop(0, `rgba(255, 245, 200, ${fade})`);
        g.addColorStop(0.45, `rgba(255, 150, 60, ${0.85 * fade})`);
        g.addColorStop(1, 'rgba(200, 60, 40, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.fill();
      if (fx.evo) {
        ctx.lineWidth = 4 * fade;
        ctx.strokeStyle = '#ffd45e';
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.size * (0.5 + t * 0.6), 0, TAU);
        ctx.stroke();
      }
      break;
    }
    case 'heal': {
      // Green ring hugging the hero and plus signs floating up.
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.size * (0.7 + t * 0.4), 0, TAU);
      ctx.lineWidth = 4 * fade + 1;
      ctx.strokeStyle = '#7ddc7a';
      ctx.stroke();
      ctx.fillStyle = '#b8ffb0';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + fx.seed;
        const px = fx.x + Math.cos(a) * fx.size * 0.7;
        const py = fx.y + Math.sin(a) * fx.size * 0.5 - t * 40 - (i % 2) * 8;
        ctx.fillRect(px - 1.5, py - 5, 3, 10);
        ctx.fillRect(px - 5, py - 1.5, 10, 3);
      }
      break;
    }
    case 'fetch': {
      // Ring that closes in on the hero (crystals come with it).
      const r = fx.size * (1 - t * 0.85);
      ctx.globalAlpha = fade * 0.8;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#c9a0ff';
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = t * 60;
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'frost': {
      const r = fx.size * (0.2 + t * 0.8);
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.fillStyle = fx.evo ? 'rgba(90, 150, 255, 0.26)' : 'rgba(160, 225, 255, 0.18)';
      ctx.fill();
      ctx.lineWidth = (fx.evo ? 16 : 10) * fade + 2;
      ctx.strokeStyle = fx.evo ? '#7fb0ff' : '#bfefff';
      ctx.stroke();
      if (fx.evo) {
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, r * 0.6, 0, TAU);
        ctx.lineWidth = 4 * fade;
        ctx.strokeStyle = '#e8f4ff';
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = fx.evo ? 3 : 2;
      const shards = fx.evo ? 14 : 8;
      for (let i = 0; i < shards; i++) {
        const a = (i / shards) * TAU;
        ctx.beginPath();
        ctx.moveTo(fx.x + Math.cos(a) * r * 0.8, fx.y + Math.sin(a) * r * 0.8);
        ctx.lineTo(fx.x + Math.cos(a) * r * (fx.evo ? 1.18 : 1.05), fx.y + Math.sin(a) * r * (fx.evo ? 1.18 : 1.05));
        ctx.stroke();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
