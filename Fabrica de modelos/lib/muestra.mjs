import {Group} from 'three';
import {disposeMeshes} from '../../src/world-guides.js';
import {crearEstandar} from './estandar.mjs';
import {construirManiqui,prepararManiqui} from './maniqui.mjs';
import {montarControles} from './montaje.mjs';

export function fichaManiqui(presupuesto){
  const estandar=crearEstandar('personaje');
  estandar.planos['Mano derecha']={...estandar.planos.Mano,nodo:'HandR',vista:'Tres cuartos opuesto'};
  estandar.planos.Faldones={nodo:'Hips',centro:[0,-.12,0],radio:.43,vista:'Tres cuartos'};
  return {nombre:'Maniquí articulado',frente:'-Z',estandar,presupuesto,
    poses:{reposo:{duracion:4,fases:[0,.25,.5,.75,1]}}};
}

export function crearMuestra(ficha){
  const grupo=new Group();
  try{
    construirManiqui(grupo);
    const controles=montarControles(grupo,ficha,prepararManiqui);
    return {grupo,...controles,posar:controles.dinamica.posar,liberar(){disposeMeshes(grupo);}};
  }catch(error){disposeMeshes(grupo);throw error;}
}
