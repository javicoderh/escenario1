import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateAttribute, applyDamage, combatStats, companionRankBonus, createCombat, experienceProgress, focusBonuses, grantCombatXp, rollPhysicalHit, SKILLS, slotsForClass, STANDARD_ORB, stepCombat, upgradeCombatSkill } from '../src/combat.js';

test('equipment changes attack stats and the vessel has a distinct range', () => {
  const state = createCombat({ equipment: 'ring' });
  const archer = combatStats(state);
  const vessel = combatStats(state, true);
  assert.equal(archer.agi, 15);
  assert.equal(archer.damage, 36);
  assert.equal(archer.range, 18);
  assert.equal(vessel.range, 26);
  const withoutRing=combatStats(createCombat());
  assert.equal(archer.damageMin-withoutRing.damageMin,6);
  assert.equal(archer.damageMax-withoutRing.damageMax,6);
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
  assert.equal(state.points, 3);
  assert.equal(createCombat({ xp: state.xp, ranks: { orb: 3 } }).points, 3);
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
  assert.equal(hero.attributePoints, 10);
  assert.equal(upgradeCombatSkill(hero, 'heal'), true);
  assert.equal(allocateAttribute(hero, 'invalid'), false);
  for (const attribute of ['str','agi','agi','int']) assert.equal(allocateAttribute(hero, attribute), true);
  assert.equal(hero.attributePoints, 6);
  assert.equal(hero.points, 2);
  const loaded = createCombat(JSON.parse(JSON.stringify(hero)));
  assert.equal(loaded.attributePoints, 6);
  assert.equal(loaded.points, 2);
  assert.deepEqual(loaded.allocations, {str:1, agi:2, int:1});
  const stats = combatStats(loaded);
  assert.deepEqual([stats.str,stats.agi,stats.int], [13,20,14]);
});

test('old saves recover obsolete skill points and keep paid healing ranks', () => {
  const hero = createCombat({xp:2500, ranks:{orb:5}, equipment:'ring'});
  assert.equal(hero.attributePoints, 25);
  assert.equal(hero.points, 8);
  assert.equal(hero.ranks.heal,0);
  assert.equal(upgradeCombatSkill(hero, 'orb'), false);
  const healer=createCombat({xp:2500,ranks:{heal:5}});
  assert.equal(healer.ranks.heal,4);
  assert.equal(healer.points,4);
  assert.equal(upgradeCombatSkill(healer,'heal'),true);
  assert.equal(createCombat(JSON.parse(JSON.stringify(healer))).ranks.heal,5);
  const broken = createCombat({xp:100, allocations:{str:200, agi:-7, int:1}});
  assert.deepEqual(broken.allocations, {str:0, agi:0, int:1});
  assert.equal(broken.attributePoints, 4);
});

test('double shot starts unlearned, costs a point per rank and gains three percentage points per upgrade',()=>{
  const previous=createCombat({xp:2500,ranks:{orb:2,heal:1,companion:1}});
  assert.equal(previous.ranks.doubleShot,0);
  assert.equal(combatStats(previous).doubleShotPercent,0);
  const available=previous.points;
  for(const percent of [25,28,31]){
    assert.ok(upgradeCombatSkill(previous,'doubleShot'));
    assert.equal(combatStats(previous).doubleShotPercent,percent);
    assert.equal(combatStats(previous,true).doubleShotPercent,percent);
  }
  const restored=createCombat({xp:previous.xp,ranks:previous.ranks});
  assert.equal(restored.points,available-3);
  assert.deepEqual(restored.ranks,previous.ranks);
  const legacy=createCombat({xp:90000,ranks:{doubleShot:26}});
  assert.equal(legacy.ranks.doubleShot,20);
  assert.equal(legacy.points,23);
  assert.equal(combatStats(legacy).doubleShotPercent,82);
});

test('every skill reaches its cap, retains its per-rank bonus and reloads at the cap', () => {
  const hero=createCombat({xp:1000000,skillRules:2,ranks:{heal:19,companion:34,doubleShot:19,evasion:4,focus:9}});
  for(const id of Object.keys(SKILLS)){
    assert.equal(upgradeCombatSkill(hero,id),true);
    assert.equal(hero.ranks[id],SKILLS[id].maxRank);
    assert.equal(upgradeCombatSkill(hero,id),false);
  }
  assert.equal(STANDARD_ORB.power(0),18);
  assert.ok(!Object.hasOwn(slotsForClass('archer'),'orb') && !Object.hasOwn(slotsForClass('necromancer'),'orb'));
  assert.equal(SKILLS.heal.power(20,9)-SKILLS.heal.power(19,9),10);
  assert.deepEqual(companionRankBonus(35),{agi:175,damagePercent:350,canCrit:true});
  assert.equal(combatStats(hero).doubleShotPercent,82);
  assert.deepEqual(createCombat(hero).ranks,hero.ranks);
  assert.equal(createCombat(hero).points,hero.points);
});

test('crossing levels five and ten grants three skill points at each milestone',()=>{
  const hero=createCombat({xp:900});
  const before=hero.points;
  grantCombatXp(hero,7200);
  assert.equal(hero.level,10);
  assert.equal(hero.points-before,10);
  assert.equal(hero.attributePoints,45);
  assert.equal(createCombat({xp:hero.xp}).points,hero.points);
});

test('Hunter skills unlock at levels 10 and 15 and Focus scales both critical tiers independently',()=>{
  const hero=createCombat();
  for(const skill of ['evasion','focus','tripleShot']) {
    assert.equal(hero.ranks[skill],0);
    assert.equal(upgradeCombatSkill(hero,skill),false);
  }
  hero.level=10;
  hero.points=10;
  assert.ok(upgradeCombatSkill(hero,'evasion'));
  assert.ok(upgradeCombatSkill(hero,'tripleShot'));
  assert.equal(upgradeCombatSkill(hero,'focus'),false);
  assert.equal(combatStats(hero).evasion,20);
  hero.level=15;
  assert.ok(upgradeCombatSkill(hero,'focus'));
  assert.deepEqual(focusBonuses(1),{damage:30,normal:50,exceptional:10});
  assert.deepEqual(focusBonuses(10),{damage:75,normal:72.5,exceptional:14.5});
  const odds=combatStats(hero).criticalChances;
  assert.equal(rollPhysicalHit(20,()=>.08,true,odds).critical,'exceptional');
  assert.equal(rollPhysicalHit(20,()=>.56,true,odds).critical,'critical');
  assert.equal(rollPhysicalHit(20,()=>.65,true,odds).critical,null);
});
