import type { PassiveId } from '../data/passives';
import { BASE_WEAPON_IDS, WEAPONS, type EvolvedWeaponId, type WeaponId } from '../data/weapons';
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
  laserBeam(ctx) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff4a6a';
    ctx.lineWidth = 9;
    line(ctx, [[-16, 14], [18, -14]]);
    ctx.stroke();
    ctx.strokeStyle = '#fff2f4';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-15, 13, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#5a6a70';
    ctx.fill();
    ctx.strokeStyle = '#1c2a30';
    ctx.lineWidth = 2;
    ctx.stroke();
  },
  volatileCore(ctx) {
    ctx.fillStyle = '#ff8a3d';
    line(ctx, Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 19 : 11;
      return [Math.cos(a) * r, Math.sin(a) * r] as const;
    }), true);
    ctx.fill();
    ctx.strokeStyle = '#7a2a14';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fff1b8';
    ctx.fill();
  },
  staticField(ctx) {
    ctx.strokeStyle = '#7fe3ff';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#e8fbff';
    ctx.fill();
    line(ctx, [[2, -8], [-4, 1], [1, 1], [-2, 8], [5, -1], [0, -1]], true);
    ctx.fillStyle = '#2b8fbf';
    ctx.fill();
  },
  attackDrones(ctx) {
    ctx.strokeStyle = 'rgba(232,238,240,0.8)';
    ctx.lineWidth = 2.5;
    for (const [x, y] of [[-12, -9], [12, -9], [-12, 9], [12, 9]] as const) {
      line(ctx, [[x - 7, y], [x + 7, y]]);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.roundRect(-11, -8, 22, 16, 5);
    ctx.fillStyle = '#5fd0a8';
    ctx.fill();
    ctx.strokeStyle = '#1c2a30';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ff5a4a';
    ctx.fill();
  },
  chainSpark(ctx) {
    ctx.lineJoin = 'round';
    line(ctx, [[-18, -12], [-6, -4], [-10, 4], [4, 6], [0, 14], [18, 12]]);
    ctx.strokeStyle = '#7fb8ff';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    for (const [x, y] of [[-18, -12], [4, 6], [18, 12]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#c9655a';
      ctx.fill();
    }
  },
  boomerangDisc(ctx) {
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#7fe3ff';
    ctx.fill();
    ctx.strokeStyle = '#1c2a30';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = '#e8fbff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      line(ctx, [[Math.cos(a) * 5, Math.sin(a) * 5], [Math.cos(a + 0.6) * 15, Math.sin(a + 0.6) * 15]]);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#1c2a30';
    ctx.fill();
  },
  proximityMines(ctx) {
    ctx.beginPath();
    ctx.arc(0, 2, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#4a5a62';
    ctx.fill();
    ctx.strokeStyle = '#1c2a30';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd45e';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      ctx.fillRect(Math.cos(a) * 14 - 3, 2 + Math.sin(a) * 14 - 3, 6, 6);
    }
    ctx.beginPath();
    ctx.arc(0, 2, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff4a3a';
    ctx.fill();
  },
  frostNova(ctx) {
    ctx.strokeStyle = '#e8fbff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      line(ctx, [[0, 0], [cx * 18, cy * 18]]);
      ctx.stroke();
      line(ctx, [[cx * 11 - cy * 5, cy * 11 + cx * 5], [cx * 14, cy * 14], [cx * 11 + cy * 5, cy * 11 - cx * 5]]);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#7fd3ff';
    ctx.fill();
  },
  missilePod(ctx) {
    for (const dy of [-8, 8]) {
      ctx.save();
      ctx.translate(dy === -8 ? -3 : 3, dy);
      ctx.rotate(-0.5);
      line(ctx, [[-14, -3], [-20, 0], [-14, 3]], true);
      ctx.fillStyle = '#ffb347';
      ctx.fill();
      line(ctx, [[16, 0], [10, -5], [-14, -5], [-14, 5], [10, 5]], true);
      ctx.fillStyle = '#e8eef0';
      ctx.fill();
      ctx.strokeStyle = '#1c2a30';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e8574b';
      ctx.fillRect(5, -5, 4, 10);
      ctx.restore();
    }
  },
  thunderCall(ctx) {
    ctx.fillStyle = '#5c6f86';
    ctx.beginPath();
    ctx.arc(-7, -9, 8, 0, Math.PI * 2);
    ctx.arc(5, -11, 10, 0, Math.PI * 2);
    ctx.arc(13, -6, 6, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, [[3, -4], [-6, 8], [0, 8], [-4, 20], [9, 4], [3, 4], [7, -4]], true);
    ctx.fillStyle = '#ffe680';
    ctx.fill();
    ctx.strokeStyle = '#8a6a12';
    ctx.lineWidth = 1.5;
    ctx.stroke();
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
  prismLance(ctx) {
    evoGlow(ctx, '#ff7ad9');
    ctx.lineCap = 'round';
    const colors = ['#ff4a6a', '#ffd45e', '#5dffb0', '#5ac8ff', '#c77bff'];
    colors.forEach((c, i) => {
      const a = -0.95 + i * 0.22;
      ctx.strokeStyle = c;
      ctx.lineWidth = 5;
      line(ctx, [[-12, 12], [-12 + Math.cos(a) * 34, 12 + Math.sin(a) * 34]]);
      ctx.stroke();
    });
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    line(ctx, [[-12, 12], [12, -12]]);
    ctx.stroke();
    line(ctx, [[-12, 3], [-4, 12], [-12, 21], [-20, 12]], true);
    ctx.lineWidth = 2;
    ctx.fillStyle = '#e8f4ff';
    ctx.fill();
    ctx.strokeStyle = '#5a3a90';
    ctx.stroke();
  },
  cataclysmCore(ctx) {
    evoGlow(ctx, '#c77bff');
    ctx.fillStyle = '#b05cff';
    line(ctx, Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      const r = i % 2 === 0 ? 21 : 12;
      return [Math.cos(a) * r, Math.sin(a) * r] as const;
    }), true);
    ctx.fill();
    ctx.strokeStyle = '#ffd45e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#ff8ae0';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  },
  stormShroud(ctx) {
    evoGlow(ctx, '#b57bff');
    ctx.strokeStyle = '#ffd45e';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#4b2a80';
    ctx.fill();
    ctx.strokeStyle = '#d6b8ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, [[3, -10], [-5, 1], [1, 1], [-3, 10], [6, -2], [0, -2]], true);
    ctx.fillStyle = '#fff4c2';
    ctx.fill();
  },
  droneLegion(ctx) {
    evoGlow(ctx, '#ffc23d');
    for (const [dx, dy, k] of [[-11, -10, 0.6], [11, -10, 0.6], [0, 6, 0.95]] as const) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.scale(k, k);
      ctx.strokeStyle = 'rgba(255,244,194,0.85)';
      ctx.lineWidth = 2.5;
      for (const [x, y] of [[-12, -9], [12, -9], [-12, 9], [12, 9]] as const) {
        line(ctx, [[x - 7, y], [x + 7, y]]);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(-11, -8, 22, 16, 5);
      ctx.fillStyle = '#ffc23d';
      ctx.fill();
      ctx.strokeStyle = '#5a3008';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5a2a';
      ctx.fill();
      ctx.restore();
    }
  },
  stormWeb(ctx) {
    evoGlow(ctx, '#c77bff');
    const nodes = [[-16, -13], [14, -15], [0, 0], [-15, 14], [16, 12]] as const;
    ctx.lineJoin = 'round';
    for (const [a, b] of [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1], [3, 4]] as const) {
      const p = nodes[a];
      const q = nodes[b];
      const mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.15;
      const my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.15;
      line(ctx, [[p[0], p[1]], [mx, my], [q[0], q[1]]]);
      ctx.strokeStyle = '#c77bff';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    for (const [x, y] of nodes) {
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd45e';
      ctx.fill();
    }
  },
  razorHalo(ctx) {
    evoGlow(ctx, '#ffc23d');
    line(ctx, Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 === 0 ? 20 : 15;
      return [Math.cos(a) * r, Math.sin(a) * r] as const;
    }), true);
    ctx.fillStyle = '#ffc23d';
    ctx.fill();
    ctx.strokeStyle = '#a0520f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#fff4c2';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ff5a2a';
    ctx.fill();
  },
  carpetMines(ctx) {
    evoGlow(ctx, '#ffc23d');
    for (const [x, y, r] of [[-10, -9, 8], [10, -9, 8], [0, 8, 11]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#6b4a12';
      ctx.fill();
      ctx.strokeStyle = '#ffd45e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ff6a2a';
      ctx.fill();
    }
  },
  absoluteZero(ctx) {
    evoGlow(ctx, '#5a9bff');
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.strokeStyle = '#7fb0ff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      line(ctx, [[0, 0], [cx * 16, cy * 16]]);
      ctx.stroke();
      line(ctx, [[cx * 9 - cy * 4, cy * 9 + cx * 4], [cx * 12, cy * 12], [cx * 9 + cy * 4, cy * 9 - cx * 4]]);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#2a5ad0';
    ctx.fill();
  },
  missileStorm(ctx) {
    evoGlow(ctx, '#ff6a2a');
    for (const [dx, dy, k] of [[-6, -12, 0.65], [8, -2, 0.65], [-4, 10, 0.85]] as const) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(-0.5);
      ctx.scale(k, k);
      line(ctx, [[-14, -4], [-26, 0], [-14, 4]], true);
      ctx.fillStyle = '#ff6a2a';
      ctx.fill();
      line(ctx, [[16, 0], [10, -5], [-14, -5], [-14, 5], [10, 5]], true);
      ctx.fillStyle = '#3a2430';
      ctx.fill();
      ctx.strokeStyle = '#ffd45e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffc23d';
      ctx.fillRect(5, -5, 4, 10);
      ctx.restore();
    }
  },
  skyfall(ctx) {
    evoGlow(ctx, '#c77bff');
    ctx.fillStyle = '#3a2a5a';
    ctx.beginPath();
    ctx.arc(-9, -12, 8, 0, Math.PI * 2);
    ctx.arc(3, -14, 10, 0, Math.PI * 2);
    ctx.arc(13, -10, 7, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-9, 7]) {
      ctx.save();
      ctx.translate(dx, 0);
      line(ctx, [[3, -6], [-5, 6], [0, 6], [-3, 18], [8, 2], [3, 2], [6, -6]], true);
      ctx.fillStyle = '#d6b8ff';
      ctx.fill();
      ctx.strokeStyle = '#ffd45e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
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

/** Badge colours: evolved gold, weapons warm, passives cool. */
const PASSIVES = new Set<string>(['powerCore', 'rapidTrigger', 'armorPlating', 'sprintBoots', 'magnetCoil', 'nanoRepair']);
const EVOLVED = new Set<string>(BASE_WEAPON_IDS.map((id) => WEAPONS[id].evolution?.into).filter((id): id is EvolvedWeaponId => !!id));

/** Rounded badge behind the glyph: gradient body, rim light, dark outline. */
function badge(ctx: CanvasRenderingContext2D, id: string): void {
  const [top, bottom, rim] = EVOLVED.has(id) ? ['#6b4a12', '#2a1a06', '#ffd45e'] : PASSIVES.has(id) ? ['#24485a', '#0f2029', '#7fd3ff'] : id === 'heal' ? ['#4a2a2a', '#1e1010', '#ff8a7a'] : ['#3b3048', '#16121c', '#e8a0ff'];
  ctx.beginPath();
  ctx.roundRect(-23, -23, 46, 46, 12);
  const g = ctx.createLinearGradient(0, -23, 0, 23);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rim;
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.globalAlpha = 0.12;
  ctx.beginPath();
  ctx.ellipse(0, -13, 18, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Draws an icon into a new canvas of `cssSize` px (crisp on high-DPR screens). */
export function createIcon(id: WeaponId | PassiveId | 'heal', cssSize: number, framed = true): HTMLCanvasElement {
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
    if (framed) {
      badge(ctx, id);
      ctx.scale(0.8, 0.8);
    }
    ctx.save();
    ICONS[id](ctx);
    ctx.restore();
  }
  return canvas;
}
