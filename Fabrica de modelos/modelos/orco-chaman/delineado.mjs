import {fuentesGLSL} from '../../lib/glsl.mjs';
import {delinearSilueta as delinear} from '../../lib/acabado.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const leer=fuentesGLSL(import.meta.url,fuentes);
const zonasPelo=new Map([
  ['Barba blanca',{zona:'BARBA_CENTRAL',inicio:.123,fin:.167}],
  ['Head · ornamentos',{zona:'BARBA_LATERAL',inicio:.211,fin:.26}],
  ['Coleta · ornamentos',{zona:'COLETA',inicio:.285,fin:.435}],
]);

// Grosor en unidades locales de la pieza. La cabeza del guardián usa radios,
// mientras que los pivotes del orco están en metros.
function ancho(nombre){
  if(nombre==='Rostro')return .038;
  if(nombre==='Torso')return .014;
  if(nombre==='Head · ornamentos')return .0042;
  if(nombre==='Coleta · ornamentos'||nombre==='Barba blanca')return .007;
  if(/^(UpperArm|Forearm)[LR] · ornamentos$/.test(nombre))return .010;
  if(/^Hand[LR] · ornamentos$/.test(nombre))return .005;
  if(/^(Nudillos|Falanges|Yemas|Pulgar|YemaPulgar)[LR] · ornamentos$/.test(nombre))return .0026;
  if(/^(Bombacho|Pliegues de pantorrilla|Faja y pantalón)/.test(nombre))return .013;
  if(/^(Greba|Sandalia|Frente de seda|Dorso de seda)/.test(nombre))return .007;
  if(/^Wing.*ornamentos$/.test(nombre))return .009;
  return 0;
}


export function delinearSilueta(grupo){
  const vertice=leer('cabello.vert');
  const cabello=new Map(Array.from(zonasPelo,([nombre,opciones])=>[nombre,{...opciones,vertice}]));
  delinear(grupo,{ancho,cabello});
}
