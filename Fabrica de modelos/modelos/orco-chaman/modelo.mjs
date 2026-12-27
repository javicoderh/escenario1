import {articularTransicion,muestraAcrobacia,prepararMuestra} from '../../lib/acrobacia.mjs';
import {muestraReaccion,recibirGolpe,variantesReaccion} from '../../lib/reaccion.mjs';
import {elevacionAla} from '../../lib/alas.mjs';
import * as THREE from 'three';
import { disposeMeshes } from '../../../src/world-guides.js';
import {createLotusPose} from '../../../src/character-lotus-pose.js';
import {climbSakura} from '../../../src/sakura-climb.js';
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
    const {time,flight=0,step=0,swing,firePhase=0,staffStow=0}=opts;
    if(opts.marcha) avanzar(opts.marcha);
    if(opts.batido) batirAlas(rig,opts.batido);
    const apartar=THREE.MathUtils.smoothstep(staffStow,.45,.85);
    rig.Head.getObjectByName('Coleta').rotation.set(-.11*flight+.042*Math.sin(3*time),.14*step+.39*apartar,.07*Math.sin(time*2)+.20*apartar);
    coreografia(opts);
    articularTransicion(rig,opts.acrobacia,'shaman',{apoyos:!!opts.apoyar});
    recibirGolpe(rig,'shaman',opts.reaccion,opts.apoyoImpacto??1,!!opts.apoyar);
    opts.apoyar?.();
    // La base se restablece antes de cada pose tanto en la mesa como en juego.
    const elevacion=elevacionAla;
    rig.WingArmL.rotation.z-=elevacion;
    rig.WingArmR.rotation.z+=elevacion;
    const enlace=guardiaDeEnlace(swing,opts.enlace);
    girarTorso(rig,swing,enlace);
    manejo.animar(opts,enlace);
    zorro(time,firePhase,staffStow);
    incendiar(time,firePhase);
    climbSakura(rig,opts.journey);
    guardian(opts);
  }
  // Estados simultáneos de la mesa. El juego entrega sus propios valores a animar.
  const vinculosJade={'Aro ocupado':{possession:1},'Fusión espiritual':{fusion:1}};
  const combinaciones={
    'reacción al golpe':{...variantesReaccion,...vinculosJade},
    'bastón guardado':vinculosJade,
    'mortal direccional':vinculosJade,
    'Mind Focus':vinculosJade,
    sprint:vinculosJade,
    vuelo:{...vinculosJade,'Alas de fuego + aro ocupado':{firePhase:-1,possession:1}},
    posesión:{
      'Entrada desde el flanco':{desfase:3.25},
      'Regreso del aro':{regreso:true},
      'Bastón a la espalda':{staffStow:1},
      'Sello de la espada':{weapon:'greatsword'},
      'Regreso de la espada':{weapon:'greatsword',regreso:true},
    },
    fusión:{'Salida del pecho':{regreso:true}},
    [combo]:{
      'Alas de fuego + posesión completa':{firePhase:-1,possession:1},
      'Fusión espiritual':{fusion:1},
    },
    barrido:{
      'Contacto limpio':{contacto:'acierto'},
      'Bloqueo y repliegue':{contacto:'bloqueo'},
      'Alas de fuego + posesión al 50 %':{firePhase:-1,possession:.5},
      'Alas de fuego + posesión completa':{firePhase:-1,possession:1},
    },
  };
  function posar(accion,fase,{tiempo:time=fase*2*Math.PI/1.56,estado}={}) {
    time+=estado?.desfase??0;
    const swing=gestoDeMesa(accion,fase,estado);
    const flight=Number(accion==='vuelo');
    const avance=estado?.regreso?1-fase:fase;
    const possession=estado?.possession??(accion==='posesión'?avance:0);
    const fusion=estado?.fusion??(accion==='fusión'?avance:0);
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
    const movimiento=muestraAcrobacia(accion,fase);
    if(movimiento)prepararMuestra(rig,movimiento,.934);
    const staffStow=estado?.staffStow??(accion==='bastón guardado'?fase:marcha || movimiento || accion==='Mind Focus'?1:0);
    const batido=movimiento ? {fase:2*Math.PI*fase,peso:0,potencia:0,
      mortal:movimiento.eje?movimiento.progreso:null,recepcion:movimiento.recepcion,rechazo:movimiento.impulso} :
      flight?{fase:2*Math.PI*fase,peso:1,potencia:.35}:null;
    animar({time,lotus,flight,possession,fusion,weapon:estado?.weapon??'staff',firePhase,marcha,staffStow,step:marcha?beat:0,
      stance:Number(!!swing||accion==='reacción al golpe'),batido,swing,acrobacia:movimiento,reaccion:muestraReaccion(accion,fase,'shaman',estado)});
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
