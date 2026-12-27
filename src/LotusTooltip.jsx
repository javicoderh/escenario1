import React from 'react';
import { NECROMANCER_EFFECTS } from './necromancer-effects.js';
import { dragonIcons } from './dragon-icons.js';
import { necromancerEffectIcons } from './NecromancerEffectIcon.jsx';

export function LotusTooltip({ hover }) {
  if (!hover) return null;
  if(hover.sakura)return <div className="lotus-tooltip sakura-tooltip" role="tooltip" style={{left:hover.x,top:hover.y}}>
    <strong>Sakura del lobo</strong>
    <p>Mindfull Spot · <b>Spirit ×2</b></p>
    <p>{hover.flying?'Haz clic para posarte en el lomo.':'Haz clic para trepar cinco pasos. Sigue con W o baja con S.'}</p>
  </div>;
  if (hover.hp !== undefined) return <div className="lotus-tooltip" role="tooltip" style={{left:hover.x,top:hover.y}}>
    <strong>{hover.name}</strong>
    {hover.xp>0&&<p>Nivel {hover.level} · <b>+{hover.xp} XP</b>{hover.gap>0&&' · Reducción por nivel'}</p>}
    {hover.training ? <p>Entrenamiento · <b>Vida infinita</b></p> : <>
      <p>Vida <b>{hover.hp} / {hover.maxHp} HP</b></p>
      <div className="energy-track"><span style={{width:`${100*hover.hp/hover.maxHp}%`}}/></div>
    </>}
    {!!hover.effects?.length && <div className="creature-effects" aria-label="Efectos activos">
      {hover.effects.map(({id,rank,seconds})=>{
        const Icon=dragonIcons[id]??necromancerEffectIcons[id],skill=NECROMANCER_EFFECTS[id];
        const time=seconds>=60 ? Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0') : seconds+' s';
        if(dragonIcons[id])return <span key={id} className={id}>
          <Icon size={14}/>{id==='garras'?'Aturdido':'Lentitud −'+rank+' %'} <small>{time}</small>
        </span>;
        const label=id==='soulEdge' && !hover.friendly ? 'Marca espectral' : skill.name;
        return <span key={id} className={id} aria-label={label+' · '+skill.power(rank)}>
          <Icon size={14} aria-hidden="true"/> {label} <small>{time}</small>
        </span>;
      })}
    </div>}
  </div>;
  const { lotus, x, y, connected } = hover;
  const giver = lotus.energyRole === 'giver', percent = Math.round(lotus.energy / lotus.capacity * 100);
  const complete = lotus.energy >= lotus.capacity - 1e-8;
  return <div className="lotus-tooltip" role="tooltip" style={{left:x,top:y}}>
    <span>{giver ? 'GIVER · FUENTE' : 'TAKER · RECEPTOR'} · {lotus.size}</span>
    <strong>{lotus.name}</strong>
    <p>{giver ? 'Carga restante' : 'Carga recibida'} <b>{lotus.energy.toFixed(1)} / {lotus.capacity} u</b></p>
    <div className="energy-track"><span style={{width:`${percent}%`}}/></div>
    {giver && !connected && !complete && <p>Recarga completa en <b>{Math.ceil(lotus.refillLeft ?? 60)} s</b></p>}
    <small>{!giver && complete ? 'Loto restaurado · Objetivo completo' : connected ? `${giver ? 'Entregando' : 'Recibiendo'} ${lotus.rate} u/s` : `${percent}% · ${giver ? 'Entrega' : 'Recibe'} hasta ${lotus.rate} u/s`}</small>
  </div>;
}
