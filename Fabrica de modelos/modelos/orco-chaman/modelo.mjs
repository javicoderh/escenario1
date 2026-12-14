import {elevacionAla} from '../../lib/alas.mjs';
import * as THREE from 'three';
import { disposeMeshes } from '../../../src/world-guides.js';
import {createLotusPose} from '../../../src/character-lotus-pose.js';
import {taller} from './piezas.mjs';
import {crearCuerpo} from './orco.mjs';
import {crearAlas,crearGuardian} from './guardian.mjs';
import {ataques,crearManejo,girarTorso} from './baston.mjs';
import {aplicarEdicion,cargarEdicion,vinculos} from '../../blender/geometria.mjs';
import {crearCoreografia} from './coreografia.mjs';
import {crearLocomocion,fotogramas} from './locomocion.mjs';
import {delinearSilueta} from './delineado.mjs';
import {crearBandolera} from './bandolera.mjs';
import {crearZorro} from './zorro.mjs';
import {crearPosesionIgnea} from './posesion-ignea.mjs';

// El visor presta la textura de referencia. La simulación controla el tiempo.
export function crearModelo({textura=null,original=false}={}) {
  const grupo=new THREE.Group();
  grupo.name='Chamán orco';
  const t=taller(textura);
  const rig=crearCuerpo(grupo,t);
  const wingEdges=crearAlas(rig,t);
  crearBandolera(rig,t);
  const zorro=crearZorro(rig);
  const manejo=crearManejo(rig,t);
  const coreografia=crearCoreografia(rig);
  const avanzar=crearLocomocion(rig);
  const sentar=createLotusPose(rig);
  const guardian=crearGuardian(grupo,rig,manejo.foco,t);
  t.unir();
  const incendiar=crearPosesionIgnea(grupo,rig,wingEdges);
  const hit=new THREE.Vector3();
  function animar(opts) {
    const {time,flight=0,step=0,swing,possession=0,fusion=0,firePhase=0,weapon='staff',staffStow=0}=opts;
    if(opts.marcha) avanzar(opts.marcha);
    const apartar=THREE.MathUtils.smoothstep(staffStow,.45,.85);
    rig.Head.getObjectByName('Coleta').rotation.set(-.11*flight+.042*Math.sin(3*time),.14*step+.39*apartar,.07*Math.sin(time*2)+.20*apartar);
    coreografia(opts);
    // La base se restablece antes de cada pose tanto en la mesa como en juego.
    const elevacion=elevacionAla;
    rig.WingArmL.rotation.z-=elevacion;
    rig.WingArmR.rotation.z+=elevacion;
    girarTorso(rig,swing);
    manejo.animar(opts);
    guardian(time,possession,fusion,weapon);
    zorro(time,firePhase,staffStow);
    incendiar(time,firePhase);
  }
  function posar(accion,fase,{tiempo:time=fase*2*Math.PI/1.56}={}) {
    const variant=ataques.indexOf(accion);
    const flight=Number(accion==='vuelo');
    const possession=accion==='posesión'?fase:0;
    const fusion=accion==='fusión'?fase:0;
    const marcha=Object.hasOwn(fotogramas,accion)
      ? {fase:fase%1,sprint:Number(accion==='sprint'),peso:1,frente:1,largo:1} : null;
    const beat=Math.sin(Math.PI*2*fase);
    rig.Hips.position.set(0,1,0);
    rig.Hips.rotation.set(0,0,0);
    rig.Spine.rotation.set(-.025-.014*beat,0,0);
    rig.Chest.rotation.set(0,0,0);
    rig.Head.rotation.set(0,0,0);
    for(const [side,s] of [['L',-1],['R',1]]){
      rig['Thigh'+side].rotation.set(0,0,s*.087);
      rig['Shin'+side].rotation.set(0,0,0);
      rig['Foot'+side].rotation.set(0,0,0);
      rig['Skirt'+side].rotation.set(0,0,s*.42);
      rig['WingArm'+side].rotation.set(-.09,-s*.25,s*beat*(.085+.57*flight));
      rig['WingWrist'+side].rotation.set(0,0,s*beat*.11);
    }
    hit.set(0,1.12,-1.42);
    const firePhase=accion==='paso ígneo'?fase:accion==='alas de fuego'?-fase:0;
    const lotus=accion==='Mind Focus'?fase:0;
    if(lotus)sentar(lotus,Math.sin(time*2));
    const staffStow=accion==='bastón guardado'?fase:marcha || accion==='Mind Focus'?1:0;
    animar({time,lotus,flight,possession,fusion,firePhase,marcha,staffStow,step:marcha?beat:0,
      swing:variant<0?null:{variant,phase:fase,aim:hit}});
  }
  posar('reposo',0);
  delinearSilueta(grupo);
  // Capturar las matrices antes de que una pose mueva el bastón o esconda al guardián.
  const piezas=vinculos(grupo);
  let retirado=false;
  const listo=original?Promise.resolve():cargarEdicion().then(edicion=>{
    if(!retirado) aplicarEdicion(piezas,manejo.foco,edicion);
  });
  return {grupo,posar,rig,wingEdges,animar,foco:manejo.foco,listo,
    cancelarCarga(){retirado=true;},
    liberar(){retirado=true;disposeMeshes(grupo);}};
}
