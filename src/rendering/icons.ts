import type { PassiveId } from '../data/passives';
import type { WeaponId } from '../data/weapons';
import { PALETTE } from './palette';

/**
 * Card and HUD icons, drawn with Canvas vector commands (original art).
 * Each draw function works in a 48×48 box centred on the origin.
 */
type IconDraw = (ctx: CanvasRenderingContext2D) => void;

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, close = false): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (close) ctx.closePath();
}

/** Soft halo behind evolved weapon icons. */
function evoGlow(ctx: CanvasRenderingContext2D, color: string): void {
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 23);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = g;
  ctx.fillRect(-24, -24, 48, 48);
  ctx.globalAlpha = 1;
}

const ICONS: Record<WeaponId | PassiveId | 'heal', IconDraw> = {
  seekerDart(ctx) {
    ctx.rotate(-Math.PI / 4);
    line(ctx, [[16, 0], [-2, -8], [-8, 0], [-2, 8]], true);
    ctx.fillStyle = '#ffd27a';
    ctx.fill();
    ctx.strokeStyle = '#8a5412';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217,156,67,0.7)';
    ctx.lineWidth = 3;
    line(ctx, [[-10, 0], [-20, 0]]);
    ctx.stroke();
  },
  scattergun(ctx) {
    ctx.fillStyle = PALETTE.cream;
    for (const [x, y] of [[10, -12], [14, 0], [10, 12], [2, -6], [4, 6]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5a6a70';
    ctx.fillRect(-20, -5, 18, 10);
    ctx.fillStyle = '#8d6b45';
    ctx.fillRect(-20, 3, 8, 10);
  },
  orbitOrbs(ctx) {
    ctx.strokeStyle = 'rgba(114,196,160,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    for (const a of [0.3, 0.3 + (Math.PI * 2) / 3, 0.3 + (Math.PI * 4) / 3]) {
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#8fe0bd';
      ctx.fill();
      ctx.strokeStyle = '#1f5a46';
      ctx.stroke();
    }
  },
  powerCore(ctx) {
    line(ctx, [[0, -18], [15, -9], [15, 9], [0, 18], [-15, 9], [-15, -9]], true);
    ctx.fillStyle = '#3b2a1a';
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    line(ctx, [[3, -11], [-6, 2], [1, 2], [-3, 12], [7, -2], [0, -2]], true);
    ctx.fillStyle = PALETTE.amber;
    ctx.fill();
  },
  rapidTrigger(ctx) {
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const y of [-10, 0, 10]) {
      line(ctx, [[-14, y], [4, y]]);
      ctx.stroke();
      line(ctx, [[8, y - 5], [16, y], [8, y + 5]]);
      ctx.stroke();
    }
  },
  armorPlating(ctx) {
    line(ctx, [[0, -18], [15, -11], [13, 6], [0, 18], [-13, 6], [-15, -11]], true);
    ctx.fillStyle = '#6f7c84';
    ctx.fill();
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.danger;
    ctx.fillRect(-3, -9, 6, 18);
    ctx.fillRect(-9, -3, 18, 6);
  },
  sprintBoots(ctx) {
    line(ctx, [[-10, -16], [2, -16], [2, 4], [16, 8], [16, 16], [-10, 16]], true);
    ctx.fillStyle = '#8d6b45';
    ctx.fill();
    ctx.strokeStyle = '#4c3824';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2.5;
    for (const y of [-8, 0]) {
      line(ctx, [[-20, y], [-14, y]]);
      ctx.stroke();
    }
  },
  magnetCoil(ctx) {
    ctx.lineWidth = 8;
    ctx.strokeStyle = PALETTE.danger;
    ctx.beginPath();
    ctx.arc(0, -2, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.danger;
    ctx.fillRect(-15, -3, 8, 10);
    ctx.fillRect(7, -3, 8, 10);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(-15, 7, 8, 7);
    ctx.fillRect(7, 7, 8, 7);
  },
  nanoRepair(ctx) {
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#24523f';
    ctx.fill();
    ctx.strokeStyle = PALETTE.xp;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.xp;
    ctx.fillRect(-3, -10, 6, 20);
    ctx.fillRect(-10, -3, 20, 6);
  },
  hunterSwarm(ctx) {
    evoGlow(ctx, '#ff8a3d');
    for (const [dx, dy, k] of [[-8, 8, 0.7], [8, -8, 0.7], [0, 0, 1]] as const) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(-Math.PI / 4);
      ctx.scale(k, k);
      line(ctx, [[16, 0], [-2, -8], [-8, 0], [-2, 8]], true);
      ctx.fillStyle = '#ffb15e';
      ctx.fill();
      ctx.strokeStyle = '#8a2c12';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  },
  novaBlaster(ctx) {
    evoGlow(ctx, '#6fd0ff');
    ctx.fillStyle = '#cdf2ff';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 15, Math.sin(a) * 15, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#3aa6e0';
    ctx.fill();
    ctx.strokeStyle = '#eaf9ff';
    ctx.lineWidth = 2;
    ctx.stroke();
  },
  gravityRing(ctx) {
    evoGlow(ctx, '#b57bff');
    ctx.strokeStyle = 'rgba(190,140,255,0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1846';
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = 0.2 + (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 15, Math.sin(a) * 15, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#d6b8ff';
      ctx.fill();
      ctx.strokeStyle = '#4b2a80';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  },
  heal(ctx) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(-16, -12, 32, 26);
    ctx.fillStyle = PALETTE.danger;
    ctx.fillRect(-3, -8, 6, 18);
    ctx.fillRect(-9, -2, 18, 6);
  },
};

/** Draws an icon into a new canvas of `cssSize` px (crisp on high-DPR screens). */
export function createIcon(id: WeaponId | PassiveId | 'heal', cssSize: number): HTMLCanvasElement {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const k = canvas.width / 48;
    ctx.scale(k, k);
    ctx.translate(24, 24);
    ICONS[id](ctx);
  }
  return canvas;
}
