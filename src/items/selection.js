import { PREFIX_CODES, WEAPON_CODES, ARMOR_CODES, ACCESSORY_CODES, CLOAK_CODES, PAULDRON_CODES } from './rules.js';

const gradeRanges = [
  ['일반', '20101', '20104'],
  ['고급', '30101', '30104'],
  ['희귀', '40101', '40110'],
  ['영웅', '50101', '50108'],
  ['전설', '60101', '60106']
];
export const tierGroups = Object.fromEntries(
  [...gradeRanges.map(([grade]) => grade), '신화', '기타'].map(grade => [grade, []])
);
for (const [name, code] of Object.entries(PREFIX_CODES)) {
  const range = gradeRanges.find(([, first, last]) => code >= first && code <= last);
  const grade = ['테레노스의', '세크레타'].includes(name) ? '신화' : range?.[0] ?? '기타';
  tierGroups[grade].push(name);
}

function armorFamily(prefix) {
  return Object.keys(ARMOR_CODES).filter(name => ARMOR_CODES[name].startsWith(prefix));
}
export const equipmentGroups = {
  '무기': Object.keys(WEAPON_CODES),
  '천 방어구': armorFamily('121'),
  '판금 방어구': armorFamily('123'),
  '가죽 방어구': armorFamily('122'),
  '장신구': Object.keys(ACCESSORY_CODES),
  '망토': Object.keys(CLOAK_CODES),
  '견갑': Object.keys(PAULDRON_CODES)
};
const allLevels = Array.from({length: 21}, (_, index) => index);

export function selectionGrid(tiers, equipment, level) {
  const rows = [];
  for (const tier of Object.values(tierGroups).flat()) {
    if (!tiers.has(tier)) continue;
    for (const kind of Object.values(equipmentGroups).flat()) {
      if (!equipment.has(kind)) continue;
      for (const enhancement of level === 'all' ? allLevels : [level]) {
        rows.push([`${tier} ${kind}`, enhancement]);
      }
    }
  }
  return rows;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountSelection(root, onChange) {
  const tiers = new Set(), equipment = new Set();
  let level = 0;
  const updates = [];
  const columns = element('div', 'pick-columns');
  const summary = element('p', 'pick-summary');
  summary.setAttribute('aria-live', 'polite');
  function refresh() {
    for (const update of updates) update();
    const count = tiers.size * equipment.size * (level === 'all' ? 21 : 1);
    summary.textContent = `티어 ${tiers.size}개 × 장비 ${equipment.size}종 × 강화 ${level === 'all' ? 21 : 1}단계 · 총 ${count.toLocaleString('ko-KR')}건`;
  }
  function changed() { refresh(); onChange(); }
  function addGroups(title, groups, selected) {
    const column = element('section', 'pick-column');
    column.append(element('h2', 'pick-title', title));
    for (const [group, names] of Object.entries(groups)) {
      const row = element('div', 'pick-row');
      const select = element('button', 'pick-group');
      const counter = element('small', 'pick-count');
      select.append(group, counter);
      select.setAttribute('aria-label', group + ' 전체 선택');
      const toggle = element('button', 'pick-toggle', '▾');
      toggle.setAttribute('aria-label', group + ' 목록');
      toggle.setAttribute('aria-expanded', 'false');
      const options = element('div', 'pick-options');
      options.id = 'pick-list-' + updates.length;
      options.hidden = true;
      toggle.setAttribute('aria-controls', options.id);
      toggle.onclick = () => {
        options.hidden = !options.hidden;
        toggle.setAttribute('aria-expanded', String(!options.hidden));
      };
      select.onclick = () => {
        const clear = names.every(name => selected.has(name));
        for (const name of names) {
          if (clear) selected.delete(name);
          else selected.add(name);
        }
        changed();
      };
      updates.push(() => {
        const count = names.filter(name => selected.has(name)).length;
        counter.textContent = count + '/' + names.length;
        select.setAttribute('aria-pressed', count === names.length ? 'true' : count ? 'mixed' : 'false');
      });
      for (const name of names) {
        const button = element('button', 'pick-chip', name);
        button.onclick = () => {
          if (selected.has(name)) selected.delete(name); else selected.add(name);
          changed();
        };
        updates.push(() => button.setAttribute('aria-pressed', String(selected.has(name))));
        options.append(button);
      }
      row.append(select, toggle);
      column.append(row, options);
    }
    columns.append(column);
  }
  addGroups('티어', tierGroups, tiers);
  addGroups('장비', equipmentGroups, equipment);
  const levels = element('div', 'pick-levels');
  for (const value of [...allLevels, 'all']) {
    const button = element('button', 'pick-chip', value === 'all' ? '0~20 각각 생성' : '+' + value);
    button.onclick = () => { level = value; changed(); };
    updates.push(() => button.setAttribute('aria-pressed', String(level === value)));
    levels.append(button);
  }
  root.append(columns, element('h2', 'pick-title', '강화 수치'), levels, summary);
  refresh();
  return {
    grid: () => selectionGrid(tiers, equipment, level),
    reset() { tiers.clear(); equipment.clear(); level = 0; refresh(); }
  };
}
