import { MAX_RAISE_RANK, readNecromancy, skeletonBonuses } from './necromancy.js';
import { readInventory, readHunt, JADE_SLIME_COUNT } from './ruby-hunt.js';
import { HUNTING_ZONES } from './island.js';
import { LUNAR_DRAGON_COUNT } from './sandstone-dragons.js';
import { readRangedRespawns, OBSIDIAN_GOLEM_COUNT } from './shadow-wolves.js';
import { PROFICIENCIES, proficiencyStats, trainProficiency } from './proficiencies.js';
import { ITEMS, readGear } from './equipment.js';
import { NECROMANCER_EFFECTS } from './necromancer-effects.js';
import { SHAMAN_SKILLS, advanceGuardian, ancestralChance, fusionBonus, possessionBonus, FIRE_MOVE, FIRE_JUMP } from './shaman.js';

import {DRAGON_SKILLS, DRAGON_SLOTS, learnDragonSkills, stormBonus, stepDragon} from './dragon.js';
export const MAX_SKILL_RANK = 20;
export const STANDARD_ORB={cost:12,power:int=>18*(1+int/100)};
export const SKILLS = {
  heal: { name: 'Recuperación', description: 'Restaura parte de tu vida.',
    effect: 'Vida recuperada', cost: 18, cooldown: 8, startingRank:0, maxRank: MAX_SKILL_RANK, power: (rank, int) => 20 + int + 10 * rank },
  companion: { name: 'Lobo de sombras', description: 'Invoca un lobo que gana experiencia contigo. Golpea con la garra izquierda, luego con la derecha y salta a morder. Cada golpe inflige entre el 80 % y el 120 % de su daño. Desde el rango 2 puede asestar los mismos críticos que tu personaje.',
    passive: true, minLevel: 6, maxRank: 35, effect: 'Bonificación del lobo' },
  doubleShot: { name: 'Disparo doble', description: 'Tu ataque a distancia puede lanzar un segundo proyectil al mismo objetivo.',
    effect: 'Probabilidad', unit: ' %', passive: true, bindable: false, maxRank: MAX_SKILL_RANK,
    power: rank => rank > 0 ? Math.min(100, 25 + 3 * (rank - 1)) : 0 },
  evasion:{name:'Evasión',description:'La Hunter y su lobo pueden esquivar ataques físicos o mágicos.',
    passive:true,bindable:false,minLevel:10,maxRank:5,effect:'Evasión',unit:' %',power:rank=>rank?20+10*(rank-1):0},
  focus:{name:'Focus',description:'Aumenta el daño de ataque de la Hunter y sus probabilidades de crítico normal y excepcional.',
    passive:true,bindable:false,minLevel:15,maxRank:10,effect:'Bonos de ataque',power:rank=>{
      const {damage,normal,exceptional}=focusBonuses(rank);
      return '+'+damage+' % daño · '+normal+' % crítico · '+exceptional+' % excepcional';
    }},
  tripleShot:{name:'Triple Shot',description:'Lanza tres flechas al objetivo seleccionado sin interrumpir los disparos normales o dobles.',
    minLevel:10,maxRank:1,startingRank:0,cooldown:10,cost:0,effect:'Flechas por uso',power:()=>3},
};
export const SLOT_SKILLS = Object.fromEntries(Object.entries(SKILLS).filter(([,skill]) => skill.bindable !== false));
const raise = {
  name:'Alzar esqueleto', cost:25, maxRank:MAX_RAISE_RANK, effect:'Invocación',
  description:'Alza al enemigo caído más cercano en un radio de 8 m. El guerrero conserva el 150 % de su vida máxima original y combate en tierra.',
  power(rank) {
    const {capacity, damagePercent, speedPercent}=skeletonBonuses(rank);
    return `${capacity} máx. · ${damagePercent} % daño · ${speedPercent} % velocidad`;
  },
};
const necromancerSlots={raise,...NECROMANCER_EFFECTS};
const shamanSlots=Object.fromEntries(['possession','fusion','fireSandals','fireWings'].map(id=>[id,SHAMAN_SKILLS[id]]));
export const skillsForClass=id=>id==='dragon'?DRAGON_SKILLS:id==='shaman'?SHAMAN_SKILLS:id==='necromancer'?necromancerSlots:SKILLS;
export const slotsForClass=id=>id==='dragon'?DRAGON_SLOTS:id==='shaman'?shamanSlots:id==='necromancer'?necromancerSlots:SLOT_SKILLS;
const BONUS_SKILL_POINTS = 1;
export const LEVEL_GAIN = { str: 2, agi: 3, int: 2, points: 1, attributePoints: 5, hp: 30, mana: 20 };
export const ATTRIBUTES = { str: 'Fuerza', agi: 'Agilidad', int: 'Inteligencia' };

function earnedSkillPoints(level) {
  return (level-1)*LEVEL_GAIN.points+2*Math.floor(level/5);
}

export function companionRankBonus(rank) {
  return { agi: rank * 5, damagePercent: rank * 10, canCrit: rank >= 2 };
}

export function focusBonuses(rank=0) {
  const multiplier=rank>0?2+(rank-1)*.1:1;
  return {damage:rank>0?30+5*(rank-1):0,
    normal:Math.round(250*multiplier)/10,exceptional:Math.round(50*multiplier)/10};
}

export function rollPhysicalHit(damage, random = Math.random, canCrit = true, {normal=25,exceptional=5,ancestral=0}={}) {
  const roll = canCrit ? random() : 1;
  if (roll < exceptional/100) return { damage: damage * 5, critical: 'exceptional' };
  if (roll < (normal+exceptional)/100) return { damage: damage * 2.5, critical: 'critical' };
  if (roll < (normal+exceptional+ancestral)/100) return { damage: damage * 3.5, critical: 'ancestral' };
  return { damage, critical: null };
}

export function rollAttack(damage, stats, random = Math.random) {
  const hit = rollPhysicalHit(damage,random,true,stats.criticalChances);
  if (stats.imbuement) {
    const { physical, magicPercent } = stats.imbuement;
    hit.magic = (damage - physical) * magicPercent / 100;
  }
  return hit;
}

export function experienceProgress(xp) {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const start = 100 * (level - 1) ** 2;
  const next = 100 * level ** 2;
  return { level, earned: xp - start, required: next - start, remaining: next - xp };
}

const SAVE_KEY = 'flamming-lottus-combat-v1';

export function createCombat(save = {}, classId = 'archer') {
  const xp = Number.isSafeInteger(save.xp) && save.xp >= 0 ? save.xp : 0;
  const { level } = experienceProgress(xp);
  const equipment = Object.hasOwn(ITEMS, save.equipment) ? save.equipment : '';
  const ranks = {};
  let points = BONUS_SKILL_POINTS + earnedSkillPoints(level);
  for (const [id, skill] of Object.entries(skillsForClass(classId))) {
    const startingRank = classId==='dragon'?Number(level>=skill.minLevel):skill.startingRank ?? (skill.passive ? 0 : 1);
    ranks[id] = startingRank;
    let savedRank = save.ranks?.[id];
    // Recuperación used to grant its first rank for free.
    if(id==='heal' && save.skillRules!==2 && Number.isInteger(savedRank) && savedRank<=skill.maxRank) savedRank--;
    // Refund points above the current cap for skills with a higher historical cap.
    const previousCap=id==='doubleShot'?26:id==='raise'?20:0;
    const rank = previousCap && Number.isInteger(savedRank) && savedRank <= previousCap
      ? Math.min(savedRank, skill.maxRank) : savedRank;
    if (level >= (skill.minLevel ?? 1) && Number.isInteger(rank) && rank > startingRank &&
        rank <= skill.maxRank && rank - startingRank <= points) {
      ranks[id] = rank;
      points -= rank - startingRank;
    }
  }
  const allocations = { str: 0, agi: 0, int: 0 };
  let attributePoints = (level - 1) * LEVEL_GAIN.attributePoints;
  for (const id of Object.keys(allocations)) {
    const spent = save.allocations?.[id];
    if (Number.isSafeInteger(spent) && spent > 0 && spent <= attributePoints) {
      allocations[id] = spent;
      attributePoints -= spent;
    }
  }
  const dualWield=ranks.dualWield>0;
  const inventory=readInventory(save.inventory);
  const gear=readGear(save.gear,equipment,dualWield,classId,inventory);
  const state = { classId, xp, level, gear, inventory, dualWield, ranks, points, allocations, attributePoints, skillRules:2, cooldown: 0, tripleShotCooldown:0, attackTimer: 0, engaged: 0 };
  if (classId === 'shaman') Object.assign(state, { possession: 0, possessedItem: null, fusion: 0, fusionRequested: false, fireTarget:null, firePhase:0 });
  if(classId==='dragon') Object.assign(state,{dragonCooldowns:Object.fromEntries(Object.keys(DRAGON_SLOTS).map(id=>[id,0])),stormTime:0,aimingTongue:false});
  state.proficiencies={};
  for(const id of Object.keys(PROFICIENCIES)) trainProficiency(state.proficiencies,id,save.proficiencies?.[id] ?? 0);
  if(classId==='dragon' && !state.proficiencies.claws && state.proficiencies.fist){
    state.proficiencies.claws=state.proficiencies.fist;
    delete state.proficiencies.fist;
  }
  const stats = combatStats(state);
  return { ...state, necromancy: ranks.raise ? readNecromancy(save.necromancy,ranks.raise) : undefined, hp: stats.maxHp, mana: stats.maxMana,
    hunt: readHunt(save.hunt, Date.now()/1000),
    jadeHunt:readHunt(save.jadeHunt,Date.now()/1000,{zone:HUNTING_ZONES[4],size:JADE_SLIME_COUNT}),
    wolfRespawns: readRangedRespawns(save.wolfRespawns, Date.now()/1000),
    golemRespawns: readRangedRespawns(save.golemRespawns, Date.now()/1000),
    obsidianRespawns:readRangedRespawns(save.obsidianRespawns,Date.now()/1000,OBSIDIAN_GOLEM_COUNT),
    dragonRespawns: readRangedRespawns(save.dragonRespawns, Date.now()/1000,2),
    lunarDragonRespawns:readRangedRespawns(save.lunarDragonRespawns,Date.now()/1000,LUNAR_DRAGON_COUNT),
    petXp: Number.isSafeInteger(save.petXp) && save.petXp>=0 ? save.petXp : 0,
    petAuto: save.petAuto===true };
}

export function readCombat(storage = globalThis.localStorage, classId = 'archer') {
  try { return createCombat(JSON.parse(storage.getItem(SAVE_KEY)) ?? {},classId); }
  catch { return createCombat({},classId); }
}

export function saveCombat({ xp, gear, ranks, allocations, inventory, hunt, jadeHunt, wolfRespawns, golemRespawns, obsidianRespawns, dragonRespawns, lunarDragonRespawns, petXp, petAuto, necromancy, proficiencies, skillRules }, storage = globalThis.localStorage) {
  try { storage.setItem(SAVE_KEY, JSON.stringify({ xp, gear, ranks, allocations, inventory, hunt, jadeHunt, wolfRespawns, golemRespawns, obsidianRespawns, dragonRespawns, lunarDragonRespawns, petXp, petAuto, necromancy, proficiencies, skillRules })); }
  catch {}
}

export function consumeApple(state, storage) {
  const { maxHp } = combatStats(state);
  if (!state.inventory.apples || state.hp <= 0 || state.hp >= maxHp) return false;
  state.inventory.apples--;
  state.hp = Math.min(maxHp, state.hp + maxHp * .15);
  saveCombat(state, storage);
  return true;
}

export function combatStats(state, vessel = false) {
  const equipped=Object.values(state.gear?.equipped ?? {}).map(id=>ITEMS[id]).filter(Boolean);
  const bonus=stat=>equipped.reduce((sum,item)=>sum+(item[stat]??0),0);
  const damageMultiplier=equipped.reduce((product,item)=>product*(item.damageMultiplier??1),1);
  const growth = state.level - 1;
  const str = 8 + growth * LEVEL_GAIN.str + (state.allocations?.str ?? 0) + bonus('str');
  const agi = 12 + growth * LEVEL_GAIN.agi + (state.allocations?.agi ?? 0) + bonus('agi');
  const int = 9 + growth * LEVEL_GAIN.int + (state.allocations?.int ?? 0) + bonus('int');
  const primaryAttribute = state.classId === 'necromancer' ? 'int' : 'agi';
  const weapon=ITEMS[state.gear?.equipped.main];
  const dragon=state.classId==='dragon';
  const storm=dragon && state.stormTime>0 && state.hp>0?stormBonus(state.ranks.tormenta):null;
  const melee=dragon || state.classId==='shaman' || (!!weapon && !weapon.ranged);
  const attackSkill=dragon?'claws':state.classId==='shaman' && !weapon?'fist':weapon===ITEMS.staff?'mace':melee?'sword':'distance';
  const attackBonus=proficiencyStats(state.proficiencies,attackSkill).bonuses;
  const magic=proficiencyStats(state.proficiencies,'magic').bonuses;
  const {level:spiritLevel,bonuses:aura}=proficiencyStats(state.proficiencies,'spirit');
  const damage = ((vessel && state.classId!=='shaman' ? 12 : 6) + 2 * (primaryAttribute === 'int' ? int : agi)+bonus('damage')) * damageMultiplier
    +attackBonus.damage+(!melee && state.classId==='necromancer' ? magic.magicDamage : 0);
  const auraMultiplier=1+aura.auraDamage/100;
  const focus=focusBonuses(state.ranks?.focus);
  if(state.classId==='shaman') focus.ancestral=ancestralChance(state.ranks.ancestralStrike);
  const imbuement=state.possessedItem && state.possessedItem===state.gear.equipped.main &&
    state.possession===1 && state.hp>0 ? possessionBonus(state.ranks.possession) : null;
  const fusion=state.fusionRequested && state.fusion===1 && state.hp>0 ? fusionBonus(state.ranks.fusion) : null;
  const skillDamageMultiplier=1+(focus.damage+(fusion?.damage ?? 0))/100;
  const attackMultiplier=auraMultiplier*skillDamageMultiplier;
  const attackDamage=damage*attackMultiplier+(imbuement?.physical ?? 0);
  const fireActive=state.classId==='shaman' && state.hp>0;
  const fireStep=fireActive && state.fireTarget==='fireSandals' && state.firePhase===1;
  const fireFlight=fireActive && state.fireTarget==='fireWings' && state.firePhase===-1;
  return { str, agi, int, primaryAttribute, spiritLevel, auraMultiplier, auraDefense:aura.auraDefense, imbuement,
    groundSpeedMultiplier:fireStep?FIRE_MOVE:1+(storm?.move??0)/100,flightSpeedMultiplier:fireFlight?FIRE_MOVE:1+(storm?.move??0)/100,
    jumpHeightMultiplier:fireStep?FIRE_JUMP:1,
    maxHp: 60 + str * 5 + growth * LEVEL_GAIN.hp,
    maxMana: 25 + int * 4 + growth * LEVEL_GAIN.mana,
    armor:Math.floor(agi/3)+bonus('armor')+(storm?.armor??0), resistance:bonus('resistance'), magicDamage:magic.magicDamage, melee, attackSkill,
    hpRegen: .6 + str * .08, manaRegen: 1 + int * .1 + bonus('manaRegen'),
    damage:attackDamage, damageMin:attackDamage-2*attackMultiplier, damageMax:attackDamage+2*attackMultiplier,
    criticalChances:focus,skillDamageMultiplier,evasion:storm?.evasion ?? fusion?.evasion ?? SKILLS.evasion.power(state.ranks?.evasion ?? 0),
    doubleShotPercent: SKILLS.doubleShot.power(state.ranks?.doubleShot ?? 0),
    range: dragon ? 1.18 : attackSkill==='fist' ? .84 : melee ? 1.7 : (vessel ? 24 : 16) + bonus('range')+attackBonus.range,
    interval: Math.max(.12,(dragon?1.12:1.5) / (1 + agi * .025 + attackBonus.speed/100) / (1 + (storm?.speed ?? fusion?.speed ?? 0)/100)) };
}

export function grantCombatXp(state, xp, storage) {
  if (!Number.isSafeInteger(xp) || xp <= 0 || !Number.isSafeInteger(state.xp + xp)) return;
  state.xp += xp;
  const { level } = experienceProgress(state.xp);
  state.points += earnedSkillPoints(level)-earnedSkillPoints(state.level);
  state.attributePoints += (level - state.level) * LEVEL_GAIN.attributePoints;
  state.level = level;
  if(state.classId==='dragon')learnDragonSkills(state);
  saveCombat(state, storage);
}

export function allocateAttribute(state, id, storage) {
  if (!Object.hasOwn(ATTRIBUTES, id) || state.attributePoints < 1) return false;
  state.allocations[id]++;
  state.attributePoints--;
  saveCombat(state, storage);
  return true;
}

export function upgradeCombatSkill(state, id, storage) {
  const skills=skillsForClass(state.classId);
  const skill=Object.hasOwn(skills,id)?skills[id]:null;
  if (!skill || state.points < 1 || state.level<(skill.minLevel??1) || state.ranks[id] >= skill.maxRank) return false;
  state.ranks[id]++;
  if(id==='dualWield') state.dualWield=true;
  state.points--;
  saveCombat(state, storage);
  return true;
}

export function applyDamage(target, amount, type) {
  if (!(target?.hp > 0) || !Number.isFinite(amount) || amount <= 0) return 0;
  const stats=target.gear ? combatStats(target) : target;
  const baseDefense = Math.max(0,(type === 'magic' ? stats.resistance : stats.armor) ?? 0);
  const penalty=(type==='magic' ? target.spectralMark?.resistance : target.graveCurse?.armor) ?? 0;
  const defense=baseDefense-penalty;
  const multiplier=defense>=0 ? 100/(100+defense) : 2-100/(100-defense);
  const damage = Math.min(target.hp, amount * multiplier);
  target.hp -= damage;
  return damage;
}

export function stepCombat(state, dt, stats) {
  if(state.classId==='dragon')stepDragon(state,dt);
  if (state.classId==='shaman') advanceGuardian(state,dt);
  state.cooldown = Math.max(0, state.cooldown - dt);
  state.tripleShotCooldown = Math.max(0, (state.tripleShotCooldown ?? 0) - dt);
  state.attackTimer = Math.max(0, state.attackTimer - dt);
  state.engaged = Math.max(0, state.engaged - dt);
  if (state.hp <= 0) return;
  state.hp = Math.min(stats.maxHp, state.hp + stats.hpRegen * dt);
  state.mana = Math.min(stats.maxMana, state.mana + stats.manaRegen * dt);
}
