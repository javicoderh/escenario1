import {MAP_UNIT,NAVIGATION_RADIUS} from './world-limits.js';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Compass, Map, X, Navigation, Flower2, ArrowRight } from 'lucide-react';
import { ZONES, zoneAt } from './world-zones.js';
import { MapCoasts, ZoneSectors } from './ZoneMap.jsx';
import { CONTENT_TYPES } from './world-content.js';
import { checkpointTravelStatus, nearbyCheckpoint, placeStatus, visibleWorldContent } from './world-progress.js';
import { WORLD_LEVELS, levelName } from './world-levels.js';
import { MapFog } from './MapFog.jsx';
import { isCharted } from './world-discovery.js';

import {ALBA,albaLevel} from './alba.js';
import {huntXp,trainingAdvice} from './island-story.js';
import {THUMB_DOCK,FOREST} from './forest.js';
import {WEST_PASS} from './sea-route.js';
import {HUNTING_ZONES} from './island.js';

const statusLabels = { revealed: 'Revelado', visited: 'Visitado', completed: 'Completado' };

export function WorldMap({ boatState, exploration, content, initialId, paused, storageError, onClose, onNavigate, onTravel }) {
  const dialog = useRef(), closeButton = useRef();
  const [selectedId, setSelectedId] = useState(initialId || null), [water, setWater] = useState(null);
  const [zoneId, setZoneId] = useState(() => content.find(point => point.id === initialId)?.zoneId || zoneAt(boatState).id);
  const [filter, setFilter] = useState('all'), [message, setMessage] = useState('');
  const [zoom,setZoom]=useState(1);
  const playerLevel=boatState.levelY ?? boatState.y ?? 0;
  const [layerY,setLayerY]=useState(()=>content.find(point=>point.id===initialId)?.y ?? playerLevel);
  const known = visibleWorldContent(exploration, content).filter(point=>point.y===layerY);
  const mission=boatState.forest;
  if(mission&&mission.stage.kind!=='won'&&layerY===0)known.unshift({...mission.point,y:0,id:'forest-objective',type:'quest',zoneId:1,
    name:(mission.tracked??'Q'+mission.id)+' · '+mission.point.name,reveal:'zone',available:true});
  const selected = known.find(point => point.id === selectedId);
  const hunt=HUNTING_ZONES.findIndex(zone=>zone.id===selectedId);
  const {combat}=boatState;
  const advice=combat?.story?trainingAdvice(combat):null;
  const points = known.filter(point => filter === 'all' || point.type === filter);
  // El objetivo encabeza la lista y queda por encima de los monumentos en el mapa.
  const markers=points[0]?.id==='forest-objective'?[...points.slice(1),points[0]]:points;
  const list = points.filter(point => point.zoneId === zoneId);
  const zone = ZONES.find(zone => zone.id === zoneId);
  const origin = nearbyCheckpoint(exploration, content, boatState);
  const travel = checkpointTravelStatus(exploration, content, boatState, selectedId, { paused, onFoot:boatState.character?.active, inCombat:boatState.combat?.engaged>0 });
  const active = selected && exploration.checkpoints.includes(selected.id);
  const routeBlocked=paused || layerY!==playerLevel || !!boatState.transition;
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const keydown = event => {
      if (event.code === 'Escape' || (event.code === 'KeyM' && !event.ctrlKey && !event.metaKey && !event.altKey)) {
        event.preventDefault(); event.stopImmediatePropagation(); if (!event.repeat) onClose(); return;
      }
      if (event.key === 'Tab') {
        const controls = [...dialog.current.querySelectorAll('button:not(:disabled),[tabindex="0"]')];
        const current = controls.indexOf(document.activeElement);
        if (event.shiftKey && current <= 0) { event.preventDefault(); controls.at(-1)?.focus(); }
        else if (!event.shiftKey && (current === controls.length - 1 || current < 0)) { event.preventDefault(); controls[0]?.focus(); }
      }
    };
    document.addEventListener('keydown', keydown, true);
    return () => { document.removeEventListener('keydown', keydown, true); document.body.style.overflow = previousOverflow; };
  }, [onClose]);
  function select(point) { setSelectedId(point.id); setZoneId(point.zoneId); setWater(null); setMessage(''); }
  function selectWater(event) {
    const svg = event.currentTarget, matrix = svg.getScreenCTM(); if (!matrix) return;
    const point = svg.createSVGPoint(); point.x = event.clientX; point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse()), x = (local.x - 120) * MAP_UNIT, z = (local.y - 120) * MAP_UNIT;
    if (Math.hypot(x, z) > NAVIGATION_RADIUS) return;
    setWater({ x, y:layerY, z }); setSelectedId(null); setMessage('');
  }
  function travelNow() {
    const result = onTravel(selectedId);
    if (!result?.allowed) setMessage(result?.reason || 'No se pudo completar el viaje.');
  }
  const toForest=!boatState.character?.active&&(selected?.type==='temple'||selected?.id===FOREST.id||
    selected?.id==='forest-objective'&&mission?.stage.kind!=='letter');
  const target = toForest?{...THUMB_DOCK,type:'dock',y:0}:selected||water;
  const focus=selected??boatState,span=240/zoom;
  const corner=v=>Math.max(0,Math.min(240-span,120+v/MAP_UNIT-span/2));
  const pin=zoom===1 ? .48 : 1/zoom;
  const dockRoute=target?.id===THUMB_DOCK.id && !boatState.character?.active && boatState.z>WEST_PASS.z;
  const via=dockRoute?' L'+(120+WEST_PASS.x/MAP_UNIT)+' '+(120+WEST_PASS.z/MAP_UNIT):'';
  return createPortal(<div className="world-map-overlay" onPointerDown={event => event.stopPropagation()}>
    <section ref={dialog} className="atlas" role="dialog" aria-modal="true" aria-labelledby="atlas-title" onKeyDown={event => event.stopPropagation()}>
      <header className="atlas-header"><div className="atlas-heading"><Compass size={24}/><div><span>CARTOGRAFÍA DEL MUNDO</span><h2 id="atlas-title">Entre tinta y marea</h2></div></div>
        <button ref={closeButton} className="atlas-close" aria-label="Cerrar mapa" onClick={onClose}><X size={19}/><kbd>Esc</kbd></button></header>
      <div className="atlas-summary"><span><Map size={14}/>{exploration.revealedZones.length} / 8 zonas reveladas</span><span><Flower2 size={14}/>{exploration.checkpoints.length} checkpoints activos</span><span className="atlas-paused">{paused ? 'Navegación en pausa' : 'El mundo espera mientras miras el mapa'}</span></div>
      <div className="atlas-layers" aria-label="Niveles del mundo">{[...WORLD_LEVELS].reverse().map(level=><button key={level.y} aria-pressed={layerY===level.y} onClick={()=>{setLayerY(level.y);setSelectedId(null);setWater(null);setMessage('');}}><span>{level.label}</span><small>{level.y>0?'+':''}{level.y} m {playerLevel===level.y?'· Tú':''}</small></button>)}</div>
      <div className="atlas-body">
        <nav className="atlas-zones" aria-label="Zonas del mundo">{ZONES.map(item => <button key={item.id} aria-pressed={zoneId === item.id} onClick={() => { setZoneId(item.id); setSelectedId(null); setWater(null); setMessage(''); }} style={{ '--zone-color': item.color }}>
          <b>{String(item.id).padStart(2, '0')}</b><span>{item.name}<small>{exploration.revealedZones.includes(item.id) ? 'Cartografiada' : 'Por revelar'}</small></span><span className="atlas-zone-state" aria-hidden="true">{exploration.checkpoints.includes(`zone-${item.id}-taker-1`) ? '✿' : '·'}</span>
        </button>)}</nav>
        <div className="atlas-chart"><div className="atlas-chart-title"><span>{levelName(layerY).toUpperCase()}</span>
          <button type="button" onClick={()=>setZoom(zoom===1?3:zoom===3?9:1)} aria-label="Cambiar aumento del mapa">Lupa · ×{zoom}</button>
          <small>Radio 3.000 m</small></div>
          <svg className="atlas-svg" viewBox={`${corner(focus.x)} ${corner(focus.z)} ${span} ${span}`} onClick={selectWater} aria-label="Mapa del mundo. Selecciona un lugar o un punto del mapa para marcar un rumbo.">
            <defs><radialGradient id="atlas-water"><stop stopColor="#173f48"/><stop offset="1" stopColor="#091e2b"/></radialGradient></defs>
            <circle cx="120" cy="120" r="108" fill="none" stroke="#94b5b43b" strokeWidth=".4"/>
            <circle cx="120" cy="120" r="100" fill="url(#atlas-water)"/>
            <ZoneSectors exploration={exploration} selectedZone={zoneId}/>
            <g fill="none" stroke="#b7dcd619" strokeWidth=".3" pointerEvents="none"><circle cx="120" cy="120" r="50"/><path d="M20 120H220M120 20V220"/></g>
            <MapFog exploration={exploration} levelY={layerY}/>
            {layerY===0&&<MapCoasts known={known}/>}
            <g className="atlas-cardinals" pointerEvents="none"><text x="120" y="8">N</text><text x="232" y="122">E</text><text x="120" y="237">S</text><text x="8" y="122">O</text></g>
            {(boatState.energy?.lotuses || []).filter(item => item.visible !== false && item.y === layerY && item.energyRole === 'giver' && isCharted(exploration,item,layerY)).map(item => <circle key={item.id} cx={120+item.x/MAP_UNIT} cy={120+item.z/MAP_UNIT} r={.9*pin} fill="#efc78a" opacity=".65" pointerEvents="none"/>)}
            {markers.map(point => {
              const unlocked = exploration.checkpoints.includes(point.id), chosen = selectedId === point.id;
              return <g key={point.id} data-point-id={point.id} role="button" tabIndex={0} aria-label={`${point.name} · ${CONTENT_TYPES[point.type].singular}${point.type === 'great-lotus' ? unlocked ? ' · checkpoint activado' : ' · pendiente de restaurar' : ''}`}
                className={`atlas-marker ${chosen ? 'selected' : ''} ${unlocked ? 'activated' : ''}`} transform={`translate(${120+point.x/MAP_UNIT} ${120+point.z/MAP_UNIT}) scale(${pin})`}
                onClick={event => { event.stopPropagation(); select(point); }} onKeyDown={event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); select(point); } }}>
                <title>{point.name}{point.id===advice?.zoneId?' · Entrenamiento recomendado':''}</title>
                {(point.id===advice?.zoneId||point.id==='forest-objective')&&<circle r="4.6" fill="none" stroke="#ffd88c" strokeWidth=".6" pointerEvents="none"/>}
                <circle r="5.3" className="atlas-hit"/><circle r="3.6" className="atlas-pin"/>
                {point.type === 'hunting-zone' && <circle r={point.radius/(MAP_UNIT*pin)} fill="#ffa08314" stroke="#ffa08366" strokeWidth=".4" pointerEvents="none"/>}
                <text textAnchor="middle" dominantBaseline="central">{CONTENT_TYPES[point.type].symbol}</text>
              </g>;
            })}
            {water && <circle cx={120+water.x/MAP_UNIT} cy={120+water.z/MAP_UNIT} r={2.8*pin} fill="none" stroke="#d5fff0" strokeWidth={.7*pin} pointerEvents="none"/>}
            {boatState.tutorial?.boatUnlocked && boatState.character?.active && boatState.character.boat.y===layerY && <text x={120+boatState.character.boat.x/MAP_UNIT} y={120+boatState.character.boat.z/MAP_UNIT} style={{fontSize:6*pin}} fill="#b8d9fa" textAnchor="middle" pointerEvents="none"><title>Velero anclado</title>⚓</text>}
            {target && layerY===playerLevel && <path d={`M${120+boatState.x/MAP_UNIT} ${120+boatState.z/MAP_UNIT}${via} L${120+target.x/MAP_UNIT} ${120+target.z/MAP_UNIT}`} fill="none" stroke="#d0e8df66" strokeWidth={.4*pin} strokeDasharray="1.5 1.5" pointerEvents="none"/>}
            {layerY===playerLevel && <g transform={`translate(${120+boatState.x/MAP_UNIT} ${120+boatState.z/MAP_UNIT}) scale(${pin})`} pointerEvents="none"><circle r="4" fill="#d9f5ef14" stroke="#d9f5ef77" strokeWidth=".3"/><path d="M0 -2.5 1.6 1.8 0 1 -1.6 1.8Z" transform={`rotate(${boatState.heading*180/Math.PI+180})`} fill="#ecfff3"/></g>}
          </svg>
          <div className="atlas-chart-key"><span>✦ Fuentes de energía</span><span>✿ Grandes lotos</span><span>▴ Tu posición</span></div>
          <p className="atlas-chart-hint">{exploration.checkpoints.length===1?'Enciende otro Gran Loto para viajar':exploration.checkpoints.length>1?'A bordo, acércate a 30 m de un Gran Loto y elige otro encendido para viajar.':'Explora la costa para despejar el mapa de este nivel.'}</p>
        </div>
        <aside className="atlas-details"><div className="atlas-region-title"><span>ZONA {String(zone.id).padStart(2, '0')}</span><h3 style={{ color: zone.color }}>{zone.name}</h3><p>{exploration.revealedZones.includes(zone.id) ? 'Sus rutas ya forman parte de tu mapa.' : 'Su gran loto guarda los secretos de esta región.'}</p></div>
          <div className="atlas-place-list" aria-label="Lugares conocidos de la zona">{list.length ? list.map(point => <button key={point.id} aria-pressed={selectedId === point.id} onClick={() => select(point)}><span>{CONTENT_TYPES[point.type].symbol}</span><div>{point.name}
            {point.id===advice?.zoneId&&<strong style={{display:'block',color:'#ffd88c'}}>Entrenar · +{advice.xpPerKill} XP</strong>}
            <small>{point.type === 'great-lotus' ? exploration.checkpoints.includes(point.id) ? 'Checkpoint activado' : 'Pendiente de restaurar' : statusLabels[placeStatus(exploration, point)]}</small></div><ArrowRight size={13}/></button>) : <p className="atlas-empty">Aún no has descubierto lugares de este tipo en esta zona.</p>}</div>
          <div className="atlas-selection" aria-live="polite">{selected ? <><span>{CONTENT_TYPES[selected.type].singular.toUpperCase()}</span><h4>{selected.name}</h4><p>{selected.type === 'great-lotus' ? active ? 'Este loto conecta tu viaje con otros checkpoints activados.' : `Entrega energía al gran loto para revelar ${ZONES.find(item => item.id === selected.zoneId).name} y activar su checkpoint.` : `${statusLabels[placeStatus(exploration, selected)]} · ${Math.round(Math.hypot(selected.x-boatState.x, selected.z-boatState.z))} m de tu posición`}</p></> : water ? <><span>RUMBO SOBRE EL MAR</span><h4>Un nuevo destino</h4><p>X {water.x.toFixed(0)} · Z {water.z.toFixed(0)} m</p></> : <><Navigation size={21}/><h4>Elige tu próximo rumbo</h4><p>Selecciona un marcador o toca el agua para preparar el viaje.</p></>}
            {selected && hunt>=0 && <p>{selected.id===advice?.zoneId&&<strong>Entrenamiento recomendado · </strong>}
              Nv. {albaLevel(hunt)} · {ALBA[hunt].name}
              {combat&&` · +${huntXp(ALBA[hunt],combat.level,combat.trainingXp)} XP por baja`}
              {boatState.combat?.story?.chapter===hunt?' · Capítulo actual':boatState.combat?.story?.chapter>hunt?' · Recuerdo recuperado':''}</p>}
            {selected && ['cyclone','whirlpool'].includes(selected.type) && <p>Conecta con {levelName(selected.destinationY)}. Acércate a 20 m y pulsa E o el botón del acceso.</p>}
            {target && <button className="atlas-route" disabled={routeBlocked} onClick={() => { if (!onNavigate(target)) setMessage('No se pudo marcar una ruta libre en este nivel.'); }}><Navigation size={14}/>{toForest?'Navegar al Embarcadero del Pulgar':'Marcar rumbo'}</button>}
            {target && layerY!==playerLevel && <small>Estás en {levelName(playerLevel)}. Usa un ciclón o remolino para llegar a este nivel.</small>}
            {selected?.type === 'great-lotus' && <><button className="atlas-travel" disabled={!travel.allowed} onClick={travelNow}><Flower2 size={15}/>Viajar al checkpoint</button><small>{travel.reason}</small></>}
            {target && <small>{dockRoute?'Rodea el Alba por el oeste. El velero puede llegar sin carga.':selected?.type==='dock'?'Los muelles tienen una ruta de aproximación.':'El rumbo directo puede encontrar obstáculos.'}</small>}
            {message && <p className="atlas-error" role="status">{message}</p>}
          </div>
        </aside>
      </div>
      <footer className="atlas-footer"><div className="atlas-filters" aria-label="Filtrar lugares"><button aria-pressed={filter === 'all'} onClick={() => { setFilter('all'); setSelectedId(null); setWater(null); }}>Todos</button>{Object.entries(CONTENT_TYPES).map(([type, info]) => <button key={type} aria-pressed={filter === type} onClick={() => { setFilter(type); setSelectedId(null); setWater(null); }}><span aria-hidden="true">{info.symbol}</span>{info.label}</button>)}</div><span>{origin ? `Conectado a ${ZONES.find(zone => zone.id === origin.zoneId).name}` : 'Acércate a un gran loto activado para viajar'}</span></footer>
      {storageError && <p className="atlas-save-error" role="status">No se pudo guardar el progreso en este navegador. Tus descubrimientos se conservan durante esta sesión.</p>}
    </section>
  </div>, document.fullscreenElement || document.body);
}
