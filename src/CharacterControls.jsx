import React, { useEffect, useRef } from 'react';
import { AUTO_ATTACK_RADIUS } from './auto-attack.js';

export function CharacterControls({boatState,sceneRef,disabled,weapon}) {
  const holding=useRef(null),character=boatState.character;
  const boatUnlocked=boatState.tutorial?.boatUnlocked;
  const armed=boatState.combat?.gear.equipped.main;
  const weaponLabel=weapon==='varita'?'varita y escudo':weapon==='bastón' && armed!=='staff' ? (armed?'espada':'puños') : weapon;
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
  const verticalButton=(label,code,value)=><button key={code} disabled={disabled} aria-label={label} title={`Mantener ${code} para ${label.toLowerCase()}`}
    onPointerDown={e=>hold(e,value)} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
    onKeyDown={e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();sceneRef.current?.setVertical(value);}}}
    onKeyUp={e=>{if([' ','Enter'].includes(e.key))release();}} onBlur={release}><kbd>{code}</kbd>{label}</button>;
  if(character?.sakura){
    const state=character.sakura;
    const name={approach:'Hacia las raíces',climb:character.autoSteps!=null?'Trepar · '+character.autoSteps+' / 5 pasos':'Escalada · '+Math.round(character.climbed*100)+' %',
      landing:'Vuelo al lomo',focus:'Mindfull Spot · Spirit ×2',takeoff:'Despegando'}[state];
    return <div className="character-controls sakura-controls" aria-label="Sakura del lobo">
      <small>{name}</small>
      <div className="character-flight-buttons">
        {(state==='approach'||state==='climb')&&verticalButton('Trepar','W',1)}
        {(state==='climb'||state==='focus')&&verticalButton('Bajar','S',-1)}
        {state!=='takeoff'&&<button disabled={disabled} onClick={()=>sceneRef.current?.leaveSakura()}><kbd>F</kbd>Despegar</button>}
      </div>
      {boatUnlocked&&<button disabled={disabled} onClick={()=>sceneRef.current?.toggleCharacter()}><kbd>I</kbd>Volver al velero</button>}
    </div>;
  }
  return <div className="character-controls" aria-label="Controles del personaje">
    <div className="character-travel-actions">{boatUnlocked&&<button disabled={disabled} className="character-board" onClick={()=>{release();sceneRef.current?.toggleCharacter();}}><kbd>I</kbd>{character?.returning?'Cancelar regreso':character?.active?'Volver al velero':'Desembarcar'}</button>}
    {character?.active&&<button disabled={disabled} aria-pressed={character.running} onPointerDown={e=>e.preventDefault()} onClick={()=>sceneRef.current?.setRunning(!character.running)}><kbd>Shift</kbd>{character.onLand?'Esprint':'Inclinarse'}</button>}</div>
    {character && <button disabled={disabled || (character.active && !character.grounded)} aria-pressed={!!character.mindfocus} onClick={()=>sceneRef.current?.toggleMindfocus()}><kbd>Ctrl</kbd>{character.mindfocus?'Salir de Mindfocus':'Mindfocus'}</button>}
    {character?.active && <>
      <div className="character-combat-actions">
        <button className="area-attack" disabled={disabled || !boatState.combat?.hp || character.mindfocus}
          aria-pressed={!!character.autoAttack} onClick={()=>sceneRef.current?.toggleAutoAttack()}
          title={'Ataca enemigos en un radio de '+AUTO_ATTACK_RADIUS+' m desde el punto de activación'}>
          <kbd>Z</kbd>{character.autoAttack?'Autoataque · '+AUTO_ATTACK_RADIUS+' m':'Autoataque'}
        </button>
        <button disabled={disabled || character.mindfocus} aria-pressed={character.attacking} onClick={()=>sceneRef.current?.toggleAttackStance()}><kbd>Q</kbd>{character.attacking?'Guardar':armed==='staff'||weapon==='varita'?'Sacar':'Preparar'} {weaponLabel}</button>
      </div>
      <div className="character-flight-buttons">
        <button disabled={disabled} title="Para hacer un mortal, salta en plena carrera con Shift o mantén una dirección al apuntar a un enemigo" onPointerDown={e=>e.preventDefault()} onClick={()=>sceneRef.current?.jump()}><kbd>Espacio</kbd>{character.onLand?'Saltar':'Impulso'}</button>
        {verticalButton('Subir','F',1)}{verticalButton('Bajar','C',-1)}
      </div>
      <small>{character.onLand?(character.grounded?'En tierra':'En el salto'):boatState.y<=.01?'Vuelo rasante':'En vuelo'} · {boatState.y.toFixed(1)} m{boatUnlocked&&<><br/>Velero anclado a {Math.round(character.distanceToBoat)} m</>}</small>
    </>}
  </div>;
}
