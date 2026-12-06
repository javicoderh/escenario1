import * as THREE from 'three';
import { disposeMeshes } from '../../../src/world-guides.js';

// El visor presta la textura de referencia. La simulación controla el tiempo.
export function crearModelo({textura=null}={}) {
  const grupo=new THREE.Group();
  grupo.name='Raíz';
  // Construye aquí las masas y pivotes propios del diseño. Las operaciones
  // de taller están en ../../lib/construccion.mjs desde este expediente.
  function posar(accion,fase) {
    // Asigna cada transformación desde su reposo para poder repetir una fase.
  }
  return {grupo,posar,liberar(){disposeMeshes(grupo);}};
}
