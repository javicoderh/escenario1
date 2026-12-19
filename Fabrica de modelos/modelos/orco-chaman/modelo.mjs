import {elevacionAla} from '../../lib/alas.mjs';
import * as THREE from 'three';
import { disposeMeshes } from '../../../src/world-guides.js';
import {createLotusPose} from '../../../src/character-lotus-pose.js';
import {taller} from './piezas.mjs';
import {crearCuerpo} from './orco.mjs';
import {crearAlas,crearGuardian} from './guardian.mjs';
import {combo,gestoDeMesa,crearManejo,girarTorso,guardiaDeEnlace} from './baston.mjs';
import {aplicarEdicion,cargarEdicion,vinculos} from '../../blender/geometria.mjs';
import {crearCoreografia} from './coreografia.mjs';
import {batirAlas} from './batido.mjs';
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
    if(opts.batido) batirAlas(rig,opts.batido);
    const apartar=THREE.MathUtils.smoothstep(staffStow,.45,.85);
    rig.Head.getObjectByName('Coleta').rotation.set(-.11*flight+.042*Math.sin(3*time),.14*step+.39*apartar,.07*Math.sin(time*2)+.20*apartar);
    coreografia(opts);
    opts.apoyar?.();
    // La base se restablece antes de cada pose tanto en la mesa como en juego.
    const elevacion=elevacionAla;
    rig.WingArmL.rotation.z-=elevacion;
    rig.WingArmR.rotation.z+=elevacion;
    const enlace=guardiaDeEnlace(swing,opts.enlace);
    girarTorso(rig,swing,enlace);
    manejo.animar(opts,enlace);
    guardian(time,possession,fusion,weapon);
    zorro(time,firePhase,staffStow);
    incendiar(time,firePhase);
  }
  // Estados simultáneos de la mesa. El juego entrega sus propios valores a animar.
  const combinaciones={
    [combo]:{
      'Alas de fuego + posesión completa':{firePhase:-1,possession:1},
      'Fusión espiritual':{fusion:1},
    },
    barrido:{
      'Alas de fuego + posesión al 50 %':{firePhase:-1,possession:.5},
      'Alas de fuego + posesión completa':{firePhase:-1,possession:1},
    },
  };
  function posar(accion,fase,{tiempo:time=fase*2*Math.PI/1.56,estado}={}) {
    const swing=gestoDeMesa(accion,fase);
    const flight=Number(accion==='vuelo');
    const possession=estado?.possession??(accion==='posesión'?fase:0);
    const fusion=estado?.fusion??(accion==='fusión'?fase:0);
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
      rig['WingFingers'+side].rotation.set(0,0,0);
    }
    hit.set(0,1.12,-1.42);
    if(swing)swing.aim=grupo.localToWorld(hit);
    const firePhase=estado?.firePhase??(accion==='paso ígneo'?fase:accion==='alas de fuego'?-fase:0);
    const lotus=accion==='Mind Focus'?fase:0;
    if(lotus)sentar(lotus,Math.sin(time*2));
    const movimiento=['salto','mortal direccional','aterrizaje','giro'].includes(accion);
    const staffStow=accion==='bastón guardado'?fase:marcha || movimiento || accion==='Mind Focus'?1:0;
    const batido=movimiento ? posarMovimiento(rig,accion,fase) :
      flight?{fase:2*Math.PI*fase,peso:1,potencia:.35}:null;
    animar({time,lotus,flight,possession,fusion,firePhase,marcha,staffStow,step:marcha?beat:0,
      stance:Number(!!swing),batido,swing});
  }
  posar('reposo',0);
  delinearSilueta(grupo);
  // Capturar las matrices antes de que una pose mueva el bastón o esconda al guardián.
  const piezas=vinculos(grupo);
  let retirado=false;
  const listo=original?Promise.resolve():cargarEdicion().then(edicion=>{
    if(!retirado) aplicarEdicion(piezas,manejo.foco,edicion);
  });
  return {grupo,posar,combinaciones,rig,wingEdges,animar,foco:manejo.foco,listo,
    cancelarCarga(){retirado=true;},
    liberar(){retirado=true;disposeMeshes(grupo);}};
}

// La mesa muestra las fases sobre un plano, sin avanzar la partida ni usar
// el controlador de navegación. El mortal de referencia es hacia delante.
function posarMovimiento(rig,accion,f) {
  const {smoothstep,clamp}=THREE.MathUtils;
  const giro=accion==='giro', cae=accion==='aterrizaje', mortal=accion==='mortal direccional';
  const u=mortal ? .825*f : smoothstep(f,.13,1);
  const carga=accion==='salto'?Math.sin(Math.PI*Math.min(1,f/.13)):0;
  const recepcion=cae ? Math.sin(Math.PI*smoothstep(f,.2,1))*(1-f) : 0;
  const cierre=mortal?smoothstep(f,.035,.22)*(1-smoothstep(f,.73,.98)):0;
  const altura=cae ? .42*(1-smoothstep(f,0,.2)):giro?0:4*1.87*u*(1-u);
  const descenso=.115*carga+.22*recepcion;
  const pelvis=rig.Hips;
  pelvis.position.y=.934+altura-descenso;
  pelvis.rotation.x=mortal?-2*Math.PI*smoothstep(f,.12,.87):0;
  pelvis.rotation.y=giro?-.85*smoothstep(f,.1,.9):0;
  rig.Spine.rotation.x-=.95*cierre+descenso;
  rig.Chest.rotation.x=-.38*cierre;
  for(const lado of ['L','R']){
    const s=lado==='L'?-1:1;
    const paso=giro ? .10*Math.sin(Math.PI*clamp(2*f-(s<0?1:0),0,1)):0;
    const flexion=Math.acos(clamp((.934-descenso-.163-paso)/.828,0,1));
    const recoger=giro||cae?0:Math.sin(Math.PI*u);
    rig['Thigh'+lado].rotation.set(flexion+recoger*.55+cierre*1.52,0,s*.09);
    rig['Shin'+lado].rotation.set(-2*flexion-recoger*.8-cierre*1.07,0,0);
    rig['Foot'+lado].rotation.set(flexion-.6*recoger,0,-s*.09);
  }
  return {fase:2*Math.PI*f,peso:0,potencia:0,mortal:mortal?f:null,recepcion,rechazo:carga};
}
