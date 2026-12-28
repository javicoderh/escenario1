import React, { useEffect, useRef, useState } from 'react';
import { ChevronsRight, Crosshair, Feather, Flame, Footprints, GitBranch, Leaf, Orbit, PawPrint, Plus, Shield, Skull, X, Zap } from 'lucide-react';
import { ATTRIBUTES, LEVEL_GAIN, SKILLS, skillsForClass, slotsForClass, companionRankBonus } from './combat.js';
import { EquipmentPanel } from './EquipmentPanel.jsx';
import { necromancerEffectIcons } from './NecromancerEffectIcon.jsx';
import { dragonIcons } from './dragon-icons.js';

import {PROFICIENCIES, proficiencyStats} from './proficiencies.js';

const pages = { skills: 'Habilidades', attributes: 'Atributos', training:'Destrezas', bindings: 'Atajos', inventory: 'Equipo y botín' };
const trainingLabels={damage:'daño', speed:'% velocidad de ataque',range:'m de alcance',
  magicDamage:'potencia de hechizo',armor:'armadura',auraDamage:'% daño de aura',auraDefense:'defensa de aura',fishing:'pesca'};
const trainingNumber=new Intl.NumberFormat('es-CL',{maximumFractionDigits:2});
const attributeEffects = {
  str: 'Aumenta la vida máxima y su regeneración.',
  agi: 'Acelera los ataques y aporta 1 de armadura por cada 4 puntos.',
  int: 'Aumenta el maná y su regeneración. Potencia las habilidades que escalan con inteligencia.',
};

const skillIcons = { ancestralStrike: Zap, fusion: Orbit, possession: Flame, raise: Skull, heal: Leaf, companion: PawPrint, doubleShot: ChevronsRight,
  fireSandals:Footprints,fireWings:Feather,evasion:Shield, focus:Crosshair, tripleShot:ChevronsRight, ...necromancerEffectIcons, ...dragonIcons };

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
            <h3>{skill.name} · {rank}/{skill.maxRank}</h3>
            <p>{skill.description}</p>
            <p className="skill-effect">{skill.effect}{rank === 0 && ' al aprender'} <strong>
              {effectAt(rank || 1)}{rank > 0 && canGrow && <> → {effectAt(rank + 1)}</>}
            </strong></p>
            <div className="skill-purchase">
              <small>{skill.passive ? 'Pasiva' : skill.cost ? skill.cost + ' de maná' : 'Sin coste de maná'}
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
  return <dialog ref={dialog} className="hero-sheet" aria-labelledby="hero-sheet-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <div className="sheet-content">
      <div className="sheet-heading">
        <div><small>{characterName} · Nivel {combat.level}{combat.forestQuest?.ending?' · Testigo del silencio':''}</small>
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
        <p className="sheet-note">Cada nivel aporta {LEVEL_GAIN.hp} HP y {LEVEL_GAIN.mana} de maná base, {LEVEL_GAIN.attributePoints} puntos libres y 1 de habilidad. Cada cinco niveles ganas 2 de habilidad extra.</p>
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
      {page === 'training' && <div className="sheet-body">
        <p className="sheet-note">+{trainingNumber.format(combat.trainingXp)} % de XP por baja. Spirit y la destreza del arma activa suman hasta 5 % cada una. Los bonos por rango crecen cada vez menos.</p>
        <div className="loot-grid">{Object.entries(PROFICIENCIES).map(([id,{name}])=>{
          if(id==='claws' && combat.classId!=='dragon')return null;
          const {level,points,required,bonuses}=proficiencyStats(combat.proficiencies,id);
          return <div key={id} className={id==='claws'?'claws-progress':undefined}><strong>{name}</strong><p>Nivel {level}</p>
            <progress aria-label={name} value={points} max={required}/><small> {points} / {required}</small>
            {level>0 && <small>{Object.entries(bonuses).map(([stat,value])=>
              `+${trainingNumber.format(value)} ${trainingLabels[stat]}`).join(' · ')}</small>}
          </div>;
        })}</div>
      </div>}
      {page === 'inventory' && <EquipmentPanel combat={combat} sceneRef={sceneRef}/>}
    </div>
  </dialog>;
}
