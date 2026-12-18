import type { RunState } from '../game/RunState';
import { PASSIVES } from '../data/passives';
import { createIcon } from '../rendering/icons';

/** Owned weapons and skills as a list of icon + name + level rows (pause screen). */
export function buildList(s: RunState): HTMLElement {
  const list = document.createElement('ul');
  list.className = 'build-list';
  const add = (id: Parameters<typeof createIcon>[0], name: string, level: number, max: number, evolved = false) => {
    const li = document.createElement('li');
    li.appendChild(createIcon(id, 28));
    const label = document.createElement('span');
    label.textContent = name;
    const lv = document.createElement('b');
    lv.textContent = max === 1 && level === 1 && evolved ? 'EVO' : level >= max ? 'MAX' : `Lv ${level}`;
    li.append(label, lv);
    list.appendChild(li);
  };
  for (const w of s.weapons) add(w.def.id, w.def.name, w.level, w.maxLevel, w.def.evolved === true);
  for (const [id, level] of s.passives) add(id, PASSIVES[id].name, level, PASSIVES[id].maxLevel);
  return list;
}
