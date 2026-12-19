import React, {useState} from 'react';
import {TUTORIAL_STEPS} from './tutorial.js';
import {ALBA, ALBA_ENDINGS, albaLevel, chapterReward} from './alba.js';
import './alba.css';

function AlbaJournal({boatState,sceneRef,disabled}){
  const {chapter,kills,ending,near,distance}=boatState.story;
  const [folded,fold]=useState(false);
  const stage=ALBA[chapter],final=chapter===ALBA.length-1;
  const finished=ALBA_ENDINGS[ending];
  const hunting=stage && kills<stage.quota;
  const needsFocus=stage?.focus&&!boatState.character.mindfocus;
  const resolve=choice=>sceneRef.current?.resolveStory(chapter,choice);
  return <section className="alba-journal" aria-label="La octava campanada" style={{'--signal':stage?.light??finished.color}}>
    <button className="alba-heading" aria-expanded={!folded} onClick={()=>fold(!folded)}>
      <span>{finished?'Subtrama completa':`Alba · ${chapter+1}/8 · Nv. ${albaLevel(chapter)}–${albaLevel(chapter+1)}`}</span>
      <b>{stage?.title??'La octava campanada'}</b>
    </button>
    {boatState.story.notice&&<p role="status" className="alba-notice">{boatState.story.notice}</p>}
    {!folded && (finished?<p>{finished.text}</p>:<>
      <p>{near&&!needsFocus?stage.memory:stage.clue}</p>
      <div className="alba-goal">
        {hunting?<><span>{stage.place} · {distance} m</span>
          <strong>{stage.task} · {kills}/{stage.quota}</strong>
          <progress aria-label={stage.task} value={kills} max={stage.quota}/></>:
          !near?<strong>{stage.focus&&!final?'Vuelve al círculo del sakura':'Entra a pie en el círculo de luz'} · {distance} m</strong>:
          needsFocus?<button type="button" disabled={disabled} onClick={()=>sceneRef.current?.toggleMindfocus()}>Entrar en Mind Focus · Ctrl</button>:
          final?Object.entries(ALBA_ENDINGS).map(([id,option])=>
            <button key={id} disabled={disabled} onClick={()=>resolve(id)}>{option.label}</button>):
          <button disabled={disabled} onClick={()=>resolve()}>{stage.action}</button>}
        <small>Recuerdo · +{chapterReward(chapter)} XP</small>
      </div>
    </>)}
  </section>;
}

export function Tutorial({boatState,sceneRef,disabled}){
  if(boatState.story)return <AlbaJournal key={boatState.story.chapter} {...{boatState,sceneRef,disabled}}/>;
  const t=boatState.tutorial;if(!t||t.dismissed)return null;
  const [title,description]=TUTORIAL_STEPS[t.step];
  return <section className="tutorial-banner" aria-label="Tutorial de Cuna del Alba">
    <span>CUNA DEL ALBA · {Math.min(t.step+1,8)} / 8</span><strong>{title}</strong><p>{description}</p>
    {t.step<7&&<button disabled={disabled} onClick={()=>t.step===6&&!boatState.character?.active?sceneRef.current?.toggleCharacter():sceneRef.current?.followTutorialRoute()}>{t.step===6?boatState.character?.active?'Acercarme a la costa':'Desembarcar con I':t.step===2||t.step===3?'Acercarme a una fuente':'Seguir la ruta luminosa'}</button>}
    {t.step===7&&<button onClick={()=>sceneRef.current?.dismissTutorial()}>La octava campanada · Comenzar</button>}
  </section>;
}
