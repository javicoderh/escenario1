import React from 'react';
import {quests,footprints,threadOrder,doors} from './forest-quests.js';
import {FOREST_REWARDS} from './hunt-catalog.js';

const notes=['Grave','Aguda','Pausa'];
const angle=['↑','→','↓','←'];
function Puzzle({view,submit,focus,toggle}){
  const {job,stage,beat}=view,{parts:p}=job;
  const choice=(label,value,used=false)=><button key={value} disabled={used} onClick={()=>submit(value)}>
    {used?'✓ ':''}{label}
  </button>;
  const row=labels=><div className="forest-buttons">{labels.map((label,i)=>choice(label,i))}</div>;
  switch(stage.kind){
    case 'bowls':return <div className="forest-buttons">{[7,8,9].map(n=>choice(n+' cuencos',n))}</div>;
    case 'sequence':return <>
      <strong>{p.length? p.map(i=>stage.labels[i]).join(' → '):'Elige el primer paso'}</strong>
      {row(stage.labels)}
    </>;
    case 'mirrors':return <>
      <span>Marcas de la borda · → &nbsp; ←</span>
      {row(['Oeste '+angle[p[0]??0],'Este '+angle[p[1]??0]])}
    </>;
    case 'doors':return <>
      <strong>Puerta {job.door+1}/3 · {['Vidrio','Hilo','Ambas estrofas y silencio'][job.door]}</strong>
      <span>{doors[job.door].map((n,i)=><b key={i} className={i<p.length?'thread-lit':''}>{i?' · ':''}{notes[n]}</b>)}</span>
      {row(notes)}
    </>;
    case 'focus':return focus?choice(stage.button,'act'):<button onClick={toggle}>Entrar en Mind Focus · Ctrl</button>;
    case 'pedals':return <>
      <span>Cuencos · {p.length}/8 · Camina sobre ellos o tócalos aquí.</span>
      <div className="forest-pads">{Array.from({length:9},(_,i)=>choice(i===4?'Remo':'∪ '+(i+1),i,p.includes(i)))}</div>
    </>;
    case 'loom':return <>
      <span>Huellas unidas · {p.length}/8</span>
      {job.thread?<><strong>Hebra de {footprints[threadOrder[p.length]].toLowerCase()}</strong>
        <div className="forest-pads">{footprints.map((name,i)=>choice(name,i,p.includes(i)))}</div></>:choice(stage.button,'draw')}
    </>;
    case 'ritual':return <>
      <div className="forest-song" aria-label="Lámparas de Sárak">{Array.from({length:8},(_,i)=>
        <i key={i} className={beat===null||i>=beat?'lit':''}/>)}</div>
      {beat===null?choice(stage.button,'play'):<>
        <strong role="status">{beat===8?'Silencio · ¡ahora!':'Voz '+(beat+1)+' de 8'}</strong>
        {choice('Soltar la hebra de cobre','release')}
      </>}
    </>;
    case 'talk':return choice(stage.button,'act');
    default:return null;
  }
}

export function ForestMission({boatState,sceneRef,disabled}){
  const {forest:v,character:c,tutorial:t,combat}=boatState;
  const {stage,job,id,other,key,point,notice}=v;
  const submit=value=>sceneRef.current?.forestAction(key,value);
  const fight=!!stage.species;
  const canTravel=c.active&&c.grounded&&!c.returning&&!combat.pet?.selected;
  const route=!c.active||(!v.near&&!fight)||fight&&v.distance>5;
  return <>
    {notice&&<p className="alba-notice" role="status">{notice}</p>}
    <p>{stage.text}</p>
    <fieldset className="alba-goal forest-goal" disabled={disabled}>
      <span>{point.name} · {v.distance} m</span>
      {stage.count&&<>
        <strong>{stage.label} · {job.parts.length}/{stage.count}</strong>
        <progress value={job.parts.length} max={stage.count} aria-label={stage.label}/>
      </>}
      {stage.kind==='won'&&<strong>Baphomet derrotado · Victoria guardada</strong>}
      {!c.active&&t.atForest?<button onClick={()=>submit('land')}>Desembarcar en el Pulgar</button>:
        stage.kind==='won'?null:
        route?<button onClick={()=>submit('route')}>
          {c.active?'Marcar rumbo al objetivo':'Volver al Embarcadero del Pulgar'}
        </button>:fight?null:
        c.returning?<strong>Pulsa I para detener el regreso al velero.</strong>:
        combat.pet?.selected?<strong>Vuelve a controlar a tu personaje para interactuar.</strong>:
        !c.grounded?<strong>Desciende con C para interactuar.</strong>:
        <Puzzle view={v} submit={submit} focus={c.mindfocus} toggle={()=>sceneRef.current?.toggleMindfocus()}/>}
      {v.rope&&canTravel&&<button disabled={combat.engaged>0} onClick={()=>submit('rope')}>{v.rope}</button>}
      {v.shortcut&&canTravel&&<button disabled={combat.engaged>0} onClick={()=>submit('shortcut')}>
        {combat.engaged>0?'Atajo disponible tras el combate':v.shortcut}</button>}
      {other&&<button onClick={()=>submit('branch')}>Seguir Q{other} · {quests[other].title}</button>}
      {id<9&&<small>+{FOREST_REWARDS['Q'+id]} XP · {quests[id].reward}</small>}
    </fieldset>
  </>;
}
