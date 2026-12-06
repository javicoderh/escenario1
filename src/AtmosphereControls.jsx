import React from 'react';

export function AtmosphereControls({mode, onChange}) {
  return <div className="segmented" role="group" aria-label="Iluminación del mar">
    {[['cycle', 'Ciclo natural'], ['sunset', 'Ocaso'], ['moon', 'Luna llena']].map(([id, label]) =>
      <button key={id} type="button" className={mode === id ? 'active' : ''} aria-pressed={mode === id}
        onClick={() => onChange(id)}>{label}</button>)}
  </div>;
}
