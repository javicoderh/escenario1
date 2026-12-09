import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombat,upgradeCombatSkill,applyDamage} from '../src/combat.js';
import {createNecromancerEffects} from '../src/necromancer-effects.js';

test('the necromancer learns the three effects at levels 6, 10 and 15',()=>{
  const player=createCombat({},'necromancer');
  for(const [id,level] of [['boneWard',6],['graveCurse',10],['soulEdge',15]]) {
    player.points=2;
    player.level=level-1;
    assert.equal(upgradeCombatSkill(player,id),false);
    player.level=level;
    assert.equal(upgradeCombatSkill(player,id),true);
    assert.equal(player.ranks[id],1);
  }
});

test('buffs refresh, curse and spectral mark affect separate defenses and expire independently',()=>{
  const effects=createNecromancerEffects(), enemy={hp:1000,armor:2,resistance:0};
  assert.ok(effects.cast('boneWard',1));
  assert.ok(effects.cast('graveCurse',1,enemy));
  assert.ok(effects.cast('soulEdge',1));
  assert.equal(effects.damage,12);
  assert.equal(effects.armor,6);
  assert.equal(effects.magic,18);
  assert.equal(enemy.graveCurse.slow,.2);
  assert.ok(applyDamage(enemy,10,'physical')>10);
  assert.equal(applyDamage(enemy,10,'magic'),10);
  effects.markHit(enemy);
  assert.ok(applyDamage(enemy,10,'magic')>10);
  effects.update(5);
  assert.deepEqual(effects.targetBadges(enemy).map(effect=>effect.id),['graveCurse']);
  assert.equal(enemy.spectralMark,undefined);
  effects.update(25);
  assert.equal(enemy.graveCurse,undefined);
  assert.ok(effects.cast('boneWard',2));
  effects.update(270);
  assert.equal(effects.magic,0);
  assert.equal(effects.damage,16);
  effects.update(30);
  assert.deepEqual(effects.buffBadges,[]);
});
