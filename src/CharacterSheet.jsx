import React, { useEffect, useRef } from 'react';
import { GitBranch, Leaf, Orbit, Plus, X } from 'lucide-react';
import { ATTRIBUTES, ITEMS, LEVEL_GAIN, MAX_SKILL_RANK, SKILLS } from './combat.js';
import { SWORD_VALUE } from './ruby-hunt.js';

const pages = { skills: 'Habilidades', attributes: 'Atributos', bindings: 'Atajos', inventory: 'Equipo y botín' };
const attributeEffects = {
  str: 'Aumenta la vida máxima y su regeneración.',
  agi: 'Reduce el tiempo entre ataques.',
  int: 'Aumenta el maná, su regeneración y la potencia de tus habilidades.',
};

export function CharacterSheet({ combat, slots, sceneRef, keys, assign, changeKey, page, onPage }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  function close() {
    const canvas = dialog.current.closest('.viewer')?.querySelector('canvas');
    onPage(null);
    requestAnimationFrame(() => canvas?.focus({preventScroll:true}));
  }
  const inventory = combat.inventory;
  return <dialog ref={dialog} className="hero-sheet" aria-labelledby="hero-sheet-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <div className="sheet-content">
      <div className="sheet-heading">
        <div><small>Náyade · Nivel {combat.level}</small>
          <h2 id="hero-sheet-title">{page === 'skills' ? 'Árbol de habilidades' : pages[page]}</h2></div>
        <button className="sheet-close" onClick={close} aria-label="Cerrar ficha de personaje"><X size={18}/></button>
      </div>
      <div className="sheet-pages" aria-label="Secciones de la ficha">
        {Object.entries(pages).map(([id, name]) => <button key={id} aria-pressed={page === id}
          onClick={() => onPage(id)}>{name}</button>)}
      </div>
      {page === 'skills' && <div className="sheet-body">
        <p className="sheet-balance" role="status"><GitBranch size={16}/><strong>{combat.points}</strong> {combat.points === 1 ? 'punto de habilidad disponible' : 'puntos de habilidad disponibles'}</p>
        <div className="skill-branches">
          {Object.entries(SKILLS).map(([id, skill]) => {
            const rank = combat.ranks[id], maxed = rank >= MAX_SKILL_RANK;
            const amount = skill.power(rank, combat.int);
            return <section key={id} className={'skill-branch ' + id}>
              <div className="skill-emblem">{id === 'orb' ? <Orbit/> : <Leaf/>}</div>
              <h3>{skill.name}</h3>
              <ol className="skill-ranks" aria-label={'Rango ' + rank + ' de ' + MAX_SKILL_RANK}>
                {Array.from({length: MAX_SKILL_RANK}, (_, i) => <li className={i < rank ? 'learned' : ''} key={i}>{i + 1}</li>)}
              </ol>
              <p>{id === 'orb' ? 'Daño mágico' : 'Vida recuperada'} <b>{amount}{!maxed && ' → ' + skill.power(rank + 1, combat.int)}</b></p>
              <small>{skill.cost} de maná · Rango {rank}/{MAX_SKILL_RANK}</small>
              <button disabled={!combat.points || maxed} aria-label={'Mejorar ' + skill.name}
                onClick={() => sceneRef.current?.upgradeCombatSkill(id)}>{maxed ? 'Rango máximo' : 'Mejorar · 1 punto'}</button>
            </section>;
          })}
        </div>
        <p className="sheet-note">Ganas {LEVEL_GAIN.points} punto de habilidad al subir de nivel.</p>
      </div>}
      {page === 'attributes' && <div className="sheet-body">
        <p className="sheet-balance" role="status"><Plus size={16}/><strong>{combat.attributePoints}</strong> {combat.attributePoints === 1 ? 'punto de atributo disponible' : 'puntos de atributo disponibles'}</p>
        {Object.entries(ATTRIBUTES).map(([id, name]) => <div className="attribute-row" key={id}>
          <b className={'attribute-total stat-' + id}>{combat[id]}</b>
          <div><h3>{name}</h3><p>{attributeEffects[id]}</p>
            <small>+{LEVEL_GAIN[id]} por nivel · {combat.allocations[id]} asignados</small></div>
          <button disabled={combat.attributePoints < 1} aria-label={'Asignar un punto a ' + name}
            onClick={() => sceneRef.current?.allocateAttribute(id)}><Plus size={14}/> 1</button>
        </div>)}
        <p className="sheet-note">Ganas {LEVEL_GAIN.attributePoints} puntos libres por nivel. Tu atributo más alto también aumenta el daño de ataque.</p>
      </div>}
      {page === 'bindings' && <div className="sheet-body">
        <p className="sheet-note">Elige una tecla y una habilidad por ranura.</p>
        <div className="binding-skills">{Object.entries(SKILLS).map(([id, skill]) => <span draggable key={id}
          onDragStart={event => event.dataTransfer.setData('application/x-lotus-skill', id)}>{skill.name}</span>)}</div>
        {slots.map(({ key, skill }, index) => <div className="binding-row" key={index}
          onDragOver={event => event.preventDefault()}
          onDrop={event => {
            event.preventDefault();
            const id = event.dataTransfer.getData('application/x-lotus-skill');
            if (id) assign(index, id);
          }}>
          <span>Ranura {index + 1}</span>
          <select value={key} aria-label={'Tecla de la ranura ' + (index + 1)} onChange={event => changeKey(index, event.target.value)}>
            {keys.map(value => <option key={value}>{value}</option>)}</select>
          <select value={skill} aria-label={'Habilidad de la ranura ' + (index + 1)} onChange={event => assign(index, event.target.value)}>
            <option value="">Libre</option>
            {Object.entries(SKILLS).map(([id, value]) => <option value={id} key={id}>{value.name}</option>)}</select>
        </div>)}
      </div>}
      {page === 'inventory' && <div className="sheet-body">
        <div className="loot-grid">{[['Oro',inventory.gp],['Manzanas',inventory.apples],['Espadas gastadas',inventory.swords]].map(([label, count]) =>
          <div key={label}><small>{label}</small><b>{count}</b></div>)}</div>
        {inventory.swords > 0 && <button className="sheet-action" disabled={combat.hp <= 0}
          onClick={() => sceneRef.current?.sellSword()}>Vender espada gastada · {SWORD_VALUE} GP</button>}
        <label className="equipment-picker">Accesorio equipado
          <select value={combat.equipment} disabled={combat.engaged > 0 || combat.hp <= 0}
            onChange={event => sceneRef.current?.equipCombatItem(event.target.value)}>
            <option value="">Sin accesorio</option>
            {Object.entries(ITEMS).map(([id, item]) => <option key={id} value={id}>{item.name} · {item.rarity}</option>)}
          </select></label>
      </div>}
    </div>
  </dialog>;
}
