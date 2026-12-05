import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDamage, combatStats, createCombat, grantCombatXp, stepCombat } from '../src/combat.js';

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
