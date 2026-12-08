import React, { useEffect, useRef, useState } from 'react';
import { ChevronsRight, GitBranch, Leaf, Orbit, PawPrint, Plus, Skull, X } from 'lucide-react';
import { ATTRIBUTES, ITEMS, LEVEL_GAIN, SKILLS, skillsForClass, slotsForClass, companionRankBonus } from './combat.js';
import { SWORD_VALUE } from './ruby-hunt.js';

const pages = { skills: 'Habilidades', attributes: 'Atributos', bindings: 'Atajos', inventory: 'Equipo y botín' };
const attributeEffects = {
  str: 'Aumenta la vida máxima y su regeneración.',
  agi: 'Reduce el tiempo entre ataques.',
  int: 'Aumenta el maná y su regeneración. Cada punto suma 1 % al daño mágico base de las habilidades.',
};

const skillIcons = { raise: Skull, orb: Orbit, heal: Leaf, companion: PawPrint, doubleShot: ChevronsRight };

function skillEffectAt(skill, rank, intelligence) {
  if (skill === SKILLS.companion) {
    const {agi, damagePercent} = companionRankBonus(rank);
    return '+' + agi + ' AGI · +' + damagePercent + ' % daño';
  }
  return skill.power(rank, intelligence) + (skill.unit ?? '');
}

function SkillTree({combat, sceneRef, characterName}) {
  const [active, inspect] = useState(null);
  return <div className="sheet-body">
    <p className="sheet-balance" role="status"><GitBranch size={16}/><strong>{combat.points}</strong>
      {combat.points === 1 ? 'punto disponible' : 'puntos disponibles'}</p>
    <div className="skill-tree" role="group" aria-label={"Habilidades de " + characterName}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) inspect(null);
      }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) inspect(null); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && active) {
          event.preventDefault();
          event.stopPropagation();
          document.getElementById('skill-icon-' + active)?.focus();
          inspect(null);
        }
      }}>
      {Object.entries(skillsForClass(combat.classId)).map(([id, skill]) => {
        const Icon = skillIcons[id], rank = combat.ranks[id];
        const open = active === id, canGrow = rank < skill.maxRank;
        const locked = combat.level < (skill.minLevel ?? 1);
        const effectAt = level => skillEffectAt(skill, level, combat.int);
        return <React.Fragment key={id}>
          <button type="button" className={'skill-icon ' + id} id={'skill-icon-' + id}
            data-learned={rank > 0} aria-label={skill.name} aria-expanded={open}
            aria-controls={open ? 'skill-detail-' + id : undefined}
            onPointerEnter={event => { if (event.pointerType !== 'touch') inspect(id); }}
            onFocus={() => inspect(id)} onClick={() => inspect(id)}>
            <Icon size={25} strokeWidth={1.65} aria-hidden="true"/>
          </button>
          {open && <section className="skill-detail" id={'skill-detail-' + id} aria-label={skill.name}>
            <h3>{skill.name}</h3>
            <p>{skill.description}</p>
            <p className="skill-effect">{skill.effect}{rank === 0 && ' al aprender'} <strong>
              {effectAt(rank || 1)}{rank > 0 && canGrow && <> → {effectAt(rank + 1)}</>}
            </strong></p>
            <div className="skill-purchase">
              <small>{skill.passive ? 'Pasiva' : skill.cost + ' de maná'}
                {skill.cooldown && ' · ' + skill.cooldown + ' s de recarga'}
                {locked && ' · Requiere nivel ' + skill.minLevel}</small>
              {canGrow ? <button type="button" className="sheet-action" disabled={locked || combat.points < 1}
                aria-label={(rank ? 'Mejorar ' : 'Aprender ') + skill.name + ' por un punto'}
                onClick={() => sceneRef.current?.upgradeCombatSkill(id)}>{rank ? 'Mejorar' : 'Aprender'} · 1 punto</button>
                : <small>Aprendida</small>}
            </div>
          </section>}
        </React.Fragment>;
      })}
    </div>
  </div>;
}

export function CharacterSheet({ combat, slots, sceneRef, keys, assign, changeKey, page, onPage, characterName }) {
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
        <div><small>{characterName} · Nivel {combat.level}</small>
          <h2 id="hero-sheet-title">{page === 'skills' ? 'Árbol de habilidades' : pages[page]}</h2></div>
        <button className="sheet-close" onClick={close} aria-label="Cerrar ficha de personaje"><X size={18}/></button>
      </div>
      <div className="sheet-pages" aria-label="Secciones de la ficha">
        {Object.entries(pages).map(([id, name]) => <button key={id} aria-pressed={page === id}
          onClick={() => onPage(id)}>{name}</button>)}
      </div>
      {page === 'skills' && <SkillTree characterName={characterName} combat={combat} sceneRef={sceneRef}/>}
      {page === 'attributes' && <div className="sheet-body">
        <p className="sheet-balance" role="status"><Plus size={16}/><strong>{combat.attributePoints}</strong> {combat.attributePoints === 1 ? 'punto de atributo disponible' : 'puntos de atributo disponibles'}</p>
        {Object.entries(ATTRIBUTES).map(([id, name]) => <div className="attribute-row" key={id}>
          <b className={'attribute-total stat-' + id}>{combat[id]}</b>
          <div><h3>{name}</h3><p>{attributeEffects[id]} {id === combat.primaryAttribute && 'Atributo principal: +2 de daño de ataque por punto.'}</p>
            <small>+{LEVEL_GAIN[id]} por nivel · {combat.allocations[id]} asignados</small></div>
          <button disabled={combat.attributePoints < 1} aria-label={'Asignar un punto a ' + name}
            onClick={() => sceneRef.current?.allocateAttribute(id)}><Plus size={14}/> 1</button>
        </div>)}
        <p className="sheet-note">Ganas {LEVEL_GAIN.attributePoints} puntos libres por nivel.</p>
      </div>}
      {page === 'bindings' && <div className="sheet-body">
        <p className="sheet-note">Elige una tecla y una habilidad por ranura.</p>
        <div className="binding-skills">{Object.entries(slotsForClass(combat.classId)).map(([id, skill]) => <span draggable key={id}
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
            {Object.entries(slotsForClass(combat.classId)).map(([id, value]) => <option value={id} key={id}>{value.name}</option>)}</select>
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
