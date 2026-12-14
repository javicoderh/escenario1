import * as THREE from 'three';
export {taller,delinear} from '../../lib/taller.mjs';

export const P = 240; // píxeles de la lámina por metro
export const oro = 0xf2b54e, marfil = 0xfff1cc, jade = 0x27c4aa, tinta = 0x132838;
export const v = (x,y,z) => new THREE.Vector3(x,y,z);
