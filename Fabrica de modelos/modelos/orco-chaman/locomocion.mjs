import {crearBraceo as braceo} from '../../lib/locomocion.mjs';
import {cerrarMano} from './brazos.mjs';

export {crearLocomocion,fotogramas} from '../../lib/locomocion.mjs';
export const crearBraceo=rig=>braceo(rig,cerrarMano);
