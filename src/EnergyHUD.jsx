import React from 'react';

export function EnergyHUD({ boatState }) {
  const e=boatState.energy;
  const gained=Math.max(0,e.received-e.threshold);
  const transfer=e.role==='giver'?e.name+' → Velero':'Velero → '+e.name;
  return <section className="vessel-stats" aria-label="Energía y nivel del velero">
    <label>Reserva <b>{e.units.toFixed(1)} / {e.capacity}</b>
      <progress value={e.units} max={e.capacity}/>
    </label>
    <label>Velero · Nv. {e.level} <b>{e.nextThreshold?Math.floor(e.received)+' / '+e.nextThreshold:'Máximo'}</b>
      <progress value={e.nextThreshold?gained:1} max={e.nextThreshold?e.nextThreshold-e.threshold:1}/>
    </label>
    <small>{e.connected?transfer+' · Faltan '+Math.ceil(e.linkRemaining)+' u':
      boatState.character?.active?'Anclado · Reserva estable':
      e.units<=0?'Velocidad base':(e.underWay?'En marcha':'En reposo')+' · '+Math.ceil(e.secondsRemaining)+' s de autonomía'}</small>
  </section>;
}
