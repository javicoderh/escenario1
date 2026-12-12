import * as THREE from 'three';
import { disposeMeshes } from '../../../src/world-guides.js';

// El visor presta la textura de referencia. La simulación controla el tiempo.
export function crearModelo({textura=null}={}) {
  const grupo=new THREE.Group();
  grupo.name='Raíz';
  // Construye aquí las masas y pivotes propios del diseño. Las operaciones
  // de taller están en ../../lib/construccion.mjs desde este expediente.
  function posar(accion,fase,{tiempo=fase}={}) {
    // Restablece transformaciones y visibilidad. El visor entrega tiempo en segundos
    // para que los materiales sigan animados al mantener la fase 1.
  }
  // Si cargas un GLB, devuelve también la promesa listo y cancela su aplicación al liberar.
  return {grupo,posar,liberar(){disposeMeshes(grupo);}};
}
