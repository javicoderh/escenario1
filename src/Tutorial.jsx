import React from 'react';
import {LESSONS,FIRST_LOTUS} from './tutorial.js';
import {ALBA, ALBA_ENDINGS, albaLevel, chapterReward} from './alba.js';
import {trainingAdvice} from './island-story.js';
import {ForestMission,ForestEnding} from './ForestMission.jsx';
import {quests} from './forest-quests.js';
import {taleAfterBattle} from './forest-stories.js';
import windPrint from './ala-del-viento.svg';
import './alba.css';

function TrainingAdvice({combat}){
  const {next,target,missing,prey,xpPerKill}=trainingAdvice(combat);
  return <div className="alba-training">
    {!combat.story.ending&&<strong>Siguiente · {next.place} · Nv. {next.level}</strong>}
    <span>{missing?`Faltan ${missing} XP para el nivel ${target.level} sugerido. Puedes continuar.`
      :`Nivel sugerido alcanzado · Nv. ${target.level}`}</span>
    <small>Entrenamiento opcional · {prey.place}<br/>{prey.name} · Nv. {prey.level} · +{xpPerKill} XP por baja</small>
  </div>;
}

function LandMission({boatState,sceneRef,disabled}){
  const {chapter,kills,near,distance,notice}=boatState.story;
  const stage=ALBA[chapter],final=chapter===ALBA.length-1;
  const hunting=kills<stage.quota;
  const needsFocus=stage.focus&&!boatState.character.mindfocus;
  const resolve=choice=>sceneRef.current?.resolveStory(chapter,choice);
  return <>
    {notice&&<p role="status" className="alba-notice">{notice}</p>}
    <p>{near&&!needsFocus?stage.memory:final&&!hunting
      ?'Bronce está libre. Entra en el círculo del Mirador y decide el destino de la campana en Mind Focus.'
      :stage.clue}</p>
    {final&&!hunting&&boatState.combat.story.plate&&<small>Placa de la guadaña registrada en el diario.</small>}
    {chapter===0 && hunting && <p>{!kills
      ? 'Avanza con WASD o el timón. Salta con Espacio. Haz clic o toca un slime para atacarlo.'
      : boatState.combat.level>1
        ? 'Subiste de nivel. Abre el árbol de habilidades para repartir puntos y revisa Equipo y botín.'
        : 'Acércate al cuerpo y pulsa Saquear cuerpo.'}</p>}
    {chapter===0&&kills===1&&<p>Tienes dos minutos para saquear el cuerpo.</p>}
    {chapter===1&&!hunting&&<p>Toca el sakura para trepar. Tras cinco pasos, sigue con W o baja con S. Arriba puedes practicar Mind Focus. Para escuchar el recuerdo, vuelve al círculo de las raíces.</p>}
    <div className="alba-goal">
      {hunting?<><span>{stage.place} · {distance} m</span>
        <strong>{stage.task}</strong>
        <progress aria-label={stage.task} value={kills} max={stage.quota}/></>:
        !near?<strong>{stage.focus&&!final?'Vuelve al círculo del sakura':'Entra a pie en el círculo de luz'} · {distance} m</strong>:
        needsFocus?<button type="button" disabled={disabled} onClick={()=>sceneRef.current?.toggleMindfocus()}>Entrar en Mind Focus · Ctrl</button>:
        final?Object.entries(ALBA_ENDINGS).map(([id,option])=>
          <button key={id} disabled={disabled} onClick={()=>resolve(id)}>{option.label}</button>):
        <button disabled={disabled} onClick={()=>resolve()}>{stage.action}</button>}
      <small>Historia · {kills}/{stage.quota} bajas · +{chapterReward(chapter)} XP al entregar</small>
    </div>
    <TrainingAdvice combat={boatState.combat}/>
  </>;
}

function Arrival({ending}){
  return <p>{ending==='bell'
    ? 'La boya repite ocho golpes. El noveno viene del remo de Iria contra el casco.'
    : 'Una vela bordada llega primero. Su novena flor encaja en la muesca del dedo de piedra.'} Iria desata el cabo justo antes de que se cierre la mano.</p>;
}

function Journey({boatState,sceneRef,disabled}){
  const {step,atDock}=boatState.tutorial;
  const great=boatState.energy.lotuses.find(l=>l.id===FIRST_LOTUS);
  const {ending}=boatState.combat.story;
  const handover=step==='AL4', onFoot=boatState.character.active;
  const returnToAlba=step==='return-alba';
  if(step==='arrival')return <><Arrival ending={boatState.tutorial.arrival}/>
    <div className="alba-goal">{boatState.tutorial.atForest?
      <button disabled={disabled} onClick={()=>sceneRef.current?.startQ1()}>Hablar con Iria · Iniciar Q1</button>:
      <p>Vuelve al Embarcadero del Pulgar en el velero para hablar con Iria.</p>}</div></>;
  return <>
    {handover?<><p>{ALBA_ENDINGS[ending].text}</p><p>{atDock
      ? 'Sira retira la lona. «Pon la mano sobre la flor. ¿Sientes cómo late? Acerca la cubierta a esas flores y llevaremos su luz a la más grande».'
      : 'Vuelve a pie al extremo del muelle. Sira tiene algo que mostrarte.'}</p></>
      :<p>{returnToAlba?'Desembarca en el Alba y resuelve el misterio de la campana.':LESSONS[step][1]}</p>}
    <div className="alba-goal">
      {great && ['V3','V6'].includes(step)&&<>
        <strong>Gran Loto · {Math.floor(great.energy)} / {great.capacity} u</strong>
        <progress value={great.energy} max={great.capacity} aria-label="Luz del Gran Loto"/>
        <small>Faltan {Math.ceil(great.capacity-great.energy)} unidades</small>
      </>}
      {boatState.tutorial.canMoor?<button disabled={disabled} onClick={()=>sceneRef.current?.moorAtForest()}>Amarrar en el Embarcadero del Pulgar</button>:
        handover&&atDock?<button disabled={disabled} onClick={()=>sceneRef.current?.receiveBoat()}>Examinar la flor y embarcar</button>:
        onFoot&&!handover?<button disabled={disabled} onClick={()=>sceneRef.current?.toggleCharacter()}>Volver al velero · I</button>:
        <button disabled={disabled} onClick={()=>sceneRef.current?.followTutorialRoute()}>{handover?'Ir al muelle':'Seguir la ruta luminosa'}</button>}
    </div>
  </>;
}

function History({boatState,sceneRef,disabled}){
  const {chapter,ending,plate,plateTaken}=boatState.combat.story;
  return <div className="alba-history">
    <button type="button" onClick={()=>sceneRef.current?.closeHistory()}>Volver al objetivo</button>
    {boatState.forest?.windPrint&&<details className="wind-print">
      <summary>El ala que falta · Islote del Viento</summary>
      <img src={windPrint} alt="La Garza extiende un ala de espuma entre las montañas y el ojo de piedra."/>
      <a href={windPrint} download="El ala que falta.svg">Guardar estampa</a>
      <p>En el taller conté cinco plumas rotas. Hoy las vi enteras en el hueco de una roca. Duraron lo que tarda una ola en deshacerse.</p>
      <button type="button" disabled={disabled} aria-pressed={boatState.forest.pearl}
        onClick={()=>sceneRef.current?.forestAction(boatState.forest.key,'pearl')}>
        {boatState.forest.pearl?'Quitar':'Aplicar'} tinte nacarado del velero
      </button>
    </details>}
    {boatState.forest?.siraBadge&&<details>
      <summary>Huellas pequeñas · La insignia de Sira</summary>
      <p>Desde la palma vi un destello en la arena. Al pisar la piedra, la luz saltó a otra. Conté ocho hasta el Bajío.</p>
      <p>Bajo la novena dormía un cangrejo. En el hueco de su pinza reconocí el loto de Sira. Le dejé una concha del mismo tamaño. Ni se movió.</p>
      <p>Fijé la insignia en lo alto del mástil. Ahora, cuando el velero se inclina, la luz del faro parece hacerme una seña.</p>
    </details>}
    {boatState.forest?.cleared.map(id=><details key={id}><summary>✓ {quests[id].after?id:'Q'+id} · {quests[id].title}</summary>
      {id==='9'?<ForestEnding ending={boatState.forest.ending} classId={boatState.combat.classId}/>:
        <p>{id==='S4'&&boatState.forest.afterBattle?taleAfterBattle:quests[id].memory??quests[id].steps.at(-1).text}</p>}
      <strong>{quests[id].reward}</strong></details>)}
    {ALBA.slice(0,chapter).map(item=><details key={item.id}><summary>{item.title}</summary><p>{item.memory}</p></details>)}
    {plate&&<details><summary>Placa de la guadaña · {plateTaken?'Recogida':'Registrada'}</summary>
      <p>Salió de la campana que dominaba a Bronce. Bajo el filo de la guadaña hay una estrella de cinco puntas, idéntica a la del bronce agrietado.</p>
    </details>}
    {ending&&<p>{ALBA_ENDINGS[ending].text}</p>}
    {boatState.tutorial.arrival&&<Arrival ending={boatState.tutorial.arrival}/>}
    {boatState.tutorial.completed.map(id=><details key={id}><summary>{LESSONS[id][0]}</summary><p>{LESSONS[id][1]}</p></details>)}
    {!chapter&&!boatState.tutorial.completed.length&&<p>Aquí se guardarán los recuerdos y las lecciones completadas.</p>}
  </div>;
}

function Discovery({forest,sceneRef,disabled}){
  if(!forest)return null;
  const act=value=>sceneRef.current?.forestAction(forest.key,value);
  if(forest.foundPrint)return <div className="sira-find" role="status">
    <strong>El ala que falta</strong>
    <span>Estampa y tinte nacarado · Menú → Diario</span>
  </div>;
  if(forest.alignment>0)return <div className="sira-find">
    <span>Mantén el ala en el hueco</span>
    <progress aria-label="Alineación del ala" max="1" value={forest.alignment}/>
  </div>;
  if(forest.canAlign)return <button className="sira-find" type="button" disabled={disabled}
    onClick={()=>act('align-wing')}>Alinear el ala con el hueco de la roca</button>;
  if(forest.stoneAction)return <button className="sira-find" type="button" disabled={disabled}
    onClick={()=>act(forest.stoneAction)}>
    {forest.stoneAction==='lift-stone'?'Levantar la piedra con cuidado':'Recoger la insignia sin despertar al cangrejo'}
  </button>;
  return forest.foundBadge?<div className="sira-find" role="status">
    <strong>Insignia de Sira en el mástil</strong>
    <span>Nueva página en el diario · Huellas pequeñas</span>
  </div>:null;
}

export function Tutorial({boatState,sceneRef,disabled}){
  const t=boatState.tutorial;
  if(!boatState.combat?.hp)return null;
  const find=<Discovery forest={boatState.forest} sceneRef={sceneRef} disabled={disabled}/>;
  if(!t || !t.step || t.closed.includes(t.step))return find;
  const stage=boatState.story&&ALBA[boatState.story.chapter];
  const id=boatState.forest?.id;
  const title=quests[id]?.title??stage?.title??LESSONS[t.step]?.[0]??(t.step==='arrival'?'El noveno remo':t.step==='AL4'?'El regalo de Sira':'La señal de la farera');
  const heading=boatState.forest?.tracked?'Encargo · '+id:id?'Bosque · Q'+id+' · Nv. '+(id===9?'25–35':11+2*id):
    stage?'Alba · '+(boatState.story.chapter+1)+'/8 · Nv. '+albaLevel(boatState.story.chapter):'Cuna del Alba';
  const props={boatState,sceneRef,disabled};
  return <>{find}<section className={'alba-journal'+(t.folded?' folded':'')} aria-label="Misiones y tutoriales" style={{'--signal':stage?.light??'#a9ebd6'}}>
    <div className="journal-toolbar">
      <button className="alba-heading" aria-expanded={!t.folded} onClick={()=>sceneRef.current?.foldTutorial(!t.folded)}>
        <span>{t.folded?'Abrir objetivo':heading}</span><b>{title}</b>
      </button>
      {!t.folded&&<button aria-label="Ocultar ayuda" onClick={()=>sceneRef.current?.foldTutorial(true)}>Hide</button>}
      <button aria-label="Cerrar ayuda" title="Recuperar desde Menú → Diario" onClick={()=>sceneRef.current?.closeTutorial(t.step)}>Close</button>
    </div>
    {!t.folded && <>
      {stage?<LandMission {...props}/>:id?<ForestMission {...props}/>:<Journey {...props}/>}
      {t.step==='arrival'&&<TrainingAdvice combat={boatState.combat}/>}
      {t.showHistory&&<History {...props}/>}
    </>}
  </section></>;
}
