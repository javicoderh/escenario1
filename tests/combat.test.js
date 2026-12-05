import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateAttribute, applyDamage, combatStats, createCombat, experienceProgress, grantCombatXp, stepCombat, upgradeCombatSkill } from '../src/combat.js';

test('equipment changes attack stats and the vessel has a distinct range', () => {
  const state = createCombat({ equipment: 'ring' });
  const archer = combatStats(state);
  const vessel = combatStats(state, true);
  assert.equal(archer.agi, 15);
  assert.equal(archer.damage, 21);
  assert.equal(archer.range, 18);
  assert.equal(vessel.range, 26);
});

test('defenses reduce damage, defeated actors stay down and XP grants skill points', () => {
  const state = createCombat();
  const stats = combatStats(state);
  const target = { hp: 20, armor: 100 };
  assert.equal(applyDamage(target, 20, 'physical'), 10);
  assert.equal(applyDamage(target, 20, 'magic'), 10);
  assert.equal(applyDamage(target, 20, 'magic'), 0);
  applyDamage(state, 1000, 'physical');
  stepCombat(state, 1, stats);
  assert.equal(state.hp, 0);
  grantCombatXp(state, 400);
  assert.equal(state.level, 3);
  assert.equal(state.points, 2);
  assert.equal(createCombat({ xp: state.xp, ranks: { orb: 3 } }).points, 0);
});

test('the XP ring measures the current level and resets exactly at each threshold', () => {
  assert.deepEqual(experienceProgress(0), {level:1, earned:0, required:100, remaining:100});
  assert.deepEqual(experienceProgress(99), {level:1, earned:99, required:100, remaining:1});
  assert.deepEqual(experienceProgress(100), {level:2, earned:0, required:300, remaining:300});
  assert.deepEqual(experienceProgress(399), {level:2, earned:299, required:300, remaining:1});
  assert.deepEqual(experienceProgress(400), {level:3, earned:0, required:500, remaining:500});
});

test('automatic growth, free attributes and skill points are independent across level jumps', () => {
  const hero = createCombat();
  assert.equal(allocateAttribute(hero, 'str'), false);
  grantCombatXp(hero, 99);
  assert.equal(hero.attributePoints, 0);
  grantCombatXp(hero, 301);
  const { str, agi, int } = combatStats(hero);
  assert.deepEqual({str, agi, int}, {str:12, agi:18, int:13});
  assert.equal(hero.attributePoints, 4);
  assert.equal(upgradeCombatSkill(hero, 'heal'), true);
  assert.equal(allocateAttribute(hero, 'invalid'), false);
  for (const attribute of ['str','agi','agi','int']) assert.equal(allocateAttribute(hero, attribute), true);
  assert.equal(allocateAttribute(hero, 'agi'), false);
  assert.equal(hero.points, 1);
  const loaded = createCombat(JSON.parse(JSON.stringify(hero)));
  assert.equal(loaded.attributePoints, 0);
  assert.equal(loaded.points, 1);
  assert.deepEqual(loaded.allocations, {str:1, agi:2, int:1});
  const stats = combatStats(loaded);
  assert.deepEqual([stats.str,stats.agi,stats.int], [13,20,14]);
});

test('old saves receive unspent attribute points and skill ranks cannot exceed five', () => {
  const hero = createCombat({xp:2500, ranks:{orb:5}, equipment:'ring'});
  assert.equal(hero.attributePoints, 10);
  assert.equal(hero.points, 1);
  assert.equal(upgradeCombatSkill(hero, 'orb'), false);
  assert.equal(hero.points, 1);
  const broken = createCombat({xp:100, allocations:{str:200, agi:-7, int:1}});
  assert.deepEqual(broken.allocations, {str:0, agi:0, int:1});
  assert.equal(broken.attributePoints, 1);
});
