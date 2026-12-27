import React, { useEffect, useRef, useState } from 'react';
import { Backpack, ChartNoAxesColumnIncreasing, ChevronsRight, Crosshair, Feather, Flame, Footprints, GitBranch, Leaf, Orbit, PawPrint, Plus, Skull, Sword, Timer } from 'lucide-react';
import { ATTRIBUTES, slotsForClass, experienceProgress, healthPerSecond } from './combat.js';
import { EnergyHUD } from './EnergyHUD.jsx';
import { OrbHUD } from './OrbHUD.jsx';
import { CharacterSheet } from './CharacterSheet.jsx';
import { necromancerEffectIcons } from './NecromancerEffectIcon.jsx';
import { dragonIcons } from './dragon-icons.js';

const lootItems={gp:'GP',apples:'Manzana',swords:'Espada'};
function CorpseActions({body,disabled,sceneRef}){
  const [choosing,setChoosing]=useState(false);
  const group=useRef(null);
  const take=requested=>sceneRef.current?.lootNearby(body.id,requested);
  useEffect(()=>{
    const row=group.current.parentElement;
    if(!choosing)return;
    const previous=row.scrollLeft;
    row.scrollLeft+=group.current.getBoundingClientRect().left-row.getBoundingClientRect().left-8;
    return ()=>{row.scrollLeft=previous;};
  },[choosing]);
  return <div ref={group} role="group" className="corpse-actions" aria-label={'Botín · '+body.label}>
    {choosing?<>
      <button disabled={disabled} onClick={()=>setChoosing(false)}>Volver · {stormTimer(body.seconds)}</button>
      {Object.entries(lootItems).map(([key,name])=>body[key]>0&&
        <button key={key} disabled={disabled} onClick={()=>take({[key]:1})}>+1 {name} ({body[key]})</button>)}
    </>:<>
      <button disabled={disabled} onClick={()=>take()} title={body.plate?'Recoger la placa de Bronce':'Recoger todo el botín del cuerpo marcado'}>
        {body.plate?'Recoger':'Saquear cuerpo'} · {body.label} · {stormTimer(body.seconds)}
      </button>
      {!body.plate&&body.apples+body.swords+body.gp>1&&
        <button disabled={disabled} onClick={()=>setChoosing(true)}>Elegir</button>}
    </>}
  </div>;
}

function stormTimer(remaining) {
  const seconds = Math.ceil(remaining);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

const LEGACY_BAR = 'flamming-lottus-skill-bar-v1';
const PREVIOUS_BAR = 'flamming-lottus-skill-bar-v2';
const STORAGE_KEY = 'flamming-lottus-skill-bar-v3';
const LEGACY_NECROMANCER_BAR = 'flamming-lottus-necromancer-skill-bar-v2';
const NECROMANCER_BAR = 'flamming-lottus-necromancer-skill-bar-v3';
const LEGACY_SHAMAN_BAR = 'flamming-lottus-shaman-skill-bar-v1';
const PREVIOUS_SHAMAN_BAR = 'flamming-lottus-shaman-skill-bar-v2';
const previousDragonBar='flamming-lottus-dragon-skill-bar-v1';
const barKey = id => id==='dragon' ? 'flamming-lottus-dragon-skill-bar-v2' : id==='shaman' ? 'flamming-lottus-shaman-skill-bar-v3' : id==='necromancer' ? NECROMANCER_BAR : STORAGE_KEY;
const KEYS = '1234567890BGJKLNOPUVXY'.split('');
const defaults = [
  { key: '1', skill: '' }, { key: '2', skill: '' },
  { key: '3', skill: 'tripleShot' }, { key: '4', skill: '' },
];
const necromancerDefaults=defaults.map((slot,index)=>({...slot,skill:['boneWard','graveCurse','raise','soulEdge'][index]}));
const shamanDefaults=defaults.map((slot,index)=>({...slot,skill:['possession','fusion','fireSandals','fireWings'][index]}));
const shamanIcons={possession:Flame,fusion:Orbit,fireSandals:Footprints,fireWings:Feather};
const dragonDefaults=defaults.map((slot,index)=>({...slot,skill:['languetazo','aliento','tormenta','stomp'][index]}));
const shortNames = { str: 'FUE', agi: 'AGI', int: 'INT' };

function readSlots(storage, classId) {
  const available=slotsForClass(classId);
  try {
    const current = storage.getItem(barKey(classId));
    const saved = JSON.parse(current ?? (classId==='dragon'?storage.getItem(previousDragonBar):classId==='shaman' ? storage.getItem(PREVIOUS_SHAMAN_BAR) ?? storage.getItem(LEGACY_SHAMAN_BAR) :
      storage.getItem(classId==='necromancer'?LEGACY_NECROMANCER_BAR:PREVIOUS_BAR) ?? storage.getItem(LEGACY_BAR)));
    // Z now belongs to auto-attack. Preserve the skill and the other bindings.
    if(Array.isArray(saved)){
      const old=saved.find(slot=>slot?.key==='Z');
      if(old) old.key=KEYS.find(key=>!saved.some(slot=>slot?.key===key));
    }
    if (Array.isArray(saved) && saved.length === defaults.length &&
      new Set(saved.map(slot => slot.key)).size === defaults.length &&
      saved.every(({key}) => KEYS.includes(key))) {
      const incompatible=saved.filter(slot=>slot.skill && !Object.hasOwn(available,slot.skill));
      for(const slot of incompatible) slot.skill='';
      if(classId==='dragon'&&!current&&!saved.some(slot=>slot.skill==='stomp')){
        const free=saved.find(slot=>slot.key==='4'&&!slot.skill)??saved.find(slot=>!slot.skill);
        if(free)free.skill='stomp';
      }
      if(classId==='shaman' && !current) for(const {key,skill} of shamanDefaults){
        if(saved.some(slot=>slot.skill===skill)) continue;
        const free=saved.find(slot=>slot.key===key && !slot.skill) ?? saved.find(slot=>!slot.skill);
        if(free) free.skill=skill;
      }
      if(classId==='archer' && !current) {
        const oldHeal=saved.find(slot=>slot.key==='2' && slot.skill==='heal');
        if(oldHeal) oldHeal.skill='';
      }
      if(classId === 'necromancer' && (!current || incompatible.length) && !saved.some(slot=>slot.skill==='raise')) {
        const free=saved.find(slot=>slot.key==='3' && !slot.skill) ?? saved.find(slot=>!slot.skill);
        if(free) free.skill='raise';
      }
      if(classId==='necromancer' && !current) for(const {key,skill} of necromancerDefaults) {
        if(saved.some(slot=>slot.skill===skill)) continue;
        const free=saved.find(slot=>slot.key===key && !slot.skill) ?? saved.find(slot=>!slot.skill);
        if(free) free.skill=skill;
      }
      if(classId==='archer' && !current && !saved.some(slot=>slot.skill==='tripleShot')) {
        const free=saved.find(slot=>slot.key==='3' && !slot.skill) ?? saved.find(slot=>!slot.skill);
        if(free) free.skill='tripleShot';
      }
      return saved;
    }
  } catch {}
  return classId==='dragon'?dragonDefaults:classId==='shaman' ? shamanDefaults : classId==='necromancer' ? necromancerDefaults : defaults;
}

function VitalBar({ name, value, max, regen, kind }) {
  return <div className={'hero-vital ' + kind} role="meter" aria-label={name}
    aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} title={name + ' · +' + regen.toFixed(1) + ' por segundo'}>
    <i style={{width: (value / max * 100) + '%'}}/>
    <span>{name}</span><b>{value} / {max}</b>
  </div>;
}

const LOOT=[['gp','Oro','●'],['apples','Manzana','🍎'],['swords','Espada gastada','⚔']];

export function CombatBar({ boatState, playing, classId, combat, onFoot, sceneRef, sheet, onSheetChange, disabled, blocked, storage, characterName, className }) {
  const available=slotsForClass(classId);
  const [slots, setSlots] = useState(() => readSlots(storage,classId));
  useEffect(() => {
    try { storage.setItem(barKey(classId), JSON.stringify(slots)); } catch {}
  }, [slots, storage, classId]);
  const alive = combat?.hp > 0;
  useEffect(() => {
    if (disabled || sheet || !alive) return;
    function onKey(event) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const slot = slots.find(item => item.key === event.key.toUpperCase());
      if (slot?.skill) {
        event.preventDefault();
        sceneRef.current?.useCombatSkill(slot.skill);
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [slots, sceneRef, disabled, sheet, alive]);
  if (!combat) return null;

  function assign(index, skill) {
    if (skill !== '' && !Object.hasOwn(available, skill)) return;
    setSlots(previous => previous.map((slot, i) => i === index ? { ...slot, skill } :
      skill && slot.skill === skill ? { ...slot, skill: '' } : slot));
  }
  function changeKey(index, key) {
    setSlots(previous => previous.map((slot, i) => i === index ? { ...slot, key } :
      slot.key === key ? { ...slot, key: previous[index].key } : slot));
  }
  const xp = experienceProgress(combat.xp);
  const xpText = 'Faltan ' + xp.remaining + ' XP para el nivel ' + (xp.level + 1);
  const reward=combat.lastHunt;
  const contextActions = combat.huntNotice || combat.summons?.body || !alive || combat.nearbyCorpse || combat.inventory.apples > 0 || combat.target;
  return <section className="hero-hud" aria-label={"Panel de " + characterName}>
    <div className="hero-context">
      {contextActions && !sheet && !blocked && <>
      {combat.target?.training ? <span>{combat.target.name} · ∞ HP
        {combat.target.training.lastGesture && <> · <strong>{combat.target.training.lastGesture}</strong></>}
        {combat.target.training.hits>0 && <> · {combat.target.training.hits} {combat.target.training.hits===1?'golpe':'golpes'} · {combat.target.training.damage} de daño</>}
      </span> : combat.target && <span>{combat.target.name} · {Math.ceil(combat.target.hp)} / {combat.target.maxHp} HP{combat.target.action&&<strong> · {combat.target.action}</strong>}</span>}
      {combat.dragonEffects?.map(({id,rank,seconds})=><span key={id}>
        {id==='garras'?'Aturdido':'Lentitud −'+rank+' %'} · {seconds} s
      </span>)}
      {!alive && <button disabled={disabled} onClick={() => sceneRef.current?.recoverPlayer()}>{!boatState.tutorial?.boatUnlocked || (boatState.character?.onLand&&!combat.story.ending)?'Regresar al muelle':'Regresar al loto'}</button>}
      {alive && combat.summons?.body && <button disabled={disabled || combat.mana<available.raise.cost}
        onClick={()=>sceneRef.current?.useCombatSkill('raise')}>Alzar · {combat.summons.body}</button>}
      {alive && combat.nearbyCorpse && <CorpseActions key={combat.nearbyCorpse.id} body={combat.nearbyCorpse} disabled={disabled} sceneRef={sceneRef}/>}
      {alive && combat.inventory.apples > 0 && <button disabled={disabled || combat.hp >= combat.maxHp}
        title="Recupera el 15 % de tu vida máxima" onClick={() => sceneRef.current?.eatApple()}>Comer manzana · {combat.inventory.apples}</button>}
      {combat.huntNotice && reward && <span className="hunt-xp" role="status">+{reward.xp} XP · {reward.name}{reward.gap>0&&' · Reducción por nivel'}</span>}
      </>}
    </div>
    <div className="hero-console">
      <div className="hero-identity">
        <button type="button" className="hero-portrait" data-class={classId} aria-label={'Experiencia de ' + characterName + ', nivel ' + xp.level}
          aria-describedby="hero-xp-tip" onClick={event => event.currentTarget.focus()}>
          <span className="hero-xp-ring" role="progressbar" aria-label="Experiencia del nivel"
            aria-valuemin={0} aria-valuemax={xp.required} aria-valuenow={xp.earned} aria-valuetext={xpText}
            style={{'--xp': (xp.earned / xp.required * 100) + '%'}}><i/></span>
          <b>{xp.level}</b>
          <span className="hero-xp-tip" role="tooltip" id="hero-xp-tip"><strong>{xpText}</strong>{xp.earned} / {xp.required} XP del nivel actual
            {reward&&<><strong>{reward.name} · +{reward.xp} XP</strong>
              Base {reward.base} · Entrenamiento +{reward.bonus} %
              {reward.gap>0&&<span style={{display:'block'}}>Reducción por diferencia de nivel · Nv. {reward.playerLevel} contra {reward.level}</span>}</>}
          </span>
        </button>
        <div className="hero-vitals">
          <span className="hero-role">{onFoot ? className : 'A bordo del velero'}{combat.summons && ` · Esqueletos ${combat.summons.count}/${combat.summons.cap}`}</span>
          <h2>{characterName}</h2>
          <VitalBar name="Vida" value={Math.ceil(combat.hp)} max={combat.maxHp} regen={healthPerSecond(combat,combat.engaged)} kind="health"/>
          <VitalBar name="Maná" value={Math.floor(combat.mana)} max={combat.maxMana} regen={combat.manaRegen} kind="mana"/>
        </div>
      </div>
      <div className="hero-stats">
        <div className="hero-primary">{Object.entries(ATTRIBUTES).map(([id, name]) =>
          <span key={id} className={'stat-' + id} title={name} aria-label={name + ' ' + combat[id]}>{shortNames[id]} <b>{combat[id]}</b></span>)}</div>
        <div className="hero-secondary">
          <span title={`Daño de ataque · atributo principal: ${ATTRIBUTES[combat.primaryAttribute]}`}><Sword/>{+combat.damageMin.toFixed(1)}–{+combat.damageMax.toFixed(1)}</span>
          <span title="Alcance de ataque"><Crosshair/>{+combat.range.toFixed(2)} m</span>
          <span title="Intervalo entre ataques"><Timer/>{combat.interval.toFixed(2)} s</span>
        </div>
        {combat.attributePoints > 0 && <button className="hero-allocate" disabled={blocked} onClick={() => onSheetChange('attributes')}>
          <Plus size={12}/> Asignar atributos · {combat.attributePoints}</button>}
      </div>
      <div className="hero-slots" aria-label="Atajos de habilidades">
        {slots.map(({ key, skill }, index) => {
          const label = available[skill]?.name;
          const cooldown = skill === 'heal' ? combat.cooldown : skill==='tripleShot' ? combat.tripleShotCooldown : combat.dragonCooldowns?.[skill]??0;
          const EffectIcon=dragonIcons[skill]??shamanIcons[skill]??necromancerEffectIcons[skill];
          const fire=skill==='fireSandals'||skill==='fireWings';
          const bound=skill==='languetazo'?combat.aimingTongue:skill==='tormenta'?combat.stormTime>0:
            fire ? combat.fireTarget===skill : skill==='possession' ? !!combat.possessedItem : skill==='fusion' ? combat.fusionRequested : undefined;
          const activeLabel=skill==='languetazo'?'Elige objetivo':skill==='tormenta'?'Carga · '+stormTimer(combat.stormTime):
            fire ? (combat.firePhase===(skill==='fireSandals'?1:-1)?'Liberar zorro':'Encendiendo…') :
            skill==='fusion' ? (combat.fusion===1?'Separar alma':'Fusionando…') :
            (combat.imbuement?'Liberar alma':'Imbuyendo…');
          const locked=skill && !combat.ranks[skill];
          return <button key={index} className={'hero-slot ' + (skill || 'empty')} type="button"
            aria-pressed={bound}
            aria-label={label ? key + ' · ' + label : 'Configurar ranura ' + (index + 1)}
            title={locked ? label+' · Aprende la habilidad al nivel '+(available[skill].minLevel??1) : label ? label + ' · ' + key + ' · Rango ' + combat.ranks[skill] : 'Asignar habilidad'}
            disabled={skill ? disabled || !alive || locked || (classId==='dragon' && (!onFoot || cooldown>0)) || (skill==='tripleShot'&&cooldown>0) ||
              ((skill==='raise'||EffectIcon) && combat.mana<available[skill].cost) : blocked}
            onClick={() => skill === 'companion' ? sceneRef.current?.toggleCompanionControl() :
              skill ? sceneRef.current?.useCombatSkill(skill) : onSheetChange('bindings')}
            onContextMenu={skill === 'companion' ? event=>{event.preventDefault();sceneRef.current?.toggleCompanionAuto();} : undefined}>
            <span className="slot-art"><kbd>{key}</kbd>
              {EffectIcon ? <EffectIcon/> : skill === 'heal' ? <Leaf/> : skill === 'companion' ? <PawPrint/> : skill === 'raise' ? <Skull/> : skill==='tripleShot' ? <ChevronsRight/> : <Plus/>}
              {cooldown > 0 && <span className="slot-cooldown">{cooldown.toFixed(1)} s</span>}
            </span>
            <span className="slot-label">{bound ? activeLabel : label || 'Libre'}</span>
          </button>;
        })}
      </div>
      <div className="hero-commands">
        {combat.pet && <button type="button" className="hero-pet-auto" disabled={disabled || !alive}
          aria-pressed={combat.pet.auto}
          aria-label="Autoataque del lobo"
          title={(combat.pet.auto?'Autoataque activo':'Autoataque desactivado')+' · Lobo N'+combat.pet.level+' · '+combat.pet.hp+'/'+Math.ceil(combat.pet.maxHp)+' HP · Tecla 2 para control manual'}
          onClick={()=>sceneRef.current?.toggleCompanionAuto()}
          onContextMenu={event=>{event.preventDefault();sceneRef.current?.toggleCompanionAuto();}}>
          {combat.pet.auto?<Crosshair size={17}/>:<PawPrint size={17}/>}
        </button>}
        <button className="hero-tree-button" disabled={blocked} onClick={() => onSheetChange('skills')}>
          <GitBranch size={16}/><span>Árbol de habilidades</span><b aria-label={combat.points + ' puntos de habilidad disponibles'}>{combat.points}</b>
        </button>
        <button type="button" disabled={blocked} title="Progreso de destrezas" aria-label="Progreso de destrezas"
          aria-haspopup="dialog" onClick={() => onSheetChange('training')}>
          <ChartNoAxesColumnIncreasing size={17} aria-hidden="true"/>
        </button>
        <button className="hero-bag" disabled={blocked} onClick={() => onSheetChange('inventory')}><Backpack size={14}/> Equipo y botín</button>
      </div>
    </div>
    <div className="voyage-row">
      {boatState.tutorial.boatUnlocked ? <>
        <EnergyHUD boatState={boatState}/>
        <OrbHUD {...{characterName,boatState,sceneRef,playing}} suspended={blocked||!!boatState.transition}/>
      </> : <div className="alba-tracker">
        <strong>La octava campanada</strong>
        <span>{combat.story.chapter} de 8 recuerdos recuperados</span>
        <progress max={8} value={combat.story.chapter} aria-label="Recuerdos del Alba"/>
        <button type="button" disabled={blocked} onClick={()=>sceneRef.current?.showJournal()}>Diario</button>
      </div>}
    </div>
    <div className="loot-strip">
      <button type="button" disabled={blocked} onClick={()=>onSheetChange('inventory')} title="Ver equipo y botín">Botín</button>
      <div aria-live="polite">{LOOT.map(([id,label,icon])=>{
        const count=Math.min(combat.recentLoot[id]??0,combat.inventory[id]??0);
        return count>0?<span key={id}><i aria-hidden="true">{icon}</i>{label} ×{count}</span>:null;
      })}</div>
    </div>
    {sheet && <CharacterSheet characterName={characterName} {...{combat, slots, sceneRef, assign, changeKey}} keys={KEYS} page={sheet} onPage={onSheetChange} />}
  </section>;
}
