import type { EnemyId } from './enemies';
import { MISSION_1, MISSION_2, MISSION_3, type ChapterDef, type MissionDef } from './missions';
import { stageBiome, STAGES_PER_MAP, THEMES, type ThemeDef } from './themes';

/** A map of the campaign: a theme and its seven stages. */
export interface MapDef extends ChapterDef {
  index: number;
  theme: ThemeDef;
}

/** Spawn and beat template per stage (stage 7 is always the hardest shape). */
const TEMPLATES: readonly MissionDef[] = [MISSION_1, MISSION_2, MISSION_3, MISSION_2, MISSION_3, MISSION_2, MISSION_3];

/**
 * Enemy HP multiplier for a stage: ×1.25 per map (compounding, to keep pace
 * with gear rarity and level), +7% per stage inside a map.
 */
export function stageHpMul(map: number, stage: number): number {
  return 1.25 ** map * (1 + 0.07 * stage);
}

/** Enemy contact damage multiplier: +18% per map, so armour keeps mattering. */
export function stageDamageMul(map: number): number {
  return 1 + 0.18 * map;
}

function biasWeights(weights: Partial<Record<EnemyId, number>>, bias: ThemeDef['bias']): Partial<Record<EnemyId, number>> {
  const out: Partial<Record<EnemyId, number>> = {};
  for (const [id, w] of Object.entries(weights) as [EnemyId, number][]) out[id] = w * (bias[id] ?? 1);
  return out;
}

function buildStage(theme: ThemeDef, map: number, stage: number): MissionDef {
  const title = theme.stageNames[stage]!;
  const common = { map, stage, title, name: `${theme.name} — ${title}`, biome: stageBiome(theme, stage) };
  // The first three city stages are the original hand-made missions.
  if (map === 0 && stage < 3) return { ...TEMPLATES[stage]!, ...common };
  const tpl = TEMPLATES[stage]!;
  const hp = stageHpMul(map, stage);
  const g = map * STAGES_PER_MAP + stage;
  const rate = 1 + 0.02 * g;
  const alive = Math.min(1.4, 1 + 0.01 * g);
  const lastStage = stage === STAGES_PER_MAP - 1;
  return {
    ...tpl,
    ...common,
    id: `${theme.id}-${String(stage + 1).padStart(2, '0')}`,
    ...(map > 0 ? { enemyDamageMul: stageDamageMul(map) } : {}),
    description: '',
    segments: tpl.segments.map((s) => ({
      ...s,
      rate: s.rate * rate,
      maxAlive: Math.round(s.maxAlive * alive),
      weights: biasWeights(s.weights, theme.bias),
      hpScale: (s.hpScale ?? 1) * hp,
    })),
    events: tpl.events.map((e) =>
      e.kind === 'boss'
        ? { ...e, banner: `BOSS — ${theme.bossName}`, hpScale: (e.hpScale ?? 1) * hp * (lastStage ? 1.25 : 1) }
        : e.kind === 'elite'
          ? { ...e, hpScale: (e.hpScale ?? 1) * hp }
          : e,
    ),
  };
}

export const MAPS: readonly MapDef[] = THEMES.map((theme, index) => ({
  id: `map-${index + 1}`,
  index,
  theme,
  name: theme.name,
  missions: theme.stageNames.map((_, stage) => buildStage(theme, index, stage)),
}));

export const CAMPAIGN: readonly MapDef[] = MAPS;
export const CHAPTER_1: MapDef = MAPS[0]!;
/** Every campaign stage in play order. */
export const ALL_STAGES: readonly MissionDef[] = MAPS.flatMap((m) => m.missions);

export function findMission(id: string): MissionDef | undefined {
  return ALL_STAGES.find((m) => m.id === id);
}
