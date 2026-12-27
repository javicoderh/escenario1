import React,{useEffect,useState} from 'react';
import {SlidersHorizontal,X,RotateCcw} from 'lucide-react';
import {graphicsSettings,groups,profiles} from './settings.js';
import './panel.css';

export function Metrics({sceneRef,compact=false,onFallback}){
  const [stats,setStats]=useState(null);
  useEffect(()=>{
    const read=()=>{
      const current=sceneRef.current?.getPerformance();
      setStats(current);
      onFallback?.(!!current?.graphicsFallback);
    };
    read();
    const interval=setInterval(read,650);
    return ()=>clearInterval(interval);
  },[sceneRef,onFallback]);
  if(!stats)return null;
  return <div className={compact?'gfx-stats gfx-hud':'gfx-stats'}>
    {stats.graphicsFallback&&<span role="status" className="gfx-warning">{compact?'Original':'Se activó Original por un error de shader. Los detalles están en la consola.'}</span>}
    <span><b>{Math.round(stats.fps)}</b> FPS</span>
    <span>{stats.fps>0?(1000/stats.fps).toFixed(1):'—'} ms</span>
    <span>{stats.width} × {stats.height}{stats.hdr?' HDR':''}</span>
    <span>{stats.calls} dibujos</span>
    <span>{stats.textures} texturas</span>
    <span>{(stats.triangles/1000).toFixed(0)}k triángulos</span>
  </div>;
}

export function GraphicsPanel({settings,change,sceneRef,close}){
  const [failed,setFailed]=useState(false);
  const {quality,enabled,values}=settings;
  const active=settings.active&&!failed;
  const set=partial=>change({...settings,...partial});
  return <>
    <div className="gfx-heading"><SlidersHorizontal size={17}/><h2>Gráficos</h2>
      <button type="button" aria-label="Volver al menú" onClick={close}><X size={17}/></button></div>
    <div className="gfx-switch" role="group" aria-label="Comparar versiones">
      <button aria-pressed={!active} onClick={()=>set({active:false})}>Original</button>
      <button aria-pressed={active} disabled={failed} onClick={()=>set({active:true})}>Experimental</button>
    </div>
    <Metrics sceneRef={sceneRef} onFallback={setFailed}/>
    <label className="gfx-meter"><input type="checkbox" checked={settings.metrics}
      onChange={e=>set({metrics:e.target.checked})}/>Mostrar rendimiento al jugar</label>
    <div className="gfx-scroll">
      <fieldset disabled={!active}><legend>Calidad</legend>
        <div className="gfx-switch">
          {Object.entries(profiles).map(([id,p])=><button key={id} aria-pressed={quality===id}
            onClick={()=>set({quality:id})}>{p.label}</button>)}
        </div>
      </fieldset>
      {groups.map(([group,items])=><fieldset key={group} disabled={!active}>
        <legend>{group}</legend>
        {items.map(([id,name,,max=100])=><div key={id} className="gfx-layer">
          <label><input type="checkbox" checked={enabled[id]}
            onChange={e=>set({enabled:{...enabled,[id]:e.target.checked}})}/>{name}</label>
          <input aria-label={'Intensidad de '+name} type="range" min="0" max={max} step="1"
            disabled={!enabled[id]} value={values[id]}
            onChange={e=>set({values:{...values,[id]:Number(e.target.value)}})}/>
          <output>{enabled[id]?values[id]+'%':'—'}</output>
        </div>)}
      </fieldset>)}
    </div>
    <div className="gfx-bottom">
      <button onClick={()=>change(graphicsSettings())}><RotateCcw size={14}/> Restablecer</button>
      <button onClick={close}>Volver al menú</button>
    </div>
  </>;
}
