import React, { useEffect, useRef, useState } from 'react';
import {GraphicsPanel,Metrics} from './graphics/GraphicsPanel.jsx';
import {readGraphics} from './graphics/settings.js';
import {createGraphics} from './graphics/pipeline.js';
import { ArrowRight, Flower2, Plus } from 'lucide-react';
import * as THREE from 'three';
import { createCharacter } from './character.js';
import { disposeMeshes } from './world-guides.js';
import { CHARACTER_CLASSES, characterLevel, saveCharacters } from './character-profiles.js';
import './character-menu.css';

function CharacterPreview({ name, classId }) {
  const host = useRef(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const element = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { setUnavailable(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    const character = createCharacter(renderer,classId);
    character.update(0, { grounded: true });
    scene.add(character.group, new THREE.HemisphereLight(0xeaf4ff, 0x9f7868, 2));
    const platform=new THREE.Group();
    const stone=new THREE.MeshStandardMaterial({color:0x354748,roughness:.85});
    const brass=new THREE.MeshStandardMaterial({color:0xb59553,metalness:.62,roughness:.38});
    for(const [top,bottom,height,y,material] of [
      [.86,.98,.13,-.20,stone],[.95,.95,.025,-.127,brass],[.91,.95,.12,-.06,stone],
    ]) {
      const tier=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,48),material);
      tier.position.y=y;
      platform.add(tier);
    }
    scene.add(platform);
    const light = new THREE.DirectionalLight(0xffebc6, 2);
    light.position.set(-3, 6, -5);
    scene.add(light);
    const settings=readGraphics();
    const graphics=createGraphics(renderer,scene,camera,{
      sunDirection:light.position,sunColor:light.color,night:0,
    });

    // El GLB del dragón llega de forma asíncrona. Usar la envolvente de la
    // ficha evita encuadrar una escena vacía durante la primera carga.
    const bounds = classId==='dragon'
      ? new THREE.Box3(new THREE.Vector3(-1.06,0,-.5),new THREE.Vector3(1.06,2.17,2.15))
      : new THREE.Box3().setFromObject(character.group, true);
    character.group.position.y=-bounds.min.y;
    bounds.translate(character.group.position);
    bounds.union(new THREE.Box3().setFromObject(platform));
    const center = bounds.getCenter(new THREE.Vector3());
    const extent = bounds.getSize(new THREE.Vector3());
    function resize() {
      const width = Math.max(1, element.clientWidth);
      const height = Math.max(1, element.clientHeight);
      camera.aspect = width / height;
      const halfHeight = Math.max(extent.y, Math.hypot(extent.x,extent.z) / camera.aspect) * .56;
      const distance = halfHeight / Math.tan(THREE.MathUtils.degToRad(16)) + extent.z * .5;
      camera.position.copy(center).add(new THREE.Vector3(0, .14, -1).normalize().multiplyScalar(distance));
      camera.lookAt(center);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    let targetAngle=0, turnStart=0, turnFrame=10;
    function turn(pixels) {
      turnStart=character.group.rotation.y;
      targetAngle+=pixels*Math.PI/360;
      turnFrame=0;
    }
    function wheel(event) {
      if(event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const unit=event.deltaMode===1?16:event.deltaMode===2?element.clientHeight:1;
      turn(event.deltaY*unit);
    }
    function keydown(event) {
      if(event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
      event.preventDefault();
      turn(event.key==='ArrowLeft'?-30:30);
    }
    element.addEventListener('wheel',wheel,{passive:false});
    element.addEventListener('keydown',keydown);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    renderer.setAnimationLoop(time => {
      if(turnFrame<10) {
        const progress=THREE.MathUtils.smoothstep(++turnFrame,0,10);
        character.group.rotation.y=THREE.MathUtils.lerp(turnStart,targetAngle,progress);
      }
      if (!reducedMotion.matches) character.update(time / 1000, { grounded: true });
      graphics.draw(settings,time/1000,center);
    });
    return () => {
      observer.disconnect();
      element.removeEventListener('wheel',wheel);
      element.removeEventListener('keydown',keydown);
      renderer.setAnimationLoop(null);
      graphics.dispose();
      character.dispose();
      disposeMeshes(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [classId]);

  return <div ref={host} className="character-preview" tabIndex={0} aria-label={`Modelo de ${name}. Gira con la rueda o las flechas izquierda y derecha.`}>
    <span className="preview-help">{unavailable?'Vista 3D no disponible':'Girar con la rueda o las flechas'}</span>
  </div>;
}

export function CharacterMenu({ characters, selectedId, onSelect, onCreate, onPlay }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [classId, setClassId] = useState('archer');
  const [error, setError] = useState('');
  const selected = characters.find(character => character.id === selectedId) ?? characters[0];
  const previewClass = CHARACTER_CLASSES[creating ? classId : selected?.classId];

  function create(event) {
    event.preventDefault();
    const characterName = name.trim();
    if (!characterName) { setError('Escribe un nombre para tu personaje.'); return; }
    const character = { id: Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8, "0")).join(""), name: characterName, classId };
    const next = [...characters, character];
    try { saveCharacters(next); }
    catch { setError('No se pudo guardar el personaje en este navegador.'); return; }
    onCreate(next, character.id);
    setCreating(false);
    setName('');
    setError('');
  }

  return <div className="app character-menu">
    <header><div className="brand"><Flower2 size={29}/> flamming lottus</div></header>
    <main>
      <section className="intro"><h1>{creating ? 'Crear personaje' : 'Seleccionar personaje'}</h1></section>
      <div className="character-menu-layout">
        <section className="character-showcase">
          {previewClass && <CharacterPreview classId={creating ? classId : selected.classId} name={creating ? previewClass.name : selected.name}/>}
          <div className="character-summary">
            <h2>{creating ? name.trim() || previewClass.name : selected?.name}</h2>
            {previewClass && <p>{previewClass.name} · Nivel {creating ? 1 : characterLevel(selected.id)}</p>}
          </div>
        </section>
        {creating ? <form className="character-menu-panel" onSubmit={create}>
          <fieldset>
            <legend>Clase</legend>
            {Object.entries(CHARACTER_CLASSES).map(([id, option]) => <label key={id} className="character-class-option">
              <input type="radio" name="class" value={id} checked={classId === id} onChange={() => setClassId(id)}/>
              <span><strong>{option.name}</strong><small>{option.description}</small></span>
            </label>)}
          </fieldset>
          <label className="character-name-field">Nombre del personaje
            <input autoFocus required maxLength={24} value={name} onChange={event => { setName(event.target.value); setError(''); }}/>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="capture">Crear personaje <Plus size={17}/></button>
          <button type="button" className="character-secondary" onClick={() => { setCreating(false); setError(''); }}>Cancelar</button>
        </form> : <section className="character-menu-panel" aria-label="Tus personajes">
          <div className="character-roster">
            {characters.map(character => <button key={character.id} aria-pressed={character.id === selected?.id} onClick={() => onSelect(character.id)}>
              <strong>{character.name}</strong>
              <small>{CHARACTER_CLASSES[character.classId].name} · Nivel {characterLevel(character.id)}</small>
            </button>)}
          </div>
          {selected && <button className="capture" onClick={() => onPlay(selected)}>Entrar al juego <ArrowRight size={17}/></button>}
          {import.meta.env.DEV && selected && <button className="character-secondary" onClick={() => onPlay(selected,true)}>
            Desafiar a Baphomet · Práctica sin guardar
          </button>}
          <button className="character-secondary" onClick={() => setCreating(true)}><Plus size={17}/> Crear nuevo personaje</button>
        </section>}
      </div>
    </main>
  </div>;
}

export function GameMenu({ name, onOpenChange, onExit, onJournal, graphics, setGraphics, sceneRef }) {
  const dialog = useRef(null);
  const [settings,setSettings]=useState(false);

  return <>
    {graphics.metrics&&!settings&&<Metrics sceneRef={sceneRef} compact/>}
    <button className="game-menu-launcher" onClick={() => { dialog.current.showModal(); onOpenChange(true); }}>Menú</button>
    <dialog ref={dialog} className={'modal game-menu'+(settings?' gfx-panel':'')} aria-label={settings?'Gráficos':'Menú del personaje'}
      onClose={() => {setSettings(false);onOpenChange(false);}}>
      {settings?<GraphicsPanel settings={graphics} change={setGraphics} sceneRef={sceneRef} close={()=>setSettings(false)}/>:<>
      <h2>{name}</h2>
      <button className="capture" onClick={() => dialog.current.close()}>Continuar</button>
      <button className="character-secondary" onClick={()=>setSettings(true)}>Gráficos · Experimental</button>
      <button className="character-secondary" onClick={()=>{dialog.current.close();onJournal();}}>Diario → Misiones y tutoriales</button>
      <button className="character-secondary" onClick={onExit}>Salir del personaje</button>
      </>}
    </dialog>
  </>;
}
