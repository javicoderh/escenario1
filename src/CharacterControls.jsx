import React, { useEffect, useRef } from 'react';

export function CharacterControls({boatState,sceneRef,disabled}) {
  const holding=useRef(null),character=boatState.character;
  function release(){holding.current=null;sceneRef.current?.setVertical(0);}
  useEffect(()=>{if(disabled)release();},[disabled]);
  useEffect(()=>{
    const clear=()=>release();window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
    return()=>{clear();window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);};
  },[sceneRef]);
  function hold(event,value){
    if(disabled || holding.current!==null)return;
    event.preventDefault();holding.current=event.pointerId;event.currentTarget.setPointerCapture(event.pointerId);sceneRef.current?.setVertical(value);
  }
  const verticalButton=(label,code,value)=><button disabled={disabled} aria-label={label} title={`Mantener ${code} para ${label.toLowerCase()}`}
    onPointerDown={e=>hold(e,value)} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
    onKeyDown={e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();sceneRef.current?.setVertical(value);}}}
    onKeyUp={e=>{if([' ','Enter'].includes(e.key))release();}} onBlur={release}><kbd>{code}</kbd>{label}</button>;
  return <div className="character-controls" aria-label="Controles del personaje">
    <div className="character-travel-actions"><button disabled={disabled} className="character-board" onClick={()=>{release();sceneRef.current?.toggleCharacter();}}><kbd>I</kbd>{character?.active?'Embarcar':'Desembarcar'}</button>
    {character?.onLand&&<button disabled={disabled} aria-pressed={character.running} onClick={()=>sceneRef.current?.setRunning(!character.running)}><kbd>Shift</kbd>Esprint</button>}</div>
    {character?.active && <>
      <button disabled={disabled} aria-pressed={character.attacking} onClick={()=>sceneRef.current?.toggleAttackStance()}><kbd>Q</kbd>{character.attacking?'Guardar arco':'Preparar arco'}</button>
      <div className="character-flight-buttons">
        <button disabled={disabled} onClick={()=>sceneRef.current?.jump()}><kbd>Espacio</kbd>{character.onLand?'Saltar':'Impulso'}</button>
        {verticalButton('Subir','F',1)}{verticalButton('Bajar','C',-1)}
      </div>
      <small>{character.onLand?(character.grounded?'En tierra':'En el salto'):boatState.y<=.01?'Vuelo rasante':'En vuelo'} · {boatState.y.toFixed(1)} m<br/>Velero anclado a {Math.round(character.distanceToBoat)} m</small>
    </>}
  </div>;
}
