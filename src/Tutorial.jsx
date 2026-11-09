import React from 'react';
import {TUTORIAL_STEPS} from './tutorial.js';
export function Tutorial({boatState,sceneRef,disabled}){
  const t=boatState.tutorial;if(!t||t.dismissed)return null;
  const [title,description]=TUTORIAL_STEPS[t.step];
  return <section className="tutorial-banner" aria-label="Tutorial de Cuna del Alba">
    <span>CUNA DEL ALBA · {Math.min(t.step+1,8)} / 8</span><strong>{title}</strong><p>{description}</p>
    {t.step<7&&<button disabled={disabled} onClick={()=>t.step===6&&!boatState.character?.active?sceneRef.current?.toggleCharacter():sceneRef.current?.followTutorialRoute()}>{t.step===6?boatState.character?.active?'Acercarme a la costa':'Desembarcar con I':t.step===2||t.step===3?'Acercarme a una fuente':'Seguir la ruta luminosa'}</button>}
    {t.step===7&&<button onClick={()=>sceneRef.current?.dismissTutorial()}>Explorar la isla</button>}
  </section>;
}
