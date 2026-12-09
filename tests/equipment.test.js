import test from 'node:test';
import assert from 'node:assert/strict';
import {applyDamage, combatStats, createCombat, upgradeCombatSkill} from '../src/combat.js';
import {changeGear} from '../src/equipment.js';

test('equipment moves between the bag and its slots without duplicating loot',()=>{
  const hero=createCombat({equipment:'ring',xp:640000,inventory:{swords:2}});
  assert.equal(hero.gear.equipped.ring1,'ring');
  assert.ok(changeGear(hero,'main','sword'));
  assert.equal(changeGear(hero,'off','sword'),false);
  assert.ok(changeGear(hero,'off','shield'));
  assert.equal(changeGear(hero,'main','shield'),false);
  assert.ok(changeGear(hero,'main','greatsword'));
  assert.equal(hero.inventory.swords,2);
  assert.equal(hero.gear.bag.shield,1);
  assert.ok(changeGear(hero,'main','sword'));
  assert.ok(upgradeCombatSkill(hero,'dualWield'));
  assert.ok(changeGear(hero,'off','sword'));
  assert.equal(hero.inventory.swords,0);
  const restored=createCombat(JSON.parse(JSON.stringify(hero)));
  assert.deepEqual(restored.gear,hero.gear);
  assert.ok(changeGear(restored,'off'));
  assert.equal(restored.inventory.swords,1);
});

test('physical armor combines agility and gear while magic uses explicit resistance',()=>{
  const hero=createCombat();
  assert.equal(combatStats(hero).armor,4);
  assert.ok(changeGear(hero,'head','helmet'));
  assert.equal(combatStats(hero).armor,8);
  assert.equal(applyDamage(hero,10,'physical'),1000/108);
  assert.equal(applyDamage(hero,10,'magic'),10);
  assert.ok(changeGear(hero,'neck','charm'));
  assert.equal(applyDamage(hero,10,'magic'),1000/108);
});
