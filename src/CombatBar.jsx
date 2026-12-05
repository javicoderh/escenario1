import React, { useEffect, useState } from 'react';
import { ITEMS, SKILLS } from './combat.js';
import { SWORD_VALUE } from './ruby-hunt.js';

const STORAGE_KEY = 'flamming-lottus-skill-bar-v1';
const KEYS = '1234567890BGJKLNOPUVXYZ'.split('');
const defaults = [
  { key: '1', skill: 'orb' }, { key: '2', skill: 'heal' },
  { key: '3', skill: '' }, { key: '4', skill: '' },
];

function readSlots() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.length === defaults.length && new Set(saved.map(slot => slot.key)).size === defaults.length &&
      saved.every(({ key, skill }) => KEYS.includes(key) && (skill === '' || Object.hasOwn(SKILLS, skill)))) return saved;
  } catch {}
  return defaults;
}

export function CombatBar({ combat, orb, sceneRef, disabled }) {
  const [slots, setSlots] = useState(readSlots);
  const [selectedSkill, selectSkill] = useState('');
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(slots)); } catch {}
  }, [slots]);
  useEffect(() => {
    if (disabled || !combat || combat.hp <= 0) return;
    function onKey(event) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const slot = slots.find(item => item.key === event.key.toUpperCase());
      if (!slot?.skill) return;
      event.preventDefault();
      sceneRef.current?.useCombatSkill(slot.skill);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [slots, sceneRef, disabled, combat?.hp > 0]);
  if (!combat) return null;

  function assign(index, skill) {
    if (skill !== '' && !Object.hasOwn(SKILLS, skill)) return;
    setSlots(previous => previous.map((slot, i) => i === index ? { ...slot, skill } :
      skill && slot.skill === skill ? { ...slot, skill: '' } : slot));
    selectSkill('');
  }

  return <section className="combat-bar" aria-label="Combate">
    <div className="combat-resources">
      <span><b>HP</b> {Math.ceil(combat.hp)}/{combat.maxHp}</span>
      <span><b>Maná</b> {Math.floor(combat.mana)}/{combat.maxMana}</span>
      <span>Niv. {combat.level}</span>
    </div>
    {combat.hp <= 0 && <button disabled={disabled} onClick={() => sceneRef.current?.recoverPlayer()}>Regresar al loto</button>}
    {combat.nearbyCorpse && combat.hp>0 && <button disabled={disabled}
      onClick={()=>sceneRef.current?.lootNearby()}>Saquear cuerpo</button>}
    {combat.target && <div className="combat-resources"><strong>{combat.target.name}</strong>
      <span>{Math.ceil(combat.target.hp)}{combat.target.maxHp ? ' / '+combat.target.maxHp : ''} HP</span></div>}
    {combat.inventory.apples>0 && <button disabled={disabled || combat.hp<=0 || combat.hp>=combat.maxHp}
      title="Recupera el 15 % del HP máximo" onClick={()=>sceneRef.current?.eatApple()}>Comer manzana · {combat.inventory.apples}</button>}
    <div className="combat-slots">
      {slots.map(({ key, skill }, index) => {
        const cooldown = skill === 'heal' ? combat.cooldown : skill === 'orb' ? orb?.cooldown : 0;
        const activeOrb = skill === 'orb' && orb?.active;
        return <button key={index} type="button"
          disabled={disabled || combat.hp <= 0}
          onDragOver={event => event.preventDefault()}
          onDrop={event => { event.preventDefault(); assign(index, event.dataTransfer.getData('application/x-lotus-skill')); }}
          onClick={() => selectedSkill ? assign(index, selectedSkill) : skill && sceneRef.current?.useCombatSkill(skill)}>
          <kbd>{key}</kbd> {activeOrb ? 'Salto etéreo' : SKILLS[skill]?.name ?? 'Vacía'}
          {cooldown > 0 && <small>{cooldown.toFixed(1)} s</small>}
        </button>;
      })}
    </div>
    <details>
      <summary>Habilidades y equipo</summary>
      <p><b>Botín</b> · {combat.inventory.gp} GP · Manzanas ×{combat.inventory.apples} · Espadas gastadas ×{combat.inventory.swords}</p>
      {combat.inventory.swords>0 && <button disabled={disabled || combat.hp<=0}
        onClick={()=>sceneRef.current?.sellSword()}>Vender espada gastada · {SWORD_VALUE} GP</button>}
      <p>STR {combat.str} · AGI {combat.agi} · INT {combat.int}<br/>
        Daño {combat.damage.toFixed(1)} · Alcance {combat.range} m · Intervalo {combat.interval.toFixed(2)} s<br/>
        Regen. {combat.hpRegen.toFixed(1)} HP/s · {combat.manaRegen.toFixed(1)} maná/s<br/>
        XP {combat.xp}/{100 * combat.level ** 2} · Puntos {combat.points}</p>
      <label>Equipo <select value={combat.equipment} disabled={disabled || combat.engaged > 0 || combat.hp <= 0}
        onChange={event => sceneRef.current?.equipCombatItem(event.target.value)}>
        <option value="">Sin accesorio</option>
        {Object.entries(ITEMS).map(([id, item]) => <option key={id} value={id}>{item.name} · {item.rarity}</option>)}
      </select></label>
      <p>Arrastra una habilidad a una ranura o selecciónala y pulsa la ranura.</p>
      {Object.entries(SKILLS).map(([id, skill]) => <div key={id} className="combat-config-row">
        <button type="button" draggable aria-pressed={selectedSkill === id}
          onDragStart={event => event.dataTransfer.setData('application/x-lotus-skill', id)}
          onClick={() => selectSkill(selectedSkill === id ? '' : id)}>{skill.name} · Nv. {combat.ranks[id]} · {skill.cost} maná</button>
        <button disabled={disabled || !combat.points || combat.ranks[id] >= 5} aria-label={`Mejorar ${skill.name}`}
          onClick={() => sceneRef.current?.upgradeCombatSkill(id)}>+</button>
      </div>)}
      {slots.map(({ key, skill }, index) => <div className="combat-config-row" key={index}>
        <label>Ranura {index + 1} <select value={key} onChange={event => {
          const nextKey = event.target.value;
          setSlots(previous => previous.map((slot, i) => i === index ? { ...slot, key: nextKey } : slot.key === nextKey ? { ...slot, key } : slot));
        }}>{KEYS.map(value => <option key={value}>{value}</option>)}</select></label>
        {skill && <button onClick={() => assign(index, '')}>Quitar {SKILLS[skill].name}</button>}
      </div>)}
    </details>
  </section>;
}
