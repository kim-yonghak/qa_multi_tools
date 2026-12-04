import test from 'node:test';
import assert from 'node:assert/strict';
import { tierGroups, equipmentGroups, selectionGrid } from '../src/items/selection.js';
import { PREFIX_CODES, WEAPON_CODES, ARMOR_CODES, ACCESSORY_CODES, CLOAK_CODES, PAULDRON_CODES, convertCells, gridToCells } from '../src/items/rules.js';

test('every registered tier and equipment type belongs to exactly one group', () => {
  assert.deepEqual(Object.values(tierGroups).flat().sort(), Object.keys(PREFIX_CODES).sort());
  const equipment = {...WEAPON_CODES, ...ARMOR_CODES, ...ACCESSORY_CODES, ...CLOAK_CODES, ...PAULDRON_CODES};
  assert.deepEqual(Object.values(equipmentGroups).flat().sort(), Object.keys(equipment).sort());
  assert.deepEqual(tierGroups['신화'], ['테레노스의', '세크레타']);
  assert.deepEqual(tierGroups['일반'], ['초심자의', '숙련자의', '그을린', '성터의']);
  for (const name of ['단단한', '정찰대', '연성 오르의', '시련의', '창조의']) assert.ok(tierGroups['기타'].includes(name));
});

test('tier × equipment × enhancement feeds the same TSV as spreadsheet input', () => {
  const tiers = new Set(['초심자의', '여행자']), gear = new Set(['모자', '그리브']);
  const convert = grid => convertCells(gridToCells(grid)).tsv;
  assert.equal(convert(selectionGrid(tiers, gear, 0)), '121120101\t0\n123520101\t0\n121130102\t0\n123530102\t0');
  const expanded = selectionGrid(tiers, gear, 'all');
  assert.equal(expanded.length, 84);
  assert.deepEqual(expanded.slice(0, 21).map(row => row[1]), Array.from({length:21}, (_, i) => i));
  assert.deepEqual(expanded.at(-1), ['여행자 그리브', 20]);
  assert.equal(convert(selectionGrid(new Set(['세크레타']), new Set(['명예 견갑']), 20)), '124770102\t20');
});
